import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  IcosahedronGeometry,
  LatheGeometry,
  Shape,
  ShapeGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { createRandom } from '../difficulty/fight.js'
import { ball, box, join, paint, place, rod } from '../volumetrics/shapes.js'

const range = (count, make) => Array.from({ length: count }, (_, i) => make(i))
const blob = (radius, position, scale, detail = 1) =>
  place(new IcosahedronGeometry(radius, detail), position, [0, position[0], 0], scale)
const round = (points, position, segments = 20) =>
  place(
    new LatheGeometry(
      points.map(([x, y]) => new Vector2(x, y)),
      segments,
    ),
    position,
  )
const tube = (points, radius, segments = 24) =>
  new TubeGeometry(
    new CatmullRomCurve3(points.map((point) => new Vector3(...point))),
    segments,
    radius,
    7,
  )

const WOOD = '#7d5b3c'
const DARK_WOOD = '#5a4029'
const LIME = '#f1ece0'
const BLUE = '#3f6f9e'
const RED = '#b23a2e'

const SLATS = 15
const TOP = 2.55
const HALF = { x: 1.75, z: 2.3 }

function createPergola() {
  const posts = [-1.5, 1.5].flatMap((x) => [-2, 2].map((z) => [x, z]))
  return paint(
    WOOD,
    ...posts.map(([x, z]) => box([0.13, 2.4, 0.13], [x, 1.2, z])),
    ...posts.map(([x, z]) => rod([x, 1.8, z], [x, 2.4, z * 0.7], 0.035)),
    ...[-1.5, 1.5].map((x) => box([0.11, 0.18, 4.7], [x, 2.45, 0])),
    // thin slats show stair-stepping and flicker the most
    ...range(SLATS, (i) =>
      box([3.7, 0.09, 0.045], [0, TOP + 0.02, -2.2 + (i * 4.4) / (SLATS - 1)]),
    ),
  )
}

const LOBES = [1, 0.5, 0.86, 0.46, 0.66, 0.28, 0.1, 0.28, 0.66, 0.46, 0.86, 0.5]

function leaf(size, position, rotation) {
  const outline = LOBES.map((reach, i) => {
    const angle = Math.PI / 2 + (i / LOBES.length) * Math.PI * 2
    return new Vector2(Math.cos(angle) * reach * size, Math.sin(angle) * reach * size)
  })
  return place(new ShapeGeometry(new Shape(outline)), position, rotation)
}

const GREENS = ['#4f7a2c', '#658f36', '#3f6627', '#86a13f']
const LEAVES = 1000

function createVine() {
  const random = createRandom(11)
  const between = (from, to) => from + random() * (to - from)
  const leaves = GREENS.map(() => [])
  const add = (position, tilt = 0.55) =>
    leaves[Math.floor(random() * GREENS.length)].push(
      leaf(between(0.1, 0.17), position, [
        -Math.PI / 2 + between(-tilt, tilt),
        between(-tilt, tilt),
        between(0, 6.3),
      ]),
    )
  for (let i = 0; i < LEAVES; i++) {
    const x = between(-HALF.x, HALF.x)
    const z = between(-HALF.z, HALF.z)
    // a few holes in the roof let the sun through
    const thin = Math.sin(x * 2.6 + 1) * Math.sin(z * 2.1 + 0.4)
    if (thin > 0.35 && random() < 0.85) continue
    add([x, TOP + between(0.04, 0.24), z])
  }
  // shoots that hang over the edge
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1
    const z = between(-HALF.z, HALF.z)
    const length = between(0.2, 0.75)
    for (let down = 0; down < length; down += 0.11) {
      add([side * (HALF.x + between(0, 0.08)), TOP - down, z + between(-0.05, 0.05)], 1.2)
    }
  }
  const stems = [
    [-1.62, -1.86],
    [1.62, 1.9],
    [1.6, -1.9],
  ].map(([x, z]) =>
    tube(
      [
        [x, 0, z + 0.12],
        [x + 0.1, 0.6, z],
        [x - 0.07, 1.2, z + 0.08],
        [x + 0.05, 1.9, z - 0.05],
        [x * 0.9, 2.62, z * 0.9],
        [x * 0.3, 2.66, z * 0.5],
        [-x * 0.6, 2.64, z * 0.1],
      ],
      0.035,
      40,
    ),
  )
  const grapes = range(17, () => {
    const [x, z] = [between(-1.5, 1.5), between(-2, 2)]
    const size = between(0.8, 1.2)
    return range(16, (i) => {
      const row = Math.floor(i / 4)
      const wide = 0.05 * (1 - row * 0.2) * size
      const angle = i * 1.57 + row * 0.8
      return blob(0.03 * size, [
        x + Math.cos(angle) * wide,
        TOP - 0.1 - row * 0.05 * size,
        z + Math.sin(angle) * wide,
      ])
    })
  }).flat()
  return [
    ...leaves.map((group, i) => paint(GREENS[i], ...group)),
    paint(DARK_WOOD, ...stems),
    paint('#4b2c5e', ...grapes),
  ]
}

