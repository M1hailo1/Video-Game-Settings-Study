import {
  BufferAttribute,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
} from 'three'
import { ball, bone, box, join, place } from '../demos/volumetrics/shapes.js'
import { heightAt, TRACK } from './terrain.js'

const HALF_TURN = Math.PI / 2

export function mesh(geometry, material, shadows = true) {
  const made = new Mesh(geometry, material)
  made.castShadow = made.receiveShadow = shadows
  return made
}

const matte = (color, roughness = 0.8, metalness = 0) =>
  new MeshStandardMaterial({ color, roughness, metalness })

export const glowing = (color, strength) =>
  new MeshStandardMaterial({ color: 'black', emissive: color, emissiveIntensity: strength })

const rod = (radius, length, position, rotation, sides = 14) =>
  place(new CylinderGeometry(radius, radius, length, sides), position, rotation)

// texture coordinates in metres, so every plank is equally wide on every box
function plank(size, position, rotation, tile = 2) {
  const geometry = box(size, [0, 0, 0])
  const { position: at, normal, uv } = geometry.attributes
  for (let i = 0; i < at.count; i++) {
    const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)]
    if (Math.abs(normal.getY(i)) > 0.5) uv.setXY(i, x / tile, z / tile)
    else if (Math.abs(normal.getX(i)) > 0.5) uv.setXY(i, z / tile, y / tile)
    else uv.setXY(i, x / tile, y / tile)
  }
  return place(geometry, position, rotation)
}

export function createViaduct(stone) {
  const [bay, arch, spring] = [13, 5, 1.2]
  const shape = new Shape()
  const half = 4 * bay
  shape.moveTo(-half, -4)
  for (let i = -4; i < 4; i++) {
    const middle = (i + 0.5) * bay
    shape.lineTo(middle - arch, -4)
    shape.lineTo(middle - arch, spring)
    shape.absarc(middle, spring, arch, Math.PI, 0, true)
    shape.lineTo(middle + arch, -4)
  }
  shape.lineTo(half, -4)
  shape.lineTo(half, TRACK.y - 0.4)
  shape.lineTo(-half, TRACK.y - 0.4)
  const body = new ExtrudeGeometry(shape, { depth: 4, bevelEnabled: false, curveSegments: 20 })
  const { uv } = body.attributes
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 4)
  body.translate(0, 0, -2)

  const group = new Group()
  const walls = [-1, 1].flatMap((side) => [
    plank([half * 2, 0.8, 0.35], [0, TRACK.y + 0.1, side * 2.05], undefined, 4),
    plank([half * 2, 0.25, 0.6], [0, TRACK.y - 0.35, side * 2.15], undefined, 4),
  ])
  const rails = [-0.4, 0.4].map((z) => box([half * 2, 0.12, 0.08], [0, TRACK.y + 0.02, z]))
  group.add(
    mesh(join([body, ...walls]), stone),
    mesh(join(rails), matte('#6d6a68', 0.35, 0.9), false),
  )
  group.position.z = TRACK.z
  return group
}

const PAINT = {
  black: matte('#1b1d20', 0.42, 0.35),
  red: matte('#a3231c', 0.5),
  green: matte('#27503a', 0.55),
  cream: matte('#d8c9a0', 0.6),
  brass: matte('#c79a3f', 0.28, 0.9),
}

const wheels = (xs, radius) => {
  const pieces = xs.flatMap((x) =>
    [-0.62, 0.62].flatMap((z) => [
      place(new TorusGeometry(radius - 0.05, 0.06, 6, 20), [x, radius, z]),
      ...[0, 1, 2].map((i) =>
        box([radius * 1.8, 0.06, 0.05], [x, radius, z], [0, 0, (i * Math.PI) / 3]),
      ),
    ]),
  )
  return mesh(join(pieces), PAINT.red)
}

