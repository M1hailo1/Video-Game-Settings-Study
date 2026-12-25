import {
  BoxGeometry,
  BufferAttribute,
  CapsuleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  Shape,
  SphereGeometry,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { createRandom } from '../difficulty/fight.js'
import { atlasUv } from './textures.js'

export const ROAD = 4.2 // half the width
const WALK = 7.2 // where the buildings start
const KERB = 0.15
export const HOOK = [0, 5.6, -0.5] // the hero's web hangs from here

// everything ends up in one mesh with one picture, so rays can read the same data as triangles
function createBuilder() {
  const parts = []
  const add = (
    geometry,
    color,
    { at = [0, 0, 0], turn = [0, 0, 0], cell, glow = 0, scale } = {},
  ) => {
    const count = geometry.attributes.position.count
    const matrix = new Matrix4().compose(
      new Vector3(...at),
      new Quaternion().setFromEuler(new Euler(...turn)),
      new Vector3(...(scale ?? [1, 1, 1])),
    )
    geometry.applyMatrix4(matrix)
    if (!geometry.index) geometry.setIndex([...Array(count).keys()])
    const { uv } = geometry.attributes
    const { r, g, b } = new Color(color)
    const paint = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      paint.set([r, g, b, glow], i * 4)
      uv.setXY(i, ...atlasUv(cell ?? 'plain', cell ? uv.getX(i) : 0.5, cell ? uv.getY(i) : 0.5))
    }
    geometry.setAttribute('paint', new BufferAttribute(paint, 4))
    parts.push(geometry)
  }
  const box = (size, color, at, options) => add(new BoxGeometry(...size), color, { at, ...options })
  const tube = (radius, height, color, at, options) =>
    add(new CylinderGeometry(radius, radius, height, 16), color, { at, ...options })
  const sign = (size, cell, at, options) =>
    add(new PlaneGeometry(...size), '#ffffff', { at, cell, ...options })
  const limb = (from, to, radius, color) => {
    const a = new Vector3(...from)
    const along = new Vector3(...to).sub(a)
    const geometry = new CapsuleGeometry(radius, along.length(), 6, 14)
    geometry.applyQuaternion(
      new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), along.clone().normalize()),
    )
    add(geometry, color, { at: a.addScaledVector(along, 0.5).toArray() })
  }
  const finish = () => {
    const merged = mergeGeometries(parts)
    parts.forEach((part) => part.dispose())
    return merged
  }
  return { add, box, tube, sign, limb, finish }
}

const SHOPS = ['#ffffff', '#ffd0b8', '#bcd2ff', '#e6f0c4', '#f2c4c4']
const FACADES = ['#c98a72', '#d8c3a4', '#b5705c', '#c9b8a6', '#d39c7e', '#b8a48f']

function buildings({ add, box, tube }, random) {
  for (const side of [-1, 1]) {
    let z = 14
    for (let i = 0; i < 9; i++) {
      const bays = 2 + Math.floor(random() * 3)
      const floors = 3 + Math.floor(random() * 3) + (i > 4 ? 2 : 0)
      const width = bays * 2.6
      const ground = 3.6
      const height = ground + floors * 3
      const color = FACADES[Math.floor(random() * FACADES.length)]
      const kind = random() < 0.6 ? 'brick' : 'stone'
      const middle = z - width / 2
      const shop = SHOPS[Math.floor(random() * SHOPS.length)]
      const turn = [0, (-side * Math.PI) / 2, 0]
      box([8, height, width - 0.04], color, [side * (WALK + 4), height / 2, middle])
      for (let bay = 0; bay < bays; bay++) {
        const at = z - (bay + 0.5) * 2.6
        const x = side * (WALK - 0.02)
        add(new PlaneGeometry(2.6, ground - 0.7), shop, {
          at: [x, KERB + 1.45, at],
          turn,
          cell: side < 0 && Math.abs(at + 2.2) < 2.6 ? 'pizzeria' : 'store',
          glow: 0.5,
        })
        for (let floor = 0; floor < floors; floor++) {
          const lit = random() < 0.3
          add(new PlaneGeometry(2.6, 3), color, {
            at: [x, ground + 1.5 + floor * 3, at],
            turn,
            cell: lit ? `${kind}Lit` : kind,
            glow: lit ? 0.35 : 0,
          })
        }
      }
      box([0.5, 0.3, width], '#d9cdba', [side * (WALK - 0.1), height, middle])
      box([0.3, 0.22, width], '#cfc2ae', [side * (WALK - 0.05), ground - 0.1, middle])
      if (i % 3 === 1) waterTower({ add, tube }, [side * (WALK + 1.6), height, middle])
      if (i % 2 === 0) fireEscape(box, side, middle, ground, floors)
      z -= width
    }
  }
  // the street ends with towers in the haze
  for (let i = 0; i < 13; i++) {
    const height = 16 + random() * 30
    const x = (i - 6) * 5
    box([4.6, height, 4], random() < 0.5 ? '#a9b0ba' : '#b9b3b2', [
      x,
      height / 2,
      -78 - random() * 8,
    ])
  }
}

