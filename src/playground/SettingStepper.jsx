import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import styles from './Playground.module.css'

// one line of the options menu: the name leads to the page of the setting, the arrows change it
function SettingStepper({ id, labels, value, onChange, disabled }) {
  const { t } = useTranslation()
  const name = t(`settings.${id}.name`)

  return (
    <div className={styles.setting} role="group" aria-label={name}>
      <Link to={`/settings/${id}`} className={styles.name} title={t(`settings.${id}.summary`)}>
        {name}
      </Link>
      <div className={styles.stepper}>
        <button
          type="button"
          onClick={() => onChange(value - 1)}
          disabled={disabled || value === 0}
          aria-label={t('playground.lower')}
        >
          ‹
        </button>
        <span className={styles.value} aria-live="polite">
          {labels[value]}
          <span className={styles.dots} aria-hidden="true">
            {labels.map((label, i) => (
              <i key={label} data-on={i <= value || undefined} />
            ))}
          </span>
        </span>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          disabled={disabled || value === labels.length - 1}
          aria-label={t('playground.higher')}
        >
          ›
        </button>
      </div>
    </div>
  )
}

export default SettingStepper
