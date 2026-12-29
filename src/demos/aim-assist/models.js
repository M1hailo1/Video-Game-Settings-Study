import {
  BufferAttribute,
  CanvasTexture,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
} from 'three'
import { createRandom } from '../difficulty/fight.js'
import { ball, box, join, paint, place, rod } from '../volumetrics/shapes.js'
import { TARGETS } from './assist.js'

const range = (count, make) => Array.from({ length: count }, (_, i) => make(i))

const WOOD = '#8a6340'
const DARK_WOOD = '#54382a'
const RED = '#b5322c'
const CREAM = '#f1e6cc'
const GOLD = '#d9a441'

export const SIDE = 11.2
export const BACK = -42

// placed so that none of them crosses the sign when seen from the stall
const STRINGS = [-9, -17, -37]
const STRING_TOP = 5.4
const sag = (x) => STRING_TOP - 1.3 * (1 - (x / SIDE) ** 2)

// flat pieces cut out of tin, facing the player
const disc = (x, y, width, height, z = 0, depth = 0.03, turn = 0) =>
  place(
    new CylinderGeometry(1, 1, depth, 28).rotateX(Math.PI / 2),
    [x, y, z],
    [0, 0, turn],
    [width, height, 1],
  )
const plate = (points, z = 0, depth = 0.03) =>
  new ExtrudeGeometry(new Shape(points.map((point) => new Vector2(...point))), {
    depth,
    bevelEnabled: false,
  }).translate(0, 0, z - depth / 2)

const rings = (y) => [
  paint('#f7f1e1', disc(0, y, 0.17, 0.17, 0.05)),
  paint('#c8372f', disc(0, y, 0.12, 0.12, 0.07)),
  paint('#f7f1e1', disc(0, y, 0.07, 0.07, 0.09)),
  paint('#c8372f', disc(0, y, 0.03, 0.03, 0.11)),
]
const eyes = (y, gap, size = 0.022) =>
  paint('#1c1a1a', ...[-gap, gap].map((x) => disc(x, y, size, size * 1.2, 0.09)))

