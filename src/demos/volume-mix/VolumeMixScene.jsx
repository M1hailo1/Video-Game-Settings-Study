import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'
import ScreenLabel from '../../viewer/ScreenLabel.jsx'
import { layoutLine } from '../audio/speech.js'
import { random } from '../audio/synth.js'
import { CHANNEL_COLORS } from './audioGraph.js'
import styles from './VolumeMixDemo.module.css'
import { HAMMER_HITS, HAMMER_LOOP, LINES, LOOP, MUSIC_LOOP } from './script.js'

const LAYOUTS = LINES.map((line) => ({ ...line, length: layoutLine(line).length }))
const SPRAY = 160
const SPARKS = 40
const FOUNTAIN = [0, 0, -2.6]
const ANVIL = [3.9, 0, -1.2]
const MUSICIAN = [-3.9, 0, -1.1]
const VILLAGER = [1.7, 0, 2.6]

function makeCobbles() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  const next = random(12)
  ctx.fillStyle = '#3a342e'
  ctx.fillRect(0, 0, 256, 256)
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const shade = 90 + Math.round(next() * 18)
      ctx.fillStyle = `rgb(${shade}, ${shade - 8}, ${shade - 18})`
      ctx.beginPath()
      ctx.roundRect(col * 32 + (row % 2) * 16 + 2, row * 32 + 2, 28, 28, 8)
      ctx.fill()
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(14, 14)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function House({ position, rotation = 0, width = 4, height = 3.2, wall = '#c9b79a' }) {
  return (
    <group position={position} rotation-y={rotation}>
      <mesh position-y={height / 2}>
        <boxGeometry args={[width, height, 3]} />
        <meshStandardMaterial color={wall} roughness={0.95} />
      </mesh>
      {/* a three-sided cylinder lying along the house, turned so one edge is the ridge */}
      <mesh position-y={height + 0.6} rotation-z={-Math.PI / 2} scale={[1.2, width + 0.4, 1.9]}>
        <cylinderGeometry args={[1, 1, 1, 3, 1, false, -Math.PI / 2]} />
        <meshStandardMaterial color="#7a3a2a" roughness={0.9} />
      </mesh>
      {[-width / 4, width / 4].map((x) => (
        <mesh key={x} position={[x, height * 0.6, 1.51]}>
          <planeGeometry args={[0.7, 0.8]} />
          <meshStandardMaterial color="#000" emissive="#ffc070" emissiveIntensity={1.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.9, 1.51]}>
        <planeGeometry args={[0.9, 1.8]} />
        <meshStandardMaterial color="#4a3020" />
      </mesh>
    </group>
  )
}

// a simple person; arms hang from the shoulders and can be posed through the refs
function Person({ position, facing = 0, shirt, armsRef, headRef, children }) {
  return (
    <group position={position} rotation-y={facing}>
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, 0.45, 0]}>
          <capsuleGeometry args={[0.075, 0.75, 4, 8]} />
          <meshStandardMaterial color="#3a3530" />
        </mesh>
      ))}
      <mesh position-y={1.15}>
        <capsuleGeometry args={[0.2, 0.45, 6, 12]} />
        <meshStandardMaterial color={shirt} roughness={0.9} />
      </mesh>
      <group ref={headRef} position-y={1.62}>
        <mesh>
          <sphereGeometry args={[0.14, 16, 12]} />
          <meshStandardMaterial color="#d2a585" roughness={0.8} />
        </mesh>
        <mesh position-y={0.03} rotation-x={-0.4}>
          <sphereGeometry args={[0.15, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#3a2a1e" roughness={0.9} />
        </mesh>
        {[-0.05, 0.05].map((x) => (
          <mesh key={x} position={[x, 0, 0.13]}>
            <sphereGeometry args={[0.018, 8, 6]} />
            <meshStandardMaterial color="#1a1614" />
          </mesh>
        ))}
      </group>
      {[-1, 1].map((side, i) => (
        <group
          key={side}
          position={[side * 0.27, 1.4, 0]}
          ref={(arm) => {
            if (armsRef) armsRef.current[i] = arm
          }}
        >
          <mesh position-y={-0.28}>
            <capsuleGeometry args={[0.06, 0.45, 4, 8]} />
            <meshStandardMaterial color={shirt} roughness={0.9} />
          </mesh>
          {i === 1 && children}
        </group>
      ))}
    </group>
  )
}

