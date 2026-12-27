import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BackSide, Color, Object3D } from 'three'
import { sky } from '../invert-y/textures.js'
import { useDispose } from '../volumetrics/shapes.js'
import {
  barrelGeometry,
  carGeometry,
  curbGeometry,
  roadGeometry,
  treeGeometry,
  wheelGeometry,
  WHEELS,
} from './models.js'
import { airOf, carHeight, eventsNear, roadHeight, SPEED, surfaceAt } from './rally.js'
import { plate, puff, stones } from './textures.js'

const ROWS = 150
const STEP = 1.6
const TREES = 110
const CURBS = 120
const BARRELS = 4
const PUFFS = 46
const HALF = 3.6 // of the road
const DUMMY = new Object3D()
const TONE = new Color()
const ROAD = { asphalt: '#55585e', gravel: '#b5946a', curb: '#55585e' }
const VERGE = '#6f8a45'

const bend = (s) => 9 * Math.sin(s * 0.0201) + 4 * Math.sin(s * 0.0503 + 1)
const hash = (n) => {
  const x = Math.sin(n * 91.7) * 43758.5453
  return x - Math.floor(x)
}

const build = () => ({
  car: carGeometry(),
  wheel: wheelGeometry(),
  tree: treeGeometry(),
  barrel: barrelGeometry(),
  curb: curbGeometry(),
  road: roadGeometry(ROWS),
})

