import { createPortal, useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Color, HalfFloatType, Matrix4, PerspectiveCamera, Scene, WebGLRenderTarget } from 'three'
import { advance, screenRows, SLOWDOWN } from './frames.js'
import { frameColor } from './timeline.js'

const SCREEN = [5.2, 2.6]
const PIXELS = [1200, 600]
const MAX_ROWS = 12
// metres per second; the street repeats every LENGTH metres, so the drive never ends
const SPEED = 24
const LENGTH = 48

const WALLS = [
  '#d8b48a',
  '#b9c4cf',
  '#c98f78',
  '#e3d3ab',
  '#9db3a4',
  '#d5a3a0',
  '#a9a6c4',
  '#cdbb9a',
]
const HEIGHTS = [7, 9.5, 6, 8, 10.5, 6.5, 9, 7.5]

// one street, then copies on both sides for the part of the view that sticks out
const repeat = (places) =>
  [-LENGTH, 0, LENGTH].flatMap((shift) => places.map((place) => ({ ...place, x: place.x + shift })))
const row = (count, build) =>
  repeat(Array.from({ length: count }, (_, i) => ({ x: (i * LENGTH) / count, ...build(i) })))

const HOUSES = row(8, (i) => ({
  y: HEIGHTS[i] / 2,
  z: -12,
  size: [5.7, HEIGHTS[i], 5],
  color: WALLS[i],
}))
const WINDOWS = HOUSES.flatMap(({ x, size }) =>
  Array.from({ length: Math.floor((size[1] - 1.4) / 1.9) * 3 }, (_, i) => ({
    x: x + ((i % 3) - 1) * 1.7,
    y: 1.9 + Math.floor(i / 3) * 1.9,
    z: -9.47,
    size: [0.8, 1.1, 0.06],
    color: '#3c4f66',
  })),
)
const TOWERS = row(6, (i) => ({
  y: 7,
  z: -30,
  size: [5, 14 + ((i * 5) % 9), 4],
  color: '#8fa9c2',
}))
const POLES = row(8, () => ({ y: 2.5, z: -2, size: [0.22, 5, 0.22], color: '#f2f2ee' }))
const BANDS = POLES.flatMap(({ x }) =>
  [0.5, 1.5, 2.5, 3.5].map((y) => ({ x, y, z: -2, size: [0.24, 0.5, 0.24], color: '#d8382f' })),
)
const DASHES = row(16, () => ({ y: 0.01, z: -4.6, size: [1.6, 0.02, 0.18], color: '#f2f2ee' }))

function Boxes({ places }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const matrix = new Matrix4()
    const color = new Color()
    places.forEach((place, i) => {
      matrix.makeScale(...place.size).setPosition(place.x, place.y, place.z)
      ref.current.setMatrixAt(i, matrix)
      ref.current.setColorAt(i, color.set(place.color))
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
  }, [places])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, places.length]} frustumCulled={false}>
      <boxGeometry />
      <meshStandardMaterial />
    </instancedMesh>
  )
}

function Street() {
  return (
    <>
      <color attach="background" args={['#a9cdea']} />
      <fog attach="fog" args={['#a9cdea', 20, 60]} />
      <hemisphereLight args={['#e8f2fc', '#7d7a70', 2]} />
      <directionalLight position={[4, 10, 12]} intensity={2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[LENGTH / 2, -0.02, 0]}>
        <planeGeometry args={[LENGTH * 4, 100]} />
        <meshStandardMaterial color="#8d9299" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[LENGTH / 2, 0, -4.6]}>
        <planeGeometry args={[LENGTH * 4, 4]} />
        <meshStandardMaterial color="#4b5058" />
      </mesh>
      {[TOWERS, HOUSES, WINDOWS, POLES, BANDS, DASHES].map((places, i) => (
        <Boxes key={i} places={places} />
      ))}
    </>
  )
}

