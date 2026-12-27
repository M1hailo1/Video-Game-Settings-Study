import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { useRumble } from './gamepad.js'
import { drawGraph } from './graph.js'
import {
  addEvent,
  createRally,
  EVENTS,
  HISTORY,
  KINDS,
  LEVELS,
  stepRally,
  SURFACES,
} from './rally.js'
import Room from './Room.jsx'
import styles from './VibrationDemo.module.css'

const CAMERA = { position: [0, 0, 0], fov: 50, near: 0.05, far: 20 }
const CANVAS = { shadows: 'percentage' }
const KEYS = Object.keys(LEVELS)
const ROADS = ['stage', ...SURFACES]

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function VibrationDemo() {
  const { t } = useTranslation()
  const [rally] = useState(createRally)
  const [strength, setStrength] = useState(LEVELS.high)
  const [kind, setKind] = useState('motors')
  const [only, setOnly] = useState('stage')
  const [connected, setConnected] = useState(false)
  const [still] = useState(calm)
  const graphRef = useRef(null)
  const peakRef = useRumble(rally, setConnected)

  const text = (key, options) => t(`demos.vibration.${key}`, options)
  const names = t('settings.vibration.levels', { returnObjects: true })
  const labels = useMemo(() => t('demos.vibration.graph', { returnObjects: true }), [t])
  const level = KEYS.find((key) => LEVELS[key] === strength)

  // for people who asked for less motion: one finished graph and a car that stands still
  const settle = useCallback(() => {
    for (let i = 0; i < HISTORY * 60; i++) stepRally(rally, 1 / 60, { only, strength })
  }, [rally, only, strength])
  useEffect(() => {
    if (still) settle()
  }, [still, settle])

  // called every frame from inside the canvas, so it writes to the page directly
  const showFrame = useCallback(() => {
    if (graphRef.current) drawGraph(graphRef.current, rally, kind, labels)
    if (still) return
    const peak = peakRef.current
    peak.low = Math.max(peak.low, rally.drive.low)
    peak.high = Math.max(peak.high, rally.drive.high)
  }, [rally, kind, labels, still, peakRef])

  const trigger = (type) => {
    addEvent(rally, type)
    if (still) for (let i = 0; i < 150; i++) stepRally(rally, 1 / 60, { only, strength })
  }

  const panel = (
    <>
      <OptionGroup
        label={text('level')}
        options={KEYS.map((value, i) => ({ value, label: names[i] }))}
        value={level}
        onChange={(key) => setStrength(LEVELS[key])}
        columns={3}
        hint={text(`levelHints.${level ?? 'custom'}`)}
      />
      <label className={styles.slider}>
        <span>{text('strength')}</span>
        <output>{Math.round(strength * 100)}%</output>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={Math.round(strength * 100)}
          onChange={(event) => setStrength(Number(event.target.value) / 100)}
        />
      </label>
      <OptionGroup
        label={text('kind')}
        options={KINDS.map((value) => ({ value, label: text(`kinds.${value}`) }))}
        value={kind}
        onChange={setKind}
        hint={text(`kindHints.${kind}`)}
      />
      <OptionGroup
        label={text('road')}
        options={ROADS.map((value) => ({ value, label: text(`roads.${value}`) }))}
        value={only}
        onChange={setOnly}
        columns={2}
        hint={text(`roadHints.${only}`)}
      />
      <section className={styles.box}>
        <h3>{text('events')}</h3>
        <div>
          {EVENTS.map((type) => (
            <button key={type} type="button" onClick={() => trigger(type)}>
              {text(`eventNames.${type}`)}
            </button>
          ))}
        </div>
        <p>{text('eventsHint')}</p>
      </section>
      <section className={styles.box}>
        <h3>{text('pad')}</h3>
        <p role="status" className={connected ? styles.on : ''}>
          {text(connected ? 'connected' : 'notConnected')}
        </p>
      </section>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      canvasProps={CANVAS}
      controls={false}
      panel={panel}
      inset={
        <figure className={styles.graph}>
          <canvas ref={graphRef} aria-hidden="true" />
          <figcaption>{text(`line.${kind}`)}</figcaption>
        </figure>
      }
    >
      <Room
        rally={rally}
        only={only}
        strength={strength}
        kind={kind}
        moving={!still}
        onFrame={showFrame}
      />
    </DemoViewer>
  )
}

export default VibrationDemo
