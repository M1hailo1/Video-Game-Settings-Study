import { PerspectiveCamera, RenderTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { MathUtils, Shape } from 'three'
import { useStickInput } from './input.js'
import { applyDeadzone, MAX_TURN, readStick, simulatedThumb } from './stick.js'

const SCREEN = [5.2, 2.5]
const MAX_TILT = 0.42
const MAX_PITCH = 0.45
const ACTIVE = '#4fd1c5'
const IDLE = '#3a4150'

const random = (seed) => {
  const value = Math.sin(seed * 127.1) * 43758.5453
  return value - Math.floor(value)
}

// trees all around, because a drifting camera can end up facing anywhere
const TREES = Array.from({ length: 46 }, (_, i) => {
  const angle = (i / 46) * Math.PI * 2 + random(i) * 0.1
  const distance = 16 + random(i + 50) * 22
  return {
    x: Math.sin(angle) * distance,
    z: -Math.cos(angle) * distance,
    size: 0.8 + random(i + 100) * 0.9,
  }
})
const HOUSES = Array.from({ length: 6 }, (_, i) => {
  const angle = (i / 6) * Math.PI * 2 + 0.45
  return { angle, x: Math.sin(angle) * 14, z: -Math.cos(angle) * 14 }
})

function GameWorld({ viewRef }) {
  const cameraRef = useRef(null)
  useFrame(() => {
    cameraRef.current.rotation.set(viewRef.current.pitch, viewRef.current.yaw, 0, 'YXZ')
  })
  return (
    <>
      <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 1.7, 0]} fov={45} />
      <color attach="background" args={['#9cc4e4']} />
      <fog attach="fog" args={['#9cc4e4', 20, 60]} />
      <hemisphereLight args={['#e4f0fb', '#6d7a55', 2]} />
      <directionalLight position={[6, 10, 4]} intensity={2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial color="#7fa05f" />
      </mesh>
      {TREES.map(({ x, z, size }, i) => (
        <group key={i} position={[x, 0, z]} scale={size}>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.15, 0.2, 1.2, 8]} />
            <meshStandardMaterial color="#6b4b32" />
          </mesh>
          <mesh position={[0, 2.5, 0]}>
            <coneGeometry args={[1.2, 3.2, 8]} />
            <meshStandardMaterial color="#3f7548" flatShading />
          </mesh>
        </group>
      ))}
      {HOUSES.map(({ angle, x, z }) => (
        <group key={angle} position={[x, 0, z]} rotation={[0, -angle, 0]}>
          <mesh position={[0, 1, 0]}>
            <boxGeometry args={[3, 2, 2.4]} />
            <meshStandardMaterial color="#d9c7a3" />
          </mesh>
          <mesh position={[0, 2.6, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[2.5, 1.2, 4]} />
            <meshStandardMaterial color="#a8503c" flatShading />
          </mesh>
          <mesh position={[0, 0.7, 1.21]}>
            <planeGeometry args={[0.7, 1.4]} />
            <meshStandardMaterial color="#5b3b28" />
          </mesh>
        </group>
      ))}
      {/* the target the crosshair starts on */}
      <group position={[0, 1.7, -9]}>
        {[
          [0.6, '#f4f1ea'],
          [0.42, '#d9463e'],
          [0.24, '#f4f1ea'],
          [0.1, '#d9463e'],
        ].map(([radius, color], i) => (
          <mesh key={radius} position={[0, 0, i * 0.01]}>
            <circleGeometry args={[radius, 32]} />
            <meshStandardMaterial color={color} />
          </mesh>
        ))}
        <mesh position={[0, -1.1, -0.03]}>
          <boxGeometry args={[0.1, 1.2, 0.04]} />
          <meshStandardMaterial color="#5b3b28" />
        </mesh>
      </group>
    </>
  )
}

