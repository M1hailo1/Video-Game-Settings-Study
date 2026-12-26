import {
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  PlaneGeometry,
  TorusGeometry,
  Vector2,
} from 'three'
import { createRandom } from '../difficulty/fight.js'
import { ball, bone, box, join, place } from '../volumetrics/shapes.js'

const paintOf = new Color()

// one material paints everything, the color is stored in the model
export function tint(color, ...pieces) {
  paintOf.set(color)
  return pieces.flat().map((piece) => {
    const { count } = piece.attributes.position
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) paintOf.toArray(colors, i * 3)
    return piece.setAttribute('color', new Float32BufferAttribute(colors, 3))
  })
}

const rod = (radius, length, position, rotation, sides = 14) =>
  place(new CylinderGeometry(radius, radius, length, sides), position, rotation)

// every stand looks toward +z, `at` and `turn` put it around the player
export const STANDS = [
  { id: 'mice', at: [0, 0, -12], turn: 0, width: 7, colors: ['#b8322d', '#f0e2c4'] },
  { id: 'balloons', at: [-6.4, 0, 0], turn: Math.PI / 2, width: 5, colors: ['#246b7d', '#f0e2c4'] },
  { id: 'bottles', at: [6.2, 0, 0], turn: -Math.PI / 2, width: 5, colors: ['#c98a1e', '#f0e2c4'] },
  { id: 'plates', at: [0, 0, 8.6], turn: Math.PI, width: 5.4, colors: ['#5b3a7a', '#f0e2c4'] },
]
export const FRONT = 1.5
const BACK = -1.1
const STRIPE = 0.5

function awning(width, colors) {
  const pieces = []
  const count = Math.round((width + 0.6) / STRIPE)
  const wide = (width + 0.6) / count
  const [high, low] = [3.85, 3.35]
  const depth = FRONT + 0.35 - BACK
  const long = Math.hypot(depth, high - low)
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * wide
    const color = colors[i % 2]
    const middle = [x, (high + low) / 2, (BACK + FRONT + 0.35) / 2]
    pieces.push(
      ...tint(color, box([wide, 0.04, long], middle, [Math.atan2(high - low, depth), 0, 0])),
    )
    // the hanging edge ends in half circles
    const edge = [x, low - 0.1, FRONT + 0.35]
    pieces.push(...tint(color, box([wide, 0.2, 0.03], edge)))
    const half = new CylinderGeometry(wide / 2, wide / 2, 0.03, 18, 1, false, -Math.PI / 2, Math.PI)
    pieces.push(...tint(color, place(half, [x, low - 0.2, FRONT + 0.35], [Math.PI / 2, 0, 0])))
  }
  return pieces
}

const SHELVES = {
  mice: [
    [1.28, 0, 6.2],
    [2.18, -0.4, 6.2],
  ],
  balloons: [],
  bottles: [[1.28, 0, 4.4]],
  plates: [],
}

function stand({ id, width, colors }) {
  const post = (x, z, height) => box([0.14, height, 0.14], [x, height / 2, z])
  const half = width / 2
  const wall = tint(
    '#7d5a3d',
    box([width, 3.8, 0.08], [0, 1.9, BACK]),
    box([0.08, 3.5, FRONT - BACK], [-half, 1.75, (FRONT + BACK) / 2]),
    box([0.08, 3.5, FRONT - BACK], [half, 1.75, (FRONT + BACK) / 2]),
  )
  const counter = [
    ...tint(colors[0], box([width, 0.86, 0.1], [0, 0.43, FRONT])),
    ...tint('#a87a4c', box([width + 0.3, 0.07, 0.5], [0, 0.89, FRONT + 0.02])),
  ]
  const trims = Array.from({ length: Math.round(width) }, (_, i) =>
    box([0.5, 0.5, 0.03], [i - (Math.round(width) - 1) / 2, 0.44, FRONT + 0.06], [0, 0, 0.785]),
  ).flatMap((piece, i) => tint(i % 2 ? '#f0e2c4' : '#e0b04c', piece))
  const shelves = SHELVES[id].flatMap(([y, z, long]) => [
    ...tint('#96683f', box([long, 0.05, 0.34], [0, y - 0.025, z])),
    ...tint('#5d3f27', box([long, 0.12, 0.03], [0, y - 0.09, z + 0.16])),
  ])
  const rack =
    id === 'plates'
      ? tint('#5d3f27', box([4.4, 0.07, 0.07], [0, 3.12, 0]), box([4.4, 0.07, 0.07], [0, 2.5, 0]))
      : []
  return [
    ...wall,
    ...counter,
    ...trims,
    ...shelves,
    ...rack,
    ...tint('#6a4629', post(-half, FRONT, 3.4), post(half, FRONT, 3.4)),
    ...awning(width, colors),
  ]
}

