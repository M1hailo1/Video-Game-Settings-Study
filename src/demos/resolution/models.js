import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { createRandom } from '../difficulty/fight.js'
import { ball, box, join, paint, place, rod } from '../volumetrics/shapes.js'

const range = (count, make) => Array.from({ length: count }, (_, i) => make(i))
const tube = (points, radius, segments = 32) =>
  new TubeGeometry(
    new CatmullRomCurve3(points.map((point) => new Vector3(...point))),
    segments,
    radius,
    6,
  )

export const ROOM = { side: 5.5, back: -5, front: 8, top: 5.5 }
const PANEL = 1.1
const DEEP = (ROOM.front - ROOM.back) / 12

const STEEL = '#8b9198'
const DARK = '#2a2e33'
const WHITES = ['#e9ebec', '#e1e4e6', '#eef0f0']

export const BUTTON = [2.2, 0, -3.3]
export const CHART = [0, 1.75, -1.5]
export const NICHE = [-1.65, 1.65]
export const PIT = { from: ROOM.back + DEEP * 4, to: ROOM.back + DEEP * 6, side: 3.3 }
export const BEAM = 0.9
export const EMITTER = [-3.85, BEAM, 3]
export const PORTALS = [
  { color: '#1f8cff', position: [-3.85, 1.3, ROOM.back + 0.03], turn: 0 },
  { color: '#ff8a1c', position: [ROOM.side - 0.03, 1.3, -2.2], turn: -Math.PI / 2 },
]

// a wall of panels in its own coordinates: x to the right, y up, z into the room
function wall({ columns, rows, width, height, skip = [], tilted = {} }, random) {
  const panels = WHITES.map(() => [])
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      const key = `${i},${j}`
      if (skip.includes(key)) continue
      const panel = new BoxGeometry(width - 0.025, height - 0.025, 0.1)
      const tilt = tilted[key]
      if (tilt)
        panel
          .translate(0, -height / 2, 0)
          .rotateX(-tilt)
          .translate(0, height / 2, 0)
      panels[Math.floor(random() * 3)].push(
        panel.translate((i + 0.5 - columns / 2) * width, (j + 0.5) * height, -0.05),
      )
    }
  }
  return panels
}

function createRoom() {
  const random = createRandom(9)
  const { side, back, front, top } = ROOM
  const middle = (back + front) / 2
  const long = front - back
  const walls = [
    {
      at: [0, 0, back],
      turn: 0,
      columns: 10,
      // niche, window, door
      skip: ['3,1', '4,3', '5,3', '8,0', '9,0', '8,1', '9,1'],
      tilted: { '1,3': 0.5, '2,4': 0.28, '7,4': 0.35 },
    },
    { at: [-side, 0, middle], turn: Math.PI / 2, tilted: { '8,3': 0.55, '9,4': 0.3, '5,3': 0.4 } },
    { at: [side, 0, middle], turn: -Math.PI / 2, tilted: { '4,3': 0.45, '6,4': 0.3 } },
    { at: [0, 0, front], turn: Math.PI, columns: 10 },
  ]
  const whites = WHITES.map(() => [])
  const put = (panels, position, rotation) =>
    panels.forEach((group, i) =>
      whites[i].push(...group.map((panel) => place(panel, position, rotation))),
    )
  for (const { at, turn, columns = 12, ...rest } of walls) {
    const width = columns === 10 ? PANEL : DEEP
    put(wall({ columns, rows: 5, width, height: PANEL, ...rest }, random), at, [0, turn, 0])
  }
  // floor, with a hole for the pit
  const hole = [4, 5].flatMap((row) => range(6, (i) => `${i + 2},${11 - row}`))
  put(
    wall({ columns: 10, rows: 12, width: PANEL, height: DEEP, skip: hole }, random),
    [0, 0, front],
    [-Math.PI / 2, 0, 0],
  )
  // what shows between the panels
  const behind = (width, height, position, rotation) =>
    place(new PlaneGeometry(width, height), position, rotation)
  return [
    ...WHITES.map((color, i) => paint(color, ...whites[i])),
    paint(
      '#30353b',
      behind(3.3, top, [-3.85, top / 2, back - 0.7], [0, 0, 0]),
      behind(12, top, [0, top / 2 + 3.3, back - 0.7], [0, 0, 0]),
      behind(long, top, [-side - 0.7, top / 2, middle], [0, Math.PI / 2, 0]),
      behind(long, top, [side + 0.7, top / 2, middle], [0, -Math.PI / 2, 0]),
      behind(side * 2, top, [0, top / 2, front + 0.7], [0, Math.PI, 0]),
    ),
    paint(
      '#4c5258',
      behind(side * 2, long, [0, -0.09, middle], [-Math.PI / 2, 0, 0]).translate(0, -0.9, 0),
    ),
    // pipes in the walls
    paint(
      '#7a6a58',
      ...[2.9, 3.5, 4.1, 4.6].map((y) =>
        rod([-side - 1, y, back - 0.45], [side + 1, y, back - 0.45], 0.06, 8),
      ),
      ...[3.4, 4, 4.7].flatMap((y) =>
        [-1, 1].map((s) =>
          rod([s * (side + 0.45), y, back], [s * (side + 0.45), y, front], 0.06, 8),
        ),
      ),
    ),
  ]
}

