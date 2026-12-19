import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import styles from './FrameRateLimitDemo.module.css'
import FrameRateLimitScene from './FrameRateLimitScene.jsx'
import { drawFrameTimes } from './graph.js'
import { CARDS, LIMITS, MAX_LIMIT, measure, MIN_LIMIT } from './load.js'

const CAMERA = { position: [0, 0.2, 7], fov: 40 }
const TARGET = [0, -0.4, 0]
const READOUT_INTERVAL = 250

function limitHint(limit, held) {
  if (!limit) return 'none'
  if (held === 0) return 'useless'
  return held > 0.98 ? 'steady' : 'partly'
}

function FrameRateLimitDemo() {
  const { t, i18n } = useTranslation()
  const [limit, setLimit] = useState(null)
  const [card, setCard] = useState('medium')
  const [scene, setScene] = useState('changing')
  const graphRef = useRef(null)
  const readoutRef = useRef(null)
  const readoutTimeRef = useRef(-READOUT_INTERVAL)
  const levels = t('settings.frame-rate-limit.levels', { returnObjects: true })
  const settings = { limit, card, scene }
  const { fps, low, usage, watts, degrees, held } = measure(settings)
  const number = (value) => Math.round(value).toLocaleString(i18n.language)

  // called every frame from inside the canvas, so it writes to the page directly
  const update = useCallback(
    (game, now) => {
      if (graphRef.current) drawFrameTimes(graphRef.current, game, limit)
      if (!readoutRef.current || game.now - readoutTimeRef.current < READOUT_INTERVAL) return
      readoutTimeRef.current = game.now
      const recent = game.frames.slice(-12)
      const time = recent.reduce((total, frame) => total + frame.time, 0) / recent.length
      readoutRef.current.textContent = [
        `${Math.round(1000 / time)} FPS`,
        `GPU ${Math.round(now.usage * 100)}%`,
        `${Math.round(now.degrees)} °C`,
      ].join(' · ')
    },
    [limit],
  )

  const panel = (
    <>
      <OptionGroup
        label={t('demos.frameRateLimit.limit')}
        options={LIMITS.map((value, index) => ({ value, label: levels[index] }))}
        value={limit}
        onChange={setLimit}
      />
      <label className={styles.slider}>
        <span className={styles.name}>{t('demos.frameRateLimit.custom')}</span>
        <span className={styles.value}>{limit ? `${limit} FPS` : levels.at(-1)}</span>
        <input
          type="range"
          min={MIN_LIMIT}
          max={MAX_LIMIT}
          step="2"
          value={limit ?? MAX_LIMIT}
          onChange={(event) => setLimit(Number(event.target.value))}
        />
        <span className={styles.note}>
          {t(`demos.frameRateLimit.hints.${limitHint(limit, held)}`, { limit })}
        </span>
      </label>
      <OptionGroup
        label={t('demos.frameRateLimit.card')}
        options={Object.keys(CARDS).map((value) => ({
          value,
          label: t(`demos.frameRateLimit.cards.${value}`),
        }))}
        value={card}
        onChange={setCard}
        hint={t('demos.frameRateLimit.cardHint', CARDS[card])}
      />
      <OptionGroup
        label={t('demos.frameRateLimit.scene')}
        options={['calm', 'changing'].map((value) => ({
          value,
          label: t(`demos.frameRateLimit.scenes.${value}`),
        }))}
        value={scene}
        onChange={setScene}
        hint={t(`demos.frameRateLimit.sceneHints.${scene}`)}
      />
      <dl className={styles.stats}>
        <dt>{t('demos.frameRateLimit.average')}</dt>
        <dd>{number(fps)} FPS</dd>
        <dt>{t('demos.frameRateLimit.low')}</dt>
        <dd>{number(low)} FPS</dd>
        <dt>{t('demos.frameRateLimit.usage')}</dt>
        <dd>{number(usage * 100)}%</dd>
        <dt>{t('demos.frameRateLimit.power')}</dt>
        <dd>{number(watts)} W</dd>
        <dt>{t('demos.frameRateLimit.temperature')}</dt>
        <dd>{number(degrees)} °C</dd>
      </dl>
      <p className={styles.statsNote}>{t('demos.frameRateLimit.statsHint')}</p>
    </>
  )

  const graph = (
    <figure className={styles.graph}>
      <div className={styles.graphHead}>
        <span>{t('demos.frameRateLimit.graphTitle')}</span>
        <span ref={readoutRef} className={styles.readout} />
      </div>
      <canvas ref={graphRef} aria-hidden="true" />
      <figcaption>{t('demos.frameRateLimit.graph')}</figcaption>
    </figure>
  )

  return (
    <DemoViewer camera={CAMERA} target={TARGET} panel={panel} overlay={graph}>
      <FrameRateLimitScene settings={settings} onFrame={update} />
    </DemoViewer>
  )
}

export default FrameRateLimitDemo
