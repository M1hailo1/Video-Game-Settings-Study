import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import styles from './SettingCard.module.css'

function SettingCard({ setting }) {
  const { t } = useTranslation()

  return (
    <Link to={`/settings/${setting.id}`} className={styles.card}>
      <div className={styles.top}>
        <span className={styles.badge}>{setting.badge}</span>
        {setting.status === 'planned' && (
          <span className={styles.status}>{t('card.comingSoon')}</span>
        )}
      </div>
      <h3 className={styles.name}>{t(`settings.${setting.id}.name`)}</h3>
      <p className={styles.summary}>{t(`settings.${setting.id}.summary`)}</p>
    </Link>
  )
}

export default SettingCard
