import { useTranslation } from 'react-i18next'
import styles from './DemoViewer.module.css'

function ViewerProblem({ problem, onRetry }) {
  const { t } = useTranslation()

  return (
    <div className={styles.viewer}>
      <div className={`${styles.stage} ${styles.problem}`} role="alert">
        <h2>{t(`viewer.problems.${problem}.title`)}</h2>
        <p className={styles.muted}>{t(`viewer.problems.${problem}.text`)}</p>
        <button type="button" className={styles.retry} onClick={onRetry}>
          {t('viewer.retry')}
        </button>
      </div>
    </div>
  )
}

export default ViewerProblem
