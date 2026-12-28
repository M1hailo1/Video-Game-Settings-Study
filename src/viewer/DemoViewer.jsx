import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import CameraSync from './CameraSync.jsx'
import CompareDivider from './CompareDivider.jsx'
import ContextWatch from './ContextWatch.jsx'
import FpsMeter from './FpsMeter.jsx'
import styles from './DemoViewer.module.css'

const DEFAULT_CAMERA = { position: [5, 3.5, 6], fov: 45 }
const DEFAULT_TARGET = [0, 0, 0]

// compare = { scene, canvasProps?, labels? } describes the "off" side.
// it's a separate canvas because things like MSAA or pixel ratio can't differ inside one canvas.
// overlay is shown centred over the scene, e.g. a button the demo needs pressed first.
// inset is placed by the demo itself, under the divider, and never catches clicks.
// orbit changes the limits of the camera controls.
// controls={false} leaves the camera to the demo, e.g. a first-person view
function DemoViewer({
  children,
  panel,
  camera = DEFAULT_CAMERA,
  target = DEFAULT_TARGET,
  canvasProps,
  compare,
  overlay,
  inset,
  controls = true,
  orbit,
}) {
  const { t } = useTranslation()
  const controlsRef = useRef(null)
  const fpsRef = useRef(null)
  const surfaceRef = useRef(null)
  const [comparing, setComparing] = useState(false)
  const [split, setSplit] = useState(50)

  // save again once the target prop is applied, otherwise "Reset view" aims at 0,0,0
  const attachControls = useCallback((controls) => {
    controlsRef.current = controls
    controls?.saveState()
  }, [])

  const showCompare = Boolean(compare) && comparing
  const [offLabel, onLabel] = compare?.labels ?? [t('viewer.off'), t('viewer.on')]

  return (
    <div className={styles.viewer} data-viewer>
      <div className={styles.stage} style={{ '--split': `${split}%` }}>
        <div ref={surfaceRef} className={styles.surface}>
          {showCompare && (
            <div className={styles.layer}>
              <Canvas camera={camera} {...canvasProps} {...compare.canvasProps}>
                {compare.scene}
                <CameraSync controlsRef={controlsRef} />
                <ContextWatch />
              </Canvas>
            </div>
          )}
          <div className={`${styles.layer} ${showCompare ? styles.clipped : ''}`}>
            <Canvas camera={camera} eventSource={surfaceRef} {...canvasProps}>
              {children}
              {controls && (
                <OrbitControls
                  ref={attachControls}
                  makeDefault
                  target={target}
                  enableDamping
                  minDistance={2}
                  maxDistance={20}
                  maxPolarAngle={Math.PI / 2 - 0.05}
                  {...orbit}
                />
              )}
              <FpsMeter outputRef={fpsRef} />
              <ContextWatch />
            </Canvas>
          </div>
        </div>

        {showCompare ? (
          <span className={`${styles.fps} ${styles.fpsNote}`} title={t('viewer.fpsHiddenTitle')}>
            {t('viewer.fpsHidden')}
          </span>
        ) : (
          <output ref={fpsRef} className={styles.fps} title={t('viewer.fpsTitle')}>
            -- FPS
          </output>
        )}

        <div className={styles.actions}>
          {compare && (
            <button
              type="button"
              className={styles.button}
              aria-pressed={comparing}
              onClick={() => setComparing((value) => !value)}
            >
              {t('viewer.compare')}
            </button>
          )}
          {controls && (
            <button
              type="button"
              className={styles.button}
              onClick={() => controlsRef.current?.reset()}
            >
              {t('viewer.resetView')}
            </button>
          )}
        </div>

        {inset}
        {overlay && <div className={styles.overlay}>{overlay}</div>}

        {showCompare && (
          <>
            <CompareDivider value={split} onChange={setSplit} />
            <span className={`${styles.sideLabel} ${styles.sideOff}`}>{offLabel}</span>
            <span className={`${styles.sideLabel} ${styles.sideOn}`}>{onLabel}</span>
          </>
        )}
      </div>

      <aside className={styles.panel} aria-label={t('viewer.optionsLabel')}>
        <h2 className={styles.panelTitle}>{t('viewer.options')}</h2>
        {panel ?? <p className={styles.muted}>{t('viewer.noOptions')}</p>}
      </aside>
    </div>
  )
}

export default DemoViewer
