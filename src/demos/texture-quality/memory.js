export const LEVELS = ['low', 'medium', 'high', 'ultra']
export const CARDS = [4, 6, 8, 12, 16]

// a made-up but typical big game, in GB. Not 4 times more per level, because a game
// keeps only the nearby textures loaded and not all of them have a bigger version
const TEXTURES = { low: 0.9, medium: 1.8, high: 3.6, ultra: 7.2 }
export const OTHER = 2.9
const UNCOMPRESSED = 8

export function gameMemory(level, compressed, card) {
  const textures = TEXTURES[level] * (compressed ? 1 : UNCOMPRESSED)
  const total = textures + OTHER
  return { textures, total, over: Math.max(0, total - card), pressure: textures / (card - OTHER) }
}

const LOAD_STEP = 0.35
const LATE = 4
const FORGET_AFTER = 0.6
const MAX_HITCH = 0.42

// decides which textures are loaded. blur = how many of the sharpest mipmaps are still missing
export function createStreamer(ids) {
  let items = new Map()

  const reset = () => {
    items = new Map(ids.map((id) => [id, { loaded: false, blur: 0, wait: 0, unseen: 0 }]))
  }
  reset()

  return {
    reset,
    blurOf: (id) => items.get(id).blur,
    // returns the seconds the game freezes for, and how many textures are still loading
    step(delta, isVisible, { pressure, streaming }) {
      let freeze = 0
      let loading = 0
      // when even the visible textures don't fit, streaming has to leave them blurry for good
      const floor = streaming ? Math.max(0, Math.round(Math.log(pressure) / Math.log(4))) : 0

      for (const [id, item] of items) {
        if (pressure <= 1) {
          Object.assign(item, { loaded: true, blur: 0, unseen: 0 })
          continue
        }
        if (!isVisible(id)) {
          item.unseen += delta
          if (item.unseen > FORGET_AFTER) item.loaded = false
          continue
        }
        item.unseen = 0
        if (!item.loaded) {
          item.loaded = true
          item.blur = streaming ? floor + LATE : 0
          item.wait = LOAD_STEP
          if (!streaming) freeze += 0.1 + 0.05 * Math.min(pressure, 4)
        }
        if (item.blur > floor) {
          loading++
          item.wait -= delta
          if (item.wait <= 0) {
            item.blur--
            item.wait = LOAD_STEP
          }
        }
      }
      return { freeze: Math.min(freeze, MAX_HITCH), loading }
    },
  }
}

// far over the limit, every frame waits for data from the slower system memory
export function slowFrame(pressure) {
  return Math.min(0.1, Math.max(0, 0.012 * (pressure - 1)))
}
