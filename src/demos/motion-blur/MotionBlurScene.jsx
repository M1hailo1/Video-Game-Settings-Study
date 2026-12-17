import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { BufferAttribute, Object3D, Quaternion, RingGeometry, Vector3 } from 'three'
import MotionBlur from './MotionBlur.jsx'
import {
  createAsphaltTexture,
  createBillboardTexture,
  createCheckerTexture,
  createGrassTexture,
} from './textures.js'
import { FIXED_VIEW } from './track.js'

const TRACK_RADIUS = 24
const TRACK_WIDTH = 8
const SPEED = 25 // m/s, 90 km/h
const ANGULAR_SPEED = SPEED / TRACK_RADIUS
const WHEEL_RADIUS = 0.34
const UP = new Vector3(0, 1, 0)
const SKY = '#9cc8ea'
const INNER = TRACK_RADIUS - TRACK_WIDTH / 2
const OUTER = TRACK_RADIUS + TRACK_WIDTH / 2

const textures = {}
function texture(name, create) {
  textures[name] ??= create()
  return textures[name]
}

// the car drives on a circle, so its pose at angle θ is the start pose rotated θ around the centre
function carPose(angle) {
  const position = new Vector3(0, 0, TRACK_RADIUS).applyAxisAngle(UP, angle)
  const forward = new Vector3(1, 0, 0).applyAxisAngle(UP, angle)
  return { position, forward, outward: position.clone().normalize() }
}

function chaseView(angle) {
  const { position, forward, outward } = carPose(angle)
  return {
    position: position.clone().addScaledVector(forward, -7).addScaledVector(outward, 1.5).setY(2.6),
    target: position.clone().addScaledVector(forward, 3).setY(0.8),
  }
}

function stripedRing(inner, outer, segments, colors) {
  const geometry = new RingGeometry(inner, outer, segments, 1).toNonIndexed()
  const count = geometry.attributes.position.count
  const data = new Float32Array(count * 3)
  // toNonIndexed gives 6 vertices (2 triangles) per segment
  for (let i = 0; i < count; i++) {
    const color = colors[Math.floor(i / 6) % colors.length]
    data.set(color, i * 3)
  }
  geometry.setAttribute('color', new BufferAttribute(data, 3))
  return geometry
}

function Kerb({ inner, outer }) {
  const geometry = useMemo(
    () =>
      stripedRing(inner, outer, 120, [
        [0.75, 0.08, 0.06],
        [0.9, 0.9, 0.9],
      ]),
    [inner, outer],
  )
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2} position-y={0.03}>
      <meshStandardMaterial vertexColors roughness={0.7} />
    </mesh>
  )
}

// places instances around the track; each item is [angle, radius, scale]
function Ring({ items, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dummy = new Object3D()
    items.forEach(([angle, radius, scale], i) => {
      dummy.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius)
      dummy.rotation.set(0, angle, 0)
      dummy.scale.setScalar(scale)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [items])

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]}>
      {children}
    </instancedMesh>
  )
}

const POSTS = Array.from({ length: 90 }, (_, i) => [(i / 90) * Math.PI * 2, OUTER + 1.6, 1])
const TREES = Array.from({ length: 70 }, (_, i) => [
  (i / 70) * Math.PI * 2 + (i % 3) * 0.02,
  OUTER + 8 + ((i * 37) % 11),
  0.8 + ((i * 53) % 7) / 10,
])
const BOARDS = [0.6, 1.5, 2.4, 3.3, 4.2, 5.1]

function Track() {
  const grass = texture('grass', createGrassTexture)
  const asphalt = texture('asphalt', createAsphaltTexture)
  const checker = texture('checker', createCheckerTexture)
  const billboard = texture('billboard', createBillboardTexture)

  return (
    <>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial map={grass} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
        <ringGeometry args={[INNER, OUTER, 160, 1]} />
        <meshStandardMaterial map={asphalt} roughness={0.85} />
      </mesh>
      <Kerb inner={INNER - 0.7} outer={INNER} />
      <Kerb inner={OUTER} outer={OUTER + 0.7} />

      <mesh rotation-x={-Math.PI / 2} position={[0, 0.04, TRACK_RADIUS]} rotation-z={Math.PI / 2}>
        <planeGeometry args={[TRACK_WIDTH, 1.2]} />
        <meshStandardMaterial map={checker} roughness={0.8} />
      </mesh>
      {[INNER - 1.2, OUTER + 1.2].map((z) => (
        <mesh key={z} position={[0, 3, z]}>
          <boxGeometry args={[0.4, 6, 0.4]} />
          <meshStandardMaterial color="#d8d8d8" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 6.2, TRACK_RADIUS]}>
        <boxGeometry args={[0.4, 1.2, TRACK_WIDTH + 2.8]} />
        <meshStandardMaterial color="#202227" roughness={0.6} />
      </mesh>
      <mesh position={[-0.21, 6.2, TRACK_RADIUS]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[TRACK_WIDTH + 2.4, 1]} />
        <meshStandardMaterial map={checker} roughness={0.8} />
      </mesh>

      <Ring items={POSTS}>
        <boxGeometry args={[0.2, 1.2, 0.2]} />
        <meshStandardMaterial color="#f0f0f0" roughness={0.6} />
      </Ring>
      <Ring items={TREES}>
        <coneGeometry args={[1.4, 4.5, 8]} />
        <meshStandardMaterial color="#2f6b34" roughness={0.9} flatShading />
      </Ring>

      {BOARDS.map((angle) => (
        <group key={angle} rotation-y={angle}>
          <mesh position={[0, 1.4, OUTER + 3]}>
            <boxGeometry args={[5, 1.8, 0.15]} />
            <meshStandardMaterial color="#2a2c31" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.4, OUTER + 2.92]} rotation-y={Math.PI}>
            <planeGeometry args={[4.8, 1.6]} />
            <meshStandardMaterial map={billboard} roughness={0.7} />
          </mesh>
        </group>
      ))}
    </>
  )
}

