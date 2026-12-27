import {
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Shape,
  SplineCurve,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { tint } from '../mouse-sensitivity/models.js'
import { ball, bone, box, join, place } from '../volumetrics/shapes.js'

// the controller is one unit wide and its buttons look toward +z
export const LOW = { at: [-0.435, -0.2, 0], radius: 0.088, long: 0.13 }
export const HIGH = { at: [0.435, -0.2, 0], radius: 0.06, long: 0.11 }
const STICKS = [
  [-0.31, 0.1],
  [0.17, -0.055],
]

const HALF = [
  [0, 0.25],
  [0.2, 0.265],
  [0.36, 0.26],
  [0.48, 0.17],
  [0.555, -0.05],
  [0.59, -0.28],
  [0.545, -0.41],
  [0.45, -0.42],
  [0.36, -0.29],
  [0.25, -0.185],
  [0, -0.165],
]

const disc = (radius, long, position) =>
  place(new CylinderGeometry(radius, radius, long, 32), position, [Math.PI / 2, 0, 0])

const around = [
  ...HALF,
  ...HALF.slice(1, -1)
    .toReversed()
    .map(([x, y]) => [-x, y]),
]
const outline = () => new SplineCurve([...around, around[0]].map(([x, y]) => new Vector2(x, y)))

export function shellGeometry() {
  const line = outline()
  return new ExtrudeGeometry(new Shape(line.getPoints(150)), {
    depth: 0.11,
    bevelThickness: 0.065,
    bevelSize: 0.055,
    bevelOffset: -0.05,
    bevelSegments: 8,
  }).translate(0, 0, -0.055)
}

// the edge catches the light, otherwise clear plastic is hard to see
export function rimGeometry() {
  const points = outline().getPoints(120).slice(0, -1)
  const line = new CatmullRomCurve3(
    points.map(({ x, y }) => new Vector3(x, y, 0)),
    true,
  )
  return new TubeGeometry(line, 220, 0.007, 8, true)
}

export function buttonsGeometry() {
  const colors = ['#5fbf5a', '#d9484c', '#3f86d8', '#e0b13a']
  const spots = [
    [0, -0.052],
    [0.052, 0],
    [-0.052, 0],
    [0, 0.052],
  ]
  return join([
    ...STICKS.flatMap(([x, y]) => [
      ...tint('#2a2e38', disc(0.088, 0.02, [x, y, 0.118])),
      ...tint('#14161b', disc(0.03, 0.07, [x, y, 0.15]), disc(0.066, 0.022, [x, y, 0.19])),
      ...tint('#3a3f4b', place(new TorusGeometry(0.056, 0.01, 8, 32), [x, y, 0.2])),
    ]),
    ...spots.flatMap(([x, y], i) => tint(colors[i], disc(0.025, 0.03, [0.32 + x, 0.1 + y, 0.128]))),
    ...tint(
      '#20232b',
      box([0.13, 0.042, 0.03], [-0.17, -0.055, 0.128]),
      box([0.042, 0.13, 0.03], [-0.17, -0.055, 0.128]),
      box([0.17, 0.05, 0.1], [-0.33, 0.275, 0]),
      box([0.17, 0.05, 0.1], [0.33, 0.275, 0]),
    ),
    ...tint('#e8eaf0', disc(0.03, 0.02, [0, 0.16, 0.124])),
    ...tint(
      '#8b92a5',
      disc(0.013, 0.02, [-0.07, 0.09, 0.124]),
      disc(0.013, 0.02, [0.07, 0.09, 0.124]),
    ),
  ])
}

export function insidesGeometry() {
  const wire = (color, points) =>
    tint(
      color,
      new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), 24, 0.006, 6),
    )
  return join([
    ...tint('#1f6b45', box([0.56, 0.2, 0.012], [0, 0.1, 0.03])),
    ...tint(
      '#16181d',
      box([0.09, 0.09, 0.02], [0, 0.09, 0.045]),
      box([0.05, 0.03, 0.02], [-0.12, 0.15, 0.045]),
      box([0.05, 0.03, 0.02], [0.13, 0.15, 0.045]),
    ),
    ...tint('#c79a4a', box([0.5, 0.008, 0.014], [0, 0.012, 0.03])),
    ...tint('#5d6472', box([0.26, 0.13, 0.07], [0, -0.05, -0.04])),
    ...wire('#d9484c', [
      [-0.24, 0.04, 0.02],
      [-0.33, -0.02, 0.03],
      [-0.42, -0.1, -0.03],
    ]),
    ...wire('#2f3440', [
      [-0.25, 0.02, 0.02],
      [-0.35, -0.05, 0.02],
      [-0.45, -0.1, -0.04],
    ]),
    ...wire('#d9484c', [
      [0.24, 0.04, 0.02],
      [0.33, -0.02, 0.03],
      [0.42, -0.12, -0.03],
    ]),
    ...wire('#2f3440', [
      [0.25, 0.02, 0.02],
      [0.35, -0.05, 0.02],
      [0.45, -0.12, -0.04],
    ]),
  ])
}

