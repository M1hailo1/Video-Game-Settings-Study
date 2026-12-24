import { useEffect, useState } from 'react'
import { LEVELS, RULES, simulate, SKILLS } from './fight.js'

const FIGHTS = 200
const SLICE = 5 // ms of work at a time, so the scene keeps running smoothly
const WAIT = 350 // a slider is still moving before that

// the same for everyone, so it's worked out only once
const finished = new Map()

function* fights(key, skill, rules, adaptive) {
  let won = 0
  let time = 0
  let level = adaptive ? 1 : null
  for (let i = 0; i < FIGHTS; i++) {
    const fight = simulate(rules, skill, i * 7919 + 1, level)
    won += fight.won
    time += fight.time
    level = fight.adaptive
    yield
  }
  finished.set(key, { won: won / FIGHTS, time: time / FIGHTS })
}

export const estimateKey = (skill, level, rules) =>
  `${skill}/${level === 'custom' ? Object.values(rules).join() : level}`

// plays every combination of level and skill in the background and fills the table in as it goes
export function useEstimates(level, rules) {
  const [results, setResults] = useState(() => new Map(finished))
  const custom = level === 'custom' ? Object.values(rules).join() : null

  useEffect(() => {
    const [health, damage, attackers, warning, pause] = custom?.split(',').map(Number) ?? []
    const own = { health, damage, attackers, warning, pause }
    const rows = [...(custom ? ['custom'] : []), ...LEVELS, 'adaptive']
    const jobs = rows
      .flatMap((row) =>
        SKILLS.map((skill) => {
          const used = row === 'custom' ? own : (RULES[row] ?? RULES.normal)
          return [estimateKey(skill, row, used), skill, used, row === 'adaptive']
        }),
      )
      .filter(([key]) => !finished.has(key))
    let job = null
    let timer

    const work = () => {
      const until = performance.now() + SLICE
      while (performance.now() < until) {
        job ??= jobs.length ? fights(...jobs.shift()) : null
        if (!job) return
        if (job.next().done) {
          job = null
          setResults(new Map(finished))
        }
      }
      timer = setTimeout(work, 12)
    }
    timer = setTimeout(work, WAIT)
    return () => clearTimeout(timer)
  }, [custom])

  return results
}
