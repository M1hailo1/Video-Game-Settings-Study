import { createRandom } from '../difficulty/fight.js'

export const LENGTH = 1440 // meters until the canyon repeats
export const MIDDLE = 24 // height of the middle of the course
export const GAP = 90 // between two rings
export const RING = 4.2
export const TEST_RINGS = 12

const SPEED = 31
const PITCH = 0.55 // radians with the stick all the way
const ROLL = 0.75
const FULL = 4 // cm of hand movement for the whole way of the stick
const RETURN = 0.55 // seconds, how slowly the stick goes back to the middle
const LIMIT = { x: 12, y: 13 }
const CLEAR_MOVE = 0.2 // smaller hand movements don't count as a decision

const ROUND = (Math.PI * 2) / LENGTH
export const pathAt = (s) => 28 * Math.sin(ROUND * s) + 13 * Math.sin(ROUND * 3 * s + 1)
export const slopeAt = (s) =>
  28 * ROUND * Math.cos(ROUND * s) + 39 * ROUND * Math.cos(ROUND * 3 * s + 1)

// every ring is clearly higher or lower than the one before it
const RINGS = (() => {
  const random = createRandom(17)
  let y = 0
  return Array.from({ length: LENGTH / GAP }, () => {
    let next = y
    while (Math.abs(next - y) < 7) next = -9 + random() * 18
    y = next
    return { x: -5 + random() * 10, y }
  })
})()
export const ringAt = (n) => RINGS[n % RINGS.length]

const createPlane = () => ({ x: 0, y: 0, pitch: 0, roll: 0 })

export const createFlight = () => ({
  time: 0,
  s: 0,
  // forward = the hand pushes the mouse away, both go from -1 to 1
  hand: { forward: 0, right: 0 },
  pending: [0, 0],
  plane: createPlane(),
  other: createPlane(),
  passed: {}, // ring number -> { main, other }
  decision: 0,
  test: null,
})

export const nextRing = ({ s }) => Math.floor(s / GAP) + 1

// a stick that is pulled back always lifts the nose, the setting only decides
// whether the hand on the mouse pulls it or pushes it
export const pullOf = ({ hand }, inverted) => (inverted ? -hand.forward : hand.forward)

const clamp = (value, limit = 1) => Math.max(-limit, Math.min(limit, value))

function fly(plane, pull, right, dt) {
  const follow = 1 - Math.exp(-dt * 5)
  plane.pitch += (pull * PITCH - plane.pitch) * follow
  plane.roll += (right * ROLL - plane.roll) * follow
  // both canyon edges level the plane out, equally at the top and at the bottom
  const room = (value, way, limit) => (value * way > 0 ? Math.max(0, 1 - (value / limit) ** 6) : 1)
  plane.y += SPEED * Math.sin(plane.pitch) * room(plane.y, plane.pitch, LIMIT.y) * dt
  plane.x += SPEED * 0.45 * Math.sin(plane.roll) * room(plane.x, plane.roll, LIMIT.x) * dt
}

function moveHand(flight, forward, right) {
  const { hand } = flight
  hand.forward = clamp(hand.forward + forward)
  hand.right = clamp(hand.right + right)
}

function steerBot(flight, dt, inverted) {
  const { plane, s, hand } = flight
  const ahead = nextRing(flight)
  const target = ringAt(ahead)
  const far = Math.max(16, (ahead * GAP - s) * 0.62)
  const pull = clamp(Math.atan2(target.y - plane.y, far) / PITCH)
  const right = clamp((target.x - plane.x) / (far * 0.45 * ROLL))
  const quick = 1 - Math.exp(-dt * 6)
  const wanted = inverted ? -pull : pull
  moveHand(flight, (wanted - hand.forward) * quick, (right - hand.right) * quick)
}

function steerPlayer(flight, dt) {
  const [x, y] = flight.pending
  flight.pending = [0, 0]
  const back = Math.exp(-dt / RETURN)
  flight.hand.forward *= back
  flight.hand.right *= back
  moveHand(flight, -y / FULL, x / FULL)
  flight.decision += -y / FULL
}

function judge(flight, inverted) {
  const { test } = flight
  if (!test || test.decided || Math.abs(flight.decision) < CLEAR_MOVE) return
  test.decided = true
  const way = Math.sign(flight.decision) * (inverted ? -1 : 1)
  if (way !== test.needed) test.wrong++
}

function askNext(flight) {
  flight.decision = 0
  if (!flight.test) return
  flight.test.decided = false
  flight.test.needed = Math.sign(ringAt(nextRing(flight)).y - flight.plane.y)
}

const through = (plane, ring) => Math.hypot(plane.x - ring.x, plane.y - ring.y) < RING

// returns the result when the last ring of a test is behind the plane
export function stepFlight(flight, dt, { player, inverted }) {
  if (dt <= 0 || player === 'none') return null
  flight.time += dt
  const ahead = nextRing(flight)
  if (player === 'bot') steerBot(flight, dt, inverted)
  else {
    steerPlayer(flight, dt)
    judge(flight, inverted)
  }
  fly(flight.plane, pullOf(flight, inverted), flight.hand.right, dt)
  fly(flight.other, pullOf(flight, !inverted), flight.hand.right, dt)
  flight.s += SPEED * dt
  if (nextRing(flight) === ahead) return null

  const ring = ringAt(ahead)
  const hit = through(flight.plane, ring)
  flight.passed[ahead] = { main: hit, other: through(flight.other, ring) }
  delete flight.passed[ahead - 4]
  const { test } = flight
  if (test) {
    test.done++
    if (hit) test.hits++
    if (test.done === TEST_RINGS) {
      flight.test = null
      return { hits: test.hits, wrong: test.wrong }
    }
  }
  askNext(flight)
  return null
}

// both planes go back to the middle, half a gap before the next ring
export function restart(flight, test = false) {
  Object.assign(flight, createFlight(), { time: flight.time })
  if (test) flight.test = { done: 0, hits: 0, wrong: 0, decided: false, needed: 0 }
  askNext(flight)
}

// the plane keeps doing the same, so the hand has to change sides
export function swapHand(flight) {
  flight.hand.forward *= -1
}

// for people who asked for less motion: the hand pushes and both planes hold still
export function holdStill(flight, inverted) {
  restart(flight)
  flight.hand.forward = 0.6
  flight.plane.pitch = pullOf(flight, inverted) * PITCH
  flight.other.pitch = pullOf(flight, !inverted) * PITCH
}