const TABLE = 0.76

function createTable() {
  const squares = [[], []]
  const [columns, rows] = [15, 9]
  const cell = 0.11
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      const position = [(i - (columns - 1) / 2) * cell, TABLE + 0.031, (j - (rows - 1) / 2) * cell]
      squares[(i + j) % 2].push(box([cell, 0.008, cell], position))
    }
    // the part that hangs over the edge
    for (const side of [-1, 1]) {
      squares[(i + (side > 0 ? 1 : 0)) % 2].push(
        box([cell, 0.13, 0.008], [(i - (columns - 1) / 2) * cell, TABLE - 0.03, side * 0.5]),
      )
    }
  }
  const bench = (z) => [
    box([1.7, 0.05, 0.3], [0, 0.45, z]),
    ...[-0.65, 0.65].map((x) => box([0.07, 0.43, 0.26], [x, 0.215, z])),
  ]
  const glass = (x, z) =>
    round(
      [
        [0, 0],
        [0.028, 0],
        [0.034, 0.1],
        [0.03, 0.1],
      ],
      [x, TABLE + 0.036, z],
      14,
    )
  return [
    paint(
      WOOD,
      box([1.7, 0.05, 1], [0, TABLE, 0]),
      ...[-0.7, 0.7].flatMap((x) =>
        [-0.38, 0.38].map((z) => box([0.08, 0.74, 0.08], [x, 0.37, z])),
      ),
      ...bench(-0.85),
      ...bench(0.85),
    ),
    paint(RED, ...squares[0]),
    paint('#f5f1e8', ...squares[1]),
    paint(
      '#b9653c',
      round(
        [
          [0, 0],
          [0.075, 0],
          [0.115, 0.08],
          [0.1, 0.17],
          [0.05, 0.23],
          [0.065, 0.28],
        ],
        [-0.32, TABLE + 0.036, -0.1],
      ),
      place(new TorusGeometry(0.06, 0.012, 8, 16), [-0.42, TABLE + 0.2, -0.1]),
    ),
    // half a watermelon and two slices
    paint(
      '#2f5a2b',
      place(
        new IcosahedronGeometry(0.17, 3),
        [0.38, TABLE + 0.12, 0.05],
        [0.5, 0, 0.2],
        [1.1, 0.62, 1.1],
      ),
    ),
    paint(
      '#d9473f',
      place(
        new CylinderGeometry(0.168, 0.168, 0.012, 28),
        [0.36, TABLE + 0.2, 0.09],
        [0.5, 0, 0.2],
      ),
      ...[-0.02, 0.12].map((x) =>
        place(
          new CylinderGeometry(0.11, 0.11, 0.022, 20, 1, false, 0, Math.PI),
          [x, TABLE + 0.05, 0.3],
          [0, x * 6, 0],
        ),
      ),
    ),
    paint('#b98a55', ball(0.12, [-0.02, TABLE + 0.08, -0.22], [1.5, 0.62, 0.9], [0, 0.4, 0])),
    paint('#dfeaf0', glass(-0.55, 0.2), glass(0.08, 0.06), glass(0.6, -0.25)),
  ]
}

function createCat() {
  const [x, y, z] = [0.42, 0.475, 0.85]
  const ear = (side) =>
    place(new CylinderGeometry(0, 0.028, 0.05, 4), [x + 0.17 + side * 0.03, y + 0.17, z + 0.03])
  return [
    paint(
      '#d98a3d',
      ball(0.12, [x, y + 0.075, z], [1.55, 0.72, 0.85]),
      ball(0.068, [x + 0.17, y + 0.105, z + 0.03]),
      ear(-1),
      ear(1),
      tube(
        [
          [x - 0.16, y + 0.05, z],
          [x - 0.23, y - 0.03, z + 0.1],
          [x - 0.22, y - 0.18, z + 0.16],
          [x - 0.19, y - 0.25, z + 0.17],
        ],
        0.02,
      ),
    ),
  ]
}

