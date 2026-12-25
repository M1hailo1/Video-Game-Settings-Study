import { BufferAttribute, BufferGeometry, Color, Euler, Vector3 } from 'three'
import { createRandom } from '../difficulty/fight.js'
import { cellMean, cellUv } from './textures.js'

export const LIGHT_MAP = 768 // texels per side
const TEXELS = 14 // per metre
export const HALL = { x: 6, wall: 3.2, arch: 2.3, back: -14, front: 8, edge: 2.6, track: -1.1 }
const ARCH_CELLS = 24
const HOLE_CELLS = [11, 15] // the hole starts and ends on the vault's own edges, so no cracks appear
export const HOLE = {
  x: HOLE_CELLS.map((cell) => -HALL.x * Math.cos((cell / ARCH_CELLS) * Math.PI)),
  z: [-1.5, 1.5],
  top: 5.95,
}
export const LAMP = [-1.6, 2.72, -7]

const { x: X, wall, arch, back, front, edge, track } = HALL
const KINDS = { plain: 0, tiles: 1, slabs: 2, picture: 3, planks: 4 }
const archAt = (x) => wall + arch * Math.sqrt(Math.max(0, 1 - (x / X) ** 2))

// every surface is a patch: a function from 0..1 × 0..1 to a place. The same function gives the
// triangles and the exact spot of every light map texel
function createBuilder() {
  const patches = []
  const patch = (at, [width, height], color, options = {}) => {
    const {
      cells = [1, 1],
      kind = 'plain',
      cell,
      glow = 0,
      tint = false,
      thin = false,
      detail = 1,
    } = options
    patches.push({
      at,
      width,
      height,
      color: new Color(color),
      cells,
      kind: cell ? 'picture' : kind,
      cell,
      glow,
      surface: thin ? 2 : tint ? 1 : 0,
      texels: [width, height].map((size) => Math.max(2, Math.ceil(size * TEXELS * detail))),
    })
  }

  const rect = (from, a, b, color, options) =>
    patch(
      (u, v) => from.map((value, i) => value + a[i] * u + b[i] * v),
      [Math.hypot(...a), Math.hypot(...b)],
      color,
      options,
    )

  const place = (at = [0, 0, 0], turn = [0, 0, 0]) => {
    const euler = new Euler(...turn)
    const point = new Vector3()
    return (local) =>
      point
        .set(...local)
        .applyEuler(euler)
        .toArray()
        .map((value, i) => value + at[i])
  }

  const box = ([w, h, d], color, at, { turn, pictures = {}, ...options } = {}) => {
    const put = place(at, turn)
    const faces = {
      right: [
        [w, -h, d],
        [0, 0, -2 * d],
        [0, 2 * h, 0],
      ],
      left: [
        [-w, -h, -d],
        [0, 0, 2 * d],
        [0, 2 * h, 0],
      ],
      front: [
        [-w, -h, d],
        [2 * w, 0, 0],
        [0, 2 * h, 0],
      ],
      back: [
        [w, -h, -d],
        [-2 * w, 0, 0],
        [0, 2 * h, 0],
      ],
      top: [
        [-w, h, d],
        [2 * w, 0, 0],
        [0, 0, -2 * d],
      ],
      bottom: [
        [-w, -h, -d],
        [2 * w, 0, 0],
        [0, 0, 2 * d],
      ],
    }
    for (const [name, [from, a, b]] of Object.entries(faces)) {
      const half = from.map((value) => value / 2)
      patch(
        (u, v) => put(half.map((value, i) => value + (a[i] / 2) * u + (b[i] / 2) * v)),
        [Math.hypot(...a) / 2, Math.hypot(...b) / 2],
        color,
        { ...options, cell: pictures[name] },
      )
    }
  }

  // a profile of [radius, height] points spun around the vertical axis
  const lathe = (profile, color, at, { turn, scale = [1, 1, 1], ...options } = {}) => {
    const put = place(at, turn)
    const last = profile.length - 1
    const widest = Math.max(...profile.map(([r]) => r))
    let length = 0
    for (let i = 0; i < last; i++) {
      length += Math.hypot(profile[i + 1][0] - profile[i][0], profile[i + 1][1] - profile[i][1])
    }
    patch(
      (u, v) => {
        const i = Math.min(last - 1, Math.floor(v * last))
        const k = v * last - i
        const r = profile[i][0] + (profile[i + 1][0] - profile[i][0]) * k
        const y = profile[i][1] + (profile[i + 1][1] - profile[i][1]) * k
        const angle = u * Math.PI * 2
        return put([Math.sin(angle) * r * scale[0], y * scale[1], Math.cos(angle) * r * scale[2]])
      },
      [2 * Math.PI * widest, length],
      color,
      { cells: [20, last], ...options },
    )
  }
  const ball = (radius, color, at, options) => {
    const profile = Array.from({ length: 13 }, (_, i) => {
      const angle = (i / 12 - 0.5) * Math.PI
      return [Math.cos(angle) * radius, Math.sin(angle) * radius]
    })
    lathe(profile, color, at, options)
  }

  return { patch, rect, box, lathe, ball, finish: () => bake(patches) }
}

