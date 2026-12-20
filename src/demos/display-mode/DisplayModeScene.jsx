import { createPortal, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { HalfFloatType, PerspectiveCamera, Scene, WebGLRenderTarget } from 'three'
import {
  browser,
  canvasTexture,
  drawSecondScreen,
  notification,
  taskbar,
  titleBar,
  wallpaper,
  windowButtons,
} from './desktop.js'
import DesertDrive from './DesertDrive.jsx'
import { DESKTOP } from './modes.js'

// metres per desktop pixel: the main monitor is 4.8 x 2.7
const UNIT = 0.0025
const [WIDTH, HEIGHT] = DESKTOP.map((pixels) => pixels * UNIT)
const TITLE = 40
const SECOND = [1280, 720]
const SECOND_UNIT = 0.0025

// a flat picture on the main monitor, placed in desktop pixels from the top left corner
function Layer({ x, y, width, height, z, map, color = 'white' }) {
  return (
    <mesh position={[(x + width / 2) * UNIT - WIDTH / 2, HEIGHT / 2 - (y + height / 2) * UNIT, z]}>
      <planeGeometry args={[width * UNIT, height * UNIT]} />
      <meshBasicMaterial map={map} color={color} toneMapped={false} transparent={Boolean(map)} />
    </mesh>
  )
}

function Monitor({ width, height, children, ...props }) {
  return (
    <group {...props}>
      <mesh position-z={-0.07}>
        <boxGeometry args={[width + 0.14, height + 0.14, 0.12]} />
        <meshStandardMaterial color="#14161c" roughness={0.6} />
      </mesh>
      <mesh position={[0, -height / 2 - 0.3, -0.2]}>
        <boxGeometry args={[0.36, 0.9, 0.1]} />
        <meshStandardMaterial color="#20242d" />
      </mesh>
      <mesh position={[0, -height / 2 - 0.72, -0.1]}>
        <boxGeometry args={[1.5, 0.05, 0.8]} />
        <meshStandardMaterial color="#20242d" />
      </mesh>
      {children}
    </group>
  )
}

function Desk() {
  const top = -HEIGHT / 2 - 0.75
  return (
    <>
      <mesh position={[1.4, top - 0.08, 0.6]}>
        <boxGeometry args={[11, 0.16, 3.6]} />
        <meshStandardMaterial color="#6a4c37" roughness={0.7} />
      </mesh>
      <mesh position={[-0.2, top + 0.06, 1.4]}>
        <boxGeometry args={[2.3, 0.1, 0.8]} />
        <meshStandardMaterial color="#2a2e38" />
      </mesh>
      {Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 13 }, (_, col) => (
          <mesh
            key={`${row},${col}`}
            position={[-1.22 + col * 0.17, top + 0.13, 1.14 + row * 0.17]}
          >
            <boxGeometry args={[0.14, 0.04, 0.14]} />
            <meshStandardMaterial color="#454c5c" />
          </mesh>
        )),
      )}
      <mesh position={[1.6, top + 0.08, 1.45]} scale={[0.17, 0.1, 0.27]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#2a2e38" />
      </mesh>
      <mesh position={[0, 1.2, -1.4]}>
        <planeGeometry args={[26, 12]} />
        <meshStandardMaterial color="#39445a" roughness={1} />
      </mesh>
    </>
  )
}

