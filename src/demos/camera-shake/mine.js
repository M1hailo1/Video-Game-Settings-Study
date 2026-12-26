import { createRandom } from '../difficulty/fight.js'
import { fade, hitAt, PACES } from './shake.js'

export const WIDTH = 2.35
export const HEIGHT = 3
export const LANE = 0.62 // the player walks beside the rails
export const RAILS = -0.62
export const EYE = 1.62
export const FRAMES = 30 // wooden supports around the loop
export const CHARGES = 15
export const ROCKS = 16 // per event
export const SLOTS = 5
const SAMPLES = 1440
const GRAVITY = 9.8
const BLAST = { power: 1.05, reach: 30 }
const FALL = { power: 0.5, reach: 16 }
const REST = 22 // seconds until a used charge can come back

// the tunnel is a closed loop, so the player can run forever
function measure() {
  const points = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const angle = (i / SAMPLES) * Math.PI * 2
    const radius = 20 + 3.2 * Math.sin(2 * angle + 0.6) + 1.7 * Math.sin(3 * angle)
    return [Math.cos(angle) * radius, 0.7 * Math.sin(2 * angle), -Math.sin(angle) * radius]
  })
  const lengths = [0]
  for (let i = 1; i <= SAMPLES; i++) {
    const [a, b] = [points[i - 1], points[i]]
    lengths.push(lengths[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))
  }
  return { points, lengths }
}

const { points, lengths } = measure()
export const LENGTH = lengths[SAMPLES]

const wrap = (s) => ((s % LENGTH) + LENGTH) % LENGTH

function middleAt(s) {
  s = wrap(s)
  let [low, high] = [0, SAMPLES]
  while (high - low > 1) {
    const mid = (low + high) >> 1
    if (lengths[mid] <= s) low = mid
    else high = mid
  }
  const t = (s - lengths[low]) / (lengths[high] - lengths[low])
  return points[low].map((value, i) => value + (points[high][i] - value) * t)
}

// yaw 0 looks along -z, like a three.js camera
export function yawAt(s) {
  const [a, b] = [middleAt(s - 0.4), middleAt(s + 0.4)]
  return Math.atan2(a[0] - b[0], a[2] - b[2])
}

export function pointAt(s, side = 0, height = 0) {
  const [x, y, z] = middleAt(s)
  const yaw = yawAt(s)
  return [x + Math.cos(yaw) * side, y + height, z - Math.sin(yaw) * side]
}

// distance along the tunnel, negative when the spot is behind
export function ahead(from, to) {
  const way = wrap(to - from)
  return way > LENGTH / 2 ? way - LENGTH : way
}

export const chargeSpot = (i) => ((i + 0.5) * LENGTH) / CHARGES
export const chargeSide = (i) => (i % 2 ? 1 : -1)

export const createRun = () => ({
  time: 0,
  way: 0,
  speed: 0,
  effort: 0,
  stride: 0,
  trauma: 0,
  tremble: 0,
  yaw: 0,
  pitch: 0,
  used: {},
  events: [],
  count: 0,
  nextBlast: 3.5,
  nextFall: 1.6,
})

function fallTime(height) {
  return Math.sqrt((2 * height) / GRAVITY)
}

function addEvent(run, event) {
  const random = createRandom(run.count * 977 + 13)
  const blast = event.kind === 'blast'
  const away = -Math.sign(event.side)
  const rocks = Array.from({ length: ROCKS }, () => {
    const size = blast ? 0.05 + random() ** 2 * 0.17 : 0.07 + random() ** 1.6 * 0.24
    const along = blast ? (random() - 0.5) * 5 : (random() - 0.5) * 0.7
    const across = blast ? away * (0.3 + random() * 3.4) : (random() - 0.5) * 0.5
    return {
      size,
      along: blast ? 0 : (random() - 0.5) * 1.1,
      across,
      speed: along,
      up: blast ? 1.5 + random() * 3.6 : 0,
      wait: blast ? 0 : random() * 0.45,
      spin: [random() * 6, random() * 6, random() * 6],
      rate: 4 + random() * 9,
    }
  })
  run.events = [
    ...run.events.filter(({ slot }) => slot !== run.count % SLOTS),
    { ...event, rocks, slot: run.count % SLOTS, id: run.count, born: run.time, landed: blast },
  ]
  run.count++
}

