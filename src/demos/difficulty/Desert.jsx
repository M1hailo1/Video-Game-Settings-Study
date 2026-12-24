import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BackSide, Color, PlaneGeometry } from 'three'
import { ARENA, createRandom } from './fight.js'

const HORIZON = '#f0a565'

const sky = {
  uniforms: {
    top: { value: new Color('#4b2f56') },
    middle: { value: new Color('#c9603f') },
    low: { value: new Color(HORIZON) },
  },
  vertexShader: /* glsl */ `
    varying vec3 vDirection;
    void main() {
      vDirection = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 top;
    uniform vec3 middle;
    uniform vec3 low;
    varying vec3 vDirection;
    void main() {
      float height = max(normalize(vDirection).y, 0.0);
      vec3 color = mix(low, middle, smoothstep(0.0, 0.16, height));
      gl_FragColor = vec4(mix(color, top, smoothstep(0.1, 0.5, height)), 1.0);
      #include <colorspace_fragment>
    }
  `,
}

// flat where the fight is, dunes everywhere else
function createSand() {
  const geometry = new PlaneGeometry(150, 150, 150, 150).rotateX(-Math.PI / 2)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const z = position.getZ(i)
    const out = Math.min(1, Math.max(0, (Math.hypot(x, z) - ARENA - 2) / 16))
    const long = Math.abs(Math.sin(z * 0.11 + Math.sin(x * 0.05) * 1.6 + 0.6))
    const small = Math.sin(x * 0.7 + z * 0.35) * 0.04
    position.setY(i, out * (1 - long) * 4.2 + small * out - 0.01)
  }
  geometry.computeVertexNormals()
  return geometry
}

function createRocks() {
  const random = createRandom(8)
  const rocks = []
  for (let i = 0; i < 34; i++) {
    const angle = (i / 34) * Math.PI * 2
    // the side towards the camera stays open
    const front = Math.cos(angle)
    if (front > 0.55) continue
    const size = 0.7 + random() * 1.1 + (front < -0.3 ? 0.7 : 0)
    const away = ARENA + 1.6 + random() * 1.5
    rocks.push({
      position: [Math.sin(angle) * away, size * 0.3, Math.cos(angle) * away],
      rotation: [random() * 3, random() * 3, random() * 3],
      scale: [size, size * (0.8 + random() * 0.8), size],
      color: random() > 0.5 ? '#7a4a33' : '#8d5a3d',
    })
  }
  return rocks
}

function Worm() {
  const group = useRef(null)
  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    group.current.position.y = -5.4 + Math.sin(time * 0.25) * 2.4
    group.current.rotation.z = Math.sin(time * 0.25 + 1.2) * 0.14
  })
  return (
    <group ref={group} position={[17, -5, -46]} rotation={[0, 0.35, 0]}>
      <mesh>
        <torusGeometry args={[7, 1.7, 18, 60, Math.PI]} />
        <meshStandardMaterial color="#8a5138" roughness={0.95} />
      </mesh>
      {Array.from({ length: 15 }, (_, i) => {
        const angle = ((i + 0.5) / 15) * Math.PI
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 7, Math.sin(angle) * 7, 0]}
            rotation={[Math.PI / 2, angle, 0]}
          >
            <torusGeometry args={[1.68, 0.12, 8, 28]} />
            <meshStandardMaterial color="#5d3324" />
          </mesh>
        )
      })}
    </group>
  )
}

function Desert() {
  const sand = useMemo(() => createSand(), [])
  const rocks = useMemo(() => createRocks(), [])
  useEffect(() => () => sand.dispose(), [sand])

  return (
    <>
      <fog attach="fog" args={[HORIZON, 22, 85]} />
      <hemisphereLight args={['#ffc79a', '#7a4630', 1.5]} />
      <directionalLight
        position={[-8, 7, 5]}
        color="#ffd2a0"
        intensity={2.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-normalBias={0.03}
      />
      <mesh>
        <sphereGeometry args={[110, 32, 20]} />
        <shaderMaterial args={[sky]} side={BackSide} depthWrite={false} fog={false} />
      </mesh>
      {[
        [-25, 11.5, -86, 3.4],
        [-17, 14.5, -90, 1.4],
      ].map(([x, y, z, radius]) => (
        <mesh key={x} position={[x, y, z]}>
          <circleGeometry args={[radius, 48]} />
          <meshBasicMaterial color="#ffe9c4" fog={false} toneMapped={false} />
        </mesh>
      ))}
      <mesh geometry={sand} receiveShadow>
        <meshStandardMaterial color="#d79a5c" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
        <ringGeometry args={[ARENA + 0.35, ARENA + 0.5, 96]} />
        <meshStandardMaterial color="#9c6238" />
      </mesh>
      {rocks.map(({ color, ...place }, i) => (
        <mesh key={i} {...place} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={color} flatShading roughness={1} />
        </mesh>
      ))}
      <Worm />
    </>
  )
}

export default Desert
