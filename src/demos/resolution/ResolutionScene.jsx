import { useEffect, useMemo } from 'react'
import { CatmullRomCurve3, DoubleSide, TubeGeometry, Vector3 } from 'three'
import { createCheckerTexture, createEyeChartTexture, createFenceTexture } from './textures.js'

const FENCE_WIDTH = 12
const FENCE_HEIGHT = 2
const FENCE_POSTS = [-6, -3, 0, 3, 6]
const POLE_X = 7
const POLE_Z = -7
const WIRE_HEIGHT = 4.75
const WIRE_OFFSETS = [-0.6, 0, 0.6]

function createWire(offsetZ) {
  const points = []
  for (let i = 0; i <= 16; i++) {
    const x = -POLE_X + (i / 16) * POLE_X * 2
    const sag = 0.7 * (1 - (x / POLE_X) ** 2)
    points.push(new Vector3(x, WIRE_HEIGHT - sag, POLE_Z + offsetZ))
  }
  return new TubeGeometry(new CatmullRomCurve3(points), 96, 0.012, 5)
}

function useTextures() {
  const textures = useMemo(
    () => ({
      chart: createEyeChartTexture(),
      fence: createFenceTexture(FENCE_WIDTH * 4, FENCE_HEIGHT * 4),
      ground: createCheckerTexture(30),
    }),
    [],
  )

  useEffect(() => () => Object.values(textures).forEach((texture) => texture.dispose()), [textures])

  return textures
}

function EyeChart({ texture }) {
  return (
    <group>
      <mesh position={[0, 1.6, -0.03]}>
        <boxGeometry args={[1.75, 1.85, 0.05]} />
        <meshStandardMaterial color="#2b2f3a" />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <planeGeometry args={[1.6, 1.72]} />
        <meshStandardMaterial map={texture} roughness={0.9} />
      </mesh>
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 0.35, -0.06]}>
          <boxGeometry args={[0.08, 0.7, 0.08]} />
          <meshStandardMaterial color="#2b2f3a" />
        </mesh>
      ))}
    </group>
  )
}

function Fence({ texture }) {
  return (
    <group position={[0, 0, -3]}>
      <mesh position={[0, FENCE_HEIGHT / 2, 0]}>
        <planeGeometry args={[FENCE_WIDTH, FENCE_HEIGHT]} />
        <meshStandardMaterial
          map={texture}
          alphaTest={0.5}
          side={DoubleSide}
          metalness={0.5}
          roughness={0.5}
        />
      </mesh>
      {FENCE_POSTS.map((x) => (
        <mesh key={x} position={[x, FENCE_HEIGHT / 2 + 0.05, 0]}>
          <cylinderGeometry args={[0.04, 0.04, FENCE_HEIGHT + 0.1, 12]} />
          <meshStandardMaterial color="#8a919c" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, FENCE_HEIGHT, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.025, 0.025, FENCE_WIDTH, 12]} />
        <meshStandardMaterial color="#8a919c" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  )
}

function PowerLines() {
  const wires = useMemo(() => WIRE_OFFSETS.map(createWire), [])

  useEffect(() => () => wires.forEach((wire) => wire.dispose()), [wires])

  return (
    <group>
      {[-POLE_X, POLE_X].map((x) => (
        <group key={x} position={[x, 0, POLE_Z]}>
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.09, 0.12, 5, 12]} />
            <meshStandardMaterial color="#6b4f3a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 4.8, 0]}>
            <boxGeometry args={[0.08, 0.08, 1.5]} />
            <meshStandardMaterial color="#6b4f3a" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {wires.map((geometry, index) => (
        <mesh key={index} geometry={geometry}>
          <meshStandardMaterial color="#1c1e22" roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

function ResolutionScene() {
  const textures = useTextures()

  return (
    <>
      <color attach="background" args={['#a9bccf']} />
      <hemisphereLight args={['#dfe8f2', '#4a4f45', 1.2]} />
      <directionalLight position={[4, 8, 6]} intensity={1.8} />

      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial map={textures.ground} roughness={0.95} />
      </mesh>

      <EyeChart texture={textures.chart} />
      <Fence texture={textures.fence} />
      <PowerLines />
    </>
  )
}

export default ResolutionScene
