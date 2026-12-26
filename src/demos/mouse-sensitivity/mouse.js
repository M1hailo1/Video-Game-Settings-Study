export const TURN = 0.022 // degrees per count at sensitivity 1, the same number many shooters use
export const DPIS = [400, 800, 1600, 3200]
export const SENS = { min: 0.05, max: 10, step: 0.05 }
export const PAD = { width: 40, height: 32 } // cm
export const VIEW = 72
export const ZOOM_VIEW = 24

// same order as settings.mouse-sensitivity.levels. eDPI = sensitivity x DPI
export const LEVELS = { low: 640, medium: 1280, high: 3200 }
export const levelOf = (edpi) => Object.keys(LEVELS).find((key) => Math.abs(LEVELS[key] - edpi) < 1)

const INCH = 2.54
const MAX_PITCH = 80

export const cmPerTurn = (edpi) => (360 / (TURN * edpi)) * INCH
export const toCounts = (cm, dpi) => (cm / INCH) * dpi
export const toCm = (counts, dpi) => (counts / dpi) * INCH

const slope = (view) => Math.tan((view * Math.PI) / 360)
// with this factor the picture near the crosshair moves equally fast with and without zoom
export const MATCHED = slope(ZOOM_VIEW) / slope(VIEW)

export const createAim = () => ({ yaw: 0, pitch: 0, rest: [0, 0] })

// turns a hand movement in cm into an angle, in whole counts like a real mouse
export function turnBy(aim, [x, y], { sens, dpi, scale = 1 }) {
  const step = TURN * sens * scale
  const counts = [x, y].map((cm, i) => {
    const exact = toCounts(cm, dpi) + aim.rest[i]
    const whole = Math.trunc(exact)
    aim.rest[i] = exact - whole
    return whole
  })
  aim.yaw -= counts[0] * step
  aim.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, aim.pitch - counts[1] * step))
}
