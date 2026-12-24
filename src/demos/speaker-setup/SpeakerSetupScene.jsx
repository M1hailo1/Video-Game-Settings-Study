import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three'
import ScreenLabel from '../../viewer/ScreenLabel.jsx'
import { layoutLine } from '../audio/speech.js'
import { random } from '../audio/synth.js'
import { LISTENING_DISTANCE, LOST, PLAYING, angleOf, channelsOf, routing } from './layouts.js'
import { LINES, LOOP, helicopterAngle } from './script.js'
import styles from './SpeakerSetupDemo.module.css'

const HEAD = [0, 1.15, 0]
const HELICOPTER_RADIUS = 3
const HELICOPTER_HEIGHT = 2.2
const LAYOUTS = LINES.map((line) => ({ ...line, length: layoutLine(line).length }))

const toRadians = (degrees) => (degrees * Math.PI) / 180
// same directions as the sound: straight ahead is -z, the right is +x
const around = (degrees, distance) => [
  Math.sin(toRadians(degrees)) * distance,
  -Math.cos(toRadians(degrees)) * distance,
]
const levelOf = (db) => Math.max(0, Math.min(1, (db + 50) / 35))

function makePlanks() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  const next = random(7)
  for (let row = 0; row < 8; row++) {
    const offset = Math.abs(next()) * 256
    for (let x = -256; x < 256; x += 128) {
      const shade = 150 + Math.round(next() * 14)
      ctx.fillStyle = `rgb(${shade}, ${shade - 40}, ${shade - 80})`
      ctx.fillRect(x + offset, row * 32, 128, 32)
      ctx.fillStyle = 'rgba(40, 24, 10, 0.5)'
      ctx.fillRect(x + offset, row * 32, 2, 32)
    }
    ctx.fillRect(0, row * 32, 256, 1)
  }
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(3, 3)
  texture.colorSpace = SRGBColorSpace
  return texture
}

