import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'

const SUN_DISTANCE = 80
const SUN_ELEVATION = 0.75
const SUN_START = 0.6
const SUN_SPEED = 0.12
const WOOD = '#8a6a4a'
const STONE = '#b9b3a6'
const WHITE = '#e9e6df'
const SLATS = 15
const PICKETS = 49
const TREES = [
  [-6, 3, 1],
  [7, -2, 1.2],
  [-9, -10, 1.1],
  [12, -16, 1.3],
  [4, -22, 1],
  [-15, -24, 1.2],
  [18, -32, 1.4],
  [-8, -36, 1],
  [-22, -42, 1.3],
  [26, -48, 1.2],
  [6, -52, 1.4],
]

function Block({ size, position, rotation, color = WOOD }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  )
}

function Pergola() {
  const posts = [
    [-1.5, -2],
    [1.5, -2],
    [-1.5, 2],
    [1.5, 2],
  ]
  return (
    <group>
      {posts.map(([x, z]) => (
        <Block key={`${x},${z}`} size={[0.14, 2.4, 0.14]} position={[x, 1.2, z]} />
      ))}
      <Block size={[0.12, 0.2, 4.6]} position={[-1.5, 2.5, 0]} />
      <Block size={[0.12, 0.2, 4.6]} position={[1.5, 2.5, 0]} />
      {/* thin slats show stair-stepping and flicker the most */}
      {Array.from({ length: SLATS }, (_, i) => (
        <Block
          key={i}
          size={[3.6, 0.1, 0.05]}
          position={[0, 2.65, -2.2 + (i * 4.4) / (SLATS - 1)]}
        />
      ))}
    </group>
  )
}

function Furniture() {
  const legs = [
    [-0.55, -0.35],
    [0.55, -0.35],
    [-0.55, 0.35],
    [0.55, 0.35],
  ]
  return (
    <group>
      <Block size={[1.3, 0.05, 0.85]} position={[0, 0.75, 0]} color={WHITE} />
      {legs.map(([x, z]) => (
        <Block key={`${x},${z}`} size={[0.05, 0.73, 0.05]} position={[x, 0.365, z]} />
      ))}
      <Block size={[1.3, 0.06, 0.35]} position={[0, 0.45, -0.85]} />
      <Block size={[1.3, 0.06, 0.35]} position={[0, 0.45, 0.85]} />
      <Block size={[0.1, 0.42, 0.3]} position={[-0.55, 0.21, -0.85]} />
      <Block size={[0.1, 0.42, 0.3]} position={[0.55, 0.21, -0.85]} />
      <Block size={[0.1, 0.42, 0.3]} position={[-0.55, 0.21, 0.85]} />
      <Block size={[0.1, 0.42, 0.3]} position={[0.55, 0.21, 0.85]} />
    </group>
  )
}

function Fence() {
  return (
    <group position={[0, 0, -4.5]}>
      {Array.from({ length: PICKETS }, (_, i) => (
        <Block key={i} size={[0.08, 1.1, 0.03]} position={[-6 + i * 0.25, 0.55, 0]} color={WHITE} />
      ))}
      <Block size={[12.2, 0.08, 0.04]} position={[0, 0.3, -0.04]} color={WHITE} />
      <Block size={[12.2, 0.08, 0.04]} position={[0, 0.85, -0.04]} color={WHITE} />
    </group>
  )
}

function Tree({ position, scale }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.2, 2, 8]} />
        <meshStandardMaterial color="#5b4532" roughness={0.9} />
      </mesh>
      <mesh position={[0, 3, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.2, 3, 10]} />
        <meshStandardMaterial color="#3f5f3a" roughness={0.9} />
      </mesh>
    </group>
  )
}

function Props() {
  return (
    <>
      <mesh position={[2.8, 0.35, 1.6]} castShadow receiveShadow>
        <sphereGeometry args={[0.35, 32, 16]} />
        <meshStandardMaterial color="#c0533f" roughness={0.5} />
      </mesh>
      <group position={[-2.7, 0, 1.8]}>
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.35, 0.25, 0.6, 20]} />
          <meshStandardMaterial color="#a65e3c" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.45, 24, 12]} />
          <meshStandardMaterial color="#4d7041" roughness={0.9} />
        </mesh>
      </group>
    </>
  )
}

// sun motion is shared with the compare canvas; only the driver advances it
function Sun({ mapSize, radius, distance, motionRef, driver, paused }) {
  const light = useRef(null)

  // three allocates the depth texture once, so a new size needs a fresh one
  useEffect(() => {
    const { shadow } = light.current
    shadow.mapSize.set(mapSize, mapSize)
    shadow.map?.dispose()
    shadow.map = null
  }, [mapSize])

  useEffect(() => {
    const { camera } = light.current.shadow
    camera.left = camera.bottom = -distance
    camera.right = camera.top = distance
    camera.updateProjectionMatrix()
  }, [distance])

  useFrame((_, delta) => {
    if (driver && !paused) motionRef.current += delta * SUN_SPEED
    const angle = SUN_START + motionRef.current
    const flat = Math.cos(SUN_ELEVATION) * SUN_DISTANCE
    light.current.position.set(
      Math.cos(angle) * flat,
      Math.sin(SUN_ELEVATION) * SUN_DISTANCE,
      Math.sin(angle) * flat,
    )
  })

  // bigger texels need a bigger offset, or surfaces shadow themselves (shadow acne)
  const texel = (distance * 2) / mapSize

  return (
    <directionalLight
      ref={light}
      castShadow
      intensity={2.6}
      shadow-radius={radius}
      shadow-bias={-0.0002}
      shadow-normalBias={texel * 0.8}
      shadow-camera-near={1}
      shadow-camera-far={200}
    />
  )
}

function ShadowsScene(props) {
  return (
    <>
      <color attach="background" args={['#b4cbe0']} />
      <hemisphereLight args={['#dfe8f2', '#55603f', 0.7]} />
      <Sun {...props} />

      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#6f8150" roughness={1} />
      </mesh>
      <Block size={[6, 0.06, 7]} position={[0, 0.03, 0]} color={STONE} />

      <Pergola />
      <Furniture />
      <Fence />
      <Props />
      {TREES.map(([x, z, scale]) => (
        <Tree key={`${x},${z}`} position={[x, 0, z]} scale={scale} />
      ))}
    </>
  )
}

export default ShadowsScene
