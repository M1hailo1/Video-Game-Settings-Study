import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  DoubleSide,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Matrix4,
  Quaternion,
  Vector3,
} from 'three'
import { useDispose } from '../volumetrics/shapes.js'
import { cameraFrame, LOOP, SLAMS } from './choreography.js'
import {
  CENTRE,
  createGrass,
  createNight,
  createPetals,
  createScenery,
  HAZE,
  LANTERNS,
  MOON,
  moveGrass,
  slamAt,
} from './field.js'
import { createDebris, createFighter } from './fighters.js'
import MotionBlur from './MotionBlur.jsx'
import { bladeLine, SPARKS } from './rig.js'
import { FIXED_VIEW, FOLLOW_VIEW } from './views.js'

const UP = new Vector3(0, 1, 0)
const ONE = new Vector3(1, 1, 1)

function frameMatrix(time, follow) {
  if (!follow) return new Matrix4()
  const { x, z, yaw } = cameraFrame(time)
  return new Matrix4().compose(
    new Vector3(x, 0, z),
    new Quaternion().setFromAxisAngle(UP, yaw),
    ONE,
  )
}

// t above 1 goes past the second one
function between(from, to, t) {
  const [a, b] = [from, to].map((matrix) => {
    const parts = [new Vector3(), new Quaternion(), new Vector3()]
    matrix.decompose(...parts)
    return parts
  })
  return new Matrix4().compose(a[0].lerp(b[0], t), a[1].slerp(b[1], t), ONE)
}

// where the boss's sword goes into the ground
const slams = SLAMS.map((time) => {
  const { start, direction, length } = bladeLine('boss', time)
  return { time, spot: start.addScaledVector(direction, length).setY(0.05) }
})

function createFight() {
  const actors = [
    createFighter('warrior'),
    createFighter('boss'),
    createDebris(SPARKS, {
      color: '#ffc46b',
      size: 0.05,
      speed: 7,
      gravity: 7,
      up: -0.3,
      spread: 1.6,
    }),
    createDebris(slams, {
      color: '#4a4a3a',
      size: 0.16,
      speed: 5.5,
      gravity: 9,
      up: 0.4,
      spread: 1.3,
    }),
  ]
  const petals = createPetals()
  return {
    roots: [...actors, petals].map(({ root }) => root),
    update: (clock) => {
      const time = clock % LOOP
      actors.forEach((actor) => actor.update(time))
      petals.update(clock)
    },
    remember: (before, now, save) => {
      actors.forEach((actor) => actor.remember(((before % LOOP) + LOOP) % LOOP, save, now % LOOP))
      petals.remember(before, save, now)
    },
    dispose: () => [...actors, petals].forEach((actor) => actor.dispose()),
  }
}

