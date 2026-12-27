import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../../i18n/decimals.js'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import Fair from './Fair.jsx'
import { cmPerTurn, DPIS, levelOf, LEVELS, MATCHED, PAD, SENS, TURN, VIEW } from './mouse.js'
import { drawPad } from './pad.js'
import {
  activeOf,
  createRange,
  errorTo,
  handOver,
  moveHand,
  ROUNDS,
  shoot,
  startTest,
} from './range.js'
import styles from './MouseSensitivityDemo.module.css'

const KEYS = Object.keys(LEVELS)
const CAMERA = { position: [0, 1.6, 0], fov: VIEW, near: 0.05, far: 120 }
const CANVAS = { shadows: 'percentage' }
const ZOOMS = { same: 1, matched: Number(MATCHED.toFixed(2)) }
const KEPT = 4 // test results

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function MouseSensitivityDemo() {
  const { t } = useTranslation()
  const [range] = useState(createRange)
  const [sens, setSens] = useState(1.6)
  const [dpi, setDpi] = useState(800)
  const [zoomSens, setZoomSens] = useState(1)
  // idle = the demo aims by itself
  const [mode, setMode] = useState('idle')
  const [round, setRound] = useState(0)
  const [failed, setFailed] = useState(false)
  const [results, setResults] = useState([])
  const padRef = useRef(null)
  const arrowRef = useRef(null)
  const scopeRef = useRef(null)
  const wantsTestRef = useRef(false)
  const inputRef = useRef({})
  const [still] = useState(calm)

  const text = (key, options) => t(`demos.mouseSensitivity.${key}`, options)
  const names = t('settings.mouse-sensitivity.levels', { returnObjects: true })
  const labels = useMemo(() => t('demos.mouseSensitivity.signs', { returnObjects: true }), [t])
  const edpi = sens * dpi
  const cm = cmPerTurn(edpi)
  const level = levelOf(edpi)
  const other = level === 'low' ? 'high' : 'low'
  const settings = { sens, dpi, zoomSens }
  const otherSettings = { sens: LEVELS[other] / dpi, dpi }
  const zoomKind = Object.keys(ZOOMS).find((key) => ZOOMS[key] === zoomSens) ?? 'custom'
  const player = mode === 'idle' ? (still ? 'none' : 'bot') : 'you'

  useEffect(() => {
    Object.assign(inputRef.current, {
      onLock(locked) {
        handOver(range)
        setFailed(false)
        setMode(!locked ? 'idle' : wantsTestRef.current ? 'test' : 'free')
        if (locked && wantsTestRef.current) startTest(range)
        wantsTestRef.current = false
      },
      onFail() {
        wantsTestRef.current = false
        setFailed(true)
      },
      onMove(cm) {
        moveHand(range, cm, settings, otherSettings)
      },
      onButton(button, down) {
        if (button === 2) range.zooming = down
        const result = button === 0 && down && shoot(range)
        if (!result) return
        document.exitPointerLock()
        setResults((old) => [{ ...result, cm, id: range.time }, ...old].slice(0, KEPT))
      },
    })
  })

  // called every frame from inside the canvas, so it writes to the page directly
  const showFrame = useCallback(() => {
    if (padRef.current) drawPad(padRef.current, range.hand, edpi)
    if (scopeRef.current) scopeRef.current.style.opacity = Math.max(0, range.zoom * 2 - 1)
    if (arrowRef.current) {
      const [x, y] = errorTo(range.aim, activeOf(range))
      arrowRef.current.style.display = Math.abs(x) > 32 ? '' : 'none'
      arrowRef.current.style.transform = `rotate(${Math.atan2(y, x)}rad) translateX(70px)`
    }
    setRound(range.test ? range.order : 0)
  }, [range, edpi])

  const begin = () => {
    wantsTestRef.current = true
    inputRef.current.lock()
  }
  const total = ({ fine, wide }) => fine + wide
  const best = Math.min(...results.map(total))
  const seconds = (value) => decimals(value, 2)

  const slider = (name, value, shown, onChange, bounds) => (
    <label>
      <span>{text(name)}</span>
      <output>{shown}</output>
      <input
        type="range"
        {...bounds}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )

  const panel = (
    <>
      <OptionGroup
        label={text('level')}
        options={KEYS.map((value, i) => ({ value, label: names[i] }))}
        value={level}
        onChange={(key) => setSens(LEVELS[key] / dpi)}
        columns={3}
        hint={text(`levelHints.${level ?? 'custom'}`)}
      />
      <fieldset className={styles.sliders}>
        {slider('sens', sens, decimals(sens, 2), setSens, SENS)}
      </fieldset>
      <OptionGroup
        label={text('dpi')}
        options={DPIS.map((value) => ({ value, label: value }))}
        value={dpi}
        onChange={setDpi}
        columns={4}
        hint={text('dpiHint')}
      />
      <dl className={`${styles.stats} ${styles.numbers}`}>
        <dt>{text('numbers.cm')}</dt>
        <dd>{decimals(cm)} cm</dd>
        <dt>{text('numbers.edpi')}</dt>
        <dd>{Math.round(edpi)}</dd>
        <dt>{text('numbers.step')}</dt>
        <dd>{decimals(TURN * sens, 3)}°</dd>
      </dl>
      <section className={styles.box}>
        <h3>{text('test')}</h3>
        <button type="button" onClick={begin} disabled={mode !== 'idle'}>
          {text('testStart')}
        </button>
        <p>{text('testHint', { count: ROUNDS })}</p>
        {results.length > 0 && (
          <table className={styles.results}>
            <thead>
              <tr>
                {['cm', 'fine', 'wide', 'accuracy', 'over'].map((name) => (
                  <th key={name} scope="col">
                    {text(`columns.${name}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results
                .toSorted((a, b) => a.cm - b.cm)
                .map((result) => (
                  <tr
                    key={result.id}
                    className={results.length > 1 && total(result) === best ? styles.best : ''}
                  >
                    <td>{Math.round(result.cm)}</td>
                    <td>{seconds(result.fine)}</td>
                    <td>{seconds(result.wide)}</td>
                    <td>{Math.round(result.accuracy * 100)}%</td>
                    <td>{Math.round(result.over * 100)}%</td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </section>
      <OptionGroup
        label={text('zoom')}
        options={Object.keys(ZOOMS).map((value) => ({ value, label: text(`zooms.${value}`) }))}
        value={zoomKind}
        onChange={(key) => setZoomSens(ZOOMS[key])}
        hint={text(`zoomHints.${zoomKind}`)}
      />
      <fieldset className={styles.sliders}>
        {slider('zoomSens', zoomSens, `${Math.round(zoomSens * 100)}%`, setZoomSens, {
          min: 0.05,
          max: 1.5,
          step: 0.01,
        })}
      </fieldset>
    </>
  )

  const status = {
    free: text('playing'),
    test: round ? text('round', { round: Math.min(round, ROUNDS), count: ROUNDS }) : text('first'),
  }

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
            <span>{status[mode]}</span>
          )}
        </div>
      }
      inset={
        <>
          <div ref={scopeRef} className={styles.scope} />
          <div className={styles.cross} />
          <div ref={arrowRef} className={styles.arrow} />
          <figure className={styles.pad}>
            <canvas ref={padRef} aria-hidden="true" />
            <figcaption>
              360° = {decimals(cm)} cm
              {cm > PAD.width && ` (${text('pads', { count: decimals(cm / PAD.width) })})`}
            </figcaption>
          </figure>
        </>
      }
      compare={{
        scene: <Fair range={range} labels={labels} />,
        labels: [names[KEYS.indexOf(other)], level ? names[KEYS.indexOf(level)] : text('custom')],
      }}
    >
      <Fair
        main
        range={range}
        player={player}
        settings={settings}
        otherSettings={otherSettings}
        labels={labels}
        inputRef={inputRef}
        onFrame={showFrame}
      />
    </DemoViewer>
  )
}

export default MouseSensitivityDemo
