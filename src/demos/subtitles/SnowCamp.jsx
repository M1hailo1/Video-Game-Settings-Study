import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Object3D } from 'three'
import { random } from '../audio/synth.js'
import { LINES, SOURCES } from './script.js'

const FLAKES = 500
const AREA = 16

const TREES = (() => {
  const next = random(12)
  return Array.from({ length: 70 }, (_, i) => {
    const angle = (i / 70) * Math.PI * 2 + next() * 0.06
    const distance = 10 + Math.abs(next()) * 16
    return {
      position: [Math.sin(angle) * distance, 0, -Math.cos(angle) * distance],
      size: 0.8 + Math.abs(next()) * 0.7,
    }
  })
})()

function TreeParts({ parts, color }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dummy = new Object3D()
    TREES.forEach(({ position, size }, tree) => {
      parts.forEach(({ y, radius, height }, part) => {
        dummy.position.set(position[0], y * size, position[2])
        dummy.scale.set(radius * size, height * size, radius * size)
        dummy.updateMatrix()
        ref.current.setMatrixAt(tree * parts.length + part, dummy.matrix)
      })
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [parts])
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, TREES.length * parts.length]}
      frustumCulled={false}
      castShadow
    >
      <coneGeometry args={[1, 1, 9]} />
      <meshStandardMaterial color={color} roughness={1} />
    </instancedMesh>
  )
}

const NEEDLES = [
  { y: 1.3, radius: 1.25, height: 1.9 },
  { y: 2.4, radius: 1, height: 1.7 },
  { y: 3.4, radius: 0.7, height: 1.5 },
]
// the same cones a bit higher and narrower, so snow lies on top of each one
const SNOW = NEEDLES.map(({ y, radius, height }) => ({
  y: y + height * 0.17,
  radius: radius * 0.8,
  height: height * 0.75,
}))

function Person({ name, coat, hat, facing, partsRef, standing = false }) {
  const [x, , z] = SOURCES[name].position
  const lift = standing ? 0.45 : 0
  return (
    <group position={[x, lift, z]} rotation-y={facing}>
      <mesh position-y={0.72} castShadow>
        <capsuleGeometry args={[0.21, 0.42, 6, 14]} />
        <meshStandardMaterial color={coat} roughness={0.95} />
      </mesh>
      <group ref={(head) => void (partsRef.current[name] = head)} position-y={1.24}>
        <mesh castShadow>
          <sphereGeometry args={[0.15, 20, 14]} />
          <meshStandardMaterial color="#d9a988" roughness={0.8} />
        </mesh>
        <mesh position-y={0.03}>
          <sphereGeometry args={[0.165, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={hat} roughness={1} />
        </mesh>
        <mesh position-y={0.21}>
          <sphereGeometry args={[0.05, 10, 8]} />
          <meshStandardMaterial color="#f2f2f2" roughness={1} />
        </mesh>
        {[-0.055, 0.055].map((eye) => (
          <mesh key={eye} position={[eye, 0, 0.142]}>
            <sphereGeometry args={[0.016, 8, 6]} />
            <meshBasicMaterial color="#1d1a1a" />
          </mesh>
        ))}
      </group>
      <mesh position-y={1.06}>
        <torusGeometry args={[0.13, 0.05, 8, 18]} />
        <meshStandardMaterial color={hat} roughness={1} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.23, 0.74, 0.16]} rotation={[-1, 0, side * 0.1]} castShadow>
            <capsuleGeometry args={[0.065, 0.36, 4, 10]} />
            <meshStandardMaterial color={coat} roughness={0.95} />
          </mesh>
          <mesh
            position={standing ? [side * 0.1, 0, 0] : [side * 0.12, 0.42, 0.24]}
            rotation-x={standing ? 0 : -1.4}
          >
            <capsuleGeometry args={[0.085, standing ? 0.7 : 0.32, 4, 10]} />
            <meshStandardMaterial color="#3b4252" roughness={0.95} />
          </mesh>
          {!standing && (
            <mesh position={[side * 0.12, 0.2, 0.46]}>
              <capsuleGeometry args={[0.075, 0.26, 4, 10]} />
              <meshStandardMaterial color="#3b4252" roughness={0.95} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

function Campfire({ fireRef, lightRef }) {
  return (
    <group position={[0, 0, 0.1]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position-y={0.1} rotation={[0, (i * Math.PI) / 4, Math.PI / 2 - 0.12]}>
          <cylinderGeometry args={[0.055, 0.065, 0.9, 8]} />
          <meshStandardMaterial color="#4a3222" roughness={1} />
        </mesh>
      ))}
      {Array.from({ length: 10 }, (_, i) => {
        const angle = (i / 10) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(angle) * 0.58, 0.06, Math.sin(angle) * 0.58]}>
            <dodecahedronGeometry args={[0.13]} />
            <meshStandardMaterial color="#7d8087" roughness={1} />
          </mesh>
        )
      })}
      <group ref={fireRef} position-y={0.12}>
        {[
          [0, 0.26, 0, 0.24, 0.75, [3, 0.9, 0.15]],
          [0.13, 0.17, 0.06, 0.14, 0.45, [3, 1.1, 0.2]],
          [-0.13, 0.15, 0.05, 0.14, 0.4, [3, 1.1, 0.2]],
          [0, 0.16, 0.06, 0.13, 0.42, [5, 3.4, 1]],
        ].map(([x, y, z, radius, height, color], i) => (
          <mesh key={i} position={[x, y, z]}>
            <coneGeometry args={[radius, height, 10]} />
            <meshBasicMaterial color={color} />
          </mesh>
        ))}
      </group>
      <pointLight ref={lightRef} position-y={0.7} color="#ff9a4a" distance={7} />
    </group>
  )
}

