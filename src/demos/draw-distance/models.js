import {
  BufferAttribute,
  Color,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  IcosahedronGeometry,
  PlaneGeometry,
  Shape,
} from 'three'
import { createRandom } from '../difficulty/fight.js'
import { box, join, place } from '../volumetrics/shapes.js'

// every object in four versions, from the finest to the simplest
export const TREE = { pine: { width: 6.4, height: 13 }, oak: { width: 10, height: 10.5 } }

const [low, high] = [new Color(), new Color()]

// one color, or a gradient from the bottom of the piece to its top
function paint(geometry, bottom, top = bottom) {
  low.set(bottom)
  high.set(top)
  const { position } = geometry.attributes
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox
  const colors = new Float32Array(position.count * 3)
  for (let i = 0; i < position.count; i++) {
    const t = (position.getY(i) - min.y) / Math.max(1e-6, max.y - min.y)
    colors.set(
      [low.r + (high.r - low.r) * t, low.g + (high.g - low.g) * t, low.b + (high.b - low.b) * t],
      i * 3,
    )
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  return geometry
}

const trunk = (radius, height, sides, color = '#5a4433') =>
  paint(
    place(new CylinderGeometry(radius * 0.7, radius, height, sides, 1, true), [0, height / 2, 0]),
    color,
  )

// a ring of branches: every other point is shorter and higher
function branches(y, radius, height, sides, dark, light, turn = 0) {
  const cone = new ConeGeometry(radius, height, sides, 1, true)
  const { position } = cone.attributes
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) > 0) continue
    const [x, z] = [position.getX(i), position.getZ(i)]
    const spoke = Math.round((Math.atan2(z, x) / (Math.PI * 2)) * sides)
    if (sides > 7 && Math.abs(spoke) % 2) {
      position.setXYZ(i, x * 0.72, position.getY(i) + height * 0.14, z * 0.72)
    }
  }
  const loose = place(cone, [0, y + height / 2, 0], [0, turn, 0]).toNonIndexed()
  cone.dispose()
  loose.computeVertexNormals()
  return paint(loose, dark, light)
}

export function pine(tiers, sides, stem) {
  const parts = Array.from({ length: tiers }, (_, i) => {
    const t = i / tiers
    const height = (10.6 / tiers) * 1.9
    return branches(
      1.9 + t * 10.2,
      3.1 * (1 - t) ** 0.85 + 0.35,
      height,
      sides,
      '#1d3a28',
      '#4c7448',
      i,
    )
  })
  return join([...parts, ...(stem ? [trunk(0.32, 3.4, stem)] : [])])
}

function leaves([x, y, z], radius, detail, seed) {
  const ball = new IcosahedronGeometry(1, detail)
  const { position, normal } = ball.attributes
  for (let i = 0; i < position.count; i++) {
    const [a, b, c] = [position.getX(i), position.getY(i), position.getZ(i)]
    const bump =
      detail > 0
        ? 1 + 0.09 * Math.sin(a * 5 + seed) * Math.sin(b * 6 + seed * 2) + 0.05 * Math.sin(c * 11)
        : 1
    normal.setXYZ(i, a, b, c)
    position.setXYZ(i, a * bump, b * bump * 0.85, c * bump)
  }
  return paint(place(ball, [x, y, z], [0, 0, 0], [radius, radius, radius]), '#38591f', '#8ca046')
}

const CROWN = [
  [[0, 7.2, 0], 2.9],
  [[2, 5.7, 0.6], 2.3],
  [[-1.9, 5.8, 0.9], 2.4],
  [[0.3, 5.5, -2], 2.3],
  [[-0.4, 5.3, 2.2], 2],
  [[1.6, 7.3, -1], 1.8],
  [[-1.4, 7.6, -0.9], 1.7],
  [[0.6, 8.6, 0.8], 1.6],
]
const oak = (blobs, detail, stem) =>
  join([
    ...blobs.map(([at, radius], i) => leaves(at, radius, detail, i * 1.7)),
    ...(stem ? [trunk(0.5, 4.6, stem)] : []),
  ])

