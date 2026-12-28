import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { categories, settings } from '../../settings/registry.js'
import BackLink from '../BackLink.jsx'
import PreviewPane from './PreviewPane.jsx'
import SettingRow from './SettingRow.jsx'
import styles from './OptionsMenu.module.css'

function wrap(index, length) {
  return (index + length) % length
}

function OptionsMenu() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const menuRef = useRef(null)
  const keyHandlerRef = useRef(null)
  const [categoryId, setCategoryId] = useState(categories[0].id)
  const [activeId, setActiveId] = useState(null)
  const [levels, setLevels] = useState({})
  const [auto, setAuto] = useState({ id: null, index: 0 })

  const items = settings.filter((setting) => setting.category === categoryId)
  const active = items.find((setting) => setting.id === activeId) ?? items[0]

  const getLabels = (id) => t(`settings.${id}.levels`, { returnObjects: true })
  const getLevel = (id) => {
    if (id in levels) return levels[id]
    if (id === auto.id) return auto.index
    return getLabels(id).length - 1
  }

  function changeLevel(id, step) {
    const count = getLabels(id).length
    setLevels((current) => ({ ...current, [id]: wrap(getLevel(id) + step, count) }))
  }

  function moveCategory(step) {
    setCategoryId((current) => {
      const index = categories.findIndex((category) => category.id === current)
      return categories[wrap(index + step, categories.length)].id
    })
  }

  // keep the chosen tab in view when the tab row scrolls, without scrolling the page
  useEffect(() => {
    const tab = document.getElementById(`tab-${categoryId}`)
    const row = tab.parentElement
    row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2 })
    if (row.contains(document.activeElement)) tab.focus()
  }, [categoryId])

  // the selected setting shows off its levels by itself until the user picks one
  const autoId = active && !(active.id in levels) ? active.id : null
  const autoCount = autoId ? getLabels(autoId).length : 0
  useEffect(() => {
    if (!autoId || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const step = () =>
      setAuto((current) => ({
        id: autoId,
        index: current.id === autoId ? (current.index + 1) % autoCount : 0,
      }))
    step()
    const timer = setInterval(step, 1400)
    return () => clearInterval(timer)
  }, [autoId, autoCount])

  function moveRow(step) {
    const index = items.findIndex((setting) => setting.id === active.id)
    const next = items[wrap(index + step, items.length)].id
    setActiveId(next)
    // keep keyboard focus on the highlighted row if the user was tabbing through
    if (menuRef.current.contains(document.activeElement)) {
      document.getElementById(`row-${next}`)?.focus()
    }
  }

  function onKeyDown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const target = event.target
    if (target.closest?.('input, textarea, select, [contenteditable]')) return

    const key = event.key.toLowerCase()
    // Q / E switch tabs from anywhere, like the bumper buttons in console game menus
    if (key === 'q' || key === 'e') {
      moveCategory(key === 'e' ? 1 : -1)
      return
    }

    // the rest only when nothing else on the page has focus and the menu is on screen
    const inMenu = menuRef.current.contains(target)
    if (!inMenu && target !== document.body) return
    if (target.closest?.('[role="tablist"]')) return
    const { top, bottom } = menuRef.current.getBoundingClientRect()
    if (bottom < 0 || top > window.innerHeight) return
    if (!active) return

    const actions = {
      arrowup: () => moveRow(-1),
      arrowdown: () => moveRow(1),
      arrowleft: () => changeLevel(active.id, -1),
      arrowright: () => changeLevel(active.id, 1),
      // a focused link or button already reacts to Enter by itself
      enter: () => !target.closest?.('a, button') && navigate(`/settings/${active.id}`),
    }
    if (!actions[key]) return
    if (key !== 'enter') event.preventDefault()
    actions[key]()
  }

  useEffect(() => {
    keyHandlerRef.current = onKeyDown
  })

  useEffect(() => {
    const listener = (event) => keyHandlerRef.current?.(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  return (
    <section ref={menuRef} className={styles.menu} aria-labelledby="menu-title">
      <div className={styles.topBar}>
        <BackLink to="/" label={t('mainMenu.name')} />
        <h1 id="menu-title" className={styles.title}>
          {t('nav.settings')}
        </h1>

        <div className={styles.tabsWrap}>
          <button
            type="button"
            className={styles.bumper}
            onClick={() => moveCategory(-1)}
            tabIndex={-1}
            aria-hidden="true"
          >
            Q
          </button>
          <div
            className={styles.tabs}
            role="tablist"
            aria-label={t('home.menu.tabs')}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') moveCategory(1)
              if (event.key === 'ArrowLeft') moveCategory(-1)
            }}
          >
            {categories.map((category) => {
              const count = settings.filter((setting) => setting.category === category.id).length
              const selected = category.id === categoryId
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  id={`tab-${category.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${category.id}`}
                  tabIndex={selected ? 0 : -1}
                  className={styles.tab}
                  onClick={() => setCategoryId(category.id)}
                >
                  {t(`categories.${category.id}`)}
                  {count === 0 ? (
                    <span className={styles.soon}>{t('home.menu.soon')}</span>
                  ) : (
                    <span className={styles.tabCount}>{count}</span>
                  )}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            className={styles.bumper}
            onClick={() => moveCategory(1)}
            tabIndex={-1}
            aria-hidden="true"
          >
            E
          </button>
        </div>
      </div>

      {/* every panel sits in the same grid cell, so the menu keeps the height of the tallest one */}
      <div className={styles.panels}>
        {categories.map((category) => {
          const categoryItems = settings.filter((setting) => setting.category === category.id)
          const selected = category.id === categoryId
          const categoryName = t(`categories.${category.id}`)
          const shown = categoryItems.find((setting) => setting.id === activeId) ?? categoryItems[0]
          return (
            <div
              key={category.id}
              id={`panel-${category.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${category.id}`}
              className={`${styles.body} ${selected ? '' : styles.hiddenPanel}`}
              inert={!selected}
            >
              {categoryItems.length > 0 ? (
                <>
                  <div className={styles.listWrap}>
                    <ul className={styles.list}>
                      {categoryItems.map((setting) => (
                        <SettingRow
                          key={setting.id}
                          setting={setting}
                          labels={getLabels(setting.id)}
                          level={getLevel(setting.id)}
                          active={setting.id === shown.id}
                          onActivate={() => setActiveId(setting.id)}
                          onLevel={(step) => changeLevel(setting.id, step)}
                        />
                      ))}
                    </ul>
                  </div>
                  <PreviewPane
                    setting={shown}
                    labels={getLabels(shown.id)}
                    level={getLevel(shown.id)}
                  />
                </>
              ) : (
                <div className={styles.empty}>
                  <p>{t('home.menu.empty', { category: categoryName })}</p>
                  <button
                    type="button"
                    className={styles.emptyButton}
                    onClick={() => setCategoryId(categories[0].id)}
                  >
                    {t('home.menu.emptyAction')}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className={styles.bottomBar}>
        <p className={styles.lead}>{t('home.lead')}</p>
        <div className={styles.keys} aria-hidden="true">
          <span>
            <kbd>Q</kbd>
            <kbd>E</kbd> {t('home.menu.keyTabs')}
          </span>
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> {t('home.menu.keySelect')}
          </span>
          <span>
            <kbd>←</kbd>
            <kbd>→</kbd> {t('home.menu.keyChange')}
          </span>
          <span>
            <kbd>Enter</kbd> {t('home.menu.keyOpen')}
          </span>
          <span>
            <kbd>/</kbd> {t('home.menu.keySearch')}
          </span>
        </div>
      </div>
    </section>
  )
}

export default OptionsMenu
