import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { decimals } from '../i18n/decimals.js'
import styles from './Playground.module.css'

const HARDLY_ANY = 0.05 // ms

function CostList({ total, costs }) {
  const { t } = useTranslation()
  const most = Math.max(costs[0]?.time ?? 0, HARDLY_ANY)

  return (
    <>
      <p className={styles.note}>{t('playground.costTotal', { time: decimals(total, 2) })}</p>
      <ol className={styles.costs}>
        {costs.map(({ id, time }) => (
          <li key={id}>
            <Link to={`/settings/${id}`}>{t(`settings.${id}.name`)}</Link>
            <span>{time < HARDLY_ANY ? t('playground.free') : `${decimals(time, 2)} ms`}</span>
            <i style={{ width: `${(time / most) * 100}%` }} />
          </li>
        ))}
      </ol>
      <p className={styles.note}>
        {t('playground.costNote')} <Link to="/guide">{t('playground.guide')}</Link>
      </p>
    </>
  )
}

export default CostList
