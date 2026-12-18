import styles from './AudioStart.module.css'

// browsers only allow sound to start from a click, so audio demos show this over the scene first
function AudioStart({ label, note, onStart }) {
  return (
    <button type="button" className={styles.start} onClick={onStart}>
      <strong>{label}</strong>
      <span>{note}</span>
    </button>
  )
}

export default AudioStart
