import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { BackSide, MeshStandardMaterial, Object3D, Quaternion, Vector3 } from 'three'
import { random } from '../audio/synth.js'
import { awningTexture, pavingTexture, priceTexture } from './textures.js'

const UP = new Vector3(0, 1, 0)
const HUB = [0.6, 4.5, -3.5]
const RADIUS = 3.7
const CABINS = 12
const SPIN_SPEED = 0.16
const BULBS = ['#ffb347', '#ff6b6b', '#ffe08a', '#7cc7ff']

const onCircle = (angle, radius, z = 0) => [Math.cos(angle) * radius, Math.sin(angle) * radius, z]

// many thin bars in one draw call. bars = [from, to, radius?]
function Bars({ bars, radius = 0.02, color, metalness = 0.4 }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dummy = new Object3D()
    const from = new Vector3()
    const direction = new Vector3()
    const turn = new Quaternion()
    bars.forEach(([start, end, thickness = radius], i) => {
      from.set(...start)
      direction.set(...end).sub(from)
      dummy.position.copy(from).addScaledVector(direction, 0.5)
      dummy.scale.set(thickness, direction.length(), thickness)
      dummy.quaternion.copy(turn.setFromUnitVectors(UP, direction.normalize()))
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [bars, radius])
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, bars.length]}
      frustumCulled={false}
      castShadow
    >
      <cylinderGeometry args={[1, 1, 1, 8]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={0.5} />
    </instancedMesh>
  )
}

function Bulbs({ points, size = 0.045 }) {
  const groups = BULBS.map((color, c) => ({
    color,
    points: points.filter((_, i) => i % BULBS.length === c),
  }))
  return groups.map((group) => <BulbGroup key={group.color} {...group} size={size} />)
}

function BulbGroup({ color, points, size }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dummy = new Object3D()
    points.forEach((point, i) => {
      dummy.position.set(...point)
      dummy.scale.setScalar(size)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, points.length]} frustumCulled={false}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial color="#000" emissive={color} emissiveIntensity={4} />
    </instancedMesh>
  )
}

const WHEEL = (() => {
  const bars = []
  const bulbs = []
  const segments = CABINS * 4
  for (const z of [-0.45, 0.45]) {
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2
      const next = ((i + 1) / segments) * Math.PI * 2
      bars.push([onCircle(angle, RADIUS, z), onCircle(next, RADIUS, z), 0.035])
      bars.push([onCircle(angle, RADIUS - 0.45, z), onCircle(next, RADIUS - 0.45, z), 0.018])
      // zigzag between the two rims
      bars.push([
        onCircle(angle, i % 2 ? RADIUS : RADIUS - 0.45, z),
        onCircle(next, i % 2 ? RADIUS - 0.45 : RADIUS, z),
        0.012,
      ])
      if (z > 0) bulbs.push(onCircle(angle, RADIUS + 0.04, z + 0.05))
    }
    for (let i = 0; i < CABINS * 2; i++) {
      const angle = (i / (CABINS * 2)) * Math.PI * 2
      bars.push([[0, 0, z * 0.6], onCircle(angle, RADIUS, z), i % 2 ? 0.008 : 0.02])
    }
  }
  for (let i = 0; i < CABINS; i++) {
    const angle = (i / CABINS) * Math.PI * 2
    bars.push([onCircle(angle, RADIUS, -0.45), onCircle(angle, RADIUS, 0.45), 0.025])
  }
  return { bars, bulbs }
})()

const LEGS = [-0.75, 0.75].flatMap((z) =>
  [-1.7, 1.7].map((x) => [[x, -HUB[1], z * 1.3], [0, 0, z], 0.075]),
)

function Cabin({ color }) {
  return (
    <>
      <mesh position-y={-0.62} castShadow>
        <cylinderGeometry args={[0.3, 0.24, 0.34, 16]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh position-y={-0.13} castShadow>
        <coneGeometry args={[0.38, 0.22, 16]} />
        <meshStandardMaterial color="#f1e7d2" roughness={0.6} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[
            Math.cos((i * Math.PI) / 2 + 0.78) * 0.27,
            -0.36,
            Math.sin((i * Math.PI) / 2 + 0.78) * 0.27,
          ]}
        >
          <cylinderGeometry args={[0.012, 0.012, 0.36, 6]} />
          <meshStandardMaterial color="#e8e4da" />
        </mesh>
      ))}
    </>
  )
}

