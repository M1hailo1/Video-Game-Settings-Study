import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { levelLabels } from '../playground/labels.js'
import { explain, WANTED } from './advice.js'
import styles from './Advisor.module.css'

const REACHED = 0.97
const percent = (part) => Math.max(1, Math.round(part * 100))

function Advice({ answers, found }) {
  const { t } = useTranslation()
  const { type, game, fps, hz } = answers
  const { levels, time, measured } = found
  const wanted = WANTED[type]
  const expected = Math.round(1000 / time)
  const reached = expected >= fps * REACHED
  // more than the screen can show is only a guess nobody needs
  const headline = expected >= hz ? 'plenty' : reached ? 'reached' : 'missed'
  const cap = fps < hz ? fps : hz - 3
  const tips = [
    t(fps < hz ? 'myPc.tips.capTarget' : 'myPc.tips.capScreen', { cap }),
    t(type === 'competitive' ? 'myPc.tips.vsyncOff' : 'myPc.tips.vsyncOn'),
    ...(hz > 60 ? [t('myPc.tips.windows', { hz })] : []),
  ]

  return (
    <section aria-live="polite">
      <div className={styles.headline} data-missed={!reached || undefined}>
        <h2>{t(`myPc.${headline}`, { fps: Math.min(expected, hz) })}</h2>
        <p>{t(reached ? 'myPc.reachedText' : 'myPc.missedText', { fps })}</p>
      </div>

      <ul className={styles.rows}>
        {explain(wanted, levels, measured, game).map(({ id, from, to, part, reason }) => {
          const labels = levelLabels(t, id)
          return (
            <li key={id} data-reason={reason}>
              <Link to={`/settings/${id}`}>{t(`settings.${id}.name`)}</Link>
              <strong>{labels[to]}</strong>
              <span>
                {t(`myPc.reasons.${reason === 'off' ? `off_${type}` : reason}`, {
                  from: labels[from],
                  part: percent(part),
                })}
              </span>
            </li>
          )
        })}
      </ul>

      <h2>{t('myPc.tips.title')}</h2>
      <ul className={styles.tips}>
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>

      <Link to="/playground" state={{ profile: levels }} className={styles.primary}>
        {t('myPc.open')}
      </Link>
      <p className={styles.note}>{t('myPc.note')}</p>
    </section>
  )
}

export default Advice
