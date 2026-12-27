import {
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Path,
  Shape,
  TorusGeometry,
} from 'three'
import { createRandom } from '../difficulty/fight.js'
import { tint } from '../mouse-sensitivity/models.js'
import { ball, bone, box, join, place } from '../volumetrics/shapes.js'
import { HALL } from './training.js'

const { x: X, z: Z, height: H } = HALL
export const DOOR = 1.9 // half of the opening toward the garden
const LINTEL = 2.55
export const LANTERNS = [
  [-2.6, 2.75, -3.4],
  [3, 2.75, -3.8],
  [-2.6, 2.75, 3],
  [3, 2.75, 3],
]
export const STAR = 0.13

const rod = (radius, length, position, rotation, sides = 14) =>
  place(new CylinderGeometry(radius, radius, length, sides), position, rotation)

// walls of planks, with their texture coordinates in meters
export function wallsGeometry() {
  const wall = (width, height, position, turn = 0) => {
    const piece = box([width, height, 0.2])
    const { uv } = piece.attributes
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, uv.getX(i) * (width / 3), uv.getY(i) * (height / 2.4))
    return place(piece, position, [0, turn, 0])
  }
  const beside = X - DOOR
  return join([
    wall(Z * 2, H, [X + 0.1, H / 2, 0], Math.PI / 2),
    wall(Z * 2, H, [-X - 0.1, H / 2, 0], Math.PI / 2),
    wall(X * 2, H, [0, H / 2, Z + 0.1]),
    wall(beside, H, [-DOOR - beside / 2, H / 2, -Z - 0.1]),
    wall(beside, H, [DOOR + beside / 2, H / 2, -Z - 0.1]),
    wall(DOOR * 2, H - LINTEL, [0, (H + LINTEL) / 2, -Z - 0.1]),
    place(wall(X * 2, Z * 2, [0, 0, 0]), [0, H + 0.1, 0], [Math.PI / 2, 0, 0]),
  ])
}

export function frameGeometry() {
  const dark = '#2b1810'
  const beams = [-4.4, -1.5, 1.4, 4.3].map((z) => box([X * 2, 0.24, 0.2], [0, H - 0.12, z]))
  const posts = [-1, 1].flatMap((side) =>
    [-Z + 0.09, Z - 0.09].map((z) => box([0.2, H, 0.2], [side * (X - 0.09), H / 2, z])),
  )
  const rails = [
    box([0.05, 0.12, Z * 2], [X - 0.02, 0.06, 0]),
    box([0.05, 0.12, Z * 2], [-X + 0.02, 0.06, 0]),
    box([X * 2, 0.12, 0.05], [0, 0.06, Z - 0.02]),
    box([0.05, 0.12, Z * 2], [X - 0.02, 2.95, 0]),
    box([0.05, 0.12, Z * 2], [-X + 0.02, 2.95, 0]),
    box([X * 2, 0.12, 0.05], [0, 2.95, Z - 0.02]),
  ]
  const door = [
    box([0.14, LINTEL, 0.3], [-DOOR, LINTEL / 2, -Z]),
    box([0.14, LINTEL, 0.3], [DOOR, LINTEL / 2, -Z]),
    box([DOOR * 2 + 0.5, 0.16, 0.32], [0, LINTEL, -Z]),
  ]
  // the wooden grid of the two open sliding doors
  const grid = [-1, 1].flatMap((side) => {
    const middle = side * (DOOR + 0.62)
    return [
      ...[-0.58, -0.2, 0.2, 0.58].map((x) =>
        box([0.04, LINTEL - 0.1, 0.05], [middle + x, LINTEL / 2, -Z + 0.17]),
      ),
      ...[0.06, 0.55, 1.04, 1.53, 2.02, 2.46].map((y) =>
        box([1.2, 0.04, 0.05], [middle, y, -Z + 0.17]),
      ),
    ]
  })
  const cords = LANTERNS.map(([x, y, z]) => rod(0.012, H - y, [x, (H + y) / 2, z], [0, 0, 0], 6))
  const caps = LANTERNS.flatMap(([x, y, z]) => [
    box([0.4, 0.04, 0.4], [x, y + 0.02, z]),
    box([0.4, 0.04, 0.4], [x, y - 0.5, z]),
    ...[-0.18, 0.18].flatMap((dx) =>
      [-0.18, 0.18].map((dz) => box([0.03, 0.5, 0.03], [x + dx, y - 0.24, z + dz])),
    ),
  ])
  const chest = (x, z) => [
    ...tint('#5a2f1c', box([1.3, 0.5, 0.55], [x, 0.31, z])),
    ...tint('#321a10', box([1.4, 0.06, 0.62], [x, 0.59, z]), box([1.36, 0.06, 0.6], [x, 0.05, z])),
    ...tint(
      '#c79a4a',
      box([0.14, 0.12, 0.02], [x, 0.4, z + 0.285]),
      box([0.05, 0.5, 0.01], [x - 0.55, 0.31, z + 0.28]),
      box([0.05, 0.5, 0.01], [x + 0.55, 0.31, z + 0.28]),
    ),
  ]
  // two swords on a stand
  const swords = [0.92, 1.16].flatMap((y, i) => {
    const z = -Z + 0.42
    const long = 1.25 - i * 0.3
    return [
      ...tint(i ? '#6d1f22' : '#15161c', rod(0.022, long, [-4.2, y, z], [0, 0, Math.PI / 2])),
      ...tint('#c79a4a', rod(0.045, 0.014, [-4.2 + long / 2, y, z], [0, 0, Math.PI / 2])),
      ...tint('#e4dcc8', rod(0.021, 0.3, [-4.2 + long / 2 + 0.16, y, z], [0, 0, Math.PI / 2])),
    ]
  })
  const stand = tint(
    '#321a10',
    box([0.06, 0.62, 0.08], [-4.55, 0.92, -Z + 0.36]),
    box([0.06, 0.62, 0.08], [-3.85, 0.92, -Z + 0.36]),
  )
  return join([
    ...tint(dark, beams, posts, rails, door, grid, cords, caps),
    ...chest(-4.2, -Z + 0.4),
    ...chest(4.05, -Z + 0.4),
    ...swords,
    ...stand,
  ])
}