// every figure fills the hitbox from assist.js: 0.56 m wide, from 0.5 to 1.85 m
const FIGURES = [
  // duck
  () => [
    paint(
      '#f2c230',
      disc(0, 0.98, 0.28, 0.46),
      box([0.2, 0.4, 0.03], [0, 1.4, 0]),
      disc(0, 1.66, 0.19, 0.19),
    ),
    paint(
      '#d99b1c',
      ...[-1, 1].map((side) => disc(side * 0.21, 1, 0.06, 0.26, 0.03, 0.03, side * 0.12)),
    ),
    paint(
      '#e8702a',
      disc(0, 1.6, 0.1, 0.045, 0.05),
      ...[-1, 1].map((side) => disc(side * 0.12, 0.54, 0.1, 0.045, 0.04)),
    ),
    paint('#2f7d5b', box([0.22, 0.06, 0.03], [0, 1.43, 0.03])),
    eyes(1.71, 0.07),
    ...rings(1.12),
  ],
  // hare
  () => [
    paint(
      '#e9e4dc',
      disc(0, 0.9, 0.27, 0.4),
      disc(0, 1.37, 0.19, 0.2),
      ...[-1, 1].map((side) => disc(side * 0.09, 1.66, 0.06, 0.2, 0, 0.03, -side * 0.12)),
      ...[-1, 1].map((side) => disc(side * 0.15, 0.55, 0.12, 0.06, 0.03)),
    ),
    paint(
      '#e59aa0',
      ...[-1, 1].map((side) => disc(side * 0.09, 1.66, 0.03, 0.14, 0.03, 0.03, -side * 0.12)),
      disc(0, 1.34, 0.03, 0.022, 0.04),
    ),
    paint(
      '#3c6fb0',
      plate(
        [
          [-0.12, 1.24],
          [-0.12, 1.12],
          [0, 1.17],
          [0.12, 1.12],
          [0.12, 1.24],
          [0, 1.19],
        ],
        0.04,
      ),
    ),
    eyes(1.41, 0.075),
    ...rings(0.94),
  ],
  // bear
  () => [
    paint(
      '#8a5a35',
      disc(0, 0.98, 0.28, 0.46),
      disc(0, 1.56, 0.22, 0.21),
      ...[-1, 1].map((side) => disc(side * 0.17, 1.74, 0.09, 0.09)),
      ...[-1, 1].map((side) => disc(side * 0.15, 0.57, 0.13, 0.08, 0.02)),
    ),
    paint(
      '#c99b69',
      disc(0, 1.49, 0.11, 0.085, 0.04),
      ...[-1, 1].map((side) => disc(side * 0.17, 1.74, 0.045, 0.045, 0.03)),
    ),
    paint('#1c1a1a', disc(0, 1.53, 0.04, 0.026, 0.07)),
    eyes(1.61, 0.085),
    ...rings(1.08),
  ],
  // tin soldier
  () => [
    paint('#c23a31', box([0.44, 0.52, 0.03], [0, 1.13, 0]), box([0.54, 0.1, 0.03], [0, 1.34, 0])),
    paint('#2b3d66', box([0.38, 0.38, 0.03], [0, 0.7, 0])),
    paint('#1b1b20', box([0.34, 0.3, 0.03], [0, 1.7, 0]), box([0.42, 0.05, 0.05], [0, 1.57, 0.01])),
    paint('#e8b78f', disc(0, 1.49, 0.14, 0.14, 0.01)),
    paint(
      GOLD,
      ...[-1, 1].map((side) => box([0.1, 0.05, 0.05], [side * 0.23, 1.37, 0.02])),
      box([0.4, 0.05, 0.04], [0, 0.9, 0.01]),
      disc(0, 1.71, 0.05, 0.06, 0.03),
    ),
    paint('#1c1a1a', box([0.12, 0.025, 0.03], [0, 1.43, 0.03])),
    eyes(1.51, 0.05, 0.017),
    ...rings(1.13),
  ],
]

export const createFigures = () =>
  FIGURES.map((figure) =>
    join([...figure(), paint('#6b6f75', box([0.05, 0.5, 0.03], [0, 0.4, -0.03]))]),
  )

// painted boards that hide the rails, one style for each row
const FRONTS = [
  { color: '#2f7fa8', trim: '#8fd0e0', wave: (t) => 0.36 + 0.07 * Math.abs(Math.sin(t * 2.6)) },
  { color: '#4f8a3a', trim: '#8fbf52', wave: (t) => 0.36 + 0.08 * Math.abs(((t * 2.4) % 1) - 0.5) },
  { color: '#2f6b4c', trim: '#6da36b', wave: (t) => 0.34 + 0.09 * Math.sin(t * 1.5) ** 2 },
  { color: '#8d5148', trim: '#d9a08a', wave: (t) => (t % 1.2 < 0.6 ? 0.44 : 0.34) },
]

function createRow({ z }, i) {
  const { color, trim, wave } = FRONTS[i]
  const width = SIDE - 0.2
  const steps = 220
  const board = (drop, depth) =>
    plate(
      [
        [-width, 0],
        ...range(steps + 1, (j) => {
          const along = (j / steps) * width * 2
          return [along - width, wave(along) - drop]
        }),
        [width, 0],
      ],
      z + depth,
    )
  return [
    paint(trim, board(0, 0.2)),
    paint(color, board(0.07, 0.24)),
    paint('#4b4f55', box([width * 2, 0.05, 0.08], [0, 0.17, z - 0.03])),
  ]
}