// Ćira, the narrow gauge engine of the 83 series that ran across Šargan. It faces +x
function createEngine() {
  const engine = new Group()
  const black = [
    rod(0.72, 4.2, [1.1, 1.9, 0], [0, 0, HALF_TURN], 22),
    rod(0.78, 0.5, [3.1, 1.9, 0], [0, 0, HALF_TURN], 22),
    place(new CylinderGeometry(0.34, 0.2, 1, 16), [2.9, 3, 0]),
    place(new CylinderGeometry(0.42, 0.34, 0.2, 16), [2.9, 3.55, 0]),
    box([5.6, 0.16, 1.9], [0.7, 1.1, 0]),
    box([1.7, 0.7, 0.35], [0.6, 1.5, 0.95]),
    box([1.7, 0.7, 0.35], [0.6, 1.5, -0.95]),
    box([0.8, 0.5, 0.5], [2.9, 0.75, 0.85]),
    box([0.8, 0.5, 0.5], [2.9, 0.75, -0.85]),
    // cab
    box([1.9, 1.15, 0.08], [-1.9, 1.75, 0.95]),
    box([1.9, 1.15, 0.08], [-1.9, 1.75, -0.95]),
    box([0.08, 1.9, 1.9], [-0.98, 2.1, 0]),
    ...[-2.8, -1.9, -1].flatMap((x) =>
      [-0.95, 0.95].map((z) => box([0.1, 0.9, 0.08], [x, 2.7, z])),
    ),
    box([2.3, 0.12, 2.2], [-1.9, 3.2, 0]),
    // tender
    box([2.6, 1.5, 1.8], [-4.6, 1.75, 0]),
    box([2.8, 0.16, 1.9], [-4.6, 0.95, 0]),
  ]
  const brass = [
    place(new SphereGeometry(0.3, 16, 10), [0.9, 2.75, 0]),
    place(new SphereGeometry(0.24, 16, 10), [1.8, 2.7, 0]),
    ...[-0.4, 0.5, 1.4, 2.3].map((x) => rod(0.735, 0.06, [x, 1.9, 0], [0, 0, HALF_TURN], 22)),
    rod(0.2, 0.2, [3.4, 2.75, 0], [0, 0, HALF_TURN]),
  ]
  engine.add(
    mesh(join(black), PAINT.black),
    mesh(join(brass), PAINT.brass),
    mesh(box([0.14, 0.34, 2], [3.45, 0.95, 0]), PAINT.red),
    mesh(
      place(new IcosahedronGeometry(0.9, 1), [-4.6, 2.3, 0], undefined, [1.3, 0.5, 0.85]),
      PAINT.black,
    ),
    wheels([-1.4, -0.2, 1, 2.2], 0.55),
    wheels([-5.4, -3.8], 0.42),
  )
  return engine
}

function createWagon(lit, body) {
  const wagon = new Group()
  const windows = [-2.2, -1.1, 0, 1.1, 2.2].flatMap((x) =>
    [-1.02, 1.02].map((z) => box([0.72, 0.72, 0.04], [x, 2.05, z])),
  )
  wagon.add(
    mesh(box([6.6, 1.1, 2], [0, 1.35, 0]), body),
    mesh(box([6.6, 1, 2], [0, 2.4, 0]), PAINT.cream),
    mesh(
      join([
        place(
          new CylinderGeometry(1.25, 1.25, 6.9, 20, 1, false, 0, Math.PI),
          [0, 2.55, 0],
          [HALF_TURN, HALF_TURN, 0],
          [1, 1, 0.42],
        ),
        box([6.8, 0.14, 1.8], [0, 0.75, 0]),
      ]),
      PAINT.black,
    ),
    mesh(join(windows), lit, false),
    wheels([-2.3, 2.3], 0.4),
  )
  return wagon
}