function createCeiling() {
  const { side, back, front, top } = ROOM
  const beams = range(7, (i) => back + 0.4 + i * 2)
  return [
    paint(
      '#c9ced2',
      place(new PlaneGeometry(side * 2, front - back), [0, top, 1.5], [Math.PI / 2, 0, 0]),
    ),
    paint(
      STEEL,
      ...beams.map((z) => box([side * 2, 0.16, 0.12], [0, top - 0.1, z])),
      ...[-3.4, 3.4].map((x) => rod([x, top - 0.3, back], [x, top - 0.3, front], 0.05, 8)),
      ...[-3.15, 3.65].map((x) => rod([x, top - 0.25, back], [x, top - 0.25, front], 0.025, 6)),
    ),
  ]
}

// thin cables, among the first things to go when the resolution drops
function createCables() {
  const { top, back, side } = ROOM
  const cable = (from, to, drop) => {
    const points = range(9, (i) => {
      const t = i / 8
      return [
        from[0] + (to[0] - from[0]) * t,
        from[1] + (to[1] - from[1]) * t - drop * 4 * t * (1 - t),
        from[2] + (to[2] - from[2]) * t,
      ]
    })
    return tube(points, 0.011, 48)
  }
  return paint(
    '#1c1f22',
    cable([-side, 4.7, -3.4], [side, 4.9, -3.6], 1),
    cable([-side, 4.8, -3.3], [side, 4.7, -3.5], 1.25),
    cable([-side, 4.6, -3.2], [side, 5, -3.7], 0.7),
    cable([-4, top, -1.8], [1.6, top, -4], 0.9),
    cable([3.4, top, -4.6], [4.6, 2.5, back + 0.05], 0.25),
    cable([1.1, top, 0], [side, 4.4, -4.2], 0.7),
  )
}

function createPit() {
  const { from, to, side } = PIT
  const [middle, long, deep] = [(from + to) / 2, to - from, 0.95]
  return [
    paint(
      '#3a4046',
      ...[-1, 1].map((s) => box([0.06, deep, long], [s * side, -deep / 2, middle])),
      ...[from, to].map((z) => box([side * 2, deep, 0.06], [0, -deep / 2, z])),
    ),
    paint(
      '#8a5a3a',
      ...[-0.5, 0.1, 0.55].map((z) =>
        rod([-side, -0.55, middle + z], [side, -0.55, middle + z], 0.09, 10),
      ),
    ),
    paint(
      STEEL,
      ...range(7, (i) => box([0.05, 0.08, long], [-side + i * (side / 3), -0.05, middle])),
      ...[from, to].map((z) => box([side * 2, 0.05, 0.08], [0, 0, z])),
      ...[-1, 1].map((s) => box([0.08, 0.05, long], [s * side, 0, middle])),
    ),
  ]
}

