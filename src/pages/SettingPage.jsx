import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { demos, PreviewDemo } from '../demos/index.js'
import { getSettingById } from '../settings/registry.js'
import ViewerSkeleton from '../viewer/ViewerSkeleton.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import styles from './SettingPage.module.css'

const Theory = lazy(() => import('../theory/Theory.jsx'))

function SettingPage() {
  const { t } = useTranslation()
  const { settingId } = useParams()
  const setting = getSettingById(settingId)

  if (!setting) return <NotFoundPage />

  const name = t(`settings.${setting.id}.name`)
  const Demo = demos[setting.id] ?? PreviewDemo

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.screen}>
        <nav className={styles.breadcrumb} aria-label={t('settingPage.breadcrumb')}>
          <Link to="/">{t('nav.settings')}</Link>
          <span aria-hidden="true">/</span>
          <span>{name}</span>
        </nav>

        <header className={styles.header}>
          <h1>{name}</h1>
          <p className={styles.summary}>{t(`settings.${setting.id}.summary`)}</p>
        </header>

        <Suspense fallback={<ViewerSkeleton />}>
          <Demo />
        </Suspense>
      </div>

      <section className={styles.theory} aria-labelledby="theory-heading">
        <h2 id="theory-heading">{t('settingPage.theoryHeading')}</h2>
        <Suspense fallback={null}>
          <Theory id={setting.id} />
        </Suspense>
      </section>
    </div>
  )
}

export default SettingPage