// what's on the TV: the game, with the same helicopter in the sky
function makeScreen() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 288
  const ctx = canvas.getContext('2d')
  const sky = ctx.createLinearGradient(0, 0, 0, 288)
  sky.addColorStop(0, '#2a3a6a')
  sky.addColorStop(0.7, '#d88a5a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 512, 288)
  ctx.fillStyle = '#2a2a30'
  ctx.beginPath()
  ctx.moveTo(0, 288)
  for (let x = 0; x <= 512; x += 32) ctx.lineTo(x, 210 + Math.sin(x * 0.02) * 18 + (x % 64) * 0.2)
  ctx.lineTo(512, 288)
  ctx.fill()
  ctx.fillStyle = '#1a1a20'
  ctx.beginPath()
  ctx.ellipse(330, 90, 26, 12, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(350, 86, 50, 5)
  ctx.fillRect(285, 74, 90, 3)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(248, 144)
  ctx.lineTo(264, 144)
  ctx.moveTo(256, 136)
  ctx.lineTo(256, 152)
  ctx.stroke()
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

// the drivers light up as loud as their channel plays
function useGlow(channel, glowsRef) {
  const material = useMemo(
    () => new MeshStandardMaterial({ color: '#15171c', emissive: PLAYING, emissiveIntensity: 0 }),
    [],
  )
  useEffect(() => {
    const glows = glowsRef.current
    glows[channel] = material
    return () => {
      if (glows[channel] === material) delete glows[channel]
    }
  }, [channel, glowsRef, material])
  return material
}

function Driver({ material, radius, position }) {
  return (
    <mesh position={position} material={material}>
      <circleGeometry args={[radius, 24]} />
    </mesh>
  )
}

const CABINET = { color: '#2a2622', roughness: 0.6 }

function Speaker({ setup, channel, glowsRef }) {
  const glow = useGlow(channel, glowsRef)
  const [x, z] = around(angleOf(setup, channel), LISTENING_DISTANCE)
  const facing = Math.atan2(-x, -z)

  let body
  if (channel === 'LFE') {
    body = (
      <>
        <mesh position-y={0.24}>
          <boxGeometry args={[0.48, 0.48, 0.48]} />
          <meshStandardMaterial {...CABINET} />
        </mesh>
        <Driver material={glow} radius={0.16} position={[0, 0.24, 0.241]} />
      </>
    )
  } else if (channel === 'C') {
    body = (
      <>
        <mesh position-y={0.12}>
          <boxGeometry args={[0.5, 0.24, 0.3]} />
          <meshStandardMaterial color="#3a3430" />
        </mesh>
        <mesh position-y={0.36}>
          <boxGeometry args={[0.62, 0.22, 0.26]} />
          <meshStandardMaterial {...CABINET} />
        </mesh>
        <Driver material={glow} radius={0.07} position={[-0.17, 0.36, 0.131]} />
        <Driver material={glow} radius={0.07} position={[0.17, 0.36, 0.131]} />
        <Driver material={glow} radius={0.03} position={[0, 0.36, 0.131]} />
      </>
    )
  } else if (channel === 'L' || channel === 'R') {
    body = (
      <>
        <mesh position-y={0.55}>
          <boxGeometry args={[0.32, 1.1, 0.3]} />
          <meshStandardMaterial {...CABINET} />
        </mesh>
        <Driver material={glow} radius={0.11} position={[0, 0.4, 0.151]} />
        <Driver material={glow} radius={0.11} position={[0, 0.68, 0.151]} />
        <Driver material={glow} radius={0.04} position={[0, 0.93, 0.151]} />
      </>
    )
  } else {
    body = (
      <>
        <mesh position-y={0.5}>
          <cylinderGeometry args={[0.025, 0.025, 1, 8]} />
          <meshStandardMaterial color="#1a1a1e" />
        </mesh>
        <mesh position-y={0.02}>
          <cylinderGeometry args={[0.14, 0.14, 0.04, 16]} />
          <meshStandardMaterial color="#1a1a1e" />
        </mesh>
        <mesh position-y={1.16}>
          <boxGeometry args={[0.22, 0.32, 0.2]} />
          <meshStandardMaterial {...CABINET} />
        </mesh>
        <Driver material={glow} radius={0.08} position={[0, 1.12, 0.101]} />
      </>
    )
  }

  return (
    <group position={[x, 0, z]} rotation-y={facing}>
      {body}
    </group>
  )
}

// where the game expects a speaker that your gear doesn't have: its sound goes nowhere
function Ghost({ setup, channel, ghostsRef }) {
  const material = useMemo(
    () =>
      new MeshStandardMaterial({ color: LOST, emissive: LOST, transparent: true, wireframe: true }),
    [],
  )
  useEffect(() => {
    const ghosts = ghostsRef.current
    ghosts[channel] = material
    return () => {
      if (ghosts[channel] === material) delete ghosts[channel]
    }
  }, [channel, ghostsRef, material])
  const [x, z] = around(angleOf(setup, channel), LISTENING_DISTANCE)
  const size = channel === 'LFE' ? [0.48, 0.48, 0.48] : [0.3, 0.6, 0.3]
  return (
    <mesh position={[x, size[1] / 2, z]} rotation-y={Math.atan2(-x, -z)} material={material}>
      <boxGeometry args={size} />
    </mesh>
  )
}

function Headphones({ glowsRef }) {
  const left = useGlow('L', glowsRef)
  const right = useGlow('R', glowsRef)
  return (
    <group position={HEAD}>
      <mesh>
        <torusGeometry args={[0.17, 0.018, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#2a2c32" />
      </mesh>
      {[
        [-1, left],
        [1, right],
      ].map(([side, material]) => (
        <group key={side}>
          <mesh position-x={side * 0.16} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.075, 0.075, 0.05, 20]} />
            <meshStandardMaterial color="#2a2c32" />
          </mesh>
          <mesh position-x={side * 0.186} rotation-y={(side * Math.PI) / 2} material={material}>
            <circleGeometry args={[0.06, 20]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// the player, sitting on the couch with a controller
function Player() {
  const skin = '#d2a585'
  const shirt = '#4a5a8a'
  return (
    <group>
      <mesh position={[0, 0.82, 0.12]}>
        <capsuleGeometry args={[0.19, 0.35, 6, 12]} />
        <meshStandardMaterial color={shirt} roughness={0.9} />
      </mesh>
      <mesh position={HEAD}>
        <sphereGeometry args={[0.14, 16, 12]} />
        <meshStandardMaterial color={skin} roughness={0.8} />
      </mesh>
      <mesh position={[HEAD[0], HEAD[1] + 0.03, HEAD[2] + 0.01]} rotation-x={0.4}>
        <sphereGeometry args={[0.15, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#3a2a1e" roughness={0.9} />
      </mesh>
      {[-0.1, 0.1].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.52, -0.15]} rotation-x={Math.PI / 2}>
            <capsuleGeometry args={[0.08, 0.4, 4, 8]} />
            <meshStandardMaterial color="#2e3440" />
          </mesh>
          <mesh position={[x, 0.26, -0.4]}>
            <capsuleGeometry args={[0.07, 0.4, 4, 8]} />
            <meshStandardMaterial color="#2e3440" />
          </mesh>
          <mesh position={[x * 2.3, 0.82, -0.1]} rotation-x={1.1} rotation-z={-x * 2}>
            <capsuleGeometry args={[0.055, 0.4, 4, 8]} />
            <meshStandardMaterial color={shirt} roughness={0.9} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.72, -0.32]}>
        <boxGeometry args={[0.2, 0.05, 0.1]} />
        <meshStandardMaterial color="#1a1a1e" />
      </mesh>
    </group>
  )
}

function Couch() {
  const fabric = { color: '#7a6a8a', roughness: 1 }
  return (
    <group position-z={0.15}>
      <mesh position-y={0.22}>
        <boxGeometry args={[2.2, 0.44, 0.9]} />
        <meshStandardMaterial {...fabric} />
      </mesh>
      <mesh position={[0, 0.7, 0.36]}>
        <boxGeometry args={[2.2, 0.6, 0.2]} />
        <meshStandardMaterial {...fabric} />
      </mesh>
      {[-1.05, 1.05].map((x) => (
        <mesh key={x} position={[x, 0.42, 0]}>
          <boxGeometry args={[0.2, 0.42, 0.9]} />
          <meshStandardMaterial {...fabric} />
        </mesh>
      ))}
    </group>
  )
}

function Helicopter({ helicopterRef, rotorRef }) {
  const hologram = { color: '#7fdcff', emissive: '#2a8ab0', transparent: true, opacity: 0.85 }
  return (
    <group ref={helicopterRef}>
      <mesh scale={[0.26, 0.22, 0.42]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial {...hologram} />
      </mesh>
      <mesh position-z={0.6} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.03, 0.06, 0.6, 8]} />
        <meshStandardMaterial {...hologram} />
      </mesh>
      <mesh position={[0, 0.1, 0.88]}>
        <boxGeometry args={[0.02, 0.22, 0.12]} />
        <meshStandardMaterial {...hologram} />
      </mesh>
      {[-0.17, 0.17].map((x) => (
        <mesh key={x} position={[x, -0.27, 0]}>
          <boxGeometry args={[0.03, 0.03, 0.6]} />
          <meshStandardMaterial {...hologram} />
        </mesh>
      ))}
      <group ref={rotorRef} position-y={0.26}>
        {[0, Math.PI / 2].map((angle) => (
          <mesh key={angle} rotation-y={angle}>
            <boxGeometry args={[1.3, 0.015, 0.06]} />
            <meshStandardMaterial {...hologram} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Room({ planks, screen }) {
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-z={0.4}>
        <planeGeometry args={[9, 8]} />
        <meshStandardMaterial map={planks} roughness={0.8} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, -0.4]}>
        <circleGeometry args={[2.2, 48]} />
        <meshStandardMaterial color="#5a4a6a" roughness={1} />
      </mesh>
      <mesh position={[0, 1.3, -3.6]}>
        <boxGeometry args={[9, 2.6, 0.1]} />
        <meshStandardMaterial color="#a8a2b8" />
      </mesh>
      {[-4.5, 4.5].map((x) => (
        <mesh key={x} position={[x, 1.3, 0.4]}>
          <boxGeometry args={[0.1, 2.6, 8]} />
          <meshStandardMaterial color="#9a94aa" />
        </mesh>
      ))}

      {/* the TV on its cabinet */}
      <mesh position={[0, 0.25, -3.25]}>
        <boxGeometry args={[2.6, 0.5, 0.45]} />
        <meshStandardMaterial color="#5a4636" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.2, -3.4]}>
        <boxGeometry args={[2, 1.16, 0.06]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0, 1.2, -3.365]}>
        <planeGeometry args={[1.9, 1.07]} />
        <meshBasicMaterial map={screen} />
      </mesh>
      <pointLight position={[0, 1.2, -2.6]} color="#9ab4ff" intensity={4} distance={6} />

      {/* a floor lamp and a plant in the corners */}
      <group position={[3.6, 0, -2.9]}>
        <mesh position-y={0.8}>
          <cylinderGeometry args={[0.025, 0.025, 1.6, 8]} />
          <meshStandardMaterial color="#2a2622" />
        </mesh>
        <mesh position-y={1.7}>
          <cylinderGeometry args={[0.16, 0.24, 0.3, 20, 1, true]} />
          <meshStandardMaterial color="#000" emissive="#ffd08a" emissiveIntensity={1.5} />
        </mesh>
        <pointLight position-y={1.6} color="#ffc880" intensity={8} distance={10} />
      </group>
      <group position={[-3.7, 0, -3]}>
        <mesh position-y={0.2}>
          <cylinderGeometry args={[0.2, 0.15, 0.4, 16]} />
          <meshStandardMaterial color="#a8603a" />
        </mesh>
        {[0, 1.3, 2.6, 3.9, 5.2].map((angle) => (
          <mesh
            key={angle}
            position={[Math.cos(angle) * 0.15, 0.7, Math.sin(angle) * 0.15]}
            rotation={[Math.sin(angle) * 0.4, 0, -Math.cos(angle) * 0.4]}
            scale={[0.12, 0.45, 0.04]}
          >
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#3a7a4a" />
          </mesh>
        ))}
      </group>
      <mesh position={[-2.4, 1.6, -3.54]}>
        <planeGeometry args={[0.9, 0.6]} />
        <meshStandardMaterial color="#c8a878" />
      </mesh>
    </>
  )
}

function SpeakerSetupScene({ audioRef, game, gear, onUpdate, lines }) {
  const planks = useMemo(() => makePlanks(), [])
  const screen = useMemo(() => makeScreen(), [])
  const glowsRef = useRef({})
  const ghostsRef = useRef({})
  const helicopterRef = useRef(null)
  const rotorRef = useRef(null)
  const subtitleRef = useRef(null)
  const clock = useRef(0)
  const { lost } = routing(game, gear)

  useFrame((_, delta) => {
    clock.current += delta
    const audio = audioRef.current
    const time = audio ? audio.time() : clock.current % LOOP
    audio?.update()

    const angle = helicopterAngle(time)
    const [x, z] = around(angle, HELICOPTER_RADIUS)
    const helicopter = helicopterRef.current
    helicopter.position.set(x, HELICOPTER_HEIGHT, z)
    // nose along the circle, the way it flies
    helicopter.rotation.y = Math.atan2(-Math.cos(toRadians(angle)), -Math.sin(toRadians(angle)))
    rotorRef.current.rotation.y = clock.current * 25

    const line = LAYOUTS.findIndex((l) => time >= l.at && time < l.at + l.length + 0.4)
    const subtitle = subtitleRef.current
    if (subtitle) {
      // compares the text, not the line, so it also changes with the language
      if (line >= 0 && subtitle.textContent !== lines[line]) subtitle.textContent = lines[line]
      subtitle.style.opacity = line >= 0 ? 1 : 0
    }

    const levels = audio?.levels()
    for (const [channel, material] of Object.entries(glowsRef.current)) {
      material.emissiveIntensity = levels ? levelOf(levels[channel]) * 3 : 0
    }
    for (const [channel, material] of Object.entries(ghostsRef.current)) {
      material.opacity = 0.2 + (levels ? levelOf(levels[channel]) * 0.8 : 0)
    }
    onUpdate?.(levels)
  })

  return (
    <>
      <color attach="background" args={['#1c1a24']} />
      <hemisphereLight args={['#c8c0e0', '#4a3a30', 1.5]} />
      <directionalLight position={[3, 8, 5]} intensity={0.8} />
      <Room planks={planks} screen={screen} />
      <Couch />
      <Player />
      {gear === 'headphones' && <Headphones glowsRef={glowsRef} />}
      {gear !== 'headphones' &&
        channelsOf(gear).map((channel) => (
          <Speaker key={`${gear}-${channel}`} setup={gear} channel={channel} glowsRef={glowsRef} />
        ))}
      {lost.map((channel) => (
        <Ghost key={`${game}-${channel}`} setup={game} channel={channel} ghostsRef={ghostsRef} />
      ))}
      <Helicopter helicopterRef={helicopterRef} rotorRef={rotorRef} />
      <mesh position-y={HELICOPTER_HEIGHT} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[HELICOPTER_RADIUS, 0.01, 6, 96]} />
        <meshBasicMaterial color="#7fdcff" transparent opacity={0.25} />
      </mesh>
      <ScreenLabel position={[0, 0.85, -3.3]} className={styles.subtitle} labelRef={subtitleRef} />
    </>
  )
}

export default SpeakerSetupScene
