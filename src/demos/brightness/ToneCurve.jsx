import { adjust } from './adjust.js'
import styles from './BrightnessDemo.module.css'

const SIZE = 100
const POINTS = 60

// in: the tone the game drew, out: what the monitor gets. The bars show how many pixels have each tone
function ToneCurve({ settings, bars, label }) {
  const path = Array.from({ length: POINTS + 1 }, (_, i) => {
    const tone = i / POINTS
    return `${i ? 'L' : 'M'}${tone * SIZE} ${(1 - adjust(tone, settings)) * SIZE}`
  }).join('')
  const tallest = Math.max(...bars, 0.001)
  const width = SIZE / bars.length

  return (
    <svg className={styles.curve} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={label}>
      {bars.map((bar, i) => {
        const height = Math.sqrt(bar / tallest) * SIZE * 0.55
        return <rect key={i} x={i * width} y={SIZE - height} width={width * 0.85} height={height} />
      })}
      <line x1="0" y1={SIZE} x2={SIZE} y2="0" />
      <path d={path} />
    </svg>
  )
}

export default ToneCurve
