import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import LoupeFrame from '../street/LoupeFrame.jsx'
import LunaPark from './LunaPark.jsx'
import Upscaling from './Upscaling.jsx'
import styles from './UpscalingDemo.module.css'

// how much of the width and height is drawn. The first four match settings.upscaling.levels
const SCALES = [1, 1 / 1.5, 1 / 1.7, 1 / 2, 1 / 3]
const METHODS = ['stretch', 'spatial', 'temporal']
const VIEWS = ['image', 'drawn', 'motion']
const CAMERA = { position: [-2.1, 1.75, 6.6], fov: 50 }
const TARGET = [-0.6, 2.3, -1]
const PRICES = [-3.68, 1.2, 2.4]
const CANVAS = { shadows: 'percentage', gl: { antialias: false } }

function UpscalingDemo() {
  const { t, i18n } = useTranslation()
  const [quality, setQuality] = useState(3)
  const [method, setMethod] = useState('temporal')
  const [sharpness, setSharpness] = useState(50)
  const [view, setView] = useState('image')
  const [spinning, setSpinning] = useState(true)
  const [demanding, setDemanding] = useState(false)
  const [loupe, setLoupe] = useState(true)
  const motionRef = useRef(0)
  const statsRefs = {
    drawn: useRef(null),
    shown: useRef(null),
    sceneTime: useRef(null),
    upscaleTime: useRef(null),
  }

  const text = (key, values) => t(`demos.upscaling.${key}`, values)
  const levels = t('settings.upscaling.levels', { returnObjects: true })
  const scale = SCALES[quality]
  const off = quality === 0
  const mipBias = Math.log2(scale) - (method === 'temporal' && !off ? 0.5 : 0)
  const shownView = view === 'motion' && (off || method !== 'temporal') ? 'image' : view
  const percent = (value, digits = 0) =>
    `${value.toLocaleString(i18n.language, { maximumFractionDigits: digits })}%`

  const panel = (
    <>
      <OptionGroup
        label={text('quality')}
        options={[...levels, text('ultra')].map((label, value) => ({ value, label }))}
        value={quality}
        onChange={setQuality}
        columns={2}
        hint={off ? text('offHint') : text('qualityHint', { value: percent(scale * 100) })}
      />
      <OptionGroup
        label={text('method')}
        options={METHODS.map((value) => ({ value, label: text(`methods.${value}`) }))}
        value={method}
        onChange={setMethod}
        disabled={off}
        hint={text(`methodHints.${method}`)}
      />
      <label className={styles.slider}>
        <span className={styles.name}>{text('sharpness')}</span>
        <span className={styles.value}>{percent(sharpness)}</span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={sharpness}
          disabled={off || method === 'stretch'}
          onChange={(event) => setSharpness(Number(event.target.value))}
        />
        <span className={styles.note}>{text('sharpnessHint')}</span>
      </label>
      <OptionGroup
        label={text('view')}
        options={VIEWS.map((value) => ({ value, label: text(`views.${value}`) }))}
        value={shownView}
        onChange={setView}
        disabled={off}
        hint={text(
          shownView === 'image' && method !== 'temporal'
            ? 'viewHints.spatial'
            : `viewHints.${shownView}`,
        )}
      />
      <OptionGroup
        label={text('wheel')}
        options={[true, false].map((value) => ({
          value,
          label: text(value ? 'wheelSpins' : 'wheelStands'),
        }))}
        value={spinning}
        onChange={setSpinning}
        hint={text('wheelHint')}
      />
      <OptionGroup
        label={text('demanding')}
        options={[false, true].map((value) => ({
          value,
          label: t(`viewer.${value ? 'on' : 'off'}`),
        }))}
        value={demanding}
        onChange={setDemanding}
        hint={text('demandingHint')}
      />
      <OptionGroup
        label={t('demos.loupe.label')}
        options={[true, false].map((value) => ({
          value,
          label: t(`viewer.${value ? 'on' : 'off'}`),
        }))}
        value={loupe}
        onChange={setLoupe}
        hint={text('loupeHint')}
      />

      <dl className={styles.stats}>
        <dt>{text('drawnSize')}</dt>
        <dd ref={statsRefs.drawn}>–</dd>
        <dt>{text('shownSize')}</dt>
        <dd ref={statsRefs.shown}>–</dd>
        <dt>{text('share')}</dt>
        <dd>{percent(scale * scale * 100)}</dd>
        <dt>{text('sceneTime')}</dt>
        <dd ref={statsRefs.sceneTime}>–</dd>
        <dt>{text('upscaleTime')}</dt>
        <dd ref={statsRefs.upscaleTime}>–</dd>
      </dl>
      <p className={styles.statsNote}>{text('timeHint')}</p>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      canvasProps={CANVAS}
      panel={panel}
      inset={loupe && <LoupeFrame right labels={[text('loupeDrawn'), text('loupeShown')]} />}
      compare={{
        scene: (
          <>
            <LunaPark motionRef={motionRef} />
            <Upscaling method="native" scale={1} />
          </>
        ),
        labels: [text('native'), off ? text('native') : text(`methods.${method}`)],
      }}
    >
      <LunaPark motionRef={motionRef} driver spinning={spinning} mipBias={mipBias} />
      <Upscaling
        method={off ? 'native' : method}
        scale={scale}
        sharpness={sharpness / 100}
        view={off ? 'image' : shownView}
        demanding={demanding}
        loupe={loupe}
        home={PRICES}
        statsRefs={statsRefs}
      />
    </DemoViewer>
  )
}

export default UpscalingDemo
