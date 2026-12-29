import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Quaternion,
  QuadraticBezierCurve3,
  TubeGeometry,
  Vector3,
} from 'three'
import { ball, box, join, place } from '../volumetrics/shapes.js'

const UP = new Vector3(0, 1, 0)
const at = ([x, y, z]) => new Vector3(x, y, z)
const range = (count, make) => Array.from({ length: count }, (_, i) => make(i))
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t)

// the color is stored in the geometry, so everything that stands still can be one mesh
function paint(color, ...pieces) {
  const joined = join(pieces)
  const { r, g, b } = new Color(color)
  const colors = new Float32Array(joined.attributes.position.count * 3)
  for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i)
  joined.setAttribute('color', new BufferAttribute(colors, 3))
  return joined
}

function rod(from, to, radius = 0.012, sides = 5) {
  const [a, b] = [at(from), at(to)]
  const direction = b.clone().sub(a)
  const tube = new CylinderGeometry(radius, radius, direction.length(), sides, 1)
  tube.applyQuaternion(new Quaternion().setFromUnitVectors(UP, direction.normalize()))
  return tube.translate(...a.add(b).multiplyScalar(0.5).toArray())
}

function rope(from, to, sag, radius = 0.014) {
  const middle = mix(from, to, 0.5)
  middle[1] -= sag * 2
  const curve = new QuadraticBezierCurve3(at(from), at(middle), at(to))
  return new TubeGeometry(curve, 20, radius, 5)
}

// four long bars with a zigzag of thin ones on every side
function lattice(from, to, width, panels, radius = 0.022, tip = 1) {
  const along = at(to).sub(at(from)).normalize()
  const side = new Vector3()
    .crossVectors(along, Math.abs(along.y) > 0.9 ? new Vector3(1, 0, 0) : UP)
    .normalize()
  const top = new Vector3().crossVectors(side, along)
  const corner = (index, t) => {
    const [a, b] = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ][index % 4]
    const half = (width / 2) * (1 + (tip - 1) * t)
    return at(mix(from, to, t))
      .addScaledVector(side, a * half)
      .addScaledVector(top, b * half)
      .toArray()
  }
  return [
    range(4, (i) => rod(corner(i, 0), corner(i, 1), radius)),
    range(panels, (p) =>
      range(4, (i) => {
        const [now, next] = [p / panels, (p + 1) / panels]
        const zigzag =
          p % 2 ? [corner(i, now), corner(i + 1, next)] : [corner(i + 1, now), corner(i, next)]
        return [
          rod(...zigzag, radius * 0.55),
          rod(corner(i, next), corner(i + 1, next), radius * 0.55),
        ]
      }),
    ),
  ].flat(3)
}

const RIBS = 22

function containerPieces([x, y, z], turn = 0) {
  const [length, height, depth] = [2.6, 1.1, 1.05]
  const pieces = [
    box([length - 0.06, height - 0.04, depth - 0.06]),
    range(RIBS, (i) => {
      const rib = -length / 2 + ((i + 0.5) / RIBS) * length
      return [-1, 1].map((side) =>
        box([0.05, height - 0.16, 0.05], [rib, 0, (side * (depth - 0.03)) / 2]),
      )
    }),
    [-1, 1].flatMap((side) => [
      box([length, 0.07, 0.07], [0, height / 2 - 0.035, (side * (depth - 0.02)) / 2]),
      box([length, 0.07, 0.07], [0, 0.035 - height / 2, (side * (depth - 0.02)) / 2]),
      box([0.08, height, 0.08], [length / 2 - 0.04, 0, (side * (depth - 0.02)) / 2]),
      box([0.08, height, 0.08], [0.04 - length / 2, 0, (side * (depth - 0.02)) / 2]),
      // the bars that lock the doors
      rod(
        [length / 2, 0.05 - height / 2, side * 0.18],
        [length / 2, height / 2 - 0.05, side * 0.18],
      ),
    ]),
  ].flat(3)
  return pieces.map((piece) => place(piece, [x, y + height / 2, z], [0, turn, 0]))
}