function createHall() {
  const stripes = [[], []]
  range(40, (i) =>
    [-1, 1].forEach((side) =>
      stripes[i % 2].push(box([0.2, 2.5, 1], [side * (SIDE + 0.1), 1.25, -2.5 - i])),
    ),
  )
  // the sunburst on the back wall
  const [centre, width, height, count] = [0.6, SIDE + 0.2, 5, 26]
  const rays = [[], []]
  const edge = (angle) => {
    const reach = Math.min(
      width / Math.max(1e-6, Math.abs(Math.cos(angle))),
      (height - centre) / Math.max(1e-6, Math.sin(angle)),
    )
    return [Math.cos(angle) * reach, centre + Math.sin(angle) * reach]
  }
  range(count, (i) => {
    const [from, to] = [i, i + 1].map((step) => (step / count) * Math.PI)
    rays[i % 2].push(plate([[0, centre], edge(from), edge(to)], BACK + 0.12, 0.02))
  })
  return [
    paint(RED, ...stripes[0]),
    paint(CREAM, ...stripes[1]),
    paint('#2f8790', box([width * 2, height, 0.2], [0, height / 2, BACK]), ...rays[0]),
    paint('#5bb3ae', ...rays[1]),
    paint('#e2b04a', disc(0, centre, 2, 2, BACK + 0.16)),
    paint(
      GOLD,
      ...[-1, 1].map((side) => box([0.34, 0.1, 40], [side * (SIDE + 0.1), 2.55, -22])),
      box([width * 2 + 0.3, 0.16, 0.4], [0, height + 0.05, BACK]),
      ...[-1, 1].map((side) => box([0.3, height, 0.4], [side * width, height / 2, BACK])),
    ),
    // poles for the strings of lights
    paint(
      DARK_WOOD,
      ...STRINGS.flatMap((z) =>
        [-1, 1].map((side) => rod([side * SIDE, 0, z], [side * SIDE, STRING_TOP, z], 0.06, 8)),
      ),
    ),
    ...TARGETS.flatMap(createRow),
  ]
}

const BUNTING = [RED, CREAM, '#2f7fa8', GOLD, '#4f8a3a']

function createBunting() {
  const flags = BUNTING.map(() => [])
  const cords = []
  STRINGS.forEach((z, row) =>
    range(40, (i) => {
      const [x, next] = [i, i + 1].map((step) => -SIDE + (step / 40) * SIDE * 2)
      cords.push(rod([x, sag(x), z], [next, sag(next), z], 0.012, 4))
      // lights on one string, flags on the next
      if (row % 2) {
        flags[i % 5].push(
          plate(
            [
              [x + 0.04, sag(x)],
              [next - 0.04, sag(next)],
              [(x + next) / 2, sag(x) - 0.45],
            ],
            z,
            0.01,
          ),
        )
      }
    }),
  )
  return [paint('#2a2626', ...cords), ...flags.map((group, i) => paint(BUNTING[i], ...group))]
}

function plush([x, y, z], turn, size, kind, color, belly) {
  const at = (pieces) =>
    pieces.map((piece) => place(piece, [x, y, z], [0, turn, 0], [size, size, size]))
  const ears = {
    bear: [-1, 1].map((side) => ball(0.045, [side * 0.085, 0.42, 0])),
    hare: [-1, 1].map((side) => ball(0.034, [side * 0.05, 0.5, 0], [1, 3, 0.7])),
  }[kind]
  return [
    paint(
      color,
      ...at([
        ball(0.13, [0, 0.13, 0], [1, 1.05, 0.9]),
        ball(0.105, [0, 0.33, 0]),
        ...ears,
        ...[-1, 1].flatMap((side) => [
          ball(0.05, [side * 0.13, 0.17, 0.05], [1, 1.5, 1], [0, 0, side * 0.7]),
          ball(0.058, [side * 0.09, 0.05, 0.12], [1, 1, 1.4]),
        ]),
      ]),
    ),
    paint(
      belly,
      ...at([
        ball(0.09, [0, 0.13, 0.06], [1, 1.05, 0.75]),
        ball(0.05, [0, 0.3, 0.085], [1.1, 0.8, 0.8]),
      ]),
    ),
    paint(
      '#17151a',
      ...at([
        ball(0.016, [0, 0.315, 0.125]),
        ...[-1, 1].map((side) => ball(0.013, [side * 0.042, 0.36, 0.094])),
      ]),
    ),
  ]
}

