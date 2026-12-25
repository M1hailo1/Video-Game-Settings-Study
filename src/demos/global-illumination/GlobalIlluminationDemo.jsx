import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import GlobalIllumination from './GlobalIllumination.jsx'
import styles from './GlobalIlluminationDemo.module.css'
import { METHODS, WALL_COLORS } from './pipeline.js'
import { PIXEL_RAYS, PROBE_RAYS, PROBES } from './shaders.js'

const CAMERA = { position: [0.5, 1.75, 5.7], fov: 58, near: 0.1, far: 80 }
const TARGET = [-1.7, 1.55, -1.5]
const BOUNCES = [1, 2, 3, 4]
const START = { sun: 37, open: 100, wall: 'red' }
const SLIDERS = { sun: { min: 30, max: 90, unit: '°' }, open: { min: 0, max: 100, unit: '%' } }
const same = (a, b) => Object.keys(START).every((name) => a[name] === b[name])

function GlobalIlluminationDemo() {
  const { t } = useTranslation()
  const [method, setMethod] = useState('rt')
  const [only, setOnly] = useState(false)
  const [bounces, setBounces] = useState(4)
  const [state, setState] = useState(START)
  const [bakedState, setBakedState] = useState(START)
  const [progress, setProgress] = useState(0)
  const [showProbes, setShowProbes] = useState(false)

  const text = (key, options) => t(`demos.globalIllumination.${key}`, options)
  const labels = useMemo(() => t('demos.globalIllumination.signs', { returnObjects: true }), [t])
  const names = t('settings.global-illumination.levels', { returnObjects: true })
  const settings = { labels, method, only, bounces, showProbes, bakedState, ...state }
  const off = method === 'off'
  const baking = method === 'baked' && progress < 1
  const stale = !same(state, bakedState)
  const choice = (value) => ({ value, label: t(`viewer.${value ? 'on' : 'off'}`) })
  const probeCount = PROBES.count.reduce((a, b) => a * b)

  const bake = () => {
    setBakedState(state)
    setProgress(0)
  }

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
      <fieldset className={styles.sliders}>
        {Object.entries(SLIDERS).map(([name, { unit, ...range }]) => (
          <label key={name}>
            <span>{text(name)}</span>
            <output>
              {state[name]}
              {unit}
            </output>
            <input
              type="range"
              {...range}
              value={state[name]}
              onChange={(event) => setState({ ...state, [name]: Number(event.target.value) })}
            />
          </label>
        ))}
      </fieldset>
      <OptionGroup
        label={text('wall')}
        options={WALL_COLORS.map((value) => ({ value, label: text(`walls.${value}`) }))}
        value={state.wall}
        onChange={(wall) => setState({ ...state, wall })}
        columns={2}
        hint={text('changeHint')}
      />
      {method === 'baked' && (
        <div className={styles.bake}>
          <button type="button" onClick={bake} disabled={baking || !stale}>
            {baking
              ? text('baking', { percent: Math.round(progress * 100) })
              : text(stale ? 'bake' : 'bakedNow')}
          </button>
          <p>{text(stale ? 'staleHint' : 'bakeHint')}</p>
        </div>
      )}
      <OptionGroup
        label={text('view')}
        options={[false, true].map((value) => ({ value, label: text(value ? 'only' : 'final') }))}
        value={only}
        onChange={setOnly}
        hint={text('viewHint')}
      />
      <OptionGroup
        label={text('bounces')}
        options={BOUNCES.map((value) => ({ value, label: value }))}
        value={bounces}
        onChange={setBounces}
        columns={4}
        disabled={off}
        hint={text('bouncesHint')}
      />
      <OptionGroup
        label={text('probes')}
        options={[false, true].map(choice)}
        value={showProbes}
        onChange={setShowProbes}
        disabled={method !== 'probes'}
        hint={text(method === 'probes' ? 'probesHint' : 'probesOnly')}
      />
      <dl className={styles.stats}>
        <dt>{text('rays')}</dt>
        <dd>{text(`rayCounts.${method}`, { rays: method === 'rt' ? PIXEL_RAYS : PROBE_RAYS })}</dd>
        <dt>{text('stored')}</dt>
        <dd>{text(`storedIn.${method}`, { count: probeCount })}</dd>
      </dl>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      panel={panel}
      compare={{
        scene: <GlobalIllumination {...settings} method="off" />,
        labels: [names[0], names[METHODS.indexOf(method)]],
      }}
    >
      <GlobalIllumination {...settings} onProgress={setProgress} />
    </DemoViewer>
  )
}

export default GlobalIlluminationDemo
