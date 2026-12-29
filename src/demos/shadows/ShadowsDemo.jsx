import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../../i18n/decimals.js'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import ShadowsScene from './ShadowsScene.jsx'
import styles from './ShadowsDemo.module.css'

const MAP_SIZES = [512, 1024, 2048, 4096]
const DISTANCES = [10, 25, 60]
// radius is in shadow map texels; basic maps ignore it
const FILTERS = {
  hard: { type: 'basic', radius: 0 },
  pcf: { type: 'percentage', radius: 1 },
  soft: { type: 'percentage', radius: 4 },
}
// same order as settings.shadows.levels
const PRESETS = [
  { mapSize: 512, filter: 'hard' },
  { mapSize: 1024, filter: 'pcf' },
  { mapSize: 2048, filter: 'pcf' },
  { mapSize: 4096, filter: 'soft' },
]
const CAMERA = { position: [2.5, 2.2, 7.4], fov: 48, near: 0.1, far: 700 }
const TARGET = [0, 1.2, -0.6]

function sceneProps(mapSize, filter, distance) {
  return { mapSize, distance, radius: FILTERS[filter].radius }
}

function ShadowsDemo() {
  const { t } = useTranslation()
  const [mapSize, setMapSize] = useState(2048)
  const [filter, setFilter] = useState('pcf')
  const [distance, setDistance] = useState(25)
  const [paused, setPaused] = useState(false)
  const motionRef = useRef(0)

  const levels = t('settings.shadows.levels', { returnObjects: true })
  const preset = PRESETS.findIndex((p) => p.mapSize === mapSize && p.filter === filter)
  const low = PRESETS[0]

  const choosePreset = (index) => {
    setMapSize(PRESETS[index].mapSize)
    setFilter(PRESETS[index].filter)
  }

  const memory = (mapSize * mapSize * 4) / 1024 ** 2
  const texel = ((distance * 2) / mapSize) * 100

  const panel = (
    <>
      <OptionGroup
        label={t('demos.shadows.preset')}
        options={levels.map((label, index) => ({ value: index, label }))}
        value={preset}
        onChange={choosePreset}
        hint={t(preset === -1 ? 'demos.shadows.customHint' : 'demos.shadows.presetHint')}
      />
      <OptionGroup
        label={t('demos.shadows.mapSize')}
        options={MAP_SIZES.map((value) => ({ value, label: String(value) }))}
        value={mapSize}
        onChange={setMapSize}
        hint={t('demos.shadows.mapSizeHint')}
      />
      <OptionGroup
        label={t('demos.shadows.filter')}
        options={Object.keys(FILTERS).map((value) => ({
          value,
          label: t(`demos.shadows.filters.${value}`),
        }))}
        value={filter}
        onChange={setFilter}
        hint={t(`demos.shadows.hints.${filter}`)}
      />
      <OptionGroup
        label={t('demos.shadows.distance')}
        options={DISTANCES.map((value) => ({ value, label: `${value} m` }))}
        value={distance}
        onChange={setDistance}
        hint={t('demos.shadows.distanceHint')}
      />
      <OptionGroup
        label={t('demos.shadows.sun')}
        options={[
          { value: false, label: t('demos.shadows.moving') },
          { value: true, label: t('demos.shadows.stopped') },
        ]}
        value={paused}
        onChange={setPaused}
        hint={t('demos.shadows.sunHint')}
      />

      <dl className={styles.stats}>
        <dt>{t('demos.shadows.map')}</dt>
        <dd>
          {mapSize}×{mapSize}
        </dd>
        <dt>{t('demos.shadows.memory')}</dt>
        <dd>{t('demos.shadows.memoryValue', { mb: memory })}</dd>
        <dt>{t('demos.shadows.texel')}</dt>
        <dd>{t('demos.shadows.texelValue', { cm: decimals(texel) })}</dd>
      </dl>
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      panel={panel}
      canvasProps={{ shadows: FILTERS[filter].type }}
      compare={{
        scene: (
          <ShadowsScene {...sceneProps(low.mapSize, low.filter, distance)} motionRef={motionRef} />
        ),
        canvasProps: { shadows: FILTERS[low.filter].type },
        labels: [levels[0], preset === -1 ? t('demos.shadows.custom') : levels[preset]],
      }}
    >
      <ShadowsScene
        {...sceneProps(mapSize, filter, distance)}
        motionRef={motionRef}
        driver
        paused={paused}
      />
    </DemoViewer>
  )
}

export default ShadowsDemo
