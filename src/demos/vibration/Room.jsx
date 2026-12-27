import { useFBO } from '@react-three/drei'
import { createPortal, useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import { BackSide, Color, HalfFloatType, PerspectiveCamera, Scene } from 'three'
import { useDispose } from '../volumetrics/shapes.js'
import {
  buttonsGeometry,
  canGeometry,
  frameGeometry,
  handsGeometry,
  HIGH,
  insidesGeometry,
  LOW,
  magnetGeometry,
  rimGeometry,
  shellGeometry,
  weightGeometry,
} from './controller.js'
import { tvGeometry } from './models.js'
import Race from './Race.jsx'
import { stepRally } from './rally.js'

const TV = { width: 2.3, height: 1.294, at: [0, 0.38, -2.3] }
const HELD = { at: [0, -0.178, -0.68], tilt: -0.5, scale: 0.35 }
const GLOW = { low: new Color('#ffb454'), high: new Color('#4fd1c5') }
const COLD = new Color('#6b7280')
const SIDES = [
  ['low', LOW],
  ['high', HIGH],
]

const build = () => ({
  shell: shellGeometry(),
  rim: rimGeometry(),
  buttons: buttonsGeometry(),
  insides: insidesGeometry(),
  hands: handsGeometry(),
  tv: tvGeometry(TV.width, TV.height),
  canlow: canGeometry(LOW),
  canhigh: canGeometry(HIGH),
  weightlow: weightGeometry(LOW),
  weighthigh: weightGeometry(HIGH),
  frame: frameGeometry(),
  magnet: magnetGeometry(),
})

function Room({ rally, only, strength, kind, moving, onFrame }) {
  const parts = useMemo(() => build(), [])
  const [world] = useState(() => new Scene())
  const [eye] = useState(() => new PerspectiveCamera(52, 16 / 9, 0.1, 600))
  const screen = useFBO(1600, 900, { type: HalfFloatType, samples: 4 })
  const heldRef = useRef(null)
  const lightRef = useRef(null)
  const movingRef = useRef({})
  const materialRef = useRef({})
  const spinRef = useRef({ low: 0, high: 0 })
  useDispose(parts)

  useFrame(({ gl, camera }, delta) => {
    const dt = Math.min(delta, 0.05)
    if (moving) stepRally(rally, dt, { only, strength })
    camera.position.set(0, 0, 0)
    camera.rotation.set(-0.02, 0, 0)

    const felt = rally[kind]
    const spin = spinRef.current
    const { time } = rally
    // slower than in a real controller, otherwise the eye couldn't follow
    spin.low += felt.low * dt * 38
    spin.high += felt.high * dt * 66
    for (const [side] of SIDES) {
      const part = movingRef.current[side]
      if (kind === 'motors') part.rotation.z = -spin[side]
      else part.position.y = Math.sin(time * (side === 'low' ? 75 : 130)) * felt[side] * 0.026
      const { emissive, color } = materialRef.current[side]
      color.copy(COLD).lerp(GLOW[side], Math.min(1, felt[side] * 2))
      emissive.copy(GLOW[side]).multiplyScalar(felt[side] * 1.6)
    }
    const slow = felt.low * 0.0062
    const quick = felt.high * 0.0026
    const held = heldRef.current
    held.position.set(
      HELD.at[0] + Math.cos(time * 62) * slow + Math.cos(time * 131) * quick,
      HELD.at[1] + Math.sin(time * 62) * slow + Math.sin(time * 139) * quick,
      HELD.at[2],
    )
    held.rotation.set(HELD.tilt, 0, Math.sin(time * 62) * slow * 1.6)

    gl.setRenderTarget(screen)
    gl.render(world, eye)
    gl.setRenderTarget(null)
    onFrame()
  })

  return (
    <>
      {createPortal(<Race rally={rally} only={only} camera={eye} />, world)}
      <color attach="background" args={['#0d1018']} />
      <hemisphereLight args={['#8d9ccf', '#3b2a22', 0.9]} />
      <pointLight ref={lightRef} position={[0, 0.35, -1.7]} color="#cfe0ff" intensity={2.2} />
      <directionalLight position={[-1.4, 2.2, 1.6]} color="#ffd9ae" intensity={1.7} />

      <mesh position={[0, 0.2, -2.7]}>
        <planeGeometry args={[9, 5]} />
        <meshStandardMaterial color="#3a4258" roughness={0.95} />
      </mesh>
      <group position={TV.at}>
        <mesh geometry={parts.tv}>
          <meshStandardMaterial vertexColors roughness={0.6} />
        </mesh>
        <mesh>
          <planeGeometry args={[TV.width, TV.height]} />
          <meshBasicMaterial map={screen.texture} />
        </mesh>
      </group>

      <group ref={heldRef} scale={HELD.scale}>
        <mesh geometry={parts.hands}>
          <meshStandardMaterial vertexColors roughness={0.65} />
        </mesh>
        <mesh geometry={parts.insides}>
          <meshStandardMaterial vertexColors roughness={0.5} />
        </mesh>
        {SIDES.map(([side, motor]) => (
          <group key={`${side} ${kind}`} position={motor.at}>
            <mesh geometry={kind === 'motors' ? parts[`can${side}`] : parts.frame}>
              <meshStandardMaterial vertexColors metalness={0.4} roughness={0.35} />
            </mesh>
            <group
              ref={(part) => {
                movingRef.current[side] = part
              }}
              position={[0, 0, kind === 'motors' ? motor.long / 2 - 0.01 : 0]}
            >
              <mesh geometry={kind === 'motors' ? parts[`weight${side}`] : parts.magnet}>
                <meshStandardMaterial
                  ref={(material) => {
                    materialRef.current[side] = material
                  }}
                  roughness={0.4}
                />
              </mesh>
            </group>
          </group>
        ))}
        {/* the back of the shell first, then the front, so both can be seen through */}
        {[BackSide, 0].map((side) => (
          <mesh key={side} geometry={parts.shell} renderOrder={side ? 1 : 2}>
            <meshPhysicalMaterial
              color="#9fc4e8"
              transparent
              opacity={side ? 0.12 : 0.2}
              depthWrite={false}
              side={side}
              roughness={0.12}
              clearcoat={1}
            />
          </mesh>
        ))}
        <mesh geometry={parts.rim}>
          <meshBasicMaterial color="#bcd6f0" transparent opacity={0.55} />
        </mesh>
        <mesh geometry={parts.buttons} renderOrder={3}>
          <meshStandardMaterial vertexColors roughness={0.45} />
        </mesh>
      </group>
    </>
  )
}

export default Room
