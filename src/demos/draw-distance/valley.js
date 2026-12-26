import { createRandom } from '../difficulty/fight.js'

// the shape of the valley and where everything stands, no three.js here. Units are metres
export const SIZE = 2400
export const HALF = SIZE / 2
export const CHUNKS = 16
export const CHUNK = SIZE / CHUNKS
export const CELLS = 48 // squares per chunk side in the finest version
const POINTS = CHUNKS * CELLS + 1
export const SPACING = SIZE / (POINTS - 1)
export const CASTLE = [20, -60]
export const VILLAGE = [200, 150]
export const KINDS = ['pine', 'oak', 'house', 'bale', 'castle']

const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value))
const mix = (a, b, t) => a + (b - a) * t
export const smooth = (from, to, value) => {
  const t = clamp((value - from) / (to - from))
  return t * t * (3 - 2 * t)
}

function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function noise(x, y) {
  const [ix, iy] = [Math.floor(x), Math.floor(y)]
  let [fx, fy] = [x - ix, y - iy]
  fx = fx * fx * (3 - 2 * fx)
  fy = fy * fy * (3 - 2 * fy)
  return mix(
    mix(hash(ix, iy), hash(ix + 1, iy), fx),
    mix(hash(ix, iy + 1), hash(ix + 1, iy + 1), fx),
    fy,
  )
}

export function layered(x, y, layers = 4) {
  let [sum, total, size] = [0, 0, 1]
  for (let i = 0; i < layers; i++) {
    sum += noise(x / size + i * 17.3, y / size - i * 9.1) * size
    total += size
    size /= 2
  }
  return sum / total
}

export const riverX = (z) => -230 + Math.sin(z / 210) * 70 + Math.sin(z / 97) * 22

function shape(x, z) {
  const rim = smooth(680, 1150, Math.hypot(x, z))
  let height = 5 + layered(x / 240, z / 240) ** 1.4 * 52
  if (rim > 0) {
    const ridge = 1 - Math.abs(2 * layered(x / 330 + 40, z / 330, 5) - 1)
    height += rim * (90 + ridge ** 2 * 240)
  }
  const castle = Math.hypot(x - CASTLE[0], z - CASTLE[1])
  height += 52 * Math.exp(-(castle * castle) / 14000)
  height = mix(66, height, smooth(38, 75, castle))
  height = mix(13, height, smooth(110, 210, Math.hypot(x - VILLAGE[0], z - VILLAGE[1])))
  return mix(-5, height, smooth(10, 80, Math.abs(x - riverX(z))))
}

function createGround() {
  const heights = new Float32Array(POINTS * POINTS)
  for (let j = 0; j < POINTS; j++) {
    for (let i = 0; i < POINTS; i++) {
      heights[j * POINTS + i] = shape(i * SPACING - HALF, j * SPACING - HALF)
    }
  }
  const point = (i, j) => heights[clamp(j, 0, POINTS - 1) * POINTS + clamp(i, 0, POINTS - 1)]
  const heightAt = (x, z) => {
    const [u, v] = [(x + HALF) / SPACING, (z + HALF) / SPACING]
    const [i, j] = [Math.floor(u), Math.floor(v)]
    return mix(
      mix(point(i, j), point(i + 1, j), u - i),
      mix(point(i, j + 1), point(i + 1, j + 1), u - i),
      v - j,
    )
  }
  const slopeAt = (x, z) =>
    Math.hypot(heightAt(x + 4, z) - heightAt(x - 4, z), heightAt(x, z + 4) - heightAt(x, z - 4)) / 8
  return { point, heightAt, slopeAt }
}

const FIELD = { width: 78, depth: 50, turn: 0.35 }
const CROPS = ['wheat', 'wheat', 'grass', 'soil', 'corn']

function createFields({ slopeAt }, random) {
  const fields = []
  const [cos, sin] = [Math.cos(FIELD.turn), Math.sin(FIELD.turn)]
  for (let row = -14; row <= 14; row++) {
    for (let column = -9; column <= 9; column++) {
      const [u, v] = [column * FIELD.width, row * FIELD.depth]
      const [x, z] = [u * cos - v * sin, u * sin + v * cos]
      const crop = CROPS[Math.floor(random() * CROPS.length)]
      const village = Math.hypot(x - VILLAGE[0], z - VILLAGE[1])
      const used = random() < 0.85
      if (!used || village < 150 || layered(x / 260 + 9, z / 260 + 3) > 0.53) continue
      if (Math.hypot(x, z) > 720 || Math.hypot(x - CASTLE[0], z - CASTLE[1]) < 150) continue
      if (Math.abs(x - riverX(z)) < 95 || slopeAt(x, z) > 0.2) continue
      fields.push({ x, z, crop, width: FIELD.width - 7, depth: FIELD.depth - 7, turn: FIELD.turn })
    }
  }
  return fields
}

function createRoads() {
  const west = CASTLE[1] + 30
  return [
    [
      [VILLAGE[0], VILLAGE[1]],
      [150, 60],
      [95, 10],
      [50, -35],
    ],
    [
      [95, 10],
      [0, 45],
      [-110, west + 20],
      [riverX(west), west],
      [-360, west - 20],
      [-520, 60],
    ],
    [
      [VILLAGE[0], VILLAGE[1]],
      [330, 230],
      [480, 260],
      [640, 380],
    ],
  ]
}

function nearRoad(roads, x, z) {
  let nearest = Infinity
  for (const road of roads) {
    for (let i = 1; i < road.length; i++) {
      const [[ax, az], [bx, bz]] = [road[i - 1], road[i]]
      const [dx, dz] = [bx - ax, bz - az]
      const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))
      nearest = Math.min(nearest, Math.hypot(x - ax - dx * t, z - az - dz * t))
    }
  }
  return nearest
}

