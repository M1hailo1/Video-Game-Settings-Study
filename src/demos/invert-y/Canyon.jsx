import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BackSide, Color, DoubleSide, Object3D, Vector3 } from 'three'
import { useLockedMouse } from '../mouse-sensitivity/input.js'
import { useDispose } from '../volumetrics/shapes.js'
import { ringGeometry, riverGeometry, sceneryGeometry, terrainGeometry } from './canyon.js'
import {
  GAP,
  LENGTH,
  MIDDLE,
  nextRing,
  pathAt,
  pullOf,
  ringAt,
  slopeAt,
  stepFlight,
} from './flight.js'
import {
  cockpitGeometry,
  elevatorGeometry,
  EYE,
  HINGE,
  NOSE,
  pilotGeometry,
  planeGeometry,
  propellerGeometry,
  scarfGeometry,
  STICK,
  stickGeometry,
  WING,
} from './models.js'
import { dial, livery, propellerBlur, sky } from './textures.js'

const VISIBLE = 6 // rings
const DUMMY = new Object3D()
const TONE = new Color()
const LOOK = new Vector3()
const SUN = [-60, 90, 45]
const DIALS = [
  [-0.25, 0.4],
  [0.25, 0.4],
  [0, 0.5],
]

const build = () => ({
  terrain: terrainGeometry(),
  river: riverGeometry(),
  scenery: sceneryGeometry(),
  ring: ringGeometry(),
  plane: planeGeometry(),
  elevator: elevatorGeometry(),
  cockpit: cockpitGeometry(),
  stick: stickGeometry(),
  pilot: pilotGeometry(),
  propeller: propellerGeometry(),
  scarf: scarfGeometry(),
})

function Mouse({ inputRef }) {
  useLockedMouse(inputRef)
  return null
}