export const TRAIN_LENGTH = 34
export const CHIMNEY = [2.9, 3.8]
export function createTrain(windowLight, lamp) {
  const train = new Group()
  const engine = createEngine()
  engine.add(mesh(ball(0.19, [3.55, 2.75, 0]), lamp, false))
  train.add(engine)
  for (let i = 0; i < 3; i++) {
    const wagon = createWagon(windowLight, i % 2 ? PAINT.red : PAINT.green)
    wagon.position.x = -9.8 - i * 7.3
    train.add(wagon)
  }
  train.position.set(0, TRACK.y + 0.08, TRACK.z)
  return train
}

export function createCabin(logs, roof, stone, windowLight) {
  const cabin = new Group()
  const [w, h, d] = [6, 2.7, 5]
  const gable = new Shape()
  gable.moveTo(-d / 2, 0)
  gable.lineTo(d / 2, 0)
  gable.lineTo(0, 2)
  const gables = [-1, 1].map((side) => {
    const wall = new ExtrudeGeometry(gable, { depth: 0.2, bevelEnabled: false })
    const { uv } = wall.attributes
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2)
    return place(wall, [side * (w / 2 - 0.1) - 0.1, h, 0], [0, HALF_TURN, 0])
  })
  const slope = Math.atan2(2, d / 2)
  const roofs = [-1, 1].map((side) =>
    plank([w + 1.4, 0.16, 4.1], [0, h + 0.92, side * 1.5], [side * slope, 0, 0], 2.4),
  )
  const frames = []
  const glass = []
  const dark = matte('#4a3322')
  const addWindow = (x, z, along) => {
    const at = (a, y, out) => (along ? [x + out, y, z + a] : [x + a, y, z + out])
    const size = (a, b, c) => (along ? [c, b, a] : [a, b, c])
    glass.push(box(size(1, 1, 0.04), at(0, 1.6, 0.03)))
    for (const edge of [-0.55, 0, 0.55]) frames.push(box(size(0.09, 1.2, 0.1), at(edge, 1.6, 0.05)))
    for (const y of [1.05, 1.6, 2.15]) frames.push(box(size(1.2, 0.09, 0.1), at(0, y, 0.05)))
  }
  addWindow(w / 2, -1.3, true)
  addWindow(w / 2, 1.5, true)
  addWindow(-1.4, d / 2, false)
  addWindow(1.4, d / 2, false)
  const porch = [
    plank([2.2, 0.2, d], [w / 2 + 1.1, 0.1, 0]),
    ...[-2.3, 2.3].map((z) => plank([0.18, 2.7, 0.18], [w / 2 + 2, 1.4, z])),
    ...[-1.7, 1.7].map((z) => plank([0.1, 0.1, 1.3], [w / 2 + 2, 0.95, z])),
  ]
  cabin.add(
    mesh(join([plank([w, h, d], [0, h / 2, 0]), ...gables, ...porch]), logs),
    mesh(
      join([...roofs, plank([2.4, 0.12, d + 0.6], [w / 2 + 1.1, h + 0.16, 0], [0, 0, -0.16], 2.4)]),
      roof,
    ),
    mesh(plank([0.9, 2.6, 0.9], [-1.3, h + 2, -1], undefined, 2), stone),
    mesh(join([...frames, box([0.08, 2, 0.95], [w / 2 + 0.03, 1.2, 0.1])]), dark),
    mesh(join(glass), windowLight, false),
  )
  return cabin
}

export const DOCK = { x: 0.5, from: 1.2, to: -13, width: 2.4, y: 0.62 }
export function createDock(planks) {
  const { x, from, to, width, y } = DOCK
  const length = from - to
  const middle = (from + to) / 2
  const pieces = [plank([width, 0.12, length], [x, y, middle], undefined, 2)]
  // the wide end where people fish
  pieces.push(plank([5, 0.12, 2.6], [x, y + 0.01, to - 1], undefined, 2))
  for (let z = from - 1; z > to; z -= 2.6) {
    for (const side of [-1, 1]) pieces.push(plank([0.2, 3.4, 0.2], [x + side * 1.15, y - 1.3, z]))
  }
  for (const side of [-1, 1])
    pieces.push(plank([0.22, 4, 0.22], [x + side * 2.4, y - 1.1, to - 2.1]))
  return mesh(join(pieces), planks)
}