export function standsGeometry() {
  return join(
    STANDS.flatMap((item) => stand(item).map((piece) => place(piece, item.at, [0, item.turn, 0]))),
  )
}

// where the bulbs hang along the edge of every awning
export const BULBS = STANDS.flatMap(({ at, turn, width }) => {
  const count = Math.round(width / 0.45)
  return Array.from({ length: count }, (_, i) => {
    const [x, z] = [(i - (count - 1) / 2) * 0.45, FRONT + 0.42]
    return [
      at[0] + Math.cos(turn) * x + Math.sin(turn) * z,
      3.4,
      at[2] - Math.sin(turn) * x + Math.cos(turn) * z,
    ]
  })
})

const POLES = [
  [-4.7, 4.6, -7.4],
  [4.7, 4.6, -7.4],
  [5.2, 4.6, 5.4],
  [-5.2, 4.6, 5.4],
]

export const STRINGS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [0, 2],
].map(([a, b]) =>
  Array.from({ length: 21 }, (_, i) => {
    const t = i / 20
    const sag = (1 - (2 * t - 1) ** 2) * 0.75
    return POLES[a].map((value, k) => value + (POLES[b][k] - value) * t - (k === 1 ? sag : 0))
  }),
)

function tent([x, z], radius, height, colors) {
  const pieces = []
  const count = 20
  for (let i = 0; i < count; i++) {
    const [start, size] = [(i / count) * Math.PI * 2, (Math.PI * 2) / count]
    pieces.push(
      ...tint(
        colors[i % 2],
        place(new ConeGeometry(radius * 1.08, height * 0.6, 2, 1, true, start, size), [
          x,
          height * 0.7,
          z,
        ]),
        place(new CylinderGeometry(radius, radius, height * 0.4, 2, 1, true, start, size), [
          x,
          height * 0.2,
          z,
        ]),
      ),
    )
  }
  pieces.push(...tint('#d9b45c', rod(0.05, height * 0.2, [x, height * 1.08, z])))
  pieces.push(
    ...tint(
      colors[0],
      box([radius * 0.22, height * 0.07, 0.02], [x + radius * 0.11, height * 1.14, z]),
    ),
  )
  return pieces
}

function barrel(x, z, y = 0) {
  const outline = [
    [0, 0],
    [0.27, 0],
    [0.34, 0.4],
    [0.27, 0.8],
    [0, 0.8],
  ].map((point) => new Vector2(...point))
  return [
    ...tint('#7a5230', place(new LatheGeometry(outline, 18), [x, y, z])),
    ...tint(
      '#33302e',
      place(new TorusGeometry(0.31, 0.016, 6, 22), [x, y + 0.2, z], [Math.PI / 2, 0, 0]),
      place(new TorusGeometry(0.31, 0.016, 6, 22), [x, y + 0.6, z], [Math.PI / 2, 0, 0]),
    ),
  ]
}

