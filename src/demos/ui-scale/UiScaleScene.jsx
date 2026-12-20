import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, MathUtils, SRGBColorSpace } from 'three'
import { HEIGHT, WIDTH, drawGameScreen } from './gameScreen.js'
import { DEVICES } from './reading.js'

const EYES = 1.12 // the center of every screen is at eye height

function useGameTexture(scale, texts) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = WIDTH
    canvas.height = HEIGHT
    drawGameScreen(canvas.getContext('2d'), scale / 100, texts)
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    result.anisotropy = 16
    return result
  }, [scale, texts])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

function Screen({ device, texture }) {
  const { width } = DEVICES[device]
  return (
    <mesh position-z={0.002}>
      <planeGeometry args={[width, (width * HEIGHT) / WIDTH]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

function Box({ size, color, ...props }) {
  return (
    <mesh {...props}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  )
}

function Lamp({ height, ...props }) {
  return (
    <group {...props}>
      <mesh position-y={height / 2}>
        <cylinderGeometry args={[0.012, 0.012, height, 8]} />
        <meshStandardMaterial color="#2a2622" />
      </mesh>
      <mesh position-y={height}>
        <cylinderGeometry args={[0.1, 0.16, 0.2, 24, 1, true]} />
        <meshStandardMaterial color="#000" emissive="#ffd08a" emissiveIntensity={1.4} side={2} />
      </mesh>
      <pointLight position-y={height} color="#ffc880" intensity={2.5} distance={5} />
    </group>
  )
}

function Room({ wall, children }) {
  return (
    <>
      <Box size={[9, 3, 0.1]} color="#8f8aa3" position={[0, 1.5, wall - 0.05]} />
      <mesh rotation-x={-Math.PI / 2} position-z={2}>
        <planeGeometry args={[9, 10]} />
        <meshStandardMaterial color="#8a6545" roughness={0.8} />
      </mesh>
      {children}
    </>
  )
}

function Plant(props) {
  return (
    <group {...props}>
      <mesh position-y={0.16}>
        <cylinderGeometry args={[0.16, 0.12, 0.32, 18]} />
        <meshStandardMaterial color="#a8603a" />
      </mesh>
      {[0, 1.3, 2.6, 3.9, 5.2].map((angle) => (
        <mesh
          key={angle}
          position={[Math.cos(angle) * 0.12, 0.6, Math.sin(angle) * 0.12]}
          rotation={[Math.sin(angle) * 0.4, 0, -Math.cos(angle) * 0.4]}
          scale={[0.1, 0.4, 0.03]}
        >
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color="#3a7a4a" />
        </mesh>
      ))}
    </group>
  )
}

function Tv({ texture }) {
  return (
    <Room wall={-0.1}>
      <group position-y={EYES}>
        <Box size={[1.25, 0.72, 0.05]} color="#0d0e11" position-z={-0.026} />
        <Screen device="tv" texture={texture} />
      </group>
      <Box size={[2.1, 0.45, 0.42]} color="#5a4636" position={[0, 0.23, 0.12]} />
      <Box size={[0.36, 0.07, 0.26]} color="#e8eaee" position={[-0.6, 0.49, 0.12]} />
      <Box size={[0.5, 0.06, 0.09]} color="#1b1c20" position={[0.1, 0.48, 0.2]} />
      <Lamp height={1.5} position={[1.25, 0, 0.1]} />
      <Plant position={[-1.35, 0, 0.1]} />
      <Box size={[0.42, 0.55, 0.02]} color="#c8a878" position={[-1.25, 1.55, -0.09]} />
    </Room>
  )
}

function Monitor({ texture }) {
  return (
    <Room wall={-0.4}>
      <Box size={[1.7, 0.04, 0.8]} color="#9a744f" position={[0, 0.74, 0.02]} />
      <group position-y={EYES}>
        <Box size={[0.62, 0.358, 0.03]} color="#15161a" position-z={-0.016} />
        <Screen device="monitor" texture={texture} />
      </group>
      <Box size={[0.05, 0.3, 0.03]} color="#24262c" position={[0, 0.9, -0.06]} />
      <Box size={[0.24, 0.015, 0.18]} color="#24262c" position={[0, 0.767, -0.04]} />
      <Box size={[0.44, 0.02, 0.14]} color="#24262c" position={[-0.05, 0.77, 0.27]} />
      <Box size={[0.06, 0.03, 0.1]} color="#24262c" position={[0.28, 0.775, 0.27]} />
      <group position={[0.52, 0.76, -0.1]}>
        <Lamp height={0.4} />
      </group>
      <mesh position={[-0.46, 0.81, 0.02]}>
        <cylinderGeometry args={[0.04, 0.035, 0.1, 20]} />
        <meshStandardMaterial color="#c9503f" />
      </mesh>
    </Room>
  )
}

function Hand({ side }) {
  const skin = { color: '#d2a585', roughness: 0.7 }
  return (
    <group position-x={side * 0.079}>
      {/* the palm behind the phone and a thumb in front of it */}
      <mesh position={[side * 0.012, -0.022, -0.02]} rotation-z={side * 0.35}>
        <capsuleGeometry args={[0.02, 0.06, 8, 16]} />
        <meshStandardMaterial {...skin} />
      </mesh>
      <mesh position={[side * 0.004, -0.02, 0.009]} rotation={[0, 0, side * 0.75]}>
        <capsuleGeometry args={[0.0085, 0.028, 8, 16]} />
        <meshStandardMaterial {...skin} />
      </mesh>
      <mesh position={[side * 0.035, -0.11, 0.01]} rotation={[-0.3, 0, side * 0.3]}>
        <capsuleGeometry args={[0.024, 0.13, 8, 16]} />
        <meshStandardMaterial color="#4a5a8a" roughness={0.9} />
      </mesh>
    </group>
  )
}

function Phone({ texture }) {
  return (
    <Room wall={-3}>
      <group position-y={EYES}>
        <Box size={[0.156, 0.075, 0.008]} color="#0d0e11" position-z={-0.0045} />
        <Screen device="phone" texture={texture} />
        <Hand side={-1} />
        <Hand side={1} />
        <pointLight position={[0.1, 0.2, 0.3]} intensity={0.15} />
      </group>
      <Box size={[2.1, 0.45, 0.42]} color="#5a4636" position={[0, 0.23, -2.75]} />
      <Lamp height={1.5} position={[1.25, 0, -2.8]} />
      <Plant position={[-1.35, 0, -2.8]} />
    </Room>
  )
}

const PLACES = { phone: Phone, monitor: Monitor, tv: Tv }

function UiScaleScene({ device, distance, scale, texts }) {
  const texture = useGameTexture(scale, texts)
  const shown = useRef(null)
  const Place = PLACES[device]

  useFrame(({ camera }, delta) => {
    // walk toward the chosen distance, but a different device starts right there
    const z =
      shown.current === device ? MathUtils.damp(camera.position.z, distance, 8, delta) : distance
    shown.current = device
    if (camera.near !== 0.02) {
      camera.near = 0.02
      camera.updateProjectionMatrix()
    }
    camera.position.set(0, EYES, z)
    camera.rotation.set(0, 0, 0)
  })

  return (
    <>
      <color attach="background" args={['#1c1a24']} />
      <hemisphereLight args={['#c8c0e0', '#4a3a30', 0.9]} />
      <directionalLight position={[2, 4, 5]} intensity={0.5} />
      <Place texture={texture} />
    </>
  )
}

export default UiScaleScene
