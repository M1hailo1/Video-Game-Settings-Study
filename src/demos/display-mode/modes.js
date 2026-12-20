// same order as settings.display-mode.levels
export const MODES = ['windowed', 'borderless', 'fullscreen']
export const DESKTOP = [1920, 1080]
export const RESOLUTIONS = [
  [640, 360],
  [1280, 720],
  [1920, 1080],
]
// the largest 16:9 window that fits between its own title bar and the taskbar
const LARGEST_WINDOW = [1664, 936]

// how long the screen stays black when the monitor is handed over, a typical value
export const SWITCH_MS = 1500

// what the chosen mode does with the chosen resolution
export function layout(mode, resolution) {
  if (mode !== 'windowed') {
    return { resolution, area: { x: 0, y: 0, width: DESKTOP[0], height: DESKTOP[1] } }
  }
  const size = resolution[0] > LARGEST_WINDOW[0] ? LARGEST_WINDOW : resolution
  const [width, height] = size
  return {
    resolution: size,
    area: { x: (DESKTOP[0] - width) / 2, y: 44 + (980 - height) / 2, width, height },
  }
}
