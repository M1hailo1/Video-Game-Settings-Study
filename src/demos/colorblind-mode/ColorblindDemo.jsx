import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import styles from './ColorblindDemo.module.css'
import ColorblindScene from './ColorblindScene.jsx'
import { comparePairs, filterMatrix, gameColors, TYPES, visionMatrix } from './vision.js'

const MODES = ['off', ...TYPES]
const CAMERA = { position: [0, 8.2, 11.2], fov: 42 }
const TARGET = [0, 0, 0.6]
// no tone mapping, so the colors on screen are exactly the ones the panel compares
const CANVAS = { shadows: 'percentage', flat: true }

function modeHint(mode, vision) {
  if (vision === 'normal') return mode === 'off' ? 'normalOff' : 'normalOn'
  if (mode === 'off') return 'off'
  if (mode === vision) return 'match'
  return mode === 'tritanopia' || vision === 'tritanopia' ? 'wrong' : 'related'
}

function ColorblindDemo() {
  const { t } = useTranslation()
  const [mode, setMode] = useState('off')
  const [method, setMethod] = useState('filter')
  const [shapes, setShapes] = useState(false)
  const [vision, setVision] = useState('normal')
  const [strength, setStrength] = useState(100)
  const timeRef = useRef(0)
  const levels = t('settings.colorblind-mode.levels', { returnObjects: true })

  const filter = useMemo(() => filterMatrix(mode, method), [mode, method])
  const noFilter = useMemo(() => filterMatrix('off'), [])
  const eyes = useMemo(() => visionMatrix(vision, strength / 100), [vision, strength])
  const pairs = comparePairs({ mode, method, vision, strength: strength / 100 })

  const panel = (
    <>
      <OptionGroup
        label={t('demos.colorblind.mode')}
        options={MODES.map((value, index) => ({ value, label: levels[index] }))}
        value={mode}
        onChange={setMode}
        columns={2}
        hint={t(`demos.colorblind.modeHints.${modeHint(mode, vision)}`)}
      />
      <OptionGroup
        label={t('demos.colorblind.method')}
        options={['filter', 'colors'].map((value) => ({
          value,
          label: t(`demos.colorblind.methods.${value}`),
        }))}
        value={method}
        onChange={setMethod}
        disabled={mode === 'off'}
        hint={t(`demos.colorblind.methodHints.${method}`)}
      />
      <OptionGroup
        label={t('demos.colorblind.shapes')}
        options={[
          { value: false, label: t('viewer.off') },
          { value: true, label: t('viewer.on') },
        ]}
        value={shapes}
        onChange={setShapes}
        hint={t('demos.colorblind.shapesHint')}
      />
      <div className={styles.eyes}>
        <OptionGroup
          label={t('demos.colorblind.vision')}
          options={['normal', ...TYPES].map((value, index) => ({
            value,
            label: index ? levels[index] : t('demos.colorblind.normal'),
          }))}
          value={vision}
          onChange={setVision}
          columns={2}
          hint={t(`demos.colorblind.visionHints.${vision}`)}
        />
        <label className={styles.slider}>
          <span className={styles.name}>{t('demos.colorblind.strength')}</span>
          <span className={styles.value}>{strength}%</span>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={strength}
            disabled={vision === 'normal'}
            onChange={(event) => setStrength(Number(event.target.value))}
          />
          <span className={styles.note}>{t('demos.colorblind.strengthHint')}</span>
        </label>
      </div>
    </>
  )

  const swatches = (
    <figure className={styles.pairs}>
      <ul>
        {pairs.map(({ id, seen, difference, verdict }) => (
          <li key={id}>
            <span className={styles.swatch} aria-hidden="true">
              {seen.map((color, i) => (
                <i key={i} style={{ background: color }} />
              ))}
            </span>
            <span>{t(`demos.colorblind.pairs.${id}`)}</span>
            <strong>
              {difference} · {t(`demos.colorblind.verdicts.${verdict}`)}
            </strong>
          </li>
        ))}
      </ul>
      <figcaption>{t('demos.colorblind.pairsHint')}</figcaption>
    </figure>
  )

  const compare = {
    scene: (
      <ColorblindScene
        colors={gameColors('off')}
        filter={noFilter}
        vision={eyes}
        shapes={false}
        timeRef={timeRef}
        follower
      />
    ),
    labels: [t('demos.colorblind.without'), t('demos.colorblind.with')],
  }

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      canvasProps={CANVAS}
      panel={panel}
      compare={compare}
      overlay={swatches}
    >
      <ColorblindScene
        colors={gameColors(mode, method)}
        filter={filter}
        vision={eyes}
        shapes={shapes}
        timeRef={timeRef}
      />
    </DemoViewer>
  )
}

export default ColorblindDemo