function Monitor({ viewRef }) {
  const [w, h] = SCREEN
  return (
    <group position={[0, 1.65, -1]}>
      <mesh position={[0, 0, -0.08]}>
        <boxGeometry args={[w + 0.16, h + 0.16, 0.12]} />
        <meshStandardMaterial color="#14161c" />
      </mesh>
      <mesh>
        <planeGeometry args={SCREEN} />
        <meshBasicMaterial>
          <RenderTexture attach="map" width={1040} height={500} samples={4}>
            <GameWorld viewRef={viewRef} />
          </RenderTexture>
        </meshBasicMaterial>
      </mesh>
      {[
        [0.16, 0.018],
        [0.018, 0.16],
      ].map((size) => (
        <mesh key={size[0]} position={[0, 0, 0.01]}>
          <planeGeometry args={size} />
          <meshBasicMaterial color="#fff" toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function controllerShape() {
  const shape = new Shape()
  shape.moveTo(0, 0.6)
  shape.lineTo(0.7, 0.6)
  shape.bezierCurveTo(1.15, 0.66, 1.35, 0.5, 1.45, 0.1)
  shape.bezierCurveTo(1.55, -0.3, 1.66, -0.75, 1.5, -0.98)
  shape.bezierCurveTo(1.32, -1.15, 1.08, -0.95, 0.92, -0.62)
  shape.bezierCurveTo(0.82, -0.45, 0.7, -0.42, 0.5, -0.42)
  shape.lineTo(-0.5, -0.42)
  shape.bezierCurveTo(-0.7, -0.42, -0.82, -0.45, -0.92, -0.62)
  shape.bezierCurveTo(-1.08, -0.95, -1.32, -1.15, -1.5, -0.98)
  shape.bezierCurveTo(-1.66, -0.75, -1.55, -0.3, -1.45, 0.1)
  shape.bezierCurveTo(-1.35, 0.5, -1.15, 0.66, -0.7, 0.6)
  shape.closePath()
  return shape
}

const EXTRUDE = {
  depth: 0.22,
  bevelSize: 0.08,
  bevelThickness: 0.1,
  bevelSegments: 6,
  curveSegments: 24,
}
const FACE = 0.32
const BUTTONS = [
  [0, 0.17, '#4fb573'],
  [0.17, 0, '#d9534a'],
  [0, -0.17, '#4a86d9'],
  [-0.17, 0, '#d9b24a'],
]
// cylinders stand along y, the controller's face looks along z
const FLAT = [Math.PI / 2, 0, 0]

function StickBase({ x, ringRef }) {
  return (
    <>
      <mesh position={[x, -0.14, FACE]} rotation={FLAT}>
        <cylinderGeometry args={[0.28, 0.3, 0.04, 40]} />
        <meshStandardMaterial color="#15171d" />
      </mesh>
      <mesh position={[x, -0.14, FACE + 0.03]}>
        <torusGeometry args={[0.28, 0.02, 12, 48]} />
        <meshBasicMaterial ref={ringRef} color={IDLE} toneMapped={false} />
      </mesh>
    </>
  )
}

function StickTop() {
  return (
    <>
      <mesh position={[0, 0, 0.1]} rotation={FLAT}>
        <cylinderGeometry args={[0.08, 0.11, 0.22, 20]} />
        <meshStandardMaterial color="#1b1e25" />
      </mesh>
      <mesh position={[0, 0, 0.23]} rotation={FLAT}>
        <cylinderGeometry args={[0.19, 0.17, 0.07, 36]} />
        <meshStandardMaterial color="#4a5162" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.265]}>
        <torusGeometry args={[0.16, 0.022, 10, 36]} />
        <meshStandardMaterial color="#5d6579" roughness={0.9} />
      </mesh>
    </>
  )
}

function Controller({ stickRef, thumbRef, ringRef }) {
  const shape = useMemo(() => controllerShape(), [])
  return (
    <group position={[0.35, -0.72, 0.9]} rotation={[-0.55, 0, 0]}>
      <mesh>
        <extrudeGeometry args={[shape, EXTRUDE]} />
        <meshStandardMaterial color="#d5dae4" roughness={0.55} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 1, 0.66, 0.12]}>
          <boxGeometry args={[0.5, 0.14, 0.2]} />
          <meshStandardMaterial color="#2a2e38" />
        </mesh>
      ))}

      <group position={[-1, 0.22, FACE]}>
        <mesh>
          <boxGeometry args={[0.42, 0.14, 0.08]} />
          <meshStandardMaterial color="#2a2e38" />
        </mesh>
        <mesh>
          <boxGeometry args={[0.14, 0.42, 0.08]} />
          <meshStandardMaterial color="#2a2e38" />
        </mesh>
      </group>
      {BUTTONS.map(([x, y, color]) => (
        <mesh key={color} position={[1 + x, 0.22 + y, FACE + 0.02]} rotation={FLAT}>
          <cylinderGeometry args={[0.075, 0.08, 0.08, 24]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.34, FACE]}>
          <boxGeometry args={[0.16, 0.06, 0.04]} />
          <meshStandardMaterial color="#2a2e38" />
        </mesh>
      ))}

      <StickBase x={-0.5} />
      <group position={[-0.5, -0.14, FACE]}>
        <StickTop />
      </group>
      <StickBase x={0.5} ringRef={ringRef} />
      <group ref={stickRef} position={[0.5, -0.14, FACE]}>
        <StickTop />
        {/* the thumb is only there while someone holds the stick */}
        <mesh ref={thumbRef} position={[0.14, -0.2, 0.4]} rotation={[0.35, 0, 0.6]}>
          <capsuleGeometry args={[0.11, 0.42, 8, 20]} />
          <meshStandardMaterial color="#d9a07c" transparent />
        </mesh>
      </group>
    </group>
  )
}

