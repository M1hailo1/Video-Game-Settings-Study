import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { DoubleSide, FrontSide, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import { useDispose } from '../volumetrics/shapes.js'
import {
  CHART,
  createCubeRings,
  createDots,
  createLaser,
  createLights,
  createPod,
  createPodArm,
  createPodEye,
  createProps,
  createShell,
  NICHE,
  PIT,
  POD,
  PORTALS,
  ROOM,
  WINDOW,
} from './models.js'
import { createPortals } from './portals.js'
import {
  createBoardTexture,
  createEyeChartTexture,
  createGrateTexture,
  createScrawlTexture,
} from './textures.js'

const PIT_LONG = PIT.to - PIT.from
const BOARD = { position: [2.75, 2.2, ROOM.back + 0.05], size: [0.95, 2.06] }

function Pod({ parts }) {
  const pod = useRef(null)
  useFrame(({ camera }) => pod.current.lookAt(camera.position))
  return (
    <>
      <mesh geometry={parts.podArm} material={parts.painted} />
      <group ref={pod} position={POD}>
        <mesh geometry={parts.pod} material={parts.painted} castShadow />
        <mesh geometry={parts.podEye} material={parts.red} />
      </group>
    </>
  )
}

function ResolutionScene({ board, scrawl }) {
  const parts = useMemo(
    () => ({
      // walls seen from outside stay invisible, so the camera can never end up behind one
      painted: new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: FrontSide }),
      lamp: new MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
      red: new MeshBasicMaterial({ color: '#ff2418', toneMapped: false }),
      blue: new MeshBasicMaterial({ color: '#4fc3ff', toneMapped: false }),
      orange: new MeshBasicMaterial({ color: '#ff9a2e', toneMapped: false }),
      shell: createShell(),
      props: createProps(),
      lights: createLights(),
      dots: createDots(),
      rings: createCubeRings(),
      laser: createLaser(),
      pod: createPod(),
      podArm: createPodArm(),
      podEye: createPodEye(),
      chart: createEyeChartTexture(),
      grate: createGrateTexture(PIT.side * 2 * 9, PIT_LONG * 9),
      portals: createPortals(PORTALS),
    }),
    [],
  )
  useDispose(parts)
  const texts = useMemo(
    () => ({ board: createBoardTexture(board), scrawl: createScrawlTexture(scrawl) }),
    [board, scrawl],
  )
  useDispose(texts)

  useFrame(({ clock }) => parts.portals.setTime(clock.elapsedTime))

  return (
    <>
      <color attach="background" args={['#30353b']} />
      <hemisphereLight args={['#f4f8fb', '#b4b0a8', 1.75]} />
      <directionalLight
        position={[-1.6, 9, 4.5]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.03}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={4}
        shadow-camera-far={18}
      />
      <pointLight
        position={[0, -0.7, (PIT.from + PIT.to) / 2]}
        color="#ff9b4a"
        intensity={2.5}
        distance={4}
      />
      <pointLight
        position={[4.4, 1.9, ROOM.back - 1.2]}
        color="#e8f4ff"
        intensity={3}
        distance={4}
      />

      <mesh geometry={parts.shell} material={parts.painted} receiveShadow />
      <mesh geometry={parts.props} material={parts.painted} castShadow receiveShadow />
      <mesh geometry={parts.lights} material={parts.lamp} />
      <mesh geometry={parts.dots} material={parts.orange} />
      <mesh geometry={parts.rings} material={parts.blue} />
      <mesh geometry={parts.laser} material={parts.red} />
      <Pod parts={parts} />
      <primitive object={parts.portals.root} />

      <mesh position={CHART} receiveShadow>
        <planeGeometry args={[1.84, 1.98]} />
        <meshStandardMaterial map={parts.chart} roughness={0.9} />
      </mesh>
      <mesh position={BOARD.position}>
        <planeGeometry args={BOARD.size} />
        <meshBasicMaterial map={texts.board} />
      </mesh>
      <mesh position={[-2.2, 2.75, ROOM.back + 0.01]}>
        <planeGeometry args={[2.1, 0.98]} />
        <meshStandardMaterial map={texts.scrawl} transparent depthWrite={false} roughness={1} />
      </mesh>
      <mesh position={[0, 0.01, (PIT.from + PIT.to) / 2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[PIT.side * 2, PIT_LONG]} />
        <meshStandardMaterial
          map={parts.grate}
          alphaTest={0.5}
          side={DoubleSide}
          metalness={0.3}
          roughness={0.5}
        />
      </mesh>
      <mesh position={WINDOW.position}>
        <planeGeometry args={WINDOW.size} />
        <meshBasicMaterial color="#cfe0e8" />
      </mesh>
      <mesh position={[NICHE[0], NICHE[1], ROOM.back - 0.02]}>
        <planeGeometry args={[1.08, 1.08]} />
        <meshStandardMaterial color="#bfe3ee" transparent opacity={0.14} roughness={0.05} />
      </mesh>
    </>
  )
}

export default ResolutionScene