export const QUAY_EDGE = -3
const CRANE_YELLOW = '#e0a526'
const STEEL = '#3a4250'

function createGull([x, y, z]) {
  const move = (piece) => place(piece, [x, y, z], [0, -0.7, 0])
  return [
    paint(
      '#f4f4f0',
      move(ball(0.09, [0, 0.13, 0], [1.5, 0.85, 0.85], [0, 0, 0.2])),
      move(ball(0.055, [0.12, 0.23, 0])),
    ),
    paint(
      '#8b949e',
      ...[-1, 1].map((side) =>
        move(ball(0.075, [-0.05, 0.15, side * 0.05], [1.9, 0.7, 0.5], [0, 0, 0.12])),
      ),
    ),
    paint(
      '#e08a1e',
      move(rod([0.16, 0.225, 0], [0.24, 0.21, 0], 0.012)),
      ...[-1, 1].map((side) => move(rod([0, 0, side * 0.03], [0, 0.09, side * 0.03], 0.007))),
    ),
  ]
}

const BOLLARDS = [-7.4, -1.6, 1.4]

export function createQuay() {
  const stairs = range(9, (i) => {
    const t = (i + 0.5) / 9
    return box([0.75, 0.035, 0.2], [-0.35, t * 0.95, -2.35 - t * 2])
  })
  const rails = [-0.72, 0.02].flatMap((x) => [
    rod([x, 0, -2.3], [x, 0.95, -4.4], 0.03),
    rod([x, 0.75, -2.3], [x, 1.7, -4.4], 0.018),
    rod([x, 0.4, -2.3], [x, 1.35, -4.4], 0.01),
    range(6, (i) => {
      const t = i / 5
      const [y, z] = [t * 0.95, -2.3 - t * 2.1]
      return rod([x, y, z], [x, y + 0.75, z], 0.012)
    }),
  ])
  const stripes = range(46, (i) =>
    place(
      new BoxGeometry(0.16, 0.012, 0.52),
      [-13.5 + i * 0.6, 0.004, QUAY_EDGE + 0.32],
      [0, 0.75, 0],
    ),
  )

  return join([
    paint('#8d9196', box([500, 3, 300], [0, -1.5, QUAY_EDGE + 150])),
    // gaps between the slabs
    paint(
      '#74787e',
      ...range(15, (i) => box([0.025, 0.004, 24], [-21 + i * 3, 0, QUAY_EDGE + 12])),
      ...range(5, (i) => box([60, 0.004, 0.025], [0, 0, QUAY_EDGE + 2.2 + i * 3])),
    ),
    paint('#6f747b', box([500, 0.24, 0.14], [0, -0.1, QUAY_EDGE - 0.05])),
    paint('#f0c33c', ...stripes),
    paint('#4d5158', ...[-2.05, 0.35].map((z) => box([500, 0.03, 0.07], [0, 0.006, z]))),
    paint('#b7bcc4', ...stairs, ...rails.flat(2)),
    paint(
      '#23272f',
      ...BOLLARDS.flatMap((x) => [
        place(new CylinderGeometry(0.11, 0.14, 0.34, 16), [x, 0.17, -2.62]),
        place(new CylinderGeometry(0.19, 0.15, 0.09, 16), [x, 0.37, -2.62]),
      ]),
    ),
    paint('#b5442f', ...containerPieces([-5.1, 0, 0.6], 0.32)),
    paint('#2f6f8f', ...containerPieces([-5.35, 1.1, 0.5], 0.22)),
    paint('#d9d3c4', ...containerPieces([-7.6, 0, -0.9], 0.05)),
    ...createGull([1.4, 0.41, -2.62]),
    // the fence is a texture, only its posts are real
    paint(STEEL, ...range(6, (i) => rod([3 + i * 1.6, 0, 1.7], [3 + i * 1.6, 1.75, 1.7], 0.028))),
  ])
}

