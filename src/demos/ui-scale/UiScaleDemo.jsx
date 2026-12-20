import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { HEIGHT, WIDTH, drawGameScreen } from './gameScreen.js'
import { DEVICES, SCALE, letterSize, suggestedScale, verdict } from './reading.js'
import styles from './UiScaleDemo.module.css'
import UiScaleScene from './UiScaleScene.jsx'

// about as wide as a monitor looks from a chair, so sizes feel close to real
const CAMERA = { position: [0, 1.12, 3], fov: 34 }
const PRESETS = [75, 100, 150] // same order as settings.ui-scale.levels

function UiScaleDemo() {
  const { t, i18n } = useTranslation()
  const [scale, setScale] = useState(100)
  const [device, setDevice] = useState('tv')
  const [distance, setDistance] = useState(DEVICES.tv.distance)

  const text = (key, values) => t(`demos.uiScale.${key}`, values)
  const levels = t('settings.ui-scale.levels', { returnObjects: true })
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the texts only change with the language
  const texts = useMemo(() => t('demos.uiScale.game', { returnObjects: true }), [i18n.language])
  const covered = useMemo(() => {
    const ctx = new OffscreenCanvas(WIDTH, HEIGHT).getContext('2d')
    return drawGameScreen(ctx, scale / 100, texts)
  }, [scale, texts])

  const size = letterSize(device, distance, scale)
  const result = verdict(size)
  const suggestion = suggestedScale(device, distance)
  const { min, max, step } = DEVICES[device]
  const shownDistance =
    distance < 1
      ? `${Math.round(distance * 100)} cm`
      : `${distance.toLocaleString(i18n.language, { maximumFractionDigits: 2 })} m`

  const changeDevice = (value) => {
    setDevice(value)
    setDistance(DEVICES[value].distance)
  }

  const panel = (
    <>
      <OptionGroup
        label={t('settings.ui-scale.name')}
        options={levels.map((label, i) => ({ value: PRESETS[i], label }))}
        value={scale}
        onChange={setScale}
        columns={2}
      />
      <label className={styles.slider}>
        <span className={styles.name}>{text('scale')}</span>
        <span className={styles.value}>{scale}%</span>
        <input
          type="range"
          {...SCALE}
          value={scale}
          onChange={(event) => setScale(Number(event.target.value))}
        />
        <span className={styles.note}>{text('scaleHint')}</span>
      </label>
      <OptionGroup
        label={text('device')}
        options={Object.keys(DEVICES).map((value) => ({ value, label: text(`devices.${value}`) }))}
        value={device}
        onChange={changeDevice}
        hint={text(`deviceHints.${device}`)}
      />
      <label className={styles.slider}>
        <span className={styles.name}>{text('distance')}</span>
        <span className={styles.value}>{shownDistance}</span>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={distance}
          onChange={(event) => setDistance(Number(event.target.value))}
        />
        <span className={styles.note}>{text('distanceHint')}</span>
      </label>

      <dl className={styles.stats}>
        <dt>{text('verdict')}</dt>
        <dd className={styles[result]}>{text(`verdicts.${result}`)}</dd>
        <dt>{text('letters')}</dt>
        <dd>{text('minutes', { value: Math.round(size) })}</dd>
        <dt>{text('covered')}</dt>
        <dd>{Math.round(covered * 100)}%</dd>
      </dl>
      <button
        type="button"
        className={styles.button}
        disabled={scale === suggestion}
        onClick={() => setScale(suggestion)}
      >
        {text('suggest', { value: suggestion })}
      </button>
      <p className={styles.note}>{text('suggestHint')}</p>
    </>
  )

  const view = { device, distance, texts }
  return (
    <DemoViewer
      camera={CAMERA}
      panel={panel}
      controls={false}
      compare={{
        scene: <UiScaleScene {...view} scale={100} />,
        labels: ['100%', `${scale}%`],
      }}
    >
      <UiScaleScene {...view} scale={scale} />
    </DemoViewer>
  )
}

export default UiScaleDemo
