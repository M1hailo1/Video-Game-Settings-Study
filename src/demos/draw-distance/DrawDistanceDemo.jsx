import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import i18n from '../../i18n/index.js'
import { decimals } from '../../i18n/decimals.js'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import BalloonView from './BalloonView.jsx'
import styles from './DrawDistanceDemo.module.css'
import { createFlight, LEVEL_COLORS, LEVELS } from './lod.js'

const KEYS = Object.keys(LEVELS) // same order as settings.draw-distance.levels
const VIEWS = ['picture', 'levels', 'mesh']
const SMOOTHING = ['none', 'blend', 'fog']
const SPEEDS = { stop: 0, slow: 10, fast: 45 }
const CAMERA = { fov: 55, near: 0.3, far: 5200 }
const CANVAS = { shadows: 'percentage' }
const SLIDERS = {
  distance: { min: 200, max: 2000, step: 50 },
  detail: { min: 0.25, max: 4, step: 0.25 },
}

const millions = (value) =>
  value < 1e5 ? Math.round(value).toLocaleString(i18n.language) : decimals(value / 1e6, 2)

function DrawDistanceDemo() {
  const { t } = useTranslation()
  const [flight] = useState(createFlight)
  const [values, setValues] = useState(LEVELS.medium)
  const [smoothing, setSmoothing] = useState('none')
  const [view, setView] = useState('picture')
  const [speed, setSpeed] = useState(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 'stop' : 'slow',
  )
  const mapRef = useRef(null)
  const numbersRef = useRef({})

  const text = (key, options) => t(`demos.drawDistance.${key}`, options)
  const names = t('settings.draw-distance.levels', { returnObjects: true })
  const level = KEYS.find((key) =>
    Object.keys(SLIDERS).every((name) => LEVELS[key][name] === values[name]),
  )
  const other = level === 'low' ? 'ultra' : 'low'
  const settings = { ...values, smoothing, view }
  const format = {
    distance: (value) => `${value.toLocaleString(i18n.language)} m`,
    detail: (value) => `${decimals(value, 2)}×`,
  }
  const keep = (name) => (element) => {
    numbersRef.current[name] = element
  }

  // written straight to the page, several times per second is too often for React
  const showNumbers = useCallback(({ drawn, total, triangles, without }) => {
    const write = (name, value) => {
      if (numbersRef.current[name]) numbersRef.current[name].textContent = value
    }
    const unit = (value) => millions(value) + (value < 1e5 ? '' : ' M')
    write(
      'drawn',
      `${drawn.toLocaleString(i18n.language)} / ${total.toLocaleString(i18n.language)}`,
    )
    write('triangles', unit(triangles))
    write('without', unit(without))
    write('saved', `${Math.round((1 - triangles / without) * 100)}%`)
  }, [])

  const panel = (
    <>
      <OptionGroup
        label={text('level')}
        options={KEYS.map((value, i) => ({ value, label: names[i] }))}
        value={level}
        onChange={(key) => setValues(LEVELS[key])}
        columns={2}
        hint={text(level ? 'levelHint' : 'customHint')}
      />
      <fieldset className={styles.sliders}>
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
        label={text('smoothing')}
        options={SMOOTHING.map((value) => ({ value, label: text(`ways.${value}`) }))}
        value={smoothing}
        onChange={setSmoothing}
        columns={3}
        hint={text(`wayHints.${smoothing}`)}
      />
      <OptionGroup
        label={text('view')}
        options={VIEWS.map((value) => ({ value, label: text(`views.${value}`) }))}
        value={view}
        onChange={setView}
        columns={3}
        hint={text(`viewHints.${view}`)}
      />
      <OptionGroup
        label={text('flight')}
        options={Object.keys(SPEEDS).map((value) => ({ value, label: text(`speeds.${value}`) }))}
        value={speed}
        onChange={setSpeed}
        columns={3}
        hint={text('flightHint')}
      />
      <dl className={styles.stats}>
        {['drawn', 'triangles', 'without', 'saved'].map((name) => [
          <dt key={name}>{text(`numbers.${name}`)}</dt>,
          <dd key={`${name} value`} ref={keep(name)} />,
        ])}
      </dl>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      canvasProps={CANVAS}
      controls={false}
      panel={panel}
      inset={
        <div className={styles.map}>
          <canvas ref={mapRef} aria-label={text('map')} />
          <ul className={styles.legend}>
            {LEVEL_COLORS.map((color, i) => (
              <li key={color}>
                <span style={{ background: color }} />
                LOD {i}
              </li>
            ))}
          </ul>
        </div>
      }
      compare={{
        scene: <BalloonView flight={flight} settings={{ ...settings, ...LEVELS[other] }} />,
        labels: [names[KEYS.indexOf(other)], level ? names[KEYS.indexOf(level)] : text('custom')],
      }}
    >
      <BalloonView
        main
        flight={flight}
        speed={SPEEDS[speed]}
        settings={settings}
        mapRef={mapRef}
        onNumbers={showNumbers}
      />
    </DemoViewer>
  )
}

export default DrawDistanceDemo
