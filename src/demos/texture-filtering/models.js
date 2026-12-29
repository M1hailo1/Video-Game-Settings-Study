import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three'
import { createRandom } from '../difficulty/fight.js'
import { box, join, paint, place, rod } from '../volumetrics/shapes.js'
import { FACADES, ROAD_LENGTH, ROAD_WIDTH } from './textures.js'

const range = (count, make) => Array.from({ length: count }, (_, i) => make(i))

export const BLOCK = 48
const FRONT = ROAD_WIDTH / 2
const HOUSE = BLOCK / 4
const HEIGHTS = [12, 13.2, 11.4, 12.6]
// the sun is on the left, so the left houses and their pavement are in the shade
const SHADE = '#8f97ad'
const SHADE_EDGE = -4.6

const IRON = '#23282c'
const WOOD = '#8a6340'

const kindAt = (side, i) => (side < 0 ? i : (i + 2) % 4)

function tint(geometry, color) {
  const { r, g, b } = new Color(color)
  const colors = new Float32Array(geometry.attributes.position.count * 3)
  for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i)
  return geometry.setAttribute('color', new BufferAttribute(colors, 3))
}

// one mesh in two parts, so the edge of the shade is as straight as a shadow and never flickers
export function createGround() {
  const strip = (from, to, color) => {
    const plane = new PlaneGeometry(to - from, ROAD_LENGTH).translate((from + to) / 2, 0, 0)
    const { position, uv } = plane.attributes
    for (let i = 0; i < uv.count; i++) uv.setX(i, position.getX(i) / ROAD_WIDTH + 0.5)
    return tint(plane, color)
  }
  return join([strip(-FRONT, SHADE_EDGE, SHADE), strip(SHADE_EDGE, FRONT, '#ffffff')]).rotateX(
    -Math.PI / 2,
  )
}

// the walls of one block, one geometry for each facade texture
export const createWalls = () =>
  FACADES.map((_, kind) =>
    join(
      [-1, 1].flatMap((side) =>
        range(4, (i) => i)
          .filter((i) => kindAt(side, i) === kind)
          .map((i) =>
            tint(
              place(
                new PlaneGeometry(HOUSE, HEIGHTS[kind]),
                [side * FRONT, HEIGHTS[kind] / 2, -(i + 0.5) * HOUSE],
                [0, (-side * Math.PI) / 2, 0],
              ),
              side < 0 ? SHADE : '#ffffff',
            ),
          ),
      ),
    ),
  )

function awning(side, z, width, colors) {
  const stripes = Math.round(width / 0.4)
  return colors.map((color, odd) =>
    paint(
      color,
      ...range(stripes, (i) => i)
        .filter((i) => i % 2 === odd)
        .flatMap((i) => {
          const at = z - width / 2 + (i + 0.5) * (width / stripes)
          return [
            box([1.5, 0.03, width / stripes], [side * (FRONT - 0.7), 3.05, at], [0, 0, side * 0.4]),
            box([0.02, 0.24, width / stripes], [side * (FRONT - 1.38), 2.66, at]),
          ]
        }),
    ),
  )
}

function balcony(side, z, y) {
  const x = side * (FRONT - 0.5)
  return [
    paint('#cfc6b4', box([1, 0.14, 2.6], [x, y, z])),
    paint(
      IRON,
      box([0.05, 0.05, 2.6], [side * (FRONT - 0.97), y + 1, z]),
      ...[-1.28, 1.28].map((end) => box([0.95, 0.05, 0.05], [x, y + 1, z + end])),
      ...range(14, (i) =>
        rod(
          [side * (FRONT - 0.97), y, z - 1.28 + i * 0.197],
          [side * (FRONT - 0.97), y + 1, z - 1.28 + i * 0.197],
          0.014,
          4,
        ),
      ),
    ),
    paint(
      '#5b8a3c',
      ...range(9, (i) =>
        place(new IcosahedronGeometry(0.17, 1), [
          side * (FRONT - 1.05),
          y + 0.86,
          z - 1 + i * 0.25,
        ]),
      ),
    ),
    paint(
      side < 0 ? '#c9485b' : '#e2574c',
      ...range(14, (i) =>
        place(new IcosahedronGeometry(0.065, 0), [
          side * (FRONT - 1.18),
          y + 0.86 + 0.1 * Math.sin(i * 2.3),
          z - 1.05 + i * 0.16,
        ]),
      ),
    ),
  ]
}