function waterTower({ add, tube }, [x, y, z]) {
  for (const [dx, dz] of [
    [-0.7, -0.7],
    [0.7, -0.7],
    [-0.7, 0.7],
    [0.7, 0.7],
  ]) {
    tube(0.06, 1.6, '#4a4440', [x + dx, y + 0.8, z + dz])
  }
  tube(1.2, 2, '#8a6248', [x, y + 2.6, z])
  add(new ConeGeometry(1.35, 0.9, 20), '#5d5550', { at: [x, y + 4.05, z] })
}

function fireEscape(box, side, z, ground, floors) {
  const x = side * (WALK - 0.55)
  for (let floor = 0; floor < floors; floor++) {
    const y = ground + 0.45 + floor * 3
    box([1, 0.06, 2.4], '#33302f', [x, y, z])
    for (const rail of [0.45, 0.85]) {
      box([0.04, 0.04, 2.4], '#33302f', [x - side * 0.48, y + rail, z])
    }
    for (const post of [-1.18, -0.4, 0.4, 1.18]) {
      box([0.04, 0.85, 0.04], '#33302f', [x - side * 0.48, y + 0.42, z + post])
    }
    if (floor === 0) continue
    box([0.4, 0.06, 3.5], '#33302f', [x, y - 1.5, z], { turn: [floor % 2 ? 1.05 : -1.05, 0, 0] })
  }
}

function taxi({ add, box, tube, sign }, x, z) {
  const body = new Shape()
  body.moveTo(-2.25, 0.32)
  body.lineTo(2.2, 0.32)
  body.lineTo(2.28, 0.72)
  body.quadraticCurveTo(2.2, 0.95, 1.15, 1)
  body.lineTo(-1.75, 1.02)
  body.quadraticCurveTo(-2.3, 1, -2.3, 0.7)
  const cabin = new Shape()
  cabin.moveTo(-1.6, 0.98)
  cabin.lineTo(-1.1, 1.5)
  cabin.lineTo(0.35, 1.52)
  cabin.lineTo(1.1, 0.98)
  const bevel = { bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 10 }
  const lengthwise = { turn: [0, -Math.PI / 2, 0] }
  add(new ExtrudeGeometry(body, { depth: 1.62, ...bevel }), '#f2b417', {
    at: [x + 0.81, 0, z],
    ...lengthwise,
  })
  add(new ExtrudeGeometry(cabin, { depth: 1.36, ...bevel }), '#2b3640', {
    at: [x + 0.68, 0, z],
    ...lengthwise,
  })
  box([1.44, 0.06, 1.5], '#f2b417', [x, 1.59, z - 0.37])
  for (const side of [-1, 1]) {
    box([0.05, 0.56, 0.09], '#f2b417', [x + side * 0.76, 1.27, z - 0.4])
    sign([1.1, 0.42], 'taxi', [x + side * 0.905, 0.7, z - 0.35], {
      turn: [0, (side * Math.PI) / 2, 0],
    })
    for (const wheel of [-1.4, 1.4]) {
      const axle = { turn: [0, 0, Math.PI / 2] }
      tube(0.34, 0.24, '#1d1e20', [x + side * 0.8, 0.34, z + wheel], axle)
      tube(0.19, 0.26, '#c5c9cc', [x + side * 0.8, 0.34, z + wheel], axle)
    }
    box([0.34, 0.17, 0.05], '#fff3cf', [x + side * 0.6, 0.76, z + 2.32], { glow: 2 })
    box([0.3, 0.16, 0.05], '#c8241c', [x + side * 0.6, 0.78, z - 2.36], { glow: 0.6 })
  }
  box([0.95, 0.2, 0.05], '#25282b', [x, 0.62, z + 2.33])
  box([1.75, 0.14, 0.12], '#c5c9cc', [x, 0.4, z + 2.34])
  box([0.62, 0.24, 0.22], '#ffffff', [x, 1.73, z - 0.3])
  sign([0.6, 0.22], 'taxi', [x, 1.73, z - 0.185], { glow: 1.6 })
}

