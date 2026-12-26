import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { CatmullRomCurve3, ConeGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three'
import { moveLure } from './lights.js'
import { ball, bone, join, place, useDispose } from './shapes.js'

const TALL = 1.18
const HIP = 1.02
const THIGH = 0.5
const UPPER = 0.52
const TIP = [0, 1.36, 0.72]
const SPINE = [
  [0, 0, 0],
  [0, 0.24, -0.09],
  [0, 0.5, -0.1],
  [0, 0.72, 0],
  [0, 0.86, 0.14],
]

const both = (create) => [-1, 1].flatMap((side) => create(side))

// every joint has its own piece, made around the point where it bends
function bodyParts() {
  const stalk = new CatmullRomCurve3(
    [[0, 1.02, 0.2], [0, 1.32, 0.2], [0, 1.5, 0.45], TIP].map((point) => new Vector3(...point)),
  )
  return {
    torso: join([
      bone(SPINE[0], SPINE[1], 0.1, 0.075),
      bone(SPINE[1], SPINE[2], 0.075, 0.1),
      bone(SPINE[2], SPINE[3], 0.1, 0.07),
      bone(SPINE[3], SPINE[4], 0.062, 0.05),
      ball(0.17, [0, 0.5, 0], [1.05, 1.35, 0.85]),
      [0.34, 0.43, 0.52, 0.61].map((y, i) =>
        place(new TorusGeometry(0.155 + (i % 3) * 0.006, 0.013, 8, 26), [0, y, 0.01], [1.35, 0, 0]),
      ),
      both((side) => bone([side * 0.05, 0.68, 0], [side * 0.25, 0.66, 0], 0.06, 0.055)),
      both((side) => bone([0, 0, 0], [side * 0.12, -0.02, 0], 0.09, 0.075)),
      // a long eyeless head, wide at the jaw
      ball(0.13, [0, 0.96, 0.24], [0.82, 0.85, 1.5], [0.25, 0, 0]),
      ball(0.1, [0, 0.89, 0.33], [1.05, 0.42, 1.25], [0.32, 0, 0]),
      new TubeGeometry(stalk, 24, 0.013, 7),
    ]),
    fins: join([
      [0.12, 0.27, 0.42, 0.56, 0.7].map((y, i) =>
        place(
          new ConeGeometry(0.075, 0.34 - Math.abs(i - 2) * 0.05, 10),
          [0, y + 0.03, -0.24],
          [-1.05, 0, 0],
          [0.18, 1, 1],
        ),
      ),
      both((side) =>
        [0, 1, 2].map((i) =>
          place(
            new ConeGeometry(0.045, 0.26 - i * 0.04, 8),
            [side * 0.13, 0.98 - i * 0.05, 0.1],
            [-0.9, 0, side * (-0.7 - i * 0.3)],
            [1, 1, 0.2],
          ),
        ),
      ),
    ]),
    spots: join(
      both((side) => [
        ...[0.3, 0.42, 0.54, 0.66].map((y, i) => ball(0.017 - i * 0.002, [side * 0.165, y, 0.075])),
        ...[0.14, 0.24, 0.34].map((z) => ball(0.011, [side * 0.103, 0.985, z])),
      ]),
    ),
    thigh: join([bone([0, 0, 0], [0, -THIGH, 0], 0.078, 0.05)]),
    shin: join([
      bone([0, 0, 0], [0, -0.44, -0.05], 0.052, 0.032),
      bone([0, -0.44, -0.05], [0, -0.49, 0.1], 0.036, 0.022),
      [-0.04, 0, 0.04].map((x) =>
        place(new ConeGeometry(0.014, 0.13, 7), [x, -0.495, 0.16], [Math.PI / 2, 0, 0]),
      ),
    ]),
    upper: join([bone([0, 0, 0], [0, -UPPER, 0], 0.052, 0.036)]),
    fore: join([
      bone([0, 0, 0], [0, -0.56, 0], 0.038, 0.024),
      [-0.045, -0.015, 0.015, 0.045].flatMap((x) => [
        ...bone([x * 0.4, -0.56, 0], [x, -0.7, 0.02], 0.013, 0.01),
        place(new ConeGeometry(0.011, 0.17, 7), [x * 1.15, -0.78, 0.035], [Math.PI - 0.15, 0, 0]),
      ]),
    ]),
  }
}

function Skin({ geometry, color = '#93a0ab', rough = 0.38 }) {
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={rough} />
    </mesh>
  )
}

