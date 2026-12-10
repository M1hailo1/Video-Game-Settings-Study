import { useEffect, useRef } from 'react'

function PreviewCanvas({ draw, level, className }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    function render() {
      const { width, height } = canvas.getBoundingClientRect()
      if (!width || !height) return
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw(ctx, width, height, level, dpr)
    }
    // fires once right away too, so no separate first render
    const observer = new ResizeObserver(render)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [draw, level])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}

export default PreviewCanvas
