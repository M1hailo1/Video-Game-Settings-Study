import { Billboard } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, Vector3 } from 'three'
import { ARENA, LOOT, nearestOpponent, playerAt, PLAYERS, shooterAt, ZONES } from './battle.js'
import ColorView from './ColorView.jsx'
import { iconTexture } from './icons.js'

const FLAT = [-Math.PI / 2, 0, 0]
const GUN_HEIGHT = 1.08
const BAR = { width: 0.9, height: 0.11 }
const WALLS = [
  { position: [-3.1, 0.45, 0.3], size: [0.4, 0.9, 2] },
  { position: [3.2, 0.45, -0.2], size: [0.4, 0.9, 2] },
  { position: [0, 0.4, -1.7], size: [2.4, 0.8, 0.4] },
]
const GRASS = [
  [-5.4, 2.1, 2],
  [5.2, -2.2, 2.2],
  [0.4, 0.5, 1.7],
]
const BUSHES = [
  [-7, 3.8, 0.7],
  [-6.6, 0.1, 0.55],
  [7, -0.4, 0.65],
  [6.9, 3.9, 0.75],
  [3.6, -4.6, 0.5],
  [-7, -4.4, 0.7],
]
const CRATES = [
  [-3.9, 4.3, 0.8],
  [3.8, 4.4, 0.8],
  [7, -4.2, 0.9],
]
const from = new Vector3()
const to = new Vector3()

function useIcons() {
  const icons = useMemo(
    () =>
      Object.fromEntries(
        ['arrow', 'circle', 'cross', 'plus', 'warning', 'star'].map((name) => [
          name,
          iconTexture(name),
        ]),
      ),
    [],
  )
  useEffect(() => () => Object.values(icons).forEach((icon) => icon.dispose()), [icons])
  return icons
}

function Icon({ map, size, color = '#ffffff', ...props }) {
  return (
    <mesh {...props}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={map} color={color} transparent depthWrite={false} />
    </mesh>
  )
}

function Arena() {
  const { width, depth } = ARENA
  return (
    <>
      <mesh rotation={FLAT} position={[0, -0.06, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#7f9455" />
      </mesh>
      <mesh rotation={FLAT} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#a39a86" />
      </mesh>
      {GRASS.map(([x, z, radius], i) => (
        <mesh key={i} rotation={FLAT} position={[x, 0.01, z]} receiveShadow>
          <circleGeometry args={[radius, 40]} />
          <meshStandardMaterial color="#75904a" />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[(side * (width + 0.4)) / 2, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.4, 0.7, depth + 0.8]} />
          <meshStandardMaterial color="#8c8577" />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, 0.35, (side * (depth + 0.4)) / 2]} castShadow receiveShadow>
          <boxGeometry args={[width, 0.7, 0.4]} />
          <meshStandardMaterial color="#8c8577" />
        </mesh>
      ))}
      {WALLS.map(({ position, size }, i) => (
        <mesh key={i} position={position} castShadow receiveShadow>
          <boxGeometry args={size} />
          <meshStandardMaterial color="#b9b2a2" />
        </mesh>
      ))}
      {CRATES.map(([x, z, size], i) => (
        <mesh key={i} position={[x, size / 2, z]} rotation={[0, i + 0.3, 0]} castShadow>
          <boxGeometry args={[size, size, size]} />
          <meshStandardMaterial color="#96704a" />
        </mesh>
      ))}
      {BUSHES.map(([x, z, radius], i) => (
        <mesh key={i} position={[x, radius * 0.6, z]} castShadow>
          <icosahedronGeometry args={[radius, 1]} />
          <meshStandardMaterial color="#577a35" flatShading />
        </mesh>
      ))}
    </>
  )
}

// keep(name, object) hands the pieces that move every frame to the scene
function Player({ color, health, icon, keep }) {
  return (
    <group ref={(group) => keep('group', group)}>
      <group ref={(body) => keep('body', body)}>
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={(leg) => keep(side < 0 ? 'left' : 'right', leg)}
            position={[side * 0.12, 0.62, 0]}
          >
            <mesh position={[0, -0.3, 0]} castShadow>
              <boxGeometry args={[0.16, 0.62, 0.2]} />
              <meshStandardMaterial color="#3a3d47" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.98, 0]} castShadow>
          <capsuleGeometry args={[0.25, 0.36, 6, 14]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[0, 1.5, 0]} castShadow>
          <sphereGeometry args={[0.19, 18, 14]} />
          <meshStandardMaterial color="#d3a583" />
        </mesh>
        <mesh position={[0, 1.54, -0.02]}>
          <sphereGeometry args={[0.215, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={color} side={DoubleSide} />
        </mesh>
        <mesh position={[0.2, GUN_HEIGHT, 0.36]} castShadow>
          <boxGeometry args={[0.08, 0.12, 0.7]} />
          <meshStandardMaterial color="#23262e" />
        </mesh>
      </group>
      <Billboard position={[0, 2.02, 0]}>
        <mesh>
          <planeGeometry args={[BAR.width + 0.05, BAR.height + 0.05]} />
          <meshBasicMaterial color="#14161c" />
        </mesh>
        <mesh position={[((health - 1) * BAR.width) / 2, 0, 0.01]}>
          <planeGeometry args={[BAR.width * health, BAR.height]} />
          <meshBasicMaterial color={color} />
        </mesh>
        <Icon map={icon} size={0.44} color={color} position={[0, 0.32, 0]} />
      </Billboard>
    </group>
  )
}

