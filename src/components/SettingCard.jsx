import { Link } from 'react-router'
import styles from './SettingCard.module.css'

function SettingCard({ setting }) {
  return (
    <Link to={`/settings/${setting.id}`} className={styles.card}>
      <div className={styles.top}>
        <span className={styles.badge}>{setting.badge}</span>
        {setting.status === 'planned' && <span className={styles.status}>Coming soon</span>}
      </div>
      <h3 className={styles.name}>{setting.name}</h3>
      <p className={styles.summary}>{setting.summary}</p>
    </Link>
  )
}

export default SettingCard