// packs the patches into one light map, tallest first
function pack(patches) {
  let x = 0
  let y = 0
  let row = 0
  for (const patch of [...patches].sort((a, b) => b.texels[1] - a.texels[1])) {
    const [w, h] = patch.texels
    if (x + w + 2 > LIGHT_MAP) {
      x = 0
      y += row
      row = 0
    }
    patch.corner = [x + 1, y + 1]
    x += w + 2
    row = Math.max(row, h + 2)
  }
  if (y + row > LIGHT_MAP) throw new Error('light map is full')
}

// the drawn surface is made of flat pieces, so texels have to lie on them and not on the curve
function onPieces(at, cells, u, v) {
  const [a, b] = [u * cells[0], v * cells[1]]
  const [i, j] = [Math.min(cells[0] - 1, Math.floor(a)), Math.min(cells[1] - 1, Math.floor(b))]
  const corner = (di, dj) => at((i + di) / cells[0], (j + dj) / cells[1])
  const [c00, c10, c01, c11] = [corner(0, 0), corner(1, 0), corner(0, 1), corner(1, 1)]
  const [p, q] = [a - i, b - j]
  return c00.map((value, k) =>
    p > q
      ? value + (c10[k] - value) * p + (c11[k] - c10[k]) * q
      : value + (c11[k] - c01[k]) * p + (c01[k] - value) * q,
  )
}

const clamp = (value) => Math.min(0.999, Math.max(0.001, value))
const across = new Vector3()
const along = new Vector3()
const point = new Vector3()

function normalAt(at, u, v) {
  const [a, b] = [clamp(u), clamp(v)]
  across.set(...at(a + 1e-3, b)).sub(point.set(...at(a - 1e-3, b)))
  along.set(...at(a, b + 1e-3)).sub(point.set(...at(a, b - 1e-3)))
  return across.cross(along).normalize().toArray()
}

