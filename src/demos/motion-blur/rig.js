import { Matrix4, Quaternion, Vector3 } from 'three'
import { CLASHES, FIGHTERS, HITS, smooth, yawOf } from './choreography.js'

// lengths as shares of a person's size
export const BONES = { hips: 0.88, thigh: 0.45, shin: 0.45, ankle: 0.07, arm: 0.29, forearm: 0.31 }
export const BLADES = { warrior: 0.92, sword: 2.6, spear: 2.1 }
const SWING = 0.55

const X = new Vector3(1, 0, 0)
const Y = new Vector3(0, 1, 0)
const Z = new Vector3(0, 0, 1)
const vector = (x, y, z) => new Vector3(x, y, z)
const about = (axis, angle) => new Quaternion().setFromAxisAngle(axis, angle)
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const SIDES = { left: 1, right: -1 }

// a matrix whose y runs along the bone and whose z leans towards `front`
export function along(from, direction, front) {
  const y = direction.clone().normalize()
  const x = y.clone().cross(front)
  if (x.lengthSq() < 1e-8) x.copy(X)
  x.normalize()
  const z = x.clone().cross(y)
  return new Matrix4().makeBasis(x, y, z).setPosition(from)
}

// two bones that reach from `from` to `to`, with the joint bent towards the pole
function reach(from, to, first, second, pole) {
  const line = to.clone().sub(from)
  const length = clamp(line.length(), Math.abs(first - second) + 0.01, (first + second) * 0.998)
  line.normalize()
  const across = (first * first - second * second + length * length) / (2 * length)
  const out = Math.sqrt(Math.max(0, first * first - across * across))
  const bend = pole.clone().addScaledVector(line, -pole.dot(line)).normalize()
  return {
    joint: from.clone().addScaledVector(line, across).addScaledVector(bend, out),
    end: from.clone().addScaledVector(line, length),
    bend,
  }
}

// feet stay where they were put down until it's their turn to step
function plant(fighter, side, step) {
  const offset = side === 'left' ? 0 : 0.5
  const time = (step + 1 - offset) * fighter.step
  const [x, z] = fighter.place(time)
  const yaw = yawOf(fighter, time)
  const [sx, sz] = fighter.stance[side].map((value) => value * fighter.scale)
  return {
    x: x + sx * Math.cos(yaw) + sz * Math.sin(yaw),
    z: z - sx * Math.sin(yaw) + sz * Math.cos(yaw),
    yaw,
  }
}

function footOnGround(fighter, side, time) {
  const phase = time / fighter.step + (side === 'left' ? 0 : 0.5)
  const step = Math.floor(phase)
  const [from, to] = [plant(fighter, side, step - 1), plant(fighter, side, step)]
  const swing = clamp((phase - step) / SWING, 0, 1)
  const t = smooth(0, 1, swing)
  const distance = Math.hypot(to.x - from.x, to.z - from.z)
  const lift = Math.sin(swing * Math.PI) * Math.min(0.2 * fighter.scale, distance * 0.3)
  const turn = Math.atan2(Math.sin(to.yaw - from.yaw), Math.cos(to.yaw - from.yaw))
  return {
    position: vector(
      from.x + (to.x - from.x) * t,
      BONES.ankle * fighter.scale + lift,
      from.z + (to.z - from.z) * t,
    ),
    yaw: from.yaw + turn * t,
    pitch: (lift / fighter.scale) * 2.2,
  }
}

const IN_AIR = { left: [0.13, -0.5, 0.2], right: [-0.13, -0.58, -0.14] }

function hands(fighter, time) {
  const right = fighter.right(time)
  if (fighter.left) return { right, left: fighter.left(time) }
  // the warrior holds the hilt with both hands
  const length = Math.hypot(...right.direction)
  const hand = right.hand.map((value, i) => value - (right.direction[i] / length) * 0.15)
  return { right, left: { hand, direction: right.direction } }
}

