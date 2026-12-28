import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import BackLink from '../components/BackLink.jsx'
import ViewerGuard from '../viewer/ViewerGuard.jsx'
import ViewerSkeleton from '../viewer/ViewerSkeleton.jsx'
import styles from './SettingPage.module.css'

const Playground = lazy(() => import('../playground/Playground.jsx'))

function PlaygroundPage() {
  const { t } = useTranslation()

  return (
    <div className={styles.screen}>
      <header className={styles.topBar}>
        <BackLink />
        <h1 className={styles.title}>{t('playground.title')}</h1>
        <p className={styles.summary}>{t('playground.text')}</p>
      </header>
      <ViewerGuard>
        <Suspense fallback={<ViewerSkeleton />}>
          <Playground />
        </Suspense>
      </ViewerGuard>
      <div className={styles.bottomBar}>
        <p className={styles.hint}>{t('playground.hint')}</p>
      </div>
    </div>
  )
}

export default PlaygroundPage
