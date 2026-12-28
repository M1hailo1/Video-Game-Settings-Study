import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import styles from './GlossaryTerm.module.css'

const GAP = 6
const EDGE = 12
const LEAVE_DELAY = 150 // ms, enough to move the mouse from the word to the box

// a word in the theory with a dotted line under it; hovering, focusing or clicking it explains it
function GlossaryTerm({ children, 'data-term': id }) {
  const { t } = useTranslation()
  const boxId = useId()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const wordRef = useRef(null)
  const boxRef = useRef(null)
  const timerRef = useRef(null)

  const show = () => {
    clearTimeout(timerRef.current)
    setOpen(true)
  }
  const hideSoon = () => {
    timerRef.current = setTimeout(() => setOpen(false), LEAVE_DELAY)
  }
  useEffect(() => () => clearTimeout(timerRef.current), [])

  // under the word, or above it when there is no room, and never over the edge of the page
  useLayoutEffect(() => {
    if (!open) return
    const box = boxRef.current
    // a word broken into two lines has two rectangles
    const word = wordRef.current.getClientRects()[0]
    const { width, height } = box.getBoundingClientRect()
    const right = document.documentElement.clientWidth - width - EDGE
    const below = word.bottom + GAP
    const fits = below + height < window.innerHeight - EDGE
    box.style.left = `${Math.max(EDGE, Math.min(word.left, right))}px`
    box.style.top = `${fits ? below : word.top - GAP - height}px`
  }, [open])

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const onKeyDown = (event) => event.key === 'Escape' && close()
    const onPointerDown = (event) => !wrapRef.current.contains(event.target) && close()
    window.addEventListener('scroll', close, { passive: true })
    window.addEventListener('resize', close)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('scroll', close)
      window.removeEventListener('resize', close)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  return (
    <span
      ref={wrapRef}
      onPointerEnter={(event) => event.pointerType === 'mouse' && show()}
      onPointerLeave={(event) => event.pointerType === 'mouse' && hideSoon()}
      onBlur={(event) => !wrapRef.current.contains(event.relatedTarget) && setOpen(false)}
    >
      <button
        ref={wordRef}
        type="button"
        className={styles.word}
        aria-describedby={open ? boxId : undefined}
        onFocus={show}
        onClick={show}
      >
        {children}
      </button>
      {open && (
        <span ref={boxRef} className={styles.box}>
          <span id={boxId} role="tooltip">
            <strong>{t(`glossary.terms.${id}.name`)}</strong>
            {t(`glossary.terms.${id}.text`)}
          </span>
          <Link to={`/glossary?term=${id}`}>{t('glossary.whole')}</Link>
        </span>
      )}
    </span>
  )
}

export default GlossaryTerm
