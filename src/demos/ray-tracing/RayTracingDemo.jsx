import { useCallback, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import RayTracing from './RayTracing.jsx'
import styles from './RayTracingDemo.module.css'

const CAMERA = { position: [1.2, 2.5, 11.6], fov: 40 }
const TARGET = [0, 1.85, 0]
const SAMPLES = [1, 2, 4, 8]

function RayTracingDemo() {
  const { t, i18n } = useTranslation()
  const [level, setLevel] = useState(2)
  const [samples, setSamples] = useState(1)
  const [denoise, setDenoise] = useState(true)
  const [light, setLight] = useState('large')
  const [moving, setMoving] = useState(true)
  const timeRef = useRef(0)
  const perPixelRef = useRef(null)
  const perFrameRef = useRef(null)
  const sizeRef = useRef(null)
  const levels = t('settings.ray-tracing.levels', { returnObjects: true })
  const options = useMemo(
    () => ({ level, samples, denoise, light }),
    [level, samples, denoise, light],
  )
  const off = useMemo(() => ({ level: 0, light }), [light])

  // called from inside the canvas, so it writes to the page directly
  const showCount = useCallback(
    (rays, width, height) => {
      if (!perPixelRef.current) return
      const digits = { minimumFractionDigits: 1, maximumFractionDigits: 1 }
      const number = (value) => value.toLocaleString(i18n.language, digits)
      perPixelRef.current.textContent = number(rays)
      perFrameRef.current.textContent = `${number((rays * width * height) / 1e6)} M`
      sizeRef.current.textContent = `${width} × ${height}`
    },
    [i18n.language],
  )

  const panel = (
    <>
      <OptionGroup
        label={t('demos.rayTracing.level')}
        options={levels.map((label, value) => ({ value, label }))}
        value={level}
        onChange={setLevel}
        columns={2}
        hint={t(`demos.rayTracing.levelHints.${level}`)}
      />
      <OptionGroup
        label={t('demos.rayTracing.samples')}
        options={SAMPLES.map((value) => ({ value, label: value }))}
        value={samples}
        onChange={setSamples}
        columns={4}
        disabled={level === 0}
        hint={t('demos.rayTracing.samplesHint')}
      />
      <OptionGroup
        label={t('demos.rayTracing.denoiser')}
        options={[
          { value: false, label: t('viewer.off') },
          { value: true, label: t('viewer.on') },
        ]}
        value={denoise}
        onChange={setDenoise}
        disabled={level === 0}
        hint={t(`demos.rayTracing.denoiserHints.${denoise ? 'on' : 'off'}`)}
      />
      <OptionGroup
        label={t('demos.rayTracing.light')}
        options={['small', 'large'].map((value) => ({
          value,
          label: t(`demos.rayTracing.lights.${value}`),
        }))}
        value={light}
        onChange={setLight}
        hint={t('demos.rayTracing.lightHint')}
      />
      <OptionGroup
        label={t('demos.rayTracing.ball')}
        options={[
          { value: true, label: t('demos.rayTracing.moving') },
          { value: false, label: t('demos.rayTracing.still') },
        ]}
        value={moving}
        onChange={setMoving}
        hint={t(`demos.rayTracing.ballHints.${moving ? 'moving' : 'still'}`)}
      />
      {level > 0 && (
        <dl className={styles.stats}>
          <dt>{t('demos.rayTracing.perPixel')}</dt>
          <dd ref={perPixelRef}>–</dd>
          <dt>{t('demos.rayTracing.perFrame')}</dt>
          <dd ref={perFrameRef}>–</dd>
          <dt>{t('demos.rayTracing.size')}</dt>
          <dd ref={sizeRef}>–</dd>
        </dl>
      )}
    </>
  )

  const compare = {
    scene: <RayTracing options={off} timeRef={timeRef} follower />,
    labels: [levels[0], levels[level]],
  }

  return (
    <DemoViewer camera={CAMERA} target={TARGET} panel={panel} compare={compare}>
      <RayTracing options={options} moving={moving} timeRef={timeRef} onCount={showCount} />
    </DemoViewer>
  )
}

export default RayTracingDemo
