import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  LatheGeometry,
  TorusGeometry,
  Vector2,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { LAMP_COLORS } from './lights.js'
import { LAMP } from './night.js'
import { ball, bone, box, join, place, useDispose } from './shapes.js'

const DEEP = 0.7 // the body is narrower from front to back
const lathe = (points) =>
  place(
    new LatheGeometry(
      points.map((p) => new Vector2(...p)),
      28,
    ),
    [0, 0, 0],
    [0, 0, 0],
    [1, 1, DEEP],
  )
const ring = (radius, tube, y, rotation = [Math.PI / 2, 0, 0]) =>
  place(new TorusGeometry(radius, tube, 10, 28), [0, y, 0], rotation, [1, 1, DEEP])
const rounded = (size, radius, position, rotation) =>
  place(new RoundedBoxGeometry(...size, 3, radius), position, rotation)

// origin between the feet, faces +z. The right hand holds the lamp 0.42 m in front
function guardParts() {
  const hand = [-0.22, 1.31, 0.3]
  const elbow = [-0.33, 1.1, 0.05]
  const legs = [
    [
      [-0.1, 0.88, 0],
      [-0.13, 0.5, 0.05],
      [-0.14, 0.12, -0.02],
    ],
    [
      [0.1, 0.88, 0],
      [0.14, 0.5, -0.03],
      [0.17, 0.12, -0.12],
    ],
  ]
  return {
    jacket: join([
      lathe([
        [0.001, 0.8],
        [0.2, 0.8],
        [0.215, 0.86],
        [0.2, 1.0],
        [0.225, 1.22],
        [0.215, 1.38],
        [0.13, 1.47],
        [0.001, 1.49],
      ]),
      bone([-0.2, 1.38, -0.01], elbow, 0.082, 0.062),
      bone(elbow, hand, 0.064, 0.048),
      bone([0.2, 1.38, -0.01], [0.29, 1.12, -0.03], 0.082, 0.062),
      bone([0.29, 1.12, -0.03], [0.24, 0.92, 0.12], 0.062, 0.046),
      ring(0.115, 0.045, 1.48),
    ]),
    trousers: join(
      legs.flatMap(([hip, knee, ankle]) => [
        ...bone(hip, knee, 0.105, 0.074),
        ...bone(knee, ankle, 0.076, 0.058),
      ]),
    ),
    dark: join([
      legs.flatMap(([, , [x, , z]]) => [
        rounded([0.125, 0.12, 0.29], 0.05, [x, 0.065, z + 0.06]),
        ...bone([x, 0.1, z], [x, 0.24, z + 0.01], 0.068),
      ]),
      ring(0.212, 0.022, 0.88),
      ball(0.052, hand),
      ball(0.05, [0.235, 0.88, 0.14]),
      box([0.05, 0.42, 0.012], [-0.12, 1.28, 0.155], [-0.12, 0, 0]),
      box([0.05, 0.42, 0.012], [0.12, 1.28, 0.155], [-0.12, 0, 0]),
    ]),
    pack: join([
      rounded([0.36, 0.46, 0.18], 0.07, [0, 1.16, -0.24]),
      rounded([0.26, 0.2, 0.08], 0.035, [0, 1.06, -0.35]),
      rounded([0.38, 0.12, 0.2], 0.05, [0, 1.37, -0.24]),
    ]),
    roll: place(new CapsuleGeometry(0.075, 0.36, 6, 16), [0, 1.48, -0.24], [0, 0, Math.PI / 2]),
    skin: join([
      ball(0.105, [0, 1.66, 0.01], [0.88, 1.15, 1]),
      ball(0.022, [0, 1.65, 0.12]),
      [-0.093, 0.093].map((x) => ball(0.026, [x, 1.655, 0], [0.5, 1, 0.8])),
      bone([0, 1.46, 0], [0, 1.6, 0], 0.056),
    ]),
    hat: join([
      ball(0.118, [0, 1.71, -0.005], [0.92, 0.92, 1.02]),
      place(new TorusGeometry(0.1, 0.026, 10, 26), [0, 1.7, 0], [Math.PI / 2 - 0.1, 0, 0]),
      ball(0.032, [0, 1.835, -0.01]),
    ]),
    strips: join([
      place(
        new CylinderGeometry(0.221, 0.213, 0.045, 28, 1, true),
        [0, 1.06, 0],
        [0, 0, 0],
        [1, 1, DEEP],
      ),
      box([0.24, 0.035, 0.01], [0, 1.22, -0.334]),
      box([0.24, 0.035, 0.01], [0, 1.0, -0.394]),
    ]),
  }
}

function Part({ geometry, color, rough = 0.9 }) {
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={rough} />
    </mesh>
  )
}

function lampParts() {
  const turn = [Math.PI / 2, 0, 0]
  return {
    body: join([
      place(new CylinderGeometry(0.03, 0.03, 0.2, 18), [0, 0, -0.15], turn),
      place(new CylinderGeometry(0.056, 0.034, 0.07, 22, 1, true), [0, 0, -0.03], turn),
      place(new TorusGeometry(0.056, 0.008, 8, 24), [0, 0, 0]),
    ]),
  }
}

// stands behind the lamp and turns with it
function Guard({ night, uv }) {
  const bodyRef = useRef(null)
  const chestRef = useRef(null)
  const lampRef = useRef(null)
  const parts = useMemo(() => guardParts(), [])
  const lamp = useMemo(() => lampParts(), [])
  useDispose(parts)
  useDispose(lamp)
  const glow = useMemo(() => new Color(LAMP_COLORS[uv ? 'uv' : 'plain']).multiplyScalar(9), [uv])

  useFrame(() => {
    const [x, y, z] = night.aim
    lampRef.current.lookAt(x, y, z)
    bodyRef.current.rotation.y = Math.atan2(x - LAMP.position[0], z - LAMP.position[2])
    chestRef.current.scale.y = 1 + Math.sin(night.time * 1.6) * 0.004
  })

  return (
    <>
      <group ref={lampRef} position={LAMP.position}>
        <Part geometry={lamp.body} color="#c9822c" rough={0.4} />
        <mesh position={[0, 0, -0.008]}>
          <circleGeometry args={[0.05, 22]} />
          <meshBasicMaterial color={glow} />
        </mesh>
      </group>
      <group ref={bodyRef} position={[LAMP.position[0], 0, LAMP.position[2]]}>
        <group ref={chestRef} position={[0.22, 0, -0.46]}>
          <Part geometry={parts.jacket} color="#8d6a34" />
          <Part geometry={parts.trousers} color="#36404e" />
          <Part geometry={parts.dark} color="#1f2023" rough={0.7} />
          <Part geometry={parts.pack} color="#45543f" />
          <Part geometry={parts.roll} color="#7c6a52" />
          <Part geometry={parts.skin} color="#b98a6a" rough={0.7} />
          <Part geometry={parts.hat} color="#7a2f2f" rough={1} />
          <mesh geometry={parts.strips}>
            <meshStandardMaterial color="#c8d0c0" emissive="#b8ff9a" emissiveIntensity={0.55} />
          </mesh>
        </group>
      </group>
    </>
  )
}

export default Guard
