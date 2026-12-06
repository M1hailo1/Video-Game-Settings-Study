import { useTranslation } from 'react-i18next'
import styles from './Footer.module.css'

function Footer() {
  const { t } = useTranslation()

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <span>{t('footer.tagline')}</span>
        <a
          href="https://github.com/M1hailo1/Video-Game-Settings-Study"
          target="_blank"
          rel="noreferrer"
        >
          {t('footer.source')}
        </a>
      </div>
    </footer>
  )
}

export default Footer