function sidewalkThings({ add, box, tube, sign }) {
  // hydrant
  tube(0.13, 0.55, '#c8362c', [4.75, KERB + 0.28, 2.4])
  add(new SphereGeometry(0.15, 16, 12), '#c8362c', { at: [4.75, KERB + 0.57, 2.4] })
  tube(0.07, 0.42, '#e0b23c', [4.75, KERB + 0.38, 2.4], { turn: [0, 0, Math.PI / 2] })
  tube(0.19, 0.06, '#a82a22', [4.75, KERB + 0.04, 2.4])

  // newspaper box
  box([0.62, 0.95, 0.5], '#2f63a8', [-4.75, KERB + 0.67, 1.6], { turn: [0, 0.7, 0] })
  box([0.5, 0.2, 0.36], '#23466f', [-4.75, KERB + 0.1, 1.6], { turn: [0, 0.7, 0] })
  sign([0.52, 0.6], 'paper', [-4.583, KERB + 0.8, 1.798], { turn: [0, 0.7, 0], glow: 0.25 })

  // pizza place
  sign([4.4, 0.8], 'pizza', [-WALK + 0.42, 3.5, -2.2], { turn: [0, Math.PI / 2, 0], glow: 0.9 })
  box([0.38, 0.9, 4.5], '#7e1714', [-WALK + 0.2, 3.5, -2.2])
  for (let i = 0; i < 9; i++) {
    box([1.2, 0.05, 0.5], i % 2 ? '#f3ead8' : '#b32a24', [-WALK + 0.55, 2.82, -4.2 + i * 0.5], {
      turn: [0, 0, -0.42],
    })
  }

  // traffic light with a long arm, the web is tied to it
  tube(0.1, 6, '#4b5452', [4.7, 3, HOOK[2]])
  tube(0.06, 6.7, '#4b5452', [1.4, HOOK[1] + 0.05, HOOK[2]], { turn: [0, 0, Math.PI / 2] })
  box([0.4, 1.15, 0.34], '#d9a520', [2.2, HOOK[1] - 0.65, HOOK[2]])
  ;['#ff3b2c', '#5a4413', '#143d24'].forEach((color, i) =>
    add(new SphereGeometry(0.13, 16, 12), color, {
      at: [2.2, HOOK[1] - 0.3 - i * 0.35, HOOK[2] + 0.13],
      glow: i ? 0 : 4,
    }),
  )

  for (const [x, z] of [
    [-4.7, -9],
    [4.7, -15],
    [-4.7, -23],
  ]) {
    tube(0.07, 5.4, '#3c4543', [x, 2.7, z])
    tube(0.04, 1.4, '#3c4543', [x * 0.86, 5.3, z], { turn: [0, 0, Math.PI / 2] })
    box([0.55, 0.12, 0.26], '#ffe3ae', [x * 0.74, 5.24, z], { glow: 2.5 })
  }

  for (const [x, z, size] of [
    [5.1, -3.2, 0.36],
    [5.6, -3.4, 0.42],
    [5.3, -3.9, 0.34],
  ]) {
    add(new SphereGeometry(size, 16, 12), '#2a2c30', {
      at: [x, KERB + size * 0.75, z],
      scale: [1, 0.85, 1],
    })
  }
}

export function createCity() {
  const builder = createBuilder()
  const random = createRandom(27)
  for (const side of [-1, 1]) {
    const width = WALK - ROAD
    const x = side * (ROAD + width / 2 + 0.1)
    builder.box([width - 0.2, KERB, 96], '#a3a19c', [x, KERB / 2, -34])
    builder.box([0.2, KERB + 0.01, 96], '#c0beb8', [side * (ROAD + 0.1), KERB / 2, -34])
  }
  buildings(builder, random)
  taxi(builder, -2.55, -3.4)
  taxi(builder, -2.4, -19)
  sidewalkThings(builder)
  return builder.finish()
}

const RED = '#c71f26'
const BLUE = '#2450a4'

// built standing on his feet around the hips, then flipped so that he hangs head down
export function createHero() {
  const { add, limb, tube, finish } = createBuilder()
  limb([0, 0.06, 0], [0, 0.42, 0], 0.17, RED)
  limb([0, 0.02, 0], [0, 0.1, 0], 0.165, BLUE)
  add(new SphereGeometry(0.155, 28, 20), RED, { at: [0, 0.8, 0.02], scale: [0.88, 1.12, 0.96] })
  limb([0, 0.58, 0], [0, 0.66, 0], 0.07, RED)
  for (const side of [-1, 1]) {
    limb([side * 0.2, 0.46, 0], [side * 0.36, 0.2, 0.1], 0.062, BLUE)
    limb([side * 0.36, 0.2, 0.1], [side * 0.05, -0.12 - side * 0.09, 0.27], 0.053, RED)
    limb([side * 0.1, 0, 0], [side * 0.46, -0.24, 0.12], 0.095, BLUE)
    limb([side * 0.46, -0.24, 0.12], [side * 0.2, -0.42, 0.06], 0.075, BLUE)
    limb([side * 0.3, -0.35, 0.08], [side * 0.05, -0.55, 0.03], 0.077, RED)
    const eye = { turn: [-0.05, side * 0.42, side * -0.45] }
    add(new SphereGeometry(0.06, 16, 12), '#101114', {
      at: [side * 0.058, 0.815, 0.142],
      scale: [0.92, 1.2, 0.4],
      ...eye,
    })
    add(new SphereGeometry(0.045, 16, 12), '#ffffff', {
      at: [side * 0.06, 0.815, 0.155],
      scale: [0.92, 1.2, 0.4],
      glow: 0.4,
      ...eye,
    })
  }
  const scale = 1.4
  const thread = 1.75
  tube(0.012, thread + 0.4, '#f4f4f4', [0, -0.55 - thread / 2 + 0.2, 0.12], { glow: 0.3 })
  const geometry = finish()
  geometry.scale(scale, scale, scale)
  geometry.rotateZ(Math.PI)
  geometry.translate(0, -(thread + 0.55) * scale, 0)
  return geometry
}
