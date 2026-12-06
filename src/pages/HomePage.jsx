import { Trans, useTranslation } from 'react-i18next'
import SettingCard from '../components/SettingCard.jsx'
import { settings } from '../settings/registry.js'
import styles from './HomePage.module.css'

function HomePage() {
  const { t } = useTranslation()
  const graphicsSettings = settings.filter((setting) => setting.category === 'graphics')

  return (
    <div className="container">
      <section className={styles.hero}>
        <p className={styles.eyebrow}>{t('home.eyebrow')}</p>
        <h1 className={styles.title}>
          <Trans i18nKey="home.title" components={{ hl: <span className={styles.highlight} /> }} />
        </h1>
        <p className={styles.lead}>{t('home.lead')}</p>
      </section>

      <section aria-labelledby="graphics-heading">
        <div className={styles.sectionHeader}>
          <h2 id="graphics-heading">{t('home.graphicsHeading')}</h2>
          <span className={styles.count}>
            {t('home.count', { count: graphicsSettings.length })}
          </span>
        </div>
        <div className={styles.grid}>
          {graphicsSettings.map((setting) => (
            <SettingCard key={setting.id} setting={setting} />
          ))}
        </div>
      </section>
    </div>
  )
}

export default HomePage
