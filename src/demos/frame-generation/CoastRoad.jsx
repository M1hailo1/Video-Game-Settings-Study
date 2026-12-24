import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { BackSide, Color, Matrix4, Shape } from 'three'
import { distanceAt } from './drive.js'
import { asphaltTexture, grassTexture, signTexture, truckTexture } from './textures.js'

// the player's car stands at 0,0,0 facing -z and the world runs past it, so the camera can orbit
const LENGTH = 120
const COPIES = [-2, -1, 0, 1]
const GROUND = LENGTH * COPIES.length
const ROAD = { center: -2.2, width: 9.4 }
const HORIZON = '#f3c9a4'
const WHEEL = 0.35
const ONCOMING = 24 // m/s
const TRUCK_SPAN = 420

const random = (seed) => {
  const value = Math.sin(seed * 91.7) * 43758.5453
  return value - Math.floor(value)
}

const row = (count, build) =>
  Array.from({ length: count }, (_, i) => build((i * LENGTH) / count, i))

const box = (x, y, z, w, h, d) => ({ at: [x, y, z], size: [w, h, d] })
const LEFT = ROAD.center - ROAD.width / 2
const RIGHT = ROAD.center + ROAD.width / 2

const DASHES = row(15, (z) => box(ROAD.center, 0.015, z, 0.16, 0.01, 3))
const RAIL_POSTS = row(40, (z) => box(LEFT - 0.7, 0.35, z, 0.12, 0.8, 0.16))
const FENCE_POSTS = row(60, (z) => box(RIGHT + 1.8, 0.6, z, 0.07, 1.3, 0.07))
const LAMPS = row(4, (z) => box(RIGHT + 1, 3.4, z + 9, 0.12, 6.8, 0.12))
const LAMP_ARMS = row(4, (z) => box(RIGHT + 0.1, 6.8, z + 9, 1.9, 0.09, 0.16))
const TREES = row(34, (z, i) => {
  const size = 0.8 + random(i) * 0.9
  return { at: [RIGHT + 5 + random(i + 40) * 24, 0, z + random(i + 80) * 3], size }
})
const ROCKS = row(26, (z, i) => {
  const size = 0.5 + random(i + 7) * 1.5
  return { at: [LEFT - 3 - random(i + 50) * 7, -1.2 - random(i + 9), z], size }
})

function Repeated({ places, y = 0, shadow = true, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const matrix = new Matrix4()
    let i = 0
    for (const copy of COPIES) {
      for (const { at, size } of places) {
        const scale = Array.isArray(size) ? size : [size, size, size]
        matrix.makeScale(...scale)
        matrix.setPosition(at[0], at[1] + y * scale[1], at[2] + copy * LENGTH)
        ref.current.setMatrixAt(i++, matrix)
      }
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [places, y])
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, places.length * COPIES.length]}
      frustumCulled={false}
      castShadow={shadow}
      receiveShadow
    >
      {children}
    </instancedMesh>
  )
}

function Boxes({ places, color, shadow }) {
  return (
    <Repeated places={places} shadow={shadow}>
      <boxGeometry />
      <meshStandardMaterial color={color} roughness={0.8} />
    </Repeated>
  )
}

function Surface({ position, width, map, color }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={position} receiveShadow>
      <planeGeometry args={[width, GROUND]} />
      <meshStandardMaterial map={map} color={color} roughness={0.95} />
    </mesh>
  )
}

