export function makeCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  return canvas
}

export function lerp(a, b, t) {
  return a + (b - a) * t
}

export function mixColor(a, b, t) {
  return `rgb(${a.map((value, i) => Math.round(lerp(value, b[i], t))).join(',')})`
}
