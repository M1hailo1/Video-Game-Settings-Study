import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import CoastRoad from './CoastRoad.jsx'
import FrameGeneration from './FrameGeneration.jsx'
import styles from './FrameGenerationDemo.module.css'
import { drawTimeline } from './timeline.js'
import { BASES, inputLag, MULTIPLIERS, step } from './timing.js'

const CAMERA = { position: [2.9, 2.1, 6.4], fov: 52, near: 0.3, far: 520 }
const TARGET = [-0.3, 0.9, -0.6]
const CANVAS = { shadows: 'percentage', gl: { antialias: false } }
const VIEWS = ['image', 'motion', 'error']
const SPEEDS = ['normal', 'slow', 'paused']

const startSpeed = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'slow' : 'normal'

function FrameGenerationDemo() {
  const { t, i18n } = useTranslation()
  const [multiplier, setMultiplier] = useState(2)
  const [base, setBase] = useState(30)
  const [speed, setSpeed] = useState(startSpeed)
  const [bakedHud, setBakedHud] = useState(false)
  const [view, setView] = useState('image')
  const timeRef = useRef(5000)
  const mainPose = useRef(null)
  const otherPose = useRef(null)
  const timelineRef = useRef(null)
  const badgeRef = useRef(null)

  const text = (key, values) => t(`demos.frame-generation.${key}`, values)
  const levels = t('settings.frame-generation.levels', { returnObjects: true })
  const gpu = text('gpu')
  const screen = text('screen')
  const real = text('real')
  const generated = text('generated')
  const off = multiplier === 1
  const shownView = off && view === 'error' ? 'image' : view
  const milliseconds = (value) =>
    `${value.toLocaleString(i18n.language, { maximumFractionDigits: 0 })} ms`

  // at normal speed the live timeline would only be a blur, so it shows a still example
  useEffect(() => {
    if (speed !== 'normal') return undefined
    const canvas = timelineRef.current
    const draw = () =>
      drawTimeline(canvas, 12000 / base - 0.01, { base, multiplier }, { gpu, screen })
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [speed, base, multiplier, gpu, screen])

  const update = useCallback(
    (isReal) => {
      if (badgeRef.current) {
        badgeRef.current.textContent = isReal ? real : generated
        badgeRef.current.dataset.real = isReal
      }
    },
    [real, generated],
  )

  const tick = useCallback(() => {
    if (speed === 'normal') return
    drawTimeline(timelineRef.current, timeRef.current, { base, multiplier }, { gpu, screen })
  }, [speed, base, multiplier, gpu, screen])

  const move = (direction) => {
    timeRef.current = step(timeRef.current, { base, multiplier }, direction)
  }

  const panel = (
    <>
      <OptionGroup
        label={t('settings.frame-generation.name')}
        options={MULTIPLIERS.map((value, i) => ({ value, label: levels[i] }))}
        value={multiplier}
        onChange={setMultiplier}
        columns={4}
        hint={text(off ? 'offHint' : 'multiplierHint', { count: multiplier - 1 })}
      />
      <OptionGroup
        label={text('base')}
        options={BASES.map((value) => ({ value, label: `${value} FPS` }))}
        value={base}
        onChange={setBase}
        hint={text('baseHint')}
      />
      <OptionGroup
        label={text('speed')}
        options={SPEEDS.map((value) => ({ value, label: text(`speeds.${value}`) }))}
        value={speed}
        onChange={setSpeed}
        hint={text(`speedHints.${speed}`)}
      />
      <OptionGroup
        label={text('hud')}
        options={[false, true].map((value) => ({
          value,
          label: text(value ? 'hudBefore' : 'hudAfter'),
        }))}
        value={bakedHud}
        onChange={setBakedHud}
        hint={text(bakedHud ? 'hudBeforeHint' : 'hudAfterHint')}
      />
      <OptionGroup
        label={text('view')}
        options={VIEWS.map((value) => ({ value, label: text(`views.${value}`) }))}
        value={shownView}
        onChange={setView}
        disabled={off}
        hint={text(`viewHints.${off ? 'off' : shownView}`)}
      />

      <dl className={styles.stats}>
        <dt>{text('drawn')}</dt>
        <dd>{base} FPS</dd>
        <dt>{text('shown')}</dt>
        <dd>{base * multiplier} FPS</dd>
        <dt>{text('lagOff')}</dt>
        <dd>{milliseconds(inputLag({ base, multiplier: 1 }))}</dd>
        <dt>{text('lagNow')}</dt>
        <dd>{milliseconds(inputLag({ base, multiplier }))}</dd>
        <dt>{text('lagReal', { fps: base * multiplier })}</dt>
        <dd>{milliseconds(inputLag({ base: base * multiplier, multiplier: 1 }))}</dd>
      </dl>
      <p className={styles.statsNote}>{text('statsHint')}</p>
    </>
  )

  const overlay = (
    <div className={styles.overlay}>
      {speed !== 'normal' && (
        <div className={styles.steps}>
          {speed === 'paused' && (
            <button type="button" onClick={() => move(-1)}>
              {text('previous')}
            </button>
          )}
          <span ref={badgeRef} className={styles.badge} />
          {speed === 'paused' && (
            <button type="button" onClick={() => move(1)}>
              {text('next')}
            </button>
          )}
        </div>
      )}
      <figure className={styles.timeline}>
        <canvas ref={timelineRef} aria-hidden="true" />
        <figcaption>
          <span className={styles.key} data-real="true">
            {real}
          </span>
          <span className={styles.key}>{generated}</span>
          <span>{text('lineKey')}</span>
        </figcaption>
      </figure>
    </div>
  )

  const shared = { timeRef, base, speed, bakedHud }

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      canvasProps={CANVAS}
      panel={panel}
      overlay={overlay}
      compare={{
        scene: (
          <>
            <CoastRoad poseRef={otherPose} />
            <FrameGeneration {...shared} poseRef={otherPose} multiplier={1} />
          </>
        ),
        labels: [
          `${base} FPS`,
          off ? `${base} FPS` : `${levels[multiplier - 1]}, ${base * multiplier} FPS`,
        ],
      }}
    >
      <CoastRoad poseRef={mainPose} />
      <FrameGeneration
        {...shared}
        poseRef={mainPose}
        multiplier={multiplier}
        view={off ? 'image' : shownView}
        driver
        onPicture={update}
        onTick={tick}
      />
    </DemoViewer>
  )
}

export default FrameGenerationDemo
