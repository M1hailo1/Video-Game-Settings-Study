import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  BackSide,
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Matrix4,
  Quaternion,
  Shape,
  Vector3,
} from 'three'
import { CAR, SUN_RADIUS, sunPosition } from './lights.js'

const HAZE = '#b98a78'

const skyVertex = `
varying vec3 vDirection;
void main() {
  vDirection = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const skyFragment = `
uniform vec3 sun;
varying vec3 vDirection;
void main() {
  vec3 direction = normalize(vDirection);
  float height = max(direction.y, 0.0);
  vec3 color = mix(vec3(0.62, 0.30, 0.20), vec3(0.20, 0.19, 0.34), smoothstep(0.0, 0.28, height));
  color = mix(color, vec3(0.035, 0.055, 0.15), smoothstep(0.2, 0.8, height));
  float near = max(dot(direction, normalize(sun)), 0.0);
  color += vec3(0.55, 0.26, 0.08) * pow(near, 14.0) + vec3(0.35, 0.22, 0.1) * pow(near, 160.0);
  gl_FragColor = vec4(min(color, 1.0), 1.0);
}`

// a ring of mountains around the scene, lower in front of the sun
function ridgeGeometry(radius, height, seed) {
  const positions = []
  const index = []
  const steps = 260
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2
    const wave =
      0.5 +
      0.22 * Math.sin(angle * 7 + seed) +
      0.16 * Math.sin(angle * 17 + seed * 2.3) +
      0.07 * Math.sin(angle * 41 + seed * 5.1) +
      0.04 * Math.sin(angle * 83 + seed)
    const gap = 1 - 0.45 * Math.exp(-((angle - Math.PI) ** 2) * 9)
    const x = Math.sin(angle) * radius
    const z = Math.cos(angle) * radius
    positions.push(x, -2, z, x, height * wave * gap, z)
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setIndex(index)
  return geometry
}

// [x, z, height]
const PINES = [
  [5.6, -13, 9.5],
  [8.5, -20, 11],
  [10, -5, 9],
  [11, -11, 12],
  [13, -28, 13],
  [6.5, -32, 10],
  [-7.5, -15, 10],
  [-10, -8, 12],
  [-12, -22, 13],
  [-7, -29, 9],
  [-14, -14, 11],
  [13, 5, 10],
  [-13, 6, 11],
  [14, -2, 13],
  [-15, 0, 12],
  [16, -18, 12],
  [-18, -30, 14],
  [19, -38, 14],
  [-9, -44, 12],
  [9, -50, 12],
]
const LAYERS = 4

function Pines() {
  const crownRef = useRef(null)
  const trunkRef = useRef(null)

  useEffect(() => {
    const matrix = new Matrix4()
    const turn = new Quaternion()
    const up = new Vector3(0, 1, 0)
    PINES.forEach(([x, z, height], i) => {
      turn.setFromAxisAngle(up, i * 1.7)
      matrix.compose(new Vector3(x, height * 0.1, z), turn, new Vector3(1, height * 0.2, 1))
      trunkRef.current.setMatrixAt(i, matrix)
      for (let layer = 0; layer < LAYERS; layer++) {
        const width = height * 0.2 * (1 - layer * 0.21)
        const y = height * (0.3 + layer * 0.185)
        matrix.compose(new Vector3(x, y, z), turn, new Vector3(width, height * 0.32, width))
        crownRef.current.setMatrixAt(i * LAYERS + layer, matrix)
      }
    })
    crownRef.current.instanceMatrix.needsUpdate = true
    trunkRef.current.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <>
      <instancedMesh
        ref={crownRef}
        args={[undefined, undefined, PINES.length * LAYERS]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <coneGeometry args={[1, 1, 9]} />
        <meshStandardMaterial color="#24402f" roughness={0.95} flatShading />
      </instancedMesh>
      <instancedMesh
        ref={trunkRef}
        args={[undefined, undefined, PINES.length]}
        castShadow
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.14, 0.2, 1, 7]} />
        <meshStandardMaterial color="#4a3426" roughness={1} />
      </instancedMesh>
    </>
  )
}

function outline(points) {
  const shape = new Shape()
  points.forEach(([z, y], i) => (i ? shape.lineTo(z, y) : shape.moveTo(z, y)))
  shape.closePath()
  return shape
}

const BEVEL = 0.06

// the outline is drawn from the side, with the front on the right, then turned to face along z
function extrude(points, width) {
  return new ExtrudeGeometry(outline(points), {
    depth: width - BEVEL * 2,
    bevelSize: BEVEL,
    bevelThickness: BEVEL,
    bevelSegments: 3,
  })
    .translate(0, 0, -width / 2 + BEVEL)
    .rotateY(-Math.PI / 2)
}

function createCar() {
  return {
    body: extrude(
      [
        [-2.1, 0.35],
        [2.06, 0.35],
        [2.1, 0.8],
        [1.1, 1],
        [-1.95, 1.05],
        [-2.15, 0.85],
      ],
      1.8,
    ),
    cabin: extrude(
      [
        [1, 0.98],
        [0.3, 1.48],
        [-1.1, 1.5],
        [-1.8, 1.02],
      ],
      1.5,
    ),
    wheel: new CylinderGeometry(0.34, 0.34, 0.24, 24).rotateZ(Math.PI / 2),
  }
}

function Car() {
  const parts = useMemo(() => createCar(), [])
  useEffect(() => () => Object.values(parts).forEach((part) => part.dispose()), [parts])
  return (
    <group position={CAR.position} rotation-y={CAR.turn}>
      <mesh geometry={parts.body} castShadow>
        <meshStandardMaterial color="#8e2b22" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh geometry={parts.cabin} castShadow>
        <meshStandardMaterial color="#10141b" roughness={0.15} metalness={0.6} />
      </mesh>
      {[-0.82, 0.82].map((x) =>
        [-1.35, 1.35].map((z) => (
          <mesh key={`${x}${z}`} geometry={parts.wheel} position={[x, 0.34, z]} castShadow>
            <meshStandardMaterial color="#15161a" roughness={0.9} />
          </mesh>
        )),
      )}
      <mesh position={[0, 0.62, 2.16]}>
        <boxGeometry args={[0.8, 0.2, 0.06]} />
        <meshStandardMaterial color="#14161a" roughness={0.5} />
      </mesh>
      {[-0.66, 0.66].map((x) => (
        <mesh key={x} position={[x, 0.72, 2.16]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.12, 0.12, 0.1, 24]} />
          <meshStandardMaterial color="black" emissive="#dfe8ff" emissiveIntensity={14} />
        </mesh>
      ))}
      <spotLight
        position={[0, 0.75, 2.4]}
        color="#dce6ff"
        intensity={60}
        distance={26}
        angle={0.6}
        penumbra={0.7}
      />
    </group>
  )
}

function Roadside() {
  return (
    <>
      {[7, -11, -29, -47, -65].map((z) => (
        <group key={z} position={[-5.2, 0, z]}>
          <mesh position-y={3.6} castShadow>
            <cylinderGeometry args={[0.09, 0.13, 7.2, 8]} />
            <meshStandardMaterial color="#4d3a2c" roughness={1} />
          </mesh>
          <mesh position-y={6.7} castShadow>
            <boxGeometry args={[1.7, 0.12, 0.12]} />
            <meshStandardMaterial color="#4d3a2c" roughness={1} />
          </mesh>
        </group>
      ))}
      {[-0.75, 0.75].map((x) => (
        <mesh key={x} position={[-5.2 + x, 6.82, -29]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.018, 0.018, 90, 5]} />
          <meshStandardMaterial color="#15161a" />
        </mesh>
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <group key={i} position={[4.1, 0, 6 - i * 5]}>
          <mesh position-y={0.42} castShadow>
            <boxGeometry args={[0.12, 0.84, 0.12]} />
            <meshStandardMaterial color="#e6e2da" roughness={0.7} />
          </mesh>
          <mesh position-y={0.68}>
            <boxGeometry args={[0.13, 0.12, 0.13]} />
            <meshStandardMaterial color="#b3261c" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </>
  )
}

function Road() {
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[180, 64]} />
        <meshStandardMaterial color="#4c5a3a" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, -60]} receiveShadow>
        <planeGeometry args={[7.4, 190]} />
        <meshStandardMaterial color="#3a3a40" roughness={0.75} />
      </mesh>
      {[-3.5, 3.5].map((x) => (
        <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.035, -60]} receiveShadow>
          <planeGeometry args={[0.12, 190]} />
          <meshStandardMaterial color="#d8d3c6" roughness={0.8} />
        </mesh>
      ))}
      {Array.from({ length: 26 }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[0, 0.035, 18 - i * 6]} receiveShadow>
          <planeGeometry args={[0.14, 2.8]} />
          <meshStandardMaterial color="#d8d3c6" roughness={0.8} />
        </mesh>
      ))}
    </>
  )
}

function MountainRoad({ moving }) {
  const sunRef = useRef(null)
  const skyRef = useRef(null)
  const lightRef = useRef(null)
  const skyUniforms = useMemo(() => ({ sun: { value: new Vector3(0, 0, -1) } }), [])
  const ridges = useMemo(
    () => [
      { geometry: ridgeGeometry(165, 48, 1.3), color: '#8a6670' },
      { geometry: ridgeGeometry(125, 33, 4.1), color: '#5d4a5c' },
      { geometry: ridgeGeometry(90, 17, 2.2), color: '#33313f' },
    ],
    [],
  )
  useEffect(() => () => ridges.forEach(({ geometry }) => geometry.dispose()), [ridges])

  useFrame(() => {
    const sun = sunPosition(moving)
    sunRef.current.position.copy(sun)
    skyRef.current.uniforms.sun.value.copy(sun)
    lightRef.current.position.copy(sun).multiplyScalar(0.35)
  })

  return (
    <>
      <fog attach="fog" args={[HAZE, 25, 170]} />
      <mesh renderOrder={-1}>
        <sphereGeometry args={[400, 48, 24]} />
        <shaderMaterial
          ref={skyRef}
          uniforms={skyUniforms}
          vertexShader={skyVertex}
          fragmentShader={skyFragment}
          side={BackSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={sunRef}>
        <sphereGeometry args={[SUN_RADIUS, 32, 16]} />
        <meshBasicMaterial color={[26, 17, 8]} fog={false} />
      </mesh>
      {ridges.map(({ geometry, color }) => (
        <mesh key={color} geometry={geometry}>
          <meshBasicMaterial color={color} fog={false} side={2} />
        </mesh>
      ))}

      <hemisphereLight args={['#8d8fb5', '#3a2c28', 2]} />
      <directionalLight
        ref={lightRef}
        color="#ffb27a"
        intensity={3}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-near={10}
        shadow-camera-far={120}
        shadow-bias={-0.0008}
        shadow-normalBias={0.05}
      />

      <Road />
      <Pines />
      <Roadside />
      <Car />
    </>
  )
}

export default MountainRoad
