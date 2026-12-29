import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { EYE, FOV, PRESETS } from './assist.js'
import styles from './AimAssistDemo.module.css'
import AimAssistScene from './AimAssistScene.jsx'

const PARTS = ['slowdown', 'magnetism', 'snap']
const CAMERA = { position: [0, EYE, 0], fov: FOV, near: 0.05 }
const CANVAS = { shadows: 'percentage' }
const CLASSES = {
  crosshair: styles.crosshair,
  marker: styles.marker,
  show: styles.show,
  onTarget: styles.onTarget,
}

const matchingPreset = (values) =>
  Object.keys(PRESETS).find((name) => PARTS.every((p) => PRESETS[name][p] === values[p])) ??
  'custom'

function AimAssistDemo() {
  const { t } = useTranslation()
  const [values, setValues] = useState(PRESETS.standard)
  const [mode, setMode] = useState('bot')
  const [showZones, setShowZones] = useState(true)
  const settingsRef = useRef(values)
  useEffect(() => {
    settingsRef.current = values
  }, [values])
  const statRefs = useRef({})
  const preset = matchingPreset(values)
  const levels = t('settings.aim-assist.levels', { returnObjects: true })

  const chooseMode = useCallback((next) => {
    // a focused radio button would otherwise take the arrow keys meant for aiming
    if (next === 'you') document.activeElement?.blur()
    setMode(next)
  }, [])
  const takeOver = useCallback(() => chooseMode('you'), [chooseMode])
  const leave = useCallback(() => chooseMode('bot'), [chooseMode])

  // called a few times a second from inside the canvas, so it writes to the page directly
  const showStats = useCallback((stats) => {
    const write = (name, text) => {
      if (statRefs.current[name]) statRefs.current[name].textContent = text
    }
    const percent = (part, whole) => (whole > 0 ? `${Math.round((100 * part) / whole)}%` : '–')
    write('hits', percent(stats.hits, stats.shots))
    write('onTarget', percent(stats.onTarget, stats.elapsed))
    write(
      'acquire',
      stats.acquired > 0 ? `${Math.round((1000 * stats.acquireTime) / stats.acquired)} ms` : '–',
    )
    write('shots', String(stats.shots))
    write('elapsed', `${Math.floor(stats.elapsed)} s`)
  }, [])

  const statRef = (name) => (element) => {
    statRefs.current[name] = element
  }

  const panel = (
    <>
      <OptionGroup
        label={t('demos.aimAssist.preset')}
        options={Object.keys(PRESETS).map((value, index) => ({ value, label: levels[index] }))}
        value={preset}
        onChange={(name) => setValues(PRESETS[name])}
        hint={t(`demos.aimAssist.presetHints.${preset}`)}
      />

      <div className={styles.sliders}>
        {PARTS.map((name) => (
          <label key={name} className={styles.slider}>
            <span className={styles.name}>{t(`demos.aimAssist.parts.${name}`)}</span>
            <span className={styles.value}>{values[name]}%</span>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={values[name]}
              onChange={(event) =>
                setValues((current) => ({ ...current, [name]: Number(event.target.value) }))
              }
            />
            <span className={styles.note}>{t(`demos.aimAssist.partHints.${name}`)}</span>
          </label>
        ))}
      </div>

      <OptionGroup
        label={t('demos.aimAssist.aiming')}
        options={[
          { value: 'bot', label: t('demos.aimAssist.bot') },
          { value: 'you', label: t('demos.aimAssist.you') },
        ]}
        value={mode}
        onChange={chooseMode}
        hint={t(`demos.aimAssist.aimingHints.${mode}`)}
      />
      <OptionGroup
        label={t('demos.aimAssist.zones')}
        options={[
          { value: true, label: t('demos.aimAssist.show') },
          { value: false, label: t('demos.aimAssist.hide') },
        ]}
        value={showZones}
        onChange={setShowZones}
        hint={t('demos.aimAssist.zonesHint')}
      />

      <dl className={styles.stats}>
        <dt>{t('demos.aimAssist.hits')}</dt>
        <dd ref={statRef('hits')}>–</dd>
        <dt>{t('demos.aimAssist.onTarget')}</dt>
        <dd ref={statRef('onTarget')}>–</dd>
        <dt>{t('demos.aimAssist.acquire')}</dt>
        <dd ref={statRef('acquire')}>–</dd>
        <dt>{t('demos.aimAssist.shots')}</dt>
        <dd ref={statRef('shots')}>0</dd>
        <dt>{t('demos.aimAssist.elapsed')}</dt>
        <dd ref={statRef('elapsed')}>0 s</dd>
      </dl>
      <p className={styles.note}>{t('demos.aimAssist.statsHint')}</p>
    </>
  )

  const overlay =
    mode === 'bot' ? (
      <button type="button" className={styles.badge} onClick={takeOver}>
        {t('demos.aimAssist.takeOver')}
      </button>
    ) : (
      <span className={styles.badge}>{t('demos.aimAssist.giveBack')}</span>
    )

  return (
    <DemoViewer
      camera={CAMERA}
      canvasProps={CANVAS}
      panel={panel}
      controls={false}
      overlay={overlay}
    >
      <AimAssistScene
        settingsRef={settingsRef}
        mode={mode}
        showZones={showZones}
        resetKey={`${values.slowdown}/${values.magnetism}/${values.snap}`}
        onTakeOver={takeOver}
        onLeave={leave}
        onStats={showStats}
        title={t('demos.aimAssist.sign')}
        classes={CLASSES}
      />
    </DemoViewer>
  )
}

export default AimAssistDemo
