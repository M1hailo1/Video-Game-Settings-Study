import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import LoupeFrame from '../street/LoupeFrame.jsx'
import StreetScene from '../street/StreetScene.jsx'
import { STREET_CAMERA, STREET_TARGET } from '../street/camera.js'
import ChromaticAberration from './ChromaticAberration.jsx'
import styles from './ChromaticAberrationDemo.module.css'

// red-to-blue distance in the corners, as a share of the image width
const STRENGTHS = { subtle: 0.003, medium: 0.007, strong: 0.015 }
const SAMPLES = [3, 16]
// the magnifier's spot until the mouse is over the scene: a corner of the bright window on the right
const HOME = [6.2, 6.6, 0]
const CANVAS = { shadows: 'percentage' }

function ChromaticAberrationDemo() {
  const { t } = useTranslation()
  const [enabled, setEnabled] = useState(true)
  const [strength, setStrength] = useState('medium')
  const [lens, setLens] = useState(true)
  const [samples, setSamples] = useState(16)
  const [loupe, setLoupe] = useState(true)
  const spotRef = useRef([0.5, 0.5])
  const cornerRef = useRef(null)
  const centerRef = useRef(null)
  const hereRef = useRef(null)

  const text = (key) => t(`demos.chromaticAberration.${key}`)
  const levels = t('settings.chromatic-aberration.levels', { returnObjects: true })
  const effect = {
    strength: STRENGTHS[strength],
    lens,
    samples,
    enabled,
    loupe,
    spotRef,
    home: HOME,
  }

  const panel = (
    <>
      <OptionGroup
        label={text('effect')}
        options={levels.map((label, index) => ({ value: index === 1, label }))}
        value={enabled}
        onChange={setEnabled}
        hint={text('effectHint')}
      />
      <OptionGroup
        label={text('strength')}
        options={Object.keys(STRENGTHS).map((value) => ({
          value,
          label: text(`strengths.${value}`),
        }))}
        value={strength}
        onChange={setStrength}
        disabled={!enabled}
        hint={text('strengthHint')}
      />
      <OptionGroup
        label={text('shape')}
        options={[
          { value: true, label: text('lens') },
          { value: false, label: text('everywhere') },
        ]}
        value={lens}
        onChange={setLens}
        disabled={!enabled}
        hint={text(lens ? 'lensHint' : 'everywhereHint')}
      />
      <OptionGroup
        label={text('quality')}
        options={SAMPLES.map((value) => ({ value, label: text(`qualities.${value}`) }))}
        value={samples}
        onChange={setSamples}
        disabled={!enabled}
        hint={text('qualityHint')}
      />
      <OptionGroup
        label={t('demos.loupe.label')}
        options={[
          { value: false, label: t('viewer.off') },
          { value: true, label: t('viewer.on') },
        ]}
        value={loupe}
        onChange={setLoupe}
        hint={t('demos.loupe.hint')}
      />

      <dl className={styles.stats}>
        <dt>{text('corner')}</dt>
        <dd ref={cornerRef}>--</dd>
        <dt>{text('center')}</dt>
        <dd ref={centerRef}>--</dd>
        <dt>{text('here')}</dt>
        <dd ref={hereRef}>--</dd>
        <dt>{text('reads')}</dt>
        <dd>{enabled ? samples : 1}</dd>
      </dl>
    </>
  )

  return (
    <DemoViewer
      camera={STREET_CAMERA}
      target={STREET_TARGET}
      canvasProps={CANVAS}
      panel={panel}
      inset={loupe && <LoupeFrame />}
      compare={{
        scene: (
          <>
            <StreetScene />
            <ChromaticAberration {...effect} showBefore />
          </>
        ),
        labels: levels,
      }}
    >
      <StreetScene />
      <ChromaticAberration
        {...effect}
        cornerRef={cornerRef}
        centerRef={centerRef}
        hereRef={hereRef}
      />
    </DemoViewer>
  )
}

export default ChromaticAberrationDemo
