import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { PROBLEMS } from '../settings/guide.js'
import { getSettingById } from '../settings/registry.js'
import styles from './GuidePage.module.css'

const MOST = 5

function Meter({ label, value, bad }) {
  return (
    <div className={styles.meter} data-bad={bad || undefined}>
      <dt>{label}</dt>
      <dd role="img" aria-label={`${value} / ${MOST}`}>
        {Array.from({ length: MOST }, (_, i) => (
          <i key={i} data-on={i < value || undefined} />
        ))}
      </dd>
    </div>
  )
}

function Step({ problem, step }) {
  const { t } = useTranslation()
  const { id, gain, loss } = step
  const text = (key) => t(`guide.problems.${problem}.steps.${id}.${key}`)

  return (
    <li className={styles.step}>
      <span className={styles.badge} aria-hidden="true">
        {getSettingById(id).badge}
      </span>
      <div className={styles.advice}>
        <h3>
          <Link to={`/settings/${id}`}>{t(`settings.${id}.name`)}</Link>
        </h3>
        <p className={styles.action}>{text('do')}</p>
        <p className={styles.why}>{text('why')}</p>
      </div>
      {gain && (
        <dl className={styles.meters}>
          <Meter label={t('guide.gain')} value={gain} />
          <Meter label={t('guide.loss')} value={loss} bad />
        </dl>
      )}
    </li>
  )
}

function GuidePage() {
  const { t } = useTranslation()
  // in the address, so Back from a setting's page returns to the same list
  const [params, setParams] = useSearchParams()
  const { id, steps, skip } =
    PROBLEMS.find((item) => item.id === params.get('problem')) ?? PROBLEMS[0]
  const text = (key) => t(`guide.problems.${id}.${key}`)
  const choose = (problem) => setParams({ problem }, { replace: true })

  return (
    <div className={`container ${styles.page}`}>
      <h1>{t('guide.title')}</h1>
      <p className={styles.lead}>{t('guide.lead')}</p>

      <section className={styles.test}>
        <h2>{t('guide.test.title')}</h2>
        <p>{t('guide.test.text')}</p>
        <div className={styles.answers}>
          <button type="button" onClick={() => choose('gpu')}>
            {t('guide.test.jumped')}
          </button>
          <button type="button" onClick={() => choose('cpu')}>
            {t('guide.test.same')}
          </button>
        </div>
      </section>

      <h2>{t('guide.question')}</h2>
      <div className={styles.problems} role="group" aria-label={t('guide.question')}>
        {PROBLEMS.map((problem) => (
          <button
            key={problem.id}
            type="button"
            className={styles.problem}
            aria-pressed={problem.id === id}
            onClick={() => choose(problem.id)}
          >
            <strong>{t(`guide.problems.${problem.id}.title`)}</strong>
            <span>{t(`guide.problems.${problem.id}.sign`)}</span>
          </button>
        ))}
      </div>

      <p className={styles.intro}>{text('intro')}</p>
      <ol className={styles.steps}>
        {steps.map((step) => (
          <Step key={step.id} problem={id} step={step} />
        ))}
      </ol>
      {steps[0].gain && <p className={styles.note}>{t('guide.metersNote')}</p>}

      {skip.length > 0 && (
        <section className={styles.skip}>
          <h2>{t('guide.skip')}</h2>
          <p>{text('skip')}</p>
          <ul>
            {skip.map((setting) => (
              <li key={setting}>
                <Link to={`/settings/${setting}`}>{t(`settings.${setting}.name`)}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={styles.measure}>
        <div>
          <h2>{t('guide.measure.title')}</h2>
          <p>{t('guide.measure.text')}</p>
        </div>
        <Link to="/playground">{t('guide.measure.link')}</Link>
      </section>
      <section className={styles.measure}>
        <div>
          <h2>{t('myPc.title')}</h2>
          <p>{t('mainMenu.about.myPc')}</p>
        </div>
        <Link to="/my-pc">{t('nav.myPc')}</Link>
      </section>
    </div>
  )
}

export default GuidePage
