import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Object3D } from 'three'
import { createRandom } from '../difficulty/fight.js'
import { useDragLook } from '../field-of-view/look.js'
import { useDispose } from '../volumetrics/shapes.js'
import Cage from './Cage.jsx'
import {
  ahead,
  CHARGES,
  chargeSide,
  chargeSpot,
  EYE,
  FRAMES,
  HEIGHT,
  LANE,
  LENGTH,
  pointAt,
  rockAt,
  ROCKS,
  SLOTS,
  stepRun,
  WIDTH,
  yawAt,
} from './mine.js'
import {
  cartGeometry,
  chargeGeometry,
  crystalGeometry,
  LANTERNS,
  lanternGeometry,
  railGeometry,
  stone,
  timberGeometry,
  tunnelGeometry,
} from './models.js'
import { createPuffs } from './puffs.js'
import { bobOffset, cameraOffset, shakeOffset } from './shake.js'
import { board, rock, speck, timber } from './textures.js'

const LOOK_VIEW = 100
const LIGHTS = [0, 1, 2, 3]
const LANTERN_SIDE = 1.35
const GRIT = 220
const SIGNS = ['danger', 'exit', 'days']
const EMPTY = new Object3D()

function build() {
  const { metal, ore } = cartGeometry()
  const { sticks, straps } = chargeGeometry()
  const { frame, glass } = lanternGeometry()
  return {
    tunnel: tunnelGeometry(),
    timber: timberGeometry(),
    rails: railGeometry(),
    crystals: crystalGeometry(),
    stone: stone(1, 12),
    metal,
    ore,
    sticks,
    straps,
    frame,
    glass,
    grit: new BufferGeometry().setAttribute(
      'position',
      new BufferAttribute(new Float32Array(GRIT * 3), 3),
    ),
  }
}

function Signs({ labels }) {
  const textures = useMemo(
    () => Object.fromEntries(SIGNS.map((name) => [name, board(labels[name], name === 'danger')])),
    [labels],
  )
  useDispose(textures)
  return Array.from({ length: 8 }, (_, i) => {
    const s = ((i * 4 + 1) * LENGTH) / FRAMES
    return (
      <mesh
        key={i}
        position={pointAt(s - 0.2, -0.35, HEIGHT - 0.55)}
        rotation={[0, yawAt(s), i % 2 ? 0.05 : -0.03]}
        castShadow
      >
        <boxGeometry args={[1.25, 0.62, 0.04]} />
        <meshStandardMaterial map={textures[SIGNS[i % 3]]} roughness={0.85} />
      </mesh>
    )
  })
}

function Look({ run }) {
  const surface = useThree((state) => state.events.connected ?? state.gl.domElement)
  useDragLook(surface, useRef(run), LOOK_VIEW)
  return null
}