// hips and chest; enough for anything that hangs from the body
export function torso(fighter, time) {
  const { scale } = fighter
  const [x, z] = fighter.place(time)
  const up = fighter.up(time)
  const air = Math.max(smooth(0.03, 0.22, up), fighter.tuck(time))
  const held = hands(fighter, time)
  const [r, l] = [held.right.hand, held.left.hand]
  const twist = clamp((r[2] - l[2]) * 0.9 + (r[0] + l[0]) * 0.75, -0.95, 0.95)
  const lean = fighter.lean(time)

  const facing = about(Y, yawOf(fighter, time))
  const body = facing.clone().multiply(about(X, fighter.flip(time)))
  const hipTurn = body
    .clone()
    .multiply(about(Y, twist * 0.35))
    .multiply(about(X, lean * 0.3))
  const chestTurn = body
    .clone()
    .multiply(about(Y, twist))
    .multiply(about(X, lean))
    .multiply(about(Z, -(r[1] - l[1]) * (fighter.left ? 0.12 : 0)))

  const feet = {}
  let height = fighter.height(time) * BONES.hips * scale
  for (const side of ['left', 'right']) {
    const foot = footOnGround(fighter, side, time)
    feet[side] = foot
    // a wide step pulls the hips down
    const legs = (BONES.thigh + BONES.shin) * 0.985 * scale
    const spread = Math.min(Math.hypot(foot.position.x - x, foot.position.z - z), legs * 0.86)
    const highest = foot.position.y + Math.sqrt(legs * legs - spread * spread) + 0.04 * scale
    height += (Math.min(height, highest) - height) * (1 - air)
  }
  const hips = vector(x, height + up, z)
  const waist = vector(0, 0.1 * scale, 0)
    .applyQuaternion(hipTurn)
    .add(hips)
  const fromChest = (cx, cy, cz) =>
    vector(cx, cy, cz).multiplyScalar(scale).applyQuaternion(chestTurn).add(waist)
  return { scale, air, body, facing, hipTurn, chestTurn, hips, waist, fromChest, feet, held }
}

const matrix = (position, turn) => new Matrix4().compose(position, turn, vector(1, 1, 1))
const mix = (a, b, t) => a.clone().lerp(b, t)

function closest(p1, d1, l1, p2, d2, l2) {
  let best = { distance: Infinity }
  for (let i = 0; i <= 60; i++) {
    const a = p1.clone().addScaledVector(d1, (i / 60) * l1)
    const t = clamp(a.clone().sub(p2).dot(d2), 0, l2)
    const b = p2.clone().addScaledVector(d2, t)
    const distance = a.distanceTo(b)
    if (distance < best.distance) best = { distance, a, b }
  }
  return best
}

const pointing = (state, hand) =>
  vector(...state.held[hand].direction)
    .normalize()
    .applyQuaternion(state.body)
const gripOf = (state, hand) =>
  vector(...state.held[hand].hand)
    .multiplyScalar(state.scale)
    .applyQuaternion(state.body)
    .add(state.hips)

// how far the boss's blade has to move to really touch the warrior's
const corrections = CLASHES.map(({ time, hand }) => {
  const [warrior, boss] = [torso(FIGHTERS.warrior, time), torso(FIGHTERS.boss, time)]
  const blade = pointing(warrior, 'right')
  const middle = gripOf(warrior, 'right').addScaledVector(blade, 0.3)
  const { b, a } = closest(
    middle,
    blade,
    0.45,
    gripOf(boss, hand),
    pointing(boss, hand),
    BLADES.sword,
  )
  return { time, hand, move: a.clone().sub(b), spot: a }
})

function arm(state, side, target) {
  const { scale } = state
  const shoulder = state.fromChest(SIDES[side] * 0.2, 0.3, 0)
  const pole = vector(SIDES[side] * 0.7, -0.75, -0.35).applyQuaternion(state.chestTurn)
  const { joint, end, bend } = reach(
    shoulder,
    target,
    BONES.arm * scale,
    BONES.forearm * scale,
    pole,
  )
  const back = bend.clone().negate()
  return {
    shoulder,
    end,
    upper: along(shoulder, joint.clone().sub(shoulder), back),
    lower: along(joint, end.clone().sub(joint), back),
  }
}

