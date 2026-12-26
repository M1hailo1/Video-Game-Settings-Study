import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, BackSide, Color, Object3D } from 'three'
import { createRandom } from '../difficulty/fight.js'
import { useDispose } from '../volumetrics/shapes.js'
import { useLockedMouse } from './input.js'
import {
  backdropGeometry,
  BULBS,
  fairGeometry,
  rifleGeometry,
  shardGeometry,
  STANDS,
  standsGeometry,
  stringGeometry,
  STRINGS,
  targetGeometry,
  WHEEL,
  wheelGeometry,
} from './models.js'
import { activeOf, EYE, stepRange, TARGETS, viewOf } from './range.js'
import { ground, kitchen, sign, stars, wood } from './textures.js'

const RAD = Math.PI / 180
const BALLOONS = ['#e2483d', '#f0b429', '#3aa0c9', '#e574a6', '#5cb85a']
const GLASS = ['#3f8f5a', '#9a5a2a', '#3a7f9a']
const SHARDS = 14
const SHOTS = 6
const SHARD_LIFE = 0.9
const BACK_AFTER = 3.5
const DUMMY = new Object3D()
const TONE = new Color()
const BULB_COLORS = ['#ff6a4d', '#ffd166', '#6fd3ff', '#ff9ad1', '#9be67a'].map((hex) =>
  new Color(hex).multiplyScalar(2.2),
)

const HANGING = STRINGS.flatMap((line) => line.slice(1, -1))
const RIM = Array.from({ length: 48 }, (_, i) => {
  const angle = (i / 48) * Math.PI * 2
  return [Math.cos(angle) * WHEEL.radius, Math.sin(angle) * WHEEL.radius, 0.72]
})

const colorOf = ({ kind, id }) =>
  ({ balloon: BALLOONS[id % 5], bottle: GLASS[id % 3], plate: '#f2ece0', mouse: '#ffffff' })[kind]

function build() {
  const { spokes, legs, seat } = wheelGeometry()
  return {
    stands: standsGeometry(),
    fair: fairGeometry(),
    backdrop: backdropGeometry(),
    strings: stringGeometry(),
    shard: shardGeometry(),
    rifle: rifleGeometry(),
    spokes,
    legs,
    seat,
  }
}

function placeAll(mesh, spots, colors) {
  if (!mesh) return
  spots.forEach((spot, i) => {
    DUMMY.position.set(...spot)
    DUMMY.rotation.set(0, 0, 0)
    DUMMY.scale.setScalar(1)
    DUMMY.updateMatrix()
    mesh.setMatrixAt(i, DUMMY.matrix)
    if (colors) mesh.setColorAt(i, colors[i % colors.length])
  })
}

function Signs({ labels }) {
  const textures = useMemo(
    () => STANDS.map(({ id, colors }) => sign(labels[id], colors[0])),
    [labels],
  )
  useEffect(() => () => textures.forEach((texture) => texture.dispose()), [textures])
  return STANDS.map(({ id, at, turn }, i) => (
    <group key={id} position={at} rotation={[0, turn, 0]}>
      <mesh position={[0, 4.15, 1.2]} rotation={[0.08, 0, 0]}>
        <boxGeometry args={[3.5, 0.76, 0.08]} />
        <meshStandardMaterial
          map={textures[i]}
          emissiveMap={textures[i]}
          emissive="#ffffff"
          emissiveIntensity={0.45}
        />
      </mesh>
      <pointLight position={[0, 2.9, 3]} color="#ffc98a" intensity={32} distance={12} />
    </group>
  ))
}

function Mouse({ range, inputRef }) {
  useLockedMouse(range, inputRef)
  return null
}

