import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import FpsMeter from './FpsMeter.jsx'
import styles from './DemoViewer.module.css'

const DEFAULT_CAMERA = { position: [5, 3.5, 6], fov: 45 }

function DemoViewer({ children, panel, camera = DEFAULT_CAMERA, canvasProps }) {
  const { t } = useTranslation()
  const controlsRef = useRef(null)
  const fpsRef = useRef(null)

  return (
    <div className={styles.viewer}>
      <div className={styles.stage}>
        <Canvas camera={camera} {...canvasProps}>
          {children}
          <OrbitControls
            ref={controlsRef}
            makeDefault
            enableDamping
            minDistance={2}
            maxDistance={20}
            maxPolarAngle={Math.PI / 2 - 0.05}
          />
          <FpsMeter outputRef={fpsRef} />
        </Canvas>

        <output ref={fpsRef} className={styles.fps} title={t('viewer.fpsTitle')}>
          -- FPS
        </output>
        <button type="button" className={styles.reset} onClick={() => controlsRef.current?.reset()}>
          {t('viewer.resetView')}
        </button>
        <p className={styles.hint}>{t('viewer.hint')}</p>
      </div>

      <aside className={styles.panel} aria-label={t('viewer.optionsLabel')}>
        <h2 className={styles.panelTitle}>{t('viewer.options')}</h2>
        {panel ?? <p className={styles.muted}>{t('viewer.noOptions')}</p>}
      </aside>
    </div>
  )
}

export default DemoViewer
