import { useTranslation } from 'react-i18next'
import { adjust, withReflection } from './adjust.js'
import styles from './BrightnessDemo.module.css'

// tones of the three logos before the settings are applied
const LOGOS = { hidden: 0.012, barely: 0.075, clear: 0.24 }

function Calibration({ settings, reflection, onDone }) {
  const { t } = useTranslation()
  const color = (tone) => {
    const value = Math.round(withReflection(adjust(tone, settings), reflection) * 255)
    return `rgb(${value}, ${value}, ${value})`
  }

  return (
    <div className={styles.calibration} style={{ background: color(0) }}>
      <p>{t('demos.brightness.calibrationText')}</p>
      <div className={styles.logos}>
        {Object.entries(LOGOS).map(([name, tone]) => (
          <figure key={name}>
            <svg viewBox="0 0 100 100" fill={color(tone)} aria-hidden="true">
              <path d="M50 6 90 26v36L50 94 10 62V26Zm0 18L26 36v20l24 19 24-19V36Z" />
              <circle cx="50" cy="48" r="10" />
            </svg>
            <figcaption>{t(`demos.brightness.logos.${name}`)}</figcaption>
          </figure>
        ))}
      </div>
      <button type="button" className={styles.button} onClick={onDone}>
        {t('demos.brightness.done')}
      </button>
    </div>
  )
}

export default Calibration