function lamp(side, z) {
  const x = side * 7.9
  return [
    paint(
      IRON,
      place(new CylinderGeometry(0.09, 0.16, 0.7, 10), [x, 0.35, z]),
      rod([x, 0.6, z], [x, 4.1, z], 0.05, 8),
      rod([x - 0.35, 3.75, z], [x + 0.35, 3.75, z], 0.025, 6),
      place(new ConeGeometry(0.26, 0.24, 6), [x, 4.72, z]),
      place(new CylinderGeometry(0.14, 0.1, 0.06, 6), [x, 4.12, z]),
    ),
    paint('#f3e3b5', place(new CylinderGeometry(0.2, 0.12, 0.46, 6), [x, 4.37, z])),
  ]
}

function tree(side, z, random) {
  const x = side * 8.2
  return [
    paint('#6d5238', rod([x, 0, z], [x, 2.7, z], 0.1, 8)),
    paint('#5a4a3a', box([1.1, 0.05, 1.1], [x, 0.02, z])),
    ...['#6f9440', '#5a7f35'].map((color, odd) =>
      paint(
        color,
        ...range(9, (i) => {
          const level = (i + 0.5) / 9
          const reach = Math.sin(Math.acos(1 - 2 * level)) * 0.75
          const angle = i * 2.4 + odd * 1.2
          return place(new IcosahedronGeometry(0.42 + random() * 0.16, 1), [
            x + Math.cos(angle) * reach,
            2.6 + level * 1.7,
            z + Math.sin(angle) * reach,
          ])
        }),
      ),
    ),
  ]
}

function cafeTable(x, z, color) {
  const chair = (turn) => {
    const [cx, cz] = [x + Math.cos(turn) * 0.62, z + Math.sin(turn) * 0.62]
    const leg = (a, b) => rod([cx + a, 0, cz + b], [cx + a, 0.45, cz + b], 0.015, 4)
    return [
      box([0.36, 0.04, 0.36], [cx, 0.46, cz]),
      box(
        [0.04, 0.4, 0.36],
        [cx + Math.cos(turn) * 0.17, 0.7, cz + Math.sin(turn) * 0.17],
        [0, -turn, 0],
      ),
      leg(-0.15, -0.15),
      leg(0.15, -0.15),
      leg(-0.15, 0.15),
      leg(0.15, 0.15),
    ]
  }
  return [
    paint(WOOD, ...chair(0.4), ...chair(0.4 + Math.PI)),
    paint(
      '#ece5d6',
      place(new CylinderGeometry(0.4, 0.4, 0.03, 18), [x, 0.74, z]),
      place(new CylinderGeometry(0.045, 0.035, 0.07, 10), [x + 0.15, 0.79, z + 0.08]),
      place(new CylinderGeometry(0.045, 0.035, 0.07, 10), [x - 0.14, 0.79, z - 0.1]),
      rod([x, 0, z], [x, 2.35, z], 0.022, 6),
    ),
    paint(color, place(new ConeGeometry(1.15, 0.42, 8), [x, 2.42, z])),
  ]
}

const ROOFS = ['#a4512f', '#8e4a34', '#4d5a63', '#b0603a']
const TRIMS = ['#e2d8c3', '#efe6d2', '#d6cdbb', '#e8dcc6']

