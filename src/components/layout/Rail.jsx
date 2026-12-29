import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation } from 'react-router'
import GitHubLink from '../GitHubLink.jsx'
import LanguageSwitch from '../LanguageSwitch.jsx'
import ThemeToggle from '../ThemeToggle.jsx'
import {
  ChevronIcon,
  FrameIcon,
  GlossaryIcon,
  GuideIcon,
  PcIcon,
  PlaygroundIcon,
  SearchIcon,
  SettingsIcon,
} from './icons.jsx'
import styles from './Rail.module.css'

const itemClass = (active) => (active ? `${styles.item} ${styles.active}` : styles.item)

function Rail({ onSearch }) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const railRef = useRef(null)
  const { pathname } = useLocation()
  const onSettings = pathname.startsWith('/settings')

  // the open rail covers the page, so any click outside or Escape closes it
  useEffect(() => {
    if (!expanded) return
    const onPointerDown = (event) => {
      if (!railRef.current.contains(event.target)) setExpanded(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setExpanded(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [expanded])

  const close = () => setExpanded(false)
  const tip = (text) => (expanded ? undefined : text)
  const toggleLabel = t(expanded ? 'rail.collapse' : 'rail.expand')

  return (
    <header ref={railRef} className={styles.rail} data-expanded={expanded || undefined}>
      <Link
        to="/"
        className={`${styles.item} ${styles.logo}`}
        title={tip(t('mainMenu.name'))}
        onClick={close}
      >
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="22" height="22" />
        <span className={styles.label}>Settings Lab</span>
      </Link>

      <button
        type="button"
        className={`${styles.item} ${styles.toggle}`}
        onClick={() => setExpanded((current) => !current)}
        aria-expanded={expanded}
        title={toggleLabel}
      >
        <ChevronIcon />
        <span className={styles.label}>{toggleLabel}</span>
      </button>

      <button
        type="button"
        className={styles.item}
        title={tip(`${t('search.title')} ( / )`)}
        aria-keyshortcuts="/ Control+K"
        onClick={() => {
          close()
          onSearch()
        }}
      >
        <SearchIcon />
        <span className={styles.label}>{t('search.title')}</span>
      </button>

      <nav className={styles.group} aria-label={t('nav.main')}>
        <Link
          to="/settings"
          className={itemClass(onSettings)}
          title={tip(t('nav.settings'))}
          onClick={close}
        >
          <SettingsIcon />
          <span className={styles.label}>{t('nav.settings')}</span>
        </Link>
        <NavLink
          to="/guide"
          className={({ isActive }) => itemClass(isActive)}
          title={tip(t('nav.guide'))}
          onClick={close}
        >
          <GuideIcon />
          <span className={styles.label}>{t('nav.guide')}</span>
        </NavLink>
        <NavLink
          to="/my-pc"
          className={({ isActive }) => itemClass(isActive)}
          title={tip(t('nav.myPc'))}
          onClick={close}
        >
          <PcIcon />
          <span className={styles.label}>{t('nav.myPc')}</span>
        </NavLink>
        <NavLink
          to="/frame"
          className={({ isActive }) => itemClass(isActive)}
          title={tip(t('nav.frame'))}
          onClick={close}
        >
          <FrameIcon />
          <span className={styles.label}>{t('nav.frame')}</span>
        </NavLink>
        <NavLink
          to="/glossary"
          className={({ isActive }) => itemClass(isActive)}
          title={tip(t('nav.glossary'))}
          onClick={close}
        >
          <GlossaryIcon />
          <span className={styles.label}>{t('nav.glossary')}</span>
        </NavLink>
        <NavLink
          to="/playground"
          className={({ isActive }) => itemClass(isActive)}
          title={tip(t('nav.playground'))}
          onClick={close}
        >
          <PlaygroundIcon />
          <span className={styles.label}>{t('nav.playground')}</span>
        </NavLink>
      </nav>

      <div className={`${styles.group} ${styles.bottom}`}>
        <LanguageSwitch className={styles.lang} />
        <ThemeToggle className={styles.item} labelClassName={styles.label} showTitle={!expanded} />
        <GitHubLink className={styles.item} labelClassName={styles.label} showTitle={!expanded} />
      </div>
    </header>
  )
}

export default Rail