const PLUSH = [
  ['#b98250', '#ecd3ae'],
  ['#e58fa5', '#fae3e6'],
  ['#6f9fd0', '#e3eef7'],
  ['#efe8dc', '#f3b9bd'],
  ['#8a6bb5', '#e2d6f0'],
  ['#e0b13e', '#f8ebc4'],
]

const COUNTER = { y: 0.98, z: -1.85 }

// the stall itself: it stays outside the angles that lead to the targets
function createStall() {
  const shelves = [0.95, 1.5, 2.05]
  const prizes = [-1, 1].flatMap((side) =>
    shelves.flatMap((y, row) =>
      range(4, (i) =>
        plush(
          [side * 2.02, y + 0.015, -2.32 + i * 0.36],
          -side * (0.9 + 0.15 * (i % 2)),
          0.92,
          (i + row) % 2 ? 'hare' : 'bear',
          ...PLUSH[(i * 2 + row + (side > 0 ? 1 : 0)) % PLUSH.length],
        ),
      ),
    ),
  )
  const valance = [[], []]
  range(18, (i) => {
    const x = -2.25 + i * 0.25
    valance[i % 2].push(
      box([0.25, 0.012, 2.6], [x + 0.125, 2.86, -1.2]),
      box([0.25, 0.12, 0.02], [x + 0.125, 2.8, -2.5]),
      disc(x + 0.125, 2.74, 0.125, 0.11, -2.5, 0.02),
    )
  })
  const { y, z } = COUNTER
  return [
    paint(RED, ...valance[0]),
    paint(CREAM, ...valance[1]),
    paint(
      WOOD,
      box([4.5, 0.05, 0.5], [0, y, z]),
      ...[-1, 1].flatMap((side) =>
        shelves.map((height) => box([0.38, 0.03, 1.7], [side * 2.05, height, -1.75])),
      ),
    ),
    paint(
      DARK_WOOD,
      box([4.4, 0.95, 0.4], [0, 0.48, z]),
      ...[-1, 1].flatMap((side) => [
        box([0.05, 2.9, 2.4], [side * 2.27, 1.45, -1.3]),
        box([0.09, 2.9, 0.09], [side * 2.22, 1.45, -2.55]),
      ]),
    ),
    // a tin full of corks
    paint(
      '#a9322b',
      place(new CylinderGeometry(0.06, 0.055, 0.12, 20, 1, true), [-0.72, y + 0.085, z - 0.02]),
    ),
    paint(
      '#c9a271',
      ...range(16, (i) =>
        place(
          new CylinderGeometry(0.013, 0.011, 0.03, 8),
          i < 11
            ? [
                -0.72 + 0.036 * Math.cos(i * 2.4),
                y + 0.13 + (i % 3) * 0.007,
                z - 0.02 + 0.036 * Math.sin(i * 2.4),
              ]
            : [-0.55 + (i - 11) * 0.07, y + 0.038, z + 0.06 * Math.sin(i * 4)],
          [i * 1.3, 0, i * 0.9 + 0.6],
        ),
      ),
    ),
    // cotton candy
    paint(
      '#f3a9c4',
      ...range(9, (i) =>
        ball(0.075, [
          0.98 + 0.05 * Math.cos(i * 2.4),
          y + 0.32 + i * 0.012,
          z + 0.05 * Math.sin(i * 2.4),
        ]),
      ),
    ),
    paint('#f4ecd8', rod([0.98, y, z], [0.98, y + 0.3, z], 0.009)),
    paint('#7b8790', place(new CylinderGeometry(0.05, 0.06, 0.09, 18), [0.98, y + 0.07, z])),
    ...prizes.flat(),
  ]
}

