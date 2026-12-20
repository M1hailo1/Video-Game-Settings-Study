import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { MathUtils } from 'three'
import { random } from '../audio/synth.js'
import {
  FINISH,
  GATE,
  TUNNEL,
  WIND,
  aimProgress,
  neededAction,
  playBot,
  step,
  taskOf,
} from './game.js'

const REPORT_EVERY = 0.1 // seconds
const STREAKS = 36
const TUNNEL_LENGTH = TUNNEL[1] - TUNNEL[0]

function Scenery() {
  const trees = useMemo(() => {
    const next = random(21)
    return Array.from({ length: 34 }, (_, i) => ({
      x: -12 + i * 2.1 + next(),
      z: -5 - Math.abs(next()) * 9,
      size: 0.8 + Math.abs(next()) * 0.7,
    }))
  }, [])
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[22, 0, -20]} receiveShadow>
        <planeGeometry args={[160, 60]} />
        <meshStandardMaterial color="#7fa55a" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[22, 0.01, 0]} receiveShadow>
        <planeGeometry args={[90, 1.9]} />
        <meshStandardMaterial color="#cfae7c" roughness={1} />
      </mesh>
      {trees.map(({ x, z, size }) => (
        <group key={x} position={[x, 0, z]} scale={size}>
          <mesh position-y={0.6} castShadow>
            <cylinderGeometry args={[0.13, 0.18, 1.2, 8]} />
            <meshStandardMaterial color="#6b4a33" />
          </mesh>
          <mesh position-y={2} scale={[1, 1.2, 1]} castShadow>
            <icosahedronGeometry args={[1, 2]} />
            <meshStandardMaterial color="#4f8746" roughness={1} />
          </mesh>
        </group>
      ))}
      {[-8, 10, 30, 52].map((x, i) => (
        <mesh key={x} position={[x, -4, -38]} scale={[17, 11 + i * 1.3, 8]}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshStandardMaterial color="#86ad7c" roughness={1} />
        </mesh>
      ))}
    </>
  )
}

function Wind() {
  const blades = useRef(null)
  const streaks = useRef(null)
  const lines = useMemo(() => {
    const next = random(4)
    return Array.from({ length: STREAKS }, () => ({
      offset: Math.abs(next()) * (WIND[1] - WIND[0]),
      y: 0.2 + Math.abs(next()) * 2,
      z: next() * 1.1,
      length: 0.5 + Math.abs(next()) * 0.9,
    }))
  }, [])

  useFrame(({ clock }) => {
    const now = clock.elapsedTime
    blades.current.rotation.x = now * 14
    streaks.current.children.forEach((line, i) => {
      const travel = (lines[i].offset + now * 9) % (WIND[1] - WIND[0])
      line.position.x = WIND[1] - travel
    })
  })

  return (
    <>
      <group position={[WIND[1] + 1, 1.5, -1.7]} rotation-y={0.35}>
        <mesh rotation-y={Math.PI / 2}>
          <torusGeometry args={[1.15, 0.12, 12, 40]} />
          <meshStandardMaterial color="#e0b13c" roughness={0.5} />
        </mesh>
        <group ref={blades}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} rotation-x={(i * Math.PI) / 2}>
              <boxGeometry args={[0.06, 2.1, 0.28]} />
              <meshStandardMaterial color="#5a6270" metalness={0.3} roughness={0.5} />
            </mesh>
          ))}
        </group>
        <mesh position-y={-1.3}>
          <boxGeometry args={[0.5, 0.5, 1.1]} />
          <meshStandardMaterial color="#4a505c" />
        </mesh>
      </group>
      <group ref={streaks}>
        {lines.map(({ y, z, length }, i) => (
          <mesh key={i} position={[0, y, z]}>
            <boxGeometry args={[length, 0.012, 0.012]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.65} />
          </mesh>
        ))}
      </group>
    </>
  )
}