function Zone({ position: [x, z], color, icon }) {
  return (
    <group position={[x, 0.03, z]} rotation={FLAT}>
      <mesh>
        <circleGeometry args={[1.05, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <ringGeometry args={[1.02, 1.15, 48]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {icon && <Icon map={icon} size={1.1} position={[0, 0, 0.02]} />}
    </group>
  )
}

function Loot({ position: [x, z], color, stars, star, keep }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.5, 0.4, 8]} />
        <meshStandardMaterial color="#6d6a66" />
      </mesh>
      <mesh ref={keep} position={[0, 0.95, 0]} castShadow>
        <octahedronGeometry args={[0.36]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} flatShading />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 2.2, 24, 1, true]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.3}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {star && (
        <Billboard position={[0, 1.62, 0]}>
          {Array.from({ length: stars }, (_, i) => (
            <Icon key={i} map={star} size={0.34} position={[(i - (stars - 1) / 2) * 0.32, 0, 0]} />
          ))}
        </Billboard>
      )}
    </group>
  )
}

// follower = the "off" side of the comparison, which copies the time from the main one
function ColorblindScene({ colors, filter, vision, shapes, timeRef, follower = false }) {
  const icons = useIcons()
  const playersRef = useRef(PLAYERS.map(() => ({})))
  const gemsRef = useRef([])
  const shotRef = useRef(null)

  useFrame((_, delta) => {
    if (!follower) timeRef.current += Math.min(delta, 0.1)
    const time = timeRef.current
    const spots = PLAYERS.map((player) => playerAt(player, time))

    spots.forEach(({ x, z, speed }, i) => {
      const { group, body, left, right } = playersRef.current[i]
      const target = spots[nearestOpponent(i, spots)]
      group.position.set(x, 0, z)
      body.rotation.y = Math.atan2(target.x - x, target.z - z)
      const swing = Math.sin(time * 8 + PLAYERS[i].phase) * Math.min(0.5, speed)
      left.rotation.x = swing
      right.rotation.x = -swing
    })

    gemsRef.current.forEach((gem, i) => {
      gem.rotation.y = time + i
      gem.position.y = 0.95 + Math.sin(time * 1.6 + i) * 0.06
    })

    const shooter = shooterAt(time)
    shotRef.current.visible = shooter >= 0
    if (shooter >= 0) {
      const target = spots[nearestOpponent(shooter, spots)]
      from.set(spots[shooter].x, GUN_HEIGHT, spots[shooter].z)
      to.set(target.x, GUN_HEIGHT, target.z)
      const length = from.distanceTo(to)
      shotRef.current.position.lerpVectors(from, to, 0.5)
      shotRef.current.lookAt(to)
      shotRef.current.scale.set(1, 1, Math.max(0.1, length - 1.2))
    }
  })

  return (
    <>
      <color attach="background" args={['#a9cbe6']} />
      <hemisphereLight args={['#eaf2ff', '#8d8672', 1.7]} />
      <directionalLight
        position={[-6, 11, 6]}
        intensity={2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-normalBias={0.03}
      />
      <Arena />
      {ZONES.map(({ kind, position }) => (
        <Zone
          key={kind}
          position={position}
          color={colors[kind]}
          icon={shapes && icons[kind === 'heal' ? 'plus' : 'warning']}
        />
      ))}
      {LOOT.map(({ rarity, stars, position }, i) => (
        <Loot
          key={rarity}
          position={position}
          color={colors[rarity]}
          stars={stars}
          star={shapes && icons.star}
          keep={(gem) => {
            if (gem) gemsRef.current[i] = gem
          }}
        />
      ))}
      {PLAYERS.map(({ team, health }, i) => (
        <Player
          key={i}
          color={colors[team]}
          health={health}
          icon={shapes ? icons[team === 'ally' ? 'circle' : 'cross'] : icons.arrow}
          keep={(name, object) => {
            if (object) playersRef.current[i][name] = object
          }}
        />
      ))}
      <mesh ref={shotRef} visible={false}>
        <boxGeometry args={[0.04, 0.04, 1]} />
        <meshBasicMaterial color="#fff6d0" />
      </mesh>
      <ColorView filter={filter} vision={vision} />
    </>
  )
}

export default ColorblindScene
