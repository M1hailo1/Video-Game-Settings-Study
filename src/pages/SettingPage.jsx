import { Link, useParams } from 'react-router'
import { getSettingById } from '../settings/registry.js'
import NotFoundPage from './NotFoundPage.jsx'
import styles from './SettingPage.module.css'

function SettingPage() {
  const { settingId } = useParams()
  const setting = getSettingById(settingId)

  if (!setting) return <NotFoundPage />

  return (
    <div className="container">
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/">Settings</Link>
        <span aria-hidden="true">/</span>
        <span>{setting.name}</span>
      </nav>

      <header className={styles.header}>
        <h1>{setting.name}</h1>
        <p className={styles.summary}>{setting.summary}</p>
      </header>

      <div className={styles.demo}>
        <div className={styles.scene}>
          <span>Interactive 3D demo coming soon</span>
        </div>
        <aside className={styles.panel} aria-label="Setting controls">
          <h2 className={styles.panelTitle}>Options</h2>
          <p className={styles.muted}>Controls for this setting will appear here.</p>
        </aside>
      </div>

      <section className={styles.theory} aria-labelledby="theory-heading">
        <h2 id="theory-heading">How it works</h2>
        <p className={styles.muted}>The explanation for this setting is being written.</p>
      </section>
    </div>
  )
}

export default SettingPage
