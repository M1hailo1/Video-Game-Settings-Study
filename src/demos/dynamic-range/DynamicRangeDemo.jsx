import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../../i18n/decimals.js'
import AudioStart from '../../viewer/AudioStart.jsx'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { createAudioGraph } from './audioGraph.js'
import DynamicRangeScene from './DynamicRangeScene.jsx'
import styles from './DynamicRangeDemo.module.css'
import LoudnessGraph from './LoudnessGraph.jsx'
import { activeEvents } from './timeline.js'

const PRESET_NAMES = ['wide', 'medium', 'night']
const VOLUMES = [0.25, 0.5, 0.75, 1]
const CAMERA = { position: [-1.7, 2.8, 2.7], fov: 55 }
const TARGET = [0.4, 1.5, -6]

function DynamicRangeDemo() {
  const { t } = useTranslation()
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [preset, setPreset] = useState('wide')
  const [volume, setVolume] = useState(1)
  const audioRef = useRef(null)
  const graphRef = useRef(null)
  const reductionRef = useRef(null)
  const gapRef = useRef(null)
  // the loudest whisper and explosion heard since the preset last changed
  const peaks = useRef({ whisper: -Infinity, explosion: -Infinity })

  const start = () => {
    const audio = createAudioGraph()
    audio.setPreset(preset)
    audio.setVolume(volume)
    audioRef.current = audio
    setStarted(true)
  }

  useEffect(() => () => audioRef.current?.close(), [])
  useEffect(() => {
    audioRef.current?.setPreset(preset)
    peaks.current = { whisper: -Infinity, explosion: -Infinity }
    if (gapRef.current) gapRef.current.textContent = '--'
  }, [preset, started])
  useEffect(() => audioRef.current?.setVolume(volume), [volume])
  useEffect(() => {
    audioRef.current?.setPlaying(playing)
  }, [playing])

  // called every frame from inside the canvas, so it writes to the page directly
  const update = useCallback(
    ({ time, levels }) => {
      if (!levels) return
      graphRef.current?.push(levels.before, levels.after)
      if (reductionRef.current) {
        const reduction = preset === 'wide' ? 0 : -levels.reduction
        reductionRef.current.textContent = `${decimals(reduction)} dB`
      }
      // a whisper only counts when nothing louder is playing over it
      const types = activeEvents(time).map(({ event }) => event.type)
      const kind = types.includes('explosion')
        ? 'explosion'
        : types.length === 1 && types[0] === 'whisper'
          ? 'whisper'
          : null
      if (!kind) return
      peaks.current[kind] = Math.max(peaks.current[kind], levels.after)
      const { whisper, explosion } = peaks.current
      if (gapRef.current && Number.isFinite(whisper) && Number.isFinite(explosion)) {
        gapRef.current.textContent = `${Math.max(0, explosion - whisper).toFixed(0)} dB`
      }
    },
    [preset],
  )

  const panel = (
    <>
      <OptionGroup
        label={t('demos.dynamicRange.preset')}
        options={PRESET_NAMES.map((value) => ({
          value,
          label: t(`demos.dynamicRange.presets.${value}`),
        }))}
        value={preset}
        onChange={setPreset}
        hint={t(`demos.dynamicRange.presetHints.${preset}`)}
      />

      <div className={styles.section}>
        <h3 className={styles.heading}>{t('demos.dynamicRange.graph')}</h3>
        <LoudnessGraph
          graphRef={graphRef}
          labels={{
            title: t('demos.dynamicRange.graph'),
            before: t('demos.dynamicRange.before'),
            after: t('demos.dynamicRange.after'),
          }}
        />
        {!started && <p className={styles.note}>{t('demos.dynamicRange.graphWaiting')}</p>}
      </div>

      <dl className={styles.stats}>
        <dt>{t('demos.dynamicRange.gap')}</dt>
        <dd ref={gapRef}>--</dd>
        <dt>{t('demos.dynamicRange.reduction')}</dt>
        <dd ref={reductionRef}>--</dd>
      </dl>
      <p className={styles.note}>{t('demos.dynamicRange.gapHint')}</p>

      <OptionGroup
        label={t('demos.dynamicRange.volume')}
        options={VOLUMES.map((value) => ({ value, label: `${value * 100}%` }))}
        value={volume}
        onChange={setVolume}
        hint={t('demos.dynamicRange.volumeHint')}
      />
      <OptionGroup
        label={t('demos.dynamicRange.playback')}
        options={[
          { value: true, label: t('demos.dynamicRange.play') },
          { value: false, label: t('demos.dynamicRange.pause') },
        ]}
        value={playing}
        onChange={setPlaying}
        disabled={!started}
      />
    </>
  )

  const overlay = !started && (
    <AudioStart
      label={t('demos.dynamicRange.start')}
      note={t('demos.dynamicRange.startNote')}
      onStart={start}
    />
  )

  return (
    <DemoViewer camera={CAMERA} target={TARGET} panel={panel} overlay={overlay}>
      <DynamicRangeScene
        audioRef={audioRef}
        onUpdate={update}
        lines={t('demos.dynamicRange.lines', { returnObjects: true })}
      />
    </DemoViewer>
  )
}

export default DynamicRangeDemo
