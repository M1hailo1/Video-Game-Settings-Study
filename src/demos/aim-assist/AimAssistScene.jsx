import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BackSide, DoubleSide, MathUtils, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import { useDispose } from '../volumetrics/shapes.js'
import { ADS_FOV, bubbleAngle, BODY, createAim, createBot, EYE, FOV, TARGETS } from './assist.js'
import { useManualInput } from './input.js'
import {
  BACK,
  createBulbs,
  createCabin,
  createDusk,
  createFair,
  createFigures,
  createSign,
  createWheel,
  createWheelBulbs,
  createWheelLegs,
  SIDE,
  WHEEL,
} from './models.js'

const ZONE = '#4fd1c5'
const FLASH_TIME = 0.08
const PIVOT = 0.2
const CABINS = Array.from({ length: WHEEL.cabins }, (_, i) => (i / WHEEL.cabins) * Math.PI * 2)

function Sign({ text, position, size, rotation, pixels, gold }) {
  const texture = useMemo(() => createSign(text, { ...pixels, gold }), [text, pixels, gold])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshStandardMaterial
        map={texture}
        emissive="#ffffff"
        emissiveMap={texture}
        emissiveIntensity={gold ? 0.5 : 0.15}
      />
    </mesh>
  )
}

const NUMBER = { width: 128, height: 64 }
const TITLE = { width: 1024, height: 128 }

function Wheel({ parts }) {
  const wheel = useRef(null)
  const cabins = useRef([])
  useFrame((_, delta) => {
    wheel.current.rotation.z += Math.min(delta, 0.05) * 0.06
    // the cabins hang straight down whatever the wheel does
    for (const cabin of cabins.current) if (cabin) cabin.rotation.z = -wheel.current.rotation.z
  })
  return (
    <group position={WHEEL.position}>
      <mesh geometry={parts.wheelLegs} material={parts.painted} />
      <group ref={wheel}>
        <mesh geometry={parts.wheel} material={parts.painted} />
        <mesh geometry={parts.wheelBulbs} material={parts.bulbs} />
        {CABINS.map((angle, i) => (
          <mesh
            key={angle}
            ref={(cabin) => {
              cabins.current[i] = cabin
            }}
            geometry={parts.cabin}
            material={parts.painted}
            position={[Math.cos(angle) * WHEEL.radius, Math.sin(angle) * WHEEL.radius, 0]}
          />
        ))}
      </group>
    </group>
  )
}

function Fair({ parts, title }) {
  const groups = useRef([])
  useFrame(({ clock }) => {
    groups.current.forEach((material, i) => {
      const glow = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 2 + i * Math.PI)
      material?.color.set('#ffcf85').multiplyScalar(0.55 + glow * 0.75)
    })
  })
  return (
    <>
      <mesh geometry={parts.dusk} material={parts.sky} renderOrder={-1} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#8f7a4c" roughness={1} />
      </mesh>
      <mesh geometry={parts.fair} material={parts.painted} castShadow receiveShadow />
      {[parts.even, parts.odd].map((geometry, i) => (
        <mesh key={geometry.uuid} geometry={geometry}>
          <meshBasicMaterial
            ref={(material) => {
              groups.current[i] = material
            }}
            toneMapped={false}
            fog={false}
          />
        </mesh>
      ))}
      <Wheel parts={parts} />
      <Sign text={title} position={[0, 6.1, BACK + 0.1]} size={[13, 1.625]} pixels={TITLE} gold />
      {[10, 20, 30].map((distance) => (
        <Sign
          key={distance}
          text={`${distance} m`}
          position={[-SIDE + 0.55, 1.7, -distance]}
          rotation={[0, 0.5, 0]}
          size={[1, 0.5]}
          pixels={NUMBER}
        />
      ))}
    </>
  )
}

