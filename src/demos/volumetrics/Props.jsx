import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Shape,
  TorusGeometry,
  TubeGeometry,
} from 'three'
import { CatmullRomCurve3, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { createRandom } from '../difficulty/fight.js'
import { CAR, GAP, POSTS } from './lights.js'
import { ball, bone, box, join, place, useDispose } from './shapes.js'
import { board, planks } from './textures.js'

const WOOD = '#75604a'
const METAL = '#4a4f57'
const LINES = [
  { z: -5.6, y: 4.3, things: ['sheet', 'shirt', 'towel', 'shirt'] },
  { z: -10.6, y: 4.8, things: ['shirt', 'sheet', 'shirt'] },
]
const DYES = ['#b9b3a6', '#8c4a45', '#5e7488', '#a07c4a', '#7d8a68']

const rounded = (size, radius, position, rotation) =>
  place(new RoundedBoxGeometry(...size, 3, radius), position, rotation)

const wire = (points, radius) =>
  new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), 30, radius, 5)

function Solid({ geometry, color, rough = 0.85, metal = 0, map }) {
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} map={map} />
    </mesh>
  )
}

// planks and poles in the gap cut the moonlight into beams
export function Scaffold() {
  const parts = useMemo(
    () => ({
      poles: join([
        [-0.42, 0.42].flatMap((x) =>
          [-2.1, -0.7, 0.7, 2.1].flatMap((z) => bone([x, 0, z], [x, 6.7, z], 0.04)),
        ),
        [2.4, 4.4, 6.4].flatMap((y) => bone([-0.42, y, -2.3], [-0.42, y, 2.3], 0.03)),
        bone([-0.42, 0.3, -2.1], [-0.42, 4.2, 0.7], 0.028),
        bone([-0.42, 4.4, 0.7], [-0.42, 6.4, -2.1], 0.028),
      ]),
      boards: join(
        [1.95, 3.95, 5.95].flatMap((y, level) =>
          [-0.3, 0, 0.3].map((x, i) =>
            box([0.27, 0.05, 4.7 - ((i + level) % 3) * 0.8], [x, y, (i - level) * 0.18]),
          ),
        ),
      ),
    }),
    [],
  )
  useDispose(parts)
  return (
    <group position={[5, 0, (GAP.from + GAP.to) / 2]}>
      <Solid geometry={parts.poles} color={METAL} rough={0.5} metal={0.5} />
      <Solid geometry={parts.boards} color={WOOD} />
    </group>
  )
}

function shirt() {
  const shape = new Shape()
  const right = [
    [0.1, 0],
    [0.24, -0.03],
    [0.5, -0.3],
    [0.38, -0.42],
    [0.26, -0.27],
    [0.27, -0.85],
  ]
  shape.moveTo(-0.1, 0)
  shape.quadraticCurveTo(0, -0.1, 0.1, 0)
  right.slice(1).forEach(([x, y]) => shape.lineTo(x, y))
  right.toReversed().forEach(([x, y]) => shape.lineTo(-x, y))
  return shape
}

export function Laundry({ night }) {
  const clothRef = useRef([])
  const shape = useMemo(() => shirt(), [])
  const parts = useMemo(
    () => ({
      wires: join([
        LINES.map(({ y, z }) =>
          wire(
            [
              [-3.6, y + 0.3, z],
              [0, y, z],
              [4.5, y + 0.3, z],
            ],
            0.012,
          ),
        ),
        wire(
          [
            [-3.6, 6.9, 0.5],
            [0.5, 6, -1.5],
            [4.5, 7.2, -3],
          ],
          0.016,
        ),
        wire(
          [
            [-3.6, 7.4, -9],
            [0.4, 6.5, -11],
            [4.5, 7.4, -14],
          ],
          0.016,
        ),
      ]),
    }),
    [],
  )
  useDispose(parts)
  useFrame(() => {
    clothRef.current.forEach((cloth, i) => {
      if (!cloth) return
      cloth.rotation.x = Math.sin(night.time * 1.1 + i * 0.9) * 0.1 + 0.05
      cloth.rotation.z = Math.sin(night.time * 0.8 + i * 1.7) * 0.025
    })
  })
  return (
    <>
      <Solid geometry={parts.wires} color="#1c1d20" />
      {LINES.flatMap(({ z, y, things }, line) =>
        things.map((thing, i) => {
          const index = line * LINES[0].things.length + i
          const x = -1.75 + i * 1.25
          return (
            <mesh
              key={`${z} ${x}`}
              ref={(object) => {
                clothRef.current[index] = object
              }}
              position={[x, y + 0.03 + x * x * 0.015, z]}
              castShadow
              receiveShadow
            >
              {thing === 'shirt' ? (
                <shapeGeometry args={[shape]} />
              ) : (
                <boxGeometry
                  args={thing === 'sheet' ? [1.05, 1.25, 0.012] : [0.55, 0.8, 0.012]}
                  onUpdate={(geometry) => {
                    if (geometry.userData.hung) return
                    geometry.userData.hung = true
                    geometry.translate(0, thing === 'sheet' ? -0.625 : -0.4, 0)
                  }}
                />
              )}
              <meshStandardMaterial color={DYES[index % DYES.length]} side={DoubleSide} />
            </mesh>
          )
        }),
      )}
    </>
  )
}

