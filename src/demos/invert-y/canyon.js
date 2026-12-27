import {
  BufferGeometry,
  Color,
  ConeGeometry,
  DodecahedronGeometry,
  Float32BufferAttribute,
  TorusGeometry,
} from 'three'
import { createRandom } from '../difficulty/fight.js'
import { tint } from '../mouse-sensitivity/models.js'
import { bone, join, place } from '../volumetrics/shapes.js'
import { LENGTH, pathAt, RING } from './flight.js'

const STEP = 6
const ROWS = LENGTH / STEP
const ROUND = (Math.PI * 2) / LENGTH
const PAINT = new Color()

// [meters from the river, height], the first number is moved by the width of the canyon
const PROFILE = [
  [0, -1.5, 0],
  [7, -1, 0],
  [10, 1, 0],
  [15, 1.8, 0.4],
  [-3, 3, 1],
  [0, 8, 1],
  [1, 13, 1],
  [2, 18, 1],
  [8, 19.5, 1],
  [9.5, 25, 1],
  [10.5, 31, 1],
  [12, 37, 1],
  [19, 38.5, 1],
  [20, 44, 1],
  [22, 51, 1],
  [25, 57, 1],
  [42, 59, 1],
  [85, 57, 1],
  [190, 48, 1],
]
const LAYERS = [
  '#b5603a',
  '#c9743f',
  '#a14f35',
  '#d98c54',
  '#bb6240',
  '#e0a06a',
  '#984a33',
  '#c66f43',
]

const widthAt = (s) => 27 + 3.5 * Math.sin(ROUND * 4 * s) + 2 * Math.sin(ROUND * 11 * s + 2)

export function terrainGeometry() {
  const random = createRandom(41)
  const wide = PROFILE.length * 2 - 1
  // the last row is the first one again, so two copies fit together
  const rough = Array.from({ length: ROWS * wide }, () => [
    random() - 0.5,
    random() - 0.5,
    random(),
  ])
  const point = (row, column) => {
    const s = row * STEP
    const k = column - (PROFILE.length - 1)
    const side = Math.sign(k)
    const [out, height, moved] = PROFILE[Math.abs(k)]
    const [a, b] = rough[(row % ROWS) * wide + column]
    const strong = Math.min(1, Math.max(0, height) / 10)
    const wave = Math.sin(ROUND * 23 * s + k) * 1.4 * strong
    const x = out + moved * widthAt(s + side * 60) + wave + a * 3.4 * strong
    return [pathAt(s) + side * x, height + b * (0.5 + strong * 2.6), -s]
  }
  const positions = []
  const colors = []
  const triangle = (...corners) => {
    corners.forEach((corner) => positions.push(...corner))
    const height = (corners[0][1] + corners[1][1] + corners[2][1]) / 3
    const flat =
      Math.max(...corners.map(([, y]) => y)) - Math.min(...corners.map(([, y]) => y)) < 2.6
    if (height < 4) PAINT.set(height < 0.6 ? '#8d7a52' : '#7f8a4c')
    else if (flat && height > 50) PAINT.set('#b98a55')
    else PAINT.set(LAYERS[Math.floor(height / 3.7) % LAYERS.length])
    PAINT.multiplyScalar(0.92 + random() * 0.16)
    for (let i = 0; i < 3; i++) colors.push(PAINT.r, PAINT.g, PAINT.b)
  }
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < wide - 1; column++) {
      const [a, b] = [point(row, column), point(row, column + 1)]
      const [c, d] = [point(row + 1, column), point(row + 1, column + 1)]
      triangle(a, b, c)
      triangle(b, d, c)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

export function riverGeometry() {
  const positions = []
  for (let s = 0; s < LENGTH; s += STEP) {
    const [x, next] = [pathAt(s), pathAt(s + STEP)]
    const [a, b] = [
      [x - 9.4, 0.1, -s],
      [x + 9.4, 0.1, -s],
    ]
    const [c, d] = [
      [next - 9.4, 0.1, -s - STEP],
      [next + 9.4, 0.1, -s - STEP],
    ]
    positions.push(...a, ...b, ...c, ...b, ...d, ...c)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.computeVertexNormals()
  return geometry
}

// pines and boulders by the river, and stone arches high above the course
export function sceneryGeometry() {
  const random = createRandom(23)
  const pieces = []
  for (let i = 0; i < 230; i++) {
    const s = random() * LENGTH
    const side = random() < 0.5 ? -1 : 1
    const x = pathAt(s) + side * (11.5 + random() * 9)
    if (random() < 0.7) {
      const tall = 3 + random() * 4
      const green = `hsl(${95 + random() * 35}, 32%, ${20 + random() * 12}%)`
      pieces.push(
        ...tint('#5a4030', bone([x, 1, -s], [x, 1 + tall * 0.4, -s], 0.2)[0]),
        ...[0, 1, 2].flatMap((level) =>
          tint(
            green,
            place(new ConeGeometry(tall * (0.3 - level * 0.07), tall * 0.45, 7), [
              x,
              1 + tall * (0.42 + level * 0.24),
              -s,
            ]),
          ),
        ),
      )
    } else {
      const size = 0.7 + random() * 1.8
      const turn = [random() * 6, random() * 6, 0]
      pieces.push(
        ...tint(
          '#a8623f',
          place(new DodecahedronGeometry(size), [x, 1.2, -s], turn, [1, 0.8, 1.2]),
        ),
      )
    }
  }
  for (const s of [330, 820, 1230]) {
    const arch = new TorusGeometry(1, 0.13, 7, 22, Math.PI)
    const { position } = arch.attributes
    for (let i = 0; i < position.count; i++) {
      position.setX(i, position.getX(i) * (1 + random() * 0.05))
      position.setY(i, position.getY(i) * (1 + random() * 0.07))
    }
    pieces.push(...tint('#b9653f', place(arch, [pathAt(s), 27, -s], [0, 0.1, 0], [44, 23, 32])))
  }
  const joined = join(pieces)
  joined.computeVertexNormals()
  return joined
}

export function ringGeometry() {
  const parts = 16
  return join(
    Array.from({ length: parts }, (_, i) =>
      tint(
        i % 2 ? '#ffffff' : '#e0382e',
        place(
          new TorusGeometry(RING, 0.38, 12, 6, (Math.PI * 2) / parts),
          [0, 0, 0],
          [0, 0, (i / parts) * Math.PI * 2],
        ),
      ),
    ),
  )
}
