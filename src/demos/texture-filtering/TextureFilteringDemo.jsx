import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import MaxAnisotropy from './MaxAnisotropy.jsx'
import TextureFilteringScene from './TextureFilteringScene.jsx'
import { MIP_COLORS } from './textures.js'
import styles from './TextureFilteringDemo.module.css'

const FILTERS = ['point', 'bilinear', 'trilinear', 'anisotropic']
const LEVELS = [2, 4, 8, 16]
const TEXTURE_IDS = ['road', 'checker', 'bricks']
const CAMERA = { position: [1.2, 2, 5], fov: 50, near: 0.2, far: 1500 }
const TARGET = [0.4, 1.5, -12]
// keeps the camera between the houses
const ORBIT = { minAzimuthAngle: -0.5, maxAzimuthAngle: 0.5, minDistance: 2, maxDistance: 20 }

function TextureFilteringDemo() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState('bilinear')
  const [level, setLevel] = useState(16)
  const [texture, setTexture] = useState('road')
  const [mipColors, setMipColors] = useState(false)
  const [paused, setPaused] = useState(false)
  const [maxAnisotropy, setMaxAnisotropy] = useState(null)
  const motionRef = useRef(0)

  const anisotropic = filter === 'anisotropic'
  const capped = anisotropic && maxAnisotropy !== null && level > maxAnisotropy
  const filterLabel = (value) =>
    value === 'anisotropic' ? `AF ${level}x` : t(`demos.texture-filtering.filters.${value}`)

  const signs = t('demos.texture-filtering.signs', { returnObjects: true })
  const scene = { texture, mipColors, motionRef, signs }

  const panel = (
    <>
      <OptionGroup
        label={t('demos.texture-filtering.filter')}
        options={FILTERS.map((value) => ({
          value,
          label: t(`demos.texture-filtering.filters.${value}`),
        }))}
        value={filter}
        onChange={setFilter}
        hint={t(`demos.texture-filtering.hints.${filter}`)}
      />
      <OptionGroup
        label={t('demos.texture-filtering.level')}
        options={LEVELS.map((value) => ({ value, label: `${value}x` }))}
        value={level}
        onChange={setLevel}
        disabled={!anisotropic}
        hint={
          capped
            ? t('demos.texture-filtering.levelCapped', { max: maxAnisotropy })
            : t(
                anisotropic
                  ? 'demos.texture-filtering.levelHint'
                  : 'demos.texture-filtering.levelOff',
              )
        }
      />
      <OptionGroup
        label={t('demos.texture-filtering.texture')}
        options={TEXTURE_IDS.map((value) => ({
          value,
          label: t(`demos.texture-filtering.textures.${value}`),
        }))}
        value={texture}
        onChange={setTexture}
      />
      <OptionGroup
        label={t('demos.texture-filtering.mips')}
        options={[
          { value: false, label: t('demos.texture-filtering.mipsOff') },
          { value: true, label: t('demos.texture-filtering.mipsOn') },
        ]}
        value={mipColors}
        onChange={setMipColors}
        hint={t(
          filter === 'point' && mipColors
            ? 'demos.texture-filtering.mipsPoint'
            : 'demos.texture-filtering.mipsHint',
        )}
      />
      {mipColors && (
        <ol className={styles.legend} aria-label={t('demos.texture-filtering.legend')}>
          {MIP_COLORS.map((color, index) => (
            <li key={color} style={{ '--mip': color }}>
              {index === MIP_COLORS.length - 1 ? `${index}+` : index}
            </li>
          ))}
        </ol>
      )}
      <OptionGroup
        label={t('demos.texture-filtering.motion')}
        options={[
          { value: false, label: t('demos.texture-filtering.drive') },
          { value: true, label: t('demos.texture-filtering.stop') },
        ]}
        value={paused}
        onChange={setPaused}
        hint={t('demos.texture-filtering.motionHint')}
      />
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      orbit={ORBIT}
      panel={panel}
      compare={{
        scene: <TextureFilteringScene {...scene} filter="bilinear" />,
        labels: [filterLabel('bilinear'), filterLabel(filter)],
      }}
    >
      <TextureFilteringScene {...scene} filter={filter} anisotropy={level} driver paused={paused} />
      <MaxAnisotropy onChange={setMaxAnisotropy} />
    </DemoViewer>
  )
}

export default TextureFilteringDemo
