import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DemoViewer from '../../viewer/DemoViewer.jsx'
import OptionGroup from '../../viewer/OptionGroup.jsx'
import styles from './DisplayModeDemo.module.css'
import DisplayModeScene from './DisplayModeScene.jsx'
import { layout, MODES, RESOLUTIONS, SWITCH_MS } from './modes.js'

const CAMERA = { position: [1.5, 0.2, 8.3], fov: 42 }
const TARGET = [1.5, -0.3, 0]
const NOTICE_MS = 6000

function RealFullscreen({ label, exitLabel }) {
  const [active, setActive] = useState(() => Boolean(document.fullscreenElement))

  useEffect(() => {
    const update = () => setActive(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  const toggle = (event) => {
    if (active) document.exitFullscreen()
    else event.currentTarget.closest('[data-viewer]').requestFullscreen()
  }

  return (
    <button type="button" className={styles.button} onClick={toggle}>
      {active ? exitLabel : label}
    </button>
  )
}

function DisplayModeDemo() {
  const { t } = useTranslation()
  const [mode, setMode] = useState('borderless')
  const [size, setSize] = useState(2)
  const [front, setFront] = useState('game')
  const [black, setBlack] = useState(false)
  const [notice, setNotice] = useState(false)

  const text = (key, values) => t(`demos.displayMode.${key}`, values)
  const levels = t('settings.display-mode.levels', { returnObjects: true })
  const { area, resolution } = layout(mode, RESOLUTIONS[size])
  const exclusive = mode === 'fullscreen'
  const onDesktop = front === 'browser'
  const noticeShown = notice && !black && (!exclusive || onDesktop)
  const texts = useMemo(() => t('demos.displayMode.screen', { returnObjects: true }), [t])

  useEffect(() => {
    if (!black) return undefined
    const timer = setTimeout(() => setBlack(false), SWITCH_MS)
    return () => clearTimeout(timer)
  }, [black, mode, size, front])

  // a message held back by exclusive fullscreen waits until it can be seen
  useEffect(() => {
    if (!noticeShown) return undefined
    const timer = setTimeout(() => setNotice(false), NOTICE_MS)
    return () => clearTimeout(timer)
  }, [noticeShown])

  const chooseMode = (next) => {
    // taking over the monitor or giving it back makes it go black for a moment
    if (next === 'fullscreen' || exclusive) setBlack(true)
    setMode(next)
    setFront('game')
  }
  const chooseSize = (next) => {
    if (exclusive && !onDesktop) setBlack(true)
    setSize(next)
  }
  const altTab = () => {
    if (exclusive) setBlack(true)
    setFront(onDesktop ? 'game' : 'browser')
  }

  let status = `${mode}.${onDesktop ? 'desktop' : 'game'}`
  if (black) status = 'switching'
  else if (notice && !noticeShown) status = 'held'
  else if (noticeShown) status = 'noticed'

  const panel = (
    <>
      <OptionGroup
        label={text('mode')}
        options={MODES.map((value, index) => ({ value, label: levels[index] }))}
        value={mode}
        onChange={chooseMode}
        hint={text(`modeHints.${mode}`)}
      />
      <OptionGroup
        label={text('resolution')}
        options={RESOLUTIONS.map(([width, height], value) => ({
          value,
          label: `${width}×${height}`,
        }))}
        value={size}
        onChange={chooseSize}
        hint={text(`resolutionHints.${mode}`)}
      />

      <div className={styles.try}>
        <h3 className={styles.title}>{text('try')}</h3>
        <div className={styles.buttons}>
          <button type="button" className={styles.button} onClick={altTab} disabled={black}>
            Alt + Tab
          </button>
          <button
            type="button"
            className={styles.button}
            onClick={() => setNotice(true)}
            disabled={notice}
          >
            {text('send')}
          </button>
        </div>
        <p className={styles.status} aria-live="polite">
          {text(`status.${status}`)}
        </p>
      </div>

      <dl className={styles.stats}>
        <dt>{text('drawnAt')}</dt>
        <dd>{resolution.join(' × ')}</dd>
        <dt>{text('owner')}</dt>
        <dd>{text(`owners.${mode}`)}</dd>
        <dt>{text('delay')}</dt>
        <dd>{text(`delays.${mode}`)}</dd>
        <dt>Alt + Tab</dt>
        <dd>{text(exclusive ? 'slow' : 'instant')}</dd>
      </dl>

      <div className={styles.real}>
        <RealFullscreen label={text('real')} exitLabel={text('realExit')} />
        <p className={styles.status}>{text('realHint')}</p>
      </div>
    </>
  )

  return (
    <DemoViewer camera={CAMERA} target={TARGET} panel={panel}>
      <DisplayModeScene
        mode={mode}
        area={area}
        resolution={resolution}
        front={front}
        black={black}
        minimized={exclusive && onDesktop}
        notice={noticeShown}
        texts={texts}
      />
    </DemoViewer>
  )
}

export default DisplayModeDemo