// keep(name, object) hands the pieces that change every frame to the scene
function Figure({ geometry, keep }) {
  return (
    <group ref={(group) => keep('group', group)}>
      <group ref={(tin) => keep('tin', tin)} position={[0, PIVOT, 0]}>
        <mesh geometry={geometry} position={[0, -PIVOT, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            ref={(material) => keep('material', material)}
            vertexColors
            roughness={0.45}
            metalness={0.1}
            emissive="#ffffff"
            emissiveIntensity={0}
          />
        </mesh>
      </group>
      {/* the assist zone, faced towards the player who stands at the origin */}
      <group ref={(zone) => keep('zone', zone)} position={[0, BODY.chest, 0]}>
        <mesh>
          <ringGeometry args={[0.94, 1, 48]} />
          <meshBasicMaterial
            ref={(material) => keep('zoneMaterial', material)}
            color={ZONE}
            transparent
            opacity={0.4}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  )
}

function Gun({ gunRef, flashRef }) {
  return (
    <group ref={gunRef}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.05, 0.07, 0.36]} />
        <meshStandardMaterial color="#7a4a2b" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.005, -0.26]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.18]} />
        <meshStandardMaterial color="#c79a4b" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0, -0.07, 0.07]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.035, 0.1, 0.045]} />
        <meshStandardMaterial color="#4d2f1d" />
      </mesh>
      {[
        [0.022, 0.04, 0.05],
        [0.006, 0.026, -0.335],
      ].map(([width, y, z]) => (
        <mesh key={z} position={[0, y, z]}>
          <boxGeometry args={[width, 0.022, 0.012]} />
          <meshStandardMaterial color="#c79a4b" roughness={0.35} metalness={0.4} />
        </mesh>
      ))}
      <mesh ref={flashRef} position={[0, 0.005, -0.37]} visible={false}>
        <circleGeometry args={[0.028, 9]} />
        <meshBasicMaterial color="#ffd27a" transparent opacity={0.9} toneMapped={false} />
      </mesh>
    </group>
  )
}

// the crosshair is a page element in the middle of the canvas, so it stays sharp
function useCrosshair(className, markerClassName) {
  const gl = useThree((state) => state.gl)
  const ref = useRef(null)
  useEffect(() => {
    const element = document.createElement('div')
    element.className = className
    const marker = document.createElement('span')
    marker.className = markerClassName
    element.append(marker)
    gl.domElement.parentNode.appendChild(element)
    ref.current = { element, marker }
    return () => element.remove()
  }, [gl, className, markerClassName])
  return ref
}

