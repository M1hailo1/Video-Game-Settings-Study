import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import Canyon from './Canyon.jsx'
import { drawChain } from './chart.js'
import {
  createFlight,
  holdStill,
  pullOf,
  restart,
  stepFlight,
  swapHand,
  TEST_RINGS,
} from './flight.js'
import styles from './InvertYDemo.module.css'

const CAMERA = { position: [0, 25, 0], fov: 68, near: 0.08, far: 1000 }
const CANVAS = { shadows: 'percentage' }
const VIEWS = ['cockpit', 'behind']
const KEPT = 4 // test results

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// starts in the middle of the action
function begin() {
  const flight = createFlight()
  restart(flight)
  for (let i = 0; i < 120; i++) stepFlight(flight, 1 / 60, { player: 'bot', inverted: true })
  return flight
}

function InvertYDemo() {
  const { t } = useTranslation()
  const [flight] = useState(begin)
  const [inverted, setInverted] = useState(true)
  const [view, setView] = useState('cockpit')
  // idle = the demo flies by itself
  const [mode, setMode] = useState('idle')
  const [done, setDone] = useState(0)
  const [failed, setFailed] = useState(false)
  const [results, setResults] = useState([])
  const [still] = useState(calm)
  const chainRef = useRef(null)
  const wantsTestRef = useRef(false)
  const inputRef = useRef({})

  const text = (key, options) => t(`demos.invertY.${key}`, options)
  const names = t('settings.invert-y.levels', { returnObjects: true })
  const player = mode === 'idle' ? (still ? 'none' : 'bot') : 'you'

  useEffect(() => {
    if (still && mode === 'idle') holdStill(flight, inverted)
  }, [flight, still, mode, inverted])

  useEffect(() => {
    Object.assign(inputRef.current, {
      onLock(locked) {
        const testing = locked && wantsTestRef.current
        wantsTestRef.current = false
        setFailed(false)
        setMode(!locked ? 'idle' : testing ? 'test' : 'free')
        if (testing) restart(flight, true)
        else flight.test = null
      },
      onFail() {
        wantsTestRef.current = false
        setFailed(true)
      },
      onMove([x, y]) {
        flight.pending[0] += x
        flight.pending[1] += y
      },
      onButton() {},
      onResult(result) {
        document.exitPointerLock()
        setResults((old) => [{ ...result, inverted, id: flight.time }, ...old].slice(0, KEPT))
      },
    })
  })

  // called every frame from inside the canvas, so it writes to the page directly
  const showFrame = useCallback(() => {
    if (chainRef.current) {
      drawChain(chainRef.current, flight.hand.forward, pullOf(flight, inverted))
    }
    setDone(flight.test?.done ?? 0)
  }, [flight, inverted])

  const change = (value) => {
    setInverted(value)
    if (value !== inverted && mode === 'idle') swapHand(flight)
  }
  const startTest = () => {
    wantsTestRef.current = true
    inputRef.current.lock()
  }

  const panel = (
    <>
      <OptionGroup
        label={text('level')}
        options={names.map((label, i) => ({ value: Boolean(i), label }))}
        value={inverted}
        onChange={change}
        disabled={mode === 'test'}
        hint={text(inverted ? 'levelHints.on' : 'levelHints.off')}
      />
      <OptionGroup
        label={text('view')}
        options={VIEWS.map((value) => ({ value, label: text(`views.${value}`) }))}
        value={view}
        onChange={setView}
        hint={text(`viewHints.${view}`)}
      />
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">{text('columns.hand')}</th>
            {names.map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {['away', 'toward'].map((way, row) => (
            <tr key={way}>
              <th scope="row">{text(`ways.${way}`)}</th>
              {[false, true].map((value) => (
                <td key={value} className={value === inverted ? styles.chosen : ''}>
                  {text((row === 0) === value ? 'down' : 'up')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <section className={styles.box}>
        <h3>{text('test')}</h3>
        <button type="button" onClick={startTest} disabled={mode !== 'idle'}>
          {text('testStart')}
        </button>
        <p>{text('testHint', { count: TEST_RINGS })}</p>
        {results.length > 0 && (
          <table className={styles.table}>
            <thead>
              <tr>
                {['setting', 'hits', 'wrong'].map((name) => (
                  <th key={name} scope="col">
                    {text(`columns.${name}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((result) => (
                <tr key={result.id}>
                  <th scope="row">{names[Number(result.inverted)]}</th>
                  <td>
                    {result.hits}/{TEST_RINGS}
                  </td>
                  <td>{result.wrong}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )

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
            <span>
              {mode === 'test'
                ? text('ring', { round: Math.min(done + 1, TEST_RINGS), count: TEST_RINGS })
                : text('playing')}
            </span>
          )}
        </div>
      }
      inset={
        <figure className={styles.chain}>
          <figcaption className={styles.parts}>
            {['hand', 'stick', 'nose'].map((name) => (
              <span key={name}>{text(`parts.${name}`)}</span>
            ))}
          </figcaption>
          <canvas ref={chainRef} aria-hidden="true" />
          <figcaption>{text(inverted ? 'follows' : 'opposes')}</figcaption>
        </figure>
      }
      compare={{
        scene: <Canyon flight={flight} inverted={!inverted} view={view} />,
        labels: [names[Number(!inverted)], names[Number(inverted)]],
      }}
    >
      <Canyon
        main
        flight={flight}
        inverted={inverted}
        view={view}
        player={player}
        inputRef={inputRef}
        onFrame={showFrame}
      />
    </DemoViewer>
  )
}

export default InvertYDemo
