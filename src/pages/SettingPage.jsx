import { lazy, Suspense, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import BackLink from '../components/BackLink.jsx'
import GlanceCard from '../components/GlanceCard.jsx'
import { DownIcon } from '../components/layout/icons.jsx'
import RelatedSettings from '../components/RelatedSettings.jsx'
import { demos, PreviewDemo } from '../demos/index.js'
import { saveLastSetting } from '../settings/lastSetting.js'
import { getSettingById } from '../settings/registry.js'
import ViewerGuard from '../viewer/ViewerGuard.jsx'
import ViewerSkeleton from '../viewer/ViewerSkeleton.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import styles from './SettingPage.module.css'

const Theory = lazy(() => import('../theory/Theory.jsx'))

// a normal #theory link would clash with the hash router, so scroll by hand
function scrollToTheory() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById('theory').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
}

function SettingPage() {
  const { t } = useTranslation()
  const { settingId } = useParams()
  const setting = getSettingById(settingId)

  useEffect(() => {
    if (setting) saveLastSetting(setting.id)
  }, [setting])

  if (!setting) return <NotFoundPage />

  const name = t(`settings.${setting.id}.name`)
  const Demo = demos[setting.id] ?? PreviewDemo

  return (
    <div className={styles.page}>
      <div className={styles.screen}>
        <header className={styles.topBar}>
          <BackLink />
          <h1 className={styles.title}>{name}</h1>
          <p className={styles.summary}>{t(`settings.${setting.id}.summary`)}</p>
        </header>

        <ViewerGuard key={setting.id}>
          <Suspense fallback={<ViewerSkeleton />}>
            <Demo />
          </Suspense>
        </ViewerGuard>

        <div className={styles.bottomBar}>
          <button type="button" className={styles.more} onClick={scrollToTheory}>
            <span className={styles.moreArrow} aria-hidden="true">
              <DownIcon />
            </span>
            {t('settingPage.readMore')}
          </button>
          <p className={styles.hint}>{t([`viewer.hints.${setting.id}`, 'viewer.hint'])}</p>
        </div>
      </div>

      <section
        id="theory"
        className={`container ${styles.theory}`}
        aria-labelledby="theory-heading"
      >
        <div className={styles.theoryText}>
          <h2 id="theory-heading">{t('settingPage.theoryHeading')}</h2>
          <Suspense fallback={null}>
            <Theory id={setting.id} />
            <RelatedSettings id={setting.id} />
          </Suspense>
        </div>
        <div className={styles.theorySide}>
          <GlanceCard id={setting.id} />
        </div>
      </section>
    </div>
  )
}

export default SettingPage
