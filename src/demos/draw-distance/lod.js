import { CASTLE, KINDS, SIZE } from './valley.js'

// which version of every object to draw, no three.js here
export const LEVELS = {
  low: { distance: 300, detail: 0.5 },
  medium: { distance: 600, detail: 1 },
  high: { distance: 1100, detail: 2 },
  ultra: { distance: 2000, detail: 4 },
}
export const LEVEL_COLORS = ['#35d07f', '#f0d23c', '#ff8b3d', '#e5486b']
export const BAND = 0.14 // part of the distance used for blending two versions

// up to how many metres each version is used at detail 1. Small things also disappear sooner
export const RULES = {
  pine: { steps: [85, 190, 400], reach: 1, radius: 8 },
  oak: { steps: [85, 190, 400], reach: 1, radius: 8 },
  house: { steps: [110, 250, 550], reach: 1, radius: 8 },
  bale: { steps: [60, 120, 220], reach: 0.45, radius: 2 },
  castle: { steps: [260, 520, 900], reach: Infinity, radius: 45 }, // a landmark is never removed
}
export const TERRAIN_STEPS = [150, 340, 700]

export const levelAt = (steps, far, detail) => {
  const level = steps.findIndex((step) => far < step * detail)
  return level < 0 ? steps.length : level
}

export const createBuckets = (valley) =>
  Object.fromEntries(
    KINDS.map((kind) => [
      kind,
      RULES[kind].steps.concat(0).map(() => ({
        spot: new Float32Array(valley.objects[kind].count * 4),
        look: new Float32Array(valley.objects[kind].count * 3),
        count: 0,
      })),
    ]),
  )

function put(bucket, data, at, fade) {
  const { spot, look, count } = bucket
  for (let k = 0; k < 4; k++) spot[count * 4 + k] = data[at + k]
  look[count * 3] = data[at + 4]
  look[count * 3 + 1] = fade
  look[count * 3 + 2] = data[at + 5]
  bucket.count++
}

const outside = (planes, x, y, z, radius) => {
  for (const [a, b, c, d] of planes) if (a * x + b * y + c * z + d < -radius) return true
  return false
}

// planes = the sides of the camera's view. A positive fade shows that part of the pixels,
// a negative one shows the pixels the other version leaves empty
export function choose(valley, buckets, { eye, planes, distance, detail, blend }) {
  const result = { drawn: 0, versions: {} }
  for (const kind of KINDS) {
    const { data, squares, drawn } = valley.objects[kind]
    const { steps, reach, radius } = RULES[kind]
    const end = distance * reach
    const levels = buckets[kind]
    for (const bucket of levels) bucket.count = 0
    drawn.fill(0)
    let seen = 0
    for (const square of squares) {
      const half = SIZE / 32 / 2
      const gap = Math.hypot(square.x - eye[0], square.z - eye[2]) - half * 1.5
      if (gap > end) continue
      const middle = (square.low + square.high) / 2
      const around = half * 1.5 + (square.high - square.low) / 2 + radius
      if (outside(planes, square.x, middle, square.z, around)) continue

      for (let i = square.start; i < square.end; i++) {
        const at = i * 6
        const [x, y, z] = [data[at], data[at + 1], data[at + 2]]
        const far = Math.sqrt((x - eye[0]) ** 2 + (y - eye[1]) ** 2 + (z - eye[2]) ** 2)
        if (far > end || outside(planes, x, y + radius * 0.6, z, radius)) continue
        const level = levelAt(steps, far, detail)
        seen++
        drawn[i] = level + 1
        if (!blend) {
          put(levels[level], data, at, 1)
          continue
        }
        const left = (end - far) / (end * BAND)
        const next = level < steps.length ? steps[level] * detail : Infinity
        const change = (far - next * (1 - BAND)) / (next * BAND)
        if (left < 1) put(levels[level], data, at, Math.max(left, 0.001))
        else if (change > 0) {
          put(levels[level], data, at, -change)
          put(levels[level + 1], data, at, change)
        } else put(levels[level], data, at, 1)
      }
    }
    result.drawn += seen
    result.versions[kind] = seen
  }
  return result
}

const ORBIT = 430
const START = { yaw: 0.5, pitch: -0.2, zoom: 1 }
export const createFlight = () => ({ angle: 2.2, time: 0, ...START })
export const lookAhead = (flight) => Object.assign(flight, START)

export function fly(flight, dt, speed) {
  flight.time += dt
  flight.angle += (speed * dt) / ORBIT
}

export function balloonAt({ angle, time }) {
  return [
    CASTLE[0] * 0.3 + Math.cos(angle) * ORBIT,
    98 + Math.sin(time * 0.35) * 1.2,
    Math.sin(angle) * ORBIT,
  ]
}

export function directionOf({ angle, yaw, pitch }) {
  const turn = angle + Math.PI / 2 + yaw
  return [Math.cos(turn) * Math.cos(pitch), Math.sin(pitch), Math.sin(turn) * Math.cos(pitch)]
}
