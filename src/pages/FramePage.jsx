import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import BackLink from '../components/BackLink.jsx'
import ViewerGuard from '../viewer/ViewerGuard.jsx'
import ViewerSkeleton from '../viewer/ViewerSkeleton.jsx'
import styles from './SettingPage.module.css'

const FrameViewer = lazy(() => import('../frame/FrameViewer.jsx'))

function FramePage() {
  const { t } = useTranslation()

  return (
    <div className={styles.screen}>
      <header className={styles.topBar}>
        <BackLink />
        <h1 className={styles.title}>{t('frame.title')}</h1>
        <p className={styles.summary}>{t('frame.text')}</p>
      </header>
      <ViewerGuard>
        <Suspense fallback={<ViewerSkeleton />}>
          <FrameViewer />
        </Suspense>
      </ViewerGuard>
      <div className={styles.bottomBar}>
        <p className={styles.hint}>{t('frame.hint')}</p>
      </div>
    </div>
  )
}

export default FramePage