export const FENCE = { position: [7, 0.86, 1.7], size: [8, 1.65] }
export const CRANE = [5, 0, -0.85]
export const TURNTABLE = 2.75
export const JIB_TIP = [6, 3.35, 0]

export function createCraneBase() {
  const corners = [
    [-1.2, -1.2],
    [1.2, -1.2],
    [1.2, 1.2],
    [-1.2, 1.2],
  ]
  const top = TURNTABLE - 0.25
  return join([
    paint(
      CRANE_YELLOW,
      ...corners.flatMap(([x, z]) =>
        lattice([x, 0.25, z], [x * 0.55, top, z * 0.55], 0.24, 9, 0.024),
      ),
      box([1.7, 0.16, 1.7], [0, top, 0]),
    ),
    paint(
      STEEL,
      ...corners.map(([x, z]) => box([0.7, 0.25, 0.3], [x, 0.14, z])),
      ...corners.map(([x, z], i) => {
        const [nextX, nextZ] = corners[(i + 1) % 4]
        return rod([x, 0.35, z], [nextX * 0.62, top - 0.25, nextZ * 0.62], 0.02)
      }),
      place(new CylinderGeometry(0.6, 0.6, 0.18, 24), [0, top + 0.16, 0]),
    ),
  ])
}

// the part that turns, with the arm along x
export function createCraneTop() {
  const peak = [-0.5, 2.5, 0]
  const [x, y] = JIB_TIP
  return join([
    paint(
      CRANE_YELLOW,
      box([1.9, 0.75, 1.1], [-0.35, 0.42, 0]),
      ...lattice([0.55, 0.35, 0], JIB_TIP, 0.5, 18, 0.024, 0.45),
      ...[-0.35, 0.35].flatMap((z) => [
        rod([0.1, 0.8, z], peak, 0.035),
        rod([-1.1, 0.8, z], peak, 0.035),
      ]),
    ),
    paint('#5a616c', box([0.7, 0.9, 1.2], [-1.6, 0.4, 0])),
    paint('#1d2a38', box([0.62, 0.5, 0.5], [0.55, 0.62, 0.72])),
    paint(
      STEEL,
      ...[-0.08, 0.08].map((z) => rod([peak[0], peak[1], z], [x, y, z], 0.012)),
      rod([peak[0], peak[1], 0], [x * 0.55, y * 0.6, 0], 0.01),
      rod([peak[0], peak[1], 0], [-1.7, 0.85, 0], 0.014),
      place(new CylinderGeometry(0.16, 0.16, 0.12, 20), [x, y, 0], [Math.PI / 2, 0, 0]),
    ),
  ])
}

const DROP = 1.95

// hangs under the tip of the arm, which is its origin
export function createLoad() {
  const hook = [0, -DROP + 0.85, 0]
  return join([
    paint(
      STEEL,
      ...[-0.05, 0.05].map((x) => rod([x, 0, 0], [x, hook[1], 0], 0.009)),
      box([0.16, 0.2, 0.12], hook),
      ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod(hook, [a * 1.25, -DROP, b * 0.48], 0.009))),
    ),
    paint('#3f8a5b', ...containerPieces([0, -DROP - 1.1, 0])),
  ])
}

const HULL = { length: 9.4, height: 1.5, width: 2.3 }
const sheer = (x) => 0.55 * ((2 * x) / HULL.length) ** 2
const halfWidth = (x) => {
  const t = (2 * x) / HULL.length
  return (HULL.width / 2) * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** (t > 0 ? 2.2 : 5)))
}

