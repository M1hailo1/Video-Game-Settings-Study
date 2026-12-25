import { useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import styles from './ReflectionsDemo.module.css'
import Street from './Street.jsx'

const METHODS = ['off', 'cubemap', 'ssr', 'rt'] // same order as settings.reflections.levels
const VIEWS = { street: [0.7, 1.75, 8.8], puddle: [0.3, 3.7, 5.5] }
const CAMERA = { position: VIEWS.street, fov: 56, near: 0.1, far: 220 }
const TARGET = [0, 0.3, 3]
const CANVAS = { shadows: 'percentage' }
const STEPS = [16, 32, 64, 128]
const PUDDLES = { trailer: 0.6, game: 0.45 }
const SLIDERS = ['wetness', 'roughness']

function LookFrom({ view }) {
  const controls = useThree((state) => state.controls)
  const last = useRef(view)
  useEffect(() => {
    if (!controls || last.current === view) return
    last.current = view
    controls.target.set(...TARGET)
    controls.object.position.set(...VIEWS[view])
    controls.update()
  }, [controls, view])
  return null
}

function ReflectionsDemo() {
  const { t } = useTranslation()
  const [method, setMethod] = useState('rt')
  const [view, setView] = useState('street')
  const [missing, setMissing] = useState(false)
  const [values, setValues] = useState({ wetness: PUDDLES.trailer, roughness: 0.1 })
  const [steps, setSteps] = useState(64)
  const [half, setHalf] = useState(false)

  const text = (key, options) => t(`demos.reflections.${key}`, options)
  const labels = useMemo(() => t('demos.reflections.signs', { returnObjects: true }), [t])
  const names = t('settings.reflections.levels', { returnObjects: true })
  const settings = { labels, method, missing, ...values, steps, half }
  const preset = Object.keys(PUDDLES).find((name) => PUDDLES[name] === values.wetness)

  const panel = (
    <>
      <OptionGroup
        label={text('method')}
        options={METHODS.map((value, i) => ({ value, label: names[i] }))}
        value={method}
        onChange={setMethod}
        columns={2}
        hint={text(`methodHints.${method}`)}
      />
      <OptionGroup
        label={text('view')}
        options={Object.keys(VIEWS).map((value) => ({ value, label: text(`views.${value}`) }))}
        value={view}
        onChange={setView}
        hint={text('viewHint')}
      />
      <OptionGroup
        label={text('missing')}
        options={[false, true].map((value) => ({
          value,
          label: t(`viewer.${value ? 'on' : 'off'}`),
        }))}
        value={missing}
        onChange={setMissing}
        disabled={method !== 'ssr'}
        hint={text(method === 'ssr' ? 'missingHint' : 'missingOnlySsr')}
      />
      {method === 'ssr' && missing && (
        <ul className={styles.legend}>
          <li className={styles.outside}>{text('outside')}</li>
          <li className={styles.hidden}>{text('hidden')}</li>
        </ul>
      )}
      <OptionGroup
        label={text('puddles')}
        options={Object.keys(PUDDLES).map((value) => ({ value, label: text(`sizes.${value}`) }))}
        value={preset}
        onChange={(name) => setValues({ ...values, wetness: PUDDLES[name] })}
        hint={text('puddlesHint')}
      />
      <fieldset className={styles.sliders}>
        {SLIDERS.map((name) => (
          <label key={name}>
            <span>{text(name)}</span>
            <output>{Math.round(values[name] * 100)}%</output>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={values[name]}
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
        onChange={setSteps}
        columns={4}
        disabled={method !== 'ssr'}
        hint={text('stepsHint')}
      />
      <OptionGroup
        label={text('resolution')}
        options={[false, true].map((value) => ({ value, label: text(value ? 'half' : 'full') }))}
        value={half}
        onChange={setHalf}
        disabled={method === 'off'}
        hint={text('resolutionHint')}
      />
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      canvasProps={CANVAS}
      panel={panel}
      compare={{
        scene: <Street {...settings} method="off" />,
        labels: [names[0], names[METHODS.indexOf(method)]],
      }}
    >
      <Street {...settings} />
      <LookFrom view={view} />
    </DemoViewer>
  )
}

export default ReflectionsDemo