function Fountain({ sprayRef }) {
  const geometry = useMemo(
    () =>
      new BufferGeometry().setAttribute(
        'position',
        new BufferAttribute(new Float32Array(SPRAY * 3), 3),
      ),
    [],
  )
  return (
    <group position={FOUNTAIN}>
      <mesh position-y={0.25}>
        <cylinderGeometry args={[1.6, 1.7, 0.5, 32]} />
        <meshStandardMaterial color="#8a8478" roughness={0.9} />
      </mesh>
      <mesh position-y={0.46} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[1.45, 32]} />
        <meshStandardMaterial color="#2c4a66" roughness={0.15} metalness={0.3} />
      </mesh>
      <mesh position-y={0.9}>
        <cylinderGeometry args={[0.15, 0.22, 1.3, 16]} />
        <meshStandardMaterial color="#8a8478" roughness={0.9} />
      </mesh>
      <mesh position-y={1.55}>
        <cylinderGeometry args={[0.55, 0.3, 0.18, 24]} />
        <meshStandardMaterial color="#8a8478" roughness={0.9} />
      </mesh>
      <points ref={sprayRef} geometry={geometry}>
        <pointsMaterial color="#bfe3ff" size={0.05} transparent opacity={0.8} />
      </points>
    </group>
  )
}

function Forge({ sparksRef, glowRef }) {
  const geometry = useMemo(
    () =>
      new BufferGeometry().setAttribute(
        'position',
        new BufferAttribute(new Float32Array(SPARKS * 3), 3),
      ),
    [],
  )
  return (
    <>
      <group position={ANVIL}>
        <mesh position-y={0.3}>
          <boxGeometry args={[0.3, 0.6, 0.3]} />
          <meshStandardMaterial color="#4a3a2a" />
        </mesh>
        <mesh position-y={0.7}>
          <boxGeometry args={[0.6, 0.2, 0.25]} />
          <meshStandardMaterial color="#2a2c30" metalness={0.7} roughness={0.4} />
        </mesh>
        <points ref={sparksRef} geometry={geometry} position-y={0.82}>
          <pointsMaterial color={[4, 2, 0.5]} size={0.04} toneMapped={false} />
        </points>
      </group>
      <group position={[ANVIL[0] + 1.3, 0, ANVIL[2] - 1.2]}>
        <mesh position-y={0.5}>
          <boxGeometry args={[1.2, 1, 1]} />
          <meshStandardMaterial color="#5a5048" roughness={1} />
        </mesh>
        <mesh position={[0, 0.6, 0.51]}>
          <planeGeometry args={[0.6, 0.35]} />
          <meshStandardMaterial color="#000" emissive="#ff7a20" emissiveIntensity={3} />
        </mesh>
        <mesh position={[0.2, 1.6, -0.2]}>
          <cylinderGeometry args={[0.15, 0.2, 1.4, 12]} />
          <meshStandardMaterial color="#3a3430" />
        </mesh>
        <pointLight ref={glowRef} position={[0, 0.8, 0.9]} color="#ff8a3a" distance={7} />
      </group>
    </>
  )
}

function Lantern({ position }) {
  return (
    <group position={position}>
      <mesh position-y={1.2}>
        <cylinderGeometry args={[0.04, 0.05, 2.4, 8]} />
        <meshStandardMaterial color="#2a2622" />
      </mesh>
      <mesh position-y={2.5}>
        <boxGeometry args={[0.22, 0.3, 0.22]} />
        <meshStandardMaterial color="#000" emissive="#ffc070" emissiveIntensity={3} />
      </mesh>
      <pointLight position-y={2.4} color="#ffc070" intensity={4} distance={9} />
    </group>
  )
}

// a ring above each source that grows and brightens with its channel's level
function LevelRing({ position, color, ringRef }) {
  return (
    <mesh position={position} ref={ringRef}>
      <torusGeometry args={[0.3, 0.025, 8, 40]} />
      <meshBasicMaterial color={color} transparent toneMapped={false} />
    </mesh>
  )
}