function hull(height, y, wider, length = HULL.length) {
  const shape = new BoxGeometry(length, height, 2, 40, 6, 1)
  const { position } = shape.attributes
  for (let i = 0; i < position.count; i++) {
    const [x, up, side] = [position.getX(i), position.getY(i) + y, Math.sign(position.getZ(i))]
    const belly = 0.55 + 0.45 * Math.min(1, Math.max(0, up / HULL.height + 0.25))
    position.setXYZ(
      i,
      x + (x > 0 ? up * 0.22 * (x / length) : 0),
      up + sheer(x),
      side * (halfWidth(x) * belly + wider),
    )
  }
  shape.computeVertexNormals()
  return shape
}

const MASTS = [
  { x: 2, height: 6.3 },
  { x: -1.7, height: 6.9 },
]
const DECK = HULL.height / 2

function rigging({ x, height }) {
  const top = [x, height * 0.72, 0]
  return [-1, 1].flatMap((side) => {
    const feet = [-0.75, -0.25, 0.25, 0.75].map((step) => [
      x + step - 0.2,
      DECK + sheer(x),
      side * halfWidth(x),
    ])
    const steps = range(15, (i) => {
      const t = (i + 1) / 17
      return rod(mix(feet[0], top, t), mix(feet[3], top, t), 0.006, 4)
    })
    return [...feet.map((foot) => rod(foot, top, 0.011)), ...steps]
  })
}

const FLAGS = ['#c8402f', '#f2f0e8', '#2f62a8', '#e6b72e']

function flags(from, to, count) {
  const triangles = FLAGS.map(() => [])
  for (let i = 0; i < count; i++) {
    const [x, y, z] = mix(from, to, (i + 0.5) / count)
    const flag = new BufferGeometry().setFromPoints([
      new Vector3(x - 0.09, y, z),
      new Vector3(x + 0.03, y - 0.3, z),
      new Vector3(x + 0.12, y, z),
    ])
    flag.setAttribute('uv', new BufferAttribute(new Float32Array(6), 2))
    flag.computeVertexNormals()
    triangles[i % FLAGS.length].push(flag)
  }
  return triangles.map((group, i) => paint(FLAGS[i], ...group))
}

export const SHIP = [-3.2, -0.3, -5.4]
export const NAME = { position: [-0.6, 0.3, 1.13], size: [1.35, 0.27] }

export function createShip() {
  const bow = [HULL.length / 2 + 1.7, DECK + 1.15, 0]
  const stern = [-HULL.length / 2, DECK + 0.7, 0]
  const tops = MASTS.map(({ x, height }) => [x, height, 0])
  const yards = MASTS.flatMap(({ x, height }) =>
    [0.52, 0.72, 0.88].map((part, i) => ({ x: x + 0.12, y: height * part, half: 1.75 - i * 0.4 })),
  )
  const railing = range(27, (i) => {
    const x = -4.4 + i * 0.32
    return [-1, 1].map((side) =>
      rod(
        [x, DECK + sheer(x), side * halfWidth(x)],
        [x, DECK + 0.3 + sheer(x), side * halfWidth(x)],
        0.01,
      ),
    )
  })
  const handrail = range(26, (i) => {
    const [a, b] = [-4.4 + i * 0.32, -4.4 + (i + 1) * 0.32]
    return [-1, 1].map((side) =>
      rod(
        [a, DECK + 0.3 + sheer(a), side * halfWidth(a)],
        [b, DECK + 0.3 + sheer(b), side * halfWidth(b)],
        0.018,
      ),
    )
  })

  return join([
    paint('#1f3347', hull(HULL.height, 0, 0)),
    paint('#b08a5e', hull(0.04, DECK + 0.01, -0.07)),
    paint('#ece6d8', hull(0.09, DECK - 0.2, 0.02)),
    paint('#8f3a2c', hull(0.3, -DECK + 0.32, 0.015)),
    paint(
      '#a9835a',
      box([2.1, 0.45, 1.1], [-3, DECK + 0.4, 0]),
      box([1.2, 0.35, 0.9], [0.2, DECK + 0.15, 0]),
    ),
    paint(
      '#7a5431',
      ...MASTS.map(({ x, height }) => rod([x, 0, 0], [x, height, 0], 0.075, 10)),
      ...yards.map(({ x, y, half }) => rod([x, y, -half], [x, y, half], 0.035, 7)),
      rod([HULL.length / 2 - 0.9, DECK + 0.4, 0], bow, 0.06, 8),
      ...handrail.flat(),
    ),
    // rolled up sails
    paint(
      '#ddd4bd',
      ...yards.map(({ x, y, half }) =>
        place(
          new CylinderGeometry(0.085, 0.085, half * 1.8, 9),
          [x, y + 0.09, 0],
          [Math.PI / 2, 0, 0],
        ),
      ),
    ),
    paint(
      '#23211f',
      ...MASTS.flatMap(rigging),
      ...railing.flat(),
      rod(bow, tops[0], 0.011),
      rod(bow, mix([2, 0, 0], tops[0], 0.72), 0.011),
      rod(tops[0], tops[1], 0.011),
      rod(tops[1], stern, 0.011),
      ...yards.flatMap(({ x, y, half }) =>
        [-1, 1].map((side) => rod([x, y, side * half], [x - 0.12, y + 0.75, 0], 0.007, 4)),
      ),
    ),
    ...flags(bow, tops[0], 14),
    ...flags(tops[0], tops[1], 9),
    ...flags(tops[1], stern, 15),
  ])
}