const HOUSE = { x: -2.6, z: -6.4, width: 8.4, depth: 4.4, height: 2.75 }

function createHouse() {
  const { x, z, width, depth, height } = HOUSE
  const front = z + depth / 2
  const rise = 1.7
  const slope = Math.hypot(depth / 2 + 0.45, rise)
  const angle = Math.atan2(rise, depth / 2 + 0.45)
  const gable = [
    [-depth / 2, 0],
    [-depth / 2, 0.22],
    [0, rise - 0.05],
    [depth / 2, 0.22],
    [depth / 2, 0],
  ].map((point) => new Vector2(...point))
  const window = (at) => ({
    frame: [
      box([0.95, 0.07, 0.07], [at, 1.95, front + 0.02]),
      box([0.95, 0.07, 0.12], [at, 0.93, front + 0.04]),
      ...[-0.44, 0, 0.44].map((side) => box([0.06, 1, 0.06], [at + side, 1.44, front + 0.02])),
      box([0.9, 0.04, 0.05], [at, 1.5, front + 0.02]),
      // open shutters made of thin boards
      ...[-1, 1].flatMap((side) => [
        ...range(11, (i) =>
          box([0.4, 0.035, 0.03], [at + side * 0.72, 1 + i * 0.09, front + 0.05], [0.5, 0, 0]),
        ),
        ...[-0.21, 0.21].map((edge) =>
          box([0.045, 1.08, 0.05], [at + side * 0.72 + edge, 1.45, front + 0.04]),
        ),
      ]),
    ],
    glass: box([0.86, 0.98, 0.02], [at, 1.44, front + 0.005]),
    pot: box([0.85, 0.16, 0.18], [at, 0.86, front + 0.16]),
    flowers: range(15, (i) =>
      blob(0.055, [
        at - 0.38 + i * 0.054,
        1 + 0.05 * Math.sin(i * 2.4),
        front + 0.16 + 0.05 * Math.sin(i * 5),
      ]),
    ),
  })
  const windows = [window(x - 2.5), window(x + 2.7)]
  const door = x + 0.3
  const roofSide = (side) =>
    [
      box([width + 0.8, 0.08, slope], [0, 0, 0]),
      ...range(46, (i) =>
        rod(
          [-width / 2 - 0.36 + i * 0.204, 0.05, -slope / 2],
          [-width / 2 - 0.36 + i * 0.204, 0.05, slope / 2],
          0.07,
          7,
        ),
      ),
    ].map((piece) =>
      place(piece, [x, height + rise / 2, z + side * (depth / 4 + 0.22)], [side * angle, 0, 0]),
    )
  return [
    paint(
      LIME,
      box([width, height + 0.2, depth], [x, height / 2 + 0.1, z]),
      ...[-1, 1].map((side) =>
        place(
          new ShapeGeometry(new Shape(gable)),
          [x + side * (width / 2 - 0.01), height, z],
          [0, Math.PI / 2, 0],
        ),
      ),
      box([0.6, 1.3, 0.6], [x + 2.2, height + 1.7, z - 0.4]),
    ),
    paint('#8c8577', box([width + 0.1, 0.45, depth + 0.1], [x, 0.225, z])),
    paint(
      '#b0583a',
      ...roofSide(1),
      ...roofSide(-1),
      box([0.75, 0.1, 0.75], [x + 2.2, height + 2.36, z - 0.4]),
    ),
    paint(
      BLUE,
      ...windows.flatMap(({ frame }) => frame),
      box([1.02, 2.05, 0.08], [door, 1.05, front + 0.03]),
    ),
    paint('#2c3a48', ...windows.map(({ glass }) => glass)),
    paint('#355a7e', ...[0.55, 1.45].map((y) => box([0.7, 0.72, 0.04], [door, y, front + 0.07]))),
    paint('#a8a090', box([1.5, 0.16, 0.7], [door, 0.08, front + 0.35])),
    paint('#a65e3c', ...windows.map(({ pot }) => pot)),
    paint('#cf3d4a', ...windows.flatMap(({ flowers }) => flowers)),
    // strings of dried peppers next to the door
    paint(
      '#a3201c',
      ...[-0.75, 0.78].flatMap((side) =>
        range(22, (i) =>
          blob(
            0.045,
            [door + side + 0.035 * Math.sin(i * 2.6), 2.2 - i * 0.045, front + 0.07],
            [0.55, 1.2, 0.55],
          ),
        ),
      ),
    ),
  ]
}

