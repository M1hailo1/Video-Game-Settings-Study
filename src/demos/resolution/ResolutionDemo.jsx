import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import RenderSize from './RenderSize.jsx'
import ResolutionScene from './ResolutionScene.jsx'
import styles from './ResolutionDemo.module.css'

const SCALES = [25, 50, 75, 100, 150, 200]
const CAMERA = { position: [-1.2, 2, 6], fov: 45, near: 0.1, far: 60 }
const TARGET = [0.25, 1.85, -1.5]
// keeps the camera inside the chamber
const ORBIT = {
  minAzimuthAngle: -0.62,
  maxAzimuthAngle: 0.62,
  minPolarAngle: 1.15,
  minDistance: 1.2,
  maxDistance: 8.4,
}

// 100% means one rendered pixel per physical screen pixel, so HiDPI screens start above 1
function getDpr(scale) {
  return (window.devicePixelRatio || 1) * (scale / 100)
}

function ResolutionDemo() {
  const { t } = useTranslation()
  const [scale, setScale] = useState(100)
  const [filter, setFilter] = useState('smooth')
  const sizeRef = useRef(null)

  const scene = (
    <ResolutionScene
      board={t('demos.resolution.board', { returnObjects: true })}
      scrawl={t('demos.resolution.scrawl', { returnObjects: true })}
    />
  )

  const upscaling = scale < 100
  const scaleHint = upscaling ? 'below' : scale === 100 ? 'native' : 'above'
  const pixelShare = Math.round((scale / 100) ** 2 * 100)

  const panel = (
    <>
      <OptionGroup
        label={t('demos.resolution.scale')}
        options={SCALES.map((value) => ({ value, label: `${value}%` }))}
        value={scale}
        onChange={setScale}
        hint={t(`demos.resolution.${scaleHint}`)}
      />
      <OptionGroup
        label={t('demos.resolution.filter')}
        options={[
          { value: 'smooth', label: t('demos.resolution.smooth') },
          { value: 'sharp', label: t('demos.resolution.sharp') },
        ]}
        value={filter}
        onChange={setFilter}
        disabled={!upscaling}
        hint={t(upscaling ? 'demos.resolution.filterHint' : 'demos.resolution.filterOff')}
      />

      <dl className={styles.stats}>
        <dt>{t('demos.resolution.internal')}</dt>
        <dd ref={sizeRef}>--</dd>
        <dt>{t('demos.resolution.pixels')}</dt>
        <dd>{t('demos.resolution.pixelsValue', { percent: pixelShare })}</dd>
      </dl>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      orbit={ORBIT}
      panel={panel}
      canvasProps={{
        dpr: getDpr(scale),
        shadows: 'percentage',
        style: { imageRendering: upscaling && filter === 'sharp' ? 'pixelated' : 'auto' },
      }}
      compare={{
        scene,
        canvasProps: { dpr: getDpr(100), style: { imageRendering: 'auto' } },
        labels: ['100%', `${scale}%`],
      }}
    >
      {scene}
      <RenderSize outputRef={sizeRef} />
    </DemoViewer>
  )
}

export default ResolutionDemo