// the angle is shared with the compare canvas, only the driver moves it
function FerrisWheel({ motionRef, driver, spinning }) {
  const wheel = useRef(null)
  const cabins = useRef([])

  useFrame((_, delta) => {
    if (driver && spinning) motionRef.current += Math.min(delta, 0.05) * SPIN_SPEED
    wheel.current.rotation.z = motionRef.current
    cabins.current.forEach((cabin, i) => {
      const angle = (i / CABINS) * Math.PI * 2 + motionRef.current
      cabin.position.set(...onCircle(angle, RADIUS))
    })
  })

  return (
    <group position={HUB} rotation-y={-0.25}>
      <Bars bars={LEGS} color="#e8ecf2" />
      <mesh rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 1.7, 20]} />
        <meshStandardMaterial color="#c23b34" roughness={0.5} />
      </mesh>
      <group ref={wheel}>
        <Bars bars={WHEEL.bars} color="#eef1f5" />
        <Bulbs points={WHEEL.bulbs} />
      </group>
      {Array.from({ length: CABINS }, (_, i) => (
        <group key={i} ref={(cabin) => void (cabin && (cabins.current[i] = cabin))}>
          <Cabin color={['#d9483b', '#2f7fb8', '#e2a42c', '#3f9a6a'][i % 4]} />
        </group>
      ))}
    </group>
  )
}

// a lattice of thin beams far away: the hardest thing for a low resolution
const COASTER = (() => {
  const bars = []
  const height = (x) => 2.6 + Math.sin(x * 0.42) * 1.7 + Math.sin(x * 0.17 + 1) * 1.2
  for (let x = -24; x < 24; x += 0.8) {
    const next = x + 0.8
    for (const z of [-11.6, -12.4]) {
      bars.push([[x, height(x), z], [next, height(next), z], 0.045])
      bars.push([[x, 0, z], [x, height(x), z], 0.022])
      for (let y = 0; y + 0.9 < height(x); y += 0.9) {
        bars.push([[x, y, z], [next, Math.min(y + 0.9, height(next)), z], 0.011])
      }
    }
    bars.push([[x, height(x), -11.6], [x, height(x), -12.4], 0.02])
  }
  return bars
})()

const FENCE = (() => {
  const bars = []
  for (let x = -9; x <= 9; x += 0.14) {
    if (Math.abs(x + 2.9) > 0.8) bars.push([[x, 0, 0.6], [x, 0.85, 0.6], 0.011])
  }
  for (const y of [0.12, 0.78]) {
    bars.push([[-9, y, 0.6], [-3.7, y, 0.6], 0.018])
    bars.push([[-2.1, y, 0.6], [9, y, 0.6], 0.018])
  }
  return bars
})()

const STRINGS = (() => {
  const wires = []
  const bulbs = []
  const poles = [
    [5.6, 3.4, 1.4],
    [1.4, 3.3, 2.2],
    [-2.4, 3.5, 1.2],
    [-6.4, 3.3, 1.8],
  ]
  for (let i = 0; i + 1 < poles.length; i++) {
    const [a, b] = [poles[i], poles[i + 1]]
    const point = (t) => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.55,
      a[2] + (b[2] - a[2]) * t,
    ]
    for (let step = 0; step < 16; step++) {
      wires.push([point(step / 16), point((step + 1) / 16), 0.006])
      if (step % 2) {
        const [x, y, z] = point(step / 16)
        bulbs.push([x, y - 0.05, z])
      }
    }
  }
  return { wires, bulbs, poles: poles.map(([x, y, z]) => [[x, 0, z], [x, y, z], 0.035]) }
})()

function Booth({ textures, mipBias }) {
  return (
    <group position={[-3.6, 0, 1.7]} rotation-y={0.42}>
      <mesh position-y={0.95} castShadow receiveShadow>
        <boxGeometry args={[1.7, 1.9, 1.2]} />
        <meshStandardMaterial color="#2f6f86" roughness={0.7} />
      </mesh>
      <BiasedPlane
        map={textures.prices}
        mipBias={mipBias}
        size={[1.16, 1.16]}
        position={[0.12, 1.02, 0.605]}
      />
      <mesh position={[0, 2.02, 0.35]} rotation-x={0.32} castShadow>
        <boxGeometry args={[2, 0.05, 1.5]} />
        <meshStandardMaterial map={textures.awning} roughness={0.8} />
      </mesh>
      <pointLight position={[0, 1.75, 1.3]} color="#ffd9a0" intensity={2.4} distance={4} />
    </group>
  )
}

