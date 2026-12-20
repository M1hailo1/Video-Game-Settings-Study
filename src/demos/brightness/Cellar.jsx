import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { brickTexture } from '../street/textures.js'

const WIDTH = 5.2
const HEIGHT = 3.6
const LENGTH = 22
const FRONT = 6
const PILLARS = [-1, -6.5, -12]

// bright clouds over a pale meadow: light tones that are easy to lose in pure white
function outsideTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 640
  const ctx = canvas.getContext('2d')
  const sky = ctx.createLinearGradient(0, 0, 0, 420)
  sky.addColorStop(0, '#b5d3ee')
  sky.addColorStop(1, '#e6eff5')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 512, 640)
  ctx.fillStyle = '#f7f9fa'
  for (const [x, y, r] of [
    [120, 150, 55],
    [180, 125, 70],
    [250, 155, 52],
    [340, 270, 45],
    [400, 250, 60],
    [460, 275, 45],
  ]) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#c5d9b0'
  ctx.beginPath()
  ctx.ellipse(150, 520, 380, 130, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#d6e3bd'
  ctx.fillRect(0, 520, 512, 120)
  ctx.fillStyle = '#9fba8d'
  for (const [x, size] of [
    [90, 60],
    [400, 80],
  ]) {
    ctx.beginPath()
    ctx.moveTo(x, 430 - size)
    ctx.lineTo(x + size * 0.45, 440)
    ctx.lineTo(x - size * 0.45, 440)
    ctx.fill()
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function Guard({ turn = 0, ...props }) {
  return (
    <group {...props} rotation-y={turn}>
      {[-0.13, 0.13].map((x) => (
        <mesh key={x} position={[x, 0.42, 0]}>
          <cylinderGeometry args={[0.1, 0.09, 0.84, 12]} />
          <meshStandardMaterial color="#4d4650" roughness={0.9} />
        </mesh>
      ))}
      <mesh position-y={1.08} scale={[1, 1, 0.65]}>
        <cylinderGeometry args={[0.3, 0.25, 0.72, 16]} />
        <meshStandardMaterial color="#6a5a66" roughness={0.9} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.35, 1.1, 0.04]} rotation-z={side * 0.16}>
          <capsuleGeometry args={[0.075, 0.55, 6, 12]} />
          <meshStandardMaterial color="#5f515c" roughness={0.9} />
        </mesh>
      ))}
      <mesh position-y={1.62}>
        <sphereGeometry args={[0.17, 20, 14]} />
        <meshStandardMaterial color="#a39a8c" roughness={0.7} />
      </mesh>
      <mesh position-y={1.67}>
        <sphereGeometry args={[0.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#80858e" roughness={0.5} />
      </mesh>
      <mesh position-y={1.68}>
        <cylinderGeometry args={[0.21, 0.31, 0.05, 20]} />
        <meshStandardMaterial color="#80858e" roughness={0.5} />
      </mesh>
      {[-0.065, 0.065].map((x) => (
        <mesh key={x} position={[x, 1.6, 0.155]}>
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshBasicMaterial color="#7a2a1c" />
        </mesh>
      ))}
      <mesh position={[0.5, 1, 0.1]}>
        <cylinderGeometry args={[0.022, 0.022, 2.1, 8]} />
        <meshStandardMaterial color="#7a6248" />
      </mesh>
      <mesh position={[0.5, 2.15, 0.1]}>
        <coneGeometry args={[0.07, 0.3, 8]} />
        <meshStandardMaterial color="#a8adb5" roughness={0.4} />
      </mesh>
    </group>
  )
}

function Torch(props) {
  return (
    <group {...props}>
      <mesh position-y={-0.22} rotation-z={-0.25}>
        <cylinderGeometry args={[0.05, 0.03, 0.5, 8]} />
        <meshStandardMaterial color="#4a3324" />
      </mesh>
      <mesh position={[0.06, 0.14, 0]} scale={[1, 1.9, 1]}>
        <sphereGeometry args={[0.1, 16, 12]} />
        <meshBasicMaterial color={[6, 2.6, 0.7]} />
      </mesh>
      <pointLight
        position={[0.35, 0.3, 0]}
        color="#ff9a45"
        intensity={9}
        distance={9}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.004}
      />
    </group>
  )
}

function Barrel(props) {
  return (
    <group {...props}>
      <mesh position-y={0.5} castShadow>
        <cylinderGeometry args={[0.36, 0.36, 1, 18]} />
        <meshStandardMaterial color="#6b4a2e" roughness={0.8} />
      </mesh>
      {[0.2, 0.8].map((y) => (
        <mesh key={y} position-y={y}>
          <cylinderGeometry args={[0.375, 0.375, 0.07, 18]} />
          <meshStandardMaterial color="#55585e" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

function Cellar() {
  const textures = useMemo(
    () => ({
      wall: brickTexture(LENGTH / 2.6, HEIGHT / 2.6, 24),
      end: brickTexture(WIDTH / 2.6, HEIGHT / 2.6, 24),
      floor: brickTexture(WIDTH / 3, LENGTH / 3, 30),
      outside: outsideTexture(),
    }),
    [],
  )
  useEffect(() => () => Object.values(textures).forEach((texture) => texture.dispose()), [textures])

  const middle = FRONT - LENGTH / 2
  const back = FRONT - LENGTH
  return (
    <>
      <color attach="background" args={['#000']} />
      <hemisphereLight args={['#6f7fa8', '#3a3230', 0.16]} />
      <pointLight position={[0, 1.7, back + 0.9]} color="#d8e8ff" intensity={7} distance={7} />

      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[(side * WIDTH) / 2, HEIGHT / 2, middle]}
          rotation-y={(-side * Math.PI) / 2}
          receiveShadow
        >
          <planeGeometry args={[LENGTH, HEIGHT]} />
          <meshStandardMaterial map={textures.wall} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, 0, middle]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[WIDTH, LENGTH]} />
        <meshStandardMaterial map={textures.floor} roughness={0.8} />
      </mesh>
      <mesh position={[0, HEIGHT, middle]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[WIDTH, LENGTH]} />
        <meshStandardMaterial color="#4a423c" roughness={1} />
      </mesh>
      <mesh position={[0, HEIGHT / 2, back]}>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        <meshStandardMaterial map={textures.end} roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.35, back + 0.02]}>
        <planeGeometry args={[2, 2.7]} />
        <meshBasicMaterial map={textures.outside} color={[2.6, 2.6, 2.6]} />
      </mesh>

      {PILLARS.map((z) =>
        [-1, 1].map((side) => (
          <mesh
            key={`${z}${side}`}
            position={[side * (WIDTH / 2 - 0.28), HEIGHT / 2, z]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.56, HEIGHT, 0.7]} />
            <meshStandardMaterial color="#6b625a" roughness={0.95} />
          </mesh>
        )),
      )}
      {PILLARS.map((z) => (
        <mesh key={z} position={[0, HEIGHT - 0.2, z]}>
          <boxGeometry args={[WIDTH, 0.4, 0.5]} />
          <meshStandardMaterial color="#5a4636" roughness={0.9} />
        </mesh>
      ))}

      <Torch position={[-WIDTH / 2 + 0.6, 2.15, -1]} />
      <Barrel position={[-1.9, 0, 0.6]} />
      <Barrel position={[-1.55, 0, -0.1]} />
      <Guard position={[1.95, 0, -2.6]} turn={-0.35} />
      <Guard position={[-1.85, 0, -8.2]} turn={0.3} />
      <Guard position={[1.8, 0, -9.6]} turn={-0.2} />
    </>
  )
}

export default Cellar
