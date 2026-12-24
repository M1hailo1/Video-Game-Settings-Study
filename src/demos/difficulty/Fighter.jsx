import { Billboard } from '@react-three/drei'

const BAR = { width: 0.95, height: 0.11 }

// faces +z. keep(name, object) hands the moving pieces to the scene
function Fighter({ cloth, dark, sash, bar = false, rule = false, keep }) {
  return (
    <group ref={(object) => keep('group', object)}>
      <group ref={(object) => keep('body', object)}>
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={(object) => keep(side < 0 ? 'leftLeg' : 'rightLeg', object)}
            position={[side * 0.13, 0.7, 0]}
          >
            <mesh position={[0, -0.33, 0]} castShadow>
              <capsuleGeometry args={[0.085, 0.5, 4, 10]} />
              <meshStandardMaterial color={dark} />
            </mesh>
            <mesh position={[0, -0.64, 0.05]} castShadow>
              <boxGeometry args={[0.16, 0.12, 0.28]} />
              <meshStandardMaterial color="#231d1a" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 1.05, 0]} castShadow>
          <capsuleGeometry args={[0.22, 0.42, 6, 14]} />
          <meshStandardMaterial ref={(object) => keep('cloth', object)} color={cloth} />
        </mesh>
        <mesh position={[0, 0.88, 0]} castShadow>
          <cylinderGeometry args={[0.235, 0.25, 0.13, 16]} />
          <meshStandardMaterial color={sash} />
        </mesh>
        {/* the cloak hangs from the shoulders and is open at the front */}
        <mesh position={[0, 0.93, -0.05]} castShadow>
          <cylinderGeometry args={[0.24, 0.46, 1, 18, 1, true, Math.PI * 0.42, Math.PI * 1.16]} />
          <meshStandardMaterial color={cloth} side={2} />
        </mesh>
        <mesh position={[0, 1.6, 0]} castShadow>
          <sphereGeometry args={[0.16, 18, 14]} />
          <meshStandardMaterial color="#b98a66" />
        </mesh>
        <mesh position={[0, 1.61, -0.025]} rotation={[-0.35, 0, 0]} castShadow>
          <sphereGeometry args={[0.205, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color={cloth} side={2} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.06, 1.61, 0.148]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshBasicMaterial color="#4aa8ff" />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={(object) => keep(side < 0 ? 'rightArm' : 'leftArm', object)}
            position={[side * 0.28, 1.32, 0]}
          >
            <mesh position={[0, -0.25, 0]} castShadow>
              <capsuleGeometry args={[0.07, 0.42, 4, 10]} />
              <meshStandardMaterial color={cloth} />
            </mesh>
            <mesh position={[0, -0.52, 0]}>
              <sphereGeometry args={[0.075, 10, 8]} />
              <meshStandardMaterial color="#8a6448" />
            </mesh>
            {side < 0 && (
              <mesh position={[0, -0.56, 0.24]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <coneGeometry args={[0.045, 0.52, 6]} />
                <meshStandardMaterial
                  ref={(object) => keep('knife', object)}
                  color="#f3efe2"
                  emissive="#ffffff"
                  emissiveIntensity={0.15}
                  roughness={0.35}
                />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {rule && (
        <group ref={(object) => keep('rule', object)} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh position={[0, 0, 0.03]}>
            <ringGeometry args={[0.62, 0.74, 48]} />
            <meshBasicMaterial ref={(object) => keep('ring', object)} toneMapped={false} />
          </mesh>
          <mesh ref={(object) => keep('fill', object)} position={[0, 0, 0.025]}>
            <circleGeometry args={[0.62, 48]} />
            <meshBasicMaterial color="#ff4a3d" transparent opacity={0.6} depthWrite={false} />
          </mesh>
        </group>
      )}
      {bar && (
        <group ref={(object) => keep('bar', object)} position={[0, 2.08, 0]}>
          <Billboard>
            <mesh>
              <planeGeometry args={[BAR.width + 0.05, BAR.height + 0.05]} />
              <meshBasicMaterial color="#14110f" />
            </mesh>
            <group ref={(object) => keep('health', object)} position={[-BAR.width / 2, 0, 0.01]}>
              <mesh position={[BAR.width / 2, 0, 0]}>
                <planeGeometry args={[BAR.width, BAR.height]} />
                <meshBasicMaterial color="#e2573f" toneMapped={false} />
              </mesh>
            </group>
          </Billboard>
        </group>
      )}
    </group>
  )
}

export default Fighter
