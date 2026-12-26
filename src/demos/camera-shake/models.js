import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  IcosahedronGeometry,
  TorusGeometry,
} from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { createRandom } from '../difficulty/fight.js'
import { ball, box, join, place } from '../volumetrics/shapes.js'
import { FRAMES, HEIGHT, LENGTH, pointAt, RAILS, WIDTH, yawAt } from './mine.js'

const RINGS = 420
const ARCH = 26
const FLOOR = 12
const AROUND = ARCH + FLOOR

function lattice(i, j, across, seed) {
  const n = Math.sin((((i % across) + across) % across) * 127.1 + j * 311.7 + seed) * 43758.5453
  return n - Math.floor(n)
}

// noise that closes on itself after `across` cells along the tunnel
function noise(x, y, across, seed) {
  const [i, j] = [Math.floor(x), Math.floor(y)]
  const [u, v] = [x - i, y - j].map((t) => t * t * (3 - 2 * t))
  const row = (k) => lattice(i, k, across, seed) * (1 - u) + lattice(i + 1, k, across, seed) * u
  return row(j) * (1 - v) + row(j + 1) * v
}

function ringPoint(t, k) {
  const rough = (cells, density, seed) => noise(t * cells, k * density, cells, seed) - 0.5
  if (k <= ARCH) {
    const angle = (k / ARCH) * Math.PI
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    const bulge = 0.2 + rough(70, 0.32, 1) * 0.75 + rough(190, 0.8, 5) * 0.34
    const wide = WIDTH + bulge
    return [
      Math.sign(cos) * Math.abs(cos) ** 0.62 * wide,
      Math.max(0, sin) ** 0.62 * (HEIGHT + bulge * 0.8) - 0.12,
    ]
  }
  const across = (k - ARCH) / FLOOR
  const height = rough(120, 0.9, 9) * 0.13 + rough(300, 1.7, 3) * 0.05
  return [-(WIDTH + 0.2) * (1 - across * 2), height - 0.02]
}