function AimAssistScene({
  settingsRef,
  mode,
  showZones,
  resetKey,
  onTakeOver,
  onLeave,
  onStats,
  title,
  classes,
}) {
  // the viewer sends pointer events to the element around the canvas, not the canvas itself
  const surface = useThree((state) => state.events.connected ?? state.gl.domElement)
  const aim = useMemo(() => createAim(), [])
  const bot = useMemo(() => createBot(), [])
  const manual = useManualInput(mode === 'you', surface, onTakeOver, onLeave)
  const crosshair = useCrosshair(classes.crosshair, classes.marker)
  const parts = useMemo(() => {
    const [even, odd] = createBulbs()
    return {
      painted: new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: DoubleSide }),
      sky: new MeshBasicMaterial({
        vertexColors: true,
        side: BackSide,
        fog: false,
        depthWrite: false,
      }),
      bulbs: new MeshBasicMaterial({ color: '#ffd89a', fog: false, toneMapped: false }),
      fair: createFair(),
      dusk: createDusk(),
      wheel: createWheel(),
      wheelLegs: createWheelLegs(),
      wheelBulbs: createWheelBulbs(),
      cabin: createCabin(),
      even,
      odd,
    }
  }, [])
  useDispose(parts)
  const figures = useMemo(() => createFigures(), [])
  useDispose(figures)
  const dummies = useRef(TARGETS.map(() => ({})))
  const gunRef = useRef(null)
  const flashRef = useRef(null)
  const flashes = useRef(TARGETS.map(() => 0))
  const knocks = useRef(TARGETS.map(() => 0))
  const recoil = useRef(0)
  const muzzle = useRef(0)
  const reported = useRef(0)

  const sun = useRef(null)

  // the target isn't part of the scene, so three wouldn't move it by itself
  useEffect(() => {
    const { target } = sun.current
    target.position.set(0, 0, -20)
    target.updateMatrixWorld()
  }, [])
  useEffect(() => aim.resetStats(), [aim, resetKey, mode])

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05)
    const input = mode === 'you' ? manual.read(dt) : bot.step(dt, aim.state)
    const state = aim.step(dt, input, settingsRef.current)

    camera.rotation.order = 'YXZ'
    camera.position.set(0, EYE, 0)
    camera.rotation.set(state.pitch, -state.yaw, 0)
    camera.fov = MathUtils.lerp(FOV, ADS_FOV, state.zoom)
    camera.updateProjectionMatrix()

    for (const shot of state.shots) {
      recoil.current = 1
      muzzle.current = 0.04
      if (shot.target !== -1) {
        flashes.current[shot.target] = FLASH_TIME
        knocks.current[shot.target] = 1
        const marker = crosshair.current?.marker
        // restart the hit marker's animation
        marker?.classList.remove(classes.show)
        void marker?.offsetWidth
        marker?.classList.add(classes.show)
      }
    }

    state.targets.forEach((info, i) => {
      const dummy = dummies.current[i]
      if (!dummy.group) return
      dummy.group.position.set(info.x, 0, TARGETS[i].z)
      flashes.current[i] = Math.max(0, flashes.current[i] - dt)
      dummy.material.emissiveIntensity = flashes.current[i] > 0 ? 0.45 : 0
      // tin rocks back when a cork hits it; the hitbox stays where it was
      knocks.current[i] *= Math.exp(-dt * 7)
      dummy.tin.rotation.x = -0.16 * knocks.current[i]
      dummy.zone.visible = showZones
      dummy.zone.lookAt(camera.position)
      dummy.zone.scale.setScalar(bubbleAngle(info.distance) * info.distance)
      dummy.zoneMaterial.opacity = 0.25 + info.inside * 0.6
    })

    crosshair.current?.element.classList.toggle(classes.onTarget, state.hit !== -1)

    // the gun sits low and right from the hip and moves to the centre when aiming
    recoil.current = Math.max(0, recoil.current - dt * 14)
    muzzle.current -= dt
    const gun = gunRef.current
    gun.position.copy(camera.position)
    gun.quaternion.copy(camera.quaternion)
    gun.translateX(MathUtils.lerp(0.22, 0, state.zoom))
    gun.translateY(MathUtils.lerp(-0.22, -0.16, state.zoom))
    gun.translateZ(MathUtils.lerp(-0.62, -0.55, state.zoom) + recoil.current * 0.03)
    flashRef.current.visible = muzzle.current > 0
    flashRef.current.rotation.z = Math.random() * Math.PI

    reported.current -= dt
    if (reported.current <= 0) {
      reported.current = 0.25
      onStats(state.stats)
    }
  })

  return (
    <>
      <fog attach="fog" args={['#b98088', 45, 190]} />
      <hemisphereLight args={['#c3c9ee', '#b98d62', 2.3]} />
      <directionalLight
        ref={sun}
        position={[-14, 17, 4]}
        color="#ffd2a0"
        intensity={3}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.04}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-far={70}
      />
      <Fair parts={parts} title={title} />
      {TARGETS.map((target, i) => (
        <Figure
          key={target.z}
          geometry={figures[i]}
          keep={(name, object) => {
            dummies.current[i][name] = object
          }}
        />
      ))}
      <Gun gunRef={gunRef} flashRef={flashRef} />
    </>
  )
}

export default AimAssistScene
