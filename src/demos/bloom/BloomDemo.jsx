import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import BloomScene from './BloomScene.jsx'
import styles from './BloomDemo.module.css'

const INTENSITIES = [0.3, 0.6, 1.2]
const THRESHOLDS = [0.3, 1, 3]
const RADII = { small: 0, medium: 0.4, large: 0.8 }
// same order as settings.bloom.levels; Off keeps the other values
const PRESETS = [
  { enabled: false },
  { enabled: true, intensity: 0.3, threshold: 1, radius: 'small' },
  { enabled: true, intensity: 0.6, threshold: 1, radius: 'medium' },
]
const CAMERA = { position: [2, 2.5, 8], fov: 50 }
const TARGET = [0, 3, -6]

function BloomDemo() {
  const { t, i18n } = useTranslation()
  const [enabled, setEnabled] = useState(true)
  const [intensity, setIntensity] = useState(PRESETS[2].intensity)
  const [threshold, setThreshold] = useState(PRESETS[2].threshold)
  const [radius, setRadius] = useState(PRESETS[2].radius)
  const [glowOnly, setGlowOnly] = useState(false)
  const sizeRef = useRef(null)
  const memoryRef = useRef(null)

  const levels = t('settings.bloom.levels', { returnObjects: true })
  const off = !enabled
  const preset = off
    ? 0
    : PRESETS.findIndex(
        (p) => p.intensity === intensity && p.threshold === threshold && p.radius === radius,
      )

  const choosePreset = (index) => {
    setEnabled(PRESETS[index].enabled)
    if (!PRESETS[index].enabled) return
    setIntensity(PRESETS[index].intensity)
    setThreshold(PRESETS[index].threshold)
    setRadius(PRESETS[index].radius)
  }

  const bloom = { intensity: enabled ? intensity : 0, threshold, radius: RADII[radius], glowOnly }

  const panel = (
    <>
      <OptionGroup
        label={t('demos.bloom.preset')}
        options={levels.map((label, index) => ({ value: index, label }))}
        value={preset}
        onChange={choosePreset}
        hint={t(preset === -1 ? 'demos.bloom.customHint' : 'demos.bloom.presetHint')}
      />
      <OptionGroup
        label={t('demos.bloom.intensity')}
        options={INTENSITIES.map((value) => ({
          value,
          label: value.toLocaleString(i18n.language),
        }))}
        value={intensity}
        onChange={setIntensity}
        disabled={off}
        hint={t('demos.bloom.intensityHint')}
      />
      <OptionGroup
        label={t('demos.bloom.threshold')}
        options={THRESHOLDS.map((value) => ({ value, label: value.toLocaleString(i18n.language) }))}
        value={threshold}
        onChange={setThreshold}
        disabled={off}
        hint={t('demos.bloom.thresholdHint')}
      />
      <OptionGroup
        label={t('demos.bloom.radius')}
        options={Object.keys(RADII).map((value) => ({
          value,
          label: t(`demos.bloom.radii.${value}`),
        }))}
        value={radius}
        onChange={setRadius}
        disabled={off}
        hint={t('demos.bloom.radiusHint')}
      />
      <OptionGroup
        label={t('demos.bloom.view')}
        options={[
          { value: false, label: t('demos.bloom.final') },
          { value: true, label: t('demos.bloom.glowOnly') },
        ]}
        value={glowOnly}
        onChange={setGlowOnly}
        disabled={off}
        hint={t('demos.bloom.viewHint')}
      />

      <dl className={styles.stats}>
        <dt>{t('demos.bloom.glowSize')}</dt>
        <dd ref={sizeRef}>--</dd>
        <dt>{t('demos.bloom.passes')}</dt>
        <dd>{off ? 0 : 13}</dd>
        <dt>{t('demos.bloom.memory')}</dt>
        <dd ref={memoryRef}>--</dd>
      </dl>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      panel={panel}
      compare={{
        scene: <BloomScene bloom={{ ...bloom, intensity: 0 }} />,
        labels: [levels[0], preset === -1 ? t('demos.bloom.custom') : levels[preset]],
      }}
    >
      <BloomScene bloom={bloom} sizeRef={sizeRef} memoryRef={memoryRef} />
    </DemoViewer>
  )
}

export default BloomDemo
