import { useCallback, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../../i18n/decimals.js'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { drawMotion, remember } from './graph.js'
import { createRun, explode } from './mine.js'
import Mine from './Mine.jsx'
import { KINDS, LEVELS, missAt, NOISES, PACES, REACH, strengthOf } from './shake.js'
import styles from './CameraShakeDemo.module.css'

const KEYS = Object.keys(LEVELS)
const SLIDERS = ['shake', 'bob']
const CENTERS = ['none', 'aim', 'dot']
const BLASTS = { near: 7, far: 20 }
const NUMBERS = ['trauma', 'moved', 'turned', 'miss']
const CAMERA = { position: [0, 1.6, 0], fov: 68, near: 0.05, far: 60 }
const CANVAS = { shadows: 'percentage' }
const TARGET_AT = 20
const BOB_PEAK = 0.026 * PACES.run.bob

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function CameraShakeDemo() {
  const { t } = useTranslation()
  const [run] = useState(createRun)
  const [values, setValues] = useState(() => LEVELS[calm() ? 'off' : 'full'])
  const [kind, setKind] = useState('both')
  const [noise, setNoise] = useState('smooth')
  const [pace, setPace] = useState(() => (calm() ? 'stand' : 'walk'))
  const [collapsing, setCollapsing] = useState(() => !calm())
  const [center, setCenter] = useState('none')
  const graphRef = useRef(null)
  const numbersRef = useRef({})
  const traceRef = useRef([])
  const writtenRef = useRef(0)

  const text = (key, options) => t(`demos.cameraShake.${key}`, options)
  const names = t('settings.camera-shake.levels', { returnObjects: true })
  const labels = useMemo(() => t('demos.cameraShake.signs', { returnObjects: true }), [t])
  const level = KEYS.find((key) => SLIDERS.every((name) => LEVELS[key][name] === values[name]))
  const other = level === 'off' ? 'full' : 'off'
  const settings = { ...values, kind, noise }
  const { shake } = values

  // called every frame from inside the canvas, so it writes to the page directly
  const showFrame = useCallback(
    (offset, hit, step) => {
      const trace = traceRef.current
      remember(trace, {
        time: run.time,
        hit: kind === 'move' ? hit.x / REACH.x : hit.yaw / REACH.yaw,
        step: step.y / BOB_PEAK,
        limit: strengthOf(run.trauma) * shake,
        miss: missAt(offset, TARGET_AT),
      })
      if (graphRef.current) drawMotion(graphRef.current, trace)
      if (run.time - writtenRef.current < 0.15) return
      writtenRef.current = run.time
      const recent = trace.filter(({ time }) => time > run.time - 3)
      const degrees = (Math.hypot(offset.yaw, offset.pitch, offset.roll) * 180) / Math.PI
      const shown = {
        trauma: `${Math.round(run.trauma * 100)}%`,
        moved: `${decimals(Math.hypot(offset.x, offset.y) * 100)} cm`,
        turned: `${decimals(degrees)}°`,
        miss: `${Math.round(Math.max(...recent.map(({ miss }) => miss)) * 100)} cm`,
      }
      for (const name of NUMBERS) {
        if (numbersRef.current[name]) numbersRef.current[name].textContent = shown[name]
      }
    },
    [run, kind, shake],
  )

  const choice = (name, options, value, onChange, extra) => (
    <OptionGroup
      label={text(name)}
      options={options.map((option) => ({ value: option, label: text(`${name}s.${option}`) }))}
      value={value}
      onChange={onChange}
      hint={text(`${name}Hints.${value}`)}
      {...extra}
    />
  )

  const panel = (
    <>
      <OptionGroup
        label={text('level')}
        options={KEYS.map((value, i) => ({ value, label: names[i] }))}
        value={level}
        onChange={(key) => setValues(LEVELS[key])}
        columns={3}
        hint={text(`levelHints.${level ?? 'custom'}`)}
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
      <section className={styles.blast}>
        <h3>{text('blast')}</h3>
        <div>
          {Object.entries(BLASTS).map(([name, distance]) => (
            <button key={name} type="button" onClick={() => explode(run, distance)}>
              {text(`blasts.${name}`)}
            </button>
          ))}
        </div>
        <p>{text('blastHint')}</p>
      </section>
      {choice('pace', Object.keys(PACES), pace, setPace, { columns: 3 })}
      <OptionGroup
        label={text('collapse')}
        options={[true, false].map((value) => ({
          value,
          label: text(value ? 'collapseOn' : 'collapseOff'),
        }))}
        value={collapsing}
        onChange={setCollapsing}
        hint={text('collapseHint')}
      />
      {choice('kind', KINDS, kind, setKind, { columns: 3, disabled: !shake })}
      {choice('noise', NOISES, noise, setNoise, { disabled: !shake })}
      {choice('center', CENTERS, center, setCenter, { columns: 3 })}
      <dl className={styles.stats}>
        {NUMBERS.map((name) => [
          <dt key={name}>{text(`numbers.${name}`)}</dt>,
          <dd
            key={`${name} value`}
            ref={(element) => {
              numbersRef.current[name] = element
            }}
          />,
        ])}
      </dl>
    </>
  )

  const scene = { run, labels, aim: center === 'aim' }

  return (
    <DemoViewer
      camera={CAMERA}
      canvasProps={CANVAS}
      controls={false}
      panel={panel}
      inset={
        <>
          {center === 'aim' && <div className={styles.cross} />}
          {center === 'dot' && <div className={styles.dot} />}
          <figure className={styles.graph}>
            <canvas ref={graphRef} aria-hidden="true" />
            <figcaption>
              <span className={styles.hits}>{text('graphHits')}</span>
              <span>{text('graphSteps')}</span>
            </figcaption>
          </figure>
        </>
      }
      compare={{
        scene: <Mine {...scene} settings={{ ...settings, ...LEVELS[other] }} />,
        labels: [names[KEYS.indexOf(other)], level ? names[KEYS.indexOf(level)] : text('custom')],
      }}
    >
      <Mine
        {...scene}
        main
        pace={pace}
        collapsing={collapsing}
        settings={settings}
        onFrame={showFrame}
      />
    </DemoViewer>
  )
}

export default CameraShakeDemo