function leg(state, side) {
  const { scale, air } = state
  const sign = SIDES[side]
  const hip = vector(sign * 0.1 * scale, -0.03 * scale, 0)
    .applyQuaternion(state.hipTurn)
    .add(state.hips)
  const foot = state.feet[side]
  const flying = vector(...IN_AIR[side])
    .multiplyScalar(scale)
    .applyQuaternion(state.body)
    .add(state.hips)
  const target = mix(foot.position, flying, air)
  const pole = vector(sign * 0.18, 0.1, 1).applyQuaternion(state.body)
  const { joint, end } = reach(hip, target, BONES.thigh * scale, BONES.shin * scale, pole)
  const turn = about(Y, foot.yaw)
    .multiply(about(X, foot.pitch))
    .slerp(state.body.clone().multiply(about(X, 0.7)), air)
  return {
    hip,
    thigh: along(hip, joint.clone().sub(hip), pole),
    shin: along(joint, end.clone().sub(joint), pole),
    foot: matrix(end, turn),
    direction: joint.clone().sub(hip).normalize(),
  }
}

// a hanging chain: each link follows where the one before it was a moment ago
function chain(fighter, time, { from, links, length, delay, wind, fall }) {
  const anchor = (at) => {
    const state = torso(fighter, at)
    return { point: state.fromChest(...from), state }
  }
  const { point, state } = anchor(time)
  const back = vector(0, 0, -1).applyQuaternion(state.facing)
  const side = X.clone().applyQuaternion(state.facing)
  const matrices = []
  let last = point
  for (let i = 1; i <= links; i++) {
    const wanted = anchor(time - i * delay).point
    const sway = Math.sin(time * 5.2 - i * 0.75) * 0.05 * i * length * wind
    wanted.y -= fall * i * length
    wanted
      .addScaledVector(back, i * length * wind * 0.75)
      .addScaledVector(side, sway * 3)
      .add(vector(0, sway, 0))
    const step = wanted.sub(last)
    if (step.lengthSq() < 1e-6) step.set(0, -1, 0)
    step.setLength(length)
    const next = last.clone().add(step)
    next.y = Math.max(next.y, 0.06)
    matrices.push(along(last, next.clone().sub(last), back))
    last = next
  }
  return matrices
}

export const CHAINS = {
  scarf: { from: [0.03, 0.4, -0.07], links: 9, length: 0.115, delay: 0.034, wind: 0.9, fall: 0.35 },
  tail: { from: [-0.04, 0.38, -0.08], links: 7, length: 0.115, delay: 0.04, wind: 0.75, fall: 0.5 },
  cape: { from: [0, 0.34, -0.2], links: 9, length: 0.165, delay: 0.04, wind: 0.3, fall: 1 },
  mane: { from: [0, 0.66, -0.12], links: 8, length: 0.17, delay: 0.04, wind: 0.4, fall: 0.9 },
}

function head(state, other) {
  const neck = state.fromChest(0, 0.41, 0.01)
  const look = other.clone().sub(neck).normalize()
  const ahead = Z.clone().applyQuaternion(state.chestTurn)
  const up = Y.clone().applyQuaternion(state.chestTurn)
  // no owls: the head only turns as far as a neck allows
  const share = clamp((ahead.dot(look) + 0.25) * 1.2, 0, 0.8) * (1 - state.air * 0.6)
  const front = ahead.lerp(look, share).normalize()
  return along(neck, up.addScaledVector(Y, 0.6 * (1 - state.air)), front)
}

// the cutting edge faces the way the blade is moving
function blade(fighter, state, hand, grip, time) {
  const now = pointing(state, hand)
  const before = torso(fighter, time - 0.025)
  const moving = now.clone().sub(pointing(before, hand)).multiplyScalar(9)
  const rest = vector(0, -0.35, 0.5).applyQuaternion(state.body)
  return along(grip, now, moving.add(rest))
}

