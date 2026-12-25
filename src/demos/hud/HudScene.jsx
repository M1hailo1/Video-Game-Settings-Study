import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CanvasTexture, Color, SRGBColorSpace, Vector3 } from 'three'
import { useControls } from './controls.js'
import { drawHologram, drawHud, drawMap, ELEMENTS, healthColor, wanted } from './draw.js'
import Engineer, { SEGMENTS } from './Engineer.jsx'
import {
  alive,
  cameraOf,
  createMission,
  goalZ,
  MISSION,
  MODULE,
  pathX,
  playBot,
  STEP,
  step,
} from './mission.js'
import Mutant from './Mutant.jsx'
import Ship from './Ship.jsx'

const MUTANTS = 9
const DASHES = 22
const DARK = new Color('#1d2427')
const hudVertex =
  'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
const hudFragment =
  'uniform sampler2D map; varying vec2 vUv; void main() { gl_FragColor = texture2D(map, vUv); }'

function createSurface(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const texture = new CanvasTexture(canvas)
  texture.generateMipmaps = false
  texture.minFilter = texture.magFilter
  return { canvas, ctx: canvas.getContext('2d'), texture }
}

function createSurfaces() {
  const probe = document.createElement('canvas')
  probe.width = 160
  probe.height = 90
  const surfaces = {
    screen: createSurface(16, 16),
    ammo: createSurface(256, 256),
    map: createSurface(256, 256),
  }
  surfaces.ammo.texture.colorSpace = surfaces.map.texture.colorSpace = SRGBColorSpace
  return { ...surfaces, probe: probe.getContext('2d', { willReadFrequently: true }) }
}

function fitScreen({ screen }, width, height) {
  if (screen.canvas.width === width && screen.canvas.height === height) return
  screen.canvas.width = width
  screen.canvas.height = height
  // a texture can't change size once it's on the graphics card
  screen.texture.dispose()
}

const upload = (...list) => {
  for (const { texture } of list) texture.needsUpdate = true
}

// how much of the screen has something drawn over it
function coverage({ screen, probe }) {
  probe.clearRect(0, 0, 160, 90)
  probe.drawImage(screen.canvas, 0, 0, 160, 90)
  const { data } = probe.getImageData(0, 0, 160, 90)
  let covered = 0
  for (let i = 3; i < data.length; i += 4) if (data[i] > 25) covered++
  return covered / (data.length / 4)
}

function poseLegs(parts, speed, time) {
  const swing = Math.sin(time * 9) * Math.min(0.6, speed * 0.24)
  parts.leftLeg.rotation.x = swing
  parts.rightLeg.rotation.x = -swing
}

function poseEngineer(parts, mission, world, elements, surfaces) {
  const { player, time, dead } = mission
  parts.group.position.set(player.x, 0, player.z)
  parts.group.rotation.x = 0
  poseLegs(parts, player.speed, time)
  const fall = Math.min(1, dead / 0.6)
  parts.body.rotation.x = (fall * Math.PI) / 2
  parts.body.position.y = fall * 0.25
  parts.leftArm.rotation.x = player.aiming ? 0.9 : Math.sin(time * 9) * player.speed * 0.12
  parts.weapon.visible = !fall
  const eye = cameraOf(player)
  const reach = 9
  parts.weapon.lookAt(eye.x + player.aim.x * reach, eye.y + player.aim.y * reach, eye.z - reach)
  // lookAt turns +z to the target, the weapon points the other way
  parts.weapon.rotateY(Math.PI)
  const lowered = player.reload > 0 ? 0.5 : player.aiming ? 0 : 0.22
  parts.weapon.rotateX(-lowered + player.cooldown * 0.35)

  const lit = Math.ceil((player.health / 100) * SEGMENTS)
  for (let i = 0; i < SEGMENTS; i++) {
    const { color } = parts[`spine${i}`].material
    if (world && elements.health && i < lit) color.set(healthColor(player.health))
    else color.copy(DARK)
  }
  parts.hologram.visible = world && elements.ammo
  parts.mapHologram.visible = world && elements.map && !fall
  for (const [name, surface] of [
    ['hologram', surfaces.ammo],
    ['mapHologram', surfaces.map],
  ]) {
    const { material } = parts[name]
    if (material.map === surface.texture) continue
    material.map = surface.texture
    material.needsUpdate = true
  }
}

