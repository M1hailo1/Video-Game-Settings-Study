import { createRandom } from '../difficulty/fight.js'
import { ease, REACH, TARGET, TEMPOS, turnBy } from './accel.js'

export const EYE = 1.6
export const HALL = { x: 5.5, z: 6.5, height: 3.6 }
export const BOARD = { radius: 0.62, thick: 0.12 }
export const FLIGHT = 0.16 // seconds until a thrown star lands
export const LEARN = 4 // throws with the light on
export const BLIND = 8
export const KEPT = 24 // stars in the walls

const RAD = Math.PI / 180
const MAX_PITCH = 80
const BACK_TIME = 0.45
const DARK_FROM = 4 // degrees, where the light goes out
const THROW_FROM = 15
const MIX = ['medium', 'slow', 'fast', 'medium', 'fast', 'slow']
const BLIND_ORDER = ['slow', 'fast', 'fast', 'slow', 'fast', 'slow', 'slow', 'fast']

const side = HALL.x / Math.tan(TARGET * RAD)
// [x, z] on the walls, the first one is the target of the lesson
export const BOARDS = [
  [HALL.x, -side],
  [-HALL.x, -side],
  [-HALL.x, 2.6],
  [0, HALL.z],
]

const createAim = () => ({ turn: 0, pitch: 0 })

export const createTraining = () => ({
  time: 0,
  aim: createAim(),
  other: createAim(),
  speed: 0,
  pending: [0, 0],
  stars: [],
  lastThrow: -9,
  // ready -> moving (only the simulated hand) -> landed -> back
  phase: { name: 'ready', since: 0 },
  move: null,
  round: 0,
  dark: false,
  test: null,
  random: createRandom(8),
})

const enter = (training, name) => {
  training.phase = { name, since: training.time }
}

// where a star thrown along the aim hits the room
function land({ turn, pitch }) {
  const way = [
    Math.sin(turn * RAD) * Math.cos(pitch * RAD),
    Math.sin(pitch * RAD),
    -Math.cos(turn * RAD) * Math.cos(pitch * RAD),
  ]
  const from = [0, EYE, 0]
  const walls = [HALL.x, way[1] > 0 ? HALL.height - EYE : EYE, HALL.z]
  const times = way.map((value, i) => walls[i] / Math.max(1e-6, Math.abs(value)))
  const time = Math.min(...times)
  const axis = times.indexOf(time)
  const normal = [0, 0, 0]
  normal[axis] = -Math.sign(way[axis])
  const reach = (shorter) => {
    const length = (walls[axis] - shorter) / Math.abs(way[axis])
    return from.map((value, i) => value + way[i] * length)
  }
  const at = reach(BOARD.thick)
  const onBoard =
    axis !== 1 &&
    BOARDS.some(([x, z]) => {
      const flat = axis === 0 ? at[2] - z : at[0] - x
      const wall = axis === 0 ? x * way[0] > 0 && Math.abs(x) === HALL.x : z * way[2] > 0
      return wall && Math.hypot(flat, at[1] - EYE) < BOARD.radius
    })
  return { at: onBoard ? at : reach(0), normal }
}

function turnBoth(training, cm, speed, on) {
  for (const [aim, accelerated] of [
    [training.aim, on],
    [training.other, !on],
  ]) {
    aim.turn += turnBy(cm[0], speed, accelerated)
    const pitch = aim.pitch - turnBy(cm[1], speed, accelerated)
    aim.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitch))
  }
}

export function throwStar(training, tempo = 'free') {
  const { aim, other, random, time } = training
  training.lastThrow = time
  training.stars = [
    ...training.stars.slice(1 - KEPT),
    { time, tempo, turn: aim.turn, main: land(aim), other: land(other), spin: random() * 6 },
  ]
}

export const promptOf = ({ test }) =>
  test && test.throws.length >= LEARN ? BLIND_ORDER[test.throws.length - LEARN] : 'medium'

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length

