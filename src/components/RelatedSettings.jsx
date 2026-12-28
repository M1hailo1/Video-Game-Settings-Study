import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { getSettingById } from '../settings/registry.js'
import { related } from '../settings/related.js'
import styles from './RelatedSettings.module.css'

function RelatedSettings({ id }) {
  const { t } = useTranslation()
  const ids = related[id]
  if (!ids) return null

  return (
    <nav className={styles.related} aria-labelledby="related-heading">
      <h3 id="related-heading">{t('settingPage.related')}</h3>
      <ul className={styles.list}>
        {ids.map((other) => (
          <li key={other}>
            <Link to={`/settings/${other}`} className={styles.card}>
              <span className={styles.badge} aria-hidden="true">
                {getSettingById(other).badge}
              </span>
              <strong>{t(`settings.${other}.name`)}</strong>
              <span className={styles.summary}>{t(`settings.${other}.summary`)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default RelatedSettings
