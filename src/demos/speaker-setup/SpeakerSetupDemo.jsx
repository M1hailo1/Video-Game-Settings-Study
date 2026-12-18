import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import AudioStart from '../../viewer/AudioStart.jsx'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { createAudioGraph } from './audioGraph.js'
import { CHANNELS, SETUPS, channelsOf, routing } from './layouts.js'
import styles from './SpeakerSetupDemo.module.css'
import SpeakerSetupScene from './SpeakerSetupScene.jsx'

const VOLUMES = [0.25, 0.5, 0.75, 1]
const CAMERA = { position: [2.8, 4.4, 5.2], fov: 50 }
const TARGET = [0, 0.7, -0.6]
const METER_FLOOR = -60

function SpeakerSetupDemo() {
  const { t } = useTranslation()
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [game, setGame] = useState('surround7')
  const [gear, setGear] = useState('surround7')
  const [volume, setVolume] = useState(1)
  const audioRef = useRef(null)
  const meterRefs = useRef({})
  const { lost, unused, advice } = routing(game, gear)
  const shown = CHANNELS.filter(
    (channel) => channelsOf(game).includes(channel) || channelsOf(gear).includes(channel),
  )

  const start = () => {
    const audio = createAudioGraph()
    audio.setGame(game)
    audio.setGear(gear)
    audio.setVolume(volume)
    audioRef.current = audio
    setStarted(true)
  }

  useEffect(() => () => audioRef.current?.close(), [])
  useEffect(() => audioRef.current?.setGame(game), [game])
  useEffect(() => audioRef.current?.setGear(gear), [gear])
  useEffect(() => audioRef.current?.setVolume(volume), [volume])
  useEffect(() => {
    audioRef.current?.setPlaying(playing)
  }, [playing])

  // called every frame from inside the canvas, so it writes to the page directly
  const update = useCallback((levels) => {
    if (!levels) return
    for (const [channel, meter] of Object.entries(meterRefs.current)) {
      const fill = Math.max(0, Math.min(1, 1 - levels[channel] / METER_FLOOR))
      meter?.style.setProperty('--level', fill)
    }
  }, [])

  const setupOptions = (group) =>
    SETUPS.map((value) => ({ value, label: t(`demos.speakerSetup.${group}.${value}`) }))

  const status = (channel) => {
    if (lost.includes(channel)) return 'lost'
    if (unused.includes(channel)) return 'unused'
    return 'playing'
  }

  const panel = (
    <>
      <OptionGroup
        label={t('demos.speakerSetup.gameLabel')}
        options={setupOptions('game')}
        value={game}
        onChange={setGame}
      />
      <OptionGroup
        label={t('demos.speakerSetup.gearLabel')}
        options={setupOptions('gear')}
        value={gear}
        onChange={setGear}
      />
      <p className={`${styles.advice} ${advice === 'match' ? styles.match : ''}`}>
        {t(`demos.speakerSetup.advice.${advice}`)}
      </p>

      <div className={styles.channels}>
        <span className={styles.heading}>{t('demos.speakerSetup.channelsLabel')}</span>
        {shown.map((channel) => (
          <div key={channel} className={`${styles.channel} ${styles[status(channel)]}`}>
            <span className={styles.short}>{channel}</span>
            <span className={styles.name}>{t(`demos.speakerSetup.channels.${channel}`)}</span>
            <span className={styles.status}>
              {t(`demos.speakerSetup.status.${status(channel)}`)}
            </span>
            <span
              className={styles.meter}
              aria-hidden="true"
              ref={(meter) => {
                meterRefs.current[channel] = meter
              }}
            />
          </div>
        ))}
      </div>

      <OptionGroup
        label={t('demos.speakerSetup.volume')}
        options={VOLUMES.map((value) => ({ value, label: `${value * 100}%` }))}
        value={volume}
        onChange={setVolume}
      />
      <OptionGroup
        label={t('demos.speakerSetup.playback')}
        options={[
          { value: true, label: t('demos.speakerSetup.play') },
          { value: false, label: t('demos.speakerSetup.pause') },
        ]}
        value={playing}
        onChange={setPlaying}
        disabled={!started}
      />
    </>
  )

  const overlay = !started && (
    <AudioStart
      label={t('demos.speakerSetup.start')}
      note={t('demos.speakerSetup.startNote')}
      onStart={start}
    />
  )

  return (
    <DemoViewer camera={CAMERA} target={TARGET} panel={panel} overlay={overlay}>
      <SpeakerSetupScene
        audioRef={audioRef}
        game={game}
        gear={gear}
        onUpdate={update}
        lines={t('demos.speakerSetup.lines', { returnObjects: true })}
      />
    </DemoViewer>
  )
}

export default SpeakerSetupDemo
