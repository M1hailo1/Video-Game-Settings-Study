import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import {
  createSimulation,
  MAX_FPS,
  measure,
  MIN_FPS,
  REFRESH_RATES,
  waitsForMonitor,
} from './frames.js'
import { drawTimeline } from './timeline.js'
import styles from './VsyncDemo.module.css'
import VsyncScene from './VsyncScene.jsx'

const CAMERA = { position: [0, -0.3, 6.2], fov: 40 }
const TARGET = [0, -0.45, 0]
const MODES = ['off', 'on', 'adaptive']

const startSpeed = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'slow' : 'normal'

function VsyncDemo() {
  const { t, i18n } = useTranslation()
  const [mode, setMode] = useState('off')
  const [fps, setFps] = useState(90)
  const [hz, setHz] = useState(REFRESH_RATES[0])
  const [speed, setSpeed] = useState(startSpeed)
  const settings = { mode, fps, hz }
  const settingsRef = useRef(settings)
  const simRef = useRef(null)
  if (simRef.current === null) simRef.current = createSimulation(settings)
  const timelineRef = useRef(null)
  const levels = t('settings.vsync.levels', { returnObjects: true })
  const labels = { gpu: t('demos.vsync.gpu'), monitor: t('demos.vsync.monitor') }
  const { gpu, monitor } = labels
  const { shown, tears, lag } = measure(settings)
  const fast = fps >= hz

  // the last moments are worked out again with the new settings, so a change shows at once
  // even in slow motion or while paused, and the camera stays where it was
  useEffect(() => {
    settingsRef.current = { mode, fps, hz }
    simRef.current = createSimulation(settingsRef.current, simRef.current.now)
  }, [mode, fps, hz])

  // at normal speed the live timeline would only be a blur, so it shows a still example
  useEffect(() => {
    if (speed !== 'normal') return undefined
    const example = createSimulation({ mode, fps, hz })
    const canvas = timelineRef.current
    const draw = () => drawTimeline(canvas, example, { gpu, monitor })
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [speed, mode, fps, hz, gpu, monitor])

  const update = useCallback(
    (sim) => {
      if (speed !== 'normal' && timelineRef.current) {
        drawTimeline(timelineRef.current, sim, { gpu, monitor })
      }
    },
    [speed, gpu, monitor],
  )

  const number = (value, digits = 0) =>
    value.toLocaleString(i18n.language, { maximumFractionDigits: digits })

  const panel = (
    <>
      <OptionGroup
        label={t('settings.vsync.name')}
        options={MODES.map((value, index) => ({ value, label: levels[index] }))}
        value={mode}
        onChange={setMode}
        hint={t(`demos.vsync.hints.${mode}${mode === 'off' ? '' : fast ? 'Fast' : 'Slow'}`, {
          fps,
          hz,
          shown: number(shown),
        })}
      />
      <label className={styles.slider}>
        <span className={styles.name}>{t('demos.vsync.fps')}</span>
        <span className={styles.value}>{fps} FPS</span>
        <input
          type="range"
          min={MIN_FPS}
          max={MAX_FPS}
          step="5"
          value={fps}
          onChange={(event) => setFps(Number(event.target.value))}
        />
        <span className={styles.note}>{t('demos.vsync.fpsHint')}</span>
      </label>
      <OptionGroup
        label={t('demos.vsync.refresh')}
        options={REFRESH_RATES.map((value) => ({ value, label: `${value} Hz` }))}
        value={hz}
        onChange={setHz}
        hint={t('demos.vsync.refreshHint', { time: number(1000 / hz, 1) })}
      />
      <OptionGroup
        label={t('demos.vsync.speed')}
        options={['normal', 'slow', 'paused'].map((value) => ({
          value,
          label: t(`demos.vsync.speeds.${value}`),
        }))}
        value={speed}
        onChange={setSpeed}
        hint={t(`demos.vsync.speedHints.${speed}`)}
      />
      <dl className={styles.stats}>
        <dt>{t('demos.vsync.shown')}</dt>
        <dd>{number(shown)} FPS</dd>
        <dt>{t('demos.vsync.tears')}</dt>
        <dd>{tears ? `≈ ${number(tears)}` : 0}</dd>
        <dt>{t('demos.vsync.lag')}</dt>
        <dd>{number(lag)} ms</dd>
      </dl>
      <p className={styles.statsNote}>{t('demos.vsync.statsHint')}</p>
    </>
  )

  const timeline = (
    <figure className={styles.timeline}>
      <canvas ref={timelineRef} aria-hidden="true" />
      <figcaption>
        {t('demos.vsync.timeline')}{' '}
        <span>{t(`demos.vsync.${waitsForMonitor(settings) ? 'waitKey' : 'tearKey'}`)}</span>
      </figcaption>
    </figure>
  )

  return (
    <DemoViewer camera={CAMERA} target={TARGET} panel={panel} overlay={timeline}>
      <VsyncScene simRef={simRef} settingsRef={settingsRef} speed={speed} onFrame={update} />
    </DemoViewer>
  )
}

export default VsyncDemo
