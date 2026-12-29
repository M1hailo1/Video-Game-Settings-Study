import { useEffect, useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import GitHubLink from '../components/GitHubLink.jsx'
import LanguageSwitch from '../components/LanguageSwitch.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { useTheme } from '../hooks/useTheme.js'
import Backdrop from '../menu/Backdrop.jsx'
import { loadLastSetting } from '../settings/lastSetting.js'
import { settings } from '../settings/registry.js'
import styles from './MainMenuPage.module.css'

// a browser tab can't close itself, so only the desktop app has "Quit"
const IS_DESKTOP = navigator.userAgent.includes('Electron')

function MainMenuPage() {
  const { t } = useTranslation()
  const { theme } = useTheme()
  const [last] = useState(loadLastSetting)
  const listRef = useRef(null)

  const items = [
    last && {
      id: 'continue',
      to: `/settings/${last.id}`,
      label: t('mainMenu.continue'),
      detail: t(`settings.${last.id}.name`),
    },
    { id: 'settings', to: '/settings', label: t('nav.settings') },
    { id: 'playground', to: '/playground', label: t('nav.playground') },
    { id: 'myPc', to: '/my-pc', label: t('nav.myPc') },
    { id: 'frame', to: '/frame', label: t('nav.frame') },
    { id: 'guide', to: '/guide', label: t('nav.guide') },
    { id: 'glossary', to: '/glossary', label: t('nav.glossary') },
    IS_DESKTOP && { id: 'quit', label: t('mainMenu.quit'), run: () => window.close() },
  ].filter(Boolean)
  const [activeId, setActiveId] = useState(items[0].id)

  useEffect(() => {
    function onKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const list = listRef.current
      const inList = list.contains(event.target)
      if (!inList && event.target !== document.body) return
      const rows = [...list.querySelectorAll('a, button')]
      const index = rows.findIndex((row) => 'active' in row.dataset)
      const step = { ArrowUp: -1, ArrowDown: 1 }[event.key]
      if (step) {
        event.preventDefault()
        rows[(index + step + rows.length) % rows.length].focus()
      } else if (event.key === 'Enter' && !inList && !event.repeat) {
        rows[index].click()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    // the picture behind is always dark enough for light text, so both themes use the dark colors here
    <main className={styles.page} data-theme="dark">
      <Backdrop daytime={theme === 'dark' ? 'night' : 'sunset'} />

      <div className={styles.corner}>
        <LanguageSwitch />
        <ThemeToggle className={styles.icon} labelClassName={styles.hidden} showTitle />
        <GitHubLink className={styles.icon} labelClassName={styles.hidden} showTitle />
      </div>

      <div className={styles.menu}>
        <h1 className={styles.logo}>
          Settings <span>Lab</span>
        </h1>
        <p className={styles.tagline}>
          <Trans i18nKey="home.title" components={{ hl: <em /> }} />
        </p>

        <nav aria-label={t('mainMenu.name')}>
          <ul ref={listRef} className={styles.items}>
            {items.map(({ id, to, label, detail, run }, i) => {
              const Item = to ? Link : 'button'
              return (
                <li key={id} style={{ '--order': i }}>
                  <Item
                    {...(to ? { to } : { type: 'button', onClick: run })}
                    className={styles.item}
                    data-active={id === activeId || undefined}
                    onFocus={() => setActiveId(id)}
                    onPointerMove={() => setActiveId(id)}
                  >
                    {label}
                    {detail && <small>{detail}</small>}
                  </Item>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      <footer className={styles.footer}>
        <p>{t(`mainMenu.about.${activeId}`, { total: settings.length })}</p>
        <div className={styles.keys} aria-hidden="true">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> {t('home.menu.keySelect')}
          </span>
          <span>
            <kbd>Enter</kbd> {t('home.menu.keyOpen')}
          </span>
        </div>
      </footer>
    </main>
  )
}

export default MainMenuPage
