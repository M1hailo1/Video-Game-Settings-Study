import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../../i18n/decimals.js'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { COLORS, REACH, TEMPOS, turnFor } from './accel.js'
import { drawCurve, drawTurns } from './charts.js'
import Dojo from './Dojo.jsx'
import styles from './MouseAccelerationDemo.module.css'
import {
  BLIND,
  createTraining,
  fillWall,
  handOver,
  LEARN,
  playerThrow,
  promptOf,
  restart,
} from './training.js'

const CAMERA = { position: [0, 1.6, 0], fov: 72, near: 0.05, far: 120 }
const CANVAS = { shadows: 'percentage' }
const CHOICES = ['mix', ...Object.keys(TEMPOS)]
const KEPT = 4 // test results

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function MouseAccelerationDemo() {
  const { t } = useTranslation()
  const [training] = useState(createTraining)
  const [on, setOn] = useState(true)
  const [tempo, setTempo] = useState('mix')
  // idle = the demo turns and throws by itself
  const [mode, setMode] = useState('idle')
  const [prompt, setPrompt] = useState('')
  const [failed, setFailed] = useState(false)
  const [results, setResults] = useState([])
  const [still] = useState(calm)
  const curveRef = useRef(null)
  const turnsRef = useRef(null)
  const darkRef = useRef(null)
  const wantsTestRef = useRef(false)
  const inputRef = useRef({})

  const text = (key, options) => t(`demos.mouseAcceleration.${key}`, options)
  const names = t('settings.mouse-acceleration.levels', { returnObjects: true })
  const lines = useMemo(() => t('demos.mouseAcceleration.scroll', { returnObjects: true }), [t])
  const player = mode === 'idle' ? (still ? 'none' : 'bot') : 'you'

  // stars thrown with other settings would only confuse
  useEffect(() => {
    restart(training)
    if (still) fillWall(training, { on, tempo })
  }, [training, on, tempo, still])

  useEffect(() => {
    Object.assign(inputRef.current, {
      onLock(locked) {
        const testing = locked && wantsTestRef.current
        wantsTestRef.current = false
        setFailed(false)
        setMode(!locked ? 'idle' : testing ? 'test' : 'free')
        if (locked) restart(training, testing)
        else handOver(training)
      },
      onFail() {
        wantsTestRef.current = false
        setFailed(true)
      },
      onMove([x, y]) {
        training.pending[0] += x
        training.pending[1] += y
      },
      onButton(button, down) {
        const result = button === 0 && down && playerThrow(training)
        if (!result) return
        document.exitPointerLock()
        setResults((old) => [{ ...result, on, id: training.time }, ...old].slice(0, KEPT))
      },
    })
  })

  // called every frame from inside the canvas, so it writes to the page directly
  const showFrame = useCallback(() => {
    if (curveRef.current) drawCurve(curveRef.current, on, training.speed)
    if (turnsRef.current) drawTurns(turnsRef.current, training)
    if (darkRef.current) darkRef.current.style.opacity = training.dark ? 1 : 0
    const { test } = training
    setPrompt(test ? `${promptOf(training)} ${test.throws.length}` : '')
  }, [training, on])

  const begin = () => {
    wantsTestRef.current = true
    inputRef.current.lock()
  }
  const signed = (value) => {
    const whole = Math.round(value) || 0
    return `${whole > 0 ? '+' : ''}${whole}°`
  }

  const panel = (
    <>
      <OptionGroup
        label={text('level')}
        options={names.map((label, i) => ({ value: Boolean(i), label }))}
        value={on}
        onChange={setOn}
        disabled={mode === 'test'}
        hint={text(on ? 'levelHints.on' : 'levelHints.off')}
      />
      <OptionGroup
        label={text('tempo')}
        options={CHOICES.map((value) => ({ value, label: text(`tempos.${value}`) }))}
        value={tempo}
        onChange={setTempo}
        disabled={mode !== 'idle'}
        columns={2}
        hint={text('tempoHint', { count: REACH })}
      />
      <table className={styles.table}>
        <caption>{text('turns', { count: REACH })}</caption>
        <thead>
          <tr>
            <th scope="col">{text('columns.tempo')}</th>
            {names.map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Object.entries(TEMPOS).map(([key, time]) => (
            <tr key={key}>
              <th scope="row">
                <i style={{ background: COLORS[key] }} />
                {text(`tempos.${key}`)}
              </th>
              {[false, true].map((accelerated) => (
                <td key={accelerated} className={accelerated === on ? styles.chosen : ''}>
                  {Math.round(turnFor(time, accelerated))}°
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <section className={styles.box}>
        <h3>{text('test')}</h3>
        <button type="button" onClick={begin} disabled={mode !== 'idle'}>
          {text('testStart')}
        </button>
        <p>{text('testHint', { learn: LEARN, blind: BLIND })}</p>
        {results.length > 0 && (
          <table className={styles.table}>
            <thead>
              <tr>
                {['setting', 'slow', 'fast', 'miss'].map((name) => (
                  <th key={name} scope="col">
                    {text(`columns.${name}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((result) => (
                <tr key={result.id}>
                  <th scope="row">{names[Number(result.on)]}</th>
                  <td>{signed(result.slow)}</td>
                  <td>{signed(result.fast)}</td>
                  <td>{decimals(result.miss)}°</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )

  const [wanted, thrown] = prompt.split(' ')
  const count = Number(thrown)
  const status =
    mode === 'test' && prompt
      ? count < LEARN
        ? text('learning', { round: count + 1, count: LEARN })
        : text(`blind.${wanted}`, { round: count - LEARN + 1, count: BLIND })
      : text('playing')

  return (
    <DemoViewer
      camera={CAMERA}
      canvasProps={CANVAS}
      controls={false}
      panel={panel}
      overlay={
        <div className={styles.overlay}>
          {mode === 'idle' ? (
            <button type="button" onClick={() => inputRef.current.lock()}>
              {text(failed ? 'failed' : 'takeOver')}
            </button>
          ) : (
            <span style={count >= LEARN ? { borderColor: COLORS[wanted] } : undefined}>
              {status}
            </span>
          )}
        </div>
      }
      inset={
        <>
          <div ref={darkRef} className={styles.dark} />
          <div className={styles.cross} />
          <figure className={styles.curve}>
            <figcaption>{text('curve')}</figcaption>
            <canvas ref={curveRef} aria-hidden="true" />
            <figcaption className={styles.axis}>{text('axis')}</figcaption>
          </figure>
          <figure className={styles.turns}>
            <figcaption>{text('fromAbove')}</figcaption>
            <canvas ref={turnsRef} aria-hidden="true" />
          </figure>
        </>
      }
      compare={{
        scene: <Dojo training={training} lines={lines} />,
        labels: [names[Number(!on)], names[Number(on)]],
      }}
    >
      <Dojo
        main
        training={training}
        on={on}
        tempo={tempo}
        player={player}
        lines={lines}
        inputRef={inputRef}
        onFrame={showFrame}
      />
    </DemoViewer>
  )
}

export default MouseAccelerationDemo
