import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { LINES, SOURCES } from './script.js'
import SnowCamp from './SnowCamp.jsx'
import styles from './SubtitlesDemo.module.css'
import SubtitleTracker from './SubtitleTracker.jsx'

const CAMERA = { position: [0, 1.7, 4.6], fov: 48 }
const TARGET = [0, 0.75, 0]
const CANVAS = { shadows: 'percentage' }

const OFF = {
  shown: false,
  size: 20,
  background: 'none',
  names: 'none',
  sounds: false,
  arrow: false,
}
// same order as settings.subtitles.levels
const PRESETS = [
  OFF,
  { ...OFF, shown: true },
  { shown: true, size: 44, background: 'box', names: 'color', sounds: true, arrow: true },
]
const BACKGROUNDS = ['none', 'outline', 'box']
const NAMES = ['none', 'plain', 'color']

// how much of the scene still shows through behind the letters
const SEE_THROUGH = { none: 1, outline: 0.25, box: 0.2 }
const GOOD_CONTRAST = 4.5

const linear = (hex, i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2
const luminance = (hex) =>
  0.2126 * linear(hex, 1) + 0.7152 * linear(hex, 3) + 0.0722 * linear(hex, 5)

function SubtitlesDemo() {
  const { t, i18n } = useTranslation()
  const [options, setOptions] = useState(PRESETS[1])
  const [line, setLine] = useState(-1)
  const [brightness, setBrightness] = useState(0.8)
  const timeRef = useRef(0)
  const textRef = useRef(null)
  const arrowRef = useRef(null)

  const text = (key) => t(`demos.subtitles.${key}`)
  const levels = t('settings.subtitles.levels', { returnObjects: true })
  const lines = t('demos.subtitles.lines', { returnObjects: true })
  const preset = PRESETS.findIndex((values) =>
    Object.keys(values).every((name) => values[name] === options[name]),
  )
  const change = (name) => (value) => setOptions({ ...options, [name]: value })
  const number = (value, digits = 0) =>
    value.toLocaleString(i18n.language, { maximumFractionDigits: digits })
  const onOff = [false, true].map((value) => ({
    value,
    label: t(`viewer.${value ? 'on' : 'off'}`),
  }))

  const current = LINES[line]
  const visible = options.shown && current && (!current.sound || options.sounds)
  const color =
    options.names === 'color' && current && !current.sound ? SOURCES[current.from].color : '#ffffff'
  const contrast =
    (luminance(color) + 0.05) / (brightness * SEE_THROUGH[options.background] ** 2.2 + 0.05)

  const panel = (
    <>
      <OptionGroup
        label={t('settings.subtitles.name')}
        options={levels.map((label, value) => ({ value, label }))}
        value={preset}
        onChange={(index) => setOptions(PRESETS[index])}
        hint={text('presetHint')}
      />
      <fieldset className={styles.details} disabled={!options.shown}>
        <label className={styles.slider}>
          <span className={styles.name}>{text('size')}</span>
          <span className={styles.value}>{options.size} px</span>
          <input
            type="range"
            min={14}
            max={60}
            step={2}
            value={options.size}
            onChange={(event) => change('size')(Number(event.target.value))}
          />
          <span className={styles.note}>{text('sizeHint')}</span>
        </label>
        <OptionGroup
          label={text('background')}
          options={BACKGROUNDS.map((value) => ({ value, label: text(`backgrounds.${value}`) }))}
          value={options.background}
          onChange={change('background')}
        />
        <OptionGroup
          label={text('names')}
          options={NAMES.map((value) => ({ value, label: text(`nameOptions.${value}`) }))}
          value={options.names}
          onChange={change('names')}
        />
        <OptionGroup
          label={text('sounds')}
          options={onOff}
          value={options.sounds}
          onChange={change('sounds')}
          hint={text('soundsHint')}
        />
        <OptionGroup
          label={text('arrow')}
          options={onOff}
          value={options.arrow}
          onChange={change('arrow')}
          hint={text('arrowHint')}
        />
      </fieldset>

      <dl className={styles.stats}>
        <dt>{text('contrast')}</dt>
        <dd className={options.shown && contrast < GOOD_CONTRAST ? styles.bad : ''}>
          {options.shown ? `${number(contrast, 1)} : 1` : '–'}
        </dd>
        <dt>{text('speed')}</dt>
        <dd>
          {visible
            ? t('demos.subtitles.perSecond', {
                value: number(lines[line].length / (current.end - current.at)),
              })
            : '–'}
        </dd>
      </dl>
      <p className={styles.statsNote}>{text('contrastHint')}</p>
    </>
  )

  const subtitles = (
    <div className={styles.screen}>
      {visible && (
        <p
          ref={textRef}
          className={`${styles.subtitle} ${styles[options.background]}`}
          style={{ '--size': options.size, color }}
        >
          {options.arrow && (
            <svg ref={arrowRef} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2 20 21 12 16.5 4 21Z" />
            </svg>
          )}
          <span>
            {options.names !== 'none' && !current.sound && (
              <strong>{text(`people.${current.from}`)}: </strong>
            )}
            {lines[line]}
          </span>
        </p>
      )}
    </div>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      canvasProps={CANVAS}
      panel={panel}
      inset={subtitles}
    >
      <SnowCamp timeRef={timeRef} />
      <SubtitleTracker
        timeRef={timeRef}
        textRef={textRef}
        arrowRef={arrowRef}
        onLine={setLine}
        onBrightness={setBrightness}
      />
    </DemoViewer>
  )
}

export default SubtitlesDemo
