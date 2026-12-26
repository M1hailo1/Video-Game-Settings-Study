import { createRandom } from '../difficulty/fight.js'
import { cmPerTurn, createAim, PAD, turnBy, VIEW, ZOOM_VIEW } from './mouse.js'

export const EYE = 1.6
const BACK = 3.5 // seconds until a hit target is put back
const WIDE = 50 // degrees, from here a move counts as a big turn
const SHOT_GAP = 0.18
const ZOOM_TIME = 0.12

const row = (kind, radius, spots) => spots.map((at) => ({ kind, radius, at }))

export const TARGETS = [
  ...row(
    'mouse',
    0.14,
    [-2.4, -1.2, 0, 1.2, 2.4].map((x) => [x, 1.42, -12]),
  ),
  ...row(
    'mouse',
    0.14,
    [-1.8, -0.6, 0.6, 1.8].map((x) => [x, 2.32, -12.4]),
  ),
  ...row('balloon', 0.2, [
    [-6.4, 2.25, -1.5],
    [-6.4, 1.55, -0.8],
    [-6.4, 2.35, 0],
    [-6.4, 1.6, 0.8],
    [-6.4, 2.2, 1.5],
  ]),
  ...row('bottle', 0.15, [
    [6.2, 1.45, -1.4],
    [6.2, 1.45, -0.7],
    [6.2, 1.45, 0],
    [6.2, 1.45, 0.7],
    [6.2, 1.45, 1.4],
  ]),
  ...row('plate', 0.27, [
    [-1.5, 2.1, 8.6],
    [-0.5, 2.7, 8.6],
    [0.5, 2.1, 8.6],
    [1.5, 2.7, 8.6],
  ]),
].map((target, id) => ({ ...target, id }))

const DISTANCES = TARGETS.map(({ at: [x, y, z] }) => Math.hypot(x, y - EYE, z))
export const SPOTS = TARGETS.map(({ at: [x, y, z], radius }, i) => ({
  yaw: (Math.atan2(-x, -z) * 180) / Math.PI,
  pitch: (Math.asin((y - EYE) / DISTANCES[i]) * 180) / Math.PI,
  size: (Math.atan(radius / DISTANCES[i]) * 180) / Math.PI,
}))

// small moves between the mice, with big turns to the other stands in between
const ORDER = [2, 7, 0, 10, 4, 6, 20, 15, 1, 8, 3, 21, 5, 12, 17, 2, 7]
export const ROUNDS = ORDER.length - 1

const turned = (angle) => angle - Math.round(angle / 360) * 360

// degrees the aim still has to travel, x to the right and y down like the mouse
export function errorTo(aim, id) {
  const spot = SPOTS[id]
  return [
    turned(aim.yaw - spot.yaw) * Math.cos((spot.pitch * Math.PI) / 180),
    aim.pitch - spot.pitch,
  ]
}

const createBot = () => ({ wait: 0.8, move: null, pad: [0, 0], random: createRandom(5) })

export const createRange = () => ({
  time: 0,
  aim: createAim(),
  other: createAim(),
  zoom: 0,
  zooming: false,
  hand: { at: [0, 0], lifts: 0, up: 0, trail: [] },
  bot: createBot(),
  order: 0,
  hits: {},
  shots: [],
  lastShot: -1,
  test: null,
})

export const activeOf = (range) => ORDER[range.order % ORDER.length]
export const viewOf = ({ zoom }) => VIEW + (ZOOM_VIEW - VIEW) * zoom

const scaleOf = (range, zoomSens) => (range.zooming ? zoomSens : 1)

// the picture of the pad only knows how far the mouse went, so past the edge
// it is drawn as picked up and put down on the other side
function slide({ hand }, [x, y]) {
  const limits = [PAD.width / 2 - 3.5, PAD.height / 2 - 5.5]
  const next = [hand.at[0] + x, hand.at[1] + y]
  next.forEach((value, i) => {
    if (Math.abs(value) <= limits[i]) return
    next[i] = -Math.sign(value) * limits[i] * 0.9
    hand.lifts++
    hand.up = 0.25
    hand.trail = []
  })
  hand.at = next
  hand.trail.push(next)
  if (hand.trail.length > 90) hand.trail.shift()
}

// both aims get the same hand movement, only the settings differ
export function moveHand(range, cm, settings, otherSettings) {
  const scale = scaleOf(range, settings.zoomSens)
  turnBy(range.aim, cm, { ...settings, scale })
  turnBy(range.other, cm, { ...otherSettings, scale })
  slide(range, cm)
}

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / (values.length || 1)

export function startTest(range) {
  range.aim = createAim()
  range.other = createAim()
  range.order = 0
  range.hits = {}
  range.test = { started: 0, shots: 0, hits: 0, from: null, times: { fine: [], wide: [] }, over: 0 }
}

