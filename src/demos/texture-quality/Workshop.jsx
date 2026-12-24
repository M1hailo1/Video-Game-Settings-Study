import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { BoxGeometry, CylinderGeometry, PlaneGeometry } from 'three'
import { createMaterials, disposeMaterials, updateMaterials } from './materials.js'

const BENCH_WIDTH = 24
const BENCH_DEPTH = 6
const WALL_TILE = 6

// the scale of the texture is fixed in the geometry, so big surfaces repeat it
function tiled(geometry, across, along) {
  const uv = geometry.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * across, uv.getY(i) * along)
  return geometry
}

function wavy(width, depth, height, frequency) {
  const geometry = new PlaneGeometry(width, depth, 64, 48).rotateX(-Math.PI / 2)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const z = position.getZ(i)
    const wave = Math.sin(x * frequency + z * 0.8) * Math.sin(z * frequency * 0.7 - x * 0.5)
    position.setY(i, height * (1 + wave))
  }
  geometry.computeVertexNormals()
  return geometry
}

function curledMap() {
  const geometry = new PlaneGeometry(4.4, 3.3, 80, 60).rotateX(-Math.PI / 2)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const side = Math.max(0, Math.abs(position.getX(i)) - 1.7)
    const end = Math.max(0, Math.abs(position.getZ(i)) - 1.3)
    position.setY(i, 0.02 + side * side * 0.75 + end * end * 0.7)
  }
  geometry.computeVertexNormals()
  return geometry
}

function createGeometries() {
  return {
    bench: tiled(new PlaneGeometry(BENCH_WIDTH, BENCH_DEPTH), BENCH_WIDTH / 6, 1),
    front: tiled(new PlaneGeometry(BENCH_WIDTH, 1.2), BENCH_WIDTH / 6, 0.2),
    wall: tiled(new PlaneGeometry(48, 18), 48 / WALL_TILE, 18 / WALL_TILE),
    map: curledMap(),
    cloth: wavy(3.4, 2.6, 0.05, 2.6),
    tin: new CylinderGeometry(0.62, 0.62, 1.5, 48, 1, true),
    box: new BoxGeometry(1, 1, 1),
  }
}

const cast = { castShadow: true, receiveShadow: true }