export function tunnelGeometry() {
  const [positions, uvs, colors, indices] = [[], [], [], []]
  const repeats = Math.round(LENGTH / 3)
  const tone = new Color()
  for (let i = 0; i <= RINGS; i++) {
    const t = (i % RINGS) / RINGS
    for (let k = 0; k <= AROUND; k++) {
      const [side, height] = k === AROUND ? ringPoint(t, 0) : ringPoint(t, k)
      positions.push(...pointAt(t * LENGTH, side, height))
      uvs.push((i / RINGS) * repeats, (k / AROUND) * 4)
      const patch = noise(t * 46, k * 0.2, 46, 21)
      const ground = k > ARCH ? 0.72 : 1
      tone.setHSL(0.06 + patch * 0.03, 0.12 + patch * 0.16, (0.56 + patch * 0.3) * ground)
      colors.push(tone.r, tone.g, tone.b)
      if (i === RINGS || k === AROUND) continue
      const [a, b] = [i * (AROUND + 1) + k, (i + 1) * (AROUND + 1) + k]
      indices.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

// moves a model built around 0,0,0 to its place in the tunnel
const settle = (geometry, s, side = 0, height = 0, turn = 0) =>
  place(geometry, pointAt(s, side, height), [0, yawAt(s) + turn, 0])

const frameAt = (i) => (i * LENGTH) / FRAMES

// the grain of the texture runs along x, so posts and planks are turned from there
const post = (height, x, lean) =>
  box([height, 0.24, 0.24], [x, height / 2 - 0.1, 0], [0, 0, Math.PI / 2 + lean])
const plankOf = (long, lean) => place(box([long, 0.05, 0.3]), [0, 0, 0], [0, Math.PI / 2 + lean, 0])

export function timberGeometry() {
  const random = createRandom(17)
  const pieces = []
  for (let i = 0; i < FRAMES; i++) {
    const s = frameAt(i)
    const lean = () => (random() - 0.5) * 0.07
    const beam = HEIGHT - 0.4
    const parts = [
      post(beam + 0.1, -WIDTH + 0.28, lean()),
      post(beam + 0.1, WIDTH - 0.28, lean()),
      box([WIDTH * 2 - 0.1, 0.26, 0.26], [0, beam + 0.1, 0], [0, 0, lean() * 0.6]),
      box([0.8, 0.13, 0.13], [-WIDTH + 0.68, beam - 0.28, 0], [0, 0, 0.8]),
      box([0.8, 0.13, 0.13], [WIDTH - 0.68, beam - 0.28, 0], [0, 0, -0.8]),
    ]
    pieces.push(...parts.map((part) => settle(part, s)))
    // planks that hold back the ceiling
    for (let k = 0; k < 5; k++) {
      if (random() < 0.25) continue
      const long = 1.6 + random() * 1.4
      const plank = plankOf(long, lean())
      const side = -1.3 + k * 0.65 + random() * 0.12
      pieces.push(settle(plank, s + 0.6 + random() * 0.6, side, beam + 0.27))
    }
  }
  const sleepers = Math.round(LENGTH / 0.72)
  for (let i = 0; i < sleepers; i++) {
    const tie = box([1.35, 0.09, 0.2], [0, 0.035, 0], [0, (random() - 0.5) * 0.09, 0])
    pieces.push(settle(tie, (i * LENGTH) / sleepers, RAILS))
  }
  return join(pieces)
}

export function railGeometry() {
  const steps = 360
  const profile = [
    [-0.035, 0.07],
    [-0.035, 0.18],
    [0.035, 0.18],
    [0.035, 0.07],
  ]
  const rail = (offset) => {
    const [positions, indices] = [[], []]
    for (let i = 0; i <= steps; i++) {
      for (const [x, y] of profile) {
        positions.push(...pointAt((i / steps) * LENGTH, RAILS + offset + x, y))
      }
      if (i === steps) continue
      for (let k = 0; k < 3; k++) {
        const a = i * 4 + k
        indices.push(a, a + 4, a + 1, a + 1, a + 4, a + 5)
      }
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geometry.setIndex(indices)
    const loose = geometry.toNonIndexed()
    loose.computeVertexNormals()
    return loose
  }
  return join([rail(-0.42), rail(0.42)])
}

export function stone(detail = 1, seed = 5) {
  const loose = new IcosahedronGeometry(1, detail)
  loose.deleteAttribute('normal')
  loose.deleteAttribute('uv')
  const geometry = mergeVertices(loose)
  loose.dispose()
  const random = createRandom(seed)
  const at = geometry.attributes.position
  for (let i = 0; i < at.count; i++) {
    const reach = 0.68 + random() * 0.42
    at.setXYZ(i, at.getX(i) * reach, at.getY(i) * reach * 0.8, at.getZ(i) * reach)
  }
  const faceted = geometry.toNonIndexed()
  geometry.dispose()
  faceted.computeVertexNormals()
  return faceted
}

const CARTS = [14, 57, 96]

export function cartGeometry() {
  const [metal, ore] = [[], []]
  const random = createRandom(41)
  for (const s of CARTS) {
    const parts = [
      box([1.02, 0.08, 1.5], [0, 0.42, 0]),
      box([0.05, 0.62, 1.56], [-0.55, 0.74, 0], [0, 0, 0.13]),
      box([0.05, 0.62, 1.56], [0.55, 0.74, 0], [0, 0, -0.13]),
      box([1.12, 0.62, 0.05], [0, 0.74, -0.77]),
      box([1.12, 0.62, 0.05], [0, 0.74, 0.77]),
      box([1.3, 0.07, 0.08], [0, 1.05, -0.8]),
      box([1.3, 0.07, 0.08], [0, 1.05, 0.8]),
    ]
    for (const x of [-0.42, 0.42]) {
      for (const z of [-0.48, 0.48]) {
        parts.push(
          place(new CylinderGeometry(0.17, 0.17, 0.08, 18), [x, 0.34, z], [0, 0, Math.PI / 2]),
        )
      }
    }
    metal.push(...parts.map((part) => settle(part, s, RAILS)))
    for (let i = 0; i < 26; i++) {
      const size = 0.12 + random() * 0.13
      const spot = [(random() - 0.5) * 0.85, 0.95 + random() * 0.18, (random() - 0.5) * 1.25]
      const lump = place(stone(1, i), spot, [random() * 6, random() * 6, 0], [size, size, size])
      ore.push(settle(lump, s, RAILS))
    }
  }
  // rubble along the walls
  for (let i = 0; i < 190; i++) {
    const size = 0.06 + random() ** 3 * 0.34
    const side = (i % 2 ? 1 : -1) * (WIDTH - 0.05 - random() * 0.45)
    const lump = place(stone(1, i % 40), [0, 0, 0], [random() * 6, random() * 6, 0])
    lump.scale(size, size, size)
    ore.push(settle(lump, random() * LENGTH, side, size * 0.3))
  }
  return { metal: join(metal), ore: join(ore) }
}

const CRYSTALS = [8, 23, 35, 50, 66, 79, 90, 104, 119, 126]

export function crystalGeometry() {
  const random = createRandom(23)
  const pieces = []
  for (const [i, s] of CRYSTALS.entries()) {
    const side = i % 2 ? 1 : -1
    for (let k = 0; k < 13; k++) {
      const long = 0.1 + random() ** 2 * 0.3
      const wide = 0.022 + random() * 0.03
      const shard = place(new CylinderGeometry(wide * 0.25, wide, long, 6), [0, long / 2, 0])
      place(shard, [0, 0, 0], [(random() - 0.5) * 1.5, 0, side * (0.6 + random() * 1.1)])
      const height = 0.7 + random() * 0.6
      pieces.push(settle(shard, s + (random() - 0.5) * 0.55, side * (WIDTH + 0.06), height))
    }
  }
  return join(pieces)
}

export function chargeGeometry() {
  const sticks = []
  for (const [x, y] of [
    [-0.075, 0],
    [0, 0],
    [0.075, 0],
    [-0.037, 0.065],
    [0.037, 0.065],
  ]) {
    sticks.push(place(new CylinderGeometry(0.036, 0.036, 0.36, 14), [x, 0, y]))
  }
  return {
    sticks: join(sticks),
    straps: join([
      box([0.26, 0.03, 0.15], [0, 0.09, 0.03]),
      box([0.26, 0.03, 0.15], [0, -0.09, 0.03]),
      place(new TorusGeometry(0.09, 0.006, 6, 20, 4), [0, 0.25, 0.03]),
    ]),
  }
}

export const LANTERNS = Array.from({ length: FRAMES / 2 }, (_, i) => frameAt(i * 2))

// hangs from 0,0,0 so it can swing
export function lanternGeometry() {
  const frame = [
    place(new CylinderGeometry(0.008, 0.008, 0.2, 6), [0, -0.1, 0]),
    place(new CylinderGeometry(0.03, 0.095, 0.08, 14), [0, -0.23, 0]),
    place(new CylinderGeometry(0.09, 0.1, 0.05, 14), [0, -0.49, 0]),
  ]
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2
    const spot = [Math.cos(angle) * 0.082, -0.37, Math.sin(angle) * 0.082]
    frame.push(place(new CylinderGeometry(0.006, 0.006, 0.22, 5), spot))
  }
  return { frame: join(frame), glass: ball(0.062, [0, -0.37, 0], [1, 1.45, 1]) }
}

const CAGE = 0.125

export function cageGeometry() {
  const bars = [
    place(new CylinderGeometry(CAGE + 0.012, CAGE + 0.012, 0.022, 28), [0, -0.31, 0]),
    place(new TorusGeometry(CAGE, 0.004, 6, 32), [0, -0.12, 0], [Math.PI / 2, 0, 0]),
    place(new TorusGeometry(CAGE, 0.004, 6, 32), [0, -0.21, 0], [Math.PI / 2, 0, 0]),
    place(new TorusGeometry(0.03, 0.005, 6, 20), [0, 0.03, 0]),
    place(new CylinderGeometry(0.0045, 0.0045, CAGE * 1.9, 6), [0, -0.235, 0], [0, 0.5, 1.571]),
  ]
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2
    const spot = [Math.cos(angle) * CAGE, -0.21, Math.sin(angle) * CAGE]
    bars.push(place(new CylinderGeometry(0.0022, 0.0022, 0.19, 5), spot))
    if (i < 8) {
      bars.push(
        place(new TorusGeometry(CAGE, 0.0022, 5, 24, Math.PI), [0, -0.12, 0], [0, angle, 0]),
      )
    }
  }
  return join(bars)
}
