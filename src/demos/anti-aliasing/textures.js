import { CanvasTexture, SRGBColorSpace } from 'three'

export function createTextTexture(text) {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 128
  const context = canvas.getContext('2d')
  context.font = '700 92px Georgia, serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillStyle = '#efe6cf'
  context.fillText(text, 320, 68, 620)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
