import { MEASURED, PRESETS } from '../playground/profile.js'

export const SCREENS = { 1080: [1920, 1080], 1440: [2560, 1440], 2160: [3840, 2160] }
export const REFRESH_RATES = [60, 120, 144, 165, 240]
export const TYPES = ['story', 'balanced', 'competitive']

// how many times more work a real game is than the scene of the Playground. Estimates, compared with
// what an RX 7800 XT reaches in games of each kind
export const GAMES = { light: 0.75, typical: 2, heavy: 2.9 }
// the part of a real game that no setting turns off. Without it everything on low would look about
// six times faster than on ultra, and in games it's more like two
const FIXED = 0.35

// what a player of each type would like if the graphics card could do anything
export const WANTED = {
  story: { ...PRESETS.ultra, 'motion-blur': 1 },
  balanced: { ...PRESETS.high, 'motion-blur': 0 },
  competitive: { ...PRESETS.competitive, shadows: 1 },
}

const ROOM = 0.92 // a frame should be done a bit early, because some take longer than others
export const frameGoal = (fps) => (1000 / fps) * ROOM

// how much a player misses one level less of each. Textures aren't here, they depend on memory
const LOSS = {
  'anti-aliasing': 1.5,
  'texture-filtering': 2,
  shadows: 1.2,
  'ambient-occlusion': 2,
  reflections: 2,
  'draw-distance': 3,
  volumetrics: 1,
  bloom: 1.5,
  'motion-blur': 0.8,
  'depth-of-field': 0.8,
  'lens-flare': 0.8,
  sharpening: 0.8,
}
// upscaling has fewer pixels to work with on a smaller screen
const UPSCALING_LOSS = { 1080: 5, 1440: 3.5, 2160: 2 }
const RESOLUTION_LOSS = 9
const LOWEST_RESOLUTION = 2

const PIXELS = [1, 1 / 1.5, 1 / 1.7, 0.5].map((side) => side ** 2)
const RESOLUTION_PIXELS = [0.25, 0.5, 0.75, 1].map((side) => side ** 2)
const PER_PIXEL = 0.8 // the part of the work that depends on the number of pixels

// the last levels cost the most
const share = (level, wanted) => (wanted ? (level / wanted) ** 1.3 : 0)

const pixelWork = ({ upscaling, resolution }) =>
  1 - PER_PIXEL + PER_PIXEL * PIXELS[upscaling] * RESOLUTION_PIXELS[resolution]

// ms per frame in a real game, from the time of our scene and its time with everything on ultra
export const gameTime = (time, levels, ultra, game) =>
  GAMES[game] * (FIXED * ultra * pixelWork(levels) + (1 - FIXED) * time)

function createEstimate(wanted, { total, costs, ultra }, game) {
  // settings share some work, so their times can add up to more than the whole frame
  const sum = costs.reduce((all, { time }) => all + time, 0)
  const scale = Math.min(1, (total * 0.8) / sum)
  const costOf = Object.fromEntries(costs.map(({ id, time }) => [id, time * scale]))
  const rest = total - sum * scale
  return (levels) => {
    const work = MEASURED.reduce(
      (all, id) => all + (costOf[id] ?? 0) * share(levels[id], wanted[id]),
      rest,
    )
    return gameTime(work * pixelWork(levels), levels, ultra, game)
  }
}

// lowers what saves the most time for the least loss, until the frame should take no longer than goal
export function fitProfile(wanted, measured, goal, { screen, game }) {
  const estimate = createEstimate(wanted, measured, game)
  let levels = { ...wanted }

  const moves = () => {
    const list = Object.keys(LOSS)
      .filter((id) => levels[id] > 0)
      .map((id) => ({
        id,
        level: levels[id] - 1,
        // the first step down from the top is hard to notice, the next ones less so
        loss: LOSS[id] * (1 + 0.8 * (wanted[id] - levels[id])),
      }))
    if (levels.upscaling < PIXELS.length - 1) {
      const loss = UPSCALING_LOSS[screen] * (1 + 0.8 * levels.upscaling)
      list.push({ id: 'upscaling', level: levels.upscaling + 1, loss })
    } else if (levels.resolution > LOWEST_RESOLUTION) {
      list.push({ id: 'resolution', level: levels.resolution - 1, loss: RESOLUTION_LOSS })
    }
    return list
  }

  while (estimate(levels) > goal) {
    const now = estimate(levels)
    const [best] = moves()
      .map((move) => ({
        ...move,
        worth: (now - estimate({ ...levels, [move.id]: move.level })) / move.loss,
      }))
      .sort((a, b) => b.worth - a.worth)
    if (!best) break
    levels = { ...levels, [best.id]: best.level }
  }

  // big steps can overshoot, and on a slow card everything goes down, also what hardly helps
  const limit = Math.max(goal, estimate(levels) * 1.02)
  for (const id of Object.keys(LOSS).sort((a, b) => LOSS[b] - LOSS[a])) {
    while (levels[id] < wanted[id]) {
      const raised = { ...levels, [id]: levels[id] + 1 }
      if (estimate(raised) > limit) break
      levels = raised
    }
  }
  return levels
}

const FREE = 0.03 // of the frame

// why each setting ended up where it is, the lowered ones first
export function explain(wanted, levels, measured, game) {
  const estimate = createEstimate(wanted, measured, game)
  const saved = (id, level) => 1 - estimate({ ...wanted, [id]: level }) / estimate(wanted)
  const rows = MEASURED.map((id) => {
    const from = wanted[id]
    const to = levels[id]
    if (id === 'texture-quality') return { id, to, reason: 'memory', order: 2 }
    if (!from) return { id, to, reason: 'off', order: 4 }
    if (to < from) {
      return { id, from, to, part: saved(id, to), reason: 'lowered', order: 1 }
    }
    const cost = saved(id, 0)
    if (cost < FREE) return { id, to, reason: 'free', order: 3 }
    return { id, to, part: cost, reason: 'kept', order: 2 }
  })
  const { upscaling, resolution } = levels
  rows.push(
    upscaling
      ? {
          id: 'upscaling',
          to: upscaling,
          part: saved('upscaling', upscaling),
          reason: 'fewer',
          order: 0,
        }
      : { id: 'upscaling', to: 0, reason: 'notNeeded', order: 4 },
  )
  if (resolution < wanted.resolution) {
    rows.push({
      id: 'resolution',
      to: resolution,
      part: saved('resolution', resolution),
      reason: 'fewer',
      order: 0,
    })
  }
  return rows.sort((a, b) => a.order - b.order || (b.part ?? 0) - (a.part ?? 0))
}
