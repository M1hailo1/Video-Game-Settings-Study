import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import AntiAliasing from './AntiAliasing.jsx'
import AntiAliasingScene from './AntiAliasingScene.jsx'

const METHODS = ['off', 'fxaa', 'smaa', 'msaa', 'taa']
const SAMPLES = [2, 4, 8]
const ZOOMS = [1, 2, 4]
const CAMERA = { position: [2.2, 2, 8.6], fov: 48, near: 0.1, far: 600 }
const TARGET = [0, 2.7, -3]

// zoom 1 is the screen's real pixels; above that every drawn pixel becomes a zoom × zoom block
function getDpr(zoom) {
  return zoom === 1 ? window.devicePixelRatio || 1 : 1 / zoom
}

function AntiAliasingDemo() {
  const { t } = useTranslation()
  const [method, setMethod] = useState('off')
  const [samples, setSamples] = useState(4)
  const [zoom, setZoom] = useState(2)
  const [paused, setPaused] = useState(false)
  const motionRef = useRef(0)

  const methodLabel = (value) =>
    value === 'msaa' ? `MSAA ${samples}x` : t(`demos.anti-aliasing.methods.${value}`)

  const panel = (
    <>
      <OptionGroup
        label={t('demos.anti-aliasing.method')}
        options={METHODS.map((value) => ({
          value,
          label: value === 'msaa' ? 'MSAA' : methodLabel(value),
        }))}
        value={method}
        onChange={setMethod}
        hint={t(`demos.anti-aliasing.hints.${method}`)}
      />
      <OptionGroup
        label={t('demos.anti-aliasing.samples')}
        options={SAMPLES.map((value) => ({ value, label: `${value}x` }))}
        value={samples}
        onChange={setSamples}
        disabled={method !== 'msaa'}
        hint={t(
          method === 'msaa' ? 'demos.anti-aliasing.samplesHint' : 'demos.anti-aliasing.samplesOff',
        )}
      />
      <OptionGroup
        label={t('demos.anti-aliasing.zoom')}
        options={ZOOMS.map((value) => ({
          value,
          label: value === 1 ? t('demos.anti-aliasing.zoomOff') : `${value}x`,
        }))}
        value={zoom}
        onChange={setZoom}
        hint={t('demos.anti-aliasing.zoomHint')}
      />
      <OptionGroup
        label={t('demos.anti-aliasing.motion')}
        options={[
          { value: false, label: t('demos.anti-aliasing.spin') },
          { value: true, label: t('demos.anti-aliasing.pause') },
        ]}
        value={paused}
        onChange={setPaused}
        hint={t('demos.anti-aliasing.motionHint')}
      />
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      panel={panel}
      canvasProps={{
        dpr: getDpr(zoom),
        gl: { antialias: false },
        shadows: 'percentage',
        style: { imageRendering: zoom > 1 ? 'pixelated' : 'auto' },
      }}
      compare={{
        scene: (
          <>
            <AntiAliasingScene motionRef={motionRef} />
            <AntiAliasing method="off" />
          </>
        ),
        labels: [methodLabel('off'), methodLabel(method)],
      }}
    >
      <AntiAliasingScene motionRef={motionRef} driver paused={paused} />
      <AntiAliasing method={method} samples={samples} />
    </DemoViewer>
  )
}

export default AntiAliasingDemo
