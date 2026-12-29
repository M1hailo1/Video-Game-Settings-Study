import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, MeshStandardMaterial, Vector3 } from 'three'
import { createSky } from '../anti-aliasing/water.js'
import { useDispose } from '../volumetrics/shapes.js'
import { createFields, createHills, createYard } from './models.js'

const SUN_DISTANCE = 80
const SUN_ELEVATION = 0.75
const SUN_START = 2.3
const SUN_SPEED = 0.12

// sun motion is shared with the compare canvas; only the driver advances it
function Sun({ mapSize, radius, distance, motionRef, driver, paused, skyMaterial }) {
  const light = useRef(null)
  const sky = useRef(null)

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
    const { position } = light.current
    position.setFromSphericalCoords(SUN_DISTANCE, Math.PI / 2 - SUN_ELEVATION, Math.PI / 2 - angle)
    sky.current.uniforms.sun.value.copy(position).normalize()
  })

  // bigger texels need a bigger offset, or surfaces shadow themselves (shadow acne)
  const texel = (distance * 2) / mapSize

  return (
    <>
      <mesh renderOrder={-1} frustumCulled={false}>
        <sphereGeometry args={[420, 32, 16]} />
        <primitive ref={sky} object={skyMaterial} attach="material" />
      </mesh>
      <directionalLight
        ref={light}
        castShadow
        color="#fff0d6"
        intensity={3.1}
        shadow-radius={radius}
        shadow-bias={-0.0002}
        shadow-normalBias={texel * 0.8}
        shadow-camera-near={1}
        shadow-camera-far={200}
      />
    </>
  )
}

function ShadowsScene(props) {
  const parts = useMemo(
    () => ({
      painted: new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: DoubleSide }),
      sky: createSky(new Vector3(0, 1, 0)),
      yard: createYard(),
      fields: createFields(),
      hills: createHills(),
    }),
    [],
  )
  useDispose(parts)

  return (
    <>
      <fog attach="fog" args={['#e3d6c4', 60, 420]} />
      <hemisphereLight args={['#cfe0f2', '#8a7d5a', 1]} />
      <Sun {...props} skyMaterial={parts.sky} />

      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[900, 900]} />
        <meshStandardMaterial color="#7d8f4e" roughness={1} />
      </mesh>
      <mesh geometry={parts.yard} material={parts.painted} castShadow receiveShadow />
      <mesh geometry={parts.fields} material={parts.painted} castShadow receiveShadow />
      <mesh geometry={parts.hills} material={parts.painted} />
    </>
  )
}

export default ShadowsScene