function Desk() {
  const bottom = -SCREEN[1] / 2
  return (
    <>
      <mesh position={[0, 0, -0.08]}>
        <boxGeometry args={[SCREEN[0] + 0.5, SCREEN[1] + 0.16, 0.12]} />
        <meshStandardMaterial color="#14161c" />
      </mesh>
      <mesh position={[0, bottom - 0.25, -0.2]}>
        <boxGeometry args={[0.5, 0.7, 0.12]} />
        <meshStandardMaterial color="#20242d" />
      </mesh>
      <mesh position={[0, bottom - 0.57, -0.05]}>
        <boxGeometry args={[1.7, 0.06, 0.9]} />
        <meshStandardMaterial color="#20242d" />
      </mesh>
      <mesh position={[0, bottom - 0.7, 0.4]}>
        <boxGeometry args={[9, 0.2, 3.4]} />
        <meshStandardMaterial color="#6a4c37" />
      </mesh>
      <mesh position={[-0.3, bottom - 0.55, 1.2]}>
        <boxGeometry args={[2.3, 0.1, 0.75]} />
        <meshStandardMaterial color="#2a2e38" />
      </mesh>
      <mesh position={[1.5, bottom - 0.54, 1.2]} scale={[0.17, 0.11, 0.28]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#2a2e38" />
      </mesh>
    </>
  )
}

function VsyncScene({ simRef, settingsRef, speed, onFrame }) {
  const street = useMemo(() => new Scene(), [])
  const target = useMemo(() => {
    const created = new WebGLRenderTarget(...PIXELS, { samples: 4, type: HalfFloatType })
    created.scissorTest = true
    return created
  }, [])
  const eye = useMemo(() => new PerspectiveCamera(45, SCREEN[0] / SCREEN[1], 0.1, 80), [])
  useEffect(() => () => target.dispose(), [target])
  // a pause keeps showing the picture the way it was right before it
  const slowRef = useRef(speed === 'slow')
  const stripRef = useRef([])
  const marksRef = useRef([])
  const beamRef = useRef(null)

  useEffect(() => {
    if (speed !== 'paused') slowRef.current = speed === 'slow'
  }, [speed])

  useFrame(({ gl }, delta) => {
    const sim = simRef.current
    const ms = Math.min(delta, 0.05) * 1000
    if (speed !== 'paused') {
      advance(sim, speed === 'slow' ? ms / SLOWDOWN : ms, settingsRef.current)
    }
    const { beam, rows } = screenRows(sim, slowRef.current)

    // the game is drawn once per visible frame, each time only into the rows that frame fills
    const previous = gl.getRenderTarget()
    const [width, height] = PIXELS
    for (const { frame, top, bottom } of rows) {
      const y = Math.round((1 - bottom) * height)
      const rowHeight = Math.round((1 - top) * height) - y
      if (rowHeight < 1) continue
      target.scissor.set(0, y, width, rowHeight)
      eye.position.set(((frame.start / 1000) * SPEED) % LENGTH, 1.9, 4)
      gl.setRenderTarget(target)
      gl.render(street, eye)
    }
    gl.setRenderTarget(previous)

    const toY = (row) => SCREEN[1] * (0.5 - row)
    for (let i = 0; i < MAX_ROWS; i++) {
      const part = rows[i]
      const strip = stripRef.current[i]
      const mark = marksRef.current[i]
      strip.visible = Boolean(part)
      // the beam is the border between two refreshes, not a tear
      mark.visible = slowRef.current && i > 0 && Boolean(part) && Math.abs(part.top - beam) > 0.002
      if (!part) continue
      strip.position.y = toY((part.top + part.bottom) / 2)
      strip.scale.y = Math.max(0.001, part.bottom - part.top)
      strip.material.color.set(frameColor(part.frame))
      mark.position.y = toY(part.top)
    }
    beamRef.current.visible = slowRef.current
    beamRef.current.position.y = toY(beam)
    onFrame(sim)
  })

  return (
    <>
      {createPortal(<Street />, street)}
      <color attach="background" args={['#1c2029']} />
      <hemisphereLight args={['#dfe7f5', '#3a3f4c', 1.6]} />
      <directionalLight position={[-3, 5, 6]} intensity={2} />
      <Desk />
      <mesh>
        <planeGeometry args={SCREEN} />
        <meshBasicMaterial map={target.texture} />
      </mesh>
      {Array.from({ length: MAX_ROWS }, (_, i) => (
        <group key={i}>
          {/* the frame's colour from the timeline, next to the rows it fills */}
          <mesh
            ref={(mesh) => {
              stripRef.current[i] = mesh
            }}
            position={[-SCREEN[0] / 2 - 0.1, 0, 0.01]}
          >
            <planeGeometry args={[0.1, SCREEN[1]]} />
            <meshBasicMaterial toneMapped={false} />
          </mesh>
          <mesh
            ref={(mesh) => {
              marksRef.current[i] = mesh
            }}
            position={[SCREEN[0] / 2 + 0.1, 0, 0.01]}
            rotation={[0, 0, Math.PI]}
          >
            <circleGeometry args={[0.09, 3]} />
            <meshBasicMaterial color="#ff6b6b" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh ref={beamRef} position={[0, 0, 0.012]}>
        <planeGeometry args={[SCREEN[0], 0.018]} />
        <meshBasicMaterial color="#fff" toneMapped={false} />
      </mesh>
    </>
  )
}

export default VsyncScene