function createSurroundings() {
  const random = createRandom(8)
  const roof = [[], []]
  const [x, z] = [-17, -62]
  range(16, (i) => {
    const angle = Math.PI / 8
    roof[i % 2].push(
      place(new CylinderGeometry(0.4, 9, 5, 3, 1, true, i * angle, angle), [x, 8.5, z]),
      place(new CylinderGeometry(9, 9, 6, 3, 1, true, i * angle, angle), [x, 3, z]),
    )
  })
  return [
    paint('#a8403a', ...roof[0]),
    paint('#d9cdb2', ...roof[1]),
    paint(
      GOLD,
      rod([x, 11, z], [x, 13, z], 0.08),
      plate(
        [
          [x, 13],
          [x + 1.6, 12.6],
          [x, 12.2],
        ],
        z,
      ),
    ),
    paint(
      '#26384a',
      ...range(46, (i) =>
        ball(
          2.6 + random() * 2.4,
          [-78 + i * 3.5 + random() * 2, 1.5 + random() * 2, -88 - random() * 12],
          [1, 1.3, 1],
        ),
      ),
    ),
  ]
}

const PUMPKINS = [
  [-1.9, -9.6, 1.2],
  [-6.2, -8.3, 1],
  [6, -8.6, 1.25],
]
const BALES = [
  [-7.4, 0.3, -8.6, 0.2],
  [-8.7, 0.3, -8.9, -0.1],
  [-8, 0.88, -8.8, 0.05],
  [7.2, 0.3, -8.8, -0.25],
  [8.5, 0.3, -9.1, 0.1],
  [-3.1, 0.3, -9.8, 0.1],
]

// straw bales and pumpkins between the stall and the first row
function createStraw() {
  const pumpkin = ([x, z, size]) =>
    range(8, (i) => {
      const angle = (i / 8) * Math.PI * 2
      return ball(
        0.17 * size,
        [x + Math.cos(angle) * 0.11 * size, 0.16 * size, z + Math.sin(angle) * 0.11 * size],
        [1, 0.95, 1],
      )
    })
  return [
    paint(
      '#d3ab52',
      ...BALES.map(([x, y, z, turn]) => box([1.2, 0.58, 0.6], [x, y, z], [0, turn, 0])),
    ),
    paint(
      '#8d5a35',
      ...BALES.flatMap(([x, y, z, turn]) =>
        [-0.3, 0.3].map((side) =>
          box(
            [0.03, 0.6, 0.62],
            [x + side * Math.cos(turn), y, z - side * Math.sin(turn)],
            [0, turn, 0],
          ),
        ),
      ),
    ),
    paint('#dd7a2a', ...PUMPKINS.flatMap(pumpkin)),
    paint(
      '#5d6b33',
      ...PUMPKINS.map(([x, z, size]) =>
        rod([x, 0.28 * size, z], [x + 0.03, 0.42 * size, z], 0.025, 6),
      ),
    ),
  ]
}

export const createFair = () =>
  join([
    ...createHall(),
    ...createBunting(),
    ...createStraw(),
    ...createStall(),
    ...createSurroundings(),
  ])

export const WHEEL = { position: [15, 13.5, -70], radius: 11, cabins: 14 }

export function createWheel() {
  const { radius, cabins } = WHEEL
  const spokes = range(cabins, (i) => {
    const angle = (i / cabins) * Math.PI * 2
    return [Math.cos(angle) * radius, Math.sin(angle) * radius]
  })
  return join([
    paint(
      '#8b93a8',
      ...[-0.9, 0.9].flatMap((z) => [
        place(new TorusGeometry(radius, 0.13, 6, 64), [0, 0, z]),
        place(new TorusGeometry(radius * 0.6, 0.08, 6, 48), [0, 0, z]),
        ...spokes.map(([x, y]) => rod([0, 0, z], [x, y, z], 0.06)),
      ]),
      ...spokes.map(([x, y]) => rod([x, y, -0.9], [x, y, 0.9], 0.08)),
    ),
    paint(GOLD, disc(0, 0, 0.9, 0.9, 0, 2.2)),
  ])
}