function house(side, i) {
  const kind = kindAt(side, i)
  const height = HEIGHTS[kind]
  const z = -(i + 0.5) * HOUSE
  const depth = 9
  const slope = Math.hypot(depth / 2, 2.6)
  const pitch = Math.atan2(2.6, depth / 2)
  const x = side * (FRONT + depth / 2)
  const dormer = (at) => [box([1.4, 1.1, 1.2], [side * (FRONT + 1.3), height + 0.95, z + at])]
  return [
    // the walls behind the facade, a little further back than the texture
    paint('#b9ab96', box([depth - 0.1, height, HOUSE], [x + side * 0.05, height / 2, z])),
    paint(
      TRIMS[kind],
      box([0.5, 0.35, HOUSE], [side * (FRONT - 0.12), height, z]),
      box([0.24, 0.18, HOUSE], [side * (FRONT - 0.05), height * 0.335, z]),
      ...dormer(-3),
      ...dormer(3),
    ),
    paint(
      ROOFS[kind],
      ...[-1, 1].map((half) =>
        box(
          [slope + 0.2, 0.12, HOUSE - 0.02],
          [x + (half * depth) / 4, height + 1.3, z],
          [0, 0, -half * pitch],
        ),
      ),
      ...[-3, 3].map((at) => box([1.7, 0.12, 1.5], [side * (FRONT + 1.3), height + 1.54, z + at])),
    ),
    paint(
      '#3a4a58',
      ...[-3, 3].map((at) =>
        box([0.04, 0.75, 0.75], [side * (FRONT + 0.59), height + 0.95, z + at]),
      ),
    ),
    paint('#9a5a44', box([0.7, 1.7, 1], [x, height + 3, z + 4.4])),
  ]
}

export const SIGNS = [
  { side: 1, z: -5.2, color: '#7b2e2a' },
  { side: -1, z: -16.5, color: '#2c5a4a' },
  { side: 1, z: -29, color: '#28486b' },
  { side: -1, z: -40.5, color: '#6b4a1f' },
].map((sign) => ({ ...sign, position: [sign.side * (FRONT - 0.95), 3.95, sign.z] }))

const STRIPES = [
  ['#b5322c', '#f1e6cc'],
  ['#2f6b4c', '#f1e6cc'],
  ['#2d5f8c', '#f1e6cc'],
  ['#c98a2b', '#f4ecd8'],
]

export function createBlock() {
  const random = createRandom(12)
  const sides = [-1, 1]
  return join([
    ...sides.flatMap((side) => range(4, (i) => house(side, i)).flat()),
    ...sides.flatMap((side) =>
      range(4, (i) => awning(side, -(i + 0.5) * HOUSE + 1.6, 5.6, STRIPES[kindAt(side, i)])).flat(),
    ),
    ...balcony(-1, -18, 4.5),
    ...balcony(1, -6, 4.5),
    ...balcony(1, -30, 4.2),
    ...balcony(-1, -42, 8.2),
    ...sides.flatMap((side) => [...lamp(side, -0.5), ...lamp(side, -24.5)]),
    ...tree(1, -12.5, random),
    ...tree(-1, -12.5, random),
    ...tree(-1, -36.5, random),
    ...tree(1, -37.5, random),
    ...cafeTable(9.3, -17, '#c8453d'),
    ...cafeTable(9.5, -20, '#f1e6cc'),
    ...cafeTable(-9.3, -29, '#2f6b4c'),
    ...cafeTable(-9.4, -32, '#f1e6cc'),
    // hangers for the signs and the wires that hold up the tram's cable
    paint(
      IRON,
      ...SIGNS.map(({ side, z }) =>
        rod([side * FRONT, 4.42, z], [side * (FRONT - 1.6), 4.42, z], 0.025),
      ),
      ...[-0.5, -24.5].map((z) => rod([-FRONT, 7.6, z], [FRONT, 7.6, z], 0.014, 4)),
    ),
  ])
}

export const TRACK = 2.1
export const createCables = () =>
  paint('#3a3d40', ...[-TRACK, TRACK].map((x) => rod([x, 7.05, 60], [x, 7.05, -330], 0.018, 4)))

