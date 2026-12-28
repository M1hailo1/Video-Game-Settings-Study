import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import styles from './SimplePage.module.css'

function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <div className={`container ${styles.page}`}>
      <h1>{t('notFound.title')}</h1>
      <p className={styles.text}>
        {t('notFound.text')} <Link to="/settings">{t('notFound.back')}</Link>
      </p>
    </div>
  )
}

export default NotFoundPage
