import { createPortal, useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  Color,
  HalfFloatType,
  MathUtils,
  Matrix4,
  PerspectiveCamera,
  Scene,
  WebGLRenderTarget,
} from 'three'
import { advance, createGame, FOREST, LENGTH, SPEED, temperature, visibleFrame } from './load.js'

const SCREEN = [4.2, 2.3]
const PIXELS = [1120, 613]
const DESK_Y = -1.5
const COLD = new Color('#2b6f9e')
const WARM = new Color('#c9952f')
const HOT = new Color('#ff5a1f')

const random = (seed) => {
  const value = Math.sin(seed * 127.1) * 43758.5453
  return value - Math.floor(value)
}

// one stretch of road, then copies on both sides for the part of the view that sticks out
const repeat = (places) =>
  [-LENGTH, 0, LENGTH].flatMap((shift) => places.map(([x, y, z, size]) => [x + shift, y, z, size]))
const row = (count, build) =>
  repeat(Array.from({ length: count }, (_, i) => build((i * LENGTH) / count, i)))

const POSTS = row(16, (x) => [x, 0.45, 2.4, 1])
const DASHES = row(32, (x) => [x, 0.02, 0, 1])
const HILLS = row(8, (x, i) => [x, -3, -34, 9 + random(i) * 5])
const FIELD_TREES = row(11, (x, i) => [x + random(i) * 5, 0, -6 - random(i + 20) * 9, 1])
const FOREST_TREES = repeat(
  Array.from({ length: 150 }, (_, i) => [
    FOREST.from + random(i + 300) * (FOREST.to - FOREST.from),
    0,
    -3.2 - random(i + 600) * 13,
    0.9 + random(i + 900) * 0.8,
  ]),
)

// the same mesh drawn at many [x, y, z, size] places in one go
function Repeated({ places, y = 0, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const matrix = new Matrix4()
    places.forEach(([x, base, z, size], i) => {
      matrix.makeScale(size, size, size).setPosition(x, base + y * size, z)
      ref.current.setMatrixAt(i, matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [places, y])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, places.length]} frustumCulled={false}>
      {children}
    </instancedMesh>
  )
}

function Trees({ places, color }) {
  return (
    <>
      <Repeated places={places} y={0.5}>
        <cylinderGeometry args={[0.12, 0.17, 1, 7]} />
        <meshStandardMaterial color="#6b4b32" />
      </Repeated>
      <Repeated places={places} y={1.9}>
        <coneGeometry args={[1, 2.2, 8]} />
        <meshStandardMaterial color={color} flatShading />
      </Repeated>
      <Repeated places={places} y={2.9}>
        <coneGeometry args={[0.7, 1.6, 8]} />
        <meshStandardMaterial color={color} flatShading />
      </Repeated>
    </>
  )
}

function Car() {
  return (
    <group position={[0, 0, 0.9]}>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[3, 0.5, 1.3]} />
        <meshStandardMaterial color="#d8462f" />
      </mesh>
      <mesh position={[-0.2, 1, 0]}>
        <boxGeometry args={[1.6, 0.5, 1.15]} />
        <meshStandardMaterial color="#26303d" />
      </mesh>
      <mesh position={[-0.2, 1.27, 0]}>
        <boxGeometry args={[1.5, 0.08, 1.15]} />
        <meshStandardMaterial color="#d8462f" />
      </mesh>
      {[-0.95, 0.95].map((x) => (
        <mesh key={x} position={[x, 0.34, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.2, 24]} />
          <meshStandardMaterial color="#1b1d22" />
        </mesh>
      ))}
    </group>
  )
}