function createDoor() {
  const { back } = ROOM
  const [x, width, height] = [4.4, 2.2, 2.2]
  const deep = 2.2
  return [
    paint(
      '#5f666d',
      box([0.18, height, 0.3], [x - width / 2 + 0.09, height / 2, back - 0.1]),
      box([0.18, height, 0.3], [x + width / 2 - 0.09, height / 2, back - 0.1]),
      box([width, 0.2, 0.3], [x, height - 0.1, back - 0.1]),
      // the two halves, slid open
      box([0.2, height - 0.2, 0.1], [x - 0.84, (height - 0.2) / 2, back - 0.12]),
      box([0.2, height - 0.2, 0.1], [x + 0.84, (height - 0.2) / 2, back - 0.12]),
    ),
    paint(
      '#cfd6da',
      box([0.05, height, deep], [x - width / 2, height / 2, back - 0.2 - deep / 2]),
      box([0.05, height, deep], [x + width / 2, height / 2, back - 0.2 - deep / 2]),
      box([width, 0.05, deep], [x, 0, back - 0.2 - deep / 2]),
      box([width, 0.05, deep], [x, height, back - 0.2 - deep / 2]),
      box([width, height, 0.05], [x, height / 2, back - 0.2 - deep]),
    ),
    // the lift behind it
    paint(
      '#77808a',
      ...range(7, (i) => {
        const angle = (i / 6) * Math.PI
        return rod(
          [x + Math.cos(angle) * 0.7, 0, back - 2.1 + Math.sin(angle) * 0.5],
          [x + Math.cos(angle) * 0.7, height, back - 2.1 + Math.sin(angle) * 0.5],
          0.02,
          6,
        )
      }),
    ),
  ]
}

function createChartArm() {
  const [x, y, z] = CHART
  return [
    paint(DARK, box([2.02, 2.16, 0.08], [x, y, z - 0.05])),
    paint('#dfe3e6', box([1.8, 1.94, 0.03], [x, y, z - 0.1])),
    paint('#e08a2c', ...[-0.6, 0.6].map((at) => box([1.8, 0.06, 0.01], [x, y + at, z - 0.12]))),
    paint(
      STEEL,
      box([0.7, 0.08, 0.5], [x, 0.04, z - 0.25]),
      rod([x - 0.16, 0.06, z - 0.22], [x - 0.16, y, z - 0.14], 0.045, 10),
      rod([x + 0.16, 0.06, z - 0.22], [x + 0.16, y, z - 0.14], 0.045, 10),
      ...[0.35, 0.6].map((at) => rod([x - 0.2, at, z - 0.2], [x + 0.2, at, z - 0.2], 0.025, 8)),
    ),
  ]
}

// a slice is already missing
function createCake() {
  const [x, y] = NICHE
  const z = ROOM.back - 0.42
  const base = y - PANEL / 2 + 0.17
  const slice = [0.5, Math.PI * 2 - 0.75]
  const cylinder = (radius, height, at) =>
    place(new CylinderGeometry(radius, radius, height, 36, 1, false, ...slice), [x, at, z])
  const candles = range(5, (i) => 1.1 + i * 1.05)
  const cut = (angle) =>
    place(
      new PlaneGeometry(0.29, 0.2),
      [x + Math.sin(angle) * 0.145, base + 0.13, z + Math.cos(angle) * 0.145],
      [0, angle - Math.PI / 2, 0],
    )
  return [
    paint(
      '#d8dde0',
      place(new CylinderGeometry(0.38, 0.34, 0.03, 36), [x, base, z]),
      place(new CylinderGeometry(0.06, 0.16, 0.14, 20), [x, base - 0.08, z]),
    ),
    paint('#4a2a1c', cylinder(0.29, 0.21, base + 0.12)),
    paint('#6b3c25', cut(slice[0]), cut(slice[0] + slice[1])),
    paint(
      '#f6efe6',
      ...range(11, (i) => {
        const angle = slice[0] + 0.15 + (i / 10) * (slice[1] - 0.3)
        return ball(0.036, [x + Math.sin(angle) * 0.235, base + 0.24, z + Math.cos(angle) * 0.235])
      }),
      ...candles.map((angle) =>
        rod(
          [x + Math.sin(angle) * 0.13, base + 0.22, z + Math.cos(angle) * 0.13],
          [x + Math.sin(angle) * 0.13, base + 0.36, z + Math.cos(angle) * 0.13],
          0.009,
          6,
        ),
      ),
    ),
    paint(
      '#c5202c',
      ...range(11, (i) => {
        const angle = slice[0] + 0.15 + (i / 10) * (slice[1] - 0.3)
        return ball(0.024, [x + Math.sin(angle) * 0.235, base + 0.285, z + Math.cos(angle) * 0.235])
      }),
    ),
  ]
}

