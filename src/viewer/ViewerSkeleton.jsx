import { useTranslation } from 'react-i18next'
import styles from './DemoViewer.module.css'

function ViewerSkeleton() {
  const { t } = useTranslation()

  return (
    <div className={styles.viewer}>
      <div className={`${styles.stage} ${styles.loading}`}>{t('viewer.loading')}</div>
      <aside className={styles.panel}>
        <h2 className={styles.panelTitle}>{t('viewer.options')}</h2>
      </aside>
    </div>
  )
}

export default ViewerSkeleton
