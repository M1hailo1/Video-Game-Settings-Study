import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

const SPEED = 15
const LENGTH = 96

const CACTI = Array.from({ length: 22 }, (_, i) => ({
  x: (i % 2 ? 1 : -1) * (5.5 + ((i * 7) % 11)),
  z: -(i * LENGTH) / 22,
  height: 1.6 + ((i * 5) % 4) * 0.5,
}))
const ROCKS = Array.from({ length: 14 }, (_, i) => ({
  x: (i % 2 ? -1 : 1) * (6 + ((i * 5) % 13)),
  z: -(i * LENGTH) / 14 - 3,
  size: 0.5 + ((i * 3) % 4) * 0.3,
}))

function Cactus({ x, z, height }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={height / 2}>
        <capsuleGeometry args={[0.22, height, 4, 10]} />
        <meshStandardMaterial color="#3f8f5a" />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.48, height * (0.55 + side * 0.1), 0]}>
          <capsuleGeometry args={[0.13, height * 0.35, 4, 8]} />
          <meshStandardMaterial color="#3f8f5a" />
        </mesh>
      ))}
    </group>
  )
}

function Buggy() {
  return (
    <group>
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[1.5, 0.5, 2.7]} />
        <meshStandardMaterial color="#e07a3f" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.08, -0.1]}>
        <boxGeometry args={[1.25, 0.5, 1.3]} />
        <meshStandardMaterial color="#23303f" roughness={0.2} />
      </mesh>
      {[-0.78, 0.78].map((x) =>
        [-0.9, 0.9].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.38, z]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.38, 0.38, 0.34, 18]} />
            <meshStandardMaterial color="#1c1d21" />
          </mesh>
        )),
      )}
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.68, 1.36]}>
          <boxGeometry args={[0.3, 0.14, 0.04]} />
          <meshStandardMaterial color="#ff4030" emissive="#ff2010" />
        </mesh>
      ))}
    </group>
  )
}

// the game on the monitor: a short stretch of desert that repeats forever
function DesertDrive({ paused }) {
  const worldRef = useRef(null)
  const carRef = useRef(null)
  const distance = useRef(0)

  useFrame((_, delta) => {
    if (paused) return
    distance.current += Math.min(delta, 0.05) * SPEED
    worldRef.current.position.z = distance.current % LENGTH
    carRef.current.position.x = Math.sin(distance.current * 0.05) * 1.3
    carRef.current.position.y = Math.abs(Math.sin(distance.current * 0.9)) * 0.04
    carRef.current.rotation.y = -Math.cos(distance.current * 0.05) * 0.07
  })

  return (
    <>
      <color attach="background" args={['#f0b98a']} />
      <fog attach="fog" args={['#f0b98a', 25, 88]} />
      <hemisphereLight args={['#fff0dc', '#a0704a', 1.8]} />
      <directionalLight position={[-6, 9, 3]} intensity={2.2} />
      <mesh position={[14, 15, -80]}>
        <circleGeometry args={[6, 40]} />
        <meshBasicMaterial color="#fff3d6" fog={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#d99a62" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.01}>
        <planeGeometry args={[6.4, 300]} />
        <meshStandardMaterial color="#5c5552" />
      </mesh>
      <group ref={worldRef}>
        {[0, -LENGTH].map((shift) => (
          <group key={shift} position-z={shift}>
            {Array.from({ length: 16 }, (_, i) => (
              <mesh key={i} rotation-x={-Math.PI / 2} position={[0, 0.02, -i * 6]}>
                <planeGeometry args={[0.2, 2.8]} />
                <meshStandardMaterial color="#f3e6cf" />
              </mesh>
            ))}
            {CACTI.map((place, i) => (
              <Cactus key={i} {...place} />
            ))}
            {ROCKS.map(({ x, z, size }, i) => (
              <mesh key={i} position={[x, size * 0.4, z]} rotation={[i, i * 2, 0]}>
                <dodecahedronGeometry args={[size]} />
                <meshStandardMaterial color="#a8694a" flatShading />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <group ref={carRef}>
        <Buggy />
      </group>
    </>
  )
}

export default DesertDrive
