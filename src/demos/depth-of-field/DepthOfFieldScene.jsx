import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  CanvasTexture,
  Color,
  LatheGeometry,
  NearestFilter,
  Object3D,
  SRGBColorSpace,
  Vector2,
  Vector3,
} from 'three'
import DepthOfField from './DepthOfField.jsx'

const SKY = '#1a2042'
const IVORY = '#e9dfc8'
const EBONY = '#26232a'

let boardTexture = null
function getBoardTexture() {
  if (boardTexture) return boardTexture
  const canvas = document.createElement('canvas')
  canvas.width = 8
  canvas.height = 8
  const ctx = canvas.getContext('2d')
  for (let x = 0; x < 8; x++) {
    for (let y = 0; y < 8; y++) {
      ctx.fillStyle = (x + y) % 2 ? '#cfc6b3' : '#3b3a40'
      ctx.fillRect(x, y, 1, 1)
    }
  }
  boardTexture = new CanvasTexture(canvas)
  boardTexture.colorSpace = SRGBColorSpace
  boardTexture.magFilter = NearestFilter
  return boardTexture
}

// right half of a sphere-like head, bottom to top
function arc(centerY, radius, steps = 8) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = -Math.PI / 2 + (i / steps) * Math.PI
    return [Math.max(Math.cos(angle) * radius, 0.001), centerY + Math.sin(angle) * radius]
  })
}

function base(radius) {
  return [
    [0.001, 0],
    [radius, 0],
    [radius, 0.07],
    [radius * 0.78, 0.13],
  ]
}

// profiles in metres: a garden chess set, so pieces are 0.6 to 1.1 m tall
const PROFILES = {
  pawn: [...base(0.28), [0.12, 0.34], [0.2, 0.37], [0.11, 0.41], ...arc(0.53, 0.13)],
  rook: [...base(0.31), [0.19, 0.22], [0.18, 0.58], [0.27, 0.62], [0.27, 0.8], [0.001, 0.8]],
  bishop: [
    ...base(0.3),
    [0.12, 0.46],
    [0.21, 0.5],
    [0.11, 0.54],
    [0.17, 0.66],
    [0.12, 0.8],
    ...arc(0.86, 0.05, 4),
  ],
  queen: [
    ...base(0.34),
    [0.13, 0.66],
    [0.23, 0.7],
    [0.13, 0.75],
    [0.25, 0.97],
    [0.12, 0.98],
    ...arc(1.03, 0.06, 4),
  ],
  king: [...base(0.35), [0.14, 0.7], [0.24, 0.74], [0.14, 0.79], [0.23, 1.0], [0.001, 1.0]],
  knight: [...base(0.31), [0.2, 0.24], [0.001, 0.24]],
}

// [piece, white?, file 0-7, rank 0-7]; rank 0 is nearest the camera
const PIECES = [
  ['rook', true, 0, 0],
  ['king', true, 6, 0],
  ['rook', true, 5, 0],
  ['pawn', true, 0, 1],
  ['pawn', true, 1, 1],
  ['pawn', true, 5, 1],
  ['pawn', true, 6, 1],
  ['pawn', true, 7, 2],
  ['knight', true, 2, 2],
  ['bishop', true, 4, 2],
  ['pawn', true, 3, 3],
  ['pawn', true, 4, 3],
  ['queen', true, 3, 1],
  ['bishop', true, 2, 3],
  ['knight', false, 5, 4],
  ['pawn', false, 3, 4],
  ['pawn', false, 4, 4],
  ['bishop', false, 1, 4],
  ['pawn', false, 2, 6],
  ['queen', false, 4, 6],
  ['knight', false, 2, 5],
  ['pawn', false, 0, 6],
  ['pawn', false, 1, 6],
  ['pawn', false, 5, 6],
  ['pawn', false, 6, 6],
  ['pawn', false, 7, 5],
  ['rook', false, 0, 7],
  ['bishop', false, 5, 7],
  ['king', false, 6, 7],
  ['rook', false, 7, 7],
]

function Piece({ type, white, file, rank, geometry }) {
  const material = (
    <meshStandardMaterial
      color={white ? IVORY : EBONY}
      roughness={white ? 0.45 : 0.25}
      metalness={0.05}
    />
  )
  return (
    <group position={[file - 3.5, 0.06, 3.5 - rank]} rotation-y={white ? 0 : Math.PI}>
      <mesh geometry={geometry}>{material}</mesh>
      {type === 'knight' && (
        <group position={[0, 0.24, 0]}>
          <mesh position={[0, 0.25, -0.03]} rotation-x={0.25}>
            <boxGeometry args={[0.2, 0.5, 0.3]} />
            {material}
          </mesh>
          <mesh position={[0, 0.42, -0.2]} rotation-x={0.5}>
            <boxGeometry args={[0.18, 0.18, 0.38]} />
            {material}
          </mesh>
        </group>
      )}
      {type === 'king' && (
        <group position={[0, 1.13, 0]}>
          <mesh>
            <boxGeometry args={[0.06, 0.26, 0.06]} />
            {material}
          </mesh>
          <mesh position-y={0.04}>
            <boxGeometry args={[0.18, 0.06, 0.06]} />
            {material}
          </mesh>
        </group>
      )}
    </group>
  )
}

