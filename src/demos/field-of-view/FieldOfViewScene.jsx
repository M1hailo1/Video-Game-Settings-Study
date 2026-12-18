import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { CanvasTexture, Matrix4, RepeatWrapping, SRGBColorSpace } from 'three'
import {
  EYE,
  HALF_WIDTH,
  HEIGHT,
  LOOP,
  nearbyTargets,
  RUN_SPEED,
  TARGETS,
  verticalFov,
  weaponScale,
} from './fov.js'
import { useDragLook } from './look.js'

const MODULE = 8
const DUMMY = '#e2793a'
const FOG = '#1b2230'
const SIDES = [-1, 1]
// one copy of the hallway behind the player and two ahead, the fog hides the ends
const COPIES = [LOOP, 0, -LOOP]
const LENGTH = LOOP * COPIES.length
const MIDDLE = -LOOP / 2

// [x, z] places every `step` metres along the whole hallway
const along = (step, start, sides) =>
  COPIES.flatMap((offset) =>
    Array.from({ length: LOOP / step }, (_, i) => offset - start - i * step),
  ).flatMap((z) => sides.map((x) => [x, z]))

const PILLARS = along(MODULE, 0, [-HALF_WIDTH + 0.12, HALF_WIDTH - 0.12])
const LAMPS = along(MODULE, 0, [-HALF_WIDTH + 0.42, HALF_WIDTH - 0.42])
const CEILING_LIGHTS = along(MODULE, MODULE / 2, [0])
const DOORS = along(MODULE * 2, MODULE / 2, [-HALF_WIDTH + 0.03, HALF_WIDTH - 0.03])
const DUMMIES = COPIES.flatMap((offset) => TARGETS.map(({ x, z }) => [x, z + offset]))

function makeTexture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = 8
  return texture
}

function drawTiles(ctx, w, h) {
  ctx.fillStyle = '#262c38'
  ctx.fillRect(0, 0, w, h)
  const half = w / 2
  for (const [x, y, color] of [
    [0, 0, '#8b93a3'],
    [half, 0, '#7a8292'],
    [0, half, '#7a8292'],
    [half, half, '#8b93a3'],
  ]) {
    ctx.fillStyle = color
    ctx.fillRect(x + 3, y + 3, half - 6, half - 6)
  }
}

// a wall panel, darker at the bottom, with a stripe at hip height
function drawPanel(ctx, w, h) {
  const shade = ctx.createLinearGradient(0, 0, 0, h)
  shade.addColorStop(0, '#8a96aa')
  shade.addColorStop(0.25, '#b4bfd0')
  shade.addColorStop(1, '#7d8799')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#2f9c92'
  ctx.fillRect(0, h * 0.62, w, h * 0.05)
  ctx.fillStyle = '#39414f'
  ctx.fillRect(0, h * 0.95, w, h * 0.05)
  ctx.fillRect(0, 0, 2, h)
}

// the same mesh drawn at many [x, z] places in one go
function Repeated({ places, y, rotation = 0, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const matrix = new Matrix4()
    places.forEach(([x, z], i) => {
      ref.current.setMatrixAt(i, matrix.makeRotationX(rotation).setPosition(x, y, z))
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [places, y, rotation])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, places.length]} frustumCulled={false}>
      {children}
    </instancedMesh>
  )
}

function Hallway() {
  const textures = useMemo(() => {
    const floor = makeTexture(256, 256, drawTiles)
    floor.repeat.set(HALF_WIDTH, LENGTH / 2)
    const wall = makeTexture(128, 256, drawPanel)
    wall.repeat.set(LENGTH / 2, 1)
    return { floor, wall }
  }, [])
  useEffect(() => () => Object.values(textures).forEach((texture) => texture.dispose()), [textures])

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, MIDDLE]}>
        <planeGeometry args={[HALF_WIDTH * 2, LENGTH]} />
        <meshStandardMaterial map={textures.floor} roughness={0.8} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HEIGHT, MIDDLE]}>
        <planeGeometry args={[HALF_WIDTH * 2, LENGTH]} />
        <meshStandardMaterial color="#6d7686" emissive="#3a4252" />
      </mesh>
      {SIDES.map((side) => (
        <mesh
          key={side}
          rotation={[0, (-side * Math.PI) / 2, 0]}
          position={[side * HALF_WIDTH, HEIGHT / 2, MIDDLE]}
        >
          <planeGeometry args={[LENGTH, HEIGHT]} />
          <meshStandardMaterial map={textures.wall} />
        </mesh>
      ))}

      <Repeated places={PILLARS} y={HEIGHT / 2}>
        <boxGeometry args={[0.24, HEIGHT, 0.5]} />
        <meshStandardMaterial color="#4c5566" />
      </Repeated>
      {/* round lamps, because a stretched ball is easy to notice */}
      <Repeated places={LAMPS} y={2.25}>
        <sphereGeometry args={[0.18, 24, 16]} />
        <meshStandardMaterial color="#ffe3ae" emissive="#ffc766" emissiveIntensity={0.7} />
      </Repeated>
      <Repeated places={CEILING_LIGHTS} y={HEIGHT - 0.03}>
        <boxGeometry args={[1.6, 0.06, 0.5]} />
        <meshBasicMaterial color="#f4f8ff" />
      </Repeated>
      <Repeated places={DOORS} y={1.1}>
        <boxGeometry args={[0.06, 2.2, 1.2]} />
        <meshStandardMaterial color="#b5483c" />
      </Repeated>

      <Repeated places={DUMMIES} y={0.02} rotation={-Math.PI / 2}>
        <circleGeometry args={[0.42, 24]} />
        <meshBasicMaterial color="#000" transparent opacity={0.3} depthWrite={false} />
      </Repeated>
      <Repeated places={DUMMIES} y={0.25}>
        <cylinderGeometry args={[0.04, 0.04, 0.5]} />
        <meshStandardMaterial color="#444" />
      </Repeated>
      <Repeated places={DUMMIES} y={1.02}>
        <capsuleGeometry args={[0.24, 0.6, 4, 16]} />
        <meshStandardMaterial color={DUMMY} />
      </Repeated>
      <Repeated places={DUMMIES} y={1.68}>
        <sphereGeometry args={[0.16, 20, 14]} />
        <meshStandardMaterial color={DUMMY} />
      </Repeated>
    </>
  )
}

