import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BackSide, Color, Matrix4, Object3D, Vector3 } from 'three'
import { useLockedMouse } from '../mouse-sensitivity/input.js'
import { useDispose } from '../volumetrics/shapes.js'
import { COLORS } from './accel.js'
import {
  catGeometry,
  frameGeometry,
  gardenGeometry,
  handGeometry,
  LANTERNS,
  paperGeometry,
  STAR,
  starGeometry,
  wallsGeometry,
} from './models.js'
import { night, paper, plaque, planks, scroll, target, tatami } from './textures.js'
import { BOARD, BOARDS, EYE, FLIGHT, HALL, KEPT, stepTraining } from './training.js'

const RAD = Math.PI / 180
const MARKS = [45, 60, 75, 90, 105, 120]
const CAT = [4.05, 0.62, -HALL.z + 0.42]
const DUMMY = new Object3D()
const TONE = new Color()
const [INTO, SIDE, FACE] = [new Vector3(), new Vector3(), new Vector3()]
const TURNED = new Matrix4()

function build() {
  const { body, head, tail } = catGeometry()
  return {
    walls: wallsGeometry(),
    frame: frameGeometry(),
    paper: paperGeometry(),
    garden: gardenGeometry(),
    star: starGeometry(),
    hand: handGeometry(),
    body,
    head,
    tail,
  }
}

// one point goes into the wood, and the star leans so that it is seen from the front
function stick({ at, normal }, spin) {
  FACE.set(...normal)
  SIDE.set(-normal[2], 0, normal[0])
  if (normal[1]) SIDE.set(1, 0, 0)
  INTO.crossVectors(FACE, SIDE).multiplyScalar(Math.cos(spin))
  INTO.addScaledVector(SIDE, Math.sin(spin)).multiplyScalar(0.8)
  INTO.addScaledVector(FACE, -0.6).normalize()
  SIDE.crossVectors(INTO, FACE).normalize()
  FACE.crossVectors(SIDE, INTO)
  TURNED.makeBasis(SIDE, INTO, FACE)
  DUMMY.quaternion.setFromRotationMatrix(TURNED)
  DUMMY.position.set(...at).addScaledVector(INTO, -STAR * 0.72)
}

function Mouse({ inputRef }) {
  useLockedMouse(inputRef)
  return null
}

function Scroll({ lines }) {
  const map = useMemo(() => scroll(lines), [lines])
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh position={[-4.2, 2.12, -HALL.z + 0.03]}>
      <planeGeometry args={[0.8, 1.6]} />
      <meshStandardMaterial map={map} roughness={0.9} />
    </mesh>
  )
}

