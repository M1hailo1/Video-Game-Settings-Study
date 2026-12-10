import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import GitHubLink from '../GitHubLink.jsx'
import LanguageSwitch from '../LanguageSwitch.jsx'
import ThemeToggle from '../ThemeToggle.jsx'
import styles from './Header.module.css'

const navLinkClass = ({ isActive }) =>
  isActive ? `${styles.navLink} ${styles.active}` : styles.navLink

function Header() {
  const { t } = useTranslation()

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo}>
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="28" height="28" />
          Settings Lab
        </Link>

        <nav className={styles.nav} aria-label={t('nav.main')}>
          <NavLink to="/" end className={navLinkClass}>
            {t('nav.settings')}
          </NavLink>
          <NavLink to="/playground" className={navLinkClass}>
            {t('nav.playground')}
          </NavLink>
        </nav>

        <div className={styles.actions}>
          <LanguageSwitch />
          <ThemeToggle />
          <GitHubLink />
        </div>
      </div>
    </header>
  )
}

export default Header
