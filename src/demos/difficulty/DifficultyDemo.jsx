import { useCallback, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../../i18n/decimals.js'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import styles from './DifficultyDemo.module.css'
import DifficultyScene from './DifficultyScene.jsx'
import { estimateKey, useEstimates } from './estimates.js'
import { createFight, HEALTH, LEVELS, LIMITS, RULES, SKILLS } from './fight.js'
import LevelGraph from './LevelGraph.jsx'

const CAMERA = { position: [0, 4, 9.6], fov: 46, far: 200 }
const CANVAS = { shadows: 'percentage' }
const CHOICES = [...LEVELS, 'adaptive'] // same order as settings.difficulty.levels
const NAMES = Object.keys(LIMITS)
const HISTORY = 600 // updates, about a minute
const HIT = 10 // damage of one of the player's hits
const START = { health: HEALTH, result: null, time: 0, hits: 0, parries: 0, won: 0, lost: 0 }

const levelOf = (rules) =>
  LEVELS.find((level) => NAMES.every((name) => RULES[level][name] === rules[name])) ?? 'custom'

const newGame = (rules, adaptive) => ({
  rules,
  won: 0,
  lost: 0,
  fight: createFight(rules, Math.random, adaptive ? 1 : null),
})

function DifficultyDemo() {
  const { t, i18n } = useTranslation()
  const [rules, setRules] = useState(RULES.normal)
  const [adaptive, setAdaptive] = useState(false)
  const [player, setPlayer] = useState('average')
  const [showRules, setShowRules] = useState(true)
  const [state, setState] = useState(START)
  const gameRef = useRef(null)
  gameRef.current ??= newGame(RULES.normal, false)
  const historyRef = useRef({ points: [], size: HISTORY })
  const level = adaptive ? 'adaptive' : levelOf(rules)
  const results = useEstimates(level, rules)

  const text = (key, values) => t(`demos.difficulty.${key}`, values)
  const names = useMemo(
    () => t('settings.difficulty.levels', { returnObjects: true }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the names only change with the language
    [i18n.language],
  )
  const scaleNames = useMemo(() => names.slice(0, LEVELS.length), [names])

  // every change starts a new fight, so one fight never mixes two sets of rules
  const restart = (nextRules, nextAdaptive) => {
    gameRef.current = newGame(nextRules, nextAdaptive)
    historyRef.current.points = []
    setRules(nextRules)
    setAdaptive(nextAdaptive)
  }

  const choosePlayer = useCallback((next) => {
    // a focused radio button would otherwise take the keys meant for the fight
    if (next === 'you') document.activeElement?.blur()
    const game = gameRef.current
    gameRef.current = newGame(game.rules, game.fight.adaptive !== null)
    historyRef.current.points = []
    setPlayer(next)
  }, [])
  const takeOver = useCallback(() => choosePlayer('you'), [choosePlayer])
  const leave = useCallback(() => choosePlayer('average'), [choosePlayer])

  const update = useCallback((next) => {
    if (next.adaptive !== null) {
      const { points } = historyRef.current
      points.push(next.adaptive)
      if (points.length > HISTORY) points.shift()
    }
    setState(next)
  }, [])

  const shown = adaptive ? (state.rules ?? RULES.normal) : rules
  const seconds = (value) => text('seconds', { value: decimals(value, 2) })
  const format = {
    health: (value) => text('hits', { count: Math.ceil(value / HIT) }),
    damage: (value) => `${value}%`,
    attackers: (value) => text('ofEnemies', { value }),
    warning: seconds,
    pause: seconds,
  }

  const rows = [...(level === 'custom' ? ['custom'] : []), ...CHOICES]
  const resultOf = (skill, row) => results.get(estimateKey(skill, row, rules))
  const current = player === 'you' ? null : resultOf(player, level)

  const panel = (
    <>
      <OptionGroup
        label={t('settings.difficulty.name')}
        options={CHOICES.map((value, i) => ({ value, label: names[i] }))}
        value={level}
        onChange={(value) => restart(RULES[value] ?? RULES.normal, value === 'adaptive')}
        columns={2}
        hint={text(`levelHints.${level}`)}
      />
      {adaptive && (
        <LevelGraph
          historyRef={historyRef}
          value={state}
          names={scaleNames}
          label={text('graphLabel')}
        />
      )}

      <fieldset className={styles.rules} disabled={adaptive}>
        <legend>{text('rules')}</legend>
        {NAMES.map((name) => (
          <label key={name}>
            <span>{text(`names.${name}`)}</span>
            <output>{format[name](shown[name])}</output>
            <input
              type="range"
              {...LIMITS[name]}
              value={shown[name]}
              onChange={(event) => restart({ ...rules, [name]: Number(event.target.value) }, false)}
            />
          </label>
        ))}
        <p>{text(adaptive ? 'rulesAdaptive' : 'rulesHint')}</p>
      </fieldset>

      <OptionGroup
        label={text('player')}
        options={[...SKILLS, 'you'].map((value) => ({ value, label: text(`players.${value}`) }))}
        value={player}
        onChange={choosePlayer}
        columns={2}
        hint={text(`playerHints.${player}`)}
      />
      <OptionGroup
        label={text('hidden')}
        options={[true, false].map((value) => ({ value, label: text(value ? 'show' : 'hide') }))}
        value={showRules}
        onChange={setShowRules}
        hint={text('hiddenHint')}
      />
      {showRules && (
        <ul className={styles.legend}>
          {['attack', 'queue', 'rest', 'open'].map((name) => (
            <li key={name} data-rule={name}>
              {text(`legend.${name}`)}
            </li>
          ))}
        </ul>
      )}

      <table className={styles.table}>
        <caption>{text('chances')}</caption>
        <thead>
          <tr>
            <td />
            {SKILLS.map((skill) => (
              <th key={skill} scope="col">
                {text(`players.${skill}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row} data-current={row === level || undefined}>
              <th scope="row">{row === 'custom' ? text('yours') : names[CHOICES.indexOf(row)]}</th>
              {SKILLS.map((skill) => {
                const result = resultOf(skill, row)
                return (
                  <td key={skill} data-current={(row === level && skill === player) || undefined}>
                    {result ? `${Math.round(result.won * 100)}%` : '…'}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.note}>
        {text('chancesHint')} {current && text('length', { value: Math.round(current.time) })}
      </p>
    </>
  )

  const overlay = (
    <div className={styles.overlay}>
      <p className={styles.score}>
        {text('score', { won: state.won, lost: state.lost })}
        <span>{text('fightStats', { hits: state.hits, parries: state.parries })}</span>
      </p>
      <p className={styles.result} data-result={state.result ?? undefined} aria-live="polite">
        {state.result && text(state.result)}
      </p>
      <div className={styles.bottom}>
        <div className={styles.health}>
          <span>{text('health')}</span>
          <div>
            <i style={{ width: `${(state.health / HEALTH) * 100}%` }} />
          </div>
        </div>
        {player === 'you' ? (
          <span className={styles.badge}>{text('keys')}</span>
        ) : (
          <button type="button" className={styles.badge} onClick={takeOver}>
            {text('takeOver')}
          </button>
        )}
      </div>
    </div>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      canvasProps={CANVAS}
      panel={panel}
      controls={false}
      overlay={overlay}
    >
      <DifficultyScene
        gameRef={gameRef}
        player={player}
        showRules={showRules}
        onUpdate={update}
        onTakeOver={takeOver}
        onLeave={leave}
      />
    </DemoViewer>
  )
}

export default DifficultyDemo
