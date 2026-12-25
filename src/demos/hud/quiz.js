import { useEffect, useState } from 'react'
import { createMission } from './mission.js'

export const TESTED = ['world', 'dynamic', 'full']
export const CHOICES = { health: [20, 45, 70, 95], ammo: [2, 5, 8, 11] }
const ROUNDS = 2 // for each level
const READY = 1300
const LOOK = 1000

const pick = (list) => list[Math.floor(Math.random() * list.length)]
const shuffle = (list) =>
  list
    .map((value) => [Math.random(), value])
    .sort(([a], [b]) => a - b)
    .map(([, value]) => value)

// a frozen moment in the middle of a fight, with a random amount of everything
function createMoment() {
  const mission = createMission()
  const { player } = mission
  mission.time = 20 + Math.random() * 9
  Object.assign(player, {
    z: -4 - Math.random() * 36,
    health: pick(CHOICES.health),
    ammo: pick(CHOICES.ammo),
    spare: 10 + Math.floor(Math.random() * 30),
    aiming: true,
    aim: { x: -0.12 + Math.random() * 0.2, y: -0.08 },
  })
  mission.changed = { health: mission.time, ammo: mission.time, fight: mission.time, goal: 0 }
  mission.enemies = [3.5, 5.5, 8].map((away, i) => ({
    id: i / 3,
    x: Math.random() * 2.4 - 1.2,
    z: player.z - away,
    health: 35 + Math.random() * 65,
    state: 'walk',
    since: 1,
    hurt: 1,
    pace: 2,
  }))
  return mission
}

export function useQuiz(gameRef) {
  const [quiz, setQuiz] = useState(null)
  const [results, setResults] = useState({})
  const stage = quiz?.stage
  const round = quiz?.round

  useEffect(() => {
    if (stage !== 'ready' && stage !== 'look') return
    const next = stage === 'ready' ? 'look' : 'health'
    const timer = setTimeout(
      () => setQuiz((now) => now && { ...now, stage: next }),
      stage === 'ready' ? READY : LOOK,
    )
    return () => clearTimeout(timer)
  }, [stage, round])

  const stop = () => {
    Object.assign(gameRef.current, { mission: createMission(), paused: false })
    setQuiz(null)
  }
  const start = () => {
    const order = shuffle(Array.from({ length: ROUNDS }, () => TESTED).flat())
    Object.assign(gameRef.current, { mission: createMoment(), paused: true })
    setResults({})
    setQuiz({ stage: 'ready', round: 0, order })
  }
  const answer = (value) => {
    const { mission } = gameRef.current
    const right = mission.player[stage] === value
    const level = quiz.order[round]
    setResults((now) => {
      const { hits = 0, total = 0 } = now[level] ?? {}
      return { ...now, [level]: { hits: hits + right, total: total + 1 } }
    })
    if (stage === 'health') setQuiz({ ...quiz, stage: 'ammo' })
    else if (round + 1 === quiz.order.length) stop()
    else {
      gameRef.current.mission = createMoment()
      setQuiz({ ...quiz, stage: 'ready', round: round + 1 })
    }
  }

  return { quiz, results, start, stop, answer }
}