function poseMutant(parts, enemy, player, time, wounds) {
  parts.group.visible = Boolean(enemy)
  if (!enemy) return
  parts.group.position.set(enemy.x, 0, enemy.z)
  parts.group.rotation.y = Math.atan2(player.x - enemy.x, player.z - enemy.z)
  const dead = enemy.state === 'dead'
  const beat = time * 1.1 + enemy.id * 9
  poseLegs(parts, enemy.state === 'walk' ? enemy.pace : 0, beat)
  const fall = dead ? Math.min(1, enemy.since / 0.4) : 0
  parts.body.rotation.x = -fall * 1.5
  parts.body.position.y = fall * 0.16 - (dead ? Math.max(0, enemy.since - 1.6) * 0.3 : 0)
  parts.body.rotation.z = Math.sin(beat * 4.5) * 0.09
  const strike = enemy.state === 'strike' ? Math.sin(Math.min(1, enemy.since / 0.6) * Math.PI) : 0
  parts.leftArm.rotation.x = strike * 1.3 + Math.sin(beat * 5) * 0.14
  parts.rightArm.rotation.x = strike * 1.5 - Math.sin(beat * 5) * 0.14
  const flash = Math.max(0, 1 - enemy.hurt / 0.18)
  parts.flesh.emissiveIntensity = wounds && !dead ? flash * 1.6 + (1 - enemy.health / 100) * 0.7 : 0
}

function placeAim(parts, mission, lasers) {
  const { player, enemies, dead } = mission
  const eye = cameraOf(player)
  let depth = 13
  for (const enemy of enemies) {
    const far = eye.z - enemy.z
    if (enemy.state === 'dead' || far < 2.7 || far > depth) continue
    const side = eye.x + player.aim.x * far - enemy.x
    if (Math.abs(side) < 0.4 && eye.y + player.aim.y * far < 1.9) depth = far - 0.3
  }
  // the ray may reach the floor or a wall first
  if (player.aim.y < 0) depth = Math.min(depth, (eye.y - 0.03) / -player.aim.y)
  if (player.aim.x) {
    depth = Math.min(depth, ((player.aim.x > 0 ? 2.25 : -2.25) - eye.x) / player.aim.x)
  }
  const spot = parts.spot.set(
    eye.x + player.aim.x * depth,
    eye.y + player.aim.y * depth,
    eye.z - depth,
  )
  parts.lasers.visible = lasers && !dead
  parts.lasers.position.copy(spot)
  parts.lasers.scale.setScalar(0.5 + depth * 0.09)

  const start = parts.start.set(player.x + 0.4, 1.36, player.z - 0.75)
  parts.beam.visible = player.cooldown > 0.31
  parts.beam.position.copy(start).add(spot).multiplyScalar(0.5)
  parts.beam.lookAt(spot)
  parts.beam.scale.z = start.distanceTo(spot)
  parts.light.position.copy(start)
  parts.lightTarget.position.copy(spot)
}

function placeWay(parts, mission, visible) {
  const { player, time } = mission
  const first = Math.ceil(-player.z / 0.75) * -0.75
  parts.way.forEach((dash, i) => {
    const z = first - 0.75 * (i + 1)
    dash.visible = visible && z > goalZ(mission)
    dash.position.set(pathX(z), 0.03, z)
    dash.rotation.z = Math.atan2(pathX(z + 0.4) - pathX(z - 0.4), 0.8) * -1
    // a wave of light runs towards the goal
    dash.material.opacity = 0.35 + 0.6 * Math.max(0, Math.sin(time * 5 - i * 0.7))
  })
}

function openDoors(doors, player) {
  for (const [number, leaves] of doors) {
    const away = Math.abs(player.z + (number + 1) * MISSION)
    const open = Math.min(1, Math.max(0, (6.5 - away) / 2))
    for (const side of [-1, 1])
      if (leaves[side]) leaves[side].position.x = side * (0.8 + open * 1.35)
  }
}

