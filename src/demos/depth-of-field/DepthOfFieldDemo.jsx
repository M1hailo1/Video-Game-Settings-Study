import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import DepthOfFieldScene from './DepthOfFieldScene.jsx'
import styles from './DepthOfFieldDemo.module.css'
import { BOKEH_SAMPLES } from './shaders.js'

const SHAPES = ['gaussian', 'circle', 'hexagon']
const APERTURES = [1.4, 2.8, 5.6, 16]
const FOCUS_DISTANCES = [6, 9, 13, 20]
// per full size pixel: the circle of confusion pass, the half size blur passes (a quarter as many
// pixels) and mixing the result back in
const BOKEH_READS = 2 + Math.ceil((2 + BOKEH_SAMPLES) / 4) + 2
const READS = { gaussian: 2 + 9 + 2, circle: BOKEH_READS, hexagon: BOKEH_READS }
const CAMERA = { position: [2.6, 2.3, 9.2], fov: 45, far: 200 }
const TARGET = [0, 0.5, 0.5]

function DepthOfFieldDemo() {
  const { t } = useTranslation()
  const [enabled, setEnabled] = useState(true)
  const [shape, setShape] = useState('circle')
  const [aperture, setAperture] = useState(2.8)
  const [focus, setFocus] = useState(9)
  const [focusMap, setFocusMap] = useState(false)
  const focusTextRef = useRef(null)
  const blurTextRef = useRef(null)

  const levels = t('settings.depth-of-field.levels', { returnObjects: true })
  const off = !enabled
  const preset = off ? 0 : shape === 'gaussian' ? 1 : 2

  const choosePreset = (index) => {
    setEnabled(index > 0)
    if (index === 1) setShape('gaussian')
    if (index === 2 && shape === 'gaussian') setShape('circle')
  }

  const dof = {
    mode: enabled ? shape : 'off',
    aperture,
    focus,
    focusMap: enabled && focusMap,
    focusTextRef,
    blurTextRef,
  }

  const panel = (
    <>
      <OptionGroup
        label={t('demos.dof.preset')}
        options={levels.map((label, index) => ({ value: index, label }))}
        value={preset}
        onChange={choosePreset}
        hint={t('demos.dof.presetHint')}
      />
      <OptionGroup
        label={t('demos.dof.shape')}
        options={SHAPES.map((value) => ({ value, label: t(`demos.dof.shapes.${value}`) }))}
        value={shape}
        onChange={setShape}
        disabled={off}
        hint={t(`demos.dof.shapeHints.${shape}`)}
      />
      <OptionGroup
        label={t('demos.dof.aperture')}
        options={APERTURES.map((value) => ({ value, label: `f/${value}` }))}
        value={aperture}
        onChange={setAperture}
        disabled={off}
        hint={t('demos.dof.apertureHint')}
      />
      <OptionGroup
        label={t('demos.dof.focus')}
        options={FOCUS_DISTANCES.map((value) => ({ value, label: `${value} m` }))}
        value={focus}
        onChange={setFocus}
        disabled={off}
        hint={t('demos.dof.focusHint')}
      />
      <OptionGroup
        label={t('demos.dof.view')}
        options={[
          { value: false, label: t('demos.dof.final') },
          { value: true, label: t('demos.dof.focusMap') },
        ]}
        value={focusMap}
        onChange={setFocusMap}
        disabled={off}
        hint={t('demos.dof.viewHint')}
      />

      <dl className={styles.stats}>
        <dt>{t('demos.dof.focusDistance')}</dt>
        <dd ref={focusTextRef}>--</dd>
        <dt>{t('demos.dof.backgroundBlur')}</dt>
        <dd ref={blurTextRef}>--</dd>
        <dt>{t('demos.dof.reads')}</dt>
        <dd>{off ? 0 : READS[shape]}</dd>
      </dl>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      panel={panel}
      compare={{
        scene: (
          <DepthOfFieldScene dof={{ ...dof, mode: 'off', focusTextRef: null, blurTextRef: null }} />
        ),
        labels: [levels[0], levels[preset]],
      }}
    >
      <DepthOfFieldScene dof={dof} onFocus={(distance) => enabled && setFocus(distance)} />
    </DemoViewer>
  )
}

export default DepthOfFieldDemo
