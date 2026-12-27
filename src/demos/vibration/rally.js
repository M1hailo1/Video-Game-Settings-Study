export const SPEED = 26 // m/s
export const LAP = 624 // meters
export const HISTORY = 5 // seconds on the graph
export const SURFACES = ['asphalt', 'gravel', 'curb']
export const EVENTS = ['gear', 'jump', 'crash']
export const KINDS = ['motors', 'precise']
// same order as settings.vibration.levels
export const LEVELS = { off: 0, low: 0.4, high: 1 }

const STAGE = [
  [0, 'asphalt'],
  [130, 'curb'],
  [172, 'asphalt'],
  [215, 'gravel'],
  [400, 'asphalt'],
  [470, 'curb'],
  [502, 'asphalt'],
]
const PLAN = [
  [60, 'gear'],
  [250, 'gear'],
  [300, 'jump'],
  [430, 'gear'],
  [560, 'crash'],
  [606, 'gear'],
]

export const RAMP = { long: 11, high: 1.1, drop: 3 }
const LIFT = 2.2
export const AIR_TIME = (LIFT + Math.sqrt(LIFT ** 2 + 4 * 4.9 * RAMP.high)) / 9.8

const wrap = (s) => ((s % LAP) + LAP) % LAP
export const surfaceAt = (s, only) =>
  only === 'stage' ? STAGE.findLast(([from]) => wrap(s) >= from)[1] : only

export const createRally = () => ({
  time: 0,
  s: 20,
  added: [], // events from the buttons
  motors: { low: 0, high: 0 },
  precise: { low: 0, high: 0 },
  drive: { low: 0, high: 0 },
  history: [],
})

// everything on the road from a little behind the car to far ahead
export function eventsNear({ s, added }, only, behind = 60, ahead = 260) {
  const lap = Math.floor(s / LAP)
  const planned =
    only === 'stage'
      ? [-1, 0, 1].flatMap((n) => PLAN.map(([at, type]) => ({ at: at + (lap + n) * LAP, type })))
      : []
  return [...planned, ...added].filter(({ at }) => at > s - behind && at < s + ahead)
}

// a ramp and a barrel need some road before the car reaches them
export function addEvent(rally, type) {
  const far = { gear: 0.01, jump: 15, crash: 20 }[type]
  rally.added = [...rally.added.filter(({ at }) => at > rally.s - 80), { at: rally.s + far, type }]
}

export function roadHeight(s, events) {
  let height = 0
  for (const { at, type } of events) {
    if (type !== 'jump') continue
    const before = at - s
    if (before >= 0 && before < RAMP.long) {
      const up = 1 - before / RAMP.long
      height = Math.max(height, RAMP.high * up * up * (3 - 2 * up))
    } else if (before < 0 && before > -RAMP.drop) {
      height = Math.max(height, RAMP.high * (1 + before / RAMP.drop))
    }
  }
  return height
}

// seconds since the car left the last ramp, or null when it is on the ground
export function airOf({ s }, events) {
  const jump = events.findLast(({ at, type }) => type === 'jump' && at <= s)
  const age = jump && (s - jump.at) / SPEED
  return jump && age < AIR_TIME ? age : null
}

export const carHeight = (rally, events) => {
  const air = airOf(rally, events)
  if (air === null) return roadHeight(rally.s, events)
  return RAMP.high + LIFT * air - 4.9 * air * air
}

const hash = (n) => {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}
const noise = (x) => {
  const n = Math.floor(x)
  const f = x - n
  return hash(n) + (hash(n + 1) - hash(n)) * f * f * (3 - 2 * f)
}

// what the game asks for: low is the big left motor, high the small right one
export function driveAt(rally, only) {
  const { s, time } = rally
  const events = eventsNear(rally, only, 60, 0)
  let [low, high] = [0, 0.07]
  if (airOf(rally, events) === null) {
    const surface = surfaceAt(s, only)
    if (surface === 'gravel') {
      low += 0.16 + 0.34 * noise(time * 9)
      high += 0.1 + 0.75 * noise(time * 26) ** 2
    } else if (surface === 'curb') {
      const tick = Math.exp(-(time % 0.11) / 0.024)
      low += 0.6 * tick
      high += 0.8 * tick
    }
  }
  for (const { at, type } of events) {
    const age = (s - at) / SPEED - (type === 'jump' ? AIR_TIME : 0)
    if (age < 0) continue
    if (type === 'gear' && age < 0.05) {
      low += 0.5
      high += 0.9
    } else if (type === 'jump') {
      low += Math.exp(-age / 0.15)
      high += 0.6 * Math.exp(-age / 0.06)
    } else if (type === 'crash') {
      low += 1.2 * Math.exp(-age / 0.25)
      high += 1.1 * Math.exp(-age / 0.12)
    }
  }
  return { low: Math.min(1, low), high: Math.min(1, high) }
}

// seconds a motor needs to follow, a heavy weight is slower. A precise actuator has
// no weight to spin up, so it follows almost at once
const LAG = {
  motors: { low: [0.09, 0.13], high: [0.045, 0.08] },
  precise: { low: [0.006, 0.008], high: [0.004, 0.006] },
}

export function stepRally(rally, dt, { only, strength }) {
  if (dt <= 0) return
  // clicks are shorter than a frame, so the motors get smaller steps
  const parts = Math.ceil(dt / 0.004)
  const part = dt / parts
  for (let i = 0; i < parts; i++) {
    const before = rally.s
    rally.time += part
    rally.s += SPEED * part
    const wanted = driveAt(rally, only)
    rally.drive = { low: wanted.low * strength, high: wanted.high * strength }
    for (const kind of KINDS) {
      for (const side of ['low', 'high']) {
        const goal = rally.drive[side]
        const now = rally[kind][side]
        const [up, down] = LAG[kind][side]
        rally[kind][side] += (goal - now) * (1 - Math.exp(-part / (goal > now ? up : down)))
      }
    }
    if (i % 2) continue
    const felt = (at, type) => at + (type === 'jump' ? AIR_TIME * SPEED : 0)
    const events = eventsNear(rally, only, 60, 0)
    const reached = events.find(
      ({ at, type }) => felt(at, type) <= rally.s && felt(at, type) > before - SPEED * part,
    )
    rally.history.push({
      time: rally.time,
      motors: { ...rally.motors },
      precise: { ...rally.precise },
      surface: airOf(rally, events) === null ? surfaceAt(rally.s, only) : 'air',
      event: reached?.type,
    })
  }
  const from = rally.time - HISTORY
  const old = rally.history.findIndex(({ time }) => time >= from)
  if (old > 0) rally.history.splice(0, old)
}
