import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { ROAD_LENGTH, ROAD_WIDTH, TEXTURES, createFilterTexture } from './textures.js'

const SPEED = 6
const NEAR_END = 12

// the road never moves; the texture scrolls towards the camera like you are driving
function TextureFilteringScene({
  texture,
  filter,
  anisotropy,
  mipColors,
  motionRef,
  driver,
  paused,
}) {
  const map = useMemo(
    () => createFilterTexture(texture, mipColors, filter, anisotropy),
    [texture, mipColors, filter, anisotropy],
  )

  const material = useRef(null)

  useEffect(() => () => map.dispose(), [map])

  useFrame((_, delta) => {
    if (driver && !paused) motionRef.current += delta * SPEED
    material.current.map.offset.y = motionRef.current / TEXTURES[texture].tile[1]
  })

  return (
    <>
      <color attach="background" args={['#a9bccf']} />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, NEAR_END - ROAD_LENGTH / 2]}>
        <planeGeometry args={[ROAD_WIDTH, ROAD_LENGTH]} />
        <meshBasicMaterial ref={material} map={map} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]}>
        <planeGeometry args={[3000, 3000]} />
        <meshBasicMaterial color="#5f6b4f" />
      </mesh>
    </>
  )
}

export default TextureFilteringScene
