import {
  CanvasTexture,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
} from 'three'
import { speedAt } from './drive.js'
import { hudShader } from './shaders.js'

// CSS pixels. Both sit over parts of the picture that move a lot
const DIAL = { width: 190, height: 190, right: 28, bottom: 170 }
const CLOCK = { width: 172, height: 62, left: 12, top: 90 }
const SHARPNESS = 2
const START = Math.PI * 0.75
const SWEEP = Math.PI * 1.5

function drawDial(ctx, time) {
  const { width: size } = DIAL
  const speed = speedAt(time) * 3.6
  const seconds = time / 1000
  const revs = 0.62 + 0.13 * Math.sin(seconds * 2.3) + 0.012 * Math.sin(seconds * 47)
  const center = size / 2
  ctx.clearRect(0, 0, size, size)
  ctx.fillStyle = 'rgba(10, 13, 20, 0.62)'
  ctx.beginPath()
  ctx.arc(center, center, center - 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = 3
  for (let i = 0; i <= 24; i++) {
    const angle = START + (SWEEP * i) / 24
    const inner = center - (i % 3 ? 16 : 22)
    ctx.strokeStyle = i > 19 ? '#ff5a4a' : '#f4f6fa'
    ctx.lineWidth = i % 3 ? 1.5 : 3
    ctx.beginPath()
    ctx.moveTo(center + Math.cos(angle) * inner, center + Math.sin(angle) * inner)
    ctx.lineTo(center + Math.cos(angle) * (center - 8), center + Math.sin(angle) * (center - 8))
    ctx.stroke()
  }
  const needle = START + SWEEP * revs
  ctx.strokeStyle = '#ffb454'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(center + Math.cos(needle) * 40, center + Math.sin(needle) * 40)
  ctx.lineTo(center + Math.cos(needle) * 76, center + Math.sin(needle) * 76)
  ctx.stroke()
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '700 44px system-ui, sans-serif'
  ctx.fillText(Math.round(speed), center, center)
  ctx.font = '600 14px system-ui, sans-serif'
  ctx.fillText('km/h', center, center + 34)
}

function drawClock(ctx, time) {
  const { width, height } = CLOCK
  const minutes = Math.floor(time / 60000)
  const seconds = ((time / 1000) % 60).toFixed(2).padStart(5, '0')
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = 'rgba(10, 13, 20, 0.62)'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#ffb454'
  ctx.fillRect(0, 0, 5, height)
  ctx.fillStyle = '#fff'
  ctx.textBaseline = 'middle'
  ctx.font = '700 34px Consolas, monospace'
  ctx.fillText(`${minutes}:${seconds}`, 20, height / 2 + 2)
}

// the interface of one frame: what it says belongs to that frame's moment
export function createHudPicture() {
  return [
    [DIAL, drawDial],
    [CLOCK, drawClock],
  ].map(([box, paint]) => {
    const canvas = document.createElement('canvas')
    canvas.width = box.width * SHARPNESS
    canvas.height = box.height * SHARPNESS
    const ctx = canvas.getContext('2d')
    ctx.scale(SHARPNESS, SHARPNESS)
    return { ctx, paint, texture: new CanvasTexture(canvas) }
  })
}

export function paintHud(picture, time) {
  for (const { ctx, paint, texture } of picture) {
    paint(ctx, time)
    texture.needsUpdate = true
  }
}

export function createHud() {
  const scene = new Scene()
  const camera = new OrthographicCamera()
  const geometry = new PlaneGeometry()
  const meshes = [DIAL, CLOCK].map((box) => {
    const material = new ShaderMaterial({
      ...hudShader,
      uniforms: { image: { value: null } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    })
    const mesh = new Mesh(geometry, material)
    mesh.scale.set(box.width, box.height, 1)
    scene.add(mesh)
    return mesh
  })

  return {
    resize(width, height) {
      Object.assign(camera, { left: 0, right: width, top: height, bottom: 0, near: -1, far: 1 })
      camera.updateProjectionMatrix()
      meshes[0].position.set(width - DIAL.right - DIAL.width / 2, DIAL.bottom + DIAL.height / 2, 0)
      meshes[1].position.set(CLOCK.left + CLOCK.width / 2, height - CLOCK.top - CLOCK.height / 2, 0)
    },
    render(gl, target, picture) {
      meshes.forEach((mesh, i) => {
        mesh.material.uniforms.image.value = picture[i].texture
      })
      const { autoClear } = gl
      gl.autoClear = false
      gl.setRenderTarget(target)
      gl.render(scene, camera)
      gl.autoClear = autoClear
    },
    dispose() {
      geometry.dispose()
      meshes.forEach((mesh) => mesh.material.dispose())
    },
  }
}
