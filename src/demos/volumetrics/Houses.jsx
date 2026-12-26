import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { BackSide, ConeGeometry, Path, PlaneGeometry, Shape, TorusGeometry } from 'three'
import { createInk } from './ink.js'
import { GAP } from './lights.js'
import { ARCADE } from './night.js'
import { box, join, place, useDispose } from './shapes.js'
import { clockFace, cobbles, nightSky, planks, plaster, writing } from './textures.js'

const { front, bay, bays, street } = ARCADE
const RIGHT = 4.5
const LENGTH = bays * bay
const MIDDLE = front - LENGTH / 2
const HEIGHT = 8.5
const ARCH = { half: 1.1, spring: 2 }
const STONE = '#8d8577'

const archZ = (i) => front - (i + 0.5) * bay
const each = (count, create) => Array.from({ length: count }, (_, i) => create(i))

function arcade() {
  const shape = new Shape()
  shape.moveTo(0, 0)
  shape.lineTo(LENGTH, 0)
  shape.lineTo(LENGTH, HEIGHT)
  shape.lineTo(0, HEIGHT)
  for (let i = 0; i < bays; i++) {
    const middle = (i + 0.5) * bay
    const door = new Path()
    door.moveTo(middle - ARCH.half, 0.02)
    door.lineTo(middle - ARCH.half, ARCH.spring)
    door.absarc(middle, ARCH.spring, ARCH.half, Math.PI, 0, true)
    door.lineTo(middle + ARCH.half, 0.02)
    shape.holes.push(door)
  }
  return shape
}

// stone around the arches, ledges and the balcony
function stonework() {
  const pillar = bay - ARCH.half * 2
  return join([
    each(bays, (i) =>
      place(
        new TorusGeometry(ARCH.half + 0.08, 0.09, 8, 28, Math.PI),
        [street, ARCH.spring, archZ(i)],
        [0, Math.PI / 2, 0],
      ),
    ),
    each(bays, (i) =>
      box([0.16, 0.34, 0.2], [street + 0.05, ARCH.spring + ARCH.half + 0.12, archZ(i)]),
    ),
    each(bays + 1, (i) => [
      box([0.68, 0.42, pillar + 0.14], [street - 0.25, 0.21, front - i * bay]),
      box([0.66, 0.16, pillar + 0.12], [street - 0.25, ARCH.spring, front - i * bay]),
    ]).flat(),
    box([0.24, 0.16, LENGTH], [street + 0.06, 3.52, MIDDLE]),
    box([0.42, 0.12, LENGTH], [street + 0.12, HEIGHT - 0.32, MIDDLE]),
    box([0.6, 0.16, LENGTH], [street + 0.2, HEIGHT - 0.16, MIDDLE]),
    box([0.24, 0.16, front - GAP.from], [RIGHT - 0.06, 3.5, (front + GAP.from) / 2]),
    box([0.5, 0.2, front - GAP.from], [RIGHT - 0.15, 7.9, (front + GAP.from) / 2]),
    box([0.24, 0.16, 15], [RIGHT - 0.06, 3.5, GAP.to - 7.5]),
    box([0.5, 0.2, 15], [RIGHT - 0.15, 7.9, GAP.to - 7.5]),
    box([0.95, 0.16, 2.5], [street + 0.45, 3.95, archZ(3)]),
    // pavements
    box([3.1, 0.14, LENGTH], [street - 1.4, 0.07, MIDDLE]),
    box([0.7, 0.14, LENGTH], [RIGHT - 0.2, 0.07, MIDDLE]),
  ])
}

function ironwork() {
  const z = archZ(3)
  const x = street + 0.9
  const bars = each(17, (i) => box([0.02, 0.85, 0.02], [x, 4.45, z - 1.2 + i * 0.15]))
  const sides = [-1.2, 1.2].flatMap((side) => [
    box([0.9, 0.035, 0.035], [street + 0.45, 4.88, z + side]),
    ...each(5, (i) => box([0.02, 0.85, 0.02], [street + 0.12 + i * 0.17, 4.45, z + side])),
  ])
  const pipes = [front - 6 * bay, front - bay].map((pipe) =>
    box([0.09, HEIGHT, 0.09], [street + 0.08, HEIGHT / 2, pipe]),
  )
  return join([bars, sides, box([0.04, 0.045, 2.45], [x, 4.88, z]), pipes])
}

