import styles from './SimplePage.module.css'

function PlaygroundPage() {
  return (
    <div className={`container ${styles.page}`}>
      <h1>Playground</h1>
      <p className={styles.text}>
        Soon you&apos;ll be able to combine every setting in a single scene and build your own
        graphics preset. Come back once a few settings are ready!
      </p>
    </div>
  )
}

export default PlaygroundPage
