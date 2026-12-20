import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import CourseScene from './CourseScene.jsx'
import { ACTIONS, createGame, press, release } from './game.js'
import styles from './HoldToggleDemo.module.css'

const CAMERA = { position: [1.3, 2.2, 7.4], fov: 42 }
const CANVAS = { shadows: 'percentage' }
const KEYS = { KeyA: 'sprint', KeyS: 'crouch', KeyD: 'aim' }
const MODES = ['hold', 'toggle'] // same order as settings.hold-toggle.levels

const all = (mode) => Object.fromEntries(ACTIONS.map((action) => [action, mode]))
const EMPTY = { held: 0, presses: 0, time: 0 }
const START = { task: 'walk', pressed: {}, active: {}, run: EMPTY, last: null }

function HoldToggleDemo() {
  const { t, i18n } = useTranslation()
  const [modes, setModes] = useState(() => all('hold'))
  const [bot, setBot] = useState(true)
  const [state, setState] = useState(START)
  const gameRef = useRef(null)
  gameRef.current ??= createGame()
  const modesRef = useRef(modes)

  const text = (key, values) => t(`demos.holdToggle.${key}`, values)
  const levels = t('settings.hold-toggle.levels', { returnObjects: true })
  const preset = MODES.find((mode) => ACTIONS.every((action) => modes[action] === mode))

  // a new run from the start, so one run never mixes two ways of playing
  const restart = useCallback(() => {
    gameRef.current = createGame(gameRef.current.last)
  }, [])

  const changeModes = (next) => {
    setModes(next)
    modesRef.current = next
    restart()
  }

  const down = useCallback(
    (action) => {
      if (bot) {
        setBot(false)
        restart()
      }
      press(gameRef.current, action, modesRef.current)
    },
    [bot, restart],
  )
  const up = useCallback((action) => release(gameRef.current, action, modesRef.current), [])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      if (KEYS[event.code]) down(KEYS[event.code])
    }
    const onKeyUp = (event) => KEYS[event.code] && up(KEYS[event.code])
    // the key-up is lost if the window loses focus while a key is down
    const onBlur = () => ACTIONS.forEach(up)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [down, up])

  const seconds = (value) =>
    text('seconds', {
      value: value.toLocaleString(i18n.language, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    })

  const panel = (
    <>
      <OptionGroup
        label={text('preset')}
        options={levels.map((label, i) => ({ value: MODES[i], label }))}
        value={preset}
        onChange={(mode) => changeModes(all(mode))}
        hint={text(`modeHints.${preset ?? 'mixed'}`)}
      />
      {ACTIONS.map((action) => (
        <OptionGroup
          key={action}
          label={text(`actions.${action}`)}
          options={MODES.map((value) => ({ value, label: text(`modes.${value}`) }))}
          value={modes[action]}
          onChange={(mode) => changeModes({ ...modes, [action]: mode })}
        />
      ))}

      <table className={styles.stats}>
        <thead>
          <tr>
            <td />
            <th scope="col">{text('thisRun')}</th>
            <th scope="col">{text('lastRun')}</th>
          </tr>
        </thead>
        <tbody>
          {[
            ['held', seconds],
            ['presses', String],
            ['time', seconds],
          ].map(([name, format]) => (
            <tr key={name}>
              <th scope="row">{text(name)}</th>
              <td>{format(state.run[name])}</td>
              <td>{state.last ? format(state.last[name]) : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.note}>{text('statsHint')}</p>
      <p className={styles.note}>{text(bot ? 'bot' : 'player')}</p>
      {!bot && (
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setBot(true)
            restart()
          }}
        >
          {text('giveBack')}
        </button>
      )}
    </>
  )

  const overlay = (
    <div className={styles.overlay}>
      <p className={styles.task}>{text(`tasks.${state.task}`)}</p>
      <div className={styles.buttons}>
        {ACTIONS.map((action, i) => (
          <button
            key={action}
            type="button"
            className={styles.action}
            data-pressed={state.pressed[action] || undefined}
            data-active={state.active[action] || undefined}
            aria-pressed={Boolean(state.active[action])}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              down(action)
            }}
            onPointerUp={() => up(action)}
            onPointerCancel={() => up(action)}
            onContextMenu={(event) => event.preventDefault()}
            onKeyDown={(event) => {
              if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) down(action)
            }}
            onKeyUp={(event) => {
              if (event.key === ' ' || event.key === 'Enter') up(action)
            }}
            onBlur={() => up(action)}
          >
            <kbd>{Object.keys(KEYS)[i].slice(-1)}</kbd>
            {text(`actions.${action}`)}
            <small>{text(`modes.${modes[action]}`)}</small>
          </button>
        ))}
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
      <CourseScene gameRef={gameRef} modesRef={modesRef} bot={bot} onUpdate={setState} />
    </DemoViewer>
  )
}

export default HoldToggleDemo