// what is on the TV. The car stays at zero and the world slides under it
function Race({ rally, only, camera }) {
  const parts = useMemo(() => build(), [])
  const maps = useMemo(() => ({ sky: sky(), stones: stones(), plate: plate(), puff: puff() }), [])
  const carRef = useRef(null)
  const roadRef = useRef(null)
  const wheelRefs = useRef([])
  const treesRef = useRef(null)
  const curbsRef = useRef(null)
  const barrelsRef = useRef(null)
  const puffsRef = useRef(null)
  const flameRef = useRef(null)
  const shiftRef = useRef(0)
  useDispose(parts)
  useDispose(maps)

  useFrame((_, delta) => {
    const { s, time } = rally
    const dt = Math.min(delta, 0.05)
    const events = eventsNear(rally, only)
    const middle = bend(s)
    const height = (at) => roadHeight(at, events)

    const { position, color, uv } = roadRef.current.geometry.attributes
    const first = Math.floor(s / STEP) * STEP - 12
    for (let i = 0; i < ROWS; i++) {
      const at = first + i * STEP
      const x = bend(at) - middle
      const y = height(at)
      ;[-HALF - 1.4, -HALF, HALF, HALF + 1.4].forEach((side, k) => {
        const n = i * 4 + k
        const edge = k === 0 || k === 3
        position.setXYZ(n, x + side, edge ? y * 0.6 - 0.04 : y, s - at)
        uv.setXY(n, side / 2.4, at / 2.4)
        TONE.set(edge ? '#94854f' : ROAD[surfaceAt(at, only)])
        color.setXYZ(n, TONE.r, TONE.g, TONE.b)
      })
    }
    position.needsUpdate = color.needsUpdate = uv.needsUpdate = true

    const place = (mesh, count, set) => {
      for (let i = 0; i < count; i++) {
        DUMMY.rotation.set(0, 0, 0)
        DUMMY.scale.setScalar(1)
        set(i)
        DUMMY.updateMatrix()
        mesh.setMatrixAt(i, DUMMY.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    const tree = Math.floor(s / 4.4) - 3
    place(treesRef.current, TREES, (i) => {
      const n = tree + Math.floor(i / 2)
      const at = n * 4.4 + hash(n) * 3
      const way = i % 2 ? 1 : -1
      const key = n * 2 + (i % 2)
      const far = 7.5 + hash(key) ** 2 * 26
      DUMMY.position.set(bend(at) - middle + way * far, -0.1, s - at)
      DUMMY.rotation.y = hash(key + 0.5) * 6
      DUMMY.scale.setScalar(0.75 + hash(key + 0.2) * 0.8)
    })
    const curb = Math.floor(s) - 8
    place(curbsRef.current, CURBS, (i) => {
      const at = curb + i
      const shown = surfaceAt(at, only) === 'curb'
      DUMMY.position.set(bend(at) - middle + HALF - 0.2, shown ? 0.03 : -3, s - at)
      curbsRef.current.setColorAt(i, TONE.set(at % 2 ? '#d8352f' : '#f3f1ea'))
    })
    const barrels = events.filter(({ type }) => type === 'crash').slice(-BARRELS)
    place(barrelsRef.current, BARRELS, (i) => {
      const barrel = barrels[i]
      if (!barrel) return DUMMY.position.set(0, -9, 0)
      const age = Math.max(0, s - barrel.at) / SPEED
      // stands just in front of the bumper at the moment of the hit, then flies ahead
      const away = 2.1 + (age > 0 ? age * SPEED * 0.25 : barrel.at - s)
      DUMMY.position.set(
        bend(barrel.at) - middle + 0.35 + age * 5,
        Math.max(0.45, 0.55 + age * 7 - 4.9 * age * age),
        -away,
      )
      DUMMY.rotation.set(-age * 9, 0, -age * 4)
    })

    // the right wheels go over the curb
    const air = airOf(rally, events)
    const surface = surfaceAt(s, only)
    const wanted = surface === 'curb' ? HALF - 0.88 : 0.35
    shiftRef.current += (wanted - shiftRef.current) * (1 - Math.exp(-dt * 5))
    const shake = air !== null ? 0 : { asphalt: 0.003, gravel: 0.02, curb: 0.014 }[surface]
    const since = (type) => {
      const last = events.findLast((event) => event.type === type && event.at <= s)
      return last ? (s - last.at) / SPEED : 99
    }
    const hit = Math.exp(-since('crash') * 5)
    const land = since('jump') - 0.75
    const squat = land > 0 ? Math.exp(-land * 7) * Math.cos(land * 22) * 0.09 : 0
    const heading = Math.atan((bend(s + 4) - middle) / 4)
    const y = carHeight(rally, events)
    const car = carRef.current
    car.position.set(shiftRef.current, y - squat + Math.sin(time * 71) * shake, 0)
    const slope =
      air === null ? Math.atan((height(s + 1.5) - height(s - 1.5)) / 3) : 0.14 - air * 0.4
    car.rotation.set(
      slope + hit * 0.05 + Math.sin(time * 47) * shake * 0.6,
      -heading,
      Math.sin(time * 59) * shake * 0.9 +
        (surface === 'curb' && air === null ? 0.035 : 0) +
        hit * 0.05,
      'YXZ',
    )
    wheelRefs.current.forEach((wheel) => {
      wheel.rotation.x = -s / 0.29
    })
    flameRef.current.visible = since('gear') < 0.09
    flameRef.current.scale.setScalar(0.7 + hash(time * 60) * 0.6)

    // dust is born behind the wheels and stays where it was on the road
    const dusty = puffsRef.current
    const born = Math.floor(s / 0.7)
    place(dusty, PUFFS, (i) => {
      const n = born - i
      const at = n * 0.7
      const age = (s - at) / SPEED
      const dry = surfaceAt(at, only) === 'gravel'
      const size = dry ? 0.5 + age * 2.6 : 0
      DUMMY.position.set(
        bend(at) - middle + shiftRef.current + (n % 2 ? 0.7 : -0.7) + (hash(n) - 0.5) * age * 2,
        height(at) + 0.2 + age * (0.7 + hash(n + 0.3)),
        s - at + 1.4,
      )
      DUMMY.quaternion.copy(camera.quaternion)
      DUMMY.scale.setScalar(size * Math.max(0, 1 - i / PUFFS) + 0.0001)
    })

    camera.position.set(
      shiftRef.current * 0.92 + Math.sin(time * 83) * hit * 0.12,
      2.15 + y * 0.45 + Math.sin(time * 97) * hit * 0.12,
      5.3,
    )
    camera.lookAt((bend(s + 14) - middle) * 0.55 + shiftRef.current * 0.8, 0.95 + y * 0.4, -12)
    camera.updateMatrixWorld()
  })

  return (
    <>
      <fog attach="fog" args={['#dfd3b8', 60, 215]} />
      <hemisphereLight args={['#d5e6f7', '#75703f', 1.7]} />
      <directionalLight
        position={[-9, 14, 6]}
        color="#ffe9c4"
        intensity={2.8}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-normalBias={0.03}
      />
      <mesh rotation={[0, 2.4, 0]}>
        <sphereGeometry args={[400, 32, 20]} />
        <meshBasicMaterial map={maps.sky} side={BackSide} fog={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, -100]} receiveShadow>
        <planeGeometry args={[500, 260]} />
        <meshStandardMaterial color={VERGE} roughness={1} />
      </mesh>
      <mesh ref={roadRef} geometry={parts.road} frustumCulled={false} receiveShadow>
        <meshStandardMaterial vertexColors map={maps.stones} roughness={0.95} />
      </mesh>
      <instancedMesh
        ref={treesRef}
        args={[parts.tree, undefined, TREES]}
        frustumCulled={false}
        castShadow
      >
        <meshStandardMaterial vertexColors roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={curbsRef} args={[parts.curb, undefined, CURBS]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
      <instancedMesh
        ref={barrelsRef}
        args={[parts.barrel, undefined, BARRELS]}
        frustumCulled={false}
        castShadow
      >
        <meshStandardMaterial vertexColors roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={puffsRef} args={[undefined, undefined, PUFFS]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={maps.puff}
          color="#d8bf98"
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </instancedMesh>
      <group ref={carRef}>
        <mesh geometry={parts.car} castShadow>
          <meshStandardMaterial vertexColors roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.66, 1.785]}>
          <planeGeometry args={[0.5, 0.125]} />
          <meshStandardMaterial map={maps.plate} roughness={0.5} />
        </mesh>
        {WHEELS.map((at, i) => (
          <mesh
            key={at.join()}
            ref={(mesh) => {
              wheelRefs.current[i] = mesh
            }}
            geometry={parts.wheel}
            position={at}
            castShadow
          >
            <meshStandardMaterial vertexColors roughness={0.7} />
          </mesh>
        ))}
        <mesh ref={flameRef} position={[0.42, 0.27, 2.02]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.07, 0.36, 12]} />
          <meshBasicMaterial color={[4, 1.9, 0.6]} />
        </mesh>
      </group>
    </>
  )
}

export default Race
