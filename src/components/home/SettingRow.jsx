import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import styles from './OptionsMenu.module.css'

function focusSibling(row, step) {
  const rows = [...row.parentElement.children]
  const next = rows[rows.indexOf(row) + step]
  next?.querySelector('a')?.focus()
}

function SettingRow({ setting, labels, level, active, onActivate, onLevel }) {
  const { t } = useTranslation()
  const name = t(`settings.${setting.id}.name`)

  function onKeyDown(event) {
    const row = event.currentTarget
    const actions = {
      ArrowLeft: () => onLevel(-1),
      ArrowRight: () => onLevel(1),
      ArrowUp: () => focusSibling(row, -1),
      ArrowDown: () => focusSibling(row, 1),
    }
    if (!actions[event.key]) return
    event.preventDefault()
    actions[event.key]()
  }

  return (
    <li
      className={`${styles.row} ${active ? styles.active : ''}`}
      onPointerEnter={onActivate}
      onFocus={onActivate}
      onKeyDown={onKeyDown}
    >
      <Link to={`/settings/${setting.id}`} className={styles.rowLink}>
        <span className={styles.badge}>{setting.badge}</span>
        <span className={styles.rowName}>{name}</span>
        {setting.status === 'planned' && (
          <span className={styles.planned}>{t('home.menu.planned')}</span>
        )}
      </Link>

      {/* arrow buttons are for the mouse, the keyboard uses ← → on the row */}
      <div className={styles.picker}>
        <button
          type="button"
          className={styles.arrow}
          tabIndex={-1}
          aria-label={t('home.menu.prev', { name })}
          onClick={() => onLevel(-1)}
        >
          ‹
        </button>
        <div className={styles.value}>
          <span>{labels[level]}</span>
          <span className={styles.pips} aria-hidden="true">
            {labels.map((label, index) => (
              <span key={label} className={index <= level ? styles.pipOn : styles.pip} />
            ))}
          </span>
        </div>
        <button
          type="button"
          className={styles.arrow}
          tabIndex={-1}
          aria-label={t('home.menu.next', { name })}
          onClick={() => onLevel(1)}
        >
          ›
        </button>
      </div>
    </li>
  )
}

export default SettingRow
