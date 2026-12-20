import { useTranslation } from 'react-i18next'
import { LOUPE_BOX, LOUPE_GAP, LOUPE_MARGIN } from './loupe.js'
import styles from './LoupeFrame.module.css'

function LoupeFrame() {
  const { t } = useTranslation()
  return (
    <div
      className={styles.frame}
      style={{ left: LOUPE_MARGIN, bottom: LOUPE_MARGIN, gap: LOUPE_GAP }}
    >
      {['without', 'with'].map((side) => (
        <div key={side} className={styles.box} style={{ width: LOUPE_BOX, height: LOUPE_BOX }}>
          <span>{t(`demos.loupe.${side}`)}</span>
        </div>
      ))}
    </div>
  )
}

export default LoupeFrame
