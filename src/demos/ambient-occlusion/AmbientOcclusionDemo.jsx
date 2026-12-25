import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../../i18n/decimals.js'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import AmbientOcclusion from './AmbientOcclusion.jsx'
import styles from './AmbientOcclusionDemo.module.css'
import Attic from './Attic.jsx'
import { METHODS, QUALITY } from './shaders.js'

const CHOICES = ['off', ...METHODS] // same order as settings.ambient-occlusion.levels
const CAMERA = { position: [1.1, 1.75, 4.3], fov: 50, far: 60 }
const TARGET = [-0.1, 0.8, -1]
const CANVAS = { shadows: 'percentage' }
const SLIDERS = {
  radius: { min: 0.1, max: 2, step: 0.1 },
  strength: { min: 0.5, max: 4, step: 0.1 },
}

function AmbientOcclusionDemo() {
  const { t } = useTranslation()
  const [method, setMethod] = useState('gtao')
  const [quality, setQuality] = useState('medium')
  const [values, setValues] = useState({ radius: 0.5, strength: 1.5 })
  const [half, setHalf] = useState(false)
  const [blur, setBlur] = useState(true)
  const [only, setOnly] = useState(false)

  const text = (key, options) => t(`demos.ambientOcclusion.${key}`, options)
  const names = t('settings.ambient-occlusion.levels', { returnObjects: true })
  const off = method === 'off'
  const settings = { method, quality, ...values, half, blur, only }
  const labels = text('boxes', { returnObjects: true })
  const { samples } = QUALITY[quality]
  const format = {
    radius: (value) => `${decimals(value)} m`,
    strength: (value) => `${decimals(value)}×`,
  }

  const panel = (
    <>
      <OptionGroup
        label={text('method')}
        options={CHOICES.map((value, i) => ({ value, label: names[i] }))}
        value={method}
        onChange={setMethod}
        columns={2}
        hint={text(`methodHints.${method}`)}
      />
      <OptionGroup
        label={text('view')}
        options={[false, true].map((value) => ({ value, label: text(value ? 'only' : 'final') }))}
        value={only}
        onChange={setOnly}
        hint={text('viewHint')}
      />
      <OptionGroup
        label={text('quality')}
        options={Object.keys(QUALITY).map((value) => ({ value, label: text(`levels.${value}`) }))}
        value={quality}
        onChange={setQuality}
        disabled={off}
        hint={text('qualityHint', { samples })}
      />
      <fieldset className={styles.sliders} disabled={off}>
        {Object.entries(SLIDERS).map(([name, range]) => (
          <label key={name}>
            <span>{text(name)}</span>
            <output>{format[name](values[name])}</output>
            <input
              type="range"
              {...range}
              value={values[name]}
              onChange={(event) => setValues({ ...values, [name]: Number(event.target.value) })}
            />
          </label>
        ))}
        <p>{text('slidersHint')}</p>
      </fieldset>
      <OptionGroup
        label={text('blur')}
        options={[true, false].map((value) => ({ value, label: text(value ? 'on' : 'offLabel') }))}
        value={blur}
        onChange={setBlur}
        disabled={off}
        hint={text(blur ? 'blurOnHint' : 'blurOffHint')}
      />
      <OptionGroup
        label={text('resolution')}
        options={[false, true].map((value) => ({ value, label: text(value ? 'half' : 'full') }))}
        value={half}
        onChange={setHalf}
        disabled={off}
        hint={text('resolutionHint')}
      />
      <dl className={styles.stats}>
        <dt>{text('reads')}</dt>
        <dd>{off ? 0 : samples}</dd>
        <dt>{text('readsPerPixel')}</dt>
        <dd>{off ? 0 : samples / (half ? 4 : 1)}</dd>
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
        scene: (
          <>
            <Attic labels={labels} />
            <AmbientOcclusion {...settings} method="off" />
          </>
        ),
        labels: [names[0], names[CHOICES.indexOf(method)]],
      }}
    >
      <Attic labels={labels} />
      <AmbientOcclusion {...settings} />
    </DemoViewer>
  )
}

export default AmbientOcclusionDemo