// main = the canvas that moves the shared run and reports the offsets
function Mine({ run, main = false, pace, collapsing, settings, aim, labels, onFrame }) {
  const parts = useMemo(() => build(), [])
  const stoneMaps = useMemo(() => rock(), [])
  const flat = useMemo(() => ({ wood: timber(), grain: speck() }), [])
  const puffs = useMemo(() => createPuffs(), [])
  const lampTarget = useMemo(() => new Object3D(), [])
  const grains = useMemo(() => {
    const random = createRandom(55)
    return Array.from({ length: GRIT }, () => Array.from({ length: 4 }, random))
  }, [])
  const bodyRef = useRef(null)
  const rocksRef = useRef(null)
  const flashRef = useRef(null)
  const gritRef = useRef(null)
  const lightRefs = useRef([])
  const lanternRefs = useRef([])
  const chargeRefs = useRef([])

  useDispose(parts)
  useDispose(stoneMaps)
  useDispose(flat)
  useEffect(() => () => puffs.dispose(), [puffs])

  useFrame(({ camera }, delta) => {
    if (main) stepRun(run, Math.min(delta, 0.05), pace, collapsing)

    const body = bodyRef.current
    body.position.set(...pointAt(run.way, LANE, EYE))
    body.rotation.set(run.pitch, yawAt(run.way + 1.4) + run.yaw, 0, 'YXZ')

    const offset = cameraOffset(run, settings)
    camera.position.copy(body.position)
    camera.quaternion.copy(body.quaternion)
    camera.translateX(offset.x)
    camera.translateY(offset.y)
    camera.rotateY(offset.yaw)
    camera.rotateX(offset.pitch)
    camera.rotateZ(offset.roll)

    LANTERNS.forEach((s, i) => {
      const swing = 0.03 + run.tremble * 0.5
      lanternRefs.current[i].rotation.set(
        Math.sin(run.time * 3.1 + s) * swing,
        yawAt(s),
        Math.sin(run.time * 2.6 + s * 2) * swing * 0.7,
      )
    })
    const near = LANTERNS.map((s) => ({ s, way: Math.abs(ahead(run.way + 4, s)) }))
      .sort((a, b) => a.way - b.way)
      .slice(0, LIGHTS.length)
    near.forEach(({ s, way }, i) => {
      const light = lightRefs.current[i]
      const side = LANTERNS.indexOf(s) % 2 ? LANTERN_SIDE : -LANTERN_SIDE
      const flicker = 1 + Math.sin(run.time * 9 + s) * 0.04 - run.tremble * 0.25
      light.position.set(...pointAt(s, side * 0.93, HEIGHT - 0.85))
      light.intensity = 17 * flicker * Math.min(1, Math.max(0, (17.4 - way) / 4))
    })

    chargeRefs.current.forEach((charge, i) => {
      charge.visible = !(i in run.used)
    })

    let count = 0
    let flash = 0
    for (const event of run.events) {
      for (const piece of event.rocks) {
        const age = run.time - event.born
        const at = rockAt(event, piece, run.time)
        EMPTY.position.set(...pointAt(at.s, at.side, at.height))
        EMPTY.rotation.set(...piece.spin.map((value, k) => value + at.turn * (k + 1) * 0.5))
        // loose ceiling stones grow out of the rock for a moment before they fall
        EMPTY.scale.setScalar(piece.size * Math.min(1, age * 12 + 0.01))
        EMPTY.updateMatrix()
        rocksRef.current.setMatrixAt(count++, EMPTY.matrix)
      }
      if (event.kind !== 'blast') continue
      const glow = Math.exp((event.born - run.time) * 5.5)
      if (glow > flash) {
        flash = glow
        flashRef.current.position.set(...pointAt(event.s, event.side * 0.6, event.height + 0.2))
      }
    }
    rocksRef.current.count = count
    rocksRef.current.instanceMatrix.needsUpdate = true
    flashRef.current.intensity = flash > 0.01 ? flash * 190 : 0
    puffs.update(run, flash)

    // hits shake sand out of the ceiling
    const grit = gritRef.current
    grit.visible = run.tremble > 0.04
    if (grit.visible) {
      const at = grit.geometry.attributes.position
      grains.forEach(([a, b, c, d], i) => {
        const fall = (run.time * (0.9 + d * 0.5) + c) % 1
        const s = run.way + 0.8 + a * 10
        at.setXYZ(i, ...pointAt(s, (b - 0.5) * 3.8, HEIGHT - 0.2 - fall * fall * 2.8))
      })
      at.needsUpdate = true
      grit.material.opacity = Math.min(0.75, run.tremble * 1.6)
    }

    if (main) onFrame(offset, shakeOffset(run, settings), bobOffset(run, settings.bob))
  })

  return (
    <>
      {main && <Look run={run} />}
      <color attach="background" args={['#0a0705']} />
      <fogExp2 attach="fog" args={['#0d0906', 0.048]} />
      <hemisphereLight args={['#8d94a8', '#5a4838', 0.6]} />

      <mesh geometry={parts.tunnel} receiveShadow>
        <meshStandardMaterial {...stoneMaps} bumpScale={5} vertexColors roughness={0.94} side={2} />
      </mesh>
      <mesh geometry={parts.timber} castShadow receiveShadow>
        <meshStandardMaterial map={flat.wood} roughness={0.88} />
      </mesh>
      <mesh geometry={parts.rails} receiveShadow>
        <meshStandardMaterial color="#9a8b7e" metalness={0.75} roughness={0.38} side={2} />
      </mesh>
      <mesh geometry={parts.metal} castShadow receiveShadow>
        <meshStandardMaterial color="#7d5a44" metalness={0.45} roughness={0.62} />
      </mesh>
      <mesh geometry={parts.ore} castShadow receiveShadow>
        <meshStandardMaterial color="#6e6259" roughness={0.9} />
      </mesh>
      <mesh geometry={parts.crystals}>
        <meshStandardMaterial
          color="#3fc9c0"
          emissive="#0f8f98"
          emissiveIntensity={0.28}
          roughness={0.18}
          flatShading
        />
      </mesh>
      <Signs labels={labels} />

      {LANTERNS.map((s, i) => (
        <group
          key={s}
          ref={(group) => {
            lanternRefs.current[i] = group
          }}
          position={pointAt(s, i % 2 ? LANTERN_SIDE : -LANTERN_SIDE, HEIGHT - 0.43)}
        >
          <mesh geometry={parts.frame}>
            <meshStandardMaterial color="#54463a" metalness={0.7} roughness={0.45} />
          </mesh>
          <mesh geometry={parts.glass}>
            <meshBasicMaterial color={[3.4, 1.9, 0.7]} />
          </mesh>
        </group>
      ))}
      {LIGHTS.map((i) => (
        <pointLight
          key={i}
          ref={(light) => {
            lightRefs.current[i] = light
          }}
          color="#ffb064"
          distance={14}
        />
      ))}

      {Array.from({ length: CHARGES }, (_, i) => (
        <group
          key={i}
          ref={(group) => {
            chargeRefs.current[i] = group
          }}
          position={pointAt(chargeSpot(i), chargeSide(i) * (WIDTH - 0.1), 1.35)}
          rotation={[0, yawAt(chargeSpot(i)) - (chargeSide(i) * Math.PI) / 2, 0]}
        >
          <mesh position={[0, 0, -0.09]} castShadow>
            <boxGeometry args={[0.36, 0.8, 0.06]} />
            <meshStandardMaterial map={flat.wood} roughness={0.9} />
          </mesh>
          <mesh geometry={parts.sticks}>
            <meshStandardMaterial color="#c22f22" roughness={0.7} />
          </mesh>
          <mesh geometry={parts.straps}>
            <meshStandardMaterial color="#221c18" roughness={0.7} />
          </mesh>
        </group>
      ))}

      <instancedMesh
        ref={rocksRef}
        args={[parts.stone, undefined, ROCKS * SLOTS]}
        frustumCulled={false}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#85776b" roughness={0.92} />
      </instancedMesh>
      <pointLight ref={flashRef} color="#ffb066" intensity={0} distance={34} />
      <points ref={gritRef} geometry={parts.grit} frustumCulled={false}>
        <pointsMaterial
          color="#b39a7c"
          size={0.035}
          map={flat.grain}
          transparent
          depthWrite={false}
        />
      </points>
      <primitive object={puffs.mesh} />

      <group ref={bodyRef}>
        <spotLight
          position={[-0.12, 0.2, 0.1]}
          target={lampTarget}
          color="#fff0d8"
          intensity={95}
          distance={32}
          angle={0.52}
          penumbra={0.75}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.002}
          shadow-camera-near={0.4}
        />
        <primitive object={lampTarget} position={[-0.1, -0.7, -8]} />
        <pointLight
          position={[0.12, 0.05, -0.35]}
          color="#ffdcae"
          intensity={0.32}
          distance={1.6}
        />
        <Cage run={run} />
        <mesh position={[0, 0, -12]} visible={aim} renderOrder={5}>
          <ringGeometry args={[0.3, 0.37, 40]} />
          <meshBasicMaterial
            color="#ffb454"
            transparent
            depthTest={false}
            fog={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </>
  )
}

export default Mine
