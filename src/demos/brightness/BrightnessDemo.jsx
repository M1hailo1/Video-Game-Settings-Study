import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { NEUTRAL, ROOMS } from './adjust.js'
import styles from './BrightnessDemo.module.css'
import BrightnessView from './BrightnessView.jsx'
import Calibration from './Calibration.jsx'
import Cellar from './Cellar.jsx'
import ToneCurve from './ToneCurve.jsx'

// same order as settings.brightness.levels
const PRESETS = [{ ...NEUTRAL, gamma: 0.6 }, NEUTRAL, { ...NEUTRAL, gamma: 1.8 }]
const SLIDERS = {
  gamma: { min: 0.4, max: 2.5, step: 0.05 },
  brightness: { min: -0.3, max: 0.3, step: 0.01 },
  contrast: { min: 0.5, max: 1.8, step: 0.05 },
}
const CAMERA = { position: [0.3, 1.7, 4.6], fov: 55 }
const TARGET = [0, 1.45, -2]
const CANVAS = { shadows: 'percentage' }

function BrightnessDemo() {
  const { t, i18n } = useTranslation()
  const [settings, setSettings] = useState(NEUTRAL)
  const [room, setRoom] = useState('dark')
  const [calibrating, setCalibrating] = useState(false)
  const [measured, setMeasured] = useState({ bars: [], black: 0, white: 0 })

  const text = (key) => t(`demos.brightness.${key}`)
  const levels = t('settings.brightness.levels', { returnObjects: true })
  const preset = PRESETS.findIndex((values) =>
    Object.keys(SLIDERS).every((name) => values[name] === settings[name]),
  )
  const number = (value, options) => value.toLocaleString(i18n.language, options)
  const shown = {
    gamma: number(settings.gamma, { minimumFractionDigits: 2 }),
    brightness: number(Math.round(settings.brightness * 100), { signDisplay: 'exceptZero' }),
    contrast: `${number(Math.round(settings.contrast * 100))}%`,
  }
  const percent = (share) => `${number(share * 100, { maximumFractionDigits: 1 })}%`

  const panel = (
    <>
      <OptionGroup
        label={text('preset')}
        options={levels.map((label, value) => ({ value, label }))}
        value={preset}
        onChange={(index) => setSettings(PRESETS[index])}
        columns={2}
        hint={text('presetHint')}
      />
      {Object.entries(SLIDERS).map(([name, range]) => (
        <label key={name} className={styles.slider}>
          <span className={styles.name}>{text(name)}</span>
          <span className={styles.value}>{shown[name]}</span>
          <input
            type="range"
            {...range}
            value={settings[name]}
            onChange={(event) => setSettings({ ...settings, [name]: Number(event.target.value) })}
          />
          <span className={styles.note}>{text(`${name}Hint`)}</span>
        </label>
      ))}

      <ToneCurve settings={settings} bars={measured.bars} label={text('curveLabel')} />
      <p className={styles.caption}>{text('curveHint')}</p>

      <OptionGroup
        label={text('room')}
        options={Object.keys(ROOMS).map((value) => ({ value, label: text(`rooms.${value}`) }))}
        value={room}
        onChange={setRoom}
        hint={text('roomHint')}
      />
      <button
        type="button"
        className={styles.button}
        aria-pressed={calibrating}
        onClick={() => setCalibrating(!calibrating)}
      >
        {text('calibrate')}
      </button>

      <dl className={styles.stats}>
        <dt>{text('black')}</dt>
        <dd>{percent(measured.black)}</dd>
        <dt>{text('white')}</dt>
        <dd>{percent(measured.white)}</dd>
      </dl>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      canvasProps={CANVAS}
      panel={panel}
      overlay={
        calibrating && (
          <Calibration
            settings={settings}
            reflection={ROOMS[room]}
            onDone={() => setCalibrating(false)}
          />
        )
      }
      compare={{
        scene: (
          <>
            <Cellar />
            <BrightnessView settings={NEUTRAL} reflection={ROOMS[room]} />
          </>
        ),
        labels: [levels[1], text('yours')],
      }}
    >
      <Cellar />
      <BrightnessView settings={settings} reflection={ROOMS[room]} onMeasure={setMeasured} />
    </DemoViewer>
  )
}

export default BrightnessDemo
