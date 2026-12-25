import { useCallback, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../../i18n/decimals.js'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { ELEMENTS, MODES } from './draw.js'
import styles from './HudDemo.module.css'
import HudScene from './HudScene.jsx'
import { createMission } from './mission.js'
import { CHOICES, TESTED, useQuiz } from './quiz.js'

const CAMERA = { position: [0.6, 1.75, 2.5], fov: 54, near: 0.1, far: 60 }
const CANVAS = { shadows: 'percentage' }
const ALL = Object.fromEntries(ELEMENTS.map((name) => [name, true]))

function HudDemo() {
  const { t } = useTranslation()
  const [mode, setMode] = useState('world')
  const [elements, setElements] = useState(ALL)
  const [opacity, setOpacity] = useState(1)
  const [player, setPlayer] = useState('bot')
  const [stats, setStats] = useState({ covered: 0, shown: 0, enemies: 0 })
  const gameRef = useRef(null)
  gameRef.current ??= { mission: createMission(), paused: false }
  const { quiz, results, start, stop, answer } = useQuiz(gameRef)

  const text = (key, options) => t(`demos.hud.${key}`, options)
  const names = t('settings.hud.levels', { returnObjects: true })
  const labels = useMemo(() => t('demos.hud.game', { returnObjects: true }), [t])
  const onScreen = mode === 'dynamic' || mode === 'full'

  const choosePlayer = useCallback((next) => {
    // a focused button would otherwise take the keys meant for the game
    if (next === 'you') document.activeElement?.blur()
    setPlayer(next)
  }, [])
  const takeOver = useCallback(() => choosePlayer('you'), [choosePlayer])
  const leave = useCallback(() => choosePlayer('bot'), [choosePlayer])
  const startQuiz = () => {
    setPlayer('bot')
    start()
  }

  const shown = quiz
    ? { mode: quiz.order[quiz.round], elements: ALL, opacity: 1 }
    : { mode, elements, opacity }
  const other = mode === 'full' ? 'off' : 'full'
  const asking = quiz?.stage === 'health' || quiz?.stage === 'ammo'

  const panel = (
    <>
      <OptionGroup
        label={t('settings.hud.name')}
        options={MODES.map((value, i) => ({ value, label: names[i] }))}
        value={mode}
        onChange={setMode}
        columns={2}
        disabled={Boolean(quiz)}
        hint={text(`modeHints.${mode}`)}
      />
      <fieldset className={styles.elements} disabled={mode === 'off' || Boolean(quiz)}>
        <legend>{text('elements')}</legend>
        {ELEMENTS.map((name) => (
          <label key={name}>
            <input
              type="checkbox"
              checked={elements[name]}
              onChange={() => setElements({ ...elements, [name]: !elements[name] })}
            />
            <span>{text(`names.${name}`)}</span>
            {mode === 'world' && <small>{text(`places.${name}`)}</small>}
          </label>
        ))}
      </fieldset>
      <fieldset className={styles.slider} disabled={!onScreen || Boolean(quiz)}>
        <label>
          <span>{text('opacity')}</span>
          <output>{Math.round(opacity * 100)}%</output>
          <input
            type="range"
            min={0.2}
            max={1}
            step={0.05}
            value={opacity}
            onChange={(event) => setOpacity(Number(event.target.value))}
          />
        </label>
        <p>{text(onScreen ? 'opacityHint' : 'opacityOff')}</p>
      </fieldset>
      <OptionGroup
        label={text('player')}
        options={['bot', 'you'].map((value) => ({ value, label: text(`players.${value}`) }))}
        value={player}
        onChange={choosePlayer}
        disabled={Boolean(quiz)}
        hint={text(`playerHints.${player}`)}
      />
      <dl className={styles.stats}>
        <dt>{text('covered')}</dt>
        <dd>{decimals(stats.covered * 100)}%</dd>
        <dt>{text('shown')}</dt>
        <dd>{stats.shown}</dd>
      </dl>
      <section className={styles.quiz}>
        <h3>{text('quiz')}</h3>
        <p>{text('quizHint')}</p>
        <button type="button" onClick={quiz ? stop : startQuiz}>
          {text(quiz ? 'quizStop' : 'quizStart')}
        </button>
        {!quiz && Object.keys(results).length > 0 && (
          <dl className={styles.stats}>
            {TESTED.map((name) => (
              <div key={name}>
                <dt>{names[MODES.indexOf(name)]}</dt>
                <dd>
                  {results[name]?.hits ?? 0} / {results[name]?.total ?? 0}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </>
  )

  const overlay = quiz ? (
    quiz.stage !== 'look' && (
      <div className={styles.blackout}>
        <small>{text('round', { now: quiz.round + 1, all: quiz.order.length })}</small>
        <p>{text(asking ? `ask.${quiz.stage}` : 'ready')}</p>
        {asking && (
          <div>
            {CHOICES[quiz.stage].map((value) => (
              <button key={value} type="button" onClick={() => answer(value)}>
                {value}
              </button>
            ))}
          </div>
        )}
      </div>
    )
  ) : (
    <div className={styles.overlay}>
      {player === 'you' ? (
        <span>{text('keys')}</span>
      ) : (
        <button type="button" onClick={takeOver}>
          {text('takeOver')}
        </button>
      )}
    </div>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      canvasProps={CANVAS}
      panel={panel}
      controls={false}
      overlay={overlay}
      compare={
        quiz
          ? undefined
          : {
              scene: (
                <HudScene
                  gameRef={gameRef}
                  mode={other}
                  elements={ALL}
                  opacity={1}
                  labels={labels}
                  follower
                />
              ),
              labels: [names[MODES.indexOf(other)], names[MODES.indexOf(mode)]],
            }
      }
    >
      <HudScene
        gameRef={gameRef}
        {...shown}
        labels={labels}
        you={player === 'you'}
        onStats={setStats}
        onTakeOver={takeOver}
        onLeave={leave}
      />
    </DemoViewer>
  )
}

export default HudDemo