function MotionBlurScene({
  blur,
  motionRef,
  speed = 1,
  driver = false,
  follow = false,
  sizeRef,
  memoryRef,
}) {
  const camera = useThree((state) => state.camera)
  const controls = useThree((state) => state.controls)
  const flash = useRef(null)
  const moon = useRef(null)
  const seen = useRef({ frame: new Matrix4(), relative: null })

  const parts = useMemo(
    () => ({
      fight: createFight(),
      grass: createGrass(),
      night: createNight(),
      painted: new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }),
      glow: new MeshBasicMaterial({ color: '#ff9a3c' }),
      ...createScenery(),
    }),
    [],
  )
  useDispose(parts)

  useEffect(() => {
    const { target } = moon.current
    target.position.set(...CENTRE)
    target.updateMatrixWorld()
  }, [])

  // the chosen view, placed in the frame that moves with the fight
  useEffect(() => {
    if (!driver || !controls) return
    const frame = frameMatrix(motionRef.current, follow)
    const view = follow ? FOLLOW_VIEW : FIXED_VIEW
    camera.position.set(...view.position).applyMatrix4(frame)
    controls.target.set(...view.target).applyMatrix4(frame)
    controls.update()
    controls.saveState()
    seen.current = { frame, relative: null }
  }, [driver, follow, controls, camera, motionRef])

  const grass = useRef(null)
  useEffect(() => {
    grass.current = parts.grass.uniforms
  }, [parts])

  useFrame((_, delta) => {
    if (driver) {
      motionRef.current += Math.min(delta, 0.05) * speed
      if (follow && controls) {
        const frame = frameMatrix(motionRef.current, true)
        const change = frame.clone().multiply(seen.current.frame.clone().invert())
        camera.position.applyMatrix4(change)
        camera.quaternion.premultiply(new Quaternion().setFromRotationMatrix(change))
        // moving the saved view too makes "Reset view" return to the warrior
        for (const point of [controls.target, controls.target0, controls.position0]) {
          point.applyMatrix4(change)
        }
        seen.current.frame = frame
      }
    }
    const clock = motionRef.current
    const time = clock % LOOP
    parts.fight.update(clock)
    moveGrass(grass.current, time, clock)
    const slam = slams.find((item) => item.time === slamAt(time))
    if (slam) grass.current.blow.value.set(slam.spot.x, slam.spot.z, time - slam.time)

    const spark = SPARKS.findLast((item) => item.time <= time)
    const age = spark ? time - spark.time : 1
    if (spark) flash.current.position.copy(spark.spot)
    flash.current.intensity = 26 * Math.max(0, 1 - age / 0.16) ** 2
  })

  // The previous frame is worked out instead of remembered: the fight is drawn as it was one frame
  // ago at full speed. That way the blur is just as long in slow motion, and stays when time stops.
  const history = useCallback(
    (pipeline, view, interval, stretch) => {
      const now = motionRef.current
      const before = now - interval
      const { previous } = pipeline
      parts.fight.remember(before, now, (mesh, matrix) => {
        if (!previous.has(mesh)) previous.set(mesh, new Matrix4())
        previous.get(mesh).copy(matrix)
      })
      view.updateMatrixWorld()
      const relative = frameMatrix(now, follow).invert().multiply(view.matrixWorld)
      const last = between(relative, seen.current.relative ?? relative, stretch)
      pipeline.previousViewProjection
        .copy(frameMatrix(before, follow).multiply(last))
        .invert()
        .premultiply(view.projectionMatrix)
      seen.current.relative = relative
    },
    [motionRef, parts, follow],
  )

  return (
    <>
      <color attach="background" args={['#0a1226']} />
      <fog attach="fog" args={[HAZE, 26, 260]} />
      <hemisphereLight args={['#9db6e2', '#3c4a48', 2.1]} />
      <directionalLight
        ref={moon}
        position={MOON.clone()
          .multiplyScalar(34)
          .add(new Vector3(...CENTRE))}
        color="#cfe0ff"
        intensity={3.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-normalBias={0.03}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={5}
        shadow-camera-far={65}
      />
      {/* a weak light from the other side, so nobody is only a silhouette */}
      <directionalLight position={[12, 8, 20]} color="#ffdcb8" intensity={2} />
      <pointLight ref={flash} color="#ffb765" intensity={0} distance={7} />
      {LANTERNS.map(([x, z]) => (
        <pointLight key={x} position={[x, 1.35, z]} color="#ff9c48" intensity={14} distance={9} />
      ))}

      <primitive object={parts.night.mesh} />
      <mesh geometry={parts.far}>
        <meshBasicMaterial vertexColors side={DoubleSide} fog={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[240, 48]} />
        <meshStandardMaterial color="#303c33" roughness={1} />
      </mesh>
      <mesh geometry={parts.solid} material={parts.painted} castShadow receiveShadow />
      <mesh geometry={parts.leaves} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          side={DoubleSide}
          shadowSide={DoubleSide}
          roughness={0.9}
        />
      </mesh>
      <mesh geometry={parts.lights} material={parts.glow} />
      <primitive object={parts.grass.mesh} />
      {parts.fight.roots.map((root) => (
        <primitive key={root.uuid} object={root} />
      ))}

      <MotionBlur
        {...blur}
        history={driver ? history : undefined}
        sizeRef={sizeRef}
        memoryRef={memoryRef}
      />
    </>
  )
}

export default MotionBlurScene
