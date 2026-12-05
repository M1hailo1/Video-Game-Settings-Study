import styles from './Footer.module.css'

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <span>Settings Lab: learn video game settings by trying them.</span>
        <a
          href="https://github.com/M1hailo1/Video-Game-Settings-Study"
          target="_blank"
          rel="noreferrer"
        >
          Source on GitHub
        </a>
      </div>
    </footer>
  )
}

export default Footer
