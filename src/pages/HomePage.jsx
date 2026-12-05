import SettingCard from '../components/SettingCard.jsx'
import { settings } from '../settings/registry.js'
import styles from './HomePage.module.css'

function HomePage() {
  const graphicsSettings = settings.filter((setting) => setting.category === 'graphics')

  return (
    <div className="container">
      <section className={styles.hero}>
        <p className={styles.eyebrow}>Interactive guide</p>
        <h1 className={styles.title}>
          What does that setting <span className={styles.highlight}>actually</span> do?
        </h1>
        <p className={styles.lead}>
          Anti-aliasing, anisotropic filtering, bloom… Every game&apos;s options menu is full of
          them. Pick a setting, change it in a live 3D scene, see the difference, and learn how it
          works.
        </p>
      </section>

      <section aria-labelledby="graphics-heading">
        <div className={styles.sectionHeader}>
          <h2 id="graphics-heading">Graphics settings</h2>
          <span className={styles.count}>{graphicsSettings.length} settings</span>
        </div>
        <div className={styles.grid}>
          {graphicsSettings.map((setting) => (
            <SettingCard key={setting.id} setting={setting} />
          ))}
        </div>
      </section>
    </div>
  )
}

export default HomePage