export function paperGeometry() {
  return join(
    [-1, 1].map((side) =>
      box([1.2, LINTEL - 0.1, 0.015], [side * (DOOR + 0.62), LINTEL / 2, -Z + 0.15]),
    ),
  )
}

export function gardenGeometry() {
  const random = createRandom(31)
  const red = '#a5322a'
  const torii = [
    ...tint(
      red,
      rod(0.17, 4.2, [-1.7, 2.1, -17]),
      rod(0.17, 4.2, [1.7, 2.1, -17]),
      box([4.6, 0.24, 0.26], [0, 3.3, -17]),
      box([5.4, 0.26, 0.36], [0, 4.25, -17]),
    ),
    ...tint('#1c1a20', box([5.7, 0.13, 0.46], [0, 4.45, -17])),
  ]
  const bamboo = Array.from({ length: 34 }, (_, i) => {
    const side = i % 2 ? 1 : -1
    const x = side * (2.7 + random() * 5)
    const z = -10 - random() * 9
    const lean = side * (0.02 + random() * 0.08)
    const tall = 6 + random() * 3
    const color = `hsl(${88 + random() * 26}, 34%, ${20 + random() * 13}%)`
    const leaves = Array.from({ length: 9 }, () => {
      const y = tall * (0.4 + random() * 0.6)
      return place(
        new ConeGeometry(0.09, 0.8, 4),
        [x - lean * y + random() - 0.5, y, z + random() - 0.5],
        [random() * 2, random() * 6, 1.3 + random() * 0.9],
        [1, 1, 0.25],
      )
    })
    return tint(
      color,
      rod(0.055, tall, [x - (lean * tall) / 2, tall / 2, z], [0, 0, lean], 8),
      leaves,
    )
  }).flat()
  const stones = Array.from({ length: 6 }, (_, i) =>
    tint(
      '#767c86',
      place(
        new CylinderGeometry(0.48, 0.52, 0.1, 9),
        [Math.sin(i * 1.7) * 0.25, 0, -7.7 - i * 1.35],
        [0, i, 0],
      ),
    ),
  ).flat()
  const lamp = tint(
    '#8a8f98',
    rod(0.3, 0.16, [-2.3, 0.08, -10]),
    rod(0.12, 0.8, [-2.3, 0.5, -10]),
    rod(0.3, 0.1, [-2.3, 0.94, -10], [0, 0, 0], 6),
    rod(0.27, 0.07, [-2.3, 1.36, -10], [0, 0, 0], 6),
    place(new ConeGeometry(0.46, 0.3, 6), [-2.3, 1.54, -10]),
    ball(0.07, [-2.3, 1.74, -10]),
  )
  return join([...torii, ...bamboo, ...stones, ...lamp])
}