function createNiche() {
  const [x, y] = NICHE
  const { back } = ROOM
  const half = PANEL / 2
  const z = back - 0.4
  return [
    paint(
      '#c4cbd0',
      box([0.04, PANEL, 0.8], [x - half, y, z]),
      box([0.04, PANEL, 0.8], [x + half, y, z]),
      box([PANEL, 0.04, 0.8], [x, y - half, z]),
      box([PANEL, 0.04, 0.8], [x, y + half, z]),
      box([PANEL, PANEL, 0.04], [x, y, back - 0.8]),
    ),
    paint(
      '#6c747c',
      ...[-1, 1].flatMap((s) => [
        box([0.05, PANEL, 0.06], [x + s * (half - 0.02), y, back + 0.01]),
        box([PANEL, 0.05, 0.06], [x, y + s * (half - 0.02), back + 0.01]),
      ]),
    ),
    ...createCake(),
  ]
}

function createButton() {
  const [x, , z] = BUTTON
  const [cube, size] = [0.52, 0.66]
  const at = (geometry) => place(geometry, [x, cube, z], [0, 0.45, 0])
  const faces = [
    [0, 0],
    [0, Math.PI / 2],
    [0, Math.PI],
    [0, -Math.PI / 2],
    [-Math.PI / 2, 0],
  ]
  const face = (make) => faces.map(([tip, turn]) => at(place(make(), [0, 0, 0], [tip, turn, 0])))
  return [
    paint('#5d646b', place(new CylinderGeometry(0.72, 0.8, 0.14, 40), [x, 0.07, z])),
    paint('#c2262b', place(new CylinderGeometry(0.52, 0.55, 0.08, 40), [x, 0.16, z])),
    paint('#b9c0c6', at(box([size - 0.08, size - 0.08, size - 0.08], [0, 0, 0]))),
    paint(
      '#747d86',
      ...[-1, 1].flatMap((a) =>
        [-1, 1].flatMap((b) =>
          [-1, 1].map((c) => at(box([0.2, 0.2, 0.2], [a * 0.24, b * 0.24, c * 0.24]))),
        ),
      ),
      ...face(() =>
        new CylinderGeometry(0.17, 0.17, 0.02, 28).rotateX(Math.PI / 2).translate(0, 0, 0.3),
      ),
    ),
  ]
}

// blue rings on the cube, drawn without light
export const createCubeRings = () => {
  const [x, , z] = BUTTON
  return join(
    [
      [0, 0],
      [0, Math.PI / 2],
      [0, Math.PI],
      [0, -Math.PI / 2],
      [-Math.PI / 2, 0],
    ].map(([tip, turn]) =>
      place(new TorusGeometry(0.13, 0.014, 8, 32).translate(0, 0, 0.312), [0, 0, 0], [tip, turn, 0])
        .rotateY(0.45)
        .translate(x, 0.52, z),
    ),
  )
}

// the dotted line from the button to the door
export function createDots() {
  const [x, , z] = BUTTON
  const wallZ = ROOM.back + 0.012
  const corners = [
    [x + 0.85, 0.012, z],
    [3.28, 0.012, z],
    [3.28, 0.012, wallZ],
    [3.28, 2.42, wallZ],
    [4.2, 2.42, wallZ],
  ]
  const dots = []
  for (let i = 0; i < corners.length - 1; i++) {
    const [a, b] = [new Vector3(...corners[i]), new Vector3(...corners[i + 1])]
    const count = Math.max(1, Math.round(a.distanceTo(b) / 0.085))
    const up = i > 1
    for (let j = 0; j < count; j++) {
      const { x: dx, y: dy, z: dz } = a.clone().lerp(b, j / count)
      dots.push(box(up ? [0.042, 0.042, 0.006] : [0.042, 0.006, 0.042], [dx, dy, dz]))
    }
  }
  return join(dots)
}