export function createMooring() {
  const [x, y] = SHIP
  const deck = y + DECK + 0.3
  return paint(
    '#c9b48a',
    rope([BOLLARDS[0], 0.3, -2.62], [x - 3.7, deck, SHIP[2] + 1], 0.22, 0.02),
    rope([BOLLARDS[1], 0.3, -2.62], [x + 3.2, deck, SHIP[2] + 0.75], 0.2, 0.02),
    rope([BOLLARDS[2], 0.3, -2.62], [x + 4.4, deck + 0.2, SHIP[2] + 0.3], 0.3, 0.02),
  )
}

// the other side of the bay: a pier with a lighthouse, hills and more cranes
export function createFarSide() {
  const crane = (x, z, size) =>
    [
      lattice([x, -1, z], [x, 6 * size, z], 1.2 * size, 8, 0.09),
      lattice([x - 3 * size, 6 * size, z], [x + 9 * size, 7.5 * size, z], 0.8 * size, 12, 0.07),
      rod([x, 9 * size, z], [x + 8 * size, 7.4 * size, z], 0.05),
      rod([x, 6 * size, z], [x, 9 * size, z], 0.12),
      rod([x + 7 * size, 7.2 * size, z], [x + 7 * size, 2.5 * size, z], 0.04),
    ].flat()
  return join([
    paint(
      '#8a97a8',
      ...range(9, (i) =>
        ball(1, [-90 + i * 24, -4, -120 - (i % 3) * 14], [26, 13 + ((i * 7) % 5) * 3.2, 14]),
      ),
    ),
    paint('#7d8590', box([44, 1.4, 3], [-26, -0.6, -46])),
    paint('#e9e6de', place(new CylinderGeometry(0.7, 1.05, 6.4, 20), [-6.5, 3, -46])),
    paint(
      '#c04a3a',
      ...[1.4, 3.6].map((y) =>
        place(new CylinderGeometry(0.99 - y * 0.055, 1.04 - y * 0.055, 0.9, 20), [-6.5, y, -46]),
      ),
      place(new CylinderGeometry(0.1, 0.75, 0.7, 20), [-6.5, 7.6, -46]),
    ),
    paint(
      '#2e3844',
      place(new CylinderGeometry(0.5, 0.5, 1, 12), [-6.5, 6.7, -46]),
      ...crane(17, -62, 1.25),
      ...crane(27, -70, 1.4),
      ...crane(37, -66, 1.2),
    ),
    paint('#5d6775', box([44, 2.2, 8], [34, -0.4, -66])),
  ])
}