// a big plush cat, the main prize of the mouse stand
function cat(position, turn, color) {
  const pieces = [
    ...tint(
      color,
      ball(0.26, [0, 0.26, 0], [1, 1.08, 0.9]),
      ball(0.2, [0, 0.64, 0.03], [1.1, 0.95, 0.95]),
      place(new ConeGeometry(0.075, 0.15, 4), [-0.12, 0.84, 0.02], [0, 0.78, 0.2]),
      place(new ConeGeometry(0.075, 0.15, 4), [0.12, 0.84, 0.02], [0, 0.78, -0.2]),
      ...bone([-0.14, 0.4, 0.14], [-0.17, 0.14, 0.27], 0.07, 0.075),
      ...bone([0.14, 0.4, 0.14], [0.17, 0.14, 0.27], 0.07, 0.075),
      ...bone([0.18, 0.1, -0.16], [0.4, 0.34, -0.12], 0.045, 0.05),
    ),
    ...tint(
      '#f5ead6',
      ball(0.17, [0, 0.27, 0.12], [1, 1.1, 0.8]),
      ball(0.08, [0, 0.59, 0.19], [1.3, 0.8, 0.8]),
    ),
    ...tint('#1c1714', ball(0.024, [-0.08, 0.69, 0.2]), ball(0.024, [0.08, 0.69, 0.2])),
    ...tint('#d77a80', ball(0.02, [0, 0.62, 0.26])),
  ]
  return pieces.map((piece) => place(piece, position, [0, turn, 0]))
}

export function fairGeometry() {
  const random = createRandom(9)
  const cream = '#ead9b6'
  const pieces = [
    ...tent([-7, 33], 9.5, 10, ['#a5302c', cream]),
    ...tent([-20, -15], 4.2, 5.6, ['#2c6f8a', cream]),
    ...tent([-15, -27], 5, 6.6, ['#c78a22', cream]),
    ...tent([21, -13], 4, 5.4, ['#7a3f82', cream]),
    ...tent([19, 14], 4.6, 6, ['#a5302c', cream]),
    ...tent([-20, 13], 4.4, 5.8, ['#39794c', cream]),
    ...tent([12, 28], 4.8, 6.2, ['#2c6f8a', cream]),
    ...barrel(-4.35, -7.6),
    ...barrel(-4.9, -6.9),
    ...barrel(4.35, 6.4),
    ...barrel(-4.5, 6.6),
    ...barrel(4.6, -6.6),
    ...barrel(4.65, -7.3, 0),
    ...cat([-2.85, 0.92, -10.5], 0.25, '#e08a3c'),
    ...cat([2.85, 0.92, -10.5], -0.25, '#6f7a8c'),
  ]
  for (const [x, y, z] of POLES) pieces.push(...tint('#4a3626', rod(0.06, y, [x, y / 2, z])))
  for (const [x, z, turn] of [
    [-3.9, -5.6, 0.4],
    [3.8, 4.9, -0.5],
    [-3.7, 4.7, 0.9],
  ]) {
    pieces.push(...tint('#b8934a', box([0.95, 0.48, 0.5], [x, 0.24, z], [0, turn, 0])))
    pieces.push(...tint('#7a5c2c', box([0.03, 0.5, 0.52], [x - 0.2, 0.24, z], [0, turn, 0])))
  }
  // a low fence closes the fair
  for (let i = 0; i < 90; i++) {
    const angle = (i / 90) * Math.PI * 2
    const [x, z] = [Math.cos(angle) * 40, Math.sin(angle) * 40]
    const height = 1.6 + random() * 0.3
    pieces.push(
      ...tint('#3a2b20', box([2.7, height, 0.1], [x, height / 2, z], [0, Math.PI / 2 - angle, 0])),
    )
  }
  return join(pieces)
}

export const WHEEL = { at: [13, 10.6, -31], radius: 9, seats: 12 }