function Wheel({ position, wheelRef }) {
  return (
    <group position={position}>
      <group ref={wheelRef}>
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.26, 24]} />
          <meshStandardMaterial color="#17181b" roughness={0.9} />
        </mesh>
        {/* spokes make the spin visible, and alias into the "wagon wheel" effect without blur */}
        {Array.from({ length: 5 }, (_, i) => (
          <mesh
            key={i}
            position-x={position[0] > 0 ? 0.135 : -0.135}
            rotation-x={(i / 5) * Math.PI * 2}
          >
            <boxGeometry args={[0.02, 0.4, 0.07]} />
            <meshStandardMaterial color="#d9dce2" roughness={0.3} metalness={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

const WHEELS = [
  [-0.9, WHEEL_RADIUS, 1.35],
  [0.9, WHEEL_RADIUS, 1.35],
  [-0.9, WHEEL_RADIUS, -1.35],
  [0.9, WHEEL_RADIUS, -1.35],
]
const turn = new Quaternion()

// the driver canvas advances the shared angle; in follow mode it also turns the camera with the car
function Car({ motionRef, driver, follow }) {
  const pivot = useRef(null)
  const wheels = useRef([])
  const camera = useThree((state) => state.camera)
  const controls = useThree((state) => state.controls)

  useFrame((_, delta) => {
    if (driver) {
      const step = delta * ANGULAR_SPEED
      motionRef.current += step
      if (follow && controls) {
        turn.setFromAxisAngle(UP, step)
        camera.position.applyQuaternion(turn)
        camera.quaternion.premultiply(turn)
        controls.target.applyQuaternion(turn)
        // turning the saved view too makes "Reset view" return to the chase camera
        controls.position0.applyQuaternion(turn)
        controls.target0.applyQuaternion(turn)
      }
    }
    pivot.current.rotation.y = motionRef.current
    const spin = (motionRef.current * TRACK_RADIUS) / WHEEL_RADIUS
    wheels.current.forEach((wheel) => (wheel.rotation.x = spin))
  })

  return (
    <group ref={pivot}>
      <group position={[0, 0, TRACK_RADIUS]} rotation-y={Math.PI / 2}>
        <mesh position={[0, 0.58, 0]}>
          <boxGeometry args={[1.7, 0.5, 4.1]} />
          <meshStandardMaterial color="#d4402a" roughness={0.35} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.84, 0]}>
          <boxGeometry args={[0.45, 0.02, 4.12]} />
          <meshStandardMaterial color="#f4f1e8" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.05, -0.3]}>
          <boxGeometry args={[1.4, 0.45, 1.8]} />
          <meshStandardMaterial color="#1b1d22" roughness={0.15} metalness={0.6} />
        </mesh>
        <mesh position={[0, 1.15, -1.95]}>
          <boxGeometry args={[1.8, 0.08, 0.4]} />
          <meshStandardMaterial color="#1b1d22" roughness={0.5} />
        </mesh>
        {WHEELS.map((position, i) => (
          <Wheel
            key={i}
            position={position}
            wheelRef={(wheel) => {
              wheels.current[i] = wheel
            }}
          />
        ))}
      </group>
    </group>
  )
}

function CameraMode({ follow, motionRef }) {
  const camera = useThree((state) => state.camera)
  const controls = useThree((state) => state.controls)

  useEffect(() => {
    if (!controls) return
    const view = follow
      ? chaseView(motionRef.current)
      : {
          position: new Vector3(...FIXED_VIEW.position),
          target: new Vector3(...FIXED_VIEW.target),
        }
    camera.position.copy(view.position)
    controls.target.copy(view.target)
    controls.update()
    controls.saveState()
  }, [follow, controls, camera, motionRef])

  return null
}

function MotionBlurScene({ blur, motionRef, driver = false, follow = false, sizeRef, memoryRef }) {
  return (
    <>
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={[SKY, 60, 170]} />
      <hemisphereLight args={['#dbeaff', '#4a5a3a', 1.2]} />
      <directionalLight position={[30, 40, 20]} intensity={2} />

      <Track />
      <Car motionRef={motionRef} driver={driver} follow={follow} />
      {driver && <CameraMode follow={follow} motionRef={motionRef} />}

      <MotionBlur {...blur} sizeRef={sizeRef} memoryRef={memoryRef} />
    </>
  )
}

export default MotionBlurScene