// follower = the other side of the comparison, it only shows the game that the main one plays
function HudScene({
  gameRef,
  mode,
  elements,
  opacity,
  labels,
  you = false,
  follower = false,
  onStats,
  onTakeOver,
  onLeave,
}) {
  const element = useThree((state) => state.events.connected ?? state.gl.domElement)
  const controls = useControls(you, element, onTakeOver, onLeave)
  const surfaces = useMemo(() => createSurfaces(), [])
  const uniforms = useMemo(() => ({ map: { value: surfaces.screen.texture } }), [surfaces])
  const [place, setPlace] = useState({ base: 0, goal: 0 })
  const engineer = useRef({})
  const mutants = useRef(Array.from({ length: MUTANTS }, () => ({})))
  const parts = useRef({ way: [], spot: new Vector3(), start: new Vector3() })
  const doors = useRef(new Map())
  const strengths = useRef(Object.fromEntries(ELEMENTS.map((name) => [name, 0])))
  const clock = useRef({ left: 0, sinceStats: 0 })

  useEffect(
    () => () => [surfaces.screen, surfaces.ammo, surfaces.map].forEach((s) => s.texture.dispose()),
    [surfaces],
  )
  useEffect(() => {
    parts.current.light.target = parts.current.lightTarget
  }, [])

  useFrame(({ camera, size, viewport }, delta) => {
    const game = gameRef.current
    if (!follower && !game.paused) {
      const { current } = clock
      current.left = Math.min(current.left + delta, 0.1)
      while (current.left >= STEP) {
        current.left -= STEP
        step(game.mission, you ? controls.read(STEP) : playBot(game.mission))
        if (game.mission.dead > 2.2) game.mission = createMission()
      }
    }
    const { mission } = game
    const { player, time } = mission
    const world = mode === 'world'
    const eye = cameraOf(player)
    camera.position.set(eye.x, eye.y, eye.z)
    camera.rotation.set(0, 0, 0)

    poseEngineer(engineer.current, mission, world, elements, surfaces)
    mutants.current.forEach((mutant, i) =>
      poseMutant(mutant, mission.enemies[i], player, time, world && elements.damage),
    )
    placeAim(parts.current, mission, world && elements.crosshair)
    placeWay(parts.current, mission, world && elements.goal)
    openDoors(doors.current, player)
    const base = Math.floor(-player.z / MODULE)
    parts.current.lamps.position.z = -(base - (base % 2)) * MODULE - MODULE / 2
    if (base !== place.base || mission.goal !== place.goal) setPlace({ base, goal: mission.goal })

    if (world) {
      drawHologram(surfaces.ammo.ctx, 256, mission)
      surfaces.map.ctx.clearRect(0, 0, 256, 256)
      drawMap(surfaces.map.ctx, 256, mission)
      upload(surfaces.ammo, surfaces.map)
    }
    const fade = game.paused || mode !== 'dynamic' ? 1 : Math.min(1, delta * 6)
    for (const name of ELEMENTS) {
      const target = elements[name] && wanted(mode, name, mission) ? 1 : 0
      strengths.current[name] += (target - strengths.current[name]) * fade
    }
    fitScreen(
      surfaces,
      Math.round(size.width * viewport.dpr),
      Math.round(size.height * viewport.dpr),
    )
    const { canvas, ctx } = surfaces.screen
    drawHud(ctx, canvas.width, canvas.height, {
      mission,
      labels,
      strengths: strengths.current,
      opacity,
      dynamic: mode === 'dynamic',
    })
    upload(surfaces.screen)

    clock.current.sinceStats += delta
    if (follower || clock.current.sinceStats < 0.4) return
    clock.current.sinceStats = 0
    onStats({
      covered: coverage(surfaces),
      shown: ELEMENTS.filter((name) => strengths.current[name] > 0.5).length,
      enemies: alive(mission).length,
    })
  })

  const keepPart = (name) => (object) => {
    parts.current[name] = object
  }

  return (
    <>
      <color attach="background" args={['#05080a']} />
      <fog attach="fog" args={['#05080a', 8, 34]} />
      <hemisphereLight args={['#9fc4d4', '#3a2c22', 1.5]} />
      <group ref={keepPart('lamps')}>
        {[1, 0, -1].map((i) => (
          <pointLight
            key={i}
            position={[0, 2.7, i * MODULE * 2]}
            color="#ffcf94"
            intensity={26}
            distance={11}
          />
        ))}
      </group>
      <spotLight
        ref={keepPart('light')}
        castShadow
        color="#e2f6ff"
        intensity={60}
        angle={0.42}
        penumbra={0.6}
        distance={24}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <object3D ref={keepPart('lightTarget')} />
      <Ship
        base={place.base}
        goal={place.goal}
        labels={labels}
        keepDoor={(number, side, object) => {
          const leaves = doors.current.get(number) ?? {}
          leaves[side] = object
          if (leaves[-1] || leaves[1]) doors.current.set(number, leaves)
          else doors.current.delete(number)
        }}
      />
      <Engineer
        keep={(name, object) => {
          engineer.current[name] = object
        }}
      />
      {Array.from({ length: MUTANTS }, (_, i) => (
        <Mutant
          key={i}
          keep={(name, object) => {
            mutants.current[i][name] = object
          }}
        />
      ))}
      {Array.from({ length: DASHES }, (_, i) => (
        <mesh
          key={i}
          ref={(object) => {
            parts.current.way[i] = object
          }}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.07, 0.42]} />
          <meshBasicMaterial color="#8df3ff" transparent toneMapped={false} />
        </mesh>
      ))}
      <group ref={keepPart('lasers')}>
        {[-0.16, 0, 0.16].map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <sphereGeometry args={[0.032, 10, 8]} />
            <meshBasicMaterial color="#6df0ff" toneMapped={false} fog={false} />
          </mesh>
        ))}
      </group>
      <mesh ref={keepPart('beam')}>
        <boxGeometry args={[0.22, 0.018, 1]} />
        <meshBasicMaterial color="#c9fbff" toneMapped={false} />
      </mesh>
      <mesh frustumCulled={false} renderOrder={1000}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={hudVertex}
          fragmentShader={hudFragment}
          transparent
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </>
  )
}

export default HudScene
