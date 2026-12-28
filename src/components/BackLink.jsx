import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { BackIcon } from './layout/icons.jsx'
import styles from './BackLink.module.css'

function BackLink({ to = '/settings', label }) {
  const { t } = useTranslation()

  return (
    <Link to={to} className={styles.back}>
      <BackIcon />
      {label ?? t('nav.settings')}
    </Link>
  )
}

export default BackLink