function Road({ carRef, scene }) {
  return (
    <>
      <color attach="background" args={['#b5d5ea']} />
      <fog attach="fog" args={['#b5d5ea', 22, 70]} />
      <hemisphereLight args={['#e9f3fb', '#75805c', 2]} />
      <directionalLight position={[-5, 10, 9]} intensity={2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[LENGTH / 2, -0.02, 0]}>
        <planeGeometry args={[LENGTH * 3, 120]} />
        <meshStandardMaterial color="#86a562" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[LENGTH / 2, 0, 0]}>
        <planeGeometry args={[LENGTH * 3, 4]} />
        <meshStandardMaterial color="#50555e" />
      </mesh>
      <Repeated places={DASHES}>
        <boxGeometry args={[1.8, 0.02, 0.14]} />
        <meshStandardMaterial color="#f2f2ee" />
      </Repeated>
      <Repeated places={POSTS}>
        <boxGeometry args={[0.14, 0.9, 0.14]} />
        <meshStandardMaterial color="#f2f2ee" />
      </Repeated>
      <Repeated places={HILLS}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#7f9f78" />
      </Repeated>
      <Trees places={FIELD_TREES} color="#5c8f4a" />
      {scene === 'changing' && <Trees places={FOREST_TREES} color="#2f6a45" />}
      <group ref={carRef}>
        <Car />
      </group>
    </>
  )
}

function Fan({ fanRef, position, radius }) {
  return (
    <group position={position}>
      <mesh>
        <torusGeometry args={[radius, radius * 0.07, 10, 40]} />
        <meshStandardMaterial color="#555d6d" />
      </mesh>
      <group ref={fanRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.27, radius * 0.27, 0.06, 20]} />
          <meshStandardMaterial color="#7b8496" />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i} rotation={[0, 0, (i / 7) * Math.PI * 2]}>
            <mesh position={[radius * 0.6, 0, 0]} rotation={[0.5, 0, 0]}>
              <boxGeometry args={[radius * 0.68, radius * 0.3, 0.015]} />
              <meshStandardMaterial color="#8e98ab" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

const CASE = [1.75, 2.5, 1.1]

// the side panel is glass and the card stands upright, so its fans face the viewer
function Computer({ fansRef, heatRef, glowRef }) {
  const [w, h, d] = CASE
  return (
    <group position={[2.35, DESK_Y + h / 2, -0.1]}>
      {[
        [0, 0, -d / 2, w, h, 0.05],
        [-w / 2, 0, 0, 0.06, h, d],
        [w / 2, 0, 0, 0.06, h, d],
        [0, -h / 2, 0, w + 0.06, 0.06, d],
        [0, h / 2, 0, w + 0.06, 0.06, d],
      ].map(([x, y, z, ...size], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={size} />
          <meshStandardMaterial color="#2c313c" />
        </mesh>
      ))}
      <mesh position={[-0.1, 0.3, -d / 2 + 0.05]}>
        <boxGeometry args={[1.25, 1.6, 0.03]} />
        <meshStandardMaterial color="#17362f" />
      </mesh>
      {[0.32, 0.42].map((x) => (
        <mesh key={x} position={[x, 0.65, -0.35]}>
          <boxGeometry args={[0.05, 0.62, 0.16]} />
          <meshStandardMaterial color="#8b93a3" />
        </mesh>
      ))}
      <mesh position={[-0.25, 0.65, -0.3]}>
        <boxGeometry args={[0.6, 0.6, 0.3]} />
        <meshStandardMaterial color="#9aa3b3" />
      </mesh>
      <mesh position={[0, -1, -0.1]}>
        <boxGeometry args={[w - 0.1, 0.4, d - 0.2]} />
        <meshStandardMaterial color="#1b1f27" />
      </mesh>

      <group position={[0, -0.28, 0.12]}>
        <mesh>
          <boxGeometry args={[1.6, 0.72, 0.16]} />
          <meshStandardMaterial ref={heatRef} color="#2a2e37" />
        </mesh>
        {[-0.51, 0, 0.51].map((x, i) => (
          <Fan
            key={x}
            fanRef={(fan) => {
              fansRef.current[i] = fan
            }}
            position={[x, 0, 0.13]}
            radius={0.23}
          />
        ))}
        <pointLight ref={glowRef} position={[0, 0.2, 0.7]} distance={3} />
      </group>

      <mesh position={[0, 0, d / 2]}>
        <boxGeometry args={[w, h, 0.02]} />
        <meshStandardMaterial color="#b8d4ea" transparent opacity={0.07} roughness={0.1} />
      </mesh>
    </group>
  )
}