function bake(patches) {
  pack(patches)
  const arrays = { position: [], normal: [], uv: [], lightUv: [], paint: [], kind: [] }
  const index = []
  const size = LIGHT_MAP * LIGHT_MAP * 4
  const texels = {
    places: new Float32Array(size),
    normals: new Float32Array(size),
    colors: new Float32Array(size),
  }

  for (const patch of patches) {
    const {
      at,
      width,
      height,
      color,
      cells,
      kind,
      cell,
      glow,
      surface,
      corner,
      texels: count,
    } = patch
    const start = arrays.kind.length
    for (let j = 0; j <= cells[1]; j++) {
      for (let i = 0; i <= cells[0]; i++) {
        const [u, v] = [i / cells[0], j / cells[1]]
        arrays.position.push(...at(u, v))
        arrays.normal.push(...normalAt(at, u, v))
        arrays.uv.push(...(cell ? cellUv(cell, u, v) : [u * width, v * height]))
        arrays.lightUv.push(
          (corner[0] + u * count[0]) / LIGHT_MAP,
          (corner[1] + v * count[1]) / LIGHT_MAP,
        )
        arrays.paint.push(color.r, color.g, color.b, surface === 1 ? -1 : glow)
        arrays.kind.push(KINDS[kind])
        if (i < cells[0] && j < cells[1]) {
          const a = start + j * (cells[0] + 1) + i
          const c = a + cells[0] + 1
          index.push(a, a + 1, c + 1, a, c + 1, c)
        }
      }
    }
    // one extra texel around the edge keeps neighbours from bleeding in
    const mean = cell ? cellMean(cell) : [0.92, 0.92, 0.92]
    for (let j = -1; j <= count[1]; j++) {
      for (let i = -1; i <= count[0]; i++) {
        const u = Math.min(count[0] - 0.5, Math.max(0.5, i + 0.5)) / count[0]
        const v = Math.min(count[1] - 0.5, Math.max(0.5, j + 0.5)) / count[1]
        const spot = ((corner[1] + j) * LIGHT_MAP + corner[0] + i) * 4
        texels.places.set([...onPieces(at, cells, u, v), 1], spot)
        texels.normals.set([...normalAt(at, u, v), 0], spot)
        texels.colors.set([color.r * mean[0], color.g * mean[1], color.b * mean[2], surface], spot)
      }
    }
  }

  const geometry = new BufferGeometry()
  const sizes = { position: 3, normal: 3, uv: 2, lightUv: 2, paint: 4, kind: 1 }
  for (const [name, array] of Object.entries(arrays)) {
    geometry.setAttribute(name, new BufferAttribute(new Float32Array(array), sizes[name]))
  }
  geometry.setIndex(index)
  return { geometry, texels }
}

const CONCRETE = '#a9a59c'
const VAULT = '#dcd8cc'
const WOOD = '#8a6238'

function hall({ patch, rect }) {
  const length = front - back
  rect([-X, 0, front], [X + edge, 0, 0], [0, 0, -length], '#cfc8ba', { kind: 'slabs' })
  rect([edge - 0.5, 0.004, front], [0.28, 0, 0], [0, 0, -length], '#d6a92c')
  rect([edge, track, front], [0, 0, -length], [0, -track, 0], CONCRETE)
  rect([edge, track, front], [X - edge, 0, 0], [0, 0, -length], '#6d675f')

  // the left wall: a stone base, the painted tiles and a band above them
  rect([-X, 0, front], [0, 0, -length], [0, 0.15, 0], '#5c5852')
  rect([-X, 0.15, front], [0, 0, -length], [0, 2.55, 0], '#ffffff', { kind: 'tiles', tint: true })
  rect([-X, 2.7, front], [0, 0, -length], [0, wall - 2.7, 0], VAULT)
  rect([X, track, back], [0, 0, length], [0, wall - track, 0], VAULT, { kind: 'tiles' })

  for (const [z, side] of [
    [back, 1],
    [front, -1],
  ]) {
    patch(
      (u, v) => {
        const x = -side * Math.cos(u * Math.PI) * X
        return [x, archAt(x) * v, z]
      },
      [X * 2, wall + arch],
      VAULT,
      { cells: [ARCH_CELLS, 1], kind: 'tiles' },
    )
    rect(
      side > 0 ? [edge, track, z] : [X, track, z],
      [side * (X - edge), 0, 0],
      [0, -track, 0],
      '#3a3835',
    )
  }

  const vault = (angles, [z0, z1], { lower = 0, color = VAULT, cells = ARCH_CELLS } = {}) =>
    patch(
      (u, v) => {
        const angle = angles[0] + (angles[1] - angles[0]) * u
        return [
          -Math.cos(angle) * (X - lower),
          wall + Math.sin(angle) * (arch - lower),
          z0 + (z1 - z0) * v,
        ]
      },
      [((angles[1] - angles[0]) / Math.PI) * 13.6, z1 - z0],
      color,
      { cells: [cells, 1] },
    )
  const all = [0, Math.PI]
  const [left, right] = HOLE_CELLS.map((cell) => (cell / ARCH_CELLS) * Math.PI)
  vault(all, [back, HOLE.z[0]])
  vault(all, [HOLE.z[1], front])
  vault([0, left], HOLE.z, { cells: HOLE_CELLS[0] })
  vault([right, Math.PI], HOLE.z, { cells: ARCH_CELLS - HOLE_CELLS[1] })
  for (const z of [-12.5, -8.5, -4.5, 3.5]) {
    vault(all, [z - 0.25, z + 0.25], { lower: 0.18, color: '#c3bcab' })
    for (const side of [-1, 1]) {
      patch(
        (u, v) => {
          const angle = Math.PI * u
          const lower = side > 0 ? 0.18 * (1 - v) : 0.18 * v
          return [
            -Math.cos(angle) * (X - lower),
            wall + Math.sin(angle) * (arch - lower),
            z + side * 0.25,
          ]
        },
        [13.6, 0.18],
        '#c3bcab',
        { cells: [24, 1] },
      )
    }
  }

  // broken concrete around the hole
  const depth = HOLE.z[1] - HOLE.z[0]
  const [x0, x1] = HOLE.x
  rect([x0, archAt(x0), HOLE.z[1]], [0, 0, -depth], [0, HOLE.top - archAt(x0), 0], CONCRETE)
  rect([x1, archAt(x1), HOLE.z[0]], [0, 0, depth], [0, HOLE.top - archAt(x1), 0], CONCRETE)
  for (const side of [-1, 1]) {
    patch(
      (u, v) => {
        const [from, to] = side < 0 ? [left, right] : [right, left]
        const x = -Math.cos(from + (to - from) * u) * X
        return [x, archAt(x) + (HOLE.top - archAt(x)) * v, side * HOLE.z[1]]
      },
      [x1 - x0, 0.5],
      CONCRETE,
      { cells: [HOLE_CELLS[1] - HOLE_CELLS[0], 1] },
    )
  }
}