// the clock tower at the end of the street
export function createTower() {
  const clock = place(new CylinderGeometry(3.1, 3.1, 0.3, 40), [0, 33, 5.1], [Math.PI / 2, 0, 0])
  return join([
    paint('#cdb99a', box([10, 40, 10], [0, 20, 0]), box([46, 13, 12], [0, 6.5, -2])),
    paint(
      '#a08a6c',
      ...[13, 26, 39.6].map((y) => box([10.8, 0.8, 10.8], [0, y, 0])),
      box([4.6, 8, 0.4], [0, 4, 5]),
    ),
    paint('#4f7f73', place(new ConeGeometry(8, 14, 4), [0, 47, 0], [0, Math.PI / 4, 0])),
    paint('#f5efdf', clock),
    paint(
      '#1f2124',
      box([0.35, 2.4, 0.2], [0, 34, 5.35]),
      box([1.7, 0.35, 0.2], [0.75, 33, 5.35]),
      ...range(12, (i) => {
        const angle = (i / 12) * Math.PI * 2
        return box([0.3, 0.3, 0.2], [Math.sin(angle) * 2.65, 33 + Math.cos(angle) * 2.65, 5.3])
      }),
    ),
    paint('#d9a441', rod([0, 53.5, 0], [0, 57, 0], 0.15)),
  ])
}

export function createTram() {
  const length = 11
  const windows = (side) =>
    range(6, (i) => box([0.04, 1, 1.35], [side * 1.16, 2.25, -4.4 + i * 1.76]))
  return join([
    paint('#c3342c', box([2.3, 1.15, length], [0, 1.05, 0]), box([2.3, 0.2, length], [0, 2.95, 0])),
    paint(
      '#f2e8cf',
      box([2.28, 1.4, length - 0.04], [0, 2.25, 0]),
      box([2.36, 0.09, length + 0.06], [0, 1.45, 0]),
    ),
    paint('#8f8b84', box([2, 0.22, length - 0.8], [0, 3.12, 0]), box([1.1, 0.25, 3], [0, 3.3, 0])),
    paint(
      '#31475a',
      ...windows(-1),
      ...windows(1),
      ...[-1, 1].flatMap((end) => [box([1.9, 1.05, 0.05], [0, 2.3, (end * length) / 2])]),
    ),
    paint(
      '#1c1f22',
      box([1.9, 0.4, length - 1], [0, 0.38, 0]),
      ...[-3.6, -2, 2, 3.6].flatMap((z) =>
        [-0.72, 0.72].map((x) =>
          place(new CylinderGeometry(0.36, 0.36, 0.12, 20), [x, 0.36, z], [0, 0, Math.PI / 2]),
        ),
      ),
      rod([0, 3.4, 0.6], [0, 5.3, -0.9], 0.03),
      rod([0, 5.3, -0.9], [0, 7, 0.4], 0.03),
      box([1.3, 0.04, 0.1], [0, 7.01, 0.4]),
    ),
    paint(
      '#fff3c9',
      ...[-0.75, 0.75].map((x) =>
        place(
          new CylinderGeometry(0.13, 0.13, 0.06, 18),
          [x, 1, length / 2 + 0.02],
          [Math.PI / 2, 0, 0],
        ),
      ),
    ),
  ])
}

// pigeons above the tower
export function createBirds() {
  const random = createRandom(21)
  const points = range(16, () => {
    const [x, y, z, size] = [
      (random() - 0.5) * 34,
      (random() - 0.5) * 9,
      (random() - 0.5) * 20,
      0.6 + random() * 0.4,
    ]
    return [-1, 1].flatMap((side) => [
      x,
      y,
      z,
      x + side * size,
      y + size * 0.5,
      z,
      x,
      y,
      z - size * 0.4,
    ])
  }).flat()
  return new BufferGeometry().setAttribute(
    'position',
    new BufferAttribute(new Float32Array(points), 3),
  )
}

export function createSignTexture(text, color, size = 66) {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 192
  const context = canvas.getContext('2d')
  context.fillStyle = color
  context.fillRect(0, 0, 384, 192)
  context.strokeStyle = '#e9c778'
  context.lineWidth = 8
  context.strokeRect(12, 12, 360, 168)
  context.fillStyle = '#fbeecb'
  context.font = `700 ${size}px Georgia, serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, 192, 102, 330)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
