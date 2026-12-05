import { Link } from 'react-router'
import styles from './SimplePage.module.css'

function NotFoundPage() {
  return (
    <div className={`container ${styles.page}`}>
      <h1>404: Page not found</h1>
      <p className={styles.text}>
        This page doesn&apos;t exist (yet). <Link to="/">Back to all settings</Link>
      </p>
    </div>
  )
}

export default NotFoundPage
