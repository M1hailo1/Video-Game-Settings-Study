import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import styles from './OptionsMenu.module.css'

function SettingRow({ setting, labels, level, active, onActivate, onLevel }) {
  const { t } = useTranslation()
  const name = t(`settings.${setting.id}.name`)

  return (
    <li
      className={`${styles.row} ${active ? styles.active : ''} ${setting.status === 'ready' ? '' : styles.planned}`}
      onPointerEnter={onActivate}
      onFocus={onActivate}
    >
      <Link
        to={`/settings/${setting.id}`}
        id={`row-${setting.id}`}
        className={styles.rowLink}
        aria-describedby={setting.heavy ? `heavy-${setting.id}` : undefined}
      >
        <span className={styles.badge}>{setting.badge}</span>
        <span className={styles.rowName}>{name}</span>
        {setting.heavy && (
          <span className={styles.heavy}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path d="M9.5 1 3 9.2h4.2L6.5 15 13 6.8H8.8z" fill="currentColor" />
            </svg>
          </span>
        )}
      </Link>

      {/* outside the link so it lines up with the name and isn't cut off by long names */}
      {setting.heavy && (
        <span id={`heavy-${setting.id}`} role="tooltip" className={styles.tip}>
          {t('home.menu.heavy')}
        </span>
      )}

      {/* arrow buttons are for the mouse, the keyboard uses ← → */}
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
