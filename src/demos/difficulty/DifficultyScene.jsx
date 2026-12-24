import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { useControls } from './controls.js'
import Desert from './Desert.jsx'
import { createFight, ENEMIES, isOver, PARRY, playBot, step, STEP } from './fight.js'
import Fighter from './Fighter.jsx'

const UPDATE_EVERY = 0.1
const REST_ARM = -0.75
const RAISED = -2.75
const RULE_COLORS = { attack: '#ff4a3d', queue: '#ffc247', rest: '#8d93a3', open: '#4fd1c5' }

const mix = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t))

function ruleOf({ state, rest }) {
  if (state === 'approach' || state === 'warning') return 'attack'
  if (state === 'stagger') return 'open'
  return state === 'wait' && rest <= 0 ? 'queue' : 'rest'
}

// legs, cloak and the red flash that everyone shares
function pose(parts, person, time) {
  parts.group.position.set(person.x, 0, person.z)
  parts.body.rotation.y = person.angle
  const swing = Math.sin(time * 10) * Math.min(0.65, person.speed * 0.2)
  parts.leftLeg.rotation.x = swing
  parts.rightLeg.rotation.x = -swing
  parts.leftArm.rotation.x = -0.35 - swing * 0.5
  const flash = Math.max(0, 1 - person.hurt / 0.25)
  parts.cloth.emissive.setRGB(flash, flash * 0.12, flash * 0.08)
}

function playerArm({ action, since }) {
  if (action === 'parry') return -1.55
  if (action !== 'attack') return REST_ARM
  if (since < 0.12) return mix(REST_ARM, RAISED, since / 0.12)
  return since < 0.22
    ? mix(RAISED, -0.5, (since - 0.12) / 0.1)
    : mix(-0.5, REST_ARM, (since - 0.22) / 0.2)
}

function enemyArm({ state, since }) {
  if (state === 'warning') return mix(REST_ARM, RAISED, since / 0.2)
  if (state === 'recover') return mix(RAISED, -0.45, since / 0.1)
  return state === 'stagger' ? -0.1 : REST_ARM
}

function DifficultyScene({ gameRef, player, showRules, onUpdate, onTakeOver, onLeave }) {
  const element = useThree((state) => state.events.connected ?? state.gl.domElement)
  const controls = useControls(player === 'you', element, onTakeOver, onLeave)
  const heroRef = useRef({})
  const shieldRef = useRef(null)
  const enemiesRef = useRef(Array.from({ length: ENEMIES }, () => ({})))
  const left = useRef(0)
  const sinceUpdate = useRef(0)

  useEffect(() => {
    left.current = 0
  }, [player])

  useFrame(({ camera }, delta) => {
    const game = gameRef.current
    left.current = Math.min(left.current + delta, 0.1)
    while (left.current >= STEP) {
      left.current -= STEP
      const { fight } = game
      const input =
        player === 'you'
          ? controls.read(STEP, Boolean(fight.player.action))
          : playBot(fight, player)
      step(fight, input)
      if (fight.result && !fight.counted) {
        fight.counted = true
        game[fight.result]++
      }
      if (isOver(fight)) game.fight = createFight(game.rules, Math.random, fight.adaptive)
    }

    const { fight } = game
    const { player: hero, time } = fight
    const parts = heroRef.current
    pose(parts, hero, time)
    parts.rightArm.rotation.x = playerArm(hero)
    parts.body.rotation.x = 0
    if (fight.result === 'lost') parts.body.rotation.x = -mix(0, Math.PI / 2, fight.ended / 0.5)
    parts.body.position.y = fight.result === 'lost' ? mix(0, 0.2, fight.ended / 0.5) : 0
    const guard = hero.action === 'parry' ? 1 - hero.since / PARRY.window : 0
    shieldRef.current.visible = guard > 0
    shieldRef.current.position.set(hero.x, 1, hero.z)
    shieldRef.current.material.opacity = 0.18 + 0.3 * guard

    fight.enemies.forEach((enemy, i) => {
      const pieces = enemiesRef.current[i]
      const dead = enemy.state === 'dead'
      pose(pieces, enemy, time + i)
      pieces.rightArm.rotation.x = enemyArm(enemy)
      const fall = dead ? mix(0, 1, enemy.since / 0.45) : 0
      const sway = enemy.state === 'stagger' ? -0.28 + Math.sin(enemy.since * 9) * 0.08 : 0
      pieces.body.rotation.x = sway - fall * (Math.PI / 2)
      pieces.body.position.y = fall * 0.2 - (dead ? Math.max(0, enemy.since - 1.2) * 0.35 : 0)
      pieces.group.visible = !dead || enemy.since < 3
      pieces.bar.visible = !dead
      pieces.health.scale.x = Math.max(0.001, enemy.health / enemy.full)
      // the knife lights up while it's raised: this much every player gets to see
      pieces.knife.emissiveIntensity = enemy.state === 'warning' ? 1.6 : 0.15

      pieces.rule.visible = showRules && !dead
      pieces.ring.color.set(RULE_COLORS[ruleOf(enemy)])
      const progress =
        enemy.state === 'warning' ? enemy.since / (enemy.warning ?? fight.rules.warning) : 0
      pieces.fill.visible = progress > 0
      pieces.fill.scale.setScalar(Math.max(0.001, Math.min(1, progress)))
    })

    const follow = 1 - Math.exp(-delta * 2.5)
    camera.position.x += (hero.x * 0.45 - camera.position.x) * follow
    camera.position.z += (9.6 + hero.z * 0.35 - camera.position.z) * follow
    camera.lookAt(camera.position.x * 0.9, 1.15, camera.position.z - 9.6)

    sinceUpdate.current += delta
    if (sinceUpdate.current < UPDATE_EVERY) return
    sinceUpdate.current = 0
    onUpdate({
      health: hero.health,
      result: fight.result,
      time,
      hits: fight.hits,
      parries: fight.parries,
      won: game.won,
      lost: game.lost,
      adaptive: fight.adaptive,
      rules: fight.rules,
    })
  })

  return (
    <>
      <Desert />
      <Fighter
        cloth="#3d4a52"
        dark="#2a3036"
        sash="#4fd1c5"
        keep={(name, object) => {
          if (object) heroRef.current[name] = object
        }}
      />
      <mesh ref={shieldRef} visible={false}>
        <sphereGeometry args={[1.05, 32, 20]} />
        <meshBasicMaterial color="#79b8ff" transparent depthWrite={false} />
      </mesh>
      {Array.from({ length: ENEMIES }, (_, i) => (
        <Fighter
          key={i}
          cloth={['#7c3325', '#6b2c2c', '#85402a', '#5f2a2a'][i]}
          dark="#33211d"
          sash="#c99a4a"
          bar
          rule
          keep={(name, object) => {
            if (object) enemiesRef.current[i][name] = object
          }}
        />
      ))}
    </>
  )
}

export default DifficultyScene