export function wheelGeometry() {
  const { radius, seats } = WHEEL
  const parts = []
  for (const z of [-0.6, 0.6]) {
    parts.push(
      place(new TorusGeometry(radius, 0.09, 8, 72), [0, 0, z]),
      place(new TorusGeometry(radius * 0.62, 0.05, 8, 60), [0, 0, z]),
    )
    for (let i = 0; i < seats; i++) {
      const angle = (i / seats) * Math.PI * 2
      const spot = [(Math.cos(angle) * radius) / 2, (Math.sin(angle) * radius) / 2, z]
      parts.push(rod(0.045, radius, spot, [0, 0, angle - Math.PI / 2], 6))
    }
  }
  for (let i = 0; i < seats; i++) {
    const angle = (i / seats) * Math.PI * 2
    const spot = [Math.cos(angle) * radius, Math.sin(angle) * radius, 0]
    parts.push(rod(0.05, 1.3, spot, [Math.PI / 2, 0, 0], 6))
  }
  parts.push(rod(0.5, 1.7, [0, 0, 0], [Math.PI / 2, 0, 0], 20))
  const legs = [-1.2, 1.2].flatMap((z) =>
    [-4.5, 4.5].flatMap((x) => bone([x, -WHEEL.at[1], z * 1.6], [0, 0, z], 0.17, 0.13)),
  )
  const seat = [
    ...tint('#d0503f', box([1.3, 0.55, 0.95], [0, -1.1, 0])),
    ...tint(
      '#f0e2c4',
      box([1.5, 0.08, 1.1], [0, -0.05, 0]),
      box([1.32, 0.12, 0.97], [0, -0.85, 0]),
    ),
    ...tint('#8a8078', rod(0.03, 1, [-0.6, -0.5, 0]), rod(0.03, 1, [0.6, -0.5, 0])),
  ]
  return { spokes: join(parts), legs: join(legs), seat: join(seat) }
}

// the tin mouse stands on y = -radius and looks to the side
function mouse() {
  return join([
    ...tint(
      '#aab3bd',
      ball(0.1, [0, -0.045, 0], [1.25, 0.85, 0.75]),
      ball(0.066, [-0.115, 0.01, 0], [1.2, 0.95, 0.9]),
    ),
    ...tint(
      '#d98f94',
      place(new CylinderGeometry(0.05, 0.05, 0.014, 20), [-0.085, 0.085, 0.045], [1.4, 0, 0.2]),
      place(new CylinderGeometry(0.05, 0.05, 0.014, 20), [-0.075, 0.09, -0.045], [1.75, 0, 0.2]),
      ball(0.017, [-0.195, 0.008, 0]),
      place(new TorusGeometry(0.075, 0.009, 6, 20, 3.4), [0.17, -0.03, 0], [0, 0, 3.6]),
    ),
    ...tint('#191512', ball(0.013, [-0.15, 0.035, 0.05]), ball(0.013, [-0.15, 0.035, -0.05])),
    // the red and white spot to aim at
    ...tint(
      '#c8322c',
      place(new CylinderGeometry(0.06, 0.06, 0.02, 24), [0.02, -0.045, 0.07], [1.571, 0, 0]),
    ),
    ...tint(
      '#f5ead6',
      place(new CylinderGeometry(0.038, 0.038, 0.026, 24), [0.02, -0.045, 0.07], [1.571, 0, 0]),
    ),
    ...tint(
      '#c8322c',
      place(new CylinderGeometry(0.018, 0.018, 0.032, 18), [0.02, -0.045, 0.07], [1.571, 0, 0]),
    ),
    ...tint('#5b626b', box([0.22, 0.022, 0.12], [0, -0.129, 0])),
  ])
}

const lathe = (points) =>
  new LatheGeometry(
    points.map((point) => new Vector2(...point)),
    26,
  )

