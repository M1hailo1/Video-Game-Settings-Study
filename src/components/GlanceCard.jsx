import { useTranslation } from 'react-i18next'
import { costs } from '../settings/registry.js'
import styles from './GlanceCard.module.css'

const SEGMENTS = 5

function Meter({ label, value }) {
  const { t } = useTranslation()
  const levels = t('glance.levels', { returnObjects: true })

  return (
    <div className={styles.row}>
      <dt>{label}</dt>
      <dd className={styles.meter}>
        <span className={styles.segments} aria-hidden="true">
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <span key={i} className={i < value ? styles.filled : styles.segment} />
          ))}
        </span>
        {levels[value - 1]}
      </dd>
    </div>
  )
}

// a quick answer next to the theory; shown only for settings that have their costs in the registry
function GlanceCard({ id }) {
  const { t } = useTranslation()
  const cost = costs[id]
  if (!cost) return null
  const text = (key) => t(`settings.${id}.glance.${key}`)

  return (
    <aside className={styles.card} aria-labelledby="glance-heading">
      <h2 id="glance-heading" className={styles.heading}>
        {t('glance.heading')}
      </h2>
      <dl className={styles.list}>
        <Meter label={t('glance.performance')} value={cost.performance} />
        <Meter label={t('glance.memory')} value={cost.memory} />
        <div className={styles.block}>
          <dt>{t('glance.improves')}</dt>
          <dd>{text('improves')}</dd>
        </div>
        <div className={styles.block}>
          <dt>{t('glance.recommended')}</dt>
          <dd>{text('recommended')}</dd>
        </div>
        <div className={styles.block}>
          <dt>{t('glance.aliases')}</dt>
          <dd>{text('aliases')}</dd>
        </div>
      </dl>
    </aside>
  )
}

export default GlanceCard
