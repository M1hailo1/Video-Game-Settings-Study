import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, DoubleSide, MathUtils, SRGBColorSpace } from 'three'
import { ADS_FOV, BODY, bubbleAngle, createAim, createBot, EYE, FOV, TARGETS } from './assist.js'
import { useManualInput } from './input.js'

const DUMMY = '#e2793a'
const ZONE = '#4fd1c5'
const FLASH_TIME = 0.08

function numberTexture(text) {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f2ead8'
  ctx.fillRect(0, 0, 128, 64)
  ctx.fillStyle = '#2b2620'
  ctx.font = 'bold 40px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 64, 34)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function DistanceSign({ z }) {
  const texture = useMemo(() => numberTexture(`${-z} m`), [z])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <group position={[-9.2, 0, z]}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.08, 1, 0.08]} />
        <meshStandardMaterial color="#5b4a36" />
      </mesh>
      <mesh position={[0, 1.1, 0]} rotation={[0, 0.5, 0]}>
        <planeGeometry args={[1, 0.5]} />
        <meshStandardMaterial map={texture} side={DoubleSide} />
      </mesh>
    </group>
  )
}

function Range() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#b49f78" />
      </mesh>
      {/* lane lines every 10 m */}
      {[-10, -20, -30, -40].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, z]}>
          <planeGeometry args={[19, 0.12]} />
          <meshStandardMaterial color="#e8e0cc" />
        </mesh>
      ))}
      {[10, 20, 30].map((d) => (
        <DistanceSign key={d} z={-d} />
      ))}
      {/* side walls and the earth bank behind the targets */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 10, 1.2, -22]}>
          <boxGeometry args={[0.3, 2.4, 40]} />
          <meshStandardMaterial color="#8a6d4b" />
        </mesh>
      ))}
      <mesh position={[0, 2.5, -44]}>
        <boxGeometry args={[40, 5, 4]} />
        <meshStandardMaterial color="#7b6548" />
      </mesh>
      {/* the shooting bench, just below the view */}
      <mesh position={[0, 0.9, -1.1]}>
        <boxGeometry args={[2.4, 0.08, 0.7]} />
        <meshStandardMaterial color="#6e5236" />
      </mesh>
      <mesh position={[0, 0.45, -1.1]}>
        <boxGeometry args={[2.2, 0.9, 0.5]} />
        <meshStandardMaterial color="#5a4330" />
      </mesh>
    </>
  )
}

// keep(name, object) hands the pieces that change every frame to the scene
function Dummy({ keep }) {
  return (
    <group ref={(group) => keep('group', group)}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.45, 24]} />
        <meshBasicMaterial color="#000" transparent opacity={0.25} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.5]} />
        <meshStandardMaterial color="#555" />
      </mesh>
      <mesh position={[0, 1.08, 0]}>
        <capsuleGeometry args={[BODY.halfWidth - 0.02, 0.62, 4, 12]} />
        <meshStandardMaterial
          ref={(material) => keep('material', material)}
          color={DUMMY}
          emissive="#ffffff"
          emissiveIntensity={0}
        />
      </mesh>
      <mesh position={[0, 1.7, 0]}>
        <sphereGeometry args={[0.15, 16, 12]} />
        <meshStandardMaterial color={DUMMY} />
      </mesh>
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
        <meshStandardMaterial color="#4a505a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.005, -0.26]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.18]} />
        <meshStandardMaterial color="#1d1f23" />
      </mesh>
      <mesh position={[0, -0.07, 0.07]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.035, 0.1, 0.045]} />
        <meshStandardMaterial color="#3b3027" />
      </mesh>
      <mesh position={[0, 0.055, 0.02]}>
        <boxGeometry args={[0.02, 0.04, 0.05]} />
        <meshStandardMaterial color="#1d1f23" />
      </mesh>
      <mesh ref={flashRef} position={[0, 0.005, -0.37]} visible={false}>
        <planeGeometry args={[0.09, 0.09]} />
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
  classes,
}) {
  // the viewer sends pointer events to the element around the canvas, not the canvas itself
  const surface = useThree((state) => state.events.connected ?? state.gl.domElement)
  const aim = useMemo(() => createAim(), [])
  const bot = useMemo(() => createBot(), [])
  const manual = useManualInput(mode === 'you', surface, onTakeOver, onLeave)
  const crosshair = useCrosshair(classes.crosshair, classes.marker)
  const dummies = useRef(TARGETS.map(() => ({})))
  const gunRef = useRef(null)
  const flashRef = useRef(null)
  const flashes = useRef(TARGETS.map(() => 0))
  const recoil = useRef(0)
  const muzzle = useRef(0)
  const reported = useRef(0)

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
      dummy.material.emissiveIntensity = flashes.current[i] > 0 ? 0.8 : 0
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
      <color attach="background" args={['#a9c8e2']} />
      <fog attach="fog" args={['#a9c8e2', 40, 120]} />
      <hemisphereLight args={['#dbe9f5', '#7a6a50', 1.4]} />
      <directionalLight position={[8, 14, 6]} intensity={2} />
      <Range />
      {TARGETS.map((target, i) => (
        <Dummy
          key={target.z}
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
