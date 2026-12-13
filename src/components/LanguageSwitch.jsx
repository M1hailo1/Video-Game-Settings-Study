import { useTranslation } from 'react-i18next'
import { languages } from '../i18n/index.js'
import styles from './LanguageSwitch.module.css'

function LanguageSwitch({ className }) {
  const { t, i18n } = useTranslation()

  return (
    <div
      className={`${styles.switch} ${className ?? ''}`}
      role="group"
      aria-label={t('language.label')}
    >
      {languages.map((lang) => {
        const isActive = i18n.resolvedLanguage === lang.code
        return (
          <button
            key={lang.code}
            type="button"
            lang={lang.code}
            title={lang.disabled ? `${lang.name} (${t('language.soon')})` : lang.name}
            aria-pressed={isActive}
            disabled={lang.disabled}
            className={isActive ? `${styles.option} ${styles.active}` : styles.option}
            onClick={() => i18n.changeLanguage(lang.code)}
          >
            {lang.label}
          </button>
        )
      })}
    </div>
  )
}

export default LanguageSwitch