function Arm({ position, rotation }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <sphereGeometry args={[0.036, 16, 12]} />
        <meshStandardMaterial color="#23262d" />
      </mesh>
      <mesh position={[0, 0, 0.17]} rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.036, 0.26, 4, 12]} />
        <meshStandardMaterial color="#4d5b46" />
      </mesh>
    </group>
  )
}

function Weapon() {
  return (
    <>
      <mesh>
        <boxGeometry args={[0.05, 0.075, 0.34]} />
        <meshStandardMaterial color="#4a505a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.005, -0.25]}>
        <boxGeometry args={[0.042, 0.05, 0.18]} />
        <meshStandardMaterial color="#2c3038" />
      </mesh>
      <mesh position={[0, 0.005, -0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.011, 0.011, 0.18]} />
        <meshStandardMaterial color="#1d1f23" />
      </mesh>
      <mesh position={[0, -0.09, -0.06]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[0.032, 0.13, 0.06]} />
        <meshStandardMaterial color="#2c3038" />
      </mesh>
      <mesh position={[0, 0.055, 0]}>
        <boxGeometry args={[0.024, 0.035, 0.08]} />
        <meshStandardMaterial color="#1d1f23" />
      </mesh>
      <mesh position={[0, 0.058, 0.041]}>
        <circleGeometry args={[0.008, 16]} />
        <meshBasicMaterial color="#2b7f78" />
      </mesh>
      <Arm position={[0.005, -0.075, 0.1]} rotation={[0.35, 0.2, 0]} />
      <Arm position={[-0.02, -0.04, -0.24]} rotation={[0.35, -0.5, 0]} />
    </>
  )
}

function DragLook({ motionRef, fov }) {
  // the viewer sends pointer events to the element around the canvas, not the canvas itself
  const surface = useThree((state) => state.events.connected ?? state.gl.domElement)
  useDragLook(surface, motionRef, fov)
  return null
}

// follower = the comparison side: it copies the run, the main side drives it
function FieldOfViewScene({
  fov,
  weaponFov,
  running = false,
  motionRef,
  follower = false,
  onFrame,
}) {
  const weaponRef = useRef(null)
  const swayRef = useRef(null)

  useEffect(() => {
    if (!follower) return
    const motion = motionRef.current
    motion.comparing = true
    return () => {
      motion.comparing = false
    }
  }, [follower, motionRef])

  useFrame(({ camera, size }, delta) => {
    const motion = motionRef.current
    if (!follower && running) motion.distance += Math.min(delta, 0.05) * RUN_SPEED

    camera.rotation.order = 'YXZ'
    camera.position.set(0, EYE, -(motion.distance % LOOP))
    camera.rotation.set(motion.pitch, motion.yaw, 0)
    camera.fov = verticalFov(fov, size.width / size.height)
    camera.updateProjectionMatrix()

    const scale = weaponScale(fov, weaponFov ?? fov)
    weaponRef.current.position.copy(camera.position)
    weaponRef.current.quaternion.copy(camera.quaternion)
    weaponRef.current.scale.set(scale, scale, 1)
    const step = motion.distance * 2.2
    swayRef.current.position.set(
      0.15 + Math.sin(step) * 0.006,
      -0.15 - Math.abs(Math.cos(step)) * 0.006,
      -0.55,
    )

    onFrame?.({
      yaw: motion.yaw,
      fov,
      verticalFov: camera.fov,
      comparing: motion.comparing,
      targets: nearbyTargets(motion.distance, motion.yaw, fov),
    })
  })

  return (
    <>
      <color attach="background" args={[FOG]} />
      <fog attach="fog" args={[FOG, 14, 46]} />
      <hemisphereLight args={['#e6eefc', '#6b7080', 2]} />
      <directionalLight position={[2, 6, 4]} intensity={1.2} />
      <Hallway />
      <group ref={weaponRef}>
        <group ref={swayRef} scale={0.75}>
          <Weapon />
        </group>
      </group>
      {!follower && <DragLook motionRef={motionRef} fov={fov} />}
    </>
  )
}

export default FieldOfViewScene