export function pose(name, time) {
  const fighter = FIGHTERS[name]
  const state = torso(fighter, time)
  const rival = torso(FIGHTERS[name === 'boss' ? 'warrior' : 'boss'], time)
  const targets = { right: gripOf(state, 'right'), left: gripOf(state, 'left') }
  if (name === 'boss') {
    for (const { time: at, hand, move } of corrections) {
      const away = Math.abs(time - at) / 0.16
      if (away < 1) targets[hand].addScaledVector(move, smooth(0, 1, 1 - away))
    }
  }
  const right = arm(state, 'right', targets.right)
  const left = arm(state, 'left', targets.left)
  const legs = { left: leg(state, 'left'), right: leg(state, 'right') }

  const parts = {
    hips: matrix(state.hips, state.hipTurn),
    chest: matrix(state.waist, state.chestTurn),
    head: head(state, rival.fromChest(0, 0.45, 0)),
    armRight: right.upper,
    armLeft: left.upper,
    forearmRight: right.lower,
    forearmLeft: left.lower,
    thighRight: legs.right.thigh,
    thighLeft: legs.left.thigh,
    shinRight: legs.right.shin,
    shinLeft: legs.left.shin,
    footRight: legs.right.foot,
    footLeft: legs.left.foot,
    sword: blade(fighter, state, 'right', right.end, time),
  }

  const down = vector(0, -1, 0)
  const outward = (side) => X.clone().multiplyScalar(SIDES[side]).applyQuaternion(state.hipTurn)
  const front = Z.clone().applyQuaternion(state.hipTurn)
  const hipPoint = (x, y, z) =>
    vector(x, y, z).multiplyScalar(state.scale).applyQuaternion(state.hipTurn).add(state.hips)
  const bodyDown = down.clone().applyQuaternion(state.hipTurn)

  if (name === 'boss') {
    parts.spear = along(left.end, pointing(state, 'left'), front)
    for (const side of ['left', 'right']) {
      const sign = SIDES[side]
      const key = side === 'left' ? 'Left' : 'Right'
      const thigh = legs[side].direction
      const lifted = Math.max(0, thigh.dot(front))
      const skirt = mix(bodyDown, thigh, 0.35 + lifted * 0.6).normalize()
      parts[`skirtFront${key}`] = along(hipPoint(sign * 0.095, -0.02, 0.17), skirt, front)
      parts[`skirtSide${key}`] = along(
        hipPoint(sign * 0.215, -0.02, 0),
        mix(bodyDown, outward(side), 0.22),
        outward(side),
      )
      parts[`skirtBack${key}`] = along(
        hipPoint(sign * 0.095, -0.02, -0.16),
        mix(bodyDown, front.clone().negate(), 0.15 + Math.max(0, -thigh.dot(front)) * 0.6),
        front.clone().negate(),
      )
      const { shoulder, upper } = side === 'left' ? left : right
      const bone = vector(0, 1, 0).transformDirection(upper)
      const out = X.clone().multiplyScalar(sign).applyQuaternion(state.chestTurn)
      parts[`shoulder${key}`] = along(
        shoulder.clone().addScaledVector(out, 0.06 * state.scale),
        mix(bone, down, 0.45).addScaledVector(out, 0.25),
        out,
      )
    }
  } else {
    for (const side of ['left', 'right']) {
      const key = side === 'left' ? 'Left' : 'Right'
      const thigh = legs[side].direction
      parts[`skirtFront${key}`] = along(
        hipPoint(SIDES[side] * 0.07, 0, 0.1),
        mix(bodyDown, thigh, 0.75),
        front,
      )
      parts[`skirtBack${key}`] = along(
        hipPoint(SIDES[side] * 0.07, 0, -0.1),
        mix(bodyDown, thigh, 0.45),
        front.clone().negate(),
      )
    }
  }
  const hung = name === 'boss' ? ['cape', 'mane'] : ['scarf', 'tail']
  for (const id of hung) {
    const { from, length, ...rest } = CHAINS[id]
    chain(fighter, time, { from, length: length * state.scale, ...rest }).forEach((link, i) => {
      parts[`${id}${i}`] = link
    })
  }
  return parts
}

export function bladeLine(name, time, part = 'sword') {
  const from = pose(name, time)[part]
  const start = new Vector3().setFromMatrixPosition(from)
  const direction = Y.clone().transformDirection(from)
  const length = part === 'spear' ? BLADES.spear : name === 'boss' ? BLADES.sword : BLADES.warrior
  return { start, direction, length }
}

// where the sparks fly from
export const SPARKS = [
  ...corrections.map(({ time, spot }) => ({ time, spot })),
  ...HITS.map((time) => {
    const { start, direction, length } = bladeLine('warrior', time)
    return { time, spot: start.addScaledVector(direction, length * 0.85) }
  }),
].sort((a, b) => a.time - b.time)

export { closest }
