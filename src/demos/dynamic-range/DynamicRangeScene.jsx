import { useFrame } from '@react-three/fiber'
import { createRef, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  SRGBColorSpace,
} from 'three'
import ScreenLabel from '../../viewer/ScreenLabel.jsx'
import { random } from '../audio/synth.js'
import styles from './DynamicRangeDemo.module.css'
import { EVENTS, LOOP, SPEAKERS } from './timeline.js'

const GROUND = 1.5 // the trench is this deep
const LENGTH = 20
const HALF_WIDTH = 0.8
const EXPLOSIONS = EVENTS.filter((event) => event.type === 'explosion')
const GUNFIRE = EVENTS.filter((event) => event.type === 'gunfire')
const WHISPERS = EVENTS.filter((event) => event.type === 'whisper')

// a soft round blob, bright in the middle; used for the fireballs, smoke and muzzle flashes
function makePuff() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.4, 'rgba(255,255,255,0.6)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function Stars() {
  const geometry = useMemo(() => {
    const next = random(42)
    const points = new Float32Array(900 * 3)
    for (let i = 0; i < points.length; i += 3) {
      const angle = next() * Math.PI
      const height = 0.05 + Math.abs(next()) * 0.9
      const flat = Math.sqrt(1 - height * height)
      points.set([Math.sin(angle) * flat * 300, height * 300, -Math.cos(angle) * flat * 300], i)
    }
    return new BufferGeometry().setAttribute('position', new BufferAttribute(points, 3))
  }, [])
  return (
    <points geometry={geometry}>
      <pointsMaterial color="#cdd6f0" size={1.6} sizeAttenuation={false} fog={false} />
    </points>
  )
}

function Trench() {
  const bags = useMemo(() => {
    const next = random(8)
    const list = []
    for (let row = 0; row < 2; row++) {
      for (let x = -LENGTH / 2 + 0.3; x < LENGTH / 2; x += 0.56) {
        list.push({
          position: [x + row * 0.28, GROUND + 0.11 + row * 0.2, -HALF_WIDTH - 0.25],
          rotation: next() * 0.12,
        })
      }
    }
    return list
  }, [])

  return (
    <>
      {/* fields in front of and behind the trench */}
      <mesh rotation-x={-Math.PI / 2} position={[0, GROUND, -HALF_WIDTH - 150]}>
        <planeGeometry args={[600, 300]} />
        <meshStandardMaterial color="#3c4030" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, GROUND, HALF_WIDTH + 30]}>
        <planeGeometry args={[600, 60]} />
        <meshStandardMaterial color="#3c4030" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[LENGTH, HALF_WIDTH * 2]} />
        <meshStandardMaterial color="#2e2418" roughness={1} />
      </mesh>
      {/* plank walls, held up by posts */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[0, GROUND / 2, side * HALF_WIDTH]}
          rotation-y={side > 0 ? Math.PI : 0}
        >
          <planeGeometry args={[LENGTH, GROUND]} />
          <meshStandardMaterial color="#4a3826" roughness={0.9} />
        </mesh>
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} position={[-LENGTH / 2 + 0.8 + i * 1.4, GROUND / 2, -HALF_WIDTH + 0.05]}>
          <boxGeometry args={[0.1, GROUND, 0.1]} />
          <meshStandardMaterial color="#33261a" />
        </mesh>
      ))}
      {bags.map((bag, i) => (
        <mesh key={i} position={bag.position} rotation-y={bag.rotation}>
          <boxGeometry args={[0.52, 0.2, 0.34]} />
          <meshStandardMaterial color="#8a7d5c" roughness={1} />
        </mesh>
      ))}
      {/* a small lantern, the only light down here */}
      <mesh position={[0, 0.12, -HALF_WIDTH + 0.2]}>
        <boxGeometry args={[0.12, 0.2, 0.12]} />
        <meshStandardMaterial color="#000" emissive="#ffb35c" emissiveIntensity={3} />
      </mesh>
      <pointLight
        position={[0, 0.4, -HALF_WIDTH + 0.4]}
        color="#ffb35c"
        intensity={3}
        distance={6}
      />
    </>
  )
}

// sitting with the back to the front wall, knees up, turned towards the other soldier
function Soldier({ position, facing }) {
  const uniform = '#4a5236'
  return (
    <group position={position} rotation-y={facing}>
      <mesh position={[0, 0.55, -0.05]} rotation-x={-0.15}>
        <capsuleGeometry args={[0.17, 0.4, 6, 12]} />
        <meshStandardMaterial color={uniform} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <sphereGeometry args={[0.12, 16, 12]} />
        <meshStandardMaterial color="#b08a6e" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.06, 0]}>
        <sphereGeometry args={[0.155, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#3a412a" roughness={0.7} />
      </mesh>
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, 0.32, 0.22]} rotation-x={-0.9}>
          <capsuleGeometry args={[0.07, 0.4, 4, 8]} />
          <meshStandardMaterial color={uniform} roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

