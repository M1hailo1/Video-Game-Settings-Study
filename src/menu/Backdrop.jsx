import { lazy, Suspense, useState } from 'react'
import ViewerGuard from '../viewer/ViewerGuard.jsx'
import styles from './Backdrop.module.css'
import night from './night.webp'
import sunset from './sunset.webp'

const MenuScene = lazy(() => import('./MenuScene.jsx'))
const PICTURES = { night, sunset }

// a picture of the scene is there at once, the real one fades in over it when it's ready.
// if 3D doesn't work, the picture simply stays
function Backdrop({ daytime }) {
  const [ready, setReady] = useState(false)

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <img src={PICTURES[daytime]} alt="" />
      <div className={styles.scene} data-ready={ready || undefined}>
        <ViewerGuard fallback={null}>
          <Suspense fallback={null}>
            <MenuScene daytime={daytime} onReady={() => setReady(true)} />
          </Suspense>
        </ViewerGuard>
      </div>
    </div>
  )
}

export default Backdrop
