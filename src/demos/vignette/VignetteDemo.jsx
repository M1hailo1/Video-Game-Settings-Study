import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Color } from 'three'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import LoupeFrame from '../street/LoupeFrame.jsx'
import StreetScene from '../street/StreetScene.jsx'
import { STREET_CAMERA, STREET_TARGET } from '../street/camera.js'
import Vignette from './Vignette.jsx'
import styles from './VignetteDemo.module.css'

// share of the light lost in the corners
const STRENGTHS = { subtle: 0.4, medium: 0.75, strong: 0.97 }
// where the darkening starts, from 0 in the center to 1 in the corners
const STARTS = { soft: 0.15, hard: 0.6 }
const TINTS = { black: new Color(0, 0, 0), red: new Color(0.16, 0, 0) }
// the magnifier starts on a corner of the bright window on the right
const HOME = [6.2, 6.6, 0]
const CANVAS = { shadows: 'percentage' }

function VignetteDemo() {
  const { t } = useTranslation()
  const [enabled, setEnabled] = useState(true)
  const [strength, setStrength] = useState('medium')
  const [edge, setEdge] = useState('soft')
  const [oval, setOval] = useState(true)
  const [tint, setTint] = useState('black')
  const [loupe, setLoupe] = useState(true)
  const spotRef = useRef([0.5, 0.5])
  const cornerRef = useRef(null)
  const sideRef = useRef(null)
  const hereRef = useRef(null)

  const text = (key) => t(`demos.vignette.${key}`)
  const levels = t('settings.vignette.levels', { returnObjects: true })
  const values = useMemo(
    () => ({ strength: STRENGTHS[strength], start: STARTS[edge], oval, tint: TINTS[tint] }),
    [strength, edge, oval, tint],
  )
  const effect = { values, enabled, loupe, spotRef, home: HOME }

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
        label={text('edge')}
        options={Object.keys(STARTS).map((value) => ({ value, label: text(`edges.${value}`) }))}
        value={edge}
        onChange={setEdge}
        disabled={!enabled}
        hint={text('edgeHint')}
      />
      <OptionGroup
        label={text('shape')}
        options={[
          { value: true, label: text('oval') },
          { value: false, label: text('round') },
        ]}
        value={oval}
        onChange={setOval}
        disabled={!enabled}
        hint={text('shapeHint')}
      />
      <OptionGroup
        label={text('tint')}
        options={Object.keys(TINTS).map((value) => ({ value, label: text(`tints.${value}`) }))}
        value={tint}
        onChange={setTint}
        disabled={!enabled}
        hint={text('tintHint')}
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
        <dt>{text('side')}</dt>
        <dd ref={sideRef}>--</dd>
        <dt>{text('here')}</dt>
        <dd ref={hereRef}>--</dd>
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
            <Vignette {...effect} showBefore />
          </>
        ),
        labels: levels,
      }}
    >
      <StreetScene />
      <Vignette {...effect} cornerRef={cornerRef} sideRef={sideRef} hereRef={hereRef} />
    </DemoViewer>
  )
}

export default VignetteDemo