function pillars({ box }) {
  for (const z of [-12.5, -8.5, -4.5]) {
    box([0.7, 5.5, 0.7], '#c9beaa', [1.55, 2.75, z])
    box([0.9, 0.4, 0.9], '#6f685e', [1.55, 0.2, z])
    box([1, 0.25, 1], '#e0d8c6', [1.55, 3.4, z])
  }
}

function train({ box, rect, patch }) {
  const [x0, x1] = [3, 5.6]
  const [z0, z1] = [-13.6, -2.6]
  const [y0, y1] = [-0.55, 2.2]
  const modules = 4
  const step = (z1 - z0) / modules
  for (let i = 0; i < modules; i++) {
    rect([x0, y0, z0 + i * step], [0, 0, step], [0, y1 - y0, 0], '#ffffff', { cell: 'wagon' })
  }
  rect([x0, y0, z1], [x1 - x0, 0, 0], [0, y1 - y0, 0], '#ffffff', { cell: 'cab' })
  rect([x1, y0, z1], [0, 0, z0 - z1], [0, y1 - y0, 0], '#2f5a4c')
  patch(
    (u, v) => {
      const angle = Math.PI * u
      return [
        (x0 + x1) / 2 - (Math.cos(angle) * (x1 - x0)) / 2,
        y1 + Math.sin(angle) * 0.42,
        z1 + (z0 - z1) * v,
      ]
    },
    [3, z1 - z0],
    '#8d9290',
    { cells: [12, 1] },
  )
  patch(
    (u, v) => {
      const angle = Math.PI * u
      return [
        (x0 + x1) / 2 - (Math.cos(angle) * (x1 - x0)) / 2,
        y1 + Math.sin(angle) * 0.42 * v,
        z1,
      ]
    },
    [2.6, 0.42],
    '#2f5a4c',
    { cells: [12, 1] },
  )
  for (const x of [3.55, 5.05]) box([0.08, 0.14, front - back], '#7c5a44', [x, track + 0.14, -3])
  for (let z = -1.6; z < front; z += 0.8) box([2.2, 0.07, 0.24], '#4c3b2d', [4.3, track + 0.04, z])
  for (const z of [-3.4, -6, -10.5, -13]) box([1.9, 0.5, 0.9], '#26282a', [4.3, -0.78, z])
}

