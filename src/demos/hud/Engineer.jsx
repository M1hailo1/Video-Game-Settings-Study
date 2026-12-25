const SUIT = '#6b5a45'
const PLATE = '#8d7d63'
const UNDER = '#2a2c2e'
export const SEGMENTS = 10

function Limb({ from = [0, 0, 0], length, radius, color }) {
  return (
    <mesh position={[from[0], from[1] - length / 2, from[2]]} castShadow>
      <capsuleGeometry args={[radius, length, 5, 12]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  )
}

function Plate({ size, color = PLATE, ...props }) {
  return (
    <mesh castShadow {...props}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.45} metalness={0.5} />
    </mesh>
  )
}

// seen from behind, faces -z. keep(name, object) hands the moving pieces to the scene
function Engineer({ keep }) {
  return (
    <group ref={(object) => keep('group', object)}>
      <group ref={(object) => keep('body', object)}>
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={(object) => keep(side < 0 ? 'leftLeg' : 'rightLeg', object)}
            position={[side * 0.14, 0.9, 0]}
          >
            <Limb length={0.72} radius={0.105} color={SUIT} />
            <Plate size={[0.2, 0.26, 0.22]} position={[0, -0.6, 0]} />
            <Plate size={[0.2, 0.13, 0.34]} color={UNDER} position={[0, -0.83, -0.05]} />
          </group>
        ))}
        <mesh position={[0, 1.18, 0]} castShadow>
          <capsuleGeometry args={[0.23, 0.34, 6, 16]} />
          <meshStandardMaterial color={SUIT} roughness={0.7} />
        </mesh>
        <Plate size={[0.5, 0.1, 0.4]} color={UNDER} position={[0, 0.93, 0]} />
        {[0, 1, 2, 3].map((i) => (
          <Plate
            key={i}
            size={[0.44 + i * 0.035, 0.075, 0.1]}
            position={[0, 1.06 + i * 0.115, 0.2]}
          />
        ))}
        <Plate size={[0.12, 0.66, 0.05]} color="#16191b" position={[0, 1.23, 0.265]} />
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <mesh
            key={i}
            ref={(object) => keep(`spine${i}`, object)}
            position={[0, 0.945 + i * 0.063, 0.295]}
          >
            <boxGeometry args={[0.072, 0.044, 0.025]} />
            <meshBasicMaterial toneMapped={false} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.31, 1.45, 0]} scale={[1, 0.8, 1]} castShadow>
            <sphereGeometry args={[0.14, 18, 12]} />
            <meshStandardMaterial color={PLATE} roughness={0.45} metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 1.69, 0]} castShadow>
          <sphereGeometry args={[0.165, 24, 18]} />
          <meshStandardMaterial color={PLATE} roughness={0.4} metalness={0.55} />
        </mesh>
        {[-0.07, 0, 0.07].map((y) => (
          <mesh key={y} position={[0, 1.69 + y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[Math.sqrt(0.0285 - y * y), 0.013, 8, 30]} />
            <meshStandardMaterial color={UNDER} />
          </mesh>
        ))}
        {[-0.03, 0.01, 0.05].map((y) => (
          <mesh key={y} position={[0, 1.69 + y, -0.158]}>
            <boxGeometry args={[0.17, 0.014, 0.03]} />
            <meshBasicMaterial color="#9ff4ff" toneMapped={false} />
          </mesh>
        ))}
        <group ref={(object) => keep('leftArm', object)} position={[-0.32, 1.42, 0]}>
          <Limb length={0.32} radius={0.075} color={SUIT} />
          <group position={[0, -0.38, 0]} rotation={[0.5, 0, 0.3]}>
            <Limb length={0.3} radius={0.066} color={PLATE} />
          </group>
        </group>
      </group>
      <group ref={(object) => keep('weapon', object)} position={[0.4, 1.32, -0.35]}>
        <mesh position={[-0.02, -0.02, 0.24]} rotation={[Math.PI / 2 - 0.25, 0, 0]} castShadow>
          <capsuleGeometry args={[0.068, 0.46, 5, 12]} />
          <meshStandardMaterial color={SUIT} roughness={0.7} />
        </mesh>
        <Plate size={[0.13, 0.16, 0.34]} color="#4d5358" position={[0, 0.04, -0.14]} />
        <Plate size={[0.34, 0.07, 0.12]} color="#a06a2c" position={[0, 0.06, -0.33]} />
        <mesh ref={(object) => keep('hologram', object)} position={[0.03, 0.3, -0.1]}>
          <planeGeometry args={[0.27, 0.27]} />
          <meshBasicMaterial transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <mesh
        ref={(object) => keep('mapHologram', object)}
        position={[-0.78, 1.3, -0.35]}
        rotation={[-0.35, 0.35, 0]}
      >
        <planeGeometry args={[0.52, 0.52]} />
        <meshBasicMaterial transparent opacity={0.85} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

export default Engineer
