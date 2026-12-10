import { Trans, useTranslation } from 'react-i18next'
import OptionsMenu from '../components/home/OptionsMenu.jsx'
import styles from './HomePage.module.css'

function HomePage() {
  const { t } = useTranslation()

  return (
    <div className="container">
      <section className={styles.hero}>
        <p className={styles.eyebrow}>{t('home.eyebrow')}</p>
        <h1 className={styles.title}>
          <Trans i18nKey="home.title" components={{ hl: <span className={styles.highlight} /> }} />
        </h1>
        <p className={styles.lead}>{t('home.lead')}</p>
      </section>

      <OptionsMenu />
    </div>
  )
}

export default HomePage