const WELL = [4.6, 0, -1.9]

function createWell() {
  const [x, , z] = WELL
  const stones = range(4, (row) =>
    range(13, (i) => {
      const angle = ((i + (row % 2) / 2) / 13) * Math.PI * 2
      return place(
        new BoxGeometry(0.31, 0.19, 0.2),
        [x + Math.cos(angle) * 0.66, 0.1 + row * 0.2, z + Math.sin(angle) * 0.66],
        [0, -angle + Math.PI / 2, 0],
      )
    }),
  ).flat()
  return [
    paint('#9a9386', ...stones),
    paint(
      WOOD,
      ...[-0.72, 0.72].map((side) => box([0.1, 2, 0.1], [x + side, 1, z])),
      rod([x - 0.85, 1.45, z], [x + 0.85, 1.45, z], 0.07, 10),
      rod([x + 0.85, 1.45, z], [x + 0.85, 1.2, z], 0.02),
    ),
    paint(
      DARK_WOOD,
      ...[-1, 1].flatMap((side) =>
        range(5, (i) =>
          box(
            [1.8, 0.03, 0.17],
            [x, 2.28 - i * 0.085, z + side * (0.07 + i * 0.14)],
            [side * 0.55, 0, 0],
          ),
        ),
      ),
    ),
    paint('#b9a27a', rod([x, 1.45, z], [x, 0.98, z], 0.012)),
    paint(
      '#59626b',
      place(new CylinderGeometry(0.13, 0.1, 0.22, 16, 1, true), [x, 0.85, z]),
      place(new TorusGeometry(0.12, 0.008, 6, 20, Math.PI), [x, 0.96, z]),
    ),
  ]
}

function createFence() {
  const z = -4.4
  const start = 1.85
  return paint(
    '#e9e3d4',
    ...range(33, (i) =>
      box([0.08, 1.05 + 0.06 * Math.sin(i * 1.7), 0.03], [start + i * 0.25, 0.53, z]),
    ),
    ...[0.3, 0.8].map((y) => box([8.2, 0.07, 0.04], [start + 4, y, z - 0.04])),
  )
}

const LINE = { x: -5.4, from: -1.2, to: 3.6 }

function createLaundry() {
  const { x, from, to } = LINE
  const sheet = (z, width, height) =>
    place(new BoxGeometry(0.015, height, width, 1, 1, 1), [x, 1.88 - height / 2, z], [0, 0, 0.05])
  return [
    paint(
      WOOD,
      ...[from, to].flatMap((z) => [
        box([0.09, 2.1, 0.09], [x, 1.05, z]),
        box([0.7, 0.06, 0.06], [x, 2, z]),
      ]),
    ),
    paint(
      '#4a4a4a',
      rod([x, 1.98, from], [x, 1.88, (from + to) / 2], 0.008),
      rod([x, 1.88, (from + to) / 2], [x, 1.98, to], 0.008),
    ),
    paint('#f7f4ec', sheet(-0.35, 1.1, 1.2), sheet(2.1, 0.55, 0.7)),
    paint('#5f8db5', sheet(0.85, 0.8, 0.95)),
    paint(RED, sheet(2.85, 0.5, 0.6)),
  ]
}

function createPots() {
  const pots = [
    [2.35, -3.75, 1],
    [-2.45, -3.75, 1.1],
    [-1.85, 2.85, 0.9],
  ]
  return [
    paint(
      '#a65e3c',
      ...pots.map(([x, z, size]) =>
        place(
          new CylinderGeometry(0.24, 0.17, 0.4, 18),
          [x, 0.26 * size, z],
          [0, 0, 0],
          [size, size, size],
        ),
      ),
    ),
    paint(
      '#4d7a38',
      ...pots.flatMap(([x, z, size]) =>
        range(12, (i) =>
          blob(0.12 * size, [
            x + 0.17 * size * Math.cos(i * 2.4),
            (0.52 + (i % 4) * 0.08) * size,
            z + 0.17 * size * Math.sin(i * 2.4),
          ]),
        ),
      ),
    ),
    paint(
      '#e5627a',
      ...pots.flatMap(([x, z, size]) =>
        range(9, (i) =>
          blob(0.045 * size, [
            x + 0.24 * size * Math.cos(i * 0.7),
            (0.62 + (i % 3) * 0.09) * size,
            z + 0.24 * size * Math.sin(i * 0.7),
          ]),
        ),
      ),
    ),
  ]
}