function DeadzoneScene({ settingsRef, wear, mode, onTakeOver, onLeave, onFrame }) {
  // the viewer sends pointer events to the element around the canvas, not the canvas itself
  const surface = useThree((state) => state.events.connected ?? state.gl.domElement)
  const camera = useThree((state) => state.camera)
  const input = useStickInput(mode === 'you', surface, onTakeOver, onLeave)
  const viewRef = useRef({ yaw: 0, pitch: 0 })
  const timeRef = useRef(0)
  const stickRef = useRef(null)
  const thumbRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    camera.lookAt(0, 0.65, 0)
  }, [camera])

  // both modes start from the target with the stick at rest
  useEffect(() => {
    timeRef.current = 0
    viewRef.current.yaw = 0
    viewRef.current.pitch = 0
  }, [mode])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    timeRef.current += dt
    const time = timeRef.current
    if (mode === 'bot' && input.wantsControl()) onTakeOver()

    const thumb = mode === 'you' ? input.read(dt) : simulatedThumb(time)
    const raw = thumb.real ? { x: thumb.x, y: thumb.y } : readStick(thumb, wear, time)
    const out = applyDeadzone(raw, settingsRef.current)

    const view = viewRef.current
    if (thumb.recentering) {
      // the short way round, after however many turns the drift made
      view.yaw = Math.atan2(Math.sin(view.yaw), Math.cos(view.yaw))
      view.yaw = MathUtils.damp(view.yaw, 0, 10, dt)
      view.pitch = MathUtils.damp(view.pitch, 0, 10, dt)
    } else {
      const turn = MathUtils.degToRad(MAX_TURN) * dt
      view.yaw -= out.x * turn
      view.pitch = MathUtils.clamp(view.pitch + out.y * turn * 0.6, -MAX_PITCH, MAX_PITCH)
    }

    stickRef.current.rotation.set(-raw.y * MAX_TILT, raw.x * MAX_TILT, 0)
    const material = thumbRef.current.material
    material.opacity = MathUtils.damp(material.opacity, thumb.touching ? 1 : 0, 14, dt)
    thumbRef.current.visible = material.opacity > 0.02
    ringRef.current.color.set(out.x || out.y ? ACTIVE : IDLE)

    onFrame({ raw, out, real: Boolean(thumb.real), settings: settingsRef.current })
  })

  return (
    <>
      <color attach="background" args={['#1c2029']} />
      <hemisphereLight args={['#dfe7f5', '#3a3f4c', 1.6]} />
      <directionalLight position={[-3, 5, 6]} intensity={2} />
      <mesh position={[0, -1.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 12]} />
        <meshStandardMaterial color="#4a382c" />
      </mesh>
      <Monitor viewRef={viewRef} />
      <Controller stickRef={stickRef} thumbRef={thumbRef} ringRef={ringRef} />
    </>
  )
}

export default DeadzoneScene
