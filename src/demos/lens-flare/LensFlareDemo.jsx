import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import LensFlare from './LensFlare.jsx'
import styles from './LensFlareDemo.module.css'
import MountainRoad from './MountainRoad.jsx'
import { spriteCount } from './sprites.js'

const METHODS = ['sprites', 'image']
const STYLES = ['classic', 'cinematic']
const STRENGTHS = { subtle: 0.5, medium: 1, strong: 2 }
// full-screen passes: bright parts, copies and two blurs (or four streak steps), merging
const PASSES = {
  sprites: { classic: 1, cinematic: 1 },
  image: { classic: 5, cinematic: 6 },
}
const CAMERA = { position: [0.4, 1.9, 8], fov: 48 }
const TARGET = [0, 2.6, -4]
const CANVAS = { shadows: 'percentage' }

function LensFlareDemo() {
  const { t } = useTranslation()
  const [enabled, setEnabled] = useState(true)
  const [method, setMethod] = useState('sprites')
  const [style, setStyle] = useState('classic')
  const [strength, setStrength] = useState('medium')
  const [onlyFlare, setOnlyFlare] = useState(false)
  const [moving, setMoving] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const text = (key) => t(`demos.lensFlare.${key}`)
  const levels = t('settings.lens-flare.levels', { returnObjects: true })
  const named = (names, group) =>
    names.map((value) => ({ value, label: text(`${group}.${value}`) }))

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
        label={text('style')}
        options={named(STYLES, 'styles')}
        value={style}
        onChange={setStyle}
        disabled={!enabled}
        hint={text(`styleHints.${style}`)}
      />
      <OptionGroup
        label={text('method')}
        options={named(METHODS, 'methods')}
        value={method}
        onChange={setMethod}
        disabled={!enabled}
        hint={text(`methodHints.${method}`)}
      />
      <OptionGroup
        label={text('strength')}
        options={named(Object.keys(STRENGTHS), 'strengths')}
        value={strength}
        onChange={setStrength}
        disabled={!enabled}
      />
      <OptionGroup
        label={text('view')}
        options={[
          { value: false, label: text('final') },
          { value: true, label: text('onlyFlare') },
        ]}
        value={onlyFlare}
        onChange={setOnlyFlare}
        disabled={!enabled}
      />
      <OptionGroup
        label={text('sun')}
        options={[
          { value: false, label: text('still') },
          { value: true, label: text('moving') },
        ]}
        value={moving}
        onChange={setMoving}
        hint={text('sunHint')}
      />

      <dl className={styles.stats}>
        <dt>{text('sources')}</dt>
        <dd>{!enabled ? 0 : method === 'sprites' ? 3 : text('everyPixel')}</dd>
        <dt>{text('sprites')}</dt>
        <dd>{enabled && method === 'sprites' ? spriteCount(style) : 0}</dd>
        <dt>{text('passes')}</dt>
        <dd>{enabled ? PASSES[method][style] : 0}</dd>
      </dl>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      canvasProps={CANVAS}
      panel={panel}
      compare={{
        scene: (
          <>
            <MountainRoad moving={moving} />
            <LensFlare method="off" />
          </>
        ),
        labels: levels,
      }}
    >
      <MountainRoad moving={moving} />
      <LensFlare
        method={enabled ? method : 'off'}
        style={style}
        strength={STRENGTHS[strength]}
        moving={moving}
        onlyFlare={onlyFlare}
      />
    </DemoViewer>
  )
}

export default LensFlareDemo