const levelOf = (db) => Math.max(0, Math.min(1, (db + 50) / 35))

// where the smith's arm is: raised slowly between hits, brought down fast just before each one
function hammerSwing(time) {
  const t = time % HAMMER_LOOP
  const hits = [...HAMMER_HITS, HAMMER_HITS[0] + HAMMER_LOOP]
  const index = hits.findIndex((hit) => hit > t)
  const next = hits[index]
  const previous = index === 0 ? HAMMER_HITS.at(-1) - HAMMER_LOOP : hits[index - 1]
  const toNext = next - t
  const gap = next - previous
  const strike = Math.min(0.12, gap * 0.3)
  const raise =
    toNext < strike ? toNext / strike : Math.min(1, (t - previous) / (gap - strike) / 0.6)
  return { angle: -1.1 - raise * 1.5, sinceHit: t - previous }
}

function VolumeMixScene({ audioRef, onUpdate, lines }) {
  const cobbles = useMemo(() => makeCobbles(), [])
  const smithArms = useRef([])
  const musicianArms = useRef([])
  const villagerArms = useRef([])
  const villagerHead = useRef(null)
  const sprayRef = useRef(null)
  const sparksRef = useRef(null)
  const glowRef = useRef(null)
  const subtitleRef = useRef(null)
  const ringsRef = useRef({})
  const clock = useRef(0)

  useFrame(({ camera }, delta) => {
    clock.current += delta
    const audio = audioRef.current
    const time = audio ? audio.time() : clock.current % LOOP

    const { angle, sinceHit } = hammerSwing(time)
    smithArms.current[1]?.rotation.set(angle, 0, 0)
    smithArms.current[0]?.rotation.set(-0.5, 0, 0.15)
    glowRef.current.intensity =
      6 + Math.sin(clock.current * 13) * 1.2 + Math.sin(clock.current * 7.3)

    // sparks fly out for a moment after each hit
    const sparks = sparksRef.current
    const sparkPositions = sparks.geometry.attributes.position
    sparks.visible = sinceHit < 0.35
    for (let i = 0; i < SPARKS; i++) {
      const angleOut = (i / SPARKS) * Math.PI * 2 * 3.7
      const speed = 1 + (i % 5) * 0.35
      sparkPositions.setXYZ(
        i,
        Math.cos(angleOut) * speed * sinceHit,
        (2.2 - 9.8 * sinceHit) * sinceHit * (0.6 + (i % 3) * 0.3),
        Math.sin(angleOut) * speed * sinceHit,
      )
    }
    sparkPositions.needsUpdate = true

    // water thrown up from the top bowl falls back into the basin
    const spray = sprayRef.current.geometry.attributes.position
    for (let i = 0; i < SPRAY; i++) {
      const age = (clock.current * 0.9 + i / SPRAY) % 1
      const direction = i * 2.399
      const out = 0.6 + (i % 7) * 0.12
      spray.setXYZ(
        i,
        Math.cos(direction) * out * age,
        1.65 + 1.6 * age - 2.4 * age * age,
        Math.sin(direction) * out * age,
      )
    }
    spray.needsUpdate = true

    // strumming on every eighth note of the tune
    const beat = ((time % MUSIC_LOOP) / (MUSIC_LOOP / 32)) % 1
    musicianArms.current[1]?.rotation.set(-1 + Math.sin(beat * Math.PI * 2) * 0.25, 0, 0.3)
    musicianArms.current[0]?.rotation.set(-1.3, 0, -0.6)

    const line = LAYOUTS.findIndex((l) => time >= l.at && time < l.at + l.length + 0.5)
    const speaking = line >= 0 && time < LAYOUTS[line].at + LAYOUTS[line].length
    villagerHead.current.rotation.x = speaking ? Math.sin(clock.current * 9) * 0.06 : 0
    villagerArms.current[1]?.rotation.set(
      speaking ? -0.6 + Math.sin(clock.current * 2.5) * 0.25 : 0,
      0,
      0,
    )
    const bubble = subtitleRef.current
    if (bubble) {
      // compares the text, not the line, so it also changes with the language
      if (line >= 0 && bubble.textContent !== lines[line]) bubble.textContent = lines[line]
      bubble.style.opacity = line >= 0 ? 1 : 0
    }

    const levels = audio?.levels()
    for (const [name, ring] of Object.entries(ringsRef.current)) {
      if (!ring) continue
      ring.quaternion.copy(camera.quaternion)
      const level = levels ? levelOf(levels[name]) : 0
      ring.scale.setScalar(0.6 + level * 0.8)
      ring.material.opacity = 0.15 + level * 0.85
    }
    onUpdate?.(levels)
  })

  return (
    <>
      <color attach="background" args={['#2e2a48']} />
      <fog attach="fog" args={['#2e2a48', 18, 45]} />
      <hemisphereLight args={['#8a80b8', '#2a2018', 1.3]} />
      <directionalLight position={[-20, 6, -12]} color="#ff9a5c" intensity={1.3} />
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial map={cobbles} roughness={0.95} />
      </mesh>
      <House position={[-5, 0, -8]} rotation={0.3} />
      <House position={[0.5, 0, -9.5]} width={5} height={3.8} wall="#d4c4a8" />
      <House position={[6, 0, -8]} rotation={-0.35} wall="#bfae92" />
      <House position={[-9, 0, -2]} rotation={Math.PI / 2} wall="#d4c4a8" />
      <House position={[9.5, 0, -1.5]} rotation={-Math.PI / 2} />
      <Lantern position={[-2.4, 0, 0.4]} />
      <Lantern position={[2.6, 0, 0.8]} />

      <Fountain sprayRef={sprayRef} />
      <Forge sparksRef={sparksRef} glowRef={glowRef} />
      <Person
        position={[ANVIL[0] + 0.65, 0, ANVIL[2]]}
        facing={-Math.PI / 2}
        shirt="#5a4a3a"
        armsRef={smithArms}
      >
        <mesh position={[0, -0.6, 0.1]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.02, 0.02, 0.4, 6]} />
          <meshStandardMaterial color="#5a3a20" />
        </mesh>
        <mesh position={[0, -0.6, 0.3]}>
          <boxGeometry args={[0.16, 0.08, 0.08]} />
          <meshStandardMaterial color="#2a2c30" metalness={0.7} roughness={0.4} />
        </mesh>
      </Person>
      <Person position={MUSICIAN} facing={0.9} shirt="#6a3a6a" armsRef={musicianArms} />
      {/* the lute, held across the body */}
      <group position={[MUSICIAN[0] + 0.15, 1.15, MUSICIAN[2] + 0.25]} rotation={[0, 0.9, 0.9]}>
        <mesh scale={[1, 1.3, 0.45]}>
          <sphereGeometry args={[0.2, 16, 12]} />
          <meshStandardMaterial color="#9a6a3a" roughness={0.6} />
        </mesh>
        <mesh position-y={0.45}>
          <boxGeometry args={[0.06, 0.55, 0.04]} />
          <meshStandardMaterial color="#5a3a20" />
        </mesh>
      </group>
      <Person
        position={VILLAGER}
        facing={-0.15}
        shirt="#3a6a5a"
        armsRef={villagerArms}
        headRef={villagerHead}
      />

      <LevelRing
        position={[MUSICIAN[0], 2.25, MUSICIAN[2]]}
        color={CHANNEL_COLORS.music}
        ringRef={(ring) => {
          ringsRef.current.music = ring
        }}
      />
      <LevelRing
        position={[ANVIL[0] + 0.3, 2.25, ANVIL[2]]}
        color={CHANNEL_COLORS.effects}
        ringRef={(ring) => {
          ringsRef.current.effects = ring
        }}
      />
      <LevelRing
        position={[VILLAGER[0], 2.25, VILLAGER[2]]}
        color={CHANNEL_COLORS.dialogue}
        ringRef={(ring) => {
          ringsRef.current.dialogue = ring
        }}
      />
      <ScreenLabel
        position={[VILLAGER[0], 2.65, VILLAGER[2]]}
        className={styles.bubble}
        labelRef={subtitleRef}
      />
    </>
  )
}

export default VolumeMixScene
