// the rules of the night, no three.js here. The nightling comes closer until UV light burns it,
// then it hides behind the pillars and comes out through another arch
export const LAMP = { position: [-1.1, 1.35, 1.2], angle: 0.24 }
export const ARCADE = { front: 3, bay: 3, bays: 9, street: -3.6, walk: -5.4 }
const REACH = 17
const NEAREST = -3.6
const START = -7
const EXITS = [3, 5, 4] // arches it comes out of, in turns

const lane = (z) => -0.5 + Math.sin(z * 0.35) * 0.9
const archAt = (i) => ARCADE.front - (i + 0.5) * ARCADE.bay

export const createNight = () => ({
  time: 0,
  aim: [-0.6, 0.8, -8],
  pointer: null,
  creature: {
    x: lane(START),
    z: START,
    state: 'stalk',
    path: [],
    turn: 0,
    burn: 0,
    wait: 0,
    stride: 0,
    speed: 0,
    visits: 0,
  },
})

function sweep(time) {
  return [Math.sin(time * 0.45) * 2.6 - 0.4, 0.9, -8 + Math.cos(time * 0.31) * 2]
}

export function inBeam({ aim, creature }) {
  if (creature.x < ARCADE.street - 0.3) return false
  const to = [creature.x, 1.2, creature.z].map((value, i) => value - LAMP.position[i])
  const along = aim.map((value, i) => value - LAMP.position[i])
  const far = Math.hypot(...to)
  const cos = to.reduce((sum, value, i) => sum + value * along[i], 0) / far / Math.hypot(...along)
  return far < REACH && cos > Math.cos(LAMP.angle)
}

function escape(creature) {
  let arch = Math.ceil((ARCADE.front - creature.z) / ARCADE.bay)
  arch = Math.max(2, Math.min(ARCADE.bays - 3, arch))
  const z = archAt(arch)
  creature.state = 'flee'
  creature.path = [
    [lane(z), z],
    [ARCADE.walk, z],
    [ARCADE.walk, z - ARCADE.bay / 2],
  ]
}

function comeBack(creature) {
  const z = archAt(EXITS[creature.visits++ % EXITS.length])
  creature.state = 'return'
  creature.path = [
    [ARCADE.walk, z],
    [lane(z), z],
  ]
}

// moves towards a point and turns that way, says when it got there
function walk(creature, [x, z], speed, dt) {
  const [dx, dz] = [x - creature.x, z - creature.z]
  const far = Math.hypot(dx, dz)
  const move = Math.min(far, speed * dt)
  if (far > 1e-4) {
    creature.x += (dx / far) * move
    creature.z += (dz / far) * move
  }
  creature.speed = speed
  creature.stride += move * 2.6
  if (far > 0.05) face(creature, Math.atan2(dx, dz), dt)
  return far <= speed * dt
}

function face(creature, angle, dt) {
  const gap = Math.atan2(Math.sin(angle - creature.turn), Math.cos(angle - creature.turn))
  creature.turn += gap * (1 - Math.exp(-dt * 9))
}

export function step(night, dt, { uv, still }) {
  const { creature } = night
  night.time += dt
  const wanted = night.pointer ?? (still ? night.aim : sweep(night.time))
  const follow = 1 - Math.exp(-dt * (night.pointer ? 12 : 3))
  night.aim = night.aim.map((value, i) => value + (wanted[i] - value) * follow)

  const burning = uv && inBeam(night)
  creature.burn = Math.max(0, Math.min(1, creature.burn + dt * (burning ? 1.1 : -0.5)))
  creature.speed = 0

  if (creature.state === 'stalk') {
    if (creature.burn > 0.7) escape(creature)
    else if (creature.z < NEAREST) {
      const z = creature.z + 0.3
      walk(creature, [lane(z), z], burning ? 0.25 : 1.1, dt)
    } else {
      face(creature, Math.atan2(LAMP.position[0] - creature.x, LAMP.position[2] - creature.z), dt)
    }
  } else if (creature.state === 'hide') {
    creature.wait -= dt
    if (creature.wait < 0) comeBack(creature)
  } else if (walk(creature, creature.path[0], creature.state === 'flee' ? 5 : 1.4, dt)) {
    creature.path.shift()
    if (creature.path.length) return
    if (creature.state === 'flee') Object.assign(creature, { state: 'hide', wait: 2.2 })
    else creature.state = 'stalk'
  }
}
