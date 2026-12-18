export const PRESETS = [8, 15, 25]
export const MAX_SIZE = 40
export const MAX_TURN = 110

// where each stick comes to rest when nobody touches it, as a share of full tilt
export const WEAR = { new: 0.03, used: 0.12, worn: 0.22 }
const REST_ANGLE = 0.55
const NOISE = 0.012

// the simulated thumb: from, to (seconds), tilt, angle; an angle pair means a sweep
const LOOP = 13
const MOVES = [
  { from: 3, to: 4.8, tilt: 0.3, angle: 0 },
  { from: 5.8, to: 7.4, tilt: 0.85, angle: Math.PI - 0.2 },
  { from: 8.2, to: 11.8, tilt: 1, angle: [0, Math.PI * 2] },
]
const PUSH_TIME = 0.2
export const RECENTER_TIME = 0.6

const clamp01 = (value) => Math.max(0, Math.min(1, value))

export function simulatedThumb(time) {
  const t = time % LOOP
  const move = MOVES.find(({ from, to }) => t >= from && t < to)
  if (!move) return { x: 0, y: 0, touching: false, recentering: t < RECENTER_TIME }
  const progress = (t - move.from) / (move.to - move.from)
  const angle = Array.isArray(move.angle)
    ? move.angle[0] + (move.angle[1] - move.angle[0]) * progress
    : move.angle
  const tilt = move.tilt * clamp01((t - move.from) / PUSH_TIME) * clamp01((move.to - t) / PUSH_TIME)
  return { x: Math.cos(angle) * tilt, y: Math.sin(angle) * tilt, touching: true }
}

// what the sensor reports: a worn stick is off centre until the thumb pushes it away
export function readStick(thumb, wear, time) {
  const free = 1 - Math.min(1, Math.hypot(thumb.x, thumb.y))
  const rest = WEAR[wear]
  const x =
    thumb.x +
    free * (Math.cos(REST_ANGLE) * rest + NOISE * Math.sin(time * 7.3) * Math.cos(time * 3.1))
  const y =
    thumb.y +
    free * (Math.sin(REST_ANGLE) * rest + NOISE * Math.sin(time * 5.9) * Math.cos(time * 4.3))
  const length = Math.max(1, Math.hypot(x, y))
  return { x: x / length, y: y / length }
}

// one value from 0 to 1 past a dead zone of the given size
export function response(value, size, rescale) {
  if (value <= size) return 0
  return rescale ? Math.min(1, (value - size) / (1 - size)) : value
}

export function applyDeadzone({ x, y }, { size, shape, rescale }) {
  if (shape === 'axial') {
    return {
      x: Math.sign(x) * response(Math.abs(x), size, rescale),
      y: Math.sign(y) * response(Math.abs(y), size, rescale),
    }
  }
  const length = Math.hypot(x, y)
  if (length === 0) return { x: 0, y: 0 }
  const scale = response(length, size, rescale) / length
  return { x: x * scale, y: y * scale }
}

// how fast the camera turns by itself with the stick at rest, in degrees per second
export function driftSpeed(wear, settings) {
  const rest = { x: Math.cos(REST_ANGLE) * WEAR[wear], y: Math.sin(REST_ANGLE) * WEAR[wear] }
  const out = applyDeadzone(rest, settings)
  return Math.hypot(out.x, out.y) * MAX_TURN
}