// main = the canvas that moves the shared flight and listens to the mouse
function Canyon({ flight, main = false, inverted, view, player, inputRef, onFrame }) {
  const parts = useMemo(() => build(), [])
  const maps = useMemo(
    () => ({
      sky: sky(),
      livery: livery(),
      blur: propellerBlur(),
      dial0: dial(0.7),
      dial1: dial(-1.1),
      dial2: dial(2.3),
    }),
    [],
  )
  const planeRef = useRef(null)
  const elevatorRef = useRef(null)
  const stickRef = useRef(null)
  const propellerRef = useRef(null)
  const scarfRef = useRef(null)
  const ringsRef = useRef(null)
  const skyRef = useRef(null)
  const sunRef = useRef(null)
  const chaseRef = useRef(null)
  const scene = useThree((state) => state.scene)
  useDispose(parts)
  useDispose(maps)
  useEffect(() => {
    const { target } = sunRef.current
    scene.add(target)
    return () => scene.remove(target)
  }, [scene])
  useEffect(() => {
    chaseRef.current = null
  }, [view])

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05)
    if (main) {
      const result = stepFlight(flight, dt, { player, inverted })
      if (result) inputRef.current.onResult(result)
    }
    const { time, s, hand } = flight
    const state = main ? flight.plane : flight.other
    const pull = pullOf(flight, inverted)
    const lap = Math.floor(s / LENGTH) * LENGTH
    const heading = -Math.atan(slopeAt(s))

    const plane = planeRef.current
    plane.position.set(pathAt(s) + state.x, MIDDLE + state.y, lap - s)
    plane.rotation.set(state.pitch, heading, -state.roll, 'YXZ')
    plane.updateMatrixWorld()
    elevatorRef.current.rotation.x = -pull * 0.45
    stickRef.current.rotation.set(pull * 0.3, 0, -hand.right * 0.25)
    propellerRef.current.rotation.z = time * 41
    scarfRef.current.rotation.set(Math.sin(time * 9) * 0.12 + 0.05, Math.sin(time * 6.3) * 0.2, 0)

    if (view === 'cockpit') {
      camera.position.set(...EYE).applyMatrix4(plane.matrixWorld)
      camera.quaternion.copy(plane.quaternion)
      camera.rotateX(-0.2)
    } else {
      // follows a little late, so the plane visibly climbs and dives in front of it
      const wanted = [state.x * 0.9, state.y * 0.9]
      const chase = (chaseRef.current ??= wanted)
      const follow = 1 - Math.exp(-dt * 3.2)
      chase.forEach((value, i) => (chase[i] += (wanted[i] - value) * follow))
      const behind = s - 11.5
      camera.position.set(pathAt(behind) + chase[0], MIDDLE + chase[1] + 4.5, lap - behind)
      LOOK.set(pathAt(s + 24) + chase[0], MIDDLE + chase[1] - 0.6, lap - s - 24)
      camera.lookAt(LOOK)
    }
    camera.updateMatrixWorld()
    skyRef.current.position.copy(camera.position)
    sunRef.current.position.copy(plane.position).add(LOOK.set(...SUN))
    sunRef.current.target.position.copy(plane.position)
    sunRef.current.target.updateMatrixWorld()

    const first = nextRing(flight) - 1
    const rings = ringsRef.current
    for (let i = 0; i < VISIBLE; i++) {
      const n = first + i
      const at = n * GAP
      const { x, y } = ringAt(n)
      const passed = flight.passed[n]
      DUMMY.position.set(pathAt(at) + x, MIDDLE + y, lap - at)
      DUMMY.rotation.set(0, -Math.atan(slopeAt(at)), 0)
      DUMMY.scale.setScalar(n < 1 ? 0 : 1)
      DUMMY.updateMatrix()
      rings.setMatrixAt(i, DUMMY.matrix)
      const hit = passed && (main ? passed.main : passed.other)
      rings.setColorAt(i, TONE.set(!passed ? '#ffffff' : hit ? '#4dff88' : '#4a4a55'))
    }
    rings.instanceMatrix.needsUpdate = true
    rings.instanceColor.needsUpdate = true
    if (main) onFrame()
  })

  const inside = view === 'cockpit'

  return (
    <>
      {main && <Mouse inputRef={inputRef} />}
      <fog attach="fog" args={['#e6cfae', 130, 620]} />
      <hemisphereLight args={['#cfe2f5', '#a8653f', 1.5]} />
      <directionalLight
        ref={sunRef}
        color="#ffe2b0"
        intensity={3}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-far={220}
        shadow-normalBias={0.03}
      />
      <mesh ref={skyRef} rotation={[0, 1, 0]}>
        <sphereGeometry args={[850, 40, 24]} />
        <meshBasicMaterial map={maps.sky} side={BackSide} fog={false} toneMapped={false} />
      </mesh>
      {/* the canyon repeats, so the lap before and after are the same models */}
      {[LENGTH, 0, -LENGTH].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh geometry={parts.terrain} receiveShadow>
            <meshStandardMaterial vertexColors roughness={0.95} />
          </mesh>
          <mesh geometry={parts.river}>
            <meshStandardMaterial color="#3f8d94" roughness={0.12} metalness={0.2} />
          </mesh>
          <mesh geometry={parts.scenery}>
            <meshStandardMaterial vertexColors roughness={0.9} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={ringsRef} args={[parts.ring, undefined, VISIBLE]} frustumCulled={false}>
        <meshStandardMaterial vertexColors roughness={0.45} />
      </instancedMesh>

      <group ref={planeRef}>
        <mesh geometry={parts.plane} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.5} side={DoubleSide} />
        </mesh>
        <mesh position={[0, WING.y + 0.079, WING.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[WING.width * 0.84, WING.depth * 0.62]} />
          <meshStandardMaterial map={maps.livery} transparent roughness={0.6} />
        </mesh>
        <mesh ref={elevatorRef} geometry={parts.elevator} position={HINGE} castShadow>
          <meshStandardMaterial vertexColors roughness={0.5} />
        </mesh>
        <mesh geometry={parts.cockpit}>
          <meshStandardMaterial vertexColors roughness={0.55} side={DoubleSide} />
        </mesh>
        {DIALS.map(([x, y], i) => (
          <mesh key={x} position={[x, y, -0.045]}>
            <circleGeometry args={[0.1, 32]} />
            <meshStandardMaterial map={maps[`dial${i}`]} roughness={0.3} />
          </mesh>
        ))}
        <mesh ref={stickRef} geometry={parts.stick} position={STICK}>
          <meshStandardMaterial vertexColors roughness={0.7} />
        </mesh>
        <group visible={!inside}>
          <mesh geometry={parts.pilot} castShadow>
            <meshStandardMaterial vertexColors roughness={0.6} />
          </mesh>
          <mesh ref={scarfRef} geometry={parts.scarf} position={[0.06, 0.7, 0.8]}>
            <meshStandardMaterial vertexColors roughness={0.8} side={DoubleSide} />
          </mesh>
        </group>
        <group position={NOSE}>
          <mesh ref={propellerRef} geometry={parts.propeller}>
            <meshStandardMaterial vertexColors transparent opacity={0.4} roughness={0.5} />
          </mesh>
          <mesh>
            <circleGeometry args={[1.25, 40]} />
            <meshBasicMaterial map={maps.blur} transparent depthWrite={false} side={DoubleSide} />
          </mesh>
        </group>
      </group>
    </>
  )
}

export default Canyon
