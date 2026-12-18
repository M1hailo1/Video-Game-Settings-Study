import { useEffect, useRef } from 'react'
import styles from './DynamicRangeDemo.module.css'

const HISTORY = 300 // frames, about 5 s
const FLOOR = -60 // dB at the bottom of the graph
const GRID = [-12, -24, -36, -48]

// a scrolling line graph of the level before and after compression; it draws straight
// to its canvas when push() is called, so the page doesn't re-render every frame
function LoudnessGraph({ graphRef, labels }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const lines = {
      before: new Float32Array(HISTORY).fill(FLOOR),
      after: new Float32Array(HISTORY).fill(FLOOR),
    }
    let colors = null
    let frame = 0

    const draw = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const dpr = window.devicePixelRatio || 1
      if (canvas.width !== Math.round(width * dpr)) {
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
      }
      // the theme can change at any time, so the colours are read again now and then
      if (!colors || frame % 60 === 0) {
        const style = getComputedStyle(canvas)
        colors = {
          grid: style.getPropertyValue('--color-border'),
          text: style.getPropertyValue('--color-text-muted'),
          before: style.getPropertyValue('--color-text-muted'),
          after: style.getPropertyValue('--color-accent'),
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      const y = (db) => (Math.max(FLOOR, Math.min(0, db)) / FLOOR) * (height - 2) + 1

      ctx.font = '10px system-ui, sans-serif'
      ctx.textBaseline = 'middle'
      ctx.lineWidth = 1
      for (const db of GRID) {
        ctx.strokeStyle = colors.grid
        ctx.beginPath()
        ctx.moveTo(28, y(db))
        ctx.lineTo(width, y(db))
        ctx.stroke()
        ctx.fillStyle = colors.text
        ctx.fillText(db, 0, y(db))
      }

      if (frame === 0) return
      for (const [name, widthPx] of [
        ['before', 1.5],
        ['after', 2],
      ]) {
        const values = lines[name]
        ctx.strokeStyle = colors[name]
        ctx.lineWidth = widthPx
        ctx.beginPath()
        for (let i = 0; i < HISTORY; i++) {
          const value = values[(frame + i) % HISTORY]
          const x = 28 + (i / (HISTORY - 1)) * (width - 28)
          if (i === 0) ctx.moveTo(x, y(value))
          else ctx.lineTo(x, y(value))
        }
        ctx.stroke()
      }
    }

    graphRef.current = {
      push(before, after) {
        lines.before[frame % HISTORY] = before
        lines.after[frame % HISTORY] = after
        frame++
        draw()
      },
    }
    draw()
    return () => {
      graphRef.current = null
    }
  }, [graphRef])

  return (
    <div className={styles.graph}>
      <canvas ref={canvasRef} className={styles.canvas} role="img" aria-label={labels.title} />
      <div className={styles.legend} aria-hidden="true">
        <span className={styles.beforeKey}>{labels.before}</span>
        <span className={styles.afterKey}>{labels.after}</span>
        <span>dB</span>
      </div>
    </div>
  )
}

export default LoudnessGraph
