import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import {
  COMPARE_FOV,
  edgeStretch,
  EYE,
  MAX_FOV,
  MIN_FOV,
  sizeAhead,
  verticalFov,
  WEAPON_FOV,
} from './fov.js'
import styles from './FieldOfViewDemo.module.css'
import FieldOfViewScene from './FieldOfViewScene.jsx'
import { drawMinimap } from './minimap.js'

const PRESETS = [70, 90, 110]
const CAMERA = { position: [0, EYE, 0], fov: verticalFov(90, 16 / 9), near: 0.05, far: 100 }

function rangeOf(fov) {
  if (fov < 80) return 'narrow'
  return fov <= 100 ? 'medium' : 'wide'
}

function FieldOfViewDemo() {
  const { t, i18n } = useTranslation()
  const [fov, setFov] = useState(90)
  const [weapon, setWeapon] = useState('fixed')
  // the constant rush can make people sick, so respect the system setting
  const [running, setRunning] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const motionRef = useRef({ distance: 0, yaw: 0, pitch: 0, comparing: false })
  const mapRef = useRef(null)
  const verticalRef = useRef(null)
  const visibleRef = useRef(null)
  const weaponFov = weapon === 'fixed' ? WEAPON_FOV : undefined

  // called every frame from inside the canvas, so it writes to the page directly
  const update = useCallback((frame) => {
    if (mapRef.current) drawMinimap(mapRef.current, frame)
    if (verticalRef.current) verticalRef.current.textContent = `${Math.round(frame.verticalFov)}°`
    if (visibleRef.current) {
      const visible = frame.targets.filter((target) => target.visible).length
      visibleRef.current.textContent = `${visible} / ${frame.targets.length}`
    }
  }, [])

  const panel = (
    <>
      <OptionGroup
        label={t('demos.fieldOfView.preset')}
        options={PRESETS.map((value) => ({ value, label: `${value}°` }))}
        value={fov}
        onChange={setFov}
      />
      <label className={styles.slider}>
        <span className={styles.name}>{t('demos.fieldOfView.horizontal')}</span>
        <span className={styles.value}>{fov}°</span>
        <input
          type="range"
          min={MIN_FOV}
          max={MAX_FOV}
          value={fov}
          onChange={(event) => setFov(Number(event.target.value))}
        />
        <span className={styles.note}>{t(`demos.fieldOfView.rangeHints.${rangeOf(fov)}`)}</span>
      </label>

      <OptionGroup
        label={t('demos.fieldOfView.weapon')}
        options={[
          { value: 'fixed', label: t('demos.fieldOfView.weaponFixed', { fov: WEAPON_FOV }) },
          { value: 'camera', label: t('demos.fieldOfView.weaponCamera') },
        ]}
        value={weapon}
        onChange={setWeapon}
        hint={t(`demos.fieldOfView.weaponHints.${weapon}`)}
      />
      <OptionGroup
        label={t('demos.fieldOfView.movement')}
        options={[
          { value: true, label: t('demos.fieldOfView.run') },
          { value: false, label: t('demos.fieldOfView.stand') },
        ]}
        value={running}
        onChange={setRunning}
        hint={t(`demos.fieldOfView.movementHints.${running ? 'run' : 'stand'}`)}
      />

      <dl className={styles.stats}>
        <dt>{t('demos.fieldOfView.vertical')}</dt>
        <dd ref={verticalRef}>–</dd>
        <dt>{t('demos.fieldOfView.visible')}</dt>
        <dd ref={visibleRef}>–</dd>
        <dt>{t('demos.fieldOfView.size')}</dt>
        <dd>{Math.round(sizeAhead(fov) * 100)}%</dd>
        <dt>{t('demos.fieldOfView.stretch')}</dt>
        <dd>
          {edgeStretch(fov).toLocaleString(i18n.language, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
          ×
        </dd>
      </dl>
      <p className={styles.note}>{t('demos.fieldOfView.statsHint')}</p>
    </>
  )

  const compare = {
    scene: (
      <FieldOfViewScene fov={COMPARE_FOV} weaponFov={weaponFov} motionRef={motionRef} follower />
    ),
    labels: [`${COMPARE_FOV}°`, `${fov}°`],
  }

  const map = (
    <figure className={styles.map}>
      <canvas ref={mapRef} aria-hidden="true" />
      <figcaption>{t('demos.fieldOfView.map')}</figcaption>
    </figure>
  )

  return (
    <DemoViewer camera={CAMERA} panel={panel} compare={compare} controls={false} overlay={map}>
      <FieldOfViewScene
        fov={fov}
        weaponFov={weaponFov}
        running={running}
        motionRef={motionRef}
        onFrame={update}
      />
    </DemoViewer>
  )
}

export default FieldOfViewDemo
