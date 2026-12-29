import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import MotionBlurScene from './MotionBlurScene.jsx'
import styles from './MotionBlurDemo.module.css'
import { FIXED_VIEW } from './views.js'

const STRENGTHS = [0.25, 0.5, 1, 2]
const SAMPLE_COUNTS = [4, 8, 16, 32]
// same order as settings.motion-blur.levels; Off keeps the other values
const PRESETS = [
  { enabled: false },
  { enabled: true, strength: 0.5, samples: 8 },
  { enabled: true, strength: 1, samples: 16 },
]
const CAMERA = { position: FIXED_VIEW.position, fov: 50, far: 400 }
const CANVAS = { shadows: 'percentage' }
const ORBIT = { minDistance: 2, maxDistance: 14 }
const SPEEDS = [1, 0.25, 0]
// the fight starts just before the first jump
const START = 2.7

function MotionBlurDemo() {
  const { t } = useTranslation()
  const [enabled, setEnabled] = useState(true)
  const [strength, setStrength] = useState(PRESETS[2].strength)
  const [samples, setSamples] = useState(PRESETS[2].samples)
  const [showVelocity, setShowVelocity] = useState(false)
  const [capped, setCapped] = useState(false)
  const [follow, setFollow] = useState(true)
  const [speed, setSpeed] = useState(1)
  const motionRef = useRef(START)
  const sizeRef = useRef(null)
  const memoryRef = useRef(null)

  const levels = t('settings.motion-blur.levels', { returnObjects: true })
  const off = !enabled
  const preset = off
    ? 0
    : PRESETS.findIndex((p) => p.strength === strength && p.samples === samples)

  const choosePreset = (index) => {
    setEnabled(PRESETS[index].enabled)
    if (!PRESETS[index].enabled) return
    setStrength(PRESETS[index].strength)
    setSamples(PRESETS[index].samples)
  }

  const blur = { enabled, strength, samples, showVelocity: enabled && showVelocity, capped }

  const panel = (
    <>
      <OptionGroup
        label={t('demos.motionBlur.preset')}
        options={levels.map((label, index) => ({ value: index, label }))}
        value={preset}
        onChange={choosePreset}
        hint={t(preset === -1 ? 'demos.motionBlur.customHint' : 'demos.motionBlur.presetHint')}
      />
      <OptionGroup
        label={t('demos.motionBlur.strength')}
        options={STRENGTHS.map((value) => ({ value, label: `${value * 100}%` }))}
        value={strength}
        onChange={setStrength}
        disabled={off}
        hint={t('demos.motionBlur.strengthHint')}
      />
      <OptionGroup
        label={t('demos.motionBlur.samples')}
        options={SAMPLE_COUNTS.map((value) => ({ value, label: String(value) }))}
        value={samples}
        onChange={setSamples}
        disabled={off}
        hint={t('demos.motionBlur.samplesHint')}
      />
      <OptionGroup
        label={t('demos.motionBlur.view')}
        options={[
          { value: false, label: t('demos.motionBlur.final') },
          { value: true, label: t('demos.motionBlur.velocity') },
        ]}
        value={showVelocity}
        onChange={setShowVelocity}
        disabled={off}
        hint={t('demos.motionBlur.viewHint')}
      />
      <OptionGroup
        label={t('demos.motionBlur.frameRate')}
        options={[
          { value: false, label: t('demos.motionBlur.uncapped') },
          { value: true, label: '30 FPS' },
        ]}
        value={capped}
        onChange={setCapped}
        hint={t('demos.motionBlur.frameRateHint')}
      />
      <OptionGroup
        label={t('demos.motionBlur.camera')}
        options={[
          { value: true, label: t('demos.motionBlur.follow') },
          { value: false, label: t('demos.motionBlur.side') },
        ]}
        value={follow}
        onChange={setFollow}
        hint={t(follow ? 'demos.motionBlur.followHint' : 'demos.motionBlur.sideHint')}
      />

      <OptionGroup
        label={t('demos.motionBlur.speed')}
        options={SPEEDS.map((value) => ({
          value,
          label: value ? `${value * 100}%` : t('demos.motionBlur.stop'),
        }))}
        value={speed}
        onChange={setSpeed}
        hint={t('demos.motionBlur.speedHint')}
      />

      <dl className={styles.stats}>
        <dt>{t('demos.motionBlur.velocityBuffer')}</dt>
        <dd ref={sizeRef}>--</dd>
        <dt>{t('demos.motionBlur.reads')}</dt>
        <dd>{off ? 0 : samples * 2 + 3}</dd>
        <dt>{t('demos.motionBlur.memory')}</dt>
        <dd ref={memoryRef}>--</dd>
      </dl>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={FIXED_VIEW.target}
      orbit={ORBIT}
      canvasProps={CANVAS}
      panel={panel}
      compare={{
        scene: (
          <MotionBlurScene
            blur={{ ...blur, enabled: false, showVelocity: false }}
            motionRef={motionRef}
          />
        ),
        labels: [levels[0], preset === -1 ? t('demos.motionBlur.custom') : levels[preset]],
      }}
    >
      <MotionBlurScene
        blur={blur}
        motionRef={motionRef}
        driver
        speed={speed}
        follow={follow}
        sizeRef={sizeRef}
        memoryRef={memoryRef}
      />
    </DemoViewer>
  )
}

export default MotionBlurDemo