function inField(fields, x, z) {
  return fields.some((field) => {
    const [dx, dz] = [x - field.x, z - field.z]
    const [cos, sin] = [Math.cos(field.turn), Math.sin(field.turn)]
    const [u, v] = [dx * cos + dz * sin, -dx * sin + dz * cos]
    return Math.abs(u) < field.width / 2 + 3 && Math.abs(v) < field.depth / 2 + 3
  })
}

export const forestAt = (x, z) =>
  Math.max(
    smooth(0.52, 0.6, layered(x / 260 + 9, z / 260 + 3)),
    smooth(690, 800, Math.hypot(x, z)) * 0.85,
  )

function placeTrees({ heightAt, slopeAt }, fields, roads, random, add) {
  const step = 9.5
  for (let z = -HALF + 20; z < HALF - 20; z += step) {
    for (let x = -HALF + 20; x < HALF - 20; x += step) {
      const [px, pz] = [x + (random() - 0.5) * step, z + (random() - 0.5) * step]
      const [chance, size, turn, mood] = [random(), random(), random(), random()]
      const forest = forestAt(px, pz)
      if (chance > 0.025 + forest * 0.85) continue
      const height = heightAt(px, pz)
      if (height < 2.5 || height > 175 + mood * 50 || slopeAt(px, pz) > 0.95) continue
      if (Math.hypot(px - CASTLE[0], pz - CASTLE[1]) < 62) continue
      if (Math.hypot(px - VILLAGE[0], pz - VILLAGE[1]) < 125 && chance > 0.012) continue
      if (nearRoad(roads, px, pz) < 8 || inField(fields, px, pz)) continue
      const pine = mood < smooth(25, 90, height) * 0.9 + 0.12
      add(pine ? 'pine' : 'oak', px, pz, 0.75 + size * 0.55, turn * 6.28, 0.78 + mood * 0.4)
    }
  }
}

function placeHouses({ heightAt }, fields, roads, random, add) {
  const taken = []
  const free = (x, z, gap) => taken.every(([a, b]) => Math.hypot(a - x, b - z) > gap)
  const put = (x, z, turn) => {
    taken.push([x, z])
    add('house', x, z, 0.9 + random() * 0.35, turn, 0.82 + random() * 0.3)
  }
  for (let i = 0; i < 900 && taken.length < 74; i++) {
    const [angle, far] = [random() * 6.28, Math.sqrt(random()) * 118]
    const [x, z] = [VILLAGE[0] + Math.cos(angle) * far, VILLAGE[1] + Math.sin(angle) * far]
    if (far > 14 && nearRoad(roads, x, z) > 9 && free(x, z, 15)) {
      put(x, z, Math.round(random() * 4) * (Math.PI / 2) + 0.35)
    }
  }
  for (const field of fields) {
    const [x, z] = [field.x + 44, field.z + 34]
    if (random() < 0.3 && free(x, z, 60) && heightAt(x, z) > 4) put(x, z, field.turn)
  }
}

function placeBales(fields, random, add) {
  for (const field of fields) {
    if (field.crop !== 'wheat') continue
    for (let i = 0; i < 9; i++) {
      const [u, v] = [(random() - 0.5) * field.width * 0.85, (random() - 0.5) * field.depth * 0.8]
      const [cos, sin] = [Math.cos(field.turn), Math.sin(field.turn)]
      add('bale', field.x + u * cos - v * sin, field.z + u * sin + v * cos, 1, random() * 3, 1)
    }
  }
}

// objects are kept in squares, so whole squares can be skipped at once
const SQUARES = 32

function sortIntoSquares(list) {
  const square = ({ x, z }) =>
    Math.floor(((z + HALF) / SIZE) * SQUARES) * SQUARES + Math.floor(((x + HALF) / SIZE) * SQUARES)
  const sorted = list.map((item) => ({ ...item, square: square(item) }))
  sorted.sort((a, b) => a.square - b.square)
  const data = new Float32Array(sorted.length * 6)
  const squares = []
  sorted.forEach((item, i) => {
    data.set([item.x, item.y, item.z, item.scale, item.turn, item.shade], i * 6)
    const last = squares.at(-1)
    if (last?.square === item.square) {
      last.end = i + 1
      last.low = Math.min(last.low, item.y)
      last.high = Math.max(last.high, item.y)
      return
    }
    squares.push({
      square: item.square,
      x: ((item.square % SQUARES) + 0.5) * (SIZE / SQUARES) - HALF,
      z: (Math.floor(item.square / SQUARES) + 0.5) * (SIZE / SQUARES) - HALF,
      low: item.y,
      high: item.y,
      start: i,
      end: i + 1,
    })
  })
  // which version was drawn last: 0 none, otherwise level + 1
  return { data, squares, count: sorted.length, drawn: new Uint8Array(sorted.length) }
}

function createValley() {
  const random = createRandom(2024)
  const ground = createGround()
  const fields = createFields(ground, random)
  const roads = createRoads()
  const lists = Object.fromEntries(KINDS.map((kind) => [kind, []]))
  const add = (kind, x, z, scale, turn, shade) =>
    lists[kind].push({ x, y: ground.heightAt(x, z), z, scale, turn, shade })
  placeTrees(ground, fields, roads, random, add)
  placeHouses(ground, fields, roads, random, add)
  placeBales(fields, random, add)
  add('castle', ...CASTLE, 1, 0.5, 1)
  const objects = Object.fromEntries(KINDS.map((kind) => [kind, sortIntoSquares(lists[kind])]))
  const total = KINDS.reduce((sum, kind) => sum + objects[kind].count, 0)
  return { ...ground, fields, roads, objects, total }
}

let valley = null
export function getValley() {
  valley ??= createValley()
  return valley
}