// main = the canvas that moves the shared training and listens to the mouse
function Dojo({ training, main = false, on, tempo, player, lines, inputRef, onFrame }) {
  const parts = useMemo(() => build(), [])
  const maps = useMemo(
    () => ({
      planks: planks(),
      tatami: tatami(),
      paper: paper(),
      target: target(),
      night: night(),
      ...Object.fromEntries(MARKS.map((angle) => [angle, plaque(`${angle}°`)])),
    }),
    [],
  )
  const starsRef = useRef(null)
  const handRef = useRef(null)
  const heldRef = useRef(null)
  const headRef = useRef(null)
  const tailRef = useRef(null)
  const lagRef = useRef({ turn: 0, pitch: 0 })
  useDispose(parts)
  useDispose(maps)

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05)
    if (main) stepTraining(training, dt, { player, on, tempo })
    const { time, stars } = training
    const aim = main ? training.aim : training.other
    camera.rotation.order = 'YXZ'
    camera.position.set(0, EYE, 0)
    camera.rotation.set(aim.pitch * RAD, -aim.turn * RAD, 0)
    camera.updateMatrixWorld()

    const mesh = starsRef.current
    stars.forEach((star, i) => {
      const hit = main ? star.main : star.other
      const flown = Math.min(1, (time - star.time) / FLIGHT)
      stick(hit, Math.sin(star.spin) * 0.9)
      if (flown < 1) {
        DUMMY.position.set(...hit.at).multiplyScalar(flown)
        DUMMY.position.y = EYE - 0.12 + (hit.at[1] - EYE + 0.12) * flown
        DUMMY.rotation.set(Math.PI / 2 - 0.3, 0, time * 60)
      }
      DUMMY.updateMatrix()
      mesh.setMatrixAt(i, DUMMY.matrix)
      mesh.setColorAt(i, TONE.set(COLORS[star.tempo]))
    })
    mesh.count = stars.length
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true

    // the hand follows a little late and swings forward with a throw
    const lag = lagRef.current
    const follow = 1 - Math.exp(-dt * 18)
    lag.turn += (aim.turn - lag.turn) * follow
    lag.pitch += (aim.pitch - lag.pitch) * follow
    const late = (value) => Math.max(-12, Math.min(12, value)) * RAD
    const since = time - training.lastThrow
    const swing = Math.sin(Math.min(1, since / 0.3) * Math.PI)
    const hand = handRef.current
    hand.position.copy(camera.position)
    hand.quaternion.copy(camera.quaternion)
    hand.translateX(0.23 - swing * 0.13)
    hand.translateY(-0.19 + swing * 0.07)
    hand.translateZ(-0.5 - swing * 0.16)
    hand.rotateY(0.18 + late(aim.turn - lag.turn) * 0.5 + swing * 0.5)
    hand.rotateX(0.12 - swing * 0.35 + late(lag.pitch - aim.pitch) * 0.4)
    heldRef.current.visible = since > 0.42

    // the cat watches where the last star went
    const last = stars.at(-1)
    const [x, , z] = last ? (main ? last.main : last.other).at : [0, 0, 0]
    const wanted = Math.max(-1.3, Math.min(1.3, Math.atan2(x - CAT[0], z - CAT[2]) + 0.45))
    headRef.current.rotation.y += (wanted - headRef.current.rotation.y) * (1 - Math.exp(-dt * 7))
    tailRef.current.rotation.y = Math.sin(time * 1.3) * 0.25
    if (main) onFrame()
  })

  return (
    <>
      {main && <Mouse inputRef={inputRef} />}
      <hemisphereLight args={['#9fb4e0', '#7a4a2c', 0.75]} />
      <directionalLight
        position={[-5, 11, -20]}
        color="#a9c6ff"
        intensity={2.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-far={50}
        shadow-normalBias={0.03}
      />
      {LANTERNS.map(([x, y, z]) => (
        <group key={`${x} ${z}`} position={[x, y - 0.24, z]}>
          <mesh>
            <boxGeometry args={[0.34, 0.46, 0.34]} />
            <meshBasicMaterial map={maps.paper} color={[1.7, 1.15, 0.62]} />
          </mesh>
          <pointLight color="#ffb469" intensity={13} distance={11} />
        </group>
      ))}

      <mesh rotation={[0, 0.5, 0]}>
        <sphereGeometry args={[70, 40, 24]} />
        <meshBasicMaterial map={maps.night} side={BackSide} toneMapped={false} />
      </mesh>
      <mesh position={[6.5, 6.6, -55]}>
        <circleGeometry args={[1.7, 48]} />
        <meshBasicMaterial color="#f4efd9" toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -26]}>
        <planeGeometry args={[70, 39]} />
        <meshStandardMaterial color="#5a7550" roughness={1} />
      </mesh>
      <mesh geometry={parts.garden}>
        <meshStandardMaterial vertexColors roughness={0.85} />
      </mesh>
      <mesh position={[-2.3, 1.15, -10]}>
        <cylinderGeometry args={[0.17, 0.17, 0.34, 6]} />
        <meshBasicMaterial color={[2.2, 1.4, 0.6]} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[HALL.x * 2, HALL.z * 2]} />
        <meshStandardMaterial map={maps.tatami} roughness={0.85} />
      </mesh>
      <mesh geometry={parts.walls} castShadow receiveShadow>
        <meshStandardMaterial map={maps.planks} roughness={0.7} />
      </mesh>
      <mesh geometry={parts.frame} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.6} />
      </mesh>
      <mesh geometry={parts.paper}>
        <meshStandardMaterial map={maps.paper} emissive="#8fa6d0" emissiveIntensity={0.25} />
      </mesh>
      <Scroll lines={lines} />

      {BOARDS.map(([x, z]) => {
        const across = Math.abs(x) === HALL.x
        const turn = across ? -Math.sign(x) * (Math.PI / 2) : Math.PI
        return (
          <group
            key={`${x} ${z}`}
            position={[x - (across ? Math.sign(x) : 0) * 0.06, EYE, z - (across ? 0 : 0.06)]}
            rotation={[0, turn, 0]}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[BOARD.radius, BOARD.radius, BOARD.thick, 48]} />
              <meshStandardMaterial color="#8a6a3c" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0, BOARD.thick / 2 + 0.002]}>
              <circleGeometry args={[BOARD.radius, 48]} />
              <meshStandardMaterial map={maps.target} roughness={0.9} />
            </mesh>
          </group>
        )
      })}
      {MARKS.map((angle) => (
        <mesh
          key={angle}
          position={[HALL.x - 0.03, 2.6, -HALL.x / Math.tan(angle * RAD)]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          <boxGeometry args={[0.5, 0.25, 0.03]} />
          <meshStandardMaterial map={maps[angle]} roughness={0.8} />
        </mesh>
      ))}

      <group position={CAT} rotation={[0, -0.45, 0]}>
        <mesh geometry={parts.body} castShadow>
          <meshStandardMaterial vertexColors roughness={0.75} />
        </mesh>
        <mesh ref={headRef} geometry={parts.head} position={[0, 0.5, 0.05]} castShadow>
          <meshStandardMaterial vertexColors roughness={0.6} />
        </mesh>
        <mesh ref={tailRef} geometry={parts.tail} position={[0.12, 0.04, -0.08]}>
          <meshStandardMaterial vertexColors roughness={0.75} />
        </mesh>
      </group>

      <instancedMesh
        ref={starsRef}
        args={[parts.star, undefined, KEPT]}
        frustumCulled={false}
        castShadow
      >
        <meshBasicMaterial vertexColors toneMapped={false} />
      </instancedMesh>
      <group ref={handRef} scale={0.74}>
        <mesh geometry={parts.hand}>
          <meshStandardMaterial vertexColors roughness={0.75} />
        </mesh>
        <mesh
          ref={heldRef}
          geometry={parts.star}
          position={[-0.03, 0.008, -0.13]}
          rotation={[-1.25, 0.15, 0.4]}
          scale={0.62}
        >
          <meshStandardMaterial vertexColors color="#c3cad6" roughness={0.4} />
        </mesh>
      </group>
    </>
  )
}

export default Dojo