// returns the result after the last throw of a test
export function playerThrow(training) {
  const { test, aim } = training
  if (!test) {
    if (training.time - training.lastThrow > 0.2) throwStar(training)
    return null
  }
  if (training.phase.name !== 'ready' || aim.turn < THROW_FROM) return null
  const tempo = promptOf(training)
  throwStar(training, tempo)
  test.throws.push({ tempo, error: aim.turn - TARGET })
  training.dark = false
  enter(training, 'landed')
  if (test.throws.length < LEARN + BLIND) return null
  training.test = null
  const blind = test.throws.slice(LEARN)
  const errors = (name) => blind.filter((one) => one.tempo === name).map(({ error }) => error)
  return {
    slow: mean(errors('slow')),
    fast: mean(errors('fast')),
    miss: mean(blind.map(({ error }) => Math.abs(error))),
  }
}

// also used when the settings change, because old stars would mix two lessons
export function restart(training, test = false) {
  Object.assign(training, createTraining(), {
    time: training.time,
    test: test ? { throws: [] } : null,
  })
  enter(training, 'ready')
}

function comeBack(training) {
  const { phase, time } = training
  if (!phase.from) phase.from = [{ ...training.aim }, { ...training.other }]
  const left = 1 - ease(Math.min(1, (time - phase.since) / BACK_TIME))
  ;[training.aim, training.other].forEach((aim, i) => {
    aim.turn = phase.from[i].turn * left
    aim.pitch = phase.from[i].pitch * left
  })
  if (left === 0) enter(training, 'ready')
}

function stepBot(training, dt, { on, tempo }) {
  const { phase, random, time } = training
  const waited = time - phase.since
  if (phase.name === 'ready' && waited > 0.6) {
    const name = tempo === 'mix' ? MIX[training.round++ % MIX.length] : tempo
    const shaky = () => random() + random() - 1
    training.move = {
      tempo: name,
      time: TEMPOS[name],
      cm: [REACH * (1 + shaky() * 0.025), shaky() * 0.35],
      done: 0,
    }
    enter(training, 'moving')
  } else if (phase.name === 'moving') {
    const { move } = training
    const before = move.done
    move.done = Math.min(1, before + dt / move.time)
    const part = ease(move.done) - ease(before)
    const cm = move.cm.map((value) => value * part)
    // the last frame can cover less time than the others
    const speed = Math.hypot(...cm) / Math.max(1e-6, (move.done - before) * move.time)
    training.speed = speed
    turnBoth(training, cm, speed, on)
    if (move.done === 1) enter(training, 'aimed')
  } else if (phase.name === 'aimed' && waited > 0.12) {
    throwStar(training, training.move.tempo)
    enter(training, 'landed')
  } else if (phase.name === 'landed' && waited > 0.9) enter(training, 'back')
  else if (phase.name === 'back') comeBack(training)
  if (phase.name !== 'moving') training.speed *= Math.exp(-dt * 20)
}

function stepPlayer(training, dt, { on }) {
  const cm = training.pending
  training.pending = [0, 0]
  // the mouse and the screen don't tick together, so the speed is smoothed a little
  const now = Math.hypot(...cm) / dt
  training.speed += (now - training.speed) * (1 - Math.exp(-dt / 0.02))
  const { name, since } = training.phase
  if (name === 'landed' && training.time - since > 1) enter(training, 'back')
  else if (name === 'back') comeBack(training)
  if (name !== 'ready') return
  turnBoth(training, cm, training.speed, on)
  if (training.test?.throws.length >= LEARN) {
    training.dark = Math.abs(training.aim.turn) > DARK_FROM
  }
}

export function stepTraining(training, dt, options) {
  if (dt <= 0) return
  training.time += dt
  if (options.player === 'bot') stepBot(training, dt, options)
  else if (options.player === 'you') stepPlayer(training, dt, options)
}

// for people who asked for less motion: the finished wall without the turning
export function fillWall(training, options) {
  while (training.stars.length < 12) stepTraining(training, 1 / 120, { ...options, player: 'bot' })
  while (training.phase.name !== 'ready') {
    stepTraining(training, 1 / 120, { ...options, player: 'bot' })
  }
}

// the mouse was just locked or let go
export function handOver(training) {
  training.test = null
  training.dark = false
  training.pending = [0, 0]
  enter(training, 'back')
}
