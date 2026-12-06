import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { getSettingById } from '../settings/registry.js'
import NotFoundPage from './NotFoundPage.jsx'
import styles from './SettingPage.module.css'

function SettingPage() {
  const { t } = useTranslation()
  const { settingId } = useParams()
  const setting = getSettingById(settingId)

  if (!setting) return <NotFoundPage />

  const name = t(`settings.${setting.id}.name`)

  return (
    <div className="container">
      <nav className={styles.breadcrumb} aria-label={t('settingPage.breadcrumb')}>
        <Link to="/">{t('nav.settings')}</Link>
        <span aria-hidden="true">/</span>
        <span>{name}</span>
      </nav>

      <header className={styles.header}>
        <h1>{name}</h1>
        <p className={styles.summary}>{t(`settings.${setting.id}.summary`)}</p>
      </header>

      <div className={styles.demo}>
        <div className={styles.scene}>
          <span>{t('settingPage.demoPlaceholder')}</span>
        </div>
        <aside className={styles.panel} aria-label={t('settingPage.optionsLabel')}>
          <h2 className={styles.panelTitle}>{t('settingPage.options')}</h2>
          <p className={styles.muted}>{t('settingPage.optionsPlaceholder')}</p>
        </aside>
      </div>

      <section className={styles.theory} aria-labelledby="theory-heading">
        <h2 id="theory-heading">{t('settingPage.theoryHeading')}</h2>
        <p className={styles.muted}>{t('settingPage.theoryPlaceholder')}</p>
      </section>
    </div>
  )
}

export default SettingPage
