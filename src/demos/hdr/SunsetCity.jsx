import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { BackSide, CanvasTexture, Object3D, PlaneGeometry } from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { cityFragment, cityVertex, skyFragment, skyVertex, waterShader } from './shaders.js'

// x, z, width, depth, height
const CLOSE = [
  [-15, -17, 7, 7, 12],
  [-9, -26, 5, 5, 8.5],
  [15.6, -19, 8, 7, 13.5],
  [12.5, -30, 5, 5, 9],
]
const SKYLINE = Array.from({ length: 64 }, (_, i) => {
  const random = (n) => Math.abs((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1)
  const x = -66 + (i % 32) * 4.2 + random(1) * 2
  const z = (i < 32 ? -44 : -62) - random(2) * 8
  // low houses in front of the sun
  const height = Math.abs(x + z * 0.13) < 5 ? 1.5 + random(3) : 5 + random(3) ** 2 * 15
  return [x, z, 3 + random(4) * 2.5, 4, height]
})
const BUILDINGS = [...CLOSE, ...SKYLINE]

const SIGNS = [
  { text: 'HOTEL', vertical: true, color: [1500, 190, 260], position: [-12.6, 7, -13.4], size: 6 },
  { text: 'BAR', color: [130, 900, 1300], position: [-14.6, 3.6, -13.4], size: 0.85 },
  { text: 'CLUB', color: [1300, 160, 1400], position: [14.2, 7.4, -15.4], size: 1.25 },
  { text: 'CAFE', color: [260, 1300, 330], position: [14.2, 3.4, -15.4], size: 1.05 },
]

function signTexture({ text, vertical }) {
  const letter = 128
  const canvas = document.createElement('canvas')
  canvas.width = vertical ? letter : letter * text.length
  canvas.height = vertical ? letter * text.length : letter
  const ctx = canvas.getContext('2d')
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.font = '700 100px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  // a wide dim outline is the glow, the thin one is the tube
  for (const [width, color] of [
    [26, '#222'],
    [16, '#3a3a3a'],
    [7, '#fff'],
  ]) {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ;[...text].forEach((char, i) => {
      const along = (i + 0.5) * letter
      ctx.strokeText(char, vertical ? letter / 2 : along, vertical ? along : letter / 2)
    })
  }
  return new CanvasTexture(canvas)
}

function Sign({ text, vertical, color, position, size }) {
  const texture = useMemo(() => signTexture({ text, vertical }), [text, vertical])
  useEffect(() => () => texture.dispose(), [texture])
  const ratio = vertical ? 1 / text.length : text.length
  return (
    <mesh position={position}>
      <planeGeometry args={[size * ratio, size]} />
      <meshBasicMaterial map={texture} color={color} />
    </mesh>
  )
}

function Buildings() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dummy = new Object3D()
    BUILDINGS.forEach(([x, z, width, depth, height], i) => {
      dummy.position.set(x, height / 2, z)
      dummy.scale.set(width, height, depth)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, BUILDINGS.length]} frustumCulled={false}>
      <boxGeometry />
      <shaderMaterial vertexShader={cityVertex} fragmentShader={cityFragment} />
    </instancedMesh>
  )
}

function Water() {
  const ref = useRef(null)
  const water = useMemo(
    () =>
      new Reflector(new PlaneGeometry(700, 700), {
        shader: waterShader,
        textureWidth: 1024,
        textureHeight: 1024,
      }),
    [],
  )
  useEffect(
    () => () => {
      water.geometry.dispose()
      water.dispose()
    },
    [water],
  )
  // not the canvas clock, so both sides of the comparison have the same waves
  useFrame(() => {
    ref.current.material.uniforms.time.value = (performance.now() / 1000) % 1000
  })
  return <primitive ref={ref} object={water} rotation-x={-Math.PI / 2} />
}

function Boat(props) {
  return (
    <group {...props}>
      <mesh position-y={0.1} scale={[1, 0.22, 0.34]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshBasicMaterial color={[9, 7, 9]} />
      </mesh>
      <mesh position-y={1.4}>
        <cylinderGeometry args={[0.02, 0.025, 2.6, 8]} />
        <meshBasicMaterial color={[7, 6, 8]} />
      </mesh>
      <mesh position={[0.42, 1.45, 0]} scale={[0.75, 2, 0.02]}>
        <cylinderGeometry args={[0, 0.5, 1, 3]} />
        <meshBasicMaterial color={[95, 50, 40]} />
      </mesh>
      <mesh position={[-0.9, 0.42, 0]}>
        <sphereGeometry args={[0.045, 12, 8]} />
        <meshBasicMaterial color={[1400, 900, 420]} />
      </mesh>
    </group>
  )
}

function SunsetCity() {
  return (
    <>
      <mesh>
        <sphereGeometry args={[400, 48, 32]} />
        <shaderMaterial
          vertexShader={skyVertex}
          fragmentShader={skyFragment}
          side={BackSide}
          depthWrite={false}
        />
      </mesh>
      <Buildings />
      {SIGNS.map((sign) => (
        <Sign key={sign.text} {...sign} />
      ))}
      <Boat position={[-3.4, 0, -5]} rotation-y={0.35} />
      <Water />
    </>
  )
}

export default SunsetCity