export function createLantern(light) {
  const lantern = new Group()
  lantern.add(
    mesh(
      join([
        box([0.1, 2.3, 0.1], [0, 1.15, 0]),
        box([0.5, 0.07, 0.07], [0.22, 2.25, 0]),
        place(new ConeGeometry(0.17, 0.14, 6), [0.42, 2.12, 0]),
        rod(0.12, 0.04, [0.42, 1.76, 0]),
      ]),
      matte('#26221f', 0.6, 0.4),
    ),
    mesh(rod(0.09, 0.26, [0.42, 1.92, 0]), light, false),
  )
  return lantern
}

export function createBoat() {
  const points = []
  const indices = []
  const sections = 13
  for (let i = 0; i < sections; i++) {
    const t = i / (sections - 1)
    const wide = 0.72 * Math.sin(Math.PI * Math.min(0.97, t * 0.88 + 0.1)) ** 0.6
    const lift = 0.35 * (t - 0.4) ** 2
    for (const [across, up] of [
      [-1, 0.5],
      [-0.72, 0.1],
      [0, 0],
      [0.72, 0.1],
      [1, 0.5],
    ]) {
      points.push((t - 0.5) * 3.6, up + lift, across * wide)
    }
    if (!i) continue
    for (let j = 0; j < 4; j++) {
      const [a, b] = [(i - 1) * 5 + j, i * 5 + j]
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const hull = new BufferGeometry()
  hull.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  hull.setIndex(indices)
  hull.computeVertexNormals()
  const shell = matte('#2f6f7a', 0.55)
  shell.side = 2
  const boat = new Group()
  boat.add(
    mesh(hull, shell),
    mesh(
      join([
        box([0.3, 0.05, 1.2], [-0.5, 0.36, 0]),
        box([0.3, 0.05, 1.2], [0.6, 0.36, 0]),
        ...bone([-1, 0.45, -0.75], [1.2, 0.55, 0.35], 0.03),
        box([0.45, 0.03, 0.16], [1.35, 0.56, 0.42], [0, -0.45, 0]),
      ]),
      matte('#a07a4c'),
    ),
  )
  return boat
}

export function createCamp(flame) {
  const camp = new Group()
  const stones = Array.from({ length: 11 }, (_, i) => {
    const angle = (i / 11) * Math.PI * 2
    const size = 0.15 + ((i * 7) % 5) * 0.018
    return place(
      new IcosahedronGeometry(size, 1),
      [Math.cos(angle) * 0.72, 0.07, Math.sin(angle) * 0.72],
      [i, i * 2, 0],
    )
  })
  const logs = [0, 1, 2, 3, 4].flatMap((i) => {
    const angle = (i / 5) * Math.PI * 2
    return bone(
      [Math.cos(angle) * 0.5, 0.08, Math.sin(angle) * 0.5],
      [Math.cos(angle + 0.4) * 0.06, 0.55, Math.sin(angle + 0.4) * 0.06],
      0.06,
    )
  })
  const seats = [
    rod(0.25, 2.1, [-0.2, 0.24, 2], [0, 0.15, HALF_TURN]),
    rod(0.24, 1.9, [2.2, 0.24, 0.3], [HALF_TURN, 0, 0.1]),
  ]
  const flames = Array.from({ length: 5 }, (_, i) => {
    const angle = i * 2.4
    const reach = i ? 0.17 : 0
    const cone = new ConeGeometry(i ? 0.13 : 0.2, i ? 0.6 : 1, 7, 3)
    cone.translate(0, i ? 0.3 : 0.5, 0)
    const made = mesh(cone, flame, false)
    made.position.set(Math.cos(angle) * reach, 0.12, Math.sin(angle) * reach)
    return made
  })
  camp.add(
    mesh(join(stones), matte('#77716a', 0.9)),
    mesh(join(logs), matte('#2d211a', 0.95)),
    mesh(join(seats), matte('#6b4b32', 0.9)),
    ...flames,
  )
  return { camp, flames }
}

// a šarplaninac asleep by the fire
export function createDog() {
  const dog = new Group()
  const fur = matte('#7b7268', 1)
  const dark = matte('#4b453f', 1)
  const body = mesh(
    join([
      ball(0.34, [0, 0.24, 0], [1.55, 0.78, 1]),
      ball(0.27, [0.42, 0.25, 0.05], [1, 0.95, 1.05]),
      ball(0.19, [0.72, 0.17, 0.2], [1.1, 0.85, 0.95]),
      ball(0.1, [0.88, 0.11, 0.27], [1.3, 0.7, 0.8]),
      ...bone([0.45, 0.1, 0.25], [0.95, 0.06, 0.02], 0.075, 0.06),
      ...bone([-0.35, 0.12, 0.25], [0.05, 0.06, 0.42], 0.1, 0.06),
      ...bone([-0.5, 0.15, -0.05], [-0.55, 0.08, 0.42], 0.09, 0.06),
    ]),
    fur,
  )
  dog.add(
    body,
    mesh(
      join([
        ball(0.08, [0.66, 0.3, 0.33], [0.7, 1.1, 0.5]),
        ball(0.08, [0.7, 0.3, 0.06], [0.7, 1.1, 0.5]),
        ball(0.035, [1, 0.12, 0.31]),
      ]),
      dark,
    ),
  )
  return { dog, body }
}

export const BULBS = { from: [-4.6, 3.3, 5.2], to: [3.4, 3.6, 0.6], count: 17 }
export function createBulbs(colors) {
  const { from, to, count } = BULBS
  const group = new Group()
  const spot = (t) => [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * 0.9,
    from[2] + (to[2] - from[2]) * t,
  ]
  const wire = Array.from(
    { length: 24 },
    (_, i) => bone(spot(i / 24), spot((i + 1) / 24), 0.012)[0],
  )
  const ground = heightAt(to[0], to[2])
  group.add(
    mesh(
      join([
        ...wire,
        box([0.12, to[1] - ground + 0.2, 0.12], [to[0], (to[1] + ground) / 2, to[2]]),
      ]),
      matte('#2a2522'),
    ),
  )
  colors.forEach((material, k) => {
    const bulbs = []
    for (let i = k; i < count; i += colors.length) {
      const [x, y, z] = spot((i + 0.5) / count)
      bulbs.push(place(new SphereGeometry(0.075, 12, 8), [x, y - 0.1, z]))
    }
    group.add(mesh(join(bulbs), material, false))
  })
  return group
}

export function createTuft() {
  const points = []
  const colors = []
  for (let i = 0; i < 5; i++) {
    const angle = i * 2.51
    const [x, z] = [Math.cos(angle) * 0.07, Math.sin(angle) * 0.07]
    const [sx, sz] = [-Math.sin(angle) * 0.016, Math.cos(angle) * 0.016]
    const tall = 0.15 + ((i * 3) % 5) * 0.03
    points.push(x - sx, 0, z - sz, x + sx, 0, z + sz, x * 2.2, tall, z * 2.2)
    colors.push(0.13, 0.18, 0.05, 0.13, 0.18, 0.05, 0.3, 0.36, 0.12)
  }
  const tuft = new BufferGeometry()
  tuft.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  tuft.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3))
  // lit like the ground it grows from
  const up = new Float32Array(points.length).map((_, i) => (i % 3 === 1 ? 1 : 0))
  tuft.setAttribute('normal', new BufferAttribute(up, 3))
  return tuft
}
