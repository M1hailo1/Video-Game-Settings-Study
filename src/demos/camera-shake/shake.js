// same order as settings.camera-shake.levels
export const LEVELS = {
  off: { shake: 0, bob: 0 },
  low: { shake: 0.35, bob: 0.35 },
  full: { shake: 1, bob: 1 },
}
export const KINDS = ['move', 'turn', 'both']
export const NOISES = ['jumpy', 'smooth']
export const PACES = {
  stand: { speed: 0, stride: 1.5, bob: 0 },
  walk: { speed: 1.9, stride: 1.5, bob: 1 },
  run: { speed: 4.6, stride: 2.8, bob: 2.1 },
}

const FADE = 0.5 // trauma lost per second
const RATE = 11 // how many times per second the smooth noise picks a new direction
const JUMPS = 30
export const REACH = { x: 0.09, y: 0.08, yaw: 0.045, pitch: 0.04, roll: 0.06 }
const DEGREE = Math.PI / 180

export const STILL = { x: 0, y: 0, yaw: 0, pitch: 0, roll: 0 }

function hash(n, channel) {
  const value = Math.sin(n * 127.1 + channel * 311.7) * 43758.5453
  return (value - Math.floor(value)) * 2 - 1
}

function smoothNoise(time, channel) {
  const n = Math.floor(time)
  const t = time - n
  return hash(n, channel) + (hash(n + 1, channel) - hash(n, channel)) * t * t * (3 - 2 * t)
}

export const fade = (trauma, dt) => Math.max(0, trauma - FADE * dt)

// squared, so small hits stay small and the end of a big one is soft
export const strengthOf = (trauma) => trauma * trauma

// closer explosions shake more
export const hitAt = (distance, power, reach) => power * Math.max(0, 1 - distance / reach) ** 1.3

export function shakeOffset({ trauma, time }, { shake, kind, noise }) {
  const amount = strengthOf(trauma) * shake
  if (!amount) return STILL
  const at = (channel) =>
    amount *
    (noise === 'smooth'
      ? smoothNoise(time * RATE, channel)
      : hash(Math.floor(time * JUMPS), channel))
  const [moves, turns] = [kind !== 'turn' ? 1 : 0, kind !== 'move' ? 1 : 0]
  return {
    x: at(1) * REACH.x * moves,
    y: at(2) * REACH.y * moves,
    yaw: at(3) * REACH.yaw * turns,
    pitch: at(4) * REACH.pitch * turns,
    roll: at(5) * REACH.roll * turns,
  }
}

// one stride is two steps: the head drops twice, but leans left and right only once
export function bobOffset({ stride, effort }, bob) {
  const amount = effort * bob
  const angle = stride * Math.PI * 2
  return {
    x: Math.sin(angle) * 0.022 * amount,
    y: -Math.cos(angle * 2) * 0.026 * amount,
    yaw: 0,
    pitch: Math.sin(angle * 2) * 0.22 * DEGREE * amount,
    roll: -Math.sin(angle) * 0.4 * DEGREE * amount,
  }
}

export function cameraOffset(run, settings) {
  const [hit, step] = [shakeOffset(run, settings), bobOffset(run, settings.bob)]
  return Object.fromEntries(Object.keys(STILL).map((key) => [key, hit[key] + step[key]]))
}

// how far from the crosshair a target at this distance ends up, in meters
export const missAt = (offset, distance) =>
  Math.hypot(
    offset.x + Math.tan(offset.yaw) * distance,
    offset.y + Math.tan(offset.pitch) * distance,
  )
