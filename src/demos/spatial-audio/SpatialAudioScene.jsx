import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { BackSide, Vector3 } from 'three'

export const HEAD = new Vector3(0, 1.55, 0)
const ROOM = [14, 5, 14]
const RADIUS = 3
const LAP = 8 // seconds per loop
const FLY_SPEED = 2.5 // how quickly the drone settles on a clicked spot
const LEFT_EAR = '#4fd1c5'
const RIGHT_EAR = '#f0a04b'

// where the drone is on each path at time t; 'overhead' goes front → above → behind → below
function pathPoint(path, t, out) {
  const angle = (t / LAP) * Math.PI * 2
  if (path === 'around') {
    return out.set(Math.sin(angle) * RADIUS, HEAD.y, -Math.cos(angle) * RADIUS)
  }
  // flattened a little so the top of the loop stays on screen
  const radius = 2.2
  return out.set(0, HEAD.y + 0.2 + Math.sin(angle) * 1.4, -Math.cos(angle) * radius)
}

function Room({ onPick }) {
  const [width, height, depth] = ROOM
  // a click picks a spot half a metre off the surface, inside the room
  const pick = (event) => {
    if (!onPick || event.delta > 4) return
    event.stopPropagation()
    const point = event.point.clone().addScaledVector(event.normal ?? new Vector3(), 0.5)
    point.x = Math.max(-width / 2 + 0.5, Math.min(width / 2 - 0.5, point.x))
    point.z = Math.max(-depth / 2 + 0.5, Math.min(depth / 2 - 0.5, point.z))
    point.y = Math.max(0.4, Math.min(height - 0.4, point.y))
    onPick(point)
  }

  return (
    <group onClick={pick}>
      <mesh position-y={height / 2}>
        <boxGeometry args={ROOM} />
        <meshStandardMaterial color="#8a90a2" roughness={0.95} side={BackSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.005}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#8a7868" roughness={0.9} />
      </mesh>
      {/* a door and a window, so front and back are easy to tell apart */}
      <mesh position={[0, 1.1, depth / 2 - 0.02]} rotation-y={Math.PI}>
        <planeGeometry args={[1.2, 2.2]} />
        <meshStandardMaterial color="#5a4030" roughness={0.7} />
      </mesh>
      <mesh position={[0, 2.4, -depth / 2 + 0.02]}>
        <planeGeometry args={[3, 1.6]} />
        <meshStandardMaterial color="#0d1830" emissive="#3a5a9a" emissiveIntensity={0.6} />
      </mesh>
      {[
        [0.08, 1.6],
        [3, 0.08],
      ].map(([w, h]) => (
        <mesh key={w} position={[0, 2.4, -depth / 2 + 0.03]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial color="#2a2d38" />
        </mesh>
      ))}
      <mesh position={[0, height - 0.05, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.06, 24]} />
        <meshStandardMaterial color="black" emissive="#ffd9a8" emissiveIntensity={1.5} />
      </mesh>
      <mesh position={[-width / 2 + 0.5, 0.9, -3]}>
        <boxGeometry args={[1, 1.8, 3]} />
        <meshStandardMaterial color="#6a6474" roughness={0.8} />
      </mesh>
      <mesh position={[width / 2 - 1.2, 0.4, 3]}>
        <boxGeometry args={[2.4, 0.8, 1.2]} />
        <meshStandardMaterial color="#6a6474" roughness={0.8} />
      </mesh>
    </group>
  )
}

// a "dummy head", like the ones used to record binaural sound; the ears match the meter colours
function Head({ headRef }) {
  return (
    <>
      <mesh position-y={HEAD.y / 2 - 0.15}>
        <cylinderGeometry args={[0.05, 0.12, HEAD.y - 0.3, 12]} />
        <meshStandardMaterial color="#5a5e6a" roughness={0.6} />
      </mesh>
      <group ref={headRef} position={HEAD}>
        <mesh scale={[0.85, 1.1, 1]}>
          <sphereGeometry args={[0.2, 32, 16]} />
          <meshStandardMaterial color="#c9c3b8" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.02, -0.2]} rotation-x={-Math.PI / 2}>
          <coneGeometry args={[0.035, 0.09, 12]} />
          <meshStandardMaterial color="#c9c3b8" roughness={0.7} />
        </mesh>
        {[
          [-0.175, LEFT_EAR],
          [0.175, RIGHT_EAR],
        ].map(([x, color]) => (
          <mesh key={x} position-x={x} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.06, 0.06, 0.03, 16]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} />
          </mesh>
        ))}
      </group>
    </>
  )
}

