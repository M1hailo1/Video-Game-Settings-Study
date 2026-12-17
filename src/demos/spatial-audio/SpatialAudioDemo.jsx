import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Vector3 } from 'three'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { createAudioGraph } from './audioGraph.js'
import SpatialAudioScene from './SpatialAudioScene.jsx'
import styles from './SpatialAudioDemo.module.css'

const MODES = ['mono', 'stereo', 'hrtf']
const SOUND_NAMES = ['drone', 'footsteps', 'clock']
const PATHS = ['around', 'overhead', 'hold']
const CAMERA = { position: [0, 2.3, 5.8], fov: 50 }
const TARGET = [0, 1.5, 0]
const VOLUMES = [0.25, 0.5, 0.75, 1]
const METER_FLOOR = -60 // dB shown as an empty bar

function SpatialAudioDemo() {
  const { t } = useTranslation()
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [mode, setMode] = useState('hrtf')
  const [sound, setSound] = useState('drone')
  const [path, setPath] = useState('around')
  const [falloff, setFalloff] = useState(true)
  const [volume, setVolume] = useState(1)
  const audioRef = useRef(null)
  const pickedRef = useRef(new Vector3(-2, 1.5, -1.5))
  const directionRef = useRef(null)
  const elevationRef = useRef(null)
  const distanceRef = useRef(null)
  const meterRefs = useRef([])
  const shown = useRef('')

  // browsers only allow sound to start from a click
  const start = () => {
    const audio = createAudioGraph()
    audio.setMode(mode)
    audio.setFalloff(falloff)
    audio.setVolume(volume)
    audio.setSound(sound)
    audioRef.current = audio
    setStarted(true)
  }

  useEffect(() => () => audioRef.current?.close(), [])
  useEffect(() => audioRef.current?.setMode(mode), [mode, started])
  useEffect(() => audioRef.current?.setFalloff(falloff), [falloff, started])
  useEffect(() => audioRef.current?.setSound(sound), [sound])
  useEffect(() => audioRef.current?.setVolume(volume), [volume])
  useEffect(() => {
    audioRef.current?.setPlaying(playing)
  }, [playing])

  const pick = useCallback((point) => {
    pickedRef.current.copy(point)
    setPath('hold')
  }, [])

  // called every frame from inside the canvas, so it writes to the page directly
  const update = useCallback(
    ({ azimuth, elevation, distance, levels }) => {
      const degrees = Math.round(Math.abs(azimuth))
      const direction =
        degrees < 15
          ? t('demos.spatial.ahead')
          : degrees > 165
            ? t('demos.spatial.behind')
            : t(azimuth > 0 ? 'demos.spatial.right' : 'demos.spatial.left', { degrees })
      const text = [direction, `${Math.round(elevation)}°`, `${distance.toFixed(1)} m`]
      if (text.join() !== shown.current) {
        shown.current = text.join()
        if (directionRef.current) directionRef.current.textContent = text[0]
        if (elevationRef.current) elevationRef.current.textContent = text[1]
        if (distanceRef.current) distanceRef.current.textContent = text[2]
      }
      levels?.forEach((db, i) => {
        const meter = meterRefs.current[i]
        if (!meter) return
        const fill = Math.max(0, Math.min(1, 1 - db / METER_FLOOR))
        meter.style.setProperty('--level', fill)
      })
    },
    [t],
  )

  const panel = (
    <>
      <OptionGroup
        label={t('demos.spatial.mode')}
        options={MODES.map((value) => ({ value, label: t(`demos.spatial.modes.${value}`) }))}
        value={mode}
        onChange={setMode}
        hint={t(`demos.spatial.modeHints.${mode}`)}
      />
      <OptionGroup
        label={t('demos.spatial.sound')}
        options={SOUND_NAMES.map((value) => ({ value, label: t(`demos.spatial.sounds.${value}`) }))}
        value={sound}
        onChange={setSound}
        hint={t('demos.spatial.soundHint')}
      />
      <OptionGroup
        label={t('demos.spatial.path')}
        options={PATHS.map((value) => ({ value, label: t(`demos.spatial.paths.${value}`) }))}
        value={path}
        onChange={setPath}
        hint={t(`demos.spatial.pathHints.${path}`)}
      />
      <OptionGroup
        label={t('demos.spatial.falloff')}
        options={[
          { value: true, label: t('viewer.on') },
          { value: false, label: t('viewer.off') },
        ]}
        value={falloff}
        onChange={setFalloff}
        hint={t('demos.spatial.falloffHint')}
      />
      <OptionGroup
        label={t('demos.spatial.playback')}
        options={[
          { value: true, label: t('demos.spatial.play') },
          { value: false, label: t('demos.spatial.pause') },
        ]}
        value={playing}
        onChange={setPlaying}
        disabled={!started}
      />
      <OptionGroup
        label={t('demos.spatial.volume')}
        options={VOLUMES.map((value) => ({ value, label: `${value * 100}%` }))}
        value={volume}
        onChange={setVolume}
        hint={t('demos.spatial.volumeHint')}
      />

      <div className={styles.ears} aria-hidden="true">
        {['left', 'right'].map((ear, i) => (
          <div key={ear} className={`${styles.ear} ${styles[ear]}`}>
            <span>{t(`demos.spatial.ears.${ear}`)}</span>
            <span
              className={styles.bar}
              ref={(meter) => {
                meterRefs.current[i] = meter
              }}
            />
          </div>
        ))}
      </div>

      <dl className={styles.stats}>
        <dt>{t('demos.spatial.direction')}</dt>
        <dd ref={directionRef}>--</dd>
        <dt>{t('demos.spatial.elevation')}</dt>
        <dd ref={elevationRef}>--</dd>
        <dt>{t('demos.spatial.distance')}</dt>
        <dd ref={distanceRef}>--</dd>
      </dl>
    </>
  )

  const overlay = !started && (
    <button type="button" className={styles.start} onClick={start}>
      <strong>{t('demos.spatial.start')}</strong>
      <span>{t('demos.spatial.headphones')}</span>
    </button>
  )

  return (
    <DemoViewer camera={CAMERA} target={TARGET} panel={panel} overlay={overlay}>
      <SpatialAudioScene
        path={path}
        pickedRef={pickedRef}
        onPick={pick}
        audioRef={audioRef}
        onUpdate={update}
      />
    </DemoViewer>
  )
}

export default SpatialAudioDemo
