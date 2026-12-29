import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { decimals } from '../i18n/decimals.js'
import PlaygroundScene from '../playground/PlaygroundScene.jsx'
import { CAMERA, ORBIT, TARGET } from '../playground/view.js'
import DemoViewer from '../viewer/DemoViewer.jsx'
import OptionGroup from '../viewer/OptionGroup.jsx'
import styles from './FrameViewer.module.css'
import { LAST, PROFILE, STEPS } from './steps.js'

const PLAY_PACE = 3500 // ms per step

function FrameViewer() {
  const { t } = useTranslation()
  // in the address, so Back from a setting's page returns to the same step
  const [params, setParams] = useSearchParams()
  const [playing, setPlaying] = useState(false)
  const [view, setView] = useState('directions')
  const [daytime, setDaytime] = useState('sunset')
  const [flying, setFlying] = useState(false)
  const clockRef = useRef({ time: 20, focus: 14 })
  const timesRef = useRef(null)
  const totalRef = useRef(null)

  const found = STEPS.findIndex(({ id }) => id === params.get('step'))
  const index = Math.max(found, 0)
  const step = STEPS[index]
  const name = (id) => t(`frame.steps.${id}.name`)

  const show = (next) => setParams({ step: STEPS[next].id }, { replace: true })
  const choose = (next) => {
    setPlaying(false)
    show(next)
  }

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      setParams({ step: STEPS[index + 1].id }, { replace: true })
      if (index + 1 === LAST) setPlaying(false)
    }, PLAY_PACE)
    return () => clearTimeout(timer)
  }, [playing, index, setParams])

  // written straight into the page, the numbers change twice a second
  const statsRef = useRef(null)
  useEffect(() => {
    statsRef.current = {
      steps(timer) {
        const times = STEPS.map(({ id }) => timer.value(id))
        if (!timer.available || times.includes(null)) return
        const most = Math.max(...times)
        times.forEach((time, i) => {
          const row = timesRef.current.children[i]
          row.querySelector('output').textContent = `${decimals(time, 2)} ms`
          row.style.setProperty('--share', time / most)
        })
        const total = times.reduce((sum, time) => sum + time, 0)
        totalRef.current.textContent = `${decimals(total, 1)} ms`
      },
    }
  }, [])

  const before = step.before ?? (index === LAST ? 'tone' : 'finish')
  const shared = useMemo(
    () => ({ profile: PROFILE, fov: PROFILE['field-of-view'], daytime, clockRef }),
    [daytime],
  )

  const panel = (
    <>
      <p className={styles.count}>{t('frame.count', { step: index + 1, total: STEPS.length })}</p>
      <input
        type="range"
        className={styles.slider}
        min={0}
        max={LAST}
        value={index}
        aria-label={t('frame.slider')}
        aria-valuetext={name(step.id)}
        onChange={(event) => choose(Number(event.target.value))}
      />
      <div className={styles.buttons}>
        <button type="button" disabled={index === 0} onClick={() => choose(index - 1)}>
          {t('frame.previous')}
        </button>
        <button
          type="button"
          onClick={() => {
            if (!playing && index === LAST) show(0)
            setPlaying(!playing)
          }}
        >
          {t(playing ? 'frame.pause' : 'frame.play')}
        </button>
        <button type="button" disabled={index === LAST} onClick={() => choose(index + 1)}>
          {t('frame.next')}
        </button>
      </div>

      <div className={styles.about} aria-live={playing ? 'off' : 'polite'}>
        <h3>{name(step.id)}</h3>
        <p>{t(`frame.steps.${step.id}.text`)}</p>
        <p className={styles.links}>
          {step.settings.map((id) => (
            <Link key={id} to={`/settings/${id}`}>
              {t(`settings.${id}.name`)}
            </Link>
          ))}
        </p>
      </div>

      {step.id === 'surface' && (
        <OptionGroup
          label={t('frame.view')}
          options={['directions', 'distance'].map((value) => ({
            value,
            label: t(`frame.views.${value}`),
          }))}
          value={view}
          onChange={setView}
        />
      )}

      <h3 className={styles.heading}>{t('frame.times')}</h3>
      <ol ref={timesRef} className={styles.times}>
        {STEPS.map(({ id }, i) => (
          <li key={id}>
            <button
              type="button"
              aria-current={i === index ? 'step' : undefined}
              onClick={() => choose(i)}
            >
              <span>{name(id)}</span>
              <output>--</output>
            </button>
          </li>
        ))}
      </ol>
      <p className={styles.total}>
        {t('frame.total')} <output ref={totalRef}>--</output>
      </p>
      <p className={styles.note}>{t('frame.note')}</p>

      <OptionGroup
        label={t('playground.daytime')}
        options={['sunset', 'night'].map((value) => ({
          value,
          label: t(`playground.daytimes.${value}`),
        }))}
        value={daytime}
        onChange={setDaytime}
      />
      <OptionGroup
        label={t('playground.camera')}
        options={[
          { value: false, label: t('playground.free3d') },
          { value: true, label: t('playground.flight') },
        ]}
        value={flying}
        onChange={setFlying}
        hint={t('frame.cameraHint')}
      />
    </>
  )

  return (
    <DemoViewer
      camera={CAMERA}
      target={TARGET}
      orbit={{ ...ORBIT, enabled: !flying }}
      canvasProps={{ shadows: 'percentage' }}
      panel={panel}
      compare={{
        scene: <PlaygroundScene {...shared} show={before} />,
        labels: [name(before), name(step.id)],
      }}
    >
      <PlaygroundScene
        {...shared}
        show={step.id}
        view={view}
        driver
        flying={flying}
        statsRef={statsRef}
      />
    </DemoViewer>
  )
}

export default FrameViewer
