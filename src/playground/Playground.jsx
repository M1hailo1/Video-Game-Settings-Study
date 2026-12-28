import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../i18n/decimals.js'
import DemoViewer from '../viewer/DemoViewer.jsx'
import OptionGroup from '../viewer/OptionGroup.jsx'
import CostList from './CostList.jsx'
import { measureCosts } from './measure.js'
import styles from './Playground.module.css'
import PlaygroundScene from './PlaygroundScene.jsx'
import { GROUPS, loadProfile, PRESETS, sameProfile, saveProfile } from './profile.js'
import SettingStepper from './SettingStepper.jsx'
import { textureMegabytes } from './textures.js'

const CAMERA = { position: [8.2, 4.4, 12.2], fov: 50, near: 0.1, far: 900 }
const TARGET = [-1.5, 2.4, -6]
const ORBIT = { enablePan: false, minDistance: 3, maxDistance: 24, maxPolarAngle: 1.62 }
const QUALITY_PRESETS = ['low', 'medium', 'high', 'ultra']

function Playground() {
  const { t } = useTranslation()
  const [saved, setSaved] = useState(loadProfile)
  const [profile, setProfile] = useState(() => saved ?? PRESETS.high)
  const [daytime, setDaytime] = useState('sunset')
  const [flying, setFlying] = useState(false)
  const [against, setAgainst] = useState('low')
  // while measuring, the scene shows other profiles than the chosen one
  const [trial, setTrial] = useState(null)
  const [progress, setProgress] = useState(null)
  const [result, setResult] = useState(null)
  const clockRef = useRef({ time: 20, focus: 14 })
  const timerRef = useRef(null)
  const statsRef = useRef({})
  const runRef = useRef(0)

  const measuring = progress !== null
  const levels = t('settings.shadows.levels', { returnObjects: true })
  const presetName = (id) => {
    const quality = QUALITY_PRESETS.indexOf(id)
    return quality < 0 ? t(`playground.presets.${id}`) : levels[quality]
  }
  const labelsOf = (id) => {
    const labels = t(`settings.${id}.levels`, { returnObjects: true })
    // the lake is flat, so games draw it with a mirror camera instead of tracing rays
    return id === 'reflections' ? [...labels.slice(0, 3), t('playground.mirror')] : labels
  }

  const preset = Object.keys(PRESETS).find((id) => sameProfile(PRESETS[id], profile))
  const isSaved = Boolean(saved) && sameProfile(saved, profile)
  const choose = (next) => {
    setProfile(next)
    setResult(null)
  }

  const stop = () => {
    runRef.current++
  }
  useEffect(() => () => void runRef.current++, [])

  const measure = async () => {
    const run = ++runRef.current
    setProgress(0)
    setResult(null)
    const found = await measureCosts(profile, {
      timer: timerRef.current,
      show: setTrial,
      report: setProgress,
      stopped: () => runRef.current !== run,
    })
    setProgress(null)
    setResult(found)
  }

  const shown = trial ?? profile
  const left = against === 'mine' ? saved : PRESETS[against]
  const stat = (name) => (element) => {
    statsRef.current[name] = element
  }

  const panel = (
    <>
      <OptionGroup
        label={t('playground.profile')}
        options={[
          ...Object.keys(PRESETS).map((id) => ({ value: id, label: presetName(id) })),
          ...(saved ? [{ value: 'mine', label: t('playground.presets.mine') }] : []),
        ]}
        columns={2}
        value={preset ?? (isSaved ? 'mine' : null)}
        onChange={(id) => choose(id === 'mine' ? saved : PRESETS[id])}
        disabled={measuring}
        hint={t(`playground.presetHints.${preset ?? (isSaved ? 'mine' : 'custom')}`)}
      />
      <button
        type="button"
        className={styles.button}
        disabled={measuring || isSaved || Boolean(preset)}
        onClick={() => {
          saveProfile(profile)
          setSaved(profile)
        }}
      >
        {t(isSaved ? 'playground.saved' : 'playground.save')}
      </button>

      {GROUPS.map(({ category, settings }) => (
        <section key={category} className={styles.group}>
          <h3>{t(`categories.${category}`)}</h3>
          {settings.map(({ id }) => (
            <SettingStepper
              key={id}
              id={id}
              labels={labelsOf(id)}
              value={shown[id]}
              disabled={measuring}
              onChange={(level) => choose({ ...profile, [id]: level })}
            />
          ))}
        </section>
      ))}

      <section className={styles.group}>
        <h3>{t('playground.costs')}</h3>
        {measuring ? (
          <>
            <progress className={styles.progress} value={progress} />
            <button type="button" className={styles.button} onClick={stop}>
              {t('playground.stop')}
            </button>
          </>
        ) : (
          <button type="button" className={styles.button} onClick={measure}>
            {t('playground.measure')}
          </button>
        )}
        {result ? (
          <CostList {...result} />
        ) : (
          <p className={styles.note}>
            {t(measuring ? 'playground.measuring' : 'playground.costHint')}
          </p>
        )}
      </section>

      <section className={styles.group}>
        <h3>{t('playground.scene')}</h3>
        <OptionGroup
          label={t('playground.daytime')}
          options={['sunset', 'night'].map((value) => ({
            value,
            label: t(`playground.daytimes.${value}`),
          }))}
          value={daytime}
          onChange={setDaytime}
          hint={t('playground.daytimeHint')}
        />
        <OptionGroup
          label={t('playground.camera')}
          options={[
            { value: false, label: t('playground.free3d') },
            { value: true, label: t('playground.flight') },
          ]}
          value={flying}
          onChange={setFlying}
          hint={t('playground.cameraHint')}
        />
        <OptionGroup
          label={t('playground.against')}
          options={[
            ...['low', 'ultra'].map((id) => ({ value: id, label: presetName(id) })),
            ...(saved ? [{ value: 'mine', label: t('playground.presets.mine') }] : []),
          ]}
          value={against}
          onChange={setAgainst}
          hint={t('playground.againstHint')}
        />
      </section>

      <dl className={styles.stats}>
        <dt>{t('playground.work')}</dt>
        <dd ref={stat('work')}>--</dd>
        <dt>{t('playground.drawnSize')}</dt>
        <dd ref={stat('size')}>--</dd>
        <dt>{t('playground.triangles')}</dt>
        <dd ref={stat('triangles')}>--</dd>
        <dt>{t('playground.textures')}</dt>
        <dd>
          {decimals(textureMegabytes(shown['texture-quality']))} {t('units.mb')}
        </dd>
      </dl>
    </>
  )

  const shared = { daytime, clockRef, fov: shown['field-of-view'] }
  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      orbit={{ ...ORBIT, enabled: !flying }}
      canvasProps={{ shadows: 'percentage' }}
      panel={panel}
      compare={{
        scene: <PlaygroundScene {...shared} profile={left} />,
        labels: [
          presetName(against),
          preset ? presetName(preset) : t(`playground.presets.${isSaved ? 'mine' : 'custom'}`),
        ],
      }}
    >
      <PlaygroundScene
        {...shared}
        profile={shown}
        driver
        flying={flying}
        paused={measuring}
        statsRef={statsRef}
        timerRef={timerRef}
      />
    </DemoViewer>
  )
}

export default Playground
