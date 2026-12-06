import { useTranslation } from 'react-i18next'
import styles from './SimplePage.module.css'

function PlaygroundPage() {
  const { t } = useTranslation()

  return (
    <div className={`container ${styles.page}`}>
      <h1>{t('playground.title')}</h1>
      <p className={styles.text}>{t('playground.text')}</p>
    </div>
  )
}

export default PlaygroundPage
