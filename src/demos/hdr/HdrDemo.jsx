import { useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { BANDS, PEAKS, SDR_WHITE } from './display.js'
import styles from './HdrDemo.module.css'
import HdrView from './HdrView.jsx'
import SunsetCity from './SunsetCity.jsx'

const CAMERA = { position: [0, 2.4, 9], fov: 50 }
const TARGET = [0, 1.9, 0]
const SDR = { hdr: false, peak: 1000, paperWhite: SDR_WHITE }

const hdrScreen = window.matchMedia('(dynamic-range: high)')
const watchScreen = (onChange) => {
  hdrScreen.addEventListener('change', onChange)
  return () => hdrScreen.removeEventListener('change', onChange)
}

function HdrDemo() {
  const { t, i18n } = useTranslation()
  const [settings, setSettings] = useState({ ...SDR, hdr: true })
  const [map, setMap] = useState(false)
  const [measured, setMeasured] = useState({ brightest: 0, lost: 0 })
  const [point, setPoint] = useState(null)
  const realHdr = useSyncExternalStore(watchScreen, () => hdrScreen.matches)

  const text = (key) => t(`demos.hdr.${key}`)
  const levels = t('settings.hdr.levels', { returnObjects: true })
  const change = (name) => (value) => setSettings({ ...settings, [name]: value })
  const nits = (value) =>
    t('demos.hdr.nits', {
      value: Number(value.toPrecision(value < 1 ? 1 : 2)).toLocaleString(i18n.language),
    })

  const panel = (
    <>
      <OptionGroup
        label="HDR"
        options={levels.map((label, i) => ({ value: i === 1, label }))}
        value={settings.hdr}
        onChange={change('hdr')}
        hint={text('hdrHint')}
      />
      <OptionGroup
        label={text('peak')}
        options={PEAKS.map((value) => ({ value, label: String(value) }))}
        value={settings.peak}
        onChange={change('peak')}
        columns={2}
        disabled={!settings.hdr}
        hint={text('peakHint')}
      />
      <label className={styles.slider}>
        <span className={styles.name}>{text('paperWhite')}</span>
        <span className={styles.value}>{nits(settings.hdr ? settings.paperWhite : SDR_WHITE)}</span>
        <input
          type="range"
          min={80}
          max={500}
          step={10}
          value={settings.hdr ? settings.paperWhite : SDR_WHITE}
          disabled={!settings.hdr}
          onChange={(event) => change('paperWhite')(Number(event.target.value))}
        />
        <span className={styles.note}>{text('paperWhiteHint')}</span>
      </label>
      <OptionGroup
        label={text('view')}
        options={[
          { value: false, label: text('image') },
          { value: true, label: text('map') },
        ]}
        value={map}
        onChange={setMap}
        hint={text('viewHint')}
      />

      <dl className={styles.stats}>
        <dt>{text('brightest')}</dt>
        <dd>{nits(measured.brightest)}</dd>
        <dt>{text('limit')}</dt>
        <dd>{nits(settings.hdr ? settings.peak : SDR_WHITE)}</dd>
        <dt>{text('lost')}</dt>
        <dd>
          {(measured.lost * 100).toLocaleString(i18n.language, { maximumFractionDigits: 1 })}%
        </dd>
        <dt>{text('yourScreen')}</dt>
        <dd>{text(realHdr ? 'screenHdr' : 'screenSdr')}</dd>
      </dl>
      <p className={styles.simulation}>{text('simulation')}</p>
    </>
  )

  const inset = (
    <>
      {map && (
        <ul className={styles.legend}>
          <li>
            <i style={{ background: 'linear-gradient(90deg, #111, #a6a6a6)' }} />
            0–{SDR_WHITE}
          </li>
          {BANDS.map(({ from, color }, i) => (
            <li key={from}>
              <i style={{ background: color }} />
              {BANDS[i + 1] ? `${from}–${BANDS[i + 1].from}` : `${from}+`}
            </li>
          ))}
          <li>
            <i className={styles.striped} />
            {text('tooBright')}
          </li>
        </ul>
      )}
      {point && (
        <dl
          className={styles.point}
          style={{
            left: point.x,
            top: point.y,
            transform: `translate(${point.flip ? 'calc(-100% - 14px)' : '14px'}, 14px)`,
          }}
        >
          <dt>{text('wanted')}</dt>
          <dd>{nits(point.wanted)}</dd>
          <dt>SDR</dt>
          <dd>{nits(point.sdr)}</dd>
          {settings.hdr && (
            <>
              <dt>HDR {settings.peak}</dt>
              <dd>{nits(point.shown)}</dd>
            </>
          )}
        </dl>
      )}
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      panel={panel}
      inset={inset}
      compare={{
        scene: (
          <>
            <SunsetCity />
            <HdrView settings={SDR} map={map} />
          </>
        ),
        labels: ['SDR', settings.hdr ? `HDR ${settings.peak}` : 'SDR'],
      }}
    >
      <SunsetCity />
      <HdrView settings={settings} map={map} onMeasure={setMeasured} onPoint={setPoint} />
    </DemoViewer>
  )
}

export default HdrDemo