// Vuk Karadžić in plaster: white, so it shows best what colour of light reaches it
function statue({ box, lathe, ball, patch }) {
  const [x, z] = [-4.35, -2.35]
  const yaw = 0.75
  const white = '#efece4'
  const fine = { detail: 4 }
  box([0.72, 0.16, 0.72], '#8f897d', [x, 0.08, z], { turn: [0, yaw, 0] })
  box([0.54, 1.05, 0.54], '#d5cfc2', [x, 0.66, z], { turn: [0, yaw, 0], detail: 2 })
  const local = ([a, b, c]) => [
    x + Math.cos(yaw) * a + Math.sin(yaw) * c,
    1.19 + b,
    z - Math.sin(yaw) * a + Math.cos(yaw) * c,
  ]
  const turn = [0, yaw, 0]
  const shoulders = [
    [0.12, 0],
    [0.17, 0.05],
    [0.26, 0.18],
    [0.31, 0.3],
    [0.29, 0.38],
    [0.18, 0.44],
  ]
  lathe([...shoulders, [0.095, 0.48], [0.085, 0.6]], white, local([0, 0, 0]), {
    turn,
    scale: [1, 1, 0.62],
    ...fine,
  })
  ball(0.15, white, local([0, 0.7, 0.02]), { turn, scale: [0.84, 1.2, 0.98], ...fine })
  ball(0.03, white, local([0, 0.7, 0.17]), { turn, scale: [0.8, 1.6, 1], ...fine })
  for (const side of [-1, 1]) {
    ball(0.03, white, local([side * 0.128, 0.7, 0.01]), { turn, scale: [0.5, 1.3, 1], ...fine })
    ball(0.03, white, local([side * 0.052, 0.757, 0.137]), {
      turn,
      scale: [1.3, 0.4, 0.8],
      ...fine,
    })
    // the famous moustache
    patch(
      (u, v) => {
        const angle = u * Math.PI * 2
        const r = 0.027 * Math.sqrt(Math.max(0, 1 - v * v)) + 0.002
        return local([
          side * v * 0.115,
          0.648 - v * v * 0.05 + Math.cos(angle) * r,
          0.158 - v * v * 0.05 + side * Math.sin(angle) * r,
        ])
      },
      [0.17, 0.13],
      white,
      { cells: [10, 8], ...fine },
    )
  }
  const fez = [
    [0.136, 0],
    [0.14, 0.03],
    [0.118, 0.17],
    [0.1, 0.185],
    [0, 0.187],
  ]
  lathe(fez, white, local([0, 0.77, -0.005]), { turn, ...fine })
}

