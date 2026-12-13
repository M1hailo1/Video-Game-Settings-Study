import Bloom from './Bloom.jsx'

const ASPHALT = '#26272b'
const PAVEMENT = '#4a4844'
const WALL = '#2c2a30'
const LAMPS = [-14, -4, 6]
// [x, z, width, height, depth]
const BUILDINGS = [
  [-9, 2, 6, 9, 7],
  [-9, -7, 6, 13, 9],
  [-9, -17, 6, 8, 8],
  [9, 0, 6, 11, 8],
  [9, -10, 6, 7, 9],
  [9, -20, 6, 15, 8],
]

// emissive values above 1 are brighter than the screen can show, which is what bloom picks up
function Glow({ color, intensity, children, ...props }) {
  return (
    <mesh {...props}>
      {children}
      <meshStandardMaterial color="black" emissive={color} emissiveIntensity={intensity} />
    </mesh>
  )
}

function Building({ x, z, width, height, depth }) {
  const face = x < 0 ? width / 2 + 0.01 : -width / 2 - 0.01
  const floors = Math.floor((height - 1) / 2.2)
  const columns = Math.floor(depth / 2)
  const windows = []
  for (let floor = 0; floor < floors; floor++) {
    for (let col = 0; col < columns; col++) {
      // a fixed pattern of lit windows so both compare canvases match
      if ((floor * 7 + col * 3 + Math.abs(x + z)) % 5 >= 2) continue
      windows.push([1.6 + floor * 2.2, -depth / 2 + 1 + col * 2])
    }
  }

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={WALL} roughness={0.9} />
      </mesh>
      {windows.map(([y, wz]) => (
        <Glow
          key={`${y},${wz}`}
          color="#ffc56b"
          intensity={1.3}
          position={[face, y, wz]}
          rotation-y={x < 0 ? Math.PI / 2 : -Math.PI / 2}
        >
          <planeGeometry args={[0.9, 1.2]} />
        </Glow>
      ))}
    </group>
  )
}

function StreetLamp({ z }) {
  return (
    <group position={[-4.6, 0, z]}>
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 5, 8]} />
        <meshStandardMaterial color="#3a3d42" roughness={0.6} metalness={0.6} />
      </mesh>
      <mesh position={[0.6, 5, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.05, 0.05, 1.2, 8]} />
        <meshStandardMaterial color="#3a3d42" roughness={0.6} metalness={0.6} />
      </mesh>
      <Glow color="#ffe2b0" intensity={8} position={[1.15, 4.9, 0]}>
        <sphereGeometry args={[0.16, 16, 8]} />
      </Glow>
      <pointLight position={[1.15, 4.6, 0]} color="#ffd6a0" intensity={30} distance={18} />
    </group>
  )
}

function NeonSign() {
  return (
    <group position={[5.95, 4, -4]} rotation-y={-Math.PI / 2}>
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[3.2, 1.8, 0.08]} />
        <meshStandardMaterial color="#141218" roughness={0.8} />
      </mesh>
      <Glow color="#4ff0ff" intensity={4} position={[-0.8, 0, 0]}>
        <torusGeometry args={[0.55, 0.05, 8, 40]} />
      </Glow>
      <Glow color="#ff4fcf" intensity={4} position={[0.7, 0.25, 0]}>
        <boxGeometry args={[1.2, 0.08, 0.08]} />
      </Glow>
      <Glow color="#ff4fcf" intensity={4} position={[0.7, -0.25, 0]}>
        <boxGeometry args={[1.2, 0.08, 0.08]} />
      </Glow>
      <pointLight position={[0, 0, 1]} color="#c070ff" intensity={6} distance={8} />
    </group>
  )
}

function Car() {
  return (
    <group position={[1.6, 0, -9]}>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[1.8, 0.7, 4.2]} />
        <meshStandardMaterial color="#5a1d22" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.2, 0.3]}>
        <boxGeometry args={[1.6, 0.55, 2.2]} />
        <meshStandardMaterial color="#1a1c22" roughness={0.2} metalness={0.6} />
      </mesh>
      {[-0.6, 0.6].map((x) => (
        <group key={x}>
          <Glow color="#ffffff" intensity={10} position={[x, 0.65, 2.11]}>
            <boxGeometry args={[0.35, 0.15, 0.02]} />
          </Glow>
          <Glow color="#ff2a1a" intensity={3} position={[x, 0.7, -2.11]}>
            <boxGeometry args={[0.35, 0.12, 0.02]} />
          </Glow>
        </group>
      ))}
      <spotLight
        position={[0, 0.7, 2.2]}
        color="#f4f6ff"
        intensity={40}
        distance={20}
        angle={0.5}
        penumbra={0.6}
      />
    </group>
  )
}

function TrafficLight() {
  return (
    <group position={[4.6, 0, 3]}>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 3.2, 8]} />
        <meshStandardMaterial color="#3a3d42" metalness={0.6} roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.6, 0]}>
        <boxGeometry args={[0.35, 1, 0.3]} />
        <meshStandardMaterial color="#17181b" roughness={0.7} />
      </mesh>
      <Glow color="#ff3020" intensity={5} position={[0, 3.9, 0.16]}>
        <circleGeometry args={[0.1, 16]} />
      </Glow>
      {[3.6, 3.3].map((y) => (
        <mesh key={y} position={[0, y, 0.16]}>
          <circleGeometry args={[0.1, 16]} />
          <meshStandardMaterial color="#202224" />
        </mesh>
      ))}
    </group>
  )
}

function BloomScene({ bloom, sizeRef, memoryRef }) {
  return (
    <>
      <color attach="background" args={['#070a14']} />
      <hemisphereLight args={['#2a3550', '#0c0c10', 0.4]} />
      <Glow color="#dfe6ff" intensity={2.5} position={[-20, 30, -60]}>
        <sphereGeometry args={[2, 24, 12]} />
      </Glow>

      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -8]}>
        <planeGeometry args={[12, 60]} />
        <meshStandardMaterial color={ASPHALT} roughness={0.5} metalness={0.2} />
      </mesh>
      {[-5, 5].map((x) => (
        <mesh key={x} position={[x, 0.08, -8]}>
          <boxGeometry args={[2, 0.16, 60]} />
          <meshStandardMaterial color={PAVEMENT} roughness={0.9} />
        </mesh>
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[0, 0.01, 18 - i * 6]}>
          <planeGeometry args={[0.15, 2.5]} />
          <meshStandardMaterial color="#c9c4b4" roughness={0.8} />
        </mesh>
      ))}

      {BUILDINGS.map(([x, z, width, height, depth]) => (
        <Building key={`${x},${z}`} x={x} z={z} width={width} height={height} depth={depth} />
      ))}
      {LAMPS.map((z) => (
        <StreetLamp key={z} z={z} />
      ))}
      <NeonSign />
      <Car />
      <TrafficLight />

      <Bloom {...bloom} sizeRef={sizeRef} memoryRef={memoryRef} />
    </>
  )
}

export default BloomScene
