import { useEffect, useMemo } from 'react'
import { crateSide, MISSION, MODULE } from './mission.js'
import { doorSign, floorTexture, graffiti, wallTexture } from './textures.js'

const HALF = 2.3
const HEIGHT = 3
const DARK = '#363c40'

function Block({ size, color = DARK, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.6} metalness={0.35} />
    </mesh>
  )
}

function Module({ index, maps }) {
  const side = crateSide(index)
  return (
    <group position={[0, 0, -(index + 0.5) * MODULE]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[HALF * 2, MODULE]} />
        <meshStandardMaterial map={maps.floor} roughness={0.55} metalness={0.4} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HEIGHT, 0]}>
        <planeGeometry args={[HALF * 2, MODULE]} />
        <meshStandardMaterial color="#2b3033" roughness={0.8} />
      </mesh>
      {[-1, 1].map((wall) => (
        <group key={wall}>
          <mesh
            position={[wall * HALF, HEIGHT / 2, 0]}
            rotation={[0, (-wall * Math.PI) / 2, 0]}
            receiveShadow
          >
            <planeGeometry args={[MODULE, HEIGHT]} />
            <meshStandardMaterial map={maps.wall} roughness={0.7} metalness={0.3} />
          </mesh>
          <Block
            size={[0.34, HEIGHT, 0.4]}
            position={[wall * (HALF - 0.12), HEIGHT / 2, MODULE / 2]}
          />
          <Block
            size={[0.7, 0.16, 0.4]}
            position={[wall * (HALF - 0.42), HEIGHT - 0.3, MODULE / 2]}
            rotation={[0, 0, wall * -0.8]}
          />
          <mesh position={[wall * (HALF - 0.22), 2.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, MODULE, 10]} />
            <meshStandardMaterial color={wall > 0 ? '#7d4a35' : '#4d5a60'} metalness={0.5} />
          </mesh>
        </group>
      ))}
      <Block size={[HALF * 2, 0.22, 0.4]} position={[0, HEIGHT - 0.1, MODULE / 2]} />
      <mesh position={[0, HEIGHT - 0.03, 0]}>
        <boxGeometry args={[0.5, 0.05, 2.2]} />
        <meshBasicMaterial color={index % 2 ? '#3a3027' : '#ffd9a0'} toneMapped={false} />
      </mesh>
      <group position={[side * 1.6, 0, 0]} rotation={[0, index * 1.7, 0]}>
        <Block size={[0.95, 0.8, 0.95]} color="#6c6a55" position={[0, 0.4, 0]} />
        <Block size={[1, 0.08, 1]} color="#3f4138" position={[0, 0.56, 0]} />
        {index % 3 === 0 && (
          <Block
            size={[0.6, 0.5, 0.6]}
            color="#7c5138"
            position={[0, 1.05, 0]}
            rotation={[0, 0.5, 0]}
          />
        )}
      </group>
      {index % 4 === 1 && (
        <mesh position={[-HALF + 0.02, 1.65, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[3.4, 1.7]} />
          <meshStandardMaterial map={maps.message} transparent roughness={0.4} />
        </mesh>
      )}
    </group>
  )
}

// the mission number is the only thing that changes on a door, the leaves are opened by the scene
function Door({ number, sign, keep }) {
  return (
    <group position={[0, 0, -(number + 1) * MISSION]}>
      {[-1, 1].map((side) => (
        <group key={side} ref={(object) => keep(side, object)} position={[side * 0.8, 0, 0]}>
          <Block size={[1.6, 2.5, 0.16]} color="#6a5a3a" position={[0, 1.25, 0]} />
          <mesh position={[side * -0.7, 1.3, 0.09]}>
            <boxGeometry args={[0.07, 1.6, 0.02]} />
            <meshBasicMaterial color="#ffc35c" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((side) => (
        <Block key={side} size={[0.75, HEIGHT, 0.5]} position={[side * 1.95, HEIGHT / 2, 0]} />
      ))}
      <Block size={[HALF * 2, 0.55, 0.5]} position={[0, 2.75, 0]} />
      <mesh position={[0, 2.72, 0.26]}>
        <planeGeometry args={[2.4, 0.375]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Ship({ base, goal, labels, keepDoor }) {
  const maps = useMemo(
    () => ({ wall: wallTexture(), floor: floorTexture(), message: graffiti(labels.graffiti) }),
    [labels],
  )
  const signs = useMemo(() => labels.doors.map(doorSign), [labels])
  useEffect(
    () => () => [...Object.values(maps), ...signs].forEach((texture) => texture.dispose()),
    [maps, signs],
  )
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => base - 1 + i).map((index) => (
        <Module key={index} index={index} maps={maps} />
      ))}
      {[goal - 1, goal].map((number) => (
        <Door
          key={number}
          number={number}
          sign={signs[(number + signs.length) % signs.length]}
          keep={(side, object) => keepDoor(number, side, object)}
        />
      ))}
    </>
  )
}

export default Ship
