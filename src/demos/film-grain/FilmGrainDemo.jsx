import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import LoupeFrame from '../street/LoupeFrame.jsx'
import PostEffect from '../street/PostEffect.jsx'
import StreetScene from '../street/StreetScene.jsx'
import { STREET_CAMERA, STREET_TARGET } from '../street/camera.js'
import styles from './FilmGrainDemo.module.css'
import { fragmentShader } from './shader.js'

// range of the random numbers, out of 255; same order as settings.film-grain.levels
const STRENGTHS = [0, 18, 45]
const SIZES = [1, 2, 3]
const RATES = { frozen: 0, film: 24, frame: -1 }
// the magnifier starts on the corner of the door's window: bright glass next to a dark door
const HOME = [1.75, 2.15, 0.09]
const CANVAS = { shadows: 'percentage' }

function FilmGrainDemo() {
  const { t } = useTranslation()
  const [level, setLevel] = useState(2)
  const [size, setSize] = useState(1)
  const [motion, setMotion] = useState('film')
  const [colored, setColored] = useState(false)
  const [loupe, setLoupe] = useState(true)
  const spotRef = useRef([0.5, 0.5])

  const text = (key) => t(`demos.filmGrain.${key}`)
  const levels = t('settings.film-grain.levels', { returnObjects: true })
  const off = level === 0
  const values = useMemo(
    () => ({ strength: STRENGTHS[level] / 255, grain: size, colored, rate: RATES[motion] }),
    [level, size, colored, motion],
  )
  const effect = {
    fragmentShader,
    values,
    space: 'display',
    enabled: !off,
    loupe,
    spotRef,
    home: HOME,
  }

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
        label={text('size')}
        options={SIZES.map((value) => ({ value, label: `${value} px` }))}
        value={size}
        onChange={setSize}
        disabled={off}
        hint={text('sizeHint')}
      />
      <OptionGroup
        label={text('motion')}
        options={Object.keys(RATES).map((value) => ({ value, label: text(`motions.${value}`) }))}
        value={motion}
        onChange={setMotion}
        disabled={off}
        hint={text(`motionHints.${motion}`)}
      />
      <OptionGroup
        label={text('color')}
        options={[
          { value: false, label: text('mono') },
          { value: true, label: text('colored') },
        ]}
        value={colored}
        onChange={setColored}
        disabled={off}
        hint={text('colorHint')}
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
        {/* root mean square of evenly spread numbers, the same for every grain size */}
        <dt>{text('change')}</dt>
        <dd>{off ? 0 : `±${Math.round(STRENGTHS[level] / Math.sqrt(3))} / 255`}</dd>
        <dt>{text('patterns')}</dt>
        <dd>{off ? 0 : motion === 'frame' ? text('asFps') : RATES[motion]}</dd>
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
            <PostEffect {...effect} showBefore />
          </>
        ),
        labels: [levels[0], levels[level]],
      }}
    >
      <StreetScene />
      <PostEffect {...effect} />
    </DemoViewer>
  )
}

export default FilmGrainDemo