// drawn from the side and pulled out to the width of the car, front is on the right
function profile(points, width, bevel) {
  const shape = new Shape()
  shape.moveTo(...points[0])
  points.slice(1).forEach((point) => shape.lineTo(...point))
  const geometry = new ExtrudeGeometry(shape, {
    depth: width - bevel * 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
  })
  return place(geometry, [width / 2 - bevel, 0, 0], [0, -Math.PI / 2, 0])
}

function carParts() {
  const wheels = [-0.78, 0.78].flatMap((x) => [-1.28, 1.3].map((z) => [x, 0.32, z]))
  const lamps = [-0.62, 0.62]
  const cabin = [
    [-1.55, 0.9],
    [-1.2, 1.38],
    [0.3, 1.4],
    [0.85, 0.92],
  ]
  return {
    body: join([
      profile(
        [
          [-1.95, 0.35],
          [-1.98, 0.82],
          [-1.5, 0.93],
          [0.9, 0.93],
          [1.9, 0.8],
          [1.98, 0.62],
          [1.95, 0.35],
        ],
        1.7,
        0.07,
      ),
      rounded([1.32, 0.07, 1.55], 0.03, [0, 1.44, -0.43]),
      [-0.62, 0.62].flatMap((x) => [
        ...bone([x, 0.95, 0.85], [x * 0.96, 1.42, 0.32], 0.03),
        ...bone([x, 0.95, -0.4], [x * 0.96, 1.42, -0.4], 0.03),
        ...bone([x, 0.95, -1.56], [x * 0.96, 1.42, -1.2], 0.035),
      ]),
      [-0.93, 0.93].map((x) => ball(0.09, [x, 1.02, 0.62], [1, 0.75, 0.6])),
    ]),
    glass: profile(cabin, 1.26, 0.03),
    chrome: join([
      rounded([1.78, 0.13, 0.12], 0.05, [0, 0.42, 2.04]),
      rounded([1.78, 0.13, 0.12], 0.05, [0, 0.42, -2.04]),
      lamps.map((x) => place(new TorusGeometry(0.15, 0.025, 8, 24), [x, 0.7, 2.05])),
      [-0.1, 0, 0.1].map((y) => box([0.72, 0.022, 0.03], [0, 0.7 + y, 2.05])),
      wheels.map(([x, y, z]) =>
        place(new CylinderGeometry(0.17, 0.17, 0.26, 18), [x, y, z], [0, 0, Math.PI / 2]),
      ),
    ]),
    rubber: join([
      wheels.map(([x, y, z]) =>
        place(new TorusGeometry(0.23, 0.1, 12, 26), [x, y, z], [0, Math.PI / 2, 0]),
      ),
      box([1.5, 0.2, 3.7], [0, 0.32, 0]),
    ]),
    lamps: join(lamps.map((x) => ball(0.13, [x, 0.7, 2.03], [1, 1, 0.35]))),
  }
}

export function Car() {
  const parts = useMemo(() => carParts(), [])
  useDispose(parts)
  return (
    <group position={CAR.position} rotation={[0, CAR.turn, 0]}>
      <Solid geometry={parts.body} color="#7e3a30" rough={0.32} metal={0.35} />
      <Solid geometry={parts.glass} color="#0c1118" rough={0.08} metal={0.4} />
      <Solid geometry={parts.chrome} color="#a4a8ad" rough={0.25} metal={0.7} />
      <Solid geometry={parts.rubber} color="#121315" />
      <mesh geometry={parts.lamps}>
        <meshBasicMaterial color={[9, 7, 4.4]} />
      </mesh>
    </group>
  )
}