const half = (radius, long) => new CylinderGeometry(radius, radius, long, 28, 1, false, 0, Math.PI)

// the can stays still, the weight hangs on one side of its axis
export const canGeometry = ({ radius, long }) =>
  join(
    tint(
      '#aab1bd',
      disc(radius * 0.72, long, [0, 0, -0.03]),
      disc(radius * 0.16, 0.04, [0, 0, long / 2 - 0.02]),
    ),
  )
export const weightGeometry = ({ radius }) => {
  const lie = [Math.PI / 2, 0, 0]
  return join(
    tint('#ffffff', place(half(radius, 0.042), [0, 0, 0], lie), box([0.003, radius * 2, 0.042])),
  )
}

// a precise actuator: a magnet between two coils that only slides back and forth
export const frameGeometry = () =>
  join([
    ...tint(
      '#aab1bd',
      box([0.012, 0.2, 0.1], [-0.056, 0, 0]),
      box([0.012, 0.2, 0.1], [0.056, 0, 0]),
      box([0.124, 0.012, 0.1], [0, 0.1, 0]),
      box([0.124, 0.012, 0.1], [0, -0.1, 0]),
    ),
    ...tint(
      '#c97a3a',
      [-0.075, -0.06, 0.06, 0.075].map((y) =>
        place(new TorusGeometry(0.036, 0.007, 8, 24), [0, y, 0], [Math.PI / 2, 0, 0]),
      ),
    ),
  ])
export const magnetGeometry = () => join(tint('#ffffff', box([0.084, 0.07, 0.085])))

export function handsGeometry() {
  const skin = '#c98f6b'
  const sleeve = '#27324a'
  const hand = (side, stick) => {
    const at = ([x, y, z]) => [side * x, y, z]
    const thumb = [stick[0] * side, stick[1] - 0.02, 0.235]
    return [
      ...tint(
        skin,
        ball(0.165, at([0.6, -0.27, -0.13]), [0.8, 1.15, 0.75], [0, 0, side * 0.35]),
        bone(at([0.68, -0.27, -0.02]), at([0.56, -0.1, 0.13]), 0.058, 0.046),
        bone(at([0.56, -0.1, 0.13]), at(thumb), 0.045, 0.034),
        ...[0, 1, 2, 3].flatMap((i) => [
          bone(
            at([0.68 - i * 0.02, 0.06 - i * 0.115, -0.17]),
            at([0.46, 0.06 - i * 0.105, -0.21]),
            0.044,
          ),
          bone(
            at([0.46, 0.06 - i * 0.105, -0.21]),
            at([0.3, 0.03 - i * 0.09, -0.17]),
            0.042,
            0.034,
          ),
        ]),
        bone(at([0.64, -0.36, -0.14]), at([0.78, -0.72, -0.16]), 0.115, 0.095),
      ),
      ...tint(
        '#e9dcc7',
        ball(0.026, at([thumb[0] + 0.012, thumb[1] + 0.012, 0.266]), [1, 1.25, 0.4]),
      ),
      ...tint(
        sleeve,
        bone(at([0.755, -0.66, -0.16]), at([1.05, -1.6, -0.2]), 0.135, 0.19),
        place(new TorusGeometry(0.125, 0.026, 10, 28), at([0.76, -0.67, -0.16]), [
          Math.PI / 2,
          side * 0.32,
          0,
        ]),
      ),
    ]
  }
  return join([...hand(-1, STICKS[0]), ...hand(1, STICKS[1])])
}
