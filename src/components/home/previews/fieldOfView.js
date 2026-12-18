const FOVS = [70, 90, 110]
const EYE = 1.6
const HALF_WIDTH = 3
const HEIGHT = 3.2
const NEAR = 0.6
const FAR = 40
const DUMMIES = [
  [-2, 12],
  [2, 8],
  [-2, 5],
  [2, 3.3],
  [-2.1, 2.1],
]

// levels: 70°, 90°, 110°; the same hallway from the same spot, so only the angle changes
export function drawFieldOfView(ctx, w, h, level) {
  const focal = w / 2 / Math.tan((FOVS[level] * Math.PI) / 360)
  const px = (x, z) => w / 2 + (x / z) * focal
  const py = (y, z) => h / 2 - ((y - EYE) / z) * focal
  const quad = (points, color) => {
    ctx.fillStyle = color
    ctx.beginPath()
    for (const [x, y, z] of points) ctx.lineTo(px(x, z), py(y, z))
    ctx.fill()
  }
  const flat = (halfWidth, y, far, near, color) =>
    quad(
      [
        [-halfWidth, y, far],
        [halfWidth, y, far],
        [halfWidth, y, near],
        [-halfWidth, y, near],
      ],
      color,
    )
  const wall = (x, bottom, top, far, near, color) =>
    quad(
      [
        [x, bottom, far],
        [x, top, far],
        [x, top, near],
        [x, bottom, near],
      ],
      color,
    )

  ctx.fillStyle = '#1b2230'
  ctx.fillRect(0, 0, w, h)

  // two-metre slices from the far end to the camera, lighter as they get closer
  for (let far = FAR; far > 0; far -= 2) {
    const near = Math.max(NEAR, far - 2)
    const light = 1 - far / (FAR + 6)
    const odd = (far / 2) % 2 === 1
    const shade = (r, g, b) =>
      `rgb(${27 + (r - 27) * light}, ${34 + (g - 34) * light}, ${48 + (b - 48) * light})`

    flat(HALF_WIDTH, 0, far, near, odd ? shade(140, 148, 164) : shade(112, 120, 136))
    flat(HALF_WIDTH, HEIGHT, far, near, shade(98, 107, 124))
    for (const x of [-HALF_WIDTH, HALF_WIDTH]) {
      wall(x, 0, HEIGHT, far, near, odd ? shade(176, 187, 205) : shade(156, 167, 186))
      wall(x, 1.05, 1.2, far, near, shade(47, 156, 146))
    }
    if (odd) flat(0.8, HEIGHT - 0.02, far - 0.5, near + 0.5, '#f4f8ff')
  }

  for (const [x, z] of DUMMIES) {
    const size = focal / z
    const cx = px(x, z)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
    ctx.beginPath()
    ctx.ellipse(cx, py(0, z), size * 0.42, size * 0.1, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#444'
    ctx.fillRect(cx - size * 0.04, py(0.5, z), size * 0.08, size * 0.5)
    ctx.fillStyle = '#e2793a'
    ctx.beginPath()
    ctx.roundRect(cx - size * 0.24, py(1.5, z), size * 0.48, size * 1.05, size * 0.24)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(cx, py(1.68, z), size * 0.16, 0, Math.PI * 2)
    ctx.fill()
  }
}
