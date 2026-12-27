import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { SearchIcon } from '../layout/icons.jsx'
import { buildIndex, search } from './search.js'
import styles from './SearchDialog.module.css'

function SearchDialog({ onClose }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const dialogRef = useRef(null)
  const listRef = useRef(null)
  const leavingRef = useRef(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const index = useMemo(() => buildIndex(t, i18n.getFixedT('en')), [t, i18n])
  const results = useMemo(() => search(index, query), [index, query])

  // closing it before it leaves the page gives the focus back to where it was,
  // but on a newly opened page the space bar must not press the old button again
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => {
      dialog.close()
      if (leavingRef.current) document.activeElement?.blur()
    }
  }, [])

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [active, results])

  function open(id) {
    leavingRef.current = true
    onClose()
    navigate(`/settings/${id}`)
  }

  function onKeyDown(event) {
    // the menu and the demos behind listen for keys too
    event.stopPropagation()
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      onClose()
      return
    }
    if (results.length === 0) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((active + step + results.length) % results.length)
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      open(results[active].setting.id)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label={t('search.title')}
      onCancel={onClose}
      onKeyDown={onKeyDown}
      onClick={(event) => event.target === dialogRef.current && onClose()}
    >
      <div className={styles.box}>
        <label className={styles.field}>
          <SearchIcon />
          <input
            className={styles.input}
            type="text"
            role="combobox"
            aria-label={t('search.title')}
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-activedescendant={
              results.length > 0 ? `result-${results[active].setting.id}` : undefined
            }
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            autoFocus
            placeholder={t('search.placeholder')}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
          />
        </label>

        {/* pressing the mouse here must not take the focus from the text field */}
        <ul
          ref={listRef}
          id="search-results"
          role="listbox"
          aria-label={t('nav.settings')}
          className={styles.list}
          onMouseDown={(event) => event.preventDefault()}
        >
          {results.map(({ setting, alias }, i) => (
            <li
              key={setting.id}
              id={`result-${setting.id}`}
              role="option"
              aria-selected={i === active}
              className={styles.result}
              onPointerMove={() => setActive(i)}
              onClick={() => open(setting.id)}
            >
              <span className={styles.badge}>{setting.badge}</span>
              <span className={styles.text}>
                <span className={styles.name}>{t(`settings.${setting.id}.name`)}</span>
                <span className={styles.detail}>
                  {alias ? t('search.alias', { alias }) : t(`settings.${setting.id}.summary`)}
                </span>
              </span>
              <span className={styles.category}>{t(`categories.${setting.category}`)}</span>
            </li>
          ))}
        </ul>
        {results.length === 0 && <p className={styles.empty}>{t('search.empty')}</p>}

        <div className={styles.footer} onMouseDown={(event) => event.preventDefault()}>
          <span role="status">{t('search.count', { count: results.length })}</span>
          <span className={styles.keys} aria-hidden="true">
            <kbd>↑</kbd>
            <kbd>↓</kbd> {t('home.menu.keySelect')}
            <kbd>Enter</kbd> {t('home.menu.keyOpen')}
            <kbd>Esc</kbd> {t('search.close')}
          </span>
        </div>
      </div>
    </dialog>
  )
}

export default SearchDialog