// area = the part of the desktop the game covers, resolution = what it's drawn in.
// front: which window is on top, 'game' or 'browser'
function DisplayModeScene({ mode, area, resolution, front, black, minimized, notice, texts }) {
  const game = useMemo(() => new Scene(), [])
  const eye = useMemo(() => {
    const camera = new PerspectiveCamera(50, 16 / 9, 0.1, 120)
    camera.position.set(0, 2.7, 6.2)
    camera.lookAt(0, 1.2, -4)
    return camera
  }, [])
  const target = useMemo(() => new WebGLRenderTarget(1, 1, { samples: 4, type: HalfFloatType }), [])
  const textures = useMemo(
    () => ({
      wallpaper: wallpaper(),
      taskbar: taskbar(),
      browser: browser(texts),
      title: titleBar(texts.game),
      buttons: windowButtons(),
      notification: notification(texts),
      second: canvasTexture(...SECOND, (ctx, w, h) => drawSecondScreen(ctx, w, h, texts, 0)),
    }),
    [texts],
  )
  const drawn = useRef(0)

  const [width, height] = resolution
  useEffect(() => target.setSize(width, height), [target, width, height])
  useEffect(() => () => target.dispose(), [target])
  useEffect(() => () => Object.values(textures).forEach((texture) => texture.dispose()), [textures])

  useFrame(({ gl, clock }) => {
    if (!minimized) {
      const previous = gl.getRenderTarget()
      gl.setRenderTarget(target)
      gl.render(game, eye)
      gl.setRenderTarget(previous)
    }
    // the video only needs a few frames per second
    if (clock.elapsedTime - drawn.current > 0.07) {
      drawn.current = clock.elapsedTime
      textures.second.userData.redraw((ctx, w, h) =>
        drawSecondScreen(ctx, w, h, texts, clock.elapsedTime),
      )
    }
  })

  const windowed = mode === 'windowed'
  const showTaskbar = windowed || front === 'browser'

  return (
    <>
      {createPortal(<DesertDrive paused={minimized} />, game)}
      <color attach="background" args={['#262e3e']} />
      <hemisphereLight args={['#dfe7f5', '#3a3f4c', 1.3]} />
      <directionalLight position={[-3, 5, 6]} intensity={1.6} />
      <Desk />

      <Monitor width={WIDTH} height={HEIGHT}>
        <Layer x={0} y={0} width={DESKTOP[0]} height={DESKTOP[1]} z={0} map={textures.wallpaper} />
        {!minimized && (
          <mesh
            position={[
              (area.x + area.width / 2) * UNIT - WIDTH / 2,
              HEIGHT / 2 - (area.y + area.height / 2) * UNIT,
              0.012,
            ]}
          >
            <planeGeometry args={[area.width * UNIT, area.height * UNIT]} />
            <meshBasicMaterial map={target.texture} />
          </mesh>
        )}
        {windowed && (
          <>
            <Layer
              x={area.x}
              y={area.y - TITLE}
              width={area.width}
              height={TITLE}
              z={0.012}
              color="#e9ecf1"
            />
            <Layer
              x={area.x}
              y={area.y - TITLE}
              width={375}
              height={TITLE}
              z={0.014}
              map={textures.title}
            />
            <Layer
              x={area.x + area.width - 150}
              y={area.y - TITLE}
              width={150}
              height={TITLE}
              z={0.014}
              map={textures.buttons}
            />
          </>
        )}
        <Layer
          x={820}
          y={90}
          width={1000}
          height={680}
          z={front === 'browser' ? 0.02 : 0.006}
          map={textures.browser}
        />
        {showTaskbar && (
          <Layer x={0} y={1024} width={1920} height={56} z={0.026} map={textures.taskbar} />
        )}
        {notice && (
          <Layer x={1376} y={850} width={520} height={150} z={0.032} map={textures.notification} />
        )}
        {black && (
          <Layer x={0} y={0} width={DESKTOP[0]} height={DESKTOP[1]} z={0.038} color="black" />
        )}
      </Monitor>

      <Monitor
        width={SECOND[0] * SECOND_UNIT}
        height={SECOND[1] * SECOND_UNIT}
        position={[4.25, -0.45, 0.45]}
        rotation-y={-0.42}
      >
        <mesh>
          <planeGeometry args={SECOND.map((pixels) => pixels * SECOND_UNIT)} />
          <meshBasicMaterial map={textures.second} toneMapped={false} />
        </mesh>
      </Monitor>
    </>
  )
}

export default DisplayModeScene