function Snowfall() {
  const ref = useRef(null)
  const geometry = useMemo(() => {
    const next = random(5)
    const points = new Float32Array(FLAKES * 3)
    for (let i = 0; i < points.length; i += 3) {
      points.set([next() * AREA * 0.5, Math.abs(next()) * 8, next() * AREA * 0.5], i)
    }
    return new BufferGeometry().setAttribute('position', new BufferAttribute(points, 3))
  }, [])

  useFrame(({ clock }, delta) => {
    const { position } = ref.current.geometry.attributes
    const step = Math.min(delta, 0.1)
    for (let i = 0; i < FLAKES; i++) {
      const y = position.getY(i) - step * 0.6
      position.setY(i, y < 0 ? y + 8 : y)
      position.setX(i, position.getX(i) + Math.sin(clock.elapsedTime + i) * step * 0.12)
    }
    position.needsUpdate = true
  })

  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <pointsMaterial color="#ffffff" size={0.045} />
    </points>
  )
}

// time is a ref, so the subtitles and the people talking stay together
function SnowCamp({ timeRef }) {
  const heads = useRef({})
  const fireRef = useRef(null)
  const lightRef = useRef(null)

  useFrame(({ clock }) => {
    const now = clock.elapsedTime
    const time = timeRef.current
    for (const [name, head] of Object.entries(heads.current)) {
      if (!head) continue
      const talking = LINES.some((l) => l.from === name && time >= l.at && time < l.end - 0.4)
      head.position.y = 1.24 + (talking ? Math.abs(Math.sin(now * 9)) * 0.025 : 0)
      head.rotation.x = talking ? Math.sin(now * 4.3) * 0.09 : 0
    }
    const flicker = 1 + Math.sin(now * 13) * 0.07 + Math.sin(now * 7.3 + 1) * 0.08
    fireRef.current.scale.set(1, flicker, 1)
    lightRef.current.intensity = 9 * flicker
  })

  return (
    <>
      <color attach="background" args={['#dfe6ee']} />
      <fog attach="fog" args={['#dfe6ee', 12, 34]} />
      <hemisphereLight args={['#f2f6ff', '#c6cfdc', 2.1]} />
      <directionalLight
        position={[-6, 9, 4]}
        intensity={1.6}
        color="#fff2de"
        castShadow
        shadow-mapSize={[2048, 2048]}
      >
        <orthographicCamera attach="shadow-camera" args={[-9, 9, 9, -9, 1, 30]} />
      </directionalLight>

      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[60, 48]} />
        <meshStandardMaterial color="#f7f9fc" roughness={1} />
      </mesh>
      {[
        [-6, -7, 3.2],
        [5, -8, 4],
        [8, 2, 2.6],
        [-8, 3, 3],
      ].map(([x, z, size]) => (
        <mesh key={x} position={[x, -size * 0.12, z]} scale={[size, size * 0.3, size]}>
          <sphereGeometry args={[1, 28, 14]} />
          <meshStandardMaterial color="#f4f7fb" roughness={1} />
        </mesh>
      ))}
      <TreeParts parts={NEEDLES} color="#39584a" />
      <TreeParts parts={SNOW} color="#f3f7fa" />

      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 1.45, 0.17, -0.6]}
          rotation={[Math.PI / 2, 0, side * 0.6]}
          castShadow
        >
          <cylinderGeometry args={[0.2, 0.2, 1.3, 14]} />
          <meshStandardMaterial color="#6b4a33" roughness={1} />
        </mesh>
      ))}
      <Person name="mila" coat="#b5483f" hat="#e8dfd0" facing={0.95} partsRef={heads} />
      <Person name="stefan" coat="#3f6a8f" hat="#d98a2b" facing={-0.95} partsRef={heads} />
      <Person name="andrej" coat="#5b7a4c" hat="#8a3b4a" facing={2.6} partsRef={heads} standing />

      <group position={[2.6, 0, -3.4]} rotation-y={-0.5}>
        <mesh position-y={0.85} rotation-y={Math.PI / 4} castShadow>
          <coneGeometry args={[1.5, 1.7, 4]} />
          <meshStandardMaterial color="#c98a3c" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.5, 0.64]} rotation-x={-0.56}>
          <circleGeometry args={[0.5, 3, Math.PI / 2]} />
          <meshStandardMaterial color="#2c2320" />
        </mesh>
      </group>
      <Campfire fireRef={fireRef} lightRef={lightRef} />
      <Snowfall />
    </>
  )
}

export default SnowCamp