function Pieces() {
  const geometries = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(PROFILES).map(([type, points]) => [
          type,
          new LatheGeometry(
            points.map(([x, y]) => new Vector2(x, y)),
            32,
          ),
        ]),
      ),
    [],
  )

  return PIECES.map(([type, white, file, rank]) => (
    <Piece
      key={`${file},${rank}`}
      type={type}
      white={white}
      file={file}
      rank={rank}
      geometry={geometries[type]}
    />
  ))
}

// a sagging wire between two poles; returns bulb positions
function strand(from, to, sag, count) {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count
    const point = new Vector3().lerpVectors(from, to, t)
    point.y -= Math.sin(t * Math.PI) * sag
    return point
  })
}

const BULB_COLORS = ['#ffd08a', '#ffb870', '#ffe6b0', '#ff9a7a', '#a8d8ff']
// bulbs are much brighter than white, which is what makes them turn into bright bokeh discs
const BULB_BRIGHTNESS = 15
const STRANDS = [
  [new Vector3(-6, 3.6, -6), new Vector3(6, 3.6, -6), 0.8, 13],
  [new Vector3(-9, 4.4, -13), new Vector3(9, 4.4, -13), 1, 17],
  [new Vector3(-6, 3.6, -6), new Vector3(-6, 3.4, 5), 0.7, 11],
  [new Vector3(6, 3.6, -6), new Vector3(6, 3.4, 5), 0.7, 11],
]
const POLES = [
  [-6, -6, 3.6],
  [6, -6, 3.6],
  [-9, -13, 4.4],
  [9, -13, 4.4],
  [-6, 5, 3.4],
  [6, 5, 3.4],
]

function StringLights() {
  const ref = useRef(null)
  const bulbs = useMemo(
    () => STRANDS.flatMap(([from, to, sag, count]) => strand(from, to, sag, count)),
    [],
  )

  useLayoutEffect(() => {
    const dummy = new Object3D()
    const color = new Color()
    bulbs.forEach((position, i) => {
      dummy.position.copy(position)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
      ref.current.setColorAt(i, color.set(BULB_COLORS[i % BULB_COLORS.length]))
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
  }, [bulbs])

  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, bulbs.length]}>
        <sphereGeometry args={[0.16, 12, 8]} />
        <meshBasicMaterial color={[BULB_BRIGHTNESS, BULB_BRIGHTNESS, BULB_BRIGHTNESS]} />
      </instancedMesh>
      {POLES.map(([x, z, height]) => (
        <mesh key={`${x},${z}`} position={[x, height / 2, z]}>
          <cylinderGeometry args={[0.05, 0.06, height, 8]} />
          <meshStandardMaterial color="#2b2622" roughness={0.8} />
        </mesh>
      ))}
    </>
  )
}

function Lantern({ position }) {
  return (
    <group position={position}>
      <mesh position-y={0.9}>
        <cylinderGeometry args={[0.06, 0.08, 1.8, 8]} />
        <meshStandardMaterial color="#2b2622" roughness={0.7} />
      </mesh>
      <mesh position-y={1.95}>
        <boxGeometry args={[0.3, 0.4, 0.3]} />
        <meshBasicMaterial color={[5, 3.6, 2]} />
      </mesh>
      <pointLight position-y={1.95} color="#ffc27a" intensity={25} distance={14} decay={1.6} />
    </group>
  )
}

const TREES = Array.from({ length: 16 }, (_, i) => [
  -24 + i * 3.2 + ((i * 7) % 3),
  -24 - ((i * 5) % 6),
  5 + ((i * 3) % 4),
])

function DepthOfFieldScene({ dof, onFocus }) {
  // a click that ends a camera drag isn't a request to focus
  const focusOnClick = (event) => {
    if (!onFocus || event.delta > 4) return
    event.stopPropagation()
    const forward = event.camera.getWorldDirection(new Vector3())
    onFocus(event.point.clone().sub(event.camera.position).dot(forward))
  }

  return (
    <>
      <color attach="background" args={[SKY]} />
      <hemisphereLight args={['#4a5a96', '#1a1712', 0.7]} />
      <directionalLight position={[-10, 6, -14]} color="#ff9e6b" intensity={1.2} />

      <group onClick={focusOnClick}>
        <mesh rotation-x={-Math.PI / 2}>
          <planeGeometry args={[90, 90]} />
          <meshStandardMaterial color="#1d2619" roughness={1} />
        </mesh>
        <mesh position-y={0.02}>
          <boxGeometry args={[8.6, 0.04, 8.6]} />
          <meshStandardMaterial color="#6b6358" roughness={0.9} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position-y={0.045}>
          <planeGeometry args={[8, 8]} />
          <meshStandardMaterial map={getBoardTexture()} roughness={0.7} />
        </mesh>
        <Pieces />
        <StringLights />
        <Lantern position={[-5, 0, 2.5]} />
        <Lantern position={[5, 0, -2]} />
        {TREES.map(([x, z, height]) => (
          <mesh key={`${x},${z}`} position={[x, height / 2, z]}>
            <coneGeometry args={[height * 0.3, height, 7]} />
            <meshStandardMaterial color="#141a17" roughness={1} />
          </mesh>
        ))}
      </group>

      <DepthOfField {...dof} />
    </>
  )
}

export default DepthOfFieldScene