function Workshop({ baked, level, compressed, density, blurOf }) {
  const materials = useMemo(
    () => createMaterials(baked, level, compressed),
    [baked, level, compressed],
  )
  const geometries = useMemo(() => createGeometries(), [])

  useEffect(() => () => disposeMaterials(materials), [materials])
  useEffect(
    () => () => {
      for (const geometry of Object.values(geometries)) geometry.dispose()
    },
    [geometries],
  )

  useFrame(() => updateMaterials(materials, density, blurOf))

  return (
    <>
      <color attach="background" args={['#17130f']} />
      <hemisphereLight args={['#dbe6ff', '#5a4632', 1.1]} />
      <directionalLight
        position={[-7, 11, 8]}
        intensity={2.6}
        color="#ffe7c4"
        castShadow
        shadow-mapSize={[2048, 1024]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-far={34}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      />

      <mesh
        geometry={geometries.wall}
        material={materials.bricks}
        position={[0, 4, -3]}
        receiveShadow
      />
      <mesh
        geometry={geometries.bench}
        material={materials.bench}
        rotation-x={-Math.PI / 2}
        receiveShadow
      />
      <mesh
        geometry={geometries.front}
        material={materials.bench}
        position={[0, -0.6, BENCH_DEPTH / 2]}
      />

      <mesh
        geometry={geometries.map}
        material={materials.map}
        position={[0, 0, 0.5]}
        rotation-y={0.05}
        {...cast}
      />
      <mesh
        material={materials.ruler}
        position={[0.3, 0.035, 2.5]}
        rotation={[-Math.PI / 2, 0, -0.04]}
        receiveShadow
      >
        <planeGeometry args={[4, 0.5]} />
      </mesh>
      <mesh position={[0.3, 0.015, 2.5]} rotation-y={-0.04} castShadow>
        <boxGeometry args={[4, 0.03, 0.5]} />
        <meshStandardMaterial color="#8d9196" roughness={0.4} />
      </mesh>
      <group position={[1.3, 0.09, 1.5]} rotation={[0, 0.6, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.055, 0.055, 1.5, 6]} />
          <meshStandardMaterial color="#d8a01e" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow>
          <coneGeometry args={[0.055, 0.2, 6]} />
          <meshStandardMaterial color="#e6c79a" />
        </mesh>
      </group>

      <group position={[3.2, 0, -1.1]} rotation-y={-0.25}>
        <mesh
          position={[0, 0.44, 0]}
          rotation-x={-Math.PI / 2}
          material={materials.book}
          receiveShadow
        >
          <planeGeometry args={[1.6, 2.13]} />
        </mesh>
        <mesh position={[0, 0.4, 0]} {...cast}>
          <boxGeometry args={[1.6, 0.07, 2.13]} />
          <meshStandardMaterial color="#46190f" />
        </mesh>
        <mesh position={[0.02, 0.2, 0]} {...cast}>
          <boxGeometry args={[1.52, 0.34, 2.05]} />
          <meshStandardMaterial color="#d9cba6" />
        </mesh>
        <mesh position={[0, 0.035, 0]} castShadow>
          <boxGeometry args={[1.6, 0.07, 2.13]} />
          <meshStandardMaterial color="#46190f" />
        </mesh>
      </group>

      <mesh material={materials.blueprint} position={[-0.4, 3.1, -2.96]} receiveShadow>
        <planeGeometry args={[3.8, 2.85]} />
      </mesh>

      <group position={[-7.9, 0, -1.2]} rotation-y={0.12}>
        <mesh
          geometry={geometries.box}
          material={materials.toolbox}
          position={[0, 0.85, 0]}
          scale={[3, 1.7, 1.7]}
          {...cast}
        />
        <mesh position={[0, 1.95, 0]} rotation-z={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 1.6, 16]} />
          <meshStandardMaterial color="#25262a" roughness={0.5} />
        </mesh>
        {[-0.7, 0.7].map((x) => (
          <mesh key={x} position={[x, 1.82, 0]} castShadow>
            <boxGeometry args={[0.1, 0.32, 0.16]} />
            <meshStandardMaterial color="#6d6f73" roughness={0.4} />
          </mesh>
        ))}
      </group>

      <group position={[-5.2, 0.75, 0.3]} rotation-y={-1.75}>
        <mesh geometry={geometries.tin} material={materials.tin} {...cast} />
        <mesh position={[0, 0.76, 0]} castShadow>
          <cylinderGeometry args={[0.64, 0.64, 0.05, 48]} />
          <meshStandardMaterial color="#a3a5a4" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.88, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 0.2, 24]} />
          <meshStandardMaterial color="#8f2318" roughness={0.5} />
        </mesh>
      </group>

      <mesh
        geometry={geometries.box}
        material={materials.crate}
        position={[7.9, 1.2, -1.3]}
        rotation-y={-0.2}
        scale={2.4}
        {...cast}
      />
      <mesh
        geometry={geometries.cloth}
        material={materials.cloth}
        position={[6.6, 0.01, 1.6]}
        rotation-y={0.3}
        receiveShadow
      />

      <group position={[5.3, 3.4, -2.95]}>
        <mesh material={materials.clock} position={[0, 0, 0.13]}>
          <circleGeometry args={[1, 64]} />
        </mesh>
        <mesh castShadow>
          <torusGeometry args={[1.04, 0.1, 16, 64]} />
          <meshStandardMaterial color="#3a2a1c" roughness={0.5} />
        </mesh>
      </group>
    </>
  )
}

export default Workshop