function hit(run, amount) {
  run.trauma = Math.min(1, run.trauma + amount)
  run.tremble = Math.min(1, run.tremble + amount)
}

// sets off the charge closest to the wanted distance
export function explode(run, distance) {
  let best = 0
  let bestScore = Infinity
  for (let i = 0; i < CHARGES; i++) {
    const score = Math.abs(ahead(run.way, chargeSpot(i)) - distance) + (i in run.used ? 9 : 0)
    if (score < bestScore) [best, bestScore] = [i, score]
  }
  run.used[best] = run.time
  const s = chargeSpot(best)
  addEvent(run, { kind: 'blast', s, side: chargeSide(best) * (WIDTH - 0.45), height: 1.35 })
  hit(run, hitAt(Math.abs(ahead(run.way, s)), BLAST.power, BLAST.reach))
}

function dropRocks(run) {
  const random = createRandom(run.count * 31 + 7)
  const s = run.way + run.speed * 1.4 + 3 + random() * 6
  // never on the player's side of the tunnel
  addEvent(run, { kind: 'fall', s, side: -0.75 - random() * 0.9, height: HEIGHT - 0.35 })
}

export function stepRun(run, dt, pace, collapsing) {
  const { speed, stride, bob } = PACES[pace]
  const follow = 1 - Math.exp(-dt * 3.5)
  run.time += dt
  run.speed += (speed - run.speed) * follow
  run.effort += (bob - run.effort) * follow
  run.way = wrap(run.way + run.speed * dt)
  run.stride += (run.speed * dt) / stride
  run.trauma = fade(run.trauma, dt)
  run.tremble *= Math.exp(-dt * 0.7)

  for (const event of run.events) {
    if (!event.landed && run.time - event.born > fallTime(event.height) + 0.12) {
      event.landed = true
      hit(run, hitAt(Math.abs(ahead(run.way, event.s)), FALL.power, FALL.reach))
    }
  }
  for (const [i, time] of Object.entries(run.used)) {
    const way = ahead(run.way, chargeSpot(Number(i)))
    if (run.time - time > REST && (way < -4 || way > 30)) delete run.used[i]
  }
  if (!collapsing) {
    run.nextBlast = run.time + 4
    run.nextFall = run.time + 1.5
    return
  }
  if (run.time > run.nextBlast) {
    run.nextBlast = run.time + 9
    explode(run, 9 + run.speed)
  }
  if (run.time > run.nextFall) {
    run.nextFall = run.time + 3.1 + (run.count % 3) * 0.8
    dropRocks(run)
  }
}

// where one rock of an event is, from its age alone, so both canvases agree
export function rockAt(event, rock, time) {
  const age = Math.max(0, time - event.born - rock.wait)
  const floor = rock.size * 0.55
  const top = event.height
  const lands = (rock.up + Math.sqrt(rock.up ** 2 + 2 * GRAVITY * (top - floor))) / GRAVITY
  const flying = Math.min(age, lands)
  // it slides a little after landing
  const slide = lands + (age > lands ? 0.16 * (1 - Math.exp((lands - age) * 5)) : 0)
  const moved = age > lands ? slide : flying
  const limit = WIDTH - 0.45
  const side = event.side + rock.across * (event.kind === 'blast' ? moved * 0.75 : moved)
  return {
    s: event.s + rock.along + rock.speed * moved,
    side: Math.max(-limit, Math.min(limit, side)),
    height: top + rock.up * flying - (GRAVITY / 2) * flying ** 2,
    turn: rock.rate * moved,
  }
}