function Drone({ droneRef, rotorsRef }) {
  return (
    <group ref={droneRef}>
      <mesh>
        <boxGeometry args={[0.22, 0.07, 0.22]} />
        <meshStandardMaterial color="#8a909c" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position-y={-0.05}>
        <sphereGeometry args={[0.07, 12, 8]} />
        <meshStandardMaterial color="black" emissive="#7dffb0" emissiveIntensity={3} />
      </mesh>
      {[
        [0.16, 0.16],
        [-0.16, 0.16],
        [0.16, -0.16],
        [-0.16, -0.16],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.05, z]}>
          <mesh
            ref={(rotor) => {
              rotorsRef.current[i] = rotor
            }}
          >
            <boxGeometry args={[0.2, 0.005, 0.025]} />
            <meshStandardMaterial color="#9aa0aa" />
          </mesh>
        </group>
      ))}
      <pointLight color="#7dffb0" intensity={2.5} distance={6} />
    </group>
  )
}

const target = new Vector3()
const forward = new Vector3()
const relative = new Vector3()

// the head turns with the camera, so the left of the screen is always the left ear
function SpatialAudioScene({ path, pickedRef, onPick, audioRef, onUpdate }) {
  const headRef = useRef(null)
  const droneRef = useRef(null)
  const rotorsRef = useRef([])
  const time = useRef(0)

  useFrame(({ camera }, delta) => {
    time.current += delta
    if (path === 'hold') target.copy(pickedRef.current)
    else pathPoint(path, time.current, target)
    const drone = droneRef.current
    // following the target smoothly also makes the jump to a clicked spot a short flight
    drone.position.lerp(target, path === 'hold' ? 1 - Math.exp(-delta * FLY_SPEED) : 1)
    drone.position.y += Math.sin(time.current * 3) * 0.004
    rotorsRef.current.forEach((rotor, i) => (rotor.rotation.y += delta * (i % 2 ? 40 : -40)))

    camera.getWorldDirection(forward)
    forward.y = 0
    forward.normalize()
    headRef.current.rotation.y = Math.atan2(-forward.x, -forward.z)

    audioRef.current?.setPositions(drone.position, HEAD, forward)

    // direction relative to where the head faces: 0° ahead, positive to the right
    relative.copy(drone.position).sub(HEAD)
    const right = relative.x * -forward.z + relative.z * forward.x
    const ahead = relative.x * forward.x + relative.z * forward.z
    const azimuth = (Math.atan2(right, ahead) * 180) / Math.PI
    const flat = Math.hypot(right, ahead)
    const elevation = (Math.atan2(relative.y, flat) * 180) / Math.PI
    onUpdate?.({
      azimuth,
      elevation,
      distance: relative.length(),
      levels: audioRef.current?.levels(),
    })
  })

  return (
    <>
      <color attach="background" args={['#0b0d12']} />
      <hemisphereLight args={['#8a96c0', '#3a3028', 1.6]} />
      <pointLight position={[0, 4.6, 0]} color="#ffd9a8" intensity={30} distance={14} />
      <directionalLight position={[0, 4, -8]} color="#8aa6e0" intensity={0.5} />
      <Room onPick={onPick} />
      <Head headRef={headRef} />
      <Drone droneRef={droneRef} rotorsRef={rotorsRef} />
    </>
  )
}

export default SpatialAudioScene