// a flat picture of the tree, see createPictures in scene.js
const card = ({ width, height }) =>
  paint(place(new PlaneGeometry(width, height), [0, height / 2, 0]), '#ffffff')

function roof(width, height, depth, y, color) {
  const shape = new Shape()
  shape.moveTo(-width / 2, 0)
  shape.lineTo(width / 2, 0)
  shape.lineTo(0, height)
  return paint(
    place(new ExtrudeGeometry(shape, { depth, bevelEnabled: false }), [0, y, -depth / 2]),
    color,
  )
}

const WALL = '#e2d3b4'
const TILES = '#a4492f'
const TIMBER = '#5b3f2b'
const GLASS = '#2a3a48'

function house(level) {
  const walls = paint(box([7, 4.4, 9], [0, 2.2, 0]), WALL)
  if (level === 3) return join([walls, roof(7.2, 3.4, 9.2, 4.4, TILES)])
  const chimney = paint(box([0.9, 2.6, 0.9], [1.7, 6.7, 2]), '#7d5a4a')
  const parts = [walls, roof(8.2, 3.8, 10, 4.3, TILES), chimney]
  if (level === 2) return join(parts)

  const sides = [-1, 1]
  const windows = sides.flatMap((side) => [
    ...[-2.8, 0, 2.8].map((z) => [
      [side * 3.52, 2.4, z],
      [0.08, 1.3, 1],
    ]),
    ...[-1.9, 1.9].map((x) => [
      [x, 2.4, side * 4.52],
      [1, 1.3, 0.08],
    ]),
  ])
  parts.push(...windows.map(([at, size]) => paint(box(size, at), GLASS)))
  parts.push(paint(box([1.2, 2.2, 0.1], [0, 1.1, 4.52]), TIMBER))
  if (level === 1) return join(parts)

  for (const [[x, y, z], [w, h, d]] of windows) {
    const flat = w < d
    for (const edge of [-1, 1]) {
      parts.push(
        paint(
          box(flat ? [0.16, 0.12, d + 0.3] : [w + 0.3, 0.12, 0.16], [x, y + (edge * h) / 2, z]),
          TIMBER,
        ),
        paint(
          box(
            flat ? [0.16, h, 0.12] : [0.12, h, 0.16],
            flat ? [x, y, z + (edge * d) / 2] : [x + (edge * w) / 2, y, z],
          ),
          TIMBER,
        ),
        paint(
          box(
            flat ? [0.1, h, 0.45] : [0.45, h, 0.1],
            flat
              ? [x * 1.004, y, z + edge * (d / 2 + 0.32)]
              : [x + edge * (w / 2 + 0.32), y, z * 1.004],
          ),
          '#4d6b52',
        ),
      )
    }
  }
  for (const x of sides) {
    for (const z of [-4.5, -1.5, 1.5, 4.5])
      parts.push(paint(box([0.2, 4.4, 0.24], [x * 3.5, 2.2, z]), TIMBER))
    for (let row = 0; row < 7; row++) {
      const t = row / 7
      parts.push(
        paint(
          box([0.66, 0.1, 10.1], [x * (4.05 - t * 4), 4.4 + t * 3.8 + 0.08, 0], [0, 0, x * -0.75]),
          row % 2 ? '#94402a' : '#b35638',
        ),
      )
    }
  }
  parts.push(paint(box([1.15, 0.2, 1.15], [1.7, 8, 2]), '#5f4438'))
  parts.push(paint(box([1.8, 0.22, 0.9], [0, 0.11, 5]), '#8c8578'))
  return join(parts)
}

const bale = (sides) =>
  paint(
    place(new CylinderGeometry(0.95, 0.95, 1.5, sides), [0, 0.9, 0], [0, 0, Math.PI / 2]),
    '#b98f42',
    '#e0bf6c',
  ).toNonIndexed()

