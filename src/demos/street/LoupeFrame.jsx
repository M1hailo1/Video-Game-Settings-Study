import { useTranslation } from 'react-i18next'
import { LOUPE_BOX, LOUPE_GAP, LOUPE_MARGIN } from './loupe.js'
import styles from './LoupeFrame.module.css'

// labels = [left, right], "without" and "with" the effect by default.
// right puts the squares in the right corner instead of the left
function LoupeFrame({ labels, right = false }) {
  const { t } = useTranslation()
  return (
    <div
      className={styles.frame}
      style={{ [right ? 'right' : 'left']: LOUPE_MARGIN, bottom: LOUPE_MARGIN, gap: LOUPE_GAP }}
    >
      {['without', 'with'].map((side, i) => (
        <div key={side} className={styles.box} style={{ width: LOUPE_BOX, height: LOUPE_BOX }}>
          <span>{labels?.[i] ?? t(`demos.loupe.${side}`)}</span>
        </div>
      ))}
    </div>
  )
}

export default LoupeFrame
