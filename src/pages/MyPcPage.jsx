import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import ViewerGuard from '../viewer/ViewerGuard.jsx'
import styles from './GuidePage.module.css'

const Advisor = lazy(() => import('../my-pc/Advisor.jsx'))

function MyPcPage() {
  const { t } = useTranslation()

  return (
    <div className={`container ${styles.page}`}>
      <h1>{t('myPc.title')}</h1>
      <p className={styles.lead}>{t('myPc.lead')}</p>
      <ViewerGuard>
        <Suspense fallback={null}>
          <Advisor />
        </Suspense>
      </ViewerGuard>
    </div>
  )
}

export default MyPcPage