function Explosion({ event, partsRef, puff }) {
  const [x, , z] = event.position
  return (
    <group
      position={[x, GROUND, z]}
      ref={(group) => {
        partsRef.current.set(event, group)
      }}
      visible={false}
    >
      <sprite name="smoke">
        <spriteMaterial map={puff} color="#4a4640" transparent depthWrite={false} />
      </sprite>
      {/* brighter than white on purpose, so it still glows after tone mapping */}
      <sprite name="fire">
        <spriteMaterial
          map={puff}
          color={[2, 0.55, 0.1]}
          blending={AdditiveBlending}
          depthWrite={false}
          fog={false}
          toneMapped={false}
        />
      </sprite>
      <pointLight name="flash" color="#ffa040" decay={1} distance={0} position-y={4} />
    </group>
  )
}

function Gunfire({ event, partsRef, puff }) {
  const [x, , z] = event.position
  return (
    <group
      position={[x, GROUND + 0.6, z]}
      ref={(group) => {
        partsRef.current.set(event, group)
      }}
      visible={false}
    >
      <sprite name="fire" scale={2.5}>
        <spriteMaterial
          map={puff}
          color={[4, 3, 1.2]}
          blending={AdditiveBlending}
          depthWrite={false}
          fog={false}
          toneMapped={false}
        />
      </sprite>
      <mesh name="tracer">
        <boxGeometry args={[4, 0.12, 0.12]} />
        <meshBasicMaterial color={[3, 2.2, 1]} fog={false} toneMapped={false} />
      </mesh>
      <pointLight name="flash" color="#ffd27a" decay={1} distance={0} intensity={0} />
    </group>
  )
}

function animateExplosion(group, elapsed, length) {
  const fire = group.getObjectByName('fire')
  const smoke = group.getObjectByName('smoke')
  const flash = group.getObjectByName('flash')
  fire.scale.setScalar(8 + Math.sqrt(Math.min(elapsed, 0.8)) * 18)
  fire.position.y = 2 + elapsed * 2
  fire.material.opacity = Math.exp(-elapsed * 1.4)
  // the smoke rises from the fireball as it fades
  smoke.position.y = 3 + elapsed * 4
  smoke.scale.setScalar(8 + elapsed * 6)
  smoke.material.opacity = 0.9 * Math.min(1, elapsed * 1.5) * (1 - elapsed / length)
  flash.intensity = 2500 * Math.exp(-elapsed * 5)
}

// the shots match the burst in sounds.js: one every 0.11 s
function animateGunfire(group, elapsed) {
  const firing = elapsed < 0.8 && elapsed % 0.11 < 0.06
  group.getObjectByName('fire').visible = firing
  group.getObjectByName('flash').intensity = firing ? 60 : 0
  const tracer = group.getObjectByName('tracer')
  const travel = (elapsed * 2.5) % 1
  tracer.visible = elapsed < 1
  tracer.position.set(travel * 60, travel * 6, travel * 20)
  tracer.rotation.set(0, -0.32, 0.1)
}

function DynamicRangeScene({ audioRef, onUpdate, lines }) {
  const partsRef = useRef(new Map())
  const puff = useMemo(() => makePuff(), [])
  const bubbleRefs = useMemo(() => WHISPERS.map(() => createRef()), [])
  const clock = useRef(0)

  useFrame((_, delta) => {
    const audio = audioRef.current
    clock.current += delta
    // before the sound starts, the scene runs on its own clock so the battle is already going
    let time = clock.current % LOOP
    if (audio) {
      audio.update()
      time = audio.time()
    }

    for (const [event, group] of partsRef.current) {
      if (!group) continue
      const elapsed = time - event.at
      group.visible = elapsed >= 0 && elapsed < event.length
      if (!group.visible) continue
      if (event.type === 'explosion') animateExplosion(group, elapsed, event.length)
      else animateGunfire(group, elapsed)
    }

    WHISPERS.forEach((event, i) => {
      const bubble = bubbleRefs[i].current
      if (!bubble) return
      const elapsed = time - event.at
      const shown = elapsed >= -0.1 && elapsed < event.length + 0.6
      bubble.style.opacity = shown ? 1 : 0
    })

    onUpdate?.({ time, levels: audio?.levels() })
  })

  return (
    <>
      <color attach="background" args={['#070a14']} />
      <fog attach="fog" args={['#0a0e1a', 30, 220]} />
      <hemisphereLight args={['#4a5a8a', '#14100c', 1.6]} />
      <directionalLight position={[30, 35, -20]} color="#9fb4e8" intensity={1.4} />
      <mesh position={[90, 70, -220]}>
        <sphereGeometry args={[7, 24, 16]} />
        <meshBasicMaterial color="#e8ecf8" fog={false} />
      </mesh>
      <Stars />
      <Trench />
      {SPEAKERS.map((speaker, i) => (
        <Soldier key={i} position={speaker.position} facing={i === 0 ? 0.9 : -0.9} />
      ))}
      {WHISPERS.map((event, i) => (
        <ScreenLabel
          key={i}
          position={[
            SPEAKERS[event.speaker].position[0],
            1.45,
            SPEAKERS[event.speaker].position[2],
          ]}
          className={styles.bubble}
          text={lines[event.line]}
          labelRef={bubbleRefs[i]}
        />
      ))}
      {EXPLOSIONS.map((event) => (
        <Explosion key={event.at} event={event} partsRef={partsRef} puff={puff} />
      ))}
      {GUNFIRE.map((event) => (
        <Gunfire key={event.at} event={event} partsRef={partsRef} puff={puff} />
      ))}
    </>
  )
}

export default DynamicRangeScene