const mix = (a, b, t) => a + (b - a) * t
const lureAt = new Vector3()

// a tall eyeless thing with a light on a stalk, like a deep-sea fish. Faces +z
function Nightling({ night, lights }) {
  const joints = useRef({})
  const spotsRef = useRef(null)
  const parts = useMemo(() => bodyParts(), [])
  useDispose(parts)
  const keep = (name) => (object) => {
    joints.current[name] = object
  }

  useFrame(() => {
    const { x, z, turn, stride, burn, speed, state } = night.creature
    const { body, torso, tip } = joints.current
    const running = state === 'flee' ? 1 : 0
    const hiding = state === 'hide' ? 1 : 0
    const moving = Math.min(1, speed)
    const swing = mix(0.42, 0.85, running) * moving
    const breath = Math.sin(night.time * 1.9)
    // it covers its face while it burns, but not while running
    const cover = running ? 0 : burn

    body.position.set(x, -0.05 - hiding * 0.3 + Math.abs(Math.cos(stride)) * 0.05 * moving, z)
    body.rotation.y = turn
    torso.rotation.set(
      0.42 + running * 0.25 + cover * 0.3 + hiding * 0.2 + breath * 0.02,
      Math.sin(night.time * 0.7) * 0.12 * (1 - running),
      Math.sin(night.time * 0.53) * 0.04,
    )
    for (const side of [-1, 1]) {
      const phase = stride + (side > 0 ? Math.PI : 0)
      const name = side < 0 ? 'left' : 'right'
      const { [`${name}Thigh`]: thigh, [`${name}Shin`]: shin } = joints.current
      const { [`${name}Upper`]: upper, [`${name}Fore`]: fore } = joints.current
      thigh.rotation.x = -0.32 - hiding * 0.7 + Math.sin(phase) * swing
      shin.rotation.x = 0.42 + hiding * 1.2 + Math.max(0, Math.cos(phase)) * swing * 1.3
      upper.rotation.set(
        mix(-0.35 - Math.sin(phase) * swing * 0.7, -2.1, cover),
        0,
        side * mix(0.16 + breath * 0.02, -0.12, cover),
      )
      fore.rotation.set(mix(-0.5 - running * 0.6, -1.5, cover), 0, side * mix(0, -0.35, cover))
    }

    const flicker = 0.85 + Math.sin(night.time * 5) * 0.1 + Math.sin(night.time * 13) * 0.05
    const bright = (1 - burn * 0.75) * flicker
    tip.getWorldPosition(lureAt)
    moveLure(lights, lureAt.toArray(), 1.9 * bright)
    tip.scale.setScalar(0.8 + bright * 0.3)
    spotsRef.current.color.setRGB(0.5, 2.4, 1.3).multiplyScalar(0.35 + bright * 0.75)
  })

  return (
    <group ref={keep('body')} scale={TALL}>
      {[-1, 1].map((side) => (
        <group
          key={side}
          ref={keep(side < 0 ? 'leftThigh' : 'rightThigh')}
          position={[side * 0.12, HIP, 0]}
        >
          <Skin geometry={parts.thigh} />
          <group ref={keep(side < 0 ? 'leftShin' : 'rightShin')} position={[0, -THIGH, 0]}>
            <Skin geometry={parts.shin} />
          </group>
        </group>
      ))}
      <group ref={keep('torso')} position={[0, HIP, 0]}>
        <Skin geometry={parts.torso} />
        <Skin geometry={parts.fins} color="#425264" rough={0.5} />
        <mesh geometry={parts.spots}>
          <meshBasicMaterial ref={spotsRef} />
        </mesh>
        <mesh ref={keep('tip')} position={TIP}>
          <sphereGeometry args={[0.055, 18, 12]} />
          <meshBasicMaterial color={[1.2, 5, 2.8]} />
        </mesh>
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={keep(side < 0 ? 'leftUpper' : 'rightUpper')}
            position={[side * 0.26, 0.65, 0]}
          >
            <Skin geometry={parts.upper} />
            <group ref={keep(side < 0 ? 'leftFore' : 'rightFore')} position={[0, -UPPER, 0]}>
              <Skin geometry={parts.fore} />
            </group>
          </group>
        ))}
      </group>
    </group>
  )
}

export default Nightling