function Tunnel() {
  const middle = (TUNNEL[0] + TUNNEL[1]) / 2 + 0.2
  return (
    <group position-x={middle}>
      <mesh position={[0, 1.42, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[TUNNEL_LENGTH, 0.3, 2.2]} />
        <meshStandardMaterial color="#8a6238" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.55, -0.1]} scale={[TUNNEL_LENGTH / 2, 0.75, 1.15]} castShadow>
        <sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#6f9a4c" roughness={1} />
      </mesh>
      <mesh position={[0, 0.64, -1.1]}>
        <boxGeometry args={[TUNNEL_LENGTH, 1.28, 0.1]} />
        <meshStandardMaterial color="#5d4127" roughness={1} />
      </mesh>
      {[-0.5, -0.17, 0.17, 0.5].map((at) => (
        <mesh key={at} position={[at * (TUNNEL_LENGTH - 0.2), 0.64, 0.92]} castShadow>
          <boxGeometry args={[0.14, 1.28, 0.14]} />
          <meshStandardMaterial color="#7a5530" roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

// the gate with a target on it. Both fall once you've aimed long enough
function Gate({ gateRef, ringRef }) {
  return (
    <group ref={gateRef} position-x={GATE}>
      {[-0.85, 0.85].map((z) => (
        <mesh key={z} position={[0, 0.9, z]} castShadow>
          <boxGeometry args={[0.14, 1.8, 0.14]} />
          <meshStandardMaterial color="#7a5530" />
        </mesh>
      ))}
      {[0.35, 0.8].map((y) => (
        <mesh key={y} position-y={y} castShadow>
          <boxGeometry args={[0.08, 0.14, 1.7]} />
          <meshStandardMaterial color="#8a6238" />
        </mesh>
      ))}
      <group position={[-0.12, 1.5, 0]} rotation={[0, 0.75, Math.PI / 2]}>
        {[
          [0.48, '#f4f1e8'],
          [0.34, '#d2493c'],
          [0.2, '#f4f1e8'],
          [0.09, '#d2493c'],
        ].map(([radius, color], i) => (
          <mesh key={radius} position-y={i * 0.012}>
            <cylinderGeometry args={[radius, radius, 0.06, 32]} />
            <meshStandardMaterial color={color} />
          </mesh>
        ))}
        <mesh ref={ringRef} position-y={0.12} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.5, 0.025, 8, 40]} />
          <meshBasicMaterial color="#1fd3bd" />
        </mesh>
      </group>
    </group>
  )
}

function Limb({ name, partsRef, position, length, radius, color }) {
  return (
    <group ref={(limb) => void (partsRef.current[name] = limb)} position={position}>
      <mesh position-y={-length / 2} castShadow>
        <capsuleGeometry args={[radius, length - radius, 6, 12]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
    </group>
  )
}

// looks along +x
function Runner({ runnerRef, partsRef }) {
  const part = (name) => (object) => void (partsRef.current[name] = object)
  return (
    <group ref={runnerRef}>
      <group ref={part('hips')}>
        <Limb
          name="legFar"
          partsRef={partsRef}
          position={[0, 0, -0.11]}
          length={0.82}
          radius={0.09}
          color="#2f3a52"
        />
        <Limb
          name="legNear"
          partsRef={partsRef}
          position={[0, 0, 0.11]}
          length={0.82}
          radius={0.09}
          color="#3a4766"
        />
        <group ref={part('torso')}>
          <mesh position-y={0.3} castShadow>
            <capsuleGeometry args={[0.19, 0.3, 8, 16]} />
            <meshStandardMaterial color="#d9653b" roughness={0.8} />
          </mesh>
          <group position-y={0.74}>
            <mesh castShadow>
              <sphereGeometry args={[0.165, 20, 16]} />
              <meshStandardMaterial color="#d9a988" roughness={0.8} />
            </mesh>
            <mesh position={[-0.02, 0.03, 0]}>
              <sphereGeometry args={[0.18, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#4a3020" roughness={1} />
            </mesh>
            {[-0.06, 0.06].map((z) => (
              <mesh key={z} position={[0.155, 0.01, z]}>
                <sphereGeometry args={[0.018, 8, 6]} />
                <meshBasicMaterial color="#1d1a1a" />
              </mesh>
            ))}
          </group>
          <Limb
            name="armFar"
            partsRef={partsRef}
            position={[0, 0.48, -0.22]}
            length={0.56}
            radius={0.06}
            color="#b9532f"
          />
          <Limb
            name="armNear"
            partsRef={partsRef}
            position={[0, 0.48, 0.22]}
            length={0.56}
            radius={0.06}
            color="#d9653b"
          />
          <group ref={part('bow')} position={[0.56, 0.48, 0]}>
            <mesh rotation-z={-Math.PI / 2}>
              <torusGeometry args={[0.42, 0.02, 8, 24, Math.PI]} />
              <meshStandardMaterial color="#6b4a2e" />
            </mesh>
            <mesh>
              <boxGeometry args={[0.008, 0.84, 0.008]} />
              <meshBasicMaterial color="#eeeeee" />
            </mesh>
            <mesh position-x={0.05} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.012, 0.012, 0.8, 8]} />
              <meshStandardMaterial color="#c9b28a" />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}

function animateRunner(runner, parts, game, moved, delta) {
  const { active } = game
  const pose = runner.userData
  const toward = (name, value) => {
    pose[name] = MathUtils.damp(pose[name] ?? value, value, 12, delta)
    return pose[name]
  }
  const working = neededAction(game) === 'sprint' && active.sprint
  // against the wind the legs move faster than the body
  pose.stride = (pose.stride ?? 0) + (working ? delta * 5 : moved) * 2.6
  const moving = toward('moving', moved > 0.001 || working ? 1 : 0)
  const crouch = toward('crouch', active.crouch ? 1 : 0)
  const sprint = toward('sprint', active.sprint ? 1 : 0)
  const aim = toward('aim', active.aim ? 1 : 0)

  const swing = Math.sin(pose.stride) * moving * (0.5 + sprint * 0.5 - crouch * 0.15)
  runner.position.x = game.x
  parts.hips.position.y = 0.86 - crouch * 0.43
  parts.torso.rotation.z = -0.05 - sprint * 0.3 - crouch * 0.85
  // folded legs while crouching
  parts.legNear.rotation.z = swing + crouch * 0.5
  parts.legFar.rotation.z = -swing + crouch * 0.1
  parts.legNear.scale.y = parts.legFar.scale.y = 1 - crouch * 0.36
  parts.armNear.rotation.z = MathUtils.lerp(-swing * 1.1 + crouch * 0.6, Math.PI / 2 - 0.5, aim)
  parts.armFar.rotation.z = MathUtils.lerp(swing * 1.1 + crouch * 0.6, Math.PI / 2, aim)
  parts.bow.scale.setScalar(Math.max(aim, 0.001))
}

// gameRef and modesRef are shared with the page, which handles the buttons
function CourseScene({ gameRef, modesRef, bot, onUpdate }) {
  const runnerRef = useRef(null)
  const partsRef = useRef({})
  const gateRef = useRef(null)
  const ringRef = useRef(null)
  const reported = useRef(0)

  useFrame(({ camera, clock }, frameTime) => {
    const delta = Math.min(frameTime, 0.1)
    const before = gameRef.current
    const from = before.x
    if (bot) playBot(before, modesRef.current)
    const game = step(before, delta)
    gameRef.current = game

    animateRunner(runnerRef.current, partsRef.current, game, Math.max(game.x - from, 0), delta)

    const progress = aimProgress(game)
    const gate = gateRef.current
    gate.rotation.z =
      progress < 1 ? 0 : MathUtils.damp(gate.rotation.z, -Math.PI / 2 + 0.06, 6, delta)
    ringRef.current.visible = game.active.aim && progress < 1
    ringRef.current.scale.setScalar(1.3 - progress * 1.1)

    const x = Math.min(game.x, FINISH) + 1.3
    camera.position.x = from > game.x + 5 ? x : MathUtils.damp(camera.position.x, x, 6, delta)
    camera.position.y = 2.2
    camera.position.z = 7.4
    camera.lookAt(camera.position.x, 1.15, 0)

    if (clock.elapsedTime - reported.current > REPORT_EVERY) {
      reported.current = clock.elapsedTime
      onUpdate({
        task: taskOf(game),
        pressed: { ...game.pressed },
        active: { ...game.active },
        run: { held: game.held, presses: game.presses, time: game.time },
        last: game.last,
      })
    }
  })

  return (
    <>
      <color attach="background" args={['#b5d6ea']} />
      <fog attach="fog" args={['#b5d6ea', 22, 60]} />
      <hemisphereLight args={['#eaf4ff', '#7f9a5a', 1.7]} />
      <directionalLight
        position={[18, 14, 12]}
        target-position={[22, 0, 0]}
        intensity={2.2}
        color="#fff0d4"
        castShadow
        shadow-mapSize={[4096, 1024]}
      >
        <orthographicCamera attach="shadow-camera" args={[-36, 36, 9, -9, 1, 50]} />
      </directionalLight>
      <Scenery />
      <Wind />
      <Tunnel />
      <Gate gateRef={gateRef} ringRef={ringRef} />
      {[-0.95, 0.95].map((z) => (
        <mesh key={z} position={[FINISH, 1.3, z]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 2.6, 10]} />
          <meshStandardMaterial color="#e9ecf2" />
        </mesh>
      ))}
      <mesh position={[FINISH, 2.4, 0]}>
        <boxGeometry args={[0.06, 0.4, 1.9]} />
        <meshStandardMaterial color="#1fae9c" />
      </mesh>
      <Runner runnerRef={runnerRef} partsRef={partsRef} />
    </>
  )
}

export default CourseScene
