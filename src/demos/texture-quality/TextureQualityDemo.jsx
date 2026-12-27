import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import { acquireTextures, releaseTextures, TEXTURE_IDS } from './bake.js'
import { sceneBytes } from './materials.js'
import { CARDS, createStreamer, gameMemory, LEVELS, OTHER } from './memory.js'
import StreamingView from './StreamingView.jsx'
import styles from './TextureQualityDemo.module.css'
import Workshop from './Workshop.jsx'

const CAMERA = { position: [0, 3.3, 6.6], fov: 45, near: 0.1, far: 80 }
const TARGET = [0, 0.5, 0.4]
const SPOTS = ['left', 'middle', 'right', 'moving']
const NOTE_TIME = 1200

function TextureQualityDemo() {
  const { t, i18n } = useTranslation()
  const [baked, setBaked] = useState(null)
  const [level, setLevel] = useState('high')
  const [card, setCard] = useState(8)
  const [streaming, setStreaming] = useState(true)
  const [spot, setSpot] = useState('middle')
  const [compression, setCompression] = useState(true)
  const [density, setDensity] = useState(false)
  const [supported, setSupported] = useState(true)
  const [streamer] = useState(() => createStreamer(TEXTURE_IDS))
  const noteRef = useRef(null)
  const noteUntil = useRef(0)

  useEffect(() => {
    let active = true
    const mapText = t('demos.texture-quality.map', { returnObjects: true })
    acquireTextures(i18n.language, mapText).then((textures) => active && setBaked(textures))
    return () => {
      active = false
      releaseTextures()
    }
  }, [t, i18n.language])

  const text = (key, values) => t(`demos.texture-quality.${key}`, values)
  const names = t('settings.texture-quality.levels', { returnObjects: true })
  const number = (value, digits = 1) =>
    value.toLocaleString(i18n.language, { maximumFractionDigits: digits })

  const compressed = compression && supported
  const game = gameMemory(level, compressed, card)
  const full = game.over > 0
  const frozenText = text('frozen')
  const loadingText = text('loadingTextures')

  const showStatus = useCallback(
    ({ freeze, loading }) => {
      const note = noteRef.current
      if (!note) return
      const now = performance.now()
      if (freeze > 0) {
        note.textContent = `${frozenText} ${Math.round(freeze * 1000)} ms`
        noteUntil.current = now + NOTE_TIME
      } else if (loading > 0) {
        note.textContent = `${loadingText} ${loading}`
        noteUntil.current = 0
      }
      note.style.visibility = loading > 0 || now < noteUntil.current ? 'visible' : 'hidden'
    },
    [frozenText, loadingText],
  )

  const panel = (
    <>
      <OptionGroup
        label={t('settings.texture-quality.name')}
        options={LEVELS.map((value, i) => ({ value, label: names[i] }))}
        value={level}
        onChange={setLevel}
        columns={4}
        hint={text(`levelHints.${level}`)}
      />
      <OptionGroup
        label={text('card')}
        options={CARDS.map((value) => ({ value, label: `${value} ${t('units.gb')}` }))}
        value={card}
        onChange={setCard}
        hint={text('cardHint')}
      />
      <OptionGroup
        label={text('full')}
        options={[true, false].map((value) => ({
          value,
          label: text(value ? 'stream' : 'keep'),
        }))}
        value={streaming}
        onChange={setStreaming}
        disabled={!full}
        hint={text(full ? (streaming ? 'streamHint' : 'keepHint') : 'fitsHint')}
      />
      <OptionGroup
        label={text('spot')}
        options={SPOTS.map((value) => ({ value, label: text(`spots.${value}`) }))}
        value={spot}
        onChange={setSpot}
        columns={2}
        hint={text('spotHint')}
      />
      <OptionGroup
        label={text('compression')}
        options={[true, false].map((value) => ({ value, label: text(value ? 'on' : 'off') }))}
        value={compressed}
        onChange={setCompression}
        disabled={!supported}
        hint={text(
          supported ? (compressed ? 'compressedHint' : 'uncompressedHint') : 'unsupportedHint',
        )}
      />
      <OptionGroup
        label={text('view')}
        options={[false, true].map((value) => ({
          value,
          label: text(value ? 'densityView' : 'imageView'),
        }))}
        value={density}
        onChange={setDensity}
        hint={text(density ? 'densityHint' : 'imageHint')}
      />
      {density && (
        <ul className={styles.legend}>
          {['few', 'enough', 'extra'].map((key) => (
            <li key={key} data-fit={key}>
              {text(`fit.${key}`)}
            </li>
          ))}
        </ul>
      )}

      <dl className={styles.stats}>
        <dt>{text('largest')}</dt>
        <dd>
          {2048 >> (LEVELS.length - 1 - LEVELS.indexOf(level))} ×{' '}
          {2048 >> (LEVELS.length - 1 - LEVELS.indexOf(level))}
        </dd>
        <dt>{text('sceneMemory', { count: TEXTURE_IDS.length })}</dt>
        <dd>
          {baked
            ? `${number(sceneBytes(baked, level, compressed) / 2 ** 20)} ${t('units.mb')}`
            : '–'}
        </dd>
      </dl>
      <p className={styles.statsNote}>{text('statsHint')}</p>
    </>
  )

  const scale = Math.max(card, game.total)
  const share = (value) => ({ width: `${(value / scale) * 100}%` })

  const overlay = baked ? (
    <div className={styles.overlay}>
      <span ref={noteRef} className={styles.note} style={{ visibility: 'hidden' }} />
      <div className={styles.memory}>
        <div className={styles.memoryTitle}>
          <span>{text('memoryTitle')}</span>
          <strong data-full={full}>
            {number(game.total)} / {card} {t('units.gb')}
          </strong>
        </div>
        <div className={styles.bar} aria-hidden="true">
          <span className={styles.other} style={share(OTHER)} />
          <span className={styles.textures} style={share(game.textures - game.over)} />
          <span className={styles.over} style={share(game.over)} />
          <i style={{ left: `${(card / scale) * 100}%` }} />
        </div>
        <div className={styles.keys}>
          <span data-key="other">
            {text('other')} {number(OTHER)} {t('units.gb')}
          </span>
          <span data-key="textures">
            {text('textures')} {number(game.textures)} {t('units.gb')}
          </span>
          {full && (
            <span data-key="over">
              {text('over')} {number(game.over)} {t('units.gb')}
            </span>
          )}
        </div>
      </div>
    </div>
  ) : (
    <p className={styles.preparing}>{text('preparing')}</p>
  )

  const shared = { baked, compressed, density }

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      canvasProps={{
        shadows: 'percentage',
        onCreated: ({ gl }) =>
          setSupported(gl.extensions.has('WEBGL_compressed_texture_s3tc_srgb')),
      }}
      panel={panel}
      overlay={overlay}
      compare={
        baked && {
          scene: <Workshop {...shared} level="low" />,
          labels: [names[0], names[LEVELS.indexOf(level)]],
        }
      }
    >
      {baked && (
        <>
          <Workshop {...shared} level={level} blurOf={streamer.blurOf} />
          <StreamingView
            streamer={streamer}
            spot={spot}
            pressure={game.pressure}
            streaming={streaming}
            onStatus={showStatus}
          />
        </>
      )}
    </DemoViewer>
  )
}

export default TextureQualityDemo
