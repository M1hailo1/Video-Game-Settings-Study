export const LIMITS = [30, 60, 144, null]
export const MIN_LIMIT = 30
export const MAX_LIMIT = 240
// FPS in the open field and the most power the card can draw
export const CARDS = {
  weak: { fps: 75, watts: 120 },
  medium: { fps: 130, watts: 200 },
  strong: { fps: 240, watts: 320 },
}
// metres per second and the length of the road before it repeats, so one lap takes 8 seconds
export const SPEED = 16
export const LENGTH = 128
export const FOREST = { from: 66, to: 110 }
export const HISTORY = 4000

const FOREST_LOAD = 0.9
const NOISE = 0.08
const IDLE_POWER = 0.12
const LAP = (LENGTH / SPEED) * 1000

const random = (seed) => {
  const value = Math.sin(seed * 91.7 + 1.3) * 43758.5453
  return value - Math.floor(value)
}
const ramp = (value, from, to) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

// how many times harder the view at this moment is to draw than the open field
function sceneLoad(time, scene) {
  if (scene === 'calm') return 1
  const x = ((time / 1000) * SPEED) % LENGTH
  const inForest = ramp(x, FOREST.from - 10, FOREST.from + 6)
  const leaving = ramp(x, FOREST.to - 6, FOREST.to + 10)
  return 1 + FOREST_LOAD * (inForest - leaving)
}

function nextFrame(id, start, { limit, card, scene }) {
  const wobble = 1 + NOISE * (random(id) * 2 - 1)
  const render = (1000 / CARDS[card].fps) * sceneLoad(start, scene) * wobble
  return { id, start, render, time: Math.max(render, limit ? 1000 / limit : 0) }
}

export function createGame(settings) {
  return { now: 0, frames: [nextFrame(0, 0, settings)] }
}

// the limiter only makes the card wait before it starts the next frame
export function advance(game, ms, settings) {
  const { frames } = game
  game.now += ms
  for (;;) {
    const last = frames.at(-1)
    if (last.start + last.time > game.now) break
    frames.push(nextFrame(last.id + 1, last.start + last.time, settings))
  }
  while (frames[1]?.start < game.now - HISTORY) frames.shift()
}

// the newest frame that is already finished
export const visibleFrame = ({ now, frames }) =>
  frames.findLast((frame) => frame.start + frame.render <= now) ?? frames[0]

export const cardPower = (usage, card) =>
  CARDS[card].watts * (IDLE_POWER + (1 - IDLE_POWER) * usage)
export const temperature = (usage) => 34 + 46 * usage

// averages over one lap
export function measure(settings) {
  const frames = []
  let next = nextFrame(0, 0, settings)
  while (next.start < LAP) {
    frames.push(next)
    next = nextFrame(next.id + 1, next.start + next.time, settings)
  }
  const sum = (list, key) => list.reduce((total, frame) => total + frame[key], 0)
  const total = sum(frames, 'time')
  const slowest = frames.toSorted((a, b) => b.time - a.time)
  const worst = slowest.slice(0, Math.ceil(frames.length / 100))
  const usage = sum(frames, 'render') / total
  return {
    fps: (frames.length * 1000) / total,
    low: (worst.length * 1000) / sum(worst, 'time'),
    usage,
    watts: cardPower(usage, settings.card),
    degrees: temperature(usage),
    held: frames.filter(({ time, render }) => time > render).length / frames.length,
  }
}
