import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, Quaternion, Vector3 } from 'three'
import { createFenceTexture } from '../resolution/textures.js'

const DARK = '#262a33'
const METAL = '#8a919c'
const SPIN_SPEED = 0.35
const HUB = [0, 3.2, -1.5]
const BLADES = 8
const GUY_WIRES = [
  [-2.4, 0, 0.2],
  [2.4, 0, 0.2],
  [0, 0, -4],
]
const STEPS = 8
const UP = new Vector3(0, 1, 0)

function Rod({ from, to, radius = 0.012, color = DARK }) {
  const { position, quaternion, length } = useMemo(() => {
    const start = new Vector3(...from)
    const direction = new Vector3(...to).sub(start)
    return {
      position: start.clone().addScaledVector(direction, 0.5),
      quaternion: new Quaternion().setFromUnitVectors(UP, direction.clone().normalize()),
      length: direction.length(),
    }
  }, [from, to])

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[radius, radius, length, 6]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  )
}

// motion is shared with the compare canvas so both sides spin in step; only the driver advances it
function Windmill({ motionRef, driver, paused }) {
  const rotor = useRef(null)

  useFrame((_, delta) => {
    if (driver && !paused) motionRef.current += delta * SPIN_SPEED
    rotor.current.rotation.z = motionRef.current
  })

  return (
    <group>
      <Rod from={[0, 0, HUB[2]]} to={HUB} radius={0.06} color={METAL} />
      {GUY_WIRES.map((anchor) => (
        <Rod key={anchor.join()} from={HUB} to={anchor} />
      ))}
      <group ref={rotor} position={[HUB[0], HUB[1], HUB[2] + 0.12]}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.12, 0.12, 0.1, 16]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        {Array.from({ length: BLADES }, (_, i) => (
          <group key={i} rotation-z={(i / BLADES) * Math.PI * 2}>
            <mesh position={[0, 0.85, 0]}>
              <boxGeometry args={[0.05, 1.5, 0.02]} />
              <meshStandardMaterial color={DARK} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

function Monolith() {
  return (
    <mesh position={[-2.4, 1.3, 0.4]} rotation={[0, 0.5, 0.12]}>
      <boxGeometry args={[1.1, 2.6, 0.35]} />
      <meshStandardMaterial color={DARK} roughness={0.5} />
    </mesh>
  )
}

function Stairs() {
  return (
    <group position={[2.2, 0, 0.6]} rotation-y={-0.6}>
      {Array.from({ length: STEPS }, (_, i) => (
        <mesh key={i} position={[0, (i + 1) * 0.1, -i * 0.3]}>
          <boxGeometry args={[1.4, 0.2 * (i + 1), 0.3]} />
          <meshStandardMaterial color="#e8e4da" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}

function Fence() {
  const texture = useMemo(() => createFenceTexture(48, 8), [])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={[0, 1, -5]}>
      <planeGeometry args={[12, 2]} />
      <meshStandardMaterial
        map={texture}
        alphaTest={0.5}
        side={DoubleSide}
        metalness={0.5}
        roughness={0.5}
      />
    </mesh>
  )
}

function AntiAliasingScene({ motionRef, driver = false, paused = false }) {
  return (
    <>
      <color attach="background" args={['#c9d6e3']} />
      <hemisphereLight args={['#dfe8f2', '#4a4f45', 1.2]} />
      <directionalLight position={[4, 8, 6]} intensity={1.8} />

      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#59626b" roughness={0.95} />
      </mesh>

      <Monolith />
      <Stairs />
      <Windmill motionRef={motionRef} driver={driver} paused={paused} />
      <Fence />
    </>
  )
}

export default AntiAliasingScene