// textures would pick blurrier versions for a smaller picture. Real upscalers correct that too
function useBiasedMaterial(map, mipBias) {
  const material = useMemo(() => {
    const result = new MeshStandardMaterial({ map, roughness: 0.85 })
    result.onBeforeCompile = (shader) => {
      shader.uniforms.mipBias = { value: mipBias }
      shader.fragmentShader = `uniform float mipBias;\n${shader.fragmentShader.replace(
        '#include <map_fragment>',
        'diffuseColor *= texture2D(map, vMapUv, mipBias);',
      )}`
    }
    return result
  }, [map, mipBias])
  useEffect(() => () => material.dispose(), [material])
  return material
}

function BiasedPlane({ map, mipBias, size, ...props }) {
  const material = useBiasedMaterial(map, mipBias)
  return (
    <mesh {...props} material={material} receiveShadow>
      <planeGeometry args={size} />
    </mesh>
  )
}

const skyVertex = `
varying vec3 vDirection;
void main() {
  vDirection = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`
const skyFragment = `
varying vec3 vDirection;
void main() {
  float up = normalize(vDirection).y;
  vec3 color = mix(vec3(0.95, 0.52, 0.3), vec3(0.42, 0.3, 0.46), smoothstep(0.0, 0.25, up));
  gl_FragColor = vec4(mix(color, vec3(0.07, 0.1, 0.26), smoothstep(0.15, 0.75, up)), 1.0);
}`

function Trees() {
  const trees = useMemo(() => {
    const next = random(9)
    return Array.from({ length: 22 }, (_, i) => ({
      position: [-22 + i * 2.1, 0, -15 - Math.abs(next()) * 4],
      size: 1 + Math.abs(next()) * 0.7,
    }))
  }, [])
  return trees.map(({ position, size }) => (
    <mesh
      key={position[0]}
      position={[position[0], size, position[2]]}
      scale={[size, size * 1.2, size]}
    >
      <icosahedronGeometry args={[1, 2]} />
      <meshStandardMaterial color="#27402f" roughness={1} />
    </mesh>
  ))
}

function LunaPark({ motionRef, driver = false, spinning = true, mipBias = 0 }) {
  const textures = useMemo(
    () => ({ paving: pavingTexture(), prices: priceTexture(), awning: awningTexture() }),
    [],
  )
  useEffect(() => () => Object.values(textures).forEach((texture) => texture.dispose()), [textures])

  return (
    <>
      <mesh>
        <sphereGeometry args={[90, 32, 20]} />
        <shaderMaterial vertexShader={skyVertex} fragmentShader={skyFragment} side={BackSide} />
      </mesh>
      <hemisphereLight args={['#a9a4d8', '#5a4038', 1.5]} />
      <directionalLight
        position={[9, 7, 6]}
        intensity={2.2}
        color="#ffb98a"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
      >
        <orthographicCamera attach="shadow-camera" args={[-11, 11, 10, -8, 1, 34]} />
      </directionalLight>
      {STRINGS.bulbs
        .filter((_, i) => i % 3 === 1)
        .map((position, i) => (
          <pointLight
            key={position[0]}
            position={position}
            color={BULBS[i % BULBS.length]}
            intensity={1.6}
            distance={5}
          />
        ))}

      <BiasedPlane
        map={textures.paving}
        mipBias={mipBias}
        size={[40, 40]}
        rotation-x={-Math.PI / 2}
      />
      <Trees />
      <Bars bars={COASTER} color="#d8dde6" />
      <FerrisWheel motionRef={motionRef} driver={driver} spinning={spinning} />
      <Bars bars={FENCE} color="#3c4250" />
      <Bars bars={STRINGS.poles} color="#3c4250" />
      <Bars bars={STRINGS.wires} color="#1d2028" metalness={0} />
      <Bulbs points={STRINGS.bulbs} size={0.05} />
      <Booth textures={textures} mipBias={mipBias} />
    </>
  )
}

export default LunaPark