const STONE = ['#8f8a7e', '#c2baa6']
const round = (x, z, radius, height, sides) => [
  paint(
    place(new CylinderGeometry(radius * 0.94, radius, height, sides), [x, height / 2 - 4, z]),
    ...STONE,
  ),
  paint(
    place(new ConeGeometry(radius * 1.3, radius * 2.1, sides), [x, height + radius - 4.1, z]),
    '#3f5a78',
    '#5f7e9c',
  ),
]

function castle(level) {
  const sides = [28, 14, 8, 5][level]
  const corners = [-1, 1].flatMap((x) => [-1, 1].map((z) => [x * 21, z * 21]))
  const parts = corners.flatMap(([x, z]) => round(x, z, 4.6, 21, sides))
  parts.push(...round(-6, -5, 6.2, 39, sides))
  parts.push(paint(box([17, 24, 14], [6, 8, -4]), ...STONE))
  parts.push(place(roof(16, 7, 19, 0, '#4a6786'), [6, 20, -4], [0, Math.PI / 2, 0]))
  for (const side of [-1, 1]) {
    parts.push(paint(box([42, 15, 2.4], [0, 3.5, side * 21]), ...STONE))
    parts.push(paint(box([2.4, 15, 42], [side * 21, 3.5, 0]), ...STONE))
  }
  if (level > 2) return join(parts)
  parts.push(paint(box([9, 19, 6], [0, 5.5, 21]), ...STONE))
  parts.push(paint(box([4.6, 8, 0.4], [0, 1, 24.1]), '#3c2a1e'))
  if (level > 1) return join(parts)
  const tooth = level ? 6 : 3
  for (let at = -18; at <= 18; at += tooth) {
    for (const side of [-1, 1]) {
      const width = level ? 3 : 1.6
      parts.push(paint(box([width, 1.8, 0.9], [at, 11.8, side * 21.7]), STONE[1]))
      parts.push(paint(box([0.9, 1.8, width], [side * 21.7, 11.8, at]), STONE[1]))
    }
  }
  if (level) return join(parts)
  const random = createRandom(3)
  for (const [x, z, radius, top] of [...corners.map((c) => [...c, 4.6, 14]), [-6, -5, 6.2, 31]]) {
    parts.push(
      paint(
        place(new CylinderGeometry(radius * 1.14, radius * 1.02, 1.3, sides), [x, top + 1.6, z]),
        STONE[1],
      ),
    )
    for (let i = 0; i < 9; i++) {
      const angle = random() * Math.PI * 2
      parts.push(
        paint(
          box(
            [0.7, 1.8, 0.4],
            [x + Math.sin(angle) * radius, 4 + random() * (top - 6), z + Math.cos(angle) * radius],
            [0, angle, 0],
          ),
          '#262a30',
        ),
      )
    }
    parts.push(
      paint(
        place(new CylinderGeometry(0.08, 0.08, 4, 6), [x, top + radius * 2.1 + 3.5, z]),
        '#3a332c',
      ),
    )
    parts.push(paint(box([2.2, 1.1, 0.06], [x + 1.1, top + radius * 2.1 + 4.8, z]), '#c23b32'))
  }
  for (const x of [0, 3.5, 7, 10.5, 13.5]) {
    for (const y of [6, 11, 16]) parts.push(paint(box([1, 2.2, 0.3], [x, y, 3.05]), '#262a30'))
  }
  return join(parts)
}

export const createModels = () => ({
  pine: [pine(9, 26, 10), pine(5, 10, 5), pine(2, 6, 0), card(TREE.pine)],
  oak: [
    oak(CROWN, 2, 10),
    oak(CROWN.slice(0, 4), 1, 5),
    oak([[[0, 6.3, 0], 4]], 0, 3),
    card(TREE.oak),
  ],
  house: [0, 1, 2, 3].map(house),
  bale: [24, 12, 7, 4].map(bale),
  castle: [0, 1, 2, 3].map(castle),
})

export const trianglesIn = ({ index, attributes }) => (index ?? attributes.position).count / 3
