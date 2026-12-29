import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import OptionGroup from '../viewer/OptionGroup.jsx'
import Advice from './Advice.jsx'
import { frameGoal, GAMES, REFRESH_RATES, SCREENS, TYPES } from './advice.js'
import styles from './Advisor.module.css'
import Measurement from './Measurement.jsx'

const heights = Object.keys(SCREENS).map(Number)
const TARGETS = [30, 60, 120]

function guessScreen() {
  const height = Math.min(window.screen.width, window.screen.height) * window.devicePixelRatio
  return heights.reduce((a, b) => (Math.abs(b - height) < Math.abs(a - height) ? b : a))
}

// kept here, so a visit to a setting's page doesn't throw the measurement away
let last = null

function Advisor() {
  const { t } = useTranslation()
  const [answers, setAnswers] = useState(
    () =>
      last?.answers ?? {
        screen: guessScreen(),
        hz: 60,
        type: 'balanced',
        game: 'typical',
        fps: 60,
      },
  )
  const [found, setFound] = useState(last?.found ?? null)
  const [progress, setProgress] = useState(null)
  const measuring = progress !== null
  const { screen, hz, type, game, fps } = answers

  const answer = (change) => {
    const next = { ...answers, ...change }
    next.fps = Math.min(next.fps, next.hz)
    setAnswers(next)
    setFound(null)
    last = { answers: next, found: null }
  }
  const finish = (result) => {
    setProgress(null)
    setFound(result)
    last = { answers, found: result }
  }

  const group = (key, options, extra) => (
    <OptionGroup
      label={t(`myPc.${key}`)}
      options={options}
      value={answers[key]}
      onChange={(value) => answer({ [key]: value })}
      disabled={measuring}
      {...extra}
    />
  )
  const targets = [...new Set([...TARGETS, hz])].filter((value) => value <= hz)

  return (
    <div className={styles.advisor}>
      <div className={styles.form}>
        {group(
          'screen',
          heights.map((value) => ({ value, label: SCREENS[value].join(' × ') })),
        )}
        {group(
          'hz',
          REFRESH_RATES.map((value) => ({ value, label: `${value} Hz` })),
          { columns: 5 },
        )}
        {group(
          'type',
          TYPES.map((value) => ({ value, label: t(`myPc.types.${value}`) })),
          { hint: t(`myPc.typeHints.${type}`) },
        )}
        {group(
          'game',
          Object.keys(GAMES).map((value) => ({ value, label: t(`myPc.games.${value}`) })),
          { hint: t(`myPc.gameHints.${game}`) },
        )}
        {group(
          'fps',
          targets.map((value) => ({ value, label: `${value} FPS` })),
        )}
        {!measuring && (
          <button type="button" className={styles.primary} onClick={() => setProgress(0)}>
            {t(found ? 'myPc.again' : 'myPc.measure')}
          </button>
        )}
      </div>

      <div className={styles.result}>
        {measuring && (
          <>
            <div className={styles.screen}>
              <Measurement
                screen={screen}
                type={type}
                game={game}
                goal={frameGoal(fps)}
                onProgress={setProgress}
                onDone={finish}
              />
            </div>
            <progress className={styles.progress} value={progress} />
            <p className={styles.note}>{t('myPc.measuring')}</p>
            <button type="button" className={styles.secondary} onClick={() => setProgress(null)}>
              {t('playground.stop')}
            </button>
          </>
        )}
        {!measuring && found && <Advice answers={answers} found={found} />}
        {!measuring && !found && <p className={styles.empty}>{t('myPc.empty')}</p>}
      </div>
    </div>
  )
}

export default Advisor