function shelterParts() {
  const random = createRandom(9)
  const tilt = () => (random() - 0.5) * 0.12
  const bags = []
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 4 - row; i++) {
        const x = side * (2.25 + (i + row * 0.5) * 0.52)
        bags.push(
          ball(
            0.29,
            [x, 0.12 + row * 0.2, -1.5 + tilt()],
            [1, 0.42, 0.62],
            [tilt(), tilt() * 3, tilt()],
          ),
        )
      }
    }
  }
  return {
    bags: join(bags),
    fences: join(
      [-1, 1].flatMap((side) => [
        ...[0.45, 0.83, 1.21].map((y) =>
          rounded([1.95, 0.21, 0.05], 0.015, [side * 3.15, y, -1], [0, 0, tilt()]),
        ),
        ...[-0.75, 0.75].map((x) =>
          box([0.1, 1.5, 0.1], [side * 3.15 + x, 0.75, -1.08], [0, 0, tilt()]),
        ),
      ]),
    ),
    metal: join([
      POSTS.flatMap((x) => [
        ...bone([x, 0, -0.75], [x, 3.2, -0.75], 0.045),
        ...bone([x, 2.7, -0.75], [x * 0.9, 3.17, -0.75], 0.02),
        rounded([0.7, 0.1, 0.24], 0.04, [x, 3.2, -0.75]),
        place(new CylinderGeometry(0.17, 0.2, 0.06, 16), [x, 0.03, -0.75]),
      ]),
      wire(
        [
          [POSTS[0], 3.25, -0.75],
          [0, 2.95, -0.75],
          [POSTS[1], 3.25, -0.75],
        ],
        0.012,
      ),
      wire(
        [
          [POSTS[0], 3.2, -0.75],
          [-3, 1.5, -0.3],
          [-3, 0.95, 0.9],
        ],
        0.014,
      ),
      // the generator that keeps the lamps on
      rounded([0.55, 0.4, 0.8], 0.06, [-3, 0.62, 1.1]),
      [-0.3, 0.3].flatMap((x) => [
        ...bone([-3 + x, 0.14, 0.65], [-3 + x, 1, 0.65], 0.02),
        ...bone([-3 + x, 1, 0.65], [-3 + x, 1, 1.55], 0.02),
        ...bone([-3 + x, 1, 1.55], [-3 + x, 0.14, 1.55], 0.02),
      ]),
    ]),
    tubes: join(POSTS.map((x) => rounded([0.56, 0.05, 0.12], 0.02, [x, 3.135, -0.75]))),
  }
}

const CRATES = [
  { size: 0.85, position: [-3, 0.43, -0.05], turn: 0.3 },
  { size: 0.6, position: [-3.05, 1.15, -0.05], turn: -0.2 },
  { size: 0.9, position: [-2.75, 0.45, -8.4], turn: 0.5 },
  { size: 0.8, position: [3.6, 0.54, -4.9], turn: 0.15 },
]

export function Shelter({ sign }) {
  const parts = useMemo(() => shelterParts(), [])
  const maps = useMemo(() => ({ crate: planks('#8a6d4c', 14, 5) }), [])
  const words = useMemo(() => ({ map: board(sign) }), [sign])
  useDispose(parts)
  useDispose(maps)
  useDispose(words)
  return (
    <>
      <Solid geometry={parts.bags} color="#8b7c5f" rough={1} />
      <Solid geometry={parts.fences} color={WOOD} />
      <Solid geometry={parts.metal} color={METAL} rough={0.45} metal={0.5} />
      <mesh geometry={parts.tubes}>
        <meshBasicMaterial color={[3.2, 1.8, 9]} />
      </mesh>
      <mesh position={[3.62, 1.02, -0.94]} rotation={[0, 0, -0.03]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.75, 0.03]} />
        <meshStandardMaterial map={words.map} roughness={0.9} />
      </mesh>
      {CRATES.map(({ size, position, turn }) => (
        <mesh
          key={position[2] + size}
          position={position}
          rotation={[0, turn, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[size, size, size]} />
          <meshStandardMaterial map={maps.crate} roughness={0.9} />
        </mesh>
      ))}
    </>
  )
}