function World({ worldRef }) {
  const maps = useMemo(
    () => ({
      asphalt: asphaltTexture([2, GROUND / 5]),
      grass: grassTexture([12, GROUND / 5]),
      sign: signTexture(),
    }),
    [],
  )
  useEffect(() => () => Object.values(maps).forEach((map) => map.dispose()), [maps])
  const middle = (COPIES[0] * LENGTH + (COPIES.at(-1) + 1) * LENGTH) / 2

  return (
    <group ref={worldRef}>
      <Surface position={[ROAD.center, 0, middle]} width={ROAD.width} map={maps.asphalt} />
      <Surface position={[RIGHT + 30, -0.02, middle]} width={60} map={maps.grass} />
      <Surface position={[LEFT - 1.2, -0.02, middle]} width={2.4} color="#b59f7c" />
      {[LEFT + 0.3, RIGHT - 0.3].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, middle]} receiveShadow>
          <planeGeometry args={[0.14, GROUND]} />
          <meshStandardMaterial color="#f4f1e8" />
        </mesh>
      ))}
      <Boxes places={DASHES} color="#f4f1e8" shadow={false} />

      <Boxes places={RAIL_POSTS} color="#7c828c" />
      <mesh position={[LEFT - 0.62, 0.62, middle]} castShadow>
        <boxGeometry args={[0.06, 0.3, GROUND]} />
        <meshStandardMaterial color="#c3c8d0" roughness={0.5} />
      </mesh>
      <Boxes places={FENCE_POSTS} color="#f0ede4" />
      {[0.55, 1.1].map((y) => (
        <mesh key={y} position={[RIGHT + 1.8, y, middle]}>
          <boxGeometry args={[0.03, 0.04, GROUND]} />
          <meshStandardMaterial color="#f0ede4" />
        </mesh>
      ))}
      <Boxes places={LAMPS} color="#3d434e" />
      <Boxes places={LAMP_ARMS} color="#3d434e" />

      <Repeated places={TREES} y={0.7}>
        <cylinderGeometry args={[0.12, 0.18, 1.4, 7]} />
        <meshStandardMaterial color="#6a4a33" />
      </Repeated>
      <Repeated places={TREES} y={3.2}>
        <coneGeometry args={[1, 4.4, 9]} />
        <meshStandardMaterial color="#47713f" flatShading />
      </Repeated>
      <Repeated places={ROCKS}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#94806a" flatShading />
      </Repeated>

      {COPIES.map((copy) => (
        <group key={copy} position={[ROAD.center, 0, copy * LENGTH + 40]}>
          {[-5.6, 5.6].map((x) => (
            <mesh key={x} position={[x, 3.2, 0]} castShadow>
              <boxGeometry args={[0.24, 6.4, 0.24]} />
              <meshStandardMaterial color="#59606c" />
            </mesh>
          ))}
          <mesh position={[0, 6.2, 0]} castShadow>
            <boxGeometry args={[11.4, 0.2, 0.2]} />
            <meshStandardMaterial color="#59606c" />
          </mesh>
          <mesh position={[0, 6.2, 0.14]}>
            <planeGeometry args={[6.4, 1.6]} />
            <meshStandardMaterial map={maps.sign} side={2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// far enough not to move: sky, sun, sea and mountains
function Distance() {
  return (
    <>
      <mesh>
        <sphereGeometry args={[260, 32, 24]} />
        <shaderMaterial
          side={BackSide}
          depthWrite={false}
          uniforms={{
            low: { value: new Color(HORIZON) },
            high: { value: new Color('#5d8fc9') },
          }}
          vertexShader={`
            varying float vHeight;
            void main() {
              vHeight = normalize(position).y;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`}
          fragmentShader={`
            uniform vec3 low;
            uniform vec3 high;
            varying float vHeight;
            void main() {
              gl_FragColor = vec4(mix(low, high, smoothstep(0.0, 0.42, vHeight)), 1.0);
            }`}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-130, -2.4, 0]}>
        <planeGeometry args={[250, 420]} />
        <meshStandardMaterial color="#3f86a6" roughness={0.6} />
      </mesh>
      {[
        [-95, 200, 34],
        [-50, 215, 24],
        [40, 205, 40],
        [85, 190, 30],
        [130, 170, 44],
        [165, 110, 36],
      ].map(([x, z, height]) => (
        <mesh key={x} position={[x, height / 2 - 6, -z]}>
          <coneGeometry args={[height * 1.5, height, 7]} />
          <meshStandardMaterial color="#8f8aa8" flatShading fog={false} />
        </mesh>
      ))}
    </>
  )
}

function Wheel({ position, side, wheelRef, radius = WHEEL }) {
  return (
    <group position={position}>
      <group ref={wheelRef}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[radius, radius, 0.26, 28]} />
          <meshStandardMaterial color="#17181c" roughness={0.9} />
        </mesh>
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} position={[side * 0.135, 0, 0]} rotation={[(i / 5) * Math.PI * 2, 0, 0]}>
            <boxGeometry args={[0.02, radius * 1.45, 0.07]} />
            <meshStandardMaterial color="#e3e6ec" roughness={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function outline(points) {
  const shape = new Shape()
  points.forEach(([z, y], i) => (i ? shape.lineTo(z, y) : shape.moveTo(z, y)))
  return shape
}

// seen from the side: the front is on the right
const BODY = outline([
  [-2.05, 0.35],
  [-2.1, 0.8],
  [-1.95, 0.98],
  [0.55, 0.92],
  [1.9, 0.72],
  [2.1, 0.55],
  [2.05, 0.3],
])
const CABIN = outline([
  [-1.75, 0.95],
  [-1.1, 1.38],
  [-0.1, 1.42],
  [0.85, 0.9],
])

function Extruded({ shape, width, color, roughness }) {
  const bevel = 0.06
  return (
    <mesh rotation={[0, Math.PI / 2, 0]} position={[-width / 2, 0, 0]} castShadow>
      <extrudeGeometry
        args={[
          shape,
          {
            depth: width,
            bevelThickness: bevel,
            bevelSize: bevel,
            bevelSegments: 3,
          },
        ]}
      />
      <meshStandardMaterial color={color} roughness={roughness} metalness={0.1} />
    </mesh>
  )
}

const WHEELS = [-0.86, 0.86].flatMap((x) => [-1.3, 1.3].map((z) => [x, WHEEL, z]))

function PlayerCar({ carRef, bodyRef, wheelsRef }) {
  return (
    <group ref={carRef}>
      <group ref={bodyRef}>
        <Extruded shape={BODY} width={1.6} color="#e2452d" roughness={0.35} />
        <Extruded shape={CABIN} width={1.3} color="#1c222c" roughness={0.2} />
        <mesh position={[0, 1.42, 0.55]} castShadow>
          <boxGeometry args={[1.25, 0.06, 1.05]} />
          <meshStandardMaterial color="#e2452d" roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.22, 1.95]} castShadow>
          <boxGeometry args={[1.65, 0.05, 0.36]} />
          <meshStandardMaterial color="#1c222c" />
        </mesh>
        {[-0.6, 0.6].map((x) => (
          <group key={x}>
            <mesh position={[x, 1.08, 1.95]}>
              <boxGeometry args={[0.05, 0.28, 0.2]} />
              <meshStandardMaterial color="#1c222c" />
            </mesh>
            <mesh position={[x, 0.76, 2.15]}>
              <boxGeometry args={[0.42, 0.1, 0.05]} />
              <meshStandardMaterial color="#5a0b08" emissive="#ff2a1a" emissiveIntensity={1.6} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.55, 2.16]}>
          <boxGeometry args={[0.5, 0.13, 0.04]} />
          <meshStandardMaterial color="#f4f4f0" />
        </mesh>
      </group>
      {WHEELS.map((position, i) => (
        <Wheel
          key={i}
          position={position}
          side={Math.sign(position[0])}
          wheelRef={(wheel) => {
            wheelsRef.current[i] = wheel
          }}
        />
      ))}
    </group>
  )
}

function Truck({ truckRef }) {
  const map = useMemo(() => truckTexture(), [])
  useEffect(() => () => map.dispose(), [map])
  return (
    <group ref={truckRef}>
      <mesh position={[0, 2.1, -4]} castShadow>
        <boxGeometry args={[2.4, 2.7, 8.4]} />
        <meshStandardMaterial map={map} />
      </mesh>
      <mesh position={[0, 1.6, 1.5]} castShadow>
        <boxGeometry args={[2.3, 2.3, 1.9]} />
        <meshStandardMaterial color="#2f6fb5" roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.1, 2.47]}>
        <boxGeometry args={[2, 0.8, 0.04]} />
        <meshStandardMaterial color="#1c222c" roughness={0.2} />
      </mesh>
      {[1.5, -5, -6.4].flatMap((z) =>
        [-1.1, 1.1].map((x) => (
          <mesh key={`${x}${z}`} position={[x, 0.5, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.5, 0.5, 0.3, 20]} />
            <meshStandardMaterial color="#17181c" />
          </mesh>
        )),
      )}
    </group>
  )
}