// irregular stones with gaps between them
function createPaving() {
  const random = createRandom(5)
  const colors = ['#bdb5a4', '#aca493', '#c9c2b2']
  const groups = colors.map(() => [])
  for (let i = 0; i < 14; i++) {
    for (let j = 0; j < 13; j++) {
      const offset = (j % 2) * 0.32
      groups[Math.floor(random() * 3)].push(
        box(
          [0.58 + random() * 0.06, 0.06, 0.56 + random() * 0.06],
          [-4.4 + i * 0.66 + offset, 0.025 + random() * 0.012, -3.7 + j * 0.64],
          [0, (random() - 0.5) * 0.09, 0],
        ),
      )
    }
  }
  // sand between the stones
  const sand = paint('#a39a83', box([9.7, 0.06, 8.5], [0.05, 0.012, 0.15]))
  return [sand, ...groups.map((group, i) => paint(colors[i], ...group))]
}

export const createYard = () =>
  join([
    createPergola(),
    ...createVine(),
    ...createTable(),
    ...createCat(),
    ...createHouse(),
    ...createWell(),
    createFence(),
    ...createLaundry(),
    ...createPots(),
    ...createPaving(),
  ])

const TREES = [
  [7.6, -7.5, 1.1],
  [10.5, 1.5, 1.2],
  [-10.5, -3, 1.3],
  [-9.5, 6.5, 1],
  [14, -14, 1.3],
  [-13, -17, 1.4],
  [21, -30, 1.4],
  [-22, -34, 1.5],
  [12, -57, 1.6],
  [-6, -58, 1.5],
]

// everything the longer shadow distances are for: rows of vines up to 55 m away
export function createFields() {
  const random = createRandom(3)
  const rows = range(17, (row) => -22 + row * 2.7)
  const bushes = [[], []]
  const posts = []
  for (const x of rows) {
    for (let z = -12.5; z > -55; z -= 1.15) {
      const size = 0.42 + random() * 0.14
      bushes[random() < 0.7 ? 0 : 1].push(
        blob(size, [x + (random() - 0.5) * 0.2, 0.85, z], [0.75, 1.25, 1.35]),
      )
    }
    for (let z = -12; z > -56; z -= 5.5) posts.push(box([0.07, 1.7, 0.07], [x, 0.85, z]))
  }
  const crowns = TREES.flatMap(([x, z, size]) =>
    range(22, (i) => {
      const level = (i + 0.5) / 22
      const reach = Math.sin(Math.acos(1 - 2 * level)) * 1.15 * size
      return blob(
        (0.5 + random() * 0.22) * size,
        [x + Math.cos(i * 2.4) * reach, (2.3 + level * 1.9) * size, z + Math.sin(i * 2.4) * reach],
        [1, 0.85, 1],
        2,
      )
    }),
  )
  return join([
    paint('#5f8238', ...bushes[0]),
    paint('#79953f', ...bushes[1]),
    paint('#8a7a62', ...posts),
    paint(
      DARK_WOOD,
      ...TREES.map(([x, z, size]) => rod([x, 0, z], [x, 2.4 * size, z], 0.14 * size, 9)),
    ),
    ...['#567a34', '#6b9040'].map((color, i) =>
      paint(color, ...crowns.filter((_, j) => (j % 3 === 0) === (i === 1))),
    ),
  ])
}

export const createHills = () =>
  join([
    paint(
      '#7f9a72',
      ...range(9, (i) =>
        ball(1, [-150 + i * 38, -8, -150 - (i % 3) * 22], [44, 24 + ((i * 7) % 5) * 5, 30]),
      ),
    ),
    paint(
      '#94a9a0',
      ...range(8, (i) => ball(1, [-210 + i * 60, -10, -235], [66, 44 + ((i * 5) % 4) * 9, 30])),
    ),
  ])
