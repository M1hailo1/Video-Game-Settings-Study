import { useEffect, useRef } from 'react'
import styles from './DifficultyDemo.module.css'

const LABELS = 74

// how the adaptive level moved during the last minute, drawn again on every update
function LevelGraph({ historyRef, value, names, label }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)
    const style = getComputedStyle(canvas)
    const y = (level) => height - 10 - (level / 2) * (height - 20)

    ctx.font = '11px system-ui, sans-serif'
    ctx.textBaseline = 'middle'
    names.forEach((name, level) => {
      ctx.strokeStyle = style.getPropertyValue('--color-border')
      ctx.beginPath()
      ctx.moveTo(LABELS, y(level))
      ctx.lineTo(width, y(level))
      ctx.stroke()
      ctx.fillStyle = style.getPropertyValue('--color-text-muted')
      ctx.fillText(name, 0, y(level), LABELS - 8)
    })

    const { points, size } = historyRef.current
    ctx.strokeStyle = style.getPropertyValue('--color-accent')
    ctx.lineWidth = 2
    ctx.beginPath()
    points.forEach((level, i) => ctx.lineTo(LABELS + (i / size) * (width - LABELS), y(level)))
    ctx.stroke()
  }, [historyRef, value, names])

  return <canvas ref={canvasRef} className={styles.graph} role="img" aria-label={label} />
}

export default LevelGraph