function createLaserStands() {
  const [x, y, z] = EMITTER
  const receiver = [-ROOM.side + 0.08, y, PORTALS[1].position[2]]
  return [
    paint(
      '#4e555c',
      box([0.34, 0.06, 0.34], [x, 0.03, z]),
      rod([x, 0, z], [x, y - 0.12, z], 0.04, 10),
      box([0.24, 0.24, 0.36], [x, y, z + 0.1]),
      place(new CylinderGeometry(0.26, 0.3, 0.12, 28), receiver, [0, 0, -Math.PI / 2]),
    ),
    paint(
      '#d8dde0',
      place(
        new TorusGeometry(0.17, 0.03, 8, 28),
        [receiver[0] + 0.07, y, receiver[2]],
        [0, Math.PI / 2, 0],
      ),
    ),
  ]
}

// it goes into the blue portal and comes out of the orange one
export function createLaser() {
  const [x, y, z] = EMITTER
  const exit = PORTALS[1].position
  const drop = y - PORTALS[0].position[1]
  return join([
    rod([x, y, z - 0.08], [x, y, ROOM.back], 0.011, 6),
    rod([exit[0], exit[1] + drop, exit[2]], [-ROOM.side + 0.14, exit[1] + drop, exit[2]], 0.011, 6),
    ball(0.05, [-ROOM.side + 0.15, y, exit[2]]),
  ])
}

export const WINDOW = { position: [0, 3.85, ROOM.back - 0.12], size: [2.16, 1.06] }

// someone is watching from behind the frosted glass
function createWindow() {
  const [x, y, z] = WINDOW.position
  return [
    paint(
      '#6c747c',
      ...[-1, 0, 1].map((s) => box([0.05, 1.1, 0.12], [x + s * 1.08, y, z + 0.1])),
      ...[-1, 1].map((s) => box([2.2, 0.05, 0.12], [x, y + s * 0.53, z + 0.1])),
    ),
    paint(
      '#8b99a3',
      ball(0.13, [x + 0.5, y + 0.08, z + 0.02], [1, 1.15, 0.1]),
      ball(0.27, [x + 0.5, y - 0.33, z + 0.02], [1, 0.9, 0.05]),
      box([0.8, 0.05, 0.01], [x - 0.45, y - 0.25, z + 0.02]),
      box([0.36, 0.26, 0.01], [x - 0.55, y - 0.06, z + 0.02]),
    ),
  ]
}

// the ceiling would put the whole room in the shade, so the shell casts no shadows
export const createShell = () =>
  join([...createRoom(), ...createCeiling(), ...createPit(), ...createDoor(), ...createWindow()])

export const createProps = () =>
  join([
    createCables(),
    ...createChartArm(),
    ...createNiche(),
    ...createButton(),
    ...createLaserStands(),
  ])

// lamps in the ceiling, the lift and the niche
export function createLights() {
  const { back, top } = ROOM
  return join([
    ...range(6, (i) => i).flatMap((i) =>
      [-2.2, 2.2].map((x) => box([1.9, 0.04, 0.5], [x, top - 0.03, back + 1.4 + i * 2])),
    ),
    box([1.6, 0.03, 1.2], [4.4, 2.16, back - 1.4]),
    box([0.8, 0.02, 0.12], [NICHE[0], NICHE[1] + 0.52, back - 0.2]),
  ])
}

// a rounded white pod with one eye, which looks along +z
export const POD = [-2.75, 3.85, ROOM.back + 0.45]
export function createPod() {
  const shape = new Shape()
  shape.absellipse(0, 0, 0.17, 0.27, 0, Math.PI * 2)
  return join([
    paint(
      '#f3f5f6',
      new ExtrudeGeometry(shape, { depth: 0.3, bevelSize: 0.03, bevelThickness: 0.05 }).translate(
        0,
        0,
        -0.2,
      ),
    ),
    paint(
      '#1a1c1f',
      place(new CylinderGeometry(0.1, 0.12, 0.1, 28), [0, 0, 0.15], [Math.PI / 2, 0, 0]),
    ),
  ])
}
export const createPodArm = () =>
  paint(
    STEEL,
    rod([POD[0], POD[1], ROOM.back - 0.05], [POD[0], POD[1], POD[2] - 0.1], 0.04, 8),
    place(
      new CylinderGeometry(0.13, 0.13, 0.05, 20),
      [POD[0], POD[1], ROOM.back + 0.03],
      [Math.PI / 2, 0, 0],
    ),
  )
export const createPodEye = () => new SphereGeometry(0.055, 18, 12).translate(0, 0, 0.18)