// faces +z, 1.1 m wide
const windowFrame = () =>
  join([
    [-0.5, 0.5].map((x) => box([0.13, 1.6, 0.16], [x, 0, 0.03])),
    [-0.76, 0.76].map((y) => box([1.14, 0.13, 0.18], [0, y, 0.03])),
    box([1.4, 0.09, 0.3], [0, -0.86, 0.08]),
    box([1.3, 0.12, 0.24], [0, 0.88, 0.05]),
    box([0.055, 1.45, 0.06], [0, 0, 0.03]),
    [-0.22, 0.24].map((y) => box([0.95, 0.045, 0.06], [0, y, 0.03])),
  ])

const shutters = () =>
  join(
    [-1, 1].map((side) =>
      place(
        join([
          [-0.23, 0.23].map((x) => box([0.06, 1.5, 0.05], [x, 0, 0])),
          [-0.72, 0, 0.72].map((y) => box([0.5, 0.07, 0.05], [0, y, 0])),
          each(16, (i) => box([0.42, 0.075, 0.012], [0, -0.66 + i * 0.088, 0], [0.6, 0, 0])),
        ]),
        [side * 0.84, 0, 0.12],
        [0, side * -0.28, 0],
      ),
    ),
  )

function Windows({ parts, x, turn, places }) {
  return places.map(([z, y, kind]) => (
    <group key={`${z} ${y}`} position={[x, y, z]} rotation={[0, turn, 0]}>
      <mesh geometry={parts.frame} castShadow receiveShadow>
        <meshStandardMaterial color={STONE} roughness={0.9} />
      </mesh>
      <mesh geometry={parts.shutters} castShadow receiveShadow>
        <meshStandardMaterial color="#3d5a50" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[0.95, 1.45]} />
        {kind === 'lit' ? (
          <meshBasicMaterial color={[1.7, 0.92, 0.36]} />
        ) : (
          <meshStandardMaterial color="#0d131d" roughness={0.12} metalness={0.3} />
        )}
      </mesh>
      {kind === 'boarded' &&
        [-0.42, 0.02, 0.45].map((board, i) => (
          <mesh
            key={board}
            position={[0, board, 0.14]}
            rotation={[0, 0, 0.12 - i * 0.13]}
            castShadow
          >
            <boxGeometry args={[1.3, 0.2, 0.035]} />
            <meshStandardMaterial color="#75604a" roughness={0.9} />
          </mesh>
        ))}
    </group>
  ))
}

function Tower({ stone, face }) {
  return (
    <group position={[-0.6, 0, -25.5]}>
      <mesh position={[0, 6, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 12, 4]} />
        <meshStandardMaterial {...stone} bumpScale={2} roughness={0.95} />
      </mesh>
      {[8.1, 11.9].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow>
          <boxGeometry args={[4.9, 0.24, 4.5]} />
          <meshStandardMaterial color={STONE} roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 13.3, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[3.4, 2.7, 4]} />
        <meshStandardMaterial color="#4b3430" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 10, 2.03]}>
        <circleGeometry args={[1.12, 48]} />
        <meshBasicMaterial map={face} color={[1.6, 1.6, 1.6]} />
      </mesh>
      <mesh position={[0, 10, 2.05]}>
        <torusGeometry args={[1.16, 0.1, 10, 48]} />
        <meshStandardMaterial color={STONE} roughness={0.8} />
      </mesh>
    </group>
  )
}

const LEFT_WINDOWS = ['dark', 'boarded', 'dark', 'lit', 'dark', 'boarded', 'dark']
const RIGHT_WINDOWS = [
  [1, 5.6, 'dark'],
  [-2.2, 5.6, 'boarded'],
  [-11, 2.2, 'boarded'],
  [-11, 5.6, 'lit'],
  [-15, 5.6, 'dark'],
  [-19, 5.6, 'dark'],
]