// main = the canvas that moves the shared range and listens to the mouse
function Fair({ range, main = false, player, settings, otherSettings, labels, inputRef, onFrame }) {
  const parts = useMemo(() => build(), [])
  const targets = useMemo(() => targetGeometry(), [])
  const maps = useMemo(
    () => ({ ground: ground(), wood: wood(), kitchen: kitchen(), stars: stars() }),
    [],
  )
  const targetRefs = useRef([])
  const seatRefs = useRef([])
  const wheelRef = useRef(null)
  const shardsRef = useRef(null)
  const markerRef = useRef(null)
  const rifleRef = useRef(null)
  const flashRef = useRef(null)
  const lagRef = useRef({ yaw: 0, pitch: 0 })
  const spread = useMemo(() => {
    const random = createRandom(21)
    return Array.from({ length: SHARDS }, () => Array.from({ length: 5 }, random))
  }, [])
  useDispose(parts)
  useDispose(targets)
  useDispose(maps)

  useFrame(({ camera }, delta) => {
    if (main) {
      const dt = Math.min(delta, 0.05)
      const result = stepRange(range, dt, { player, settings, otherSettings })
      if (result && player === 'you') inputRef.current.onResult(result)
    }
    const aim = main ? range.aim : range.other
    camera.rotation.order = 'YXZ'
    camera.position.set(0, EYE, 0)
    camera.rotation.set(aim.pitch * RAD, aim.yaw * RAD, 0)
    camera.fov = viewOf(range)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    const { time } = range
    TARGETS.forEach(({ kind, id }, i) => {
      const since = time - (range.hits[i] ?? -99)
      const target = targetRefs.current[i]
      const sway = kind === 'balloon' || kind === 'plate' ? Math.sin(time * 1.4 + id * 2) : 0
      if (kind === 'mouse') {
        // tin mice fall on their backs and are pulled up again
        const down = Math.min(1, since * 7) * Math.min(1, Math.max(0, (BACK_AFTER - since) * 3))
        target.rotation.x = -1.45 * down
      } else {
        const grown = Math.min(1, Math.max(0, (since - BACK_AFTER + 0.3) / 0.3))
        target.scale.setScalar(Math.max(0.0001, grown))
        target.rotation.z = sway * 0.05
        if (kind === 'balloon') target.position.y = sway * 0.012
      }
    })

    const active = TARGETS[activeOf(range)]
    const marker = markerRef.current
    marker.position.set(...active.at)
    marker.quaternion.copy(camera.quaternion)
    marker.scale.setScalar(active.radius * (1.25 + Math.sin(time * 5) * 0.07))

    const wheel = time * 0.07
    wheelRef.current.rotation.z = wheel
    seatRefs.current.forEach((seat, i) => {
      const angle = wheel + (i / WHEEL.seats) * Math.PI * 2
      seat.position.set(Math.cos(angle) * WHEEL.radius, Math.sin(angle) * WHEEL.radius, 0)
      seat.rotation.z = Math.sin(time * 0.8 + i) * 0.05
    })

    let count = 0
    for (const shot of range.shots) {
      const age = time - shot.time
      if (shot.id < 0 || age > SHARD_LIFE) continue
      const target = TARGETS[shot.id]
      const small = target.kind === 'mouse'
      TONE.set(small ? '#ffd27a' : colorOf(target))
      spread.slice(0, small ? 7 : SHARDS).forEach(([a, b, c, d, e]) => {
        const angle = a * Math.PI * 2
        const speed = (small ? 1.6 : 1) * (0.5 + b * 1.7)
        const [x, y, z] = target.at
        const toEye = [-x, 0, -z].map((value) => value / Math.hypot(x, z))
        DUMMY.position.set(
          x + (Math.cos(angle) * -toEye[2] * speed + toEye[0] * c * 1.6) * age,
          y + (Math.sin(angle) * speed + 0.9) * age - 4.9 * age * age,
          z + (Math.cos(angle) * toEye[0] * speed + toEye[2] * c * 1.6) * age,
        )
        DUMMY.rotation.set(d * 6 + age * 9, e * 6 + age * 7, a * 6)
        const size = (small ? 0.022 : 0.05 + d * 0.06) * (1 - (age / SHARD_LIFE) ** 3)
        DUMMY.scale.setScalar(size)
        DUMMY.updateMatrix()
        shardsRef.current.setMatrixAt(count, DUMMY.matrix)
        shardsRef.current.setColorAt(count++, TONE)
      })
    }
    shardsRef.current.count = count
    shardsRef.current.instanceMatrix.needsUpdate = true
    if (shardsRef.current.instanceColor) shardsRef.current.instanceColor.needsUpdate = true

    // the rifle follows a little late, which makes the turn easier to feel
    const lag = lagRef.current
    const follow = 1 - Math.exp(-Math.min(delta, 0.05) * 16)
    lag.yaw += (aim.yaw - lag.yaw) * follow
    lag.pitch += (aim.pitch - lag.pitch) * follow
    const late = (value) => Math.max(-9, Math.min(9, value)) * RAD
    const kick = Math.exp(-(time - range.lastShot) * 14) * (time >= range.lastShot ? 1 : 0)
    const rifle = rifleRef.current
    rifle.visible = range.zoom < 0.7
    rifle.position.copy(camera.position)
    rifle.quaternion.copy(camera.quaternion)
    rifle.translateX(0.21 * (1 - range.zoom))
    rifle.translateY(-0.2 + range.zoom * 0.11)
    rifle.translateZ(-0.56 + kick * 0.05)
    rifle.rotateY(late(lag.yaw - aim.yaw) * 0.5 + 0.03)
    rifle.rotateX(late(lag.pitch - aim.pitch) * 0.5 + kick * 0.05)
    flashRef.current.visible = time - range.lastShot < 0.045
    if (main) onFrame()
  })

  return (
    <>
      {main && <Mouse range={range} inputRef={inputRef} />}
      <fog attach="fog" args={['#3a2742', 22, 85]} />
      <hemisphereLight args={['#8f8fd0', '#6a4a38', 1.15]} />
      <directionalLight
        position={[-14, 20, -9]}
        color="#b9c4ff"
        intensity={0.9}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-camera-far={60}
        shadow-normalBias={0.05}
      />
      <pointLight position={[0, 4.2, -1]} color="#ffbf86" intensity={26} distance={16} />

      <mesh>
        <sphereGeometry args={[90, 40, 24]} />
        <meshBasicMaterial map={maps.stars} side={BackSide} fog={false} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[60, 48]} />
        <meshStandardMaterial map={maps.ground} roughness={0.95} />
      </mesh>
      <mesh geometry={parts.stands} castShadow receiveShadow>
        <meshStandardMaterial vertexColors map={maps.wood} roughness={0.8} />
      </mesh>
      <mesh geometry={parts.fair} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.9} side={2} />
      </mesh>
      <mesh geometry={parts.backdrop} receiveShadow>
        <meshStandardMaterial map={maps.kitchen} roughness={0.9} />
      </mesh>
      <Signs labels={labels} />

      <lineSegments geometry={parts.strings}>
        <lineBasicMaterial color="#17120f" />
      </lineSegments>
      <instancedMesh
        ref={(mesh) => placeAll(mesh, HANGING, BULB_COLORS)}
        args={[undefined, undefined, HANGING.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.055, 12, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh
        ref={(mesh) => placeAll(mesh, BULBS)}
        args={[undefined, undefined, BULBS.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.05, 12, 8]} />
        <meshBasicMaterial color={[3, 2.2, 1.1]} />
      </instancedMesh>

      <group position={WHEEL.at} rotation={[0, -0.35, 0]}>
        <mesh geometry={parts.legs}>
          <meshStandardMaterial color="#8c3a4e" roughness={0.6} />
        </mesh>
        <group ref={wheelRef}>
          <mesh geometry={parts.spokes}>
            <meshStandardMaterial color="#d8cbb0" roughness={0.6} emissive="#4a3a30" />
          </mesh>
          <instancedMesh
            ref={(mesh) => placeAll(mesh, RIM, BULB_COLORS)}
            args={[undefined, undefined, RIM.length]}
            frustumCulled={false}
          >
            <sphereGeometry args={[0.15, 10, 8]} />
            <meshBasicMaterial fog={false} toneMapped={false} />
          </instancedMesh>
        </group>
        {Array.from({ length: WHEEL.seats }, (_, i) => (
          <mesh
            key={i}
            geometry={parts.seat}
            ref={(mesh) => {
              seatRefs.current[i] = mesh
            }}
          >
            <meshStandardMaterial vertexColors roughness={0.7} emissive="#2a1712" />
          </mesh>
        ))}
      </group>

      {TARGETS.map((target, i) => {
        const [x, y, z] = target.at
        const isMouse = target.kind === 'mouse'
        return (
          <group key={target.id} position={isMouse ? [x, y - 0.14, z] : target.at}>
            <group
              ref={(group) => {
                targetRefs.current[i] = group
              }}
            >
              <mesh
                geometry={targets[target.kind]}
                position={[0, isMouse ? 0.14 : 0, 0]}
                rotation={[0, isMouse ? 0 : Math.atan2(-x, -z), 0]}
                scale={isMouse && target.id % 2 ? [-1, 1, 1] : 1}
                castShadow
              >
                <meshStandardMaterial
                  vertexColors
                  color={colorOf(target)}
                  side={2}
                  roughness={{ mouse: 0.42, balloon: 0.25, bottle: 0.12, plate: 0.2 }[target.kind]}
                  metalness={isMouse ? 0.35 : 0}
                />
              </mesh>
            </group>
          </group>
        )
      })}
      <mesh ref={markerRef} renderOrder={5}>
        <ringGeometry args={[1, 1.14, 40]} />
        <meshBasicMaterial
          color="#4fd1c5"
          transparent
          opacity={0.9}
          depthTest={false}
          fog={false}
          toneMapped={false}
        />
      </mesh>
      <instancedMesh
        ref={shardsRef}
        args={[parts.shard, undefined, SHARDS * SHOTS]}
        frustumCulled={false}
      >
        <meshStandardMaterial roughness={0.3} />
      </instancedMesh>

      <group ref={rifleRef}>
        <mesh geometry={parts.rifle}>
          <meshStandardMaterial vertexColors roughness={0.45} metalness={0.25} />
        </mesh>
        <mesh ref={flashRef} position={[0, 0.016, -0.7]}>
          <planeGeometry args={[0.13, 0.13]} />
          <meshBasicMaterial color="#ffd9a0" transparent blending={AdditiveBlending} />
        </mesh>
      </group>
    </>
  )
}

export default Fair