function FrameRateLimitScene({ settings, onFrame }) {
  const { scene } = settings
  const gameRef = useRef(null)
  if (gameRef.current === null) gameRef.current = createGame(settings)
  const road = useMemo(() => new Scene(), [])
  const target = useMemo(
    () => new WebGLRenderTarget(...PIXELS, { samples: 4, type: HalfFloatType }),
    [],
  )
  const eye = useMemo(() => new PerspectiveCamera(40, SCREEN[0] / SCREEN[1], 0.1, 90), [])
  const carRef = useRef(null)
  const fansRef = useRef([])
  const heatRef = useRef(null)
  const glowRef = useRef(null)
  const drawnRef = useRef(-1)
  const usageRef = useRef(0)
  const degreesRef = useRef(temperature(0))

  useEffect(() => () => target.dispose(), [target])

  useFrame(({ gl }, delta) => {
    const dt = Math.min(delta, 0.1)
    const game = gameRef.current
    advance(game, dt * 1000, settings)

    // only a new frame changes the picture, so a low limit really looks choppy
    const frame = visibleFrame(game)
    if (frame.id !== drawnRef.current) {
      drawnRef.current = frame.id
      const x = ((frame.start / 1000) * SPEED) % LENGTH
      carRef.current.position.x = x
      eye.position.set(x + 0.6, 2.1, 8.5)
      eye.lookAt(x + 0.6, 1.5, 0)
      const previous = gl.getRenderTarget()
      gl.setRenderTarget(target)
      gl.render(road, eye)
      gl.setRenderTarget(previous)
    }

    const last = game.frames.at(-1)
    usageRef.current = MathUtils.damp(usageRef.current, last.render / last.time, 5, dt)
    const degrees = temperature(usageRef.current)
    degreesRef.current = MathUtils.damp(degreesRef.current, degrees, 0.7, dt)
    const heat = MathUtils.clamp((degreesRef.current - 40) / 40, 0, 1)
    for (const fan of fansRef.current) fan.rotation.z -= (1 + heat * heat * 13) * dt
    const glow = heatRef.current.emissive
    if (heat < 0.5) glow.lerpColors(COLD, WARM, heat * 2)
    else glow.lerpColors(WARM, HOT, heat * 2 - 1)
    heatRef.current.emissiveIntensity = 0.25 + heat * 1.1
    glowRef.current.color.copy(glow)
    glowRef.current.intensity = 0.6 + heat * 5
    onFrame(game, { usage: usageRef.current, degrees: degreesRef.current })
  })

  return (
    <>
      {createPortal(<Road carRef={carRef} scene={scene} />, road)}
      <color attach="background" args={['#1c2029']} />
      <hemisphereLight args={['#dfe7f5', '#3a3f4c', 1.6]} />
      <directionalLight position={[-3, 5, 6]} intensity={1.8} />
      <mesh position={[0, DESK_Y - 0.1, 0.4]}>
        <boxGeometry args={[9.5, 0.2, 3.4]} />
        <meshStandardMaterial color="#6a4c37" />
      </mesh>

      <group position={[-1.1, 0.1, 0]}>
        <mesh position={[0, 0, -0.08]}>
          <boxGeometry args={[SCREEN[0] + 0.16, SCREEN[1] + 0.16, 0.12]} />
          <meshStandardMaterial color="#14161c" />
        </mesh>
        <mesh>
          <planeGeometry args={SCREEN} />
          <meshBasicMaterial map={target.texture} />
        </mesh>
        <mesh position={[0, -1.35, -0.2]}>
          <boxGeometry args={[0.4, 0.5, 0.1]} />
          <meshStandardMaterial color="#20242d" />
        </mesh>
        <mesh position={[0, -1.57, -0.05]}>
          <boxGeometry args={[1.4, 0.06, 0.8]} />
          <meshStandardMaterial color="#20242d" />
        </mesh>
      </group>
      <Computer fansRef={fansRef} heatRef={heatRef} glowRef={glowRef} />
    </>
  )
}

export default FrameRateLimitScene