export function targetGeometry() {
  return {
    mouse: mouse(),
    balloon: join([
      ...tint(
        '#ffffff',
        ball(0.19, [0, 0.01, 0], [0.92, 1.1, 0.92]),
        place(new ConeGeometry(0.03, 0.05, 10), [0, -0.21, 0]),
      ),
      ...tint('#d8d0c0', rod(0.003, 0.22, [0, -0.33, 0], [0, 0, 0], 4)),
    ]),
    bottle: join([
      ...tint(
        '#ffffff',
        lathe([
          [0, -0.17],
          [0.062, -0.17],
          [0.066, -0.15],
          [0.066, 0.02],
          [0.026, 0.09],
          [0.024, 0.15],
          [0.03, 0.155],
          [0.03, 0.17],
          [0, 0.17],
        ]),
      ),
      ...tint('#f3e3b8', rod(0.0675, 0.09, [0, -0.07, 0], [0, 0, 0], 26)),
    ]),
    plate: join([
      ...tint(
        '#f2ece0',
        place(
          lathe([
            [0, 0],
            [0.16, 0],
            [0.255, 0.035],
            [0.258, 0.045],
            [0.16, 0.016],
            [0, 0.016],
          ]),
          [0, 0, 0],
          [Math.PI / 2, 0, 0],
        ),
      ),
      ...tint(
        '#2f6db0',
        place(new TorusGeometry(0.215, 0.009, 6, 44), [0, 0, 0.032]),
        place(new TorusGeometry(0.1, 0.012, 6, 32), [0, 0, 0.014]),
      ),
    ]),
  }
}

export const shardGeometry = () => join([box([1, 0.7, 0.16]), box([0.6, 0.5, 0.2], [0.3, 0.3, 0])])

// an old air rifle, pointing to -z
export function rifleGeometry() {
  return join([
    ...tint(
      '#7b4a26',
      box([0.044, 0.05, 0.34], [0, -0.022, -0.16]),
      box([0.04, 0.07, 0.17], [0, -0.05, 0.09], [-0.42, 0, 0]),
      box([0.044, 0.115, 0.24], [0, -0.1, 0.26], [-0.14, 0, 0]),
    ),
    ...tint('#2d2a29', box([0.046, 0.125, 0.02], [0, -0.117, 0.385], [-0.14, 0, 0])),
    ...tint(
      '#3b4048',
      rod(0.0125, 0.62, [0, 0.016, -0.36], [Math.PI / 2, 0, 0]),
      rod(0.0165, 0.05, [0, 0.016, -0.655], [Math.PI / 2, 0, 0]),
      box([0.036, 0.04, 0.2], [0, 0.012, 0.0]),
      rod(0.0165, 0.24, [0, 0.074, -0.03], [Math.PI / 2, 0, 0], 20),
      place(new CylinderGeometry(0.0165, 0.025, 0.05, 20), [0, 0.074, -0.17], [Math.PI / 2, 0, 0]),
      place(new CylinderGeometry(0.023, 0.0165, 0.04, 20), [0, 0.074, 0.1], [Math.PI / 2, 0, 0]),
      box([0.012, 0.035, 0.02], [0, 0.045, -0.09]),
      box([0.012, 0.035, 0.02], [0, 0.045, 0.04]),
      place(new TorusGeometry(0.026, 0.004, 6, 20, 3.3), [0, -0.05, 0.02], [0, Math.PI / 2, 3.1]),
    ),
    ...tint(
      '#c79a45',
      box([0.047, 0.035, 0.07], [0, -0.006, 0.02]),
      rod(0.0172, 0.012, [0, 0.074, -0.125], [Math.PI / 2, 0, 0], 20),
      rod(0.0172, 0.012, [0, 0.074, 0.065], [Math.PI / 2, 0, 0], 20),
      rod(0.0235, 0.014, [0, -0.012, -0.32], [Math.PI / 2, 0, 0], 20),
    ),
  ])
}

export function stringGeometry() {
  const points = STRINGS.flatMap((line) =>
    line.slice(1).flatMap((point, i) => [...line[i], ...point]),
  )
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(points, 3))
}

export const backdropGeometry = () => place(new PlaneGeometry(6.9, 3.4), [0, 2, -13.04])
