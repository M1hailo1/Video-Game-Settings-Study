import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import PreviewCanvas from './PreviewCanvas.jsx'
import { previews } from './previews/index.js'
import styles from './OptionsMenu.module.css'

function PreviewPane({ setting, labels, level }) {
  const { t } = useTranslation()
  const ready = setting.status === 'ready'
  const draw = previews[setting.id]

  return (
    <aside className={styles.preview} aria-label={t('home.menu.previewLabel')}>
      <div className={styles.visual}>
        {draw ? (
          <PreviewCanvas draw={draw} level={level} className={styles.canvas} />
        ) : (
          <span className={styles.visualBadge}>{setting.badge}</span>
        )}
        <span className={styles.visualLevel}>{labels[level]}</span>
      </div>

      <div className={styles.info}>
        <span className={ready ? styles.statusReady : styles.status}>
          {t(ready ? 'home.menu.ready' : 'home.menu.planned')}
        </span>
        <h3 className={styles.previewName}>{t(`settings.${setting.id}.name`)}</h3>
        <p className={styles.previewSummary}>{t(`settings.${setting.id}.summary`)}</p>

        <ol className={styles.levels} aria-label={t('home.menu.levels')}>
          {labels.map((label, index) => (
            <li key={label} className={index === level ? styles.levelOn : undefined}>
              {label}
            </li>
          ))}
        </ol>

        <Link to={`/settings/${setting.id}`} className={styles.open}>
          {t('home.menu.open')} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </aside>
  )
}

export default PreviewPane
