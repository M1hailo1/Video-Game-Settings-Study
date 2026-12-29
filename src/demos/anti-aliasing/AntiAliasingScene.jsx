import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, MeshStandardMaterial } from 'three'
import { createFenceTexture } from '../resolution/textures.js'
import { createTextTexture } from './textures.js'
import { useDispose } from '../volumetrics/shapes.js'
import {
  CRANE,
  createCraneBase,
  createCraneTop,
  createFarSide,
  createLoad,
  createMooring,
  createQuay,
  createShip,
  FENCE,
  JIB_TIP,
  NAME,
  SHIP,
  TURNTABLE,
} from './models.js'
import { createSky, createWater, HAZE, SUN } from './water.js'

const SEA_LEVEL = -1

function createParts() {
  return {
    painted: new MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: DoubleSide }),
    sky: createSky(),
    water: createWater(),
    quay: createQuay(),
    craneBase: createCraneBase(),
    craneTop: createCraneTop(),
    load: createLoad(),
    ship: createShip(),
    mooring: createMooring(),
    farSide: createFarSide(),
    fence: createFenceTexture(40, 8),
    name: createTextTexture('KOŠAVA'),
  }
}

// motion is shared with the compare canvas so both sides move in step; only the driver advances it
function AntiAliasingScene({ motionRef, driver = false, paused = false }) {
  const parts = useMemo(() => createParts(), [])
  const craneRef = useRef(null)
  const loadRef = useRef(null)
  const shipRef = useRef(null)
  const sunRef = useRef(null)
  const waterRef = useRef(null)
  useDispose(parts)

  useEffect(() => {
    sunRef.current.target.position.set(-1, 0, -2)
    sunRef.current.target.updateMatrixWorld()
  }, [])

  useFrame((_, delta) => {
    if (driver && !paused) motionRef.current += delta
    const time = motionRef.current
    craneRef.current.rotation.y = Math.PI + 0.12 + 0.34 * Math.sin(time * 0.32)
    // the container lags behind the arm
    loadRef.current.rotation.set(
      0.05 * Math.cos(time * 0.32 - 0.5),
      0.25 * Math.sin(time * 0.21),
      0,
    )
    shipRef.current.rotation.x = 0.014 * Math.sin(time * 0.7)
    shipRef.current.position.y = SHIP[1] + 0.03 * Math.sin(time * 0.9)
    waterRef.current.uniforms.time.value = time
  })

  const solid = { material: parts.painted, castShadow: true, receiveShadow: true }
  return (
    <>
      <fog attach="fog" args={[HAZE, 25, 190]} />
      <hemisphereLight args={['#cfe0f2', '#77705f', 1.5]} />
      <directionalLight
        ref={sunRef}
        position={[SUN.x * 30, SUN.y * 34 + 4, SUN.z * 30]}
        color="#ffdcae"
        intensity={3.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-camera-far={80}
      />
      <directionalLight position={[6, 7, 12]} color="#dbe8ff" intensity={0.9} />

      <mesh material={parts.sky} renderOrder={-1} frustumCulled={false}>
        <sphereGeometry args={[400, 32, 16]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, SEA_LEVEL, -196]}>
        <planeGeometry args={[800, 400]} />
        <primitive ref={waterRef} object={parts.water} attach="material" />
      </mesh>
      <mesh geometry={parts.farSide} material={parts.painted} />

      <mesh geometry={parts.quay} {...solid} />
      <mesh geometry={parts.mooring} {...solid} />
      <group ref={shipRef} position={SHIP}>
        <mesh geometry={parts.ship} {...solid} />
        <mesh position={NAME.position} rotation-y={0.02}>
          <planeGeometry args={NAME.size} />
          <meshStandardMaterial map={parts.name} transparent roughness={0.7} />
        </mesh>
      </group>

      <group position={CRANE}>
        <mesh geometry={parts.craneBase} {...solid} />
        <group ref={craneRef} position={[0, TURNTABLE, 0]}>
          <mesh geometry={parts.craneTop} {...solid} />
          <group ref={loadRef} position={JIB_TIP}>
            <mesh geometry={parts.load} {...solid} />
          </group>
        </group>
      </group>

      <mesh position={FENCE.position}>
        <planeGeometry args={FENCE.size} />
        <meshStandardMaterial
          map={parts.fence}
          alphaTest={0.5}
          side={DoubleSide}
          metalness={0.4}
          roughness={0.5}
        />
      </mesh>
    </>
  )
}

export default AntiAliasingScene