function camp({ box, lathe, ball }) {
  const [x, y, z] = LAMP
  const shade = [
    [0.3, 0.02],
    [0.27, 0.06],
    [0.08, 0.22],
    [0.05, 0.3],
    [0, 0.3],
  ]
  lathe(shade, '#3e5f4d', [x, y, z])
  lathe(
    [...shade].reverse().map(([r, h]) => [r * 0.96, h - 0.008]),
    '#e9e2d0',
    [x, y, z],
  )
  ball(0.07, '#ffd9a0', [x, y + 0.13, z], { glow: 9 })
  lathe(
    [
      [0.012, 0],
      [0.012, 2.4],
    ],
    '#222222',
    [x, y + 0.3, z],
  )

  const planks = { kind: 'planks', detail: 1.5 }
  box([1.5, 0.08, 0.8], WOOD, [x, 0.78, z], planks)
  for (const [dx, dz] of [
    [-0.65, -0.3],
    [0.65, -0.3],
    [-0.65, 0.3],
    [0.65, 0.3],
  ]) {
    box([0.08, 0.74, 0.08], '#5f4226', [x + dx, 0.37, z + dz])
  }
  box([0.7, 0.01, 0.5], '#ffffff', [x + 0.2, 0.83, z + 0.05], {
    turn: [0, 0.2, 0],
    pictures: { top: 'map' },
  })
  lathe(
    [
      [0.05, 0],
      [0.05, 0.12],
      [0.04, 0.12],
      [0.04, 0.02],
      [0, 0.02],
    ],
    '#d8dad8',
    [x - 0.45, 0.82, z + 0.15],
  )
  box([0.8, 0.6, 0.6], WOOD, [-3.2, 0.3, -5.9], { turn: [0, 0.25, 0], ...planks })
  box([0.6, 0.45, 0.5], '#6b7050', [-3.15, 0.825, -5.95], { turn: [0, -0.15, 0], ...planks })
  box([0.7, 0.7, 0.7], WOOD, [-4.2, 0.35, -6.5], { turn: [0, -0.2, 0], ...planks })

  // the guitar from the games leans on the crates
  const lean = { turn: [-0.24, 0.25, 0], detail: 2 }
  const guitar = (dx, dy, dz) => [-2.95 + dx, dy, -5.35 - dy * 0.245 + dz]
  ball(0.21, '#b8763a', guitar(0, 0.24, 0), { scale: [1, 1, 0.24], ...lean })
  ball(0.16, '#b8763a', guitar(0, 0.5, 0), { scale: [1, 1, 0.29], ...lean })
  ball(0.052, '#1c1512', guitar(0.01, 0.42, 0.048), { scale: [1, 1, 0.2], ...lean })
  box([0.05, 0.62, 0.03], '#4a2f1d', guitar(0.01, 0.9, 0.02), lean)
  box([0.075, 0.15, 0.03], '#3a2416', guitar(0.02, 1.26, 0.02), lean)

  // a wall of sandbags
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 5 - row; i++) {
      ball(
        0.3,
        i % 2 ? '#a08d64' : '#b39d70',
        [-0.9 + i * 0.52 + row * 0.26, 0.13 + row * 0.22, -3.7],
        {
          scale: [1, 0.48, 0.62],
          turn: [0, (i % 3) * 0.08 - 0.08, 0],
        },
      )
    }
  }
  const barrel = [
    [0, 0],
    [0.29, 0],
    [0.29, 0.28],
    [0.31, 0.3],
    [0.29, 0.32],
  ]
  const top = [
    [0.29, 0.58],
    [0.31, 0.6],
    [0.29, 0.62],
    [0.29, 0.9],
    [0, 0.9],
  ]
  lathe([...barrel, ...top], '#2f5f8a', [-5.3, 0, 1.9])
  lathe([...barrel, ...top], '#a03c28', [-5.25, 0, 2.6])

  // a bench under the station name
  box([0.45, 0.07, 2], WOOD, [-5.6, 0.45, -9.4], planks)
  for (const dz of [-0.8, 0.8]) box([0.4, 0.42, 0.08], '#4d4a46', [-5.6, 0.21, -9.4 + dz])
}

function rubble({ box }) {
  const random = createRandom(33)
  for (let i = 0; i < 26; i++) {
    const size = 0.12 + random() ** 2 * 0.5
    const angle = random() * Math.PI * 2
    const away = Math.sqrt(random()) * 1.15
    box(
      [size, size * 0.6, size * 0.8],
      i % 4 ? CONCRETE : VAULT,
      [
        0.35 + Math.cos(angle) * away,
        size * 0.24 + Math.max(0, 0.32 - away * 0.4),
        0.1 + Math.sin(angle) * away,
      ],
      { turn: [random() * 0.7 - 0.35, random() * 3, random() * 0.7 - 0.35] },
    )
  }
}

function signs({ rect }) {
  const onWall = (cell, z, y, width, height) =>
    rect([-X + 0.02, y, z + width / 2], [0, 0, -width], [0, height, 0], '#ffffff', {
      cell,
      thin: true, // light may pass through, or the wall behind would be black around the edges
    })
  onWall('name', -0.2, 1.75, 3.4, 0.85)
  onWall('name', -9.8, 1.75, 3.4, 0.85)
  onWall('poster', -3.3, 0.85, 1.15, 1.61)
  onWall('poster', 4.4, 0.85, 1.15, 1.61)
  onWall('warning', -7.2, 1, 1.1, 1.1)
}

export function createStation() {
  const builder = createBuilder()
  hall(builder)
  pillars(builder)
  train(builder)
  statue(builder)
  camp(builder)
  rubble(builder)
  signs(builder)
  return builder.finish()
}
