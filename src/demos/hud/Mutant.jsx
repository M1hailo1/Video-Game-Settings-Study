const FLESH = '#a5806c'
const RAW = '#7c3a30'

// faces +z, towards the player. The blades grow out of the shoulders
function Mutant({ keep }) {
  return (
    <group ref={(object) => keep('group', object)} visible={false}>
      <group ref={(object) => keep('body', object)}>
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={(object) => keep(side < 0 ? 'leftLeg' : 'rightLeg', object)}
            position={[side * 0.13, 0.8, 0]}
          >
            <mesh position={[0, -0.38, 0]} castShadow>
              <capsuleGeometry args={[0.07, 0.62, 4, 10]} />
              <meshStandardMaterial color="#4a4642" roughness={0.9} />
            </mesh>
          </group>
        ))}
        <group position={[0, 0.8, 0]} rotation={[0.32, 0, 0]}>
          <mesh position={[0, 0.32, 0]} castShadow>
            <capsuleGeometry args={[0.19, 0.36, 6, 14]} />
            <meshStandardMaterial
              ref={(object) => keep('flesh', object)}
              color={FLESH}
              emissive="#ff5a1c"
              emissiveIntensity={0}
              roughness={0.55}
            />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, 0.2 + i * 0.12, 0.165]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.018, 0.2, 3, 8]} />
              <meshStandardMaterial color="#d8c3a4" roughness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, 0.76, 0.08]} scale={[0.85, 1.1, 1]} castShadow>
            <sphereGeometry args={[0.135, 16, 12]} />
            <meshStandardMaterial color={FLESH} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.69, 0.18]} scale={[1, 0.75, 0.6]}>
            <sphereGeometry args={[0.07, 12, 8]} />
            <meshStandardMaterial color="#2a0d0a" />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.05, 0.8, 0.195]}>
              <sphereGeometry args={[0.02, 8, 6]} />
              <meshBasicMaterial color="#ffd27a" toneMapped={false} />
            </mesh>
          ))}
          {[-1, 1].map((side) => (
            <group
              key={side}
              ref={(object) => keep(side < 0 ? 'leftArm' : 'rightArm', object)}
              position={[side * 0.24, 0.55, 0]}
            >
              <group rotation={[0, 0, side * -0.55]}>
                <mesh position={[0, 0.24, 0]} castShadow>
                  <capsuleGeometry args={[0.06, 0.42, 4, 10]} />
                  <meshStandardMaterial color={RAW} roughness={0.5} />
                </mesh>
                <mesh position={[0, 0.5, 0.24]} rotation={[1.9, 0, 0]} castShadow>
                  <coneGeometry args={[0.055, 0.68, 7]} />
                  <meshStandardMaterial color="#d8c3a4" roughness={0.4} />
                </mesh>
              </group>
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}

export default Mutant