function Houses({ night, uv, message }) {
  const walls = useMemo(
    () => ({
      left: plaster('#a88d6c', 3, [0.125, 0.125]),
      right: plaster('#8c8274', 8, [1, 1]),
      back: plaster('#87786a', 12, [1, 1.5]),
      ground: cobbles([10, 15]),
    }),
    [],
  )
  const maps = useMemo(
    () => ({
      ...Object.fromEntries(
        Object.entries(walls).flatMap(([name, layers]) =>
          Object.entries(layers).map(([layer, map]) => [`${name} ${layer}`, map]),
        ),
      ),
      door: planks('#5a4231', 5, 6),
      sky: nightSky(),
      clock: clockFace(),
    }),
    [walls],
  )
  const parts = useMemo(
    () => ({
      stone: stonework(),
      iron: ironwork(),
      frame: windowFrame(),
      shutters: shutters(),
      roofs: join([
        place(
          new PlaneGeometry(2.4, LENGTH),
          [street - 0.5, HEIGHT + 0.35, MIDDLE],
          [-1.57, 0.35, 0],
        ),
        place(new ConeGeometry(4.6, 1.6, 4), [RIGHT + 2.5, 8.8, -1], [0, Math.PI / 4, 0]),
      ]),
    }),
    [],
  )
  const wall = useMemo(() => arcade(), [])
  const ink = useMemo(() => {
    const map = writing(message)
    const paint = createInk(map)
    return { map, paint }
  }, [message])
  useDispose(maps)
  useDispose(parts)
  useDispose(ink)
  useFrame(() => ink.paint.aim(night, uv))

  return (
    <>
      <mesh rotation={[0, 2, 0]}>
        <sphereGeometry args={[72, 32, 20]} />
        <meshBasicMaterial map={maps.sky} side={BackSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12]} receiveShadow>
        <planeGeometry args={[40, 60]} />
        <meshStandardMaterial {...walls.ground} bumpScale={5} roughness={1} metalness={0.05} />
      </mesh>

      <mesh
        position={[street - 0.5, 0, front]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <extrudeGeometry args={[wall, { depth: 0.5, bevelEnabled: false, curveSegments: 20 }]} />
        <meshStandardMaterial {...walls.left} bumpScale={2.5} roughness={0.95} />
      </mesh>
      <mesh position={[-7, HEIGHT / 2, MIDDLE]} castShadow receiveShadow>
        <boxGeometry args={[0.3, HEIGHT, LENGTH]} />
        <meshStandardMaterial color="#78685a" roughness={0.95} />
      </mesh>
      <mesh position={[-5.5, 3.4, MIDDLE]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.25, LENGTH]} />
        <meshStandardMaterial color="#6a5a4d" roughness={0.95} />
      </mesh>
      {[1, 3, 5, 7].map((i) => (
        <mesh
          key={i}
          position={[-6.83, 1.3, archZ(i)]}
          rotation={[0, Math.PI / 2, 0]}
          receiveShadow
        >
          <planeGeometry args={[1.2, 2.35]} />
          <meshStandardMaterial map={maps.door} roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[street + 0.012, 4.15, -3.2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.6, 0.7]} />
        <primitive object={ink.paint.material} attach="material" />
      </mesh>
      <Windows
        parts={parts}
        x={street + 0.02}
        turn={Math.PI / 2}
        places={LEFT_WINDOWS.map((kind, i) => [archZ(i + 1), i === 2 ? 5.15 : 5.65, kind])}
      />

      {[
        [front, GAP.from],
        [GAP.to, -24],
      ].map(([from, to]) => (
        <mesh key={from} position={[RIGHT + 2.5, 4, (from + to) / 2]} castShadow receiveShadow>
          <boxGeometry args={[5, 8, from - to]} />
          <meshStandardMaterial {...walls.right} bumpScale={2.5} roughness={0.95} />
        </mesh>
      ))}
      <Windows parts={parts} x={RIGHT - 0.02} turn={-Math.PI / 2} places={RIGHT_WINDOWS} />

      <mesh geometry={parts.stone} castShadow receiveShadow>
        <meshStandardMaterial color={STONE} roughness={0.85} />
      </mesh>
      <mesh geometry={parts.iron} castShadow>
        <meshStandardMaterial color="#23272d" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh geometry={parts.roofs}>
        <meshStandardMaterial color="#5a3a32" roughness={0.9} />
      </mesh>
      <mesh position={[0, 3, -24.6]} castShadow receiveShadow>
        <boxGeometry args={[24, 6, 1]} />
        <meshStandardMaterial {...walls.back} bumpScale={2} roughness={0.95} />
      </mesh>
      <Tower stone={walls.back} face={maps.clock} />
    </>
  )
}

export default Houses
