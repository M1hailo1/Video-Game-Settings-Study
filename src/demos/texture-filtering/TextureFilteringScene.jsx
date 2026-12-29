import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, MeshBasicMaterial, MeshStandardMaterial, Vector3 } from 'three'
import { createSky } from '../anti-aliasing/water.js'
import { useDispose } from '../volumetrics/shapes.js'
import {
  BLOCK,
  createBirds,
  createBlock,
  createCables,
  createGround,
  createSignTexture,
  createTower,
  createTram,
  createWalls,
  SIGNS,
  TRACK,
} from './models.js'
import { createFilterTexture, FACADES, ROAD_LENGTH, TEXTURES } from './textures.js'

const SPEED = 6
const NEAR_END = BLOCK
const SUN = new Vector3(-0.62, 0.62, -0.48).normalize()
const BLOCKS = Array.from({ length: ROAD_LENGTH / BLOCK }, (_, i) => i)
const HAZE = '#dcc9b2'

// the oncoming tram, in metres from the camera
const TRAM = { start: -48, from: -300, to: 40, speed: 1.9 }

function Signs({ texts }) {
  const textures = useMemo(
    () => texts.map((text, i) => createSignTexture(text, SIGNS[i].color)),
    [texts],
  )
  useDispose(textures)
  return SIGNS.map(({ position }, i) => (
    <mesh key={position[2]} position={position}>
      <boxGeometry args={[1.5, 0.75, 0.06]} />
      <meshBasicMaterial map={textures[i]} />
    </mesh>
  ))
}

// the street moves towards the camera like you are riding a tram; it repeats every block
function TextureFilteringScene({
  texture,
  filter,
  anisotropy,
  mipColors,
  motionRef,
  driver,
  paused,
  signs,
}) {
  const map = useMemo(
    () => createFilterTexture(texture, mipColors, filter, anisotropy),
    [texture, mipColors, filter, anisotropy],
  )
  useEffect(() => () => map.dispose(), [map])
  const facades = useMemo(
    () => FACADES.map((_, i) => createFilterTexture(`facade${i}`, mipColors, filter, anisotropy)),
    [mipColors, filter, anisotropy],
  )
  useDispose(facades)

  const parts = useMemo(
    () => ({
      painted: new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: DoubleSide }),
      bird: new MeshBasicMaterial({ color: '#4a4f5c', side: DoubleSide }),
      sky: createSky(SUN),
      ground: createGround(),
      block: createBlock(),
      cables: createCables(),
      tower: createTower(),
      tram: createTram(),
      birds: createBirds(),
      line: createSignTexture('2', '#1f2226', 150),
    }),
    [],
  )
  useDispose(parts)
  const walls = useMemo(() => createWalls(), [])
  useDispose(walls)

  const ground = useRef(null)
  const street = useRef(null)
  const tram = useRef(null)
  const birds = useRef(null)

  useFrame((_, delta) => {
    if (driver && !paused) motionRef.current += Math.min(delta, 0.1) * SPEED
    const motion = motionRef.current
    ground.current.map.offset.y = motion / TEXTURES[texture].tile[1]
    street.current.position.z = motion % BLOCK
    const { start, from, to, speed } = TRAM
    tram.current.position.z = from + ((start - from + motion * speed) % (to - from))
    birds.current.position.x = 26 * Math.sin(motion * 0.02)
    birds.current.position.y = 62 + 3 * Math.sin(motion * 0.05)
  })

  return (
    <>
      <fog attach="fog" args={[HAZE, 90, 420]} />
      <hemisphereLight args={['#d5e2f2', '#a08c70', 1.6]} />
      <directionalLight position={SUN} color="#ffe6c0" intensity={2.6} />
      <mesh material={parts.sky} renderOrder={-1} frustumCulled={false}>
        <sphereGeometry args={[700, 32, 16]} />
      </mesh>

      <mesh geometry={parts.ground} position={[0, 0, NEAR_END - ROAD_LENGTH / 2]}>
        <meshBasicMaterial ref={ground} map={map} vertexColors />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.4, 0]}>
        <planeGeometry args={[1600, 1600]} />
        <meshBasicMaterial color="#a39a86" />
      </mesh>

      <group ref={street}>
        {BLOCKS.map((i) => (
          <group key={i} position={[0, 0, NEAR_END - i * BLOCK]}>
            <mesh geometry={parts.block} material={parts.painted} />
            {walls.map((geometry, kind) => (
              <mesh key={geometry.uuid} geometry={geometry}>
                <meshBasicMaterial map={facades[kind]} vertexColors />
              </mesh>
            ))}
            <Signs texts={signs} />
          </group>
        ))}
      </group>

      <mesh geometry={parts.cables} material={parts.painted} />
      <group ref={tram} position-x={-TRACK}>
        <mesh geometry={parts.tram} material={parts.painted} />
        <mesh position={[0, 3.25, 5.3]}>
          <boxGeometry args={[0.8, 0.4, 0.1]} />
          <meshBasicMaterial map={parts.line} />
        </mesh>
      </group>
      <mesh geometry={parts.tower} material={parts.painted} position={[0, 0, -345]} />
      <mesh ref={birds} geometry={parts.birds} material={parts.bird} position={[0, 62, -300]} />
    </>
  )
}

export default TextureFilteringScene