export const createWheelLegs = () =>
  paint(
    '#6d758a',
    ...[-1.6, 1.6].flatMap((z) =>
      [-6, 6].map((x) => rod([x, -WHEEL.position[1], z], [0, 0, z], 0.24, 8)),
    ),
  )

export const createCabin = () =>
  join([
    paint('#f1e6cc', box([1.5, 0.12, 1.3], [0, -0.25, 0])),
    paint('#c8453d', box([1.4, 0.7, 1.2], [0, -1.45, 0])),
    paint('#6d758a', ...[-0.6, 0.6].map((x) => rod([x, -1.2, 0], [x, -0.3, 0], 0.05))),
  ])

// two groups of bulbs that take turns
export function createBulbs() {
  const groups = [[], []]
  const bulb = (i, radius, position) =>
    groups[i % 2].push(place(new SphereGeometry(radius, 10, 8), position))
  STRINGS.forEach((z, row) => {
    if (row % 2) return
    range(41, (i) => {
      const x = -SIDE + (i / 40) * SIDE * 2
      bulb(i, 0.075, [x, sag(x) - 0.08, z])
    })
  })
  range(44, (i) => bulb(i, 0.09, [-10.75 + i * 0.5, 5.25, BACK + 0.2]))
  range(18, (i) => bulb(i, 0.022, [-2.125 + i * 0.25, 2.885, -2.52]))
  return groups.map((group) => join(group))
}

export const createWheelBulbs = () =>
  join(
    range(56, (i) => {
      const angle = (i / 56) * Math.PI * 2
      return ball(0.17, [Math.cos(angle) * WHEEL.radius, Math.sin(angle) * WHEEL.radius, 1.05])
    }),
  )

const SKY = [
  [-0.05, '#f0a06a'],
  [0.08, '#e08a78'],
  [0.22, '#8d6a96'],
  [0.45, '#3f4c86'],
  [1, '#1b2550'],
].map(([height, color]) => [height, new Color(color)])

export function createDusk() {
  const dome = new SphereGeometry(300, 32, 48)
  const { position } = dome.attributes
  const colors = new Float32Array(position.count * 3)
  const color = new Color()
  for (let i = 0; i < position.count; i++) {
    const height = Math.max(SKY[0][0], position.getY(i) / 300)
    const next = Math.max(
      1,
      SKY.findIndex(([top]) => top >= height),
    )
    const [[from, low], [to, high]] = [SKY[next - 1], SKY[next]]
    color.lerpColors(low, high, (height - from) / (to - from)).toArray(colors, i * 3)
  }
  dome.setAttribute('color', new BufferAttribute(colors, 3))
  const random = createRandom(4)
  const stars = range(130, () => {
    const [turn, up] = [(random() - 0.5) * 2.8, 0.3 + random() * 0.7]
    return ball(0.25 + random() * 0.35, [
      Math.sin(turn) * Math.cos(up) * 280,
      Math.sin(up) * 280,
      -Math.cos(turn) * Math.cos(up) * 280,
    ])
  })
  return join([dome, paint('#dfe4ff', ...stars)])
}

export function createSign(text, { width = 128, height = 64, gold = false } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  context.fillStyle = gold ? '#8f241f' : '#f2ead8'
  context.fillRect(0, 0, width, height)
  context.strokeStyle = gold ? '#e8bb56' : '#8f241f'
  context.lineWidth = height * 0.06
  context.strokeRect(height * 0.07, height * 0.07, width - height * 0.14, height - height * 0.14)
  context.fillStyle = gold ? '#ffe2a0' : '#2b2620'
  context.font = `bold ${height * 0.6}px Georgia, serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, width / 2, height * 0.54, width - height * 0.5)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
