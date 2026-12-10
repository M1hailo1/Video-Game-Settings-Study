import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { categories, settings } from '../../settings/registry.js'
import PreviewPane from './PreviewPane.jsx'
import SettingRow from './SettingRow.jsx'
import styles from './OptionsMenu.module.css'

function wrap(index, length) {
  return (index + length) % length
}

function OptionsMenu() {
  const { t } = useTranslation()
  const [categoryId, setCategoryId] = useState(categories[0].id)
  const [activeId, setActiveId] = useState(null)
  const [levels, setLevels] = useState({})
  const [auto, setAuto] = useState({ id: null, index: 0 })

  const items = settings.filter((setting) => setting.category === categoryId)
  const active = items.find((setting) => setting.id === activeId) ?? items[0]
  const categoryIndex = categories.findIndex((category) => category.id === categoryId)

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

  function moveCategory(step, focus = false) {
    const next = categories[wrap(categoryIndex + step, categories.length)].id
    setCategoryId(next)
    if (focus) document.getElementById(`tab-${next}`)?.focus()
  }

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

  // Q / E switch tabs, like the bumper buttons in console game menus
  useEffect(() => {
    function onKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.target.closest?.('input, textarea, select, [contenteditable]')) return
      const key = event.key.toLowerCase()
      if (key !== 'q' && key !== 'e') return
      setCategoryId((current) => {
        const index = categories.findIndex((category) => category.id === current)
        return categories[wrap(index + (key === 'e' ? 1 : -1), categories.length)].id
      })
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const categoryName = t(`categories.${categoryId}`)

  return (
    <section className={styles.menu} aria-labelledby="menu-title">
      <div className={styles.topBar}>
        <h2 id="menu-title" className={styles.title}>
          {t('home.menu.title')}
        </h2>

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
              if (event.key === 'ArrowRight') moveCategory(1, true)
              if (event.key === 'ArrowLeft') moveCategory(-1, true)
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
                  aria-controls="menu-panel"
                  tabIndex={selected ? 0 : -1}
                  className={styles.tab}
                  onClick={() => setCategoryId(category.id)}
                >
                  {t(`categories.${category.id}`)}
                  {count === 0 && <span className={styles.soon}>{t('home.menu.soon')}</span>}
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

      <div
        id="menu-panel"
        role="tabpanel"
        aria-labelledby={`tab-${categoryId}`}
        className={styles.body}
      >
        {items.length > 0 ? (
          <>
            <div className={styles.listWrap}>
              <p className={styles.count}>
                {categoryName} · {t('home.count', { count: items.length })}
              </p>
              <ul className={styles.list}>
                {items.map((setting) => (
                  <SettingRow
                    key={setting.id}
                    setting={setting}
                    labels={getLabels(setting.id)}
                    level={getLevel(setting.id)}
                    active={setting.id === active.id}
                    onActivate={() => setActiveId(setting.id)}
                    onLevel={(step) => changeLevel(setting.id, step)}
                  />
                ))}
              </ul>
            </div>
            <PreviewPane
              setting={active}
              labels={getLabels(active.id)}
              level={getLevel(active.id)}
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
      </div>
    </section>
  )
}

export default OptionsMenu
