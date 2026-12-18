import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { drawGauge, drawResponse } from './charts.js'
import styles from './DeadzoneDemo.module.css'
import DeadzoneScene from './DeadzoneScene.jsx'
import { driftSpeed, MAX_SIZE, PRESETS, WEAR } from './stick.js'

const CAMERA = { position: [0, 1, 6.6], fov: 40 }

const percent = ({ x, y }) => `${Math.round(Math.min(1, Math.hypot(x, y)) * 100)}%`

function DeadzoneDemo() {
  const { t, i18n } = useTranslation()
  const [size, setSize] = useState(PRESETS[0])
  const [shape, setShape] = useState('radial')
  const [rescale, setRescale] = useState(true)
  const [wear, setWear] = useState('used')
  const [mode, setMode] = useState('bot')
  const [realStick, setRealStick] = useState(false)
  const settings = { size: size / 100, shape, rescale }
  const settingsRef = useRef(settings)
  useEffect(() => {
    settingsRef.current = { size: size / 100, shape, rescale }
  }, [size, shape, rescale])
  const gaugeRef = useRef(null)
  const graphRef = useRef(null)
  const tiltRef = useRef(null)
  const outputRef = useRef(null)
  const trailRef = useRef([])
  const levels = t('settings.deadzone.levels', { returnObjects: true })
  const drift = driftSpeed(wear, settings)

  const chooseMode = useCallback((next) => {
    // a focused radio button would otherwise take the arrow keys meant for the stick
    if (next === 'you') document.activeElement?.blur()
    setMode(next)
  }, [])
  const takeOver = useCallback(() => chooseMode('you'), [chooseMode])
  const leave = useCallback(() => chooseMode('bot'), [chooseMode])

  // called every frame from inside the canvas, so it writes to the page directly
  const update = useCallback((frame) => {
    if (gaugeRef.current) drawGauge(gaugeRef.current, { ...frame, trail: trailRef.current })
    if (graphRef.current) drawResponse(graphRef.current, frame)
    if (tiltRef.current) tiltRef.current.textContent = percent(frame.raw)
    if (outputRef.current) outputRef.current.textContent = percent(frame.out)
    setRealStick(frame.real)
  }, [])

  const panel = (
    <>
      <OptionGroup
        label={t('demos.deadzone.preset')}
        options={PRESETS.map((value, index) => ({ value, label: levels[index] }))}
        value={size}
        onChange={setSize}
      />
      <label className={styles.slider}>
        <span className={styles.name}>{t('demos.deadzone.size')}</span>
        <span className={styles.value}>{size}%</span>
        <input
          type="range"
          min="0"
          max={MAX_SIZE}
          value={size}
          onChange={(event) => setSize(Number(event.target.value))}
        />
        <span className={styles.note}>
          {t(`demos.deadzone.sizeHints.${drift > 0 ? 'drift' : 'still'}`)}
        </span>
      </label>

      <OptionGroup
        label={t('demos.deadzone.wear')}
        options={Object.keys(WEAR).map((value) => ({
          value,
          label: t(`demos.deadzone.wears.${value}`),
        }))}
        value={wear}
        onChange={setWear}
        disabled={realStick}
        hint={t(`demos.deadzone.${realStick ? 'realStick' : 'wearHint'}`)}
      />
      <OptionGroup
        label={t('demos.deadzone.shape')}
        options={['radial', 'axial'].map((value) => ({
          value,
          label: t(`demos.deadzone.shapes.${value}`),
        }))}
        value={shape}
        onChange={setShape}
        hint={t(`demos.deadzone.shapeHints.${shape}`)}
      />
      <OptionGroup
        label={t('demos.deadzone.edge')}
        options={[
          { value: true, label: t('demos.deadzone.smooth') },
          { value: false, label: t('demos.deadzone.jump') },
        ]}
        value={rescale}
        onChange={setRescale}
        hint={t(`demos.deadzone.edgeHints.${rescale ? 'smooth' : 'jump'}`)}
      />

      <figure className={styles.graph}>
        <canvas ref={graphRef} aria-hidden="true" />
        <figcaption>{t('demos.deadzone.graph')}</figcaption>
      </figure>

      <OptionGroup
        label={t('demos.deadzone.control')}
        options={[
          { value: 'bot', label: t('demos.deadzone.bot') },
          { value: 'you', label: t('demos.deadzone.you') },
        ]}
        value={mode}
        onChange={chooseMode}
        hint={t(`demos.deadzone.controlHints.${mode}`)}
      />

      <dl className={styles.stats}>
        <dt>{t('demos.deadzone.tilt')}</dt>
        <dd ref={tiltRef}>–</dd>
        <dt>{t('demos.deadzone.output')}</dt>
        <dd ref={outputRef}>–</dd>
        <dt>{t('demos.deadzone.drift')}</dt>
        <dd>
          {realStick
            ? '–'
            : `${drift.toLocaleString(i18n.language, { maximumFractionDigits: 1 })} °/s`}
        </dd>
      </dl>
    </>
  )

  const gauge = (
    <figure className={styles.gauge}>
      <canvas ref={gaugeRef} aria-hidden="true" />
      <figcaption>
        <span className={styles.inputKey}>{t('demos.deadzone.keyStick')}</span>
        <span className={styles.outputKey}>{t('demos.deadzone.keyGame')}</span>
        <span className={styles.zoneKey}>{t('demos.deadzone.keyZone')}</span>
      </figcaption>
    </figure>
  )

  return (
    <DemoViewer camera={CAMERA} panel={panel} controls={false} overlay={gauge}>
      <DeadzoneScene
        settingsRef={settingsRef}
        wear={wear}
        mode={mode}
        onTakeOver={takeOver}
        onLeave={leave}
        onFrame={update}
      />
    </DemoViewer>
  )
}

export default DeadzoneDemo
