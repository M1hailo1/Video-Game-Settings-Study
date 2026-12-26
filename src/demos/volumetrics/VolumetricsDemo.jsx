import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../../i18n/decimals.js'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { createNight } from './night.js'
import { LIGHTS } from './shaders.js'
import Street from './Street.jsx'
import styles from './VolumetricsDemo.module.css'

// same order as settings.volumetrics.levels
const LEVELS = {
  off: { mode: 'off' },
  plain: { mode: 'plain' },
  low: { mode: 'volumetric', steps: 16, scale: 4 },
  high: { mode: 'volumetric', steps: 64, scale: 2 },
}
const STEPS = [8, 16, 32, 64, 128]
const SCALES = [1, 2, 4]
const CLEANUPS = ['none', 'noise', 'blur']
const CAMERA = { position: [2.5, 2.15, 6.4], fov: 52, near: 0.1, far: 90 }
const TARGET = [-0.5, 1.5, -4]
const CANVAS = { shadows: 'percentage' }
const SLIDERS = {
  density: { min: 0.01, max: 0.15, step: 0.01 },
  forward: { min: 0, max: 0.8, step: 0.05 },
}

const matches = (level, state) =>
  level.mode === state.mode &&
  (level.mode !== 'volumetric' || (level.steps === state.steps && level.scale === state.scale))

function VolumetricsDemo() {
  const { t } = useTranslation()
  const [night] = useState(createNight)
  const [quality, setQuality] = useState(LEVELS.high)
  const [values, setValues] = useState({ density: 0.05, forward: 0.35 })
  const [cleanup, setCleanup] = useState('blur')
  const [only, setOnly] = useState(false)
  const [uv, setUv] = useState(true)
  const [pixels, setPixels] = useState(0)

  const text = (key, options) => t(`demos.volumetrics.${key}`, options)
  const labels = useMemo(() => t('demos.volumetrics.signs', { returnObjects: true }), [t])
  const names = t('settings.volumetrics.levels', { returnObjects: true })
  const keys = Object.keys(LEVELS)
  const level = keys.find((key) => matches(LEVELS[key], quality))
  const { mode, steps = 64, scale = 2 } = quality
  const volumetric = mode === 'volumetric'
  const settings = { night, uv, labels, mode, steps, scale, cleanup, only, ...values }
  const left = mode === 'plain' ? 'off' : 'plain'
  const format = {
    density: (value) => `${Math.round(value * 100)}%`,
    forward: (value) => decimals(value, 2),
  }

  const panel = (
    <>
      <OptionGroup
        label={text('level')}
        options={keys.map((value, i) => ({ value, label: names[i] }))}
        value={level}
        onChange={(key) => setQuality(LEVELS[key])}
        columns={2}
        hint={text(`levelHints.${level ?? 'custom'}`)}
      />
      <OptionGroup
        label={text('lamp')}
        options={[true, false].map((value) => ({ value, label: text(value ? 'uv' : 'white') }))}
        value={uv}
        onChange={setUv}
        hint={text(uv ? 'uvHint' : 'whiteHint')}
      />
      <OptionGroup
        label={text('view')}
        options={[false, true].map((value) => ({ value, label: text(value ? 'only' : 'final') }))}
        value={only}
        onChange={setOnly}
        disabled={mode === 'off'}
        hint={text('viewHint')}
      />
      <fieldset className={styles.sliders} disabled={mode === 'off'}>
        {Object.entries(SLIDERS).map(([name, range]) => (
          <label key={name}>
            <span>{text(name)}</span>
            <output>{format[name](values[name])}</output>
            <input
              type="range"
              {...range}
              value={values[name]}
              disabled={name === 'forward' && !volumetric}
              onChange={(event) => setValues({ ...values, [name]: Number(event.target.value) })}
            />
          </label>
        ))}
        <p>{text('slidersHint')}</p>
      </fieldset>
      <OptionGroup
        label={text('steps')}
        options={STEPS.map((value) => ({ value, label: value }))}
        value={steps}
        onChange={(value) => setQuality({ ...quality, steps: value })}
        columns={5}
        disabled={!volumetric}
        hint={text('stepsHint')}
      />
      <OptionGroup
        label={text('resolution')}
        options={SCALES.map((value) => ({ value, label: text(`scales.${value}`) }))}
        value={scale}
        onChange={(value) => setQuality({ ...quality, scale: value })}
        columns={3}
        disabled={!volumetric}
        hint={text('resolutionHint')}
      />
      <OptionGroup
        label={text('cleanup')}
        options={CLEANUPS.map((value) => ({ value, label: text(`cleanups.${value}`) }))}
        value={cleanup}
        onChange={setCleanup}
        columns={3}
        disabled={!volumetric}
        hint={text(`cleanupHints.${cleanup}`)}
      />
      <dl className={styles.stats}>
        <dt>{text('points')}</dt>
        <dd>{text('millions', { count: volumetric ? decimals((pixels * steps) / 1e6) : 0 })}</dd>
        <dt>{text('lights')}</dt>
        <dd>{volumetric ? LIGHTS : 0}</dd>
      </dl>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      canvasProps={CANVAS}
      panel={panel}
      compare={{
        scene: <Street {...settings} mode={left} />,
        labels: [names[keys.indexOf(left)], level ? names[keys.indexOf(level)] : text('custom')],
      }}
    >
      <Street {...settings} main onSize={setPixels} />
    </DemoViewer>
  )
}

export default VolumetricsDemo
