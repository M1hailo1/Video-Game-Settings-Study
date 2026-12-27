import {
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Shape,
} from 'three'
import { tint } from '../mouse-sensitivity/models.js'
import { bone, box, join, place } from '../volumetrics/shapes.js'

const rod = (radius, long, position, rotation) =>
  place(new CylinderGeometry(radius, radius, long, 24), position, rotation)

// a side view pulled out to the width of the car, x of the shape is forward
function side(points, wide) {
  const shape = new Shape()
  points.forEach(([x, y], i) => shape[i ? 'lineTo' : 'moveTo'](x, y))
  shape.closePath()
  const body = new ExtrudeGeometry(shape, {
    depth: wide - 0.08,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelOffset: -0.04,
    bevelSegments: 2,
  })
  return place(body.translate(0, 0, -(wide - 0.08) / 2), [0, 0, 0], [0, Math.PI / 2, 0])
}

export const WHEELS = [
  [-0.67, 0.29, 1.08],
  [0.67, 0.29, 1.08],
  [-0.67, 0.29, -1.08],
  [0.67, 0.29, -1.08],
]

// a Yugo looking toward -z, dressed up for a rally
export function carGeometry() {
  const paint = '#c8262c'
  const glass = '#1a2733'
  const body = [
    [-1.72, 0.34],
    [-1.74, 0.82],
    [-1.6, 0.9],
    [0.75, 0.92],
    [1.66, 0.76],
    [1.74, 0.34],
  ]
  const cabin = [
    [-1.62, 0.88],
    [-1.28, 1.38],
    [0.2, 1.4],
    [0.82, 0.9],
  ]
  return join([
    ...tint(paint, side(body, 1.54)),
    ...tint('#efece2', side(cabin, 1.36)),
    // rear window, side windows and windscreen, just above the paint
    ...tint(
      glass,
      box([1.16, 0.44, 0.02], [0, 1.15, 1.475], [-0.6, 0, 0]),
      box([1.18, 0.62, 0.02], [0, 1.16, -0.54], [0.89, 0, 0]),
      box([1.39, 0.32, 0.72], [0, 1.16, 0.62]),
      box([1.39, 0.32, 0.6], [0, 1.16, -0.12]),
    ),
    // white stripes, bumpers, plate and lamps
    ...tint(
      '#efece2',
      box([1.56, 0.1, 3.1], [0, 0.62, 0]),
      box([0.34, 0.02, 0.9], [0, 0.9, -1.15], [-0.17, 0, 0]),
    ),
    ...tint(
      '#17181c',
      box([1.6, 0.15, 0.16], [0, 0.4, 1.76]),
      box([1.6, 0.15, 0.16], [0, 0.4, -1.76]),
    ),
    ...tint(
      '#ff3b30',
      box([0.2, 0.14, 0.03], [-0.62, 0.69, 1.77]),
      box([0.2, 0.14, 0.03], [0.62, 0.69, 1.77]),
    ),
    ...tint(
      '#ffb038',
      box([0.1, 0.14, 0.03], [-0.46, 0.69, 1.77]),
      box([0.1, 0.14, 0.03], [0.46, 0.69, 1.77]),
    ),
    // mud flaps, roof scoop, spoiler, exhaust
    ...tint(
      '#17181c',
      box([0.24, 0.3, 0.02], [-0.67, 0.24, 1.46]),
      box([0.24, 0.3, 0.02], [0.67, 0.24, 1.46]),
      box([0.34, 0.09, 0.3], [0, 1.45, -0.05], [0.12, 0, 0]),
      box([1.3, 0.035, 0.26], [0, 1.47, 1.3], [0.12, 0, 0]),
      box([0.04, 0.12, 0.2], [-0.5, 1.41, 1.28]),
      box([0.04, 0.12, 0.2], [0.5, 1.41, 1.28]),
    ),
    ...tint('#9aa1ad', rod(0.045, 0.22, [0.42, 0.27, 1.76], [Math.PI / 2, 0, 0])),
  ])
}

export function wheelGeometry() {
  const lie = [0, 0, Math.PI / 2]
  return join([
    ...tint('#17171a', rod(0.29, 0.19, [0, 0, 0], lie)),
    ...tint('#e8e6de', rod(0.18, 0.2, [0, 0, 0], lie)),
    ...tint(
      '#4b505b',
      ...[0, 1, 2].map((i) => box([0.205, 0.05, 0.33], [0, 0, 0], [(i * Math.PI) / 3, 0, 0])),
    ),
  ])
}

export const treeGeometry = () =>
  join([
    ...tint('#4d382a', bone([0, 0, 0], [0, 1.6, 0], 0.16)[0]),
    ...[0, 1, 2, 3].flatMap((i) =>
      tint(
        ['#2f5a34', '#376640', '#3f7247', '#4a8050'][i],
        place(new ConeGeometry(1.7 - i * 0.36, 2.1, 8), [0, 2 + i * 1.15, 0], [0, i, 0]),
      ),
    ),
  ])

export const barrelGeometry = () =>
  join([
    ...tint('#e26a2c', rod(0.42, 1.1, [0, 0, 0])),
    ...tint('#f2efe6', rod(0.43, 0.2, [0, 0.22, 0]), rod(0.43, 0.2, [0, -0.22, 0])),
  ])

export const curbGeometry = () => box([0.5, 0.09, 1])

// a strip of road that gets new places and colors every frame
export function roadGeometry(rows) {
  const geometry = new BufferGeometry()
  const index = []
  for (let i = 0; i < rows - 1; i++) {
    for (let k = 0; k < 3; k++) {
      const a = i * 4 + k
      index.push(a, a + 1, a + 4, a + 1, a + 5, a + 4)
    }
  }
  geometry.setIndex(index)
  for (const [name, size] of [
    ['position', 3],
    ['color', 3],
    ['normal', 3],
    ['uv', 2],
  ]) {
    geometry.setAttribute(name, new Float32BufferAttribute(new Float32Array(rows * 4 * size), size))
  }
  const { normal } = geometry.attributes
  for (let i = 0; i < normal.count; i++) normal.setY(i, 1)
  return geometry
}

export function tvGeometry(width, height) {
  const dark = '#121318'
  return join([
    ...tint(
      dark,
      box([width + 0.07, 0.035, 0.06], [0, height / 2 + 0.017, 0]),
      box([width + 0.07, 0.05, 0.06], [0, -height / 2 - 0.025, 0]),
      box([0.035, height, 0.06], [-width / 2 - 0.017, 0, 0]),
      box([0.035, height, 0.06], [width / 2 + 0.017, 0, 0]),
      box([0.5, 0.12, 0.05], [0, -height / 2 - 0.1, -0.02]),
    ),
    ...tint('#5b3d2a', box([3.4, 0.06, 0.6], [0, -height / 2 - 0.18, 0.05])),
    ...tint('#432b1d', box([3.3, 0.6, 0.5], [0, -height / 2 - 0.5, 0.03])),
  ])
}
