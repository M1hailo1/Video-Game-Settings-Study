import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import LoupeFrame from '../street/LoupeFrame.jsx'
import StreetScene from '../street/StreetScene.jsx'
import { STREET_CAMERA, STREET_TARGET } from '../street/camera.js'
import Sharpening from './Sharpening.jsx'
import styles from './SharpeningDemo.module.css'

const SCALES = [0.5, 0.67, 1]
const READS = { simple: 9, adaptive: 5 }
// the magnifier starts on the title of the menu by the door
const HOME = [2.62, 2.08, 0.04]
const CANVAS = { shadows: 'percentage' }

function SharpeningDemo() {
  const { t } = useTranslation()
  const [level, setLevel] = useState(2)
  const [method, setMethod] = useState('adaptive')
  const [renderScale, setRenderScale] = useState(0.67)
  const [onlyChange, setOnlyChange] = useState(false)
  const [loupe, setLoupe] = useState(true)
  const spotRef = useRef([0.5, 0.5])
  const sizeRef = useRef(null)

  const text = (key) => t(`demos.sharpening.${key}`)
  const levels = t('settings.sharpening.levels', { returnObjects: true })
  const off = level === 0
  const values = useMemo(
    () => ({ amount: level === 2 ? 1 : 0, adaptive: method === 'adaptive', onlyChange }),
    [level, method, onlyChange],
  )
  const effect = { values, renderScale, enabled: !off, loupe, spotRef, home: HOME }

  const panel = (
    <>
      <OptionGroup
        label={text('level')}
        options={levels.map((label, index) => ({ value: index, label }))}
        value={level}
        onChange={setLevel}
        hint={text('levelHint')}
      />
      <OptionGroup
        label={text('method')}
        options={Object.keys(READS).map((value) => ({ value, label: text(`methods.${value}`) }))}
        value={method}
        onChange={setMethod}
        disabled={off}
        hint={text(`methodHints.${method}`)}
      />
      <OptionGroup
        label={text('source')}
        options={SCALES.map((value) => ({ value, label: `${Math.round(value * 100)}%` }))}
        value={renderScale}
        onChange={setRenderScale}
        hint={text('sourceHint')}
      />
      <OptionGroup
        label={text('view')}
        options={[
          { value: false, label: text('final') },
          { value: true, label: text('change') },
        ]}
        value={onlyChange}
        onChange={setOnlyChange}
        disabled={off}
        hint={text('viewHint')}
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
        <dt>{text('size')}</dt>
        <dd ref={sizeRef}>--</dd>
        <dt>{text('reads')}</dt>
        <dd>{off ? 0 : READS[method]}</dd>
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
            <Sharpening {...effect} showBefore />
          </>
        ),
        labels: [levels[0], levels[level]],
      }}
    >
      <StreetScene />
      <Sharpening {...effect} sizeRef={sizeRef} />
    </DemoViewer>
  )
}

export default SharpeningDemo
