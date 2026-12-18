import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import AudioStart from '../../viewer/AudioStart.jsx'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { CHANNEL_COLORS, CHANNELS, createAudioGraph, sliderGain } from './audioGraph.js'
import styles from './VolumeMixDemo.module.css'
import VolumeMixScene from './VolumeMixScene.jsx'

const SLIDERS = ['master', ...CHANNELS]
const PRESETS = {
  balanced: { master: 100, music: 60, effects: 80, dialogue: 100 },
  music: { master: 100, music: 100, effects: 65, dialogue: 70 },
  dialogue: { master: 100, music: 30, effects: 50, dialogue: 100 },
}
const CAMERA = { position: [0.8, 1.9, 7.2], fov: 50 }
const TARGET = [0, 1.3, -0.8]
const METER_FLOOR = -60

const matchingPreset = (levels) =>
  Object.keys(PRESETS).find((name) => SLIDERS.every((s) => PRESETS[name][s] === levels[s])) ??
  'custom'

function decibels(percent) {
  if (percent === 0) return '−∞ dB'
  const db = 20 * Math.log10(sliderGain(percent))
  return `${db > -0.05 ? '0' : db.toFixed(0).replace('-', '−')} dB`
}

function VolumeMixDemo() {
  const { t } = useTranslation()
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [levels, setLevels] = useState(PRESETS.balanced)
  const audioRef = useRef(null)
  const meterRefs = useRef({})
  const preset = matchingPreset(levels)

  const start = () => {
    const audio = createAudioGraph()
    for (const name of SLIDERS) audio.setLevel(name, levels[name])
    audioRef.current = audio
    setStarted(true)
  }

  useEffect(() => () => audioRef.current?.close(), [])
  useEffect(() => {
    for (const name of SLIDERS) audioRef.current?.setLevel(name, levels[name])
  }, [levels])
  useEffect(() => {
    audioRef.current?.setPlaying(playing)
  }, [playing])

  // called every frame from inside the canvas, so it writes to the page directly
  const update = useCallback((measured) => {
    if (!measured) return
    for (const name of SLIDERS) {
      const fill = Math.max(0, Math.min(1, 1 - measured[name] / METER_FLOOR))
      meterRefs.current[name]?.style.setProperty('--level', fill)
    }
  }, [])

  const panel = (
    <>
      <OptionGroup
        label={t('demos.volumeMix.preset')}
        options={Object.keys(PRESETS).map((value) => ({
          value,
          label: t(`demos.volumeMix.presets.${value}`),
        }))}
        value={preset}
        onChange={(name) => setLevels(PRESETS[name])}
        hint={t(`demos.volumeMix.presetHints.${preset}`)}
      />

      <div className={styles.mixer}>
        {SLIDERS.map((name) => (
          <label
            key={name}
            className={styles.channel}
            style={{ '--channel': CHANNEL_COLORS[name] }}
          >
            <span className={styles.name}>{t(`demos.volumeMix.channels.${name}`)}</span>
            <span className={styles.value}>
              {levels[name]}% · {decibels(levels[name])}
            </span>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={levels[name]}
              onChange={(event) =>
                setLevels((current) => ({ ...current, [name]: Number(event.target.value) }))
              }
            />
            <span
              className={styles.meter}
              aria-hidden="true"
              ref={(meter) => {
                meterRefs.current[name] = meter
              }}
            />
          </label>
        ))}
      </div>
      <p className={styles.note}>{t('demos.volumeMix.sliderHint')}</p>

      <OptionGroup
        label={t('demos.volumeMix.playback')}
        options={[
          { value: true, label: t('demos.volumeMix.play') },
          { value: false, label: t('demos.volumeMix.pause') },
        ]}
        value={playing}
        onChange={setPlaying}
        disabled={!started}
      />
    </>
  )

  const overlay = !started && (
    <AudioStart
      label={t('demos.volumeMix.start')}
      note={t('demos.volumeMix.startNote')}
      onStart={start}
    />
  )

  return (
    <DemoViewer camera={CAMERA} target={TARGET} panel={panel} overlay={overlay}>
      <VolumeMixScene
        audioRef={audioRef}
        onUpdate={update}
        lines={t('demos.volumeMix.lines', { returnObjects: true })}
      />
    </DemoViewer>
  )
}

export default VolumeMixDemo
