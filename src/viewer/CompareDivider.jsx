import { useTranslation } from 'react-i18next'
import styles from './DemoViewer.module.css'

const KEY_STEP = 2

function CompareDivider({ value, onChange }) {
  const { t } = useTranslation()

  function updateFromPointer(event) {
    const rect = event.currentTarget.parentElement.getBoundingClientRect()
    const percent = ((event.clientX - rect.left) / rect.width) * 100
    onChange(Math.min(100, Math.max(0, percent)))
  }

  function handlePointerDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId)
    updateFromPointer(event)
  }

  function handlePointerMove(event) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) updateFromPointer(event)
  }

  function handleKeyDown(event) {
    const next = {
      ArrowLeft: value - KEY_STEP,
      ArrowRight: value + KEY_STEP,
      Home: 0,
      End: 100,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    onChange(Math.min(100, Math.max(0, next)))
  }

  return (
    <div
      className={styles.divider}
      role="slider"
      tabIndex={0}
      aria-label={t('viewer.dividerLabel')}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onKeyDown={handleKeyDown}
    >
      <span className={styles.knob} aria-hidden="true">
        ‹›
      </span>
    </div>
  )
}

export default CompareDivider