export function starGeometry() {
  const shape = new Shape()
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 2
    const far = i % 2 ? STAR * 0.32 : STAR
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(angle) * far, Math.sin(angle) * far)
  }
  shape.closePath()
  shape.holes.push(new Path().absarc(0, 0, STAR * 0.13, 0, Math.PI * 2, true))
  const star = new ExtrudeGeometry(shape, {
    depth: 0.004,
    bevelThickness: 0.005,
    bevelSize: 0.008,
    bevelOffset: -0.008,
    bevelSegments: 1,
  })
  star.center()
  // the light is painted on, so the colors stay readable under orange lamps
  const { normal } = star.attributes
  const shade = new Float32Array(normal.count * 3)
  for (let i = 0; i < normal.count; i++) {
    const lit = 0.72 + 0.28 * Math.abs(normal.getZ(i)) - 0.3 * Math.max(0, -normal.getY(i))
    shade.fill(lit, i * 3, i * 3 + 3)
  }
  return star.setAttribute('color', new Float32BufferAttribute(shade, 3))
}

// the arm points along -z, with the star held between the fingers
export function handGeometry() {
  const cloth = '#1d2030'
  const skin = '#d9a37c'
  return join([
    ...tint(cloth, bone([0.1, -0.17, 0.4], [0.02, -0.04, 0.05], 0.075, 0.052)),
    ...tint(
      '#7a2024',
      [0.1, 0.16, 0.22].map((z) =>
        place(
          new TorusGeometry(0.058, 0.007, 8, 22),
          [0.027 + z * 0.17, -0.035 - z * 0.33, z],
          [0.35, 0.2, 0],
        ),
      ),
    ),
    ...tint(cloth, ball(0.052, [0.012, -0.03, 0], [0.85, 0.75, 1.1])),
    ...[0, 1, 2, 3].flatMap((i) => {
      const y = -0.004 - i * 0.02
      return tint(
        skin,
        bone([0.03, y - 0.012, -0.035], [0.012, y, -0.092 + i * 0.008], 0.0125, 0.011),
        bone([0.012, y, -0.092 + i * 0.008], [-0.022, y, -0.078 + i * 0.01], 0.011, 0.0095),
      )
    }),
    ...tint(skin, bone([-0.02, -0.005, -0.01], [-0.026, 0.016, -0.066], 0.014, 0.011)),
  ])
}

export function catGeometry() {
  const fur = '#191a22'
  const ear = (side) => [
    ...tint(
      fur,
      place(new ConeGeometry(0.05, 0.11, 4), [side * 0.075, 0.13, 0], [0, 0.78, -side * 0.2]),
    ),
    ...tint(
      '#8c5560',
      place(new ConeGeometry(0.026, 0.07, 4), [side * 0.074, 0.122, 0.024], [0, 0.78, -side * 0.2]),
    ),
  ]
  const eye = (side) => [
    ...tint('#e9c94a', ball(0.026, [side * 0.05, 0.018, 0.102], [1, 1, 0.5])),
    ...tint('#07070a', ball(0.016, [side * 0.05, 0.018, 0.113], [0.45, 1.2, 0.4])),
  ]
  const band = place(
    new TorusGeometry(0.122, 0.014, 8, 30),
    [0, 0.066, 0],
    [Math.PI / 2 - 0.1, 0, 0],
    [1, 0.94, 1.5],
  )
  return {
    body: join([
      ...tint(
        fur,
        ball(0.17, [0, 0.16, -0.05], [0.95, 1, 1.1]),
        ball(0.125, [0, 0.29, 0.02], [0.92, 1.25, 0.9]),
        bone([-0.06, 0.22, 0.09], [-0.055, 0.03, 0.13], 0.045, 0.034),
        bone([0.06, 0.22, 0.09], [0.055, 0.03, 0.13], 0.045, 0.034),
        ball(0.04, [-0.055, 0.025, 0.15], [1, 0.65, 1.3]),
        ball(0.04, [0.055, 0.025, 0.15], [1, 0.65, 1.3]),
      ),
    ]),
    head: join([
      ...tint(fur, ball(0.125, [0, 0.02, 0], [1.05, 0.92, 0.95])),
      ...tint('#2a2c38', ball(0.045, [0, -0.032, 0.1], [1.2, 0.75, 0.7])),
      ...tint('#b36a72', ball(0.012, [0, -0.01, 0.133])),
      ...ear(-1),
      ...ear(1),
      ...eye(-1),
      ...eye(1),
      ...tint(
        '#c02a30',
        band,
        box([0.035, 0.012, 0.15], [0.03, 0.05, -0.18], [0.5, 0.3, 0]),
        box([0.035, 0.012, 0.13], [-0.03, 0.055, -0.17], [0.7, -0.35, 0]),
      ),
    ]),
    tail: join(
      tint(
        fur,
        bone([0, 0, 0], [0.16, 0.02, 0.04], 0.034, 0.03),
        bone([0.16, 0.02, 0.04], [0.27, 0.07, 0.12], 0.03, 0.022),
      ),
    ),
  }
}