function nextRound(range) {
  const { test } = range
  range.order++
  if (!test) return
  const [x, y] = errorTo(range.aim, activeOf(range))
  const length = Math.hypot(x, y)
  test.started = range.time
  test.from = { way: [x / length, y / length], length, passed: false }
}

// overshot = the aim went past the far edge of the target before it was hit
function watch(range) {
  const { from } = range.test ?? {}
  if (!from || from.passed) return
  const id = activeOf(range)
  const [x, y] = errorTo(range.aim, id)
  const left = x * from.way[0] + y * from.way[1]
  // a turn the other way around is not an overshoot
  if (left > -SPOTS[id].size || left < -40) return
  from.passed = true
  range.test.over++
}

export function shoot(range) {
  if (range.time - range.lastShot < SHOT_GAP) return null
  range.lastShot = range.time
  const { test } = range
  const id = SPOTS.findIndex((spot, i) => {
    if (range.time - (range.hits[i] ?? -BACK) < BACK) return false
    return Math.hypot(...errorTo(range.aim, i)) < spot.size
  })
  const active = activeOf(range)
  range.shots = [...range.shots.slice(-5), { time: range.time, id }]
  if (test?.from) {
    test.shots++
    if (id === active) {
      test.hits++
      test.times[test.from.length > WIDE ? 'wide' : 'fine'].push(range.time - test.started)
    }
  }
  if (id >= 0) range.hits[id] = range.time
  // both halves of the comparison start the next move from the same place
  range.other = { ...createAim(), yaw: range.aim.yaw, pitch: range.aim.pitch }
  if (id !== active) return null
  nextRound(range)
  delete range.hits[activeOf(range)]
  if (!test || range.order < ORDER.length) return null
  range.test = null
  return {
    fine: mean(test.times.fine),
    wide: mean(test.times.wide),
    accuracy: test.hits / test.shots,
    over: test.over / ROUNDS,
  }
}

// a hand with a limited speed, a small tremble and a pad that ends.
// The strengths and weaknesses of every sensitivity come out of that by themselves
function stepBot(range, dt, settings, move) {
  const { bot } = range
  const { random } = bot
  if (bot.move) {
    const { cm, time } = bot.move
    const before = bot.move.done
    bot.move.done = Math.min(1, before + dt / time)
    const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10)
    const part = ease(bot.move.done) - ease(before)
    if (!bot.move.lifted) move(cm.map((value) => value * part))
    if (bot.move.done === 1) {
      bot.pad = bot.move.lifted ? [0, 0] : bot.pad.map((value, i) => value + cm[i])
      bot.wait = bot.move.lifted ? 0.02 : 0.09 + random() * 0.05
      bot.move = null
    }
    return false
  }
  bot.wait -= dt
  if (bot.wait > 0) return false

  const id = activeOf(range)
  const error = errorTo(range.aim, id)
  const size = Math.hypot(...error)
  if (size < SPOTS[id].size * 0.72) {
    bot.wait = 0.32
    range.zooming = false
    return true
  }
  range.zooming = TARGETS[id].at[2] < -12 && size < 9
  const cmPerDegree =
    cmPerTurn(settings.sens * settings.dpi) / 360 / scaleOf(range, settings.zoomSens)
  const shaky = () => random() + random() + random() - 1.5
  const wanted = error.map(
    (degrees) => degrees * cmPerDegree * (1 + shaky() * 0.14) + shaky() * 0.07,
  )
  const room = PAD.width / 2 - 3
  const reach = Math.max(-room, Math.min(room, bot.pad[0] + wanted[0])) - bot.pad[0]
  if (Math.abs(reach) < Math.min(2, Math.abs(wanted[0])) - 1e-6) {
    bot.move = { lifted: true, cm: [0, 0], time: 0.28, done: 0 }
    range.hand.up = 0.28
    range.hand.at = [0, 0]
    range.hand.trail = []
    range.hand.lifts++
    return false
  }
  const cm = [reach, wanted[1]]
  const length = Math.hypot(...cm)
  bot.move = { cm, time: 0.13 + 0.075 * Math.log2(1 + length / 0.15), done: 0 }
  return false
}

// returns the result when the last target of a test is hit
export function stepRange(range, dt, { player, settings, otherSettings }) {
  range.time += dt
  range.hand.up = Math.max(0, range.hand.up - dt)
  let result = null
  if (player === 'bot') {
    const move = (cm) => moveHand(range, cm, settings, otherSettings)
    if (stepBot(range, dt, settings, move)) result = shoot(range)
  }
  const goal = range.zooming ? 1 : 0
  const step = dt / ZOOM_TIME
  range.zoom += Math.max(-step, Math.min(step, goal - range.zoom))
  watch(range)
  return result
}

export function handOver(range) {
  range.bot = { ...createBot(), wait: 0.6 }
  range.zooming = false
  range.test = null
  range.hand.at = [0, 0]
  range.hand.trail = []
}