function CoastRoad({ poseRef }) {
  const worldRef = useRef(null)
  const carRef = useRef(null)
  const bodyRef = useRef(null)
  const truckRef = useRef(null)
  const wheelsRef = useRef([])

  // everything depends only on the time, so any moment can be drawn again.
  // The world repeats, and `reference` says in which lap, so two moments never end up a lap apart
  useLayoutEffect(() => {
    poseRef.current = (time, reference) => {
      const seconds = time / 1000
      const driven = distanceAt(time)
      const lap = Math.floor(distanceAt(reference) / LENGTH)
      worldRef.current.position.z = driven - lap * LENGTH

      const met = (at) => distanceAt(at) + (at / 1000) * ONCOMING
      const truckLap = Math.floor(met(reference) / TRUCK_SPAN)
      truckRef.current.position.z = met(time) - (truckLap + 0.5) * TRUCK_SPAN

      carRef.current.position.x = 0.45 * Math.sin(seconds * 1.1)
      carRef.current.rotation.y = -0.03 * Math.cos(seconds * 1.1)
      bodyRef.current.rotation.z = 0.025 * Math.sin(seconds * 1.1)
      bodyRef.current.position.y = 0.012 * Math.sin(seconds * 19)
      for (const wheel of wheelsRef.current) wheel.rotation.x = -driven / WHEEL
    }
  }, [poseRef])

  return (
    <>
      <fog attach="fog" args={[HORIZON, 50, 190]} />
      <hemisphereLight args={['#dfeaff', '#8a7a5c', 1.5]} />
      <directionalLight
        position={[22, 26, -20]}
        color="#fff0da"
        intensity={3}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-far={90}
        shadow-normalBias={0.04}
      />
      <Distance />
      <World worldRef={worldRef} />
      <PlayerCar carRef={carRef} bodyRef={bodyRef} wheelsRef={wheelsRef} />
      <group position={[ROAD.center - 2.3, 0, 0]}>
        <Truck truckRef={truckRef} />
      </group>
    </>
  )
}

export default CoastRoad
