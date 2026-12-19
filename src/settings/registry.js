// names live in the locale files under categories.<id>; a category without settings shows as "soon"
export const categories = [
  { id: 'display' },
  { id: 'graphics' },
  { id: 'effects' },
  { id: 'audio' },
  { id: 'controls' },
  { id: 'gameplay' },
  { id: 'accessibility' },
]

// name, summary and levels live in the locale files under settings.<id>
// status: 'planned' until the demo exists, then 'ready'
export const settings = [
  { id: 'resolution', badge: 'RES', category: 'display', status: 'ready' },
  { id: 'display-mode', badge: 'WIN', category: 'display', status: 'planned' },
  { id: 'vsync', badge: 'VS', category: 'display', status: 'ready' },
  { id: 'frame-rate-limit', badge: 'FPS', category: 'display', status: 'ready' },
  { id: 'brightness', badge: 'GAM', category: 'display', status: 'planned' },
  { id: 'hdr', badge: 'HDR', category: 'display', status: 'planned' },
  { id: 'anti-aliasing', badge: 'AA', category: 'graphics', status: 'ready' },
  { id: 'upscaling', badge: 'UPS', category: 'graphics', status: 'planned' },
  { id: 'frame-generation', badge: 'FG', category: 'graphics', status: 'planned' },
  { id: 'texture-quality', badge: 'TEX', category: 'graphics', status: 'planned' },
  { id: 'texture-filtering', badge: 'AF', category: 'graphics', status: 'ready' },
  { id: 'shadows', badge: 'SHD', category: 'graphics', status: 'ready' },
  { id: 'ambient-occlusion', badge: 'AO', category: 'graphics', status: 'planned' },
  { id: 'reflections', badge: 'REF', category: 'graphics', status: 'planned' },
  { id: 'global-illumination', badge: 'GI', category: 'graphics', status: 'planned' },
  { id: 'ray-tracing', badge: 'RT', category: 'graphics', status: 'planned' },
  { id: 'draw-distance', badge: 'LOD', category: 'graphics', status: 'planned' },
  { id: 'volumetrics', badge: 'VOL', category: 'graphics', status: 'planned' },
  { id: 'bloom', badge: 'BLM', category: 'effects', status: 'ready' },
  { id: 'motion-blur', badge: 'MB', category: 'effects', status: 'ready' },
  { id: 'depth-of-field', badge: 'DOF', category: 'effects', status: 'ready' },
  { id: 'lens-flare', badge: 'LF', category: 'effects', status: 'planned' },
  { id: 'chromatic-aberration', badge: 'CA', category: 'effects', status: 'planned' },
  { id: 'film-grain', badge: 'GRN', category: 'effects', status: 'planned' },
  { id: 'vignette', badge: 'VIG', category: 'effects', status: 'planned' },
  { id: 'sharpening', badge: 'SHP', category: 'effects', status: 'planned' },
  { id: 'volume-mix', badge: 'MIX', category: 'audio', status: 'ready' },
  { id: 'speaker-setup', badge: 'SPK', category: 'audio', status: 'ready' },
  { id: 'spatial-audio', badge: '3D', category: 'audio', status: 'ready' },
  { id: 'dynamic-range', badge: 'DR', category: 'audio', status: 'ready' },
  { id: 'mouse-sensitivity', badge: 'SEN', category: 'controls', status: 'planned' },
  { id: 'mouse-acceleration', badge: 'ACC', category: 'controls', status: 'planned' },
  { id: 'invert-y', badge: 'INV', category: 'controls', status: 'planned' },
  { id: 'deadzone', badge: 'DZ', category: 'controls', status: 'ready' },
  { id: 'aim-assist', badge: 'AIM', category: 'controls', status: 'ready' },
  { id: 'vibration', badge: 'VIB', category: 'controls', status: 'planned' },
  { id: 'field-of-view', badge: 'FOV', category: 'gameplay', status: 'ready' },
  { id: 'camera-shake', badge: 'CAM', category: 'gameplay', status: 'planned' },
  { id: 'hud', badge: 'HUD', category: 'gameplay', status: 'planned' },
  { id: 'difficulty', badge: 'DIF', category: 'gameplay', status: 'planned' },
  { id: 'subtitles', badge: 'SUB', category: 'accessibility', status: 'planned' },
  { id: 'colorblind-mode', badge: 'CB', category: 'accessibility', status: 'ready' },
  { id: 'ui-scale', badge: 'UI', category: 'accessibility', status: 'planned' },
  { id: 'hold-toggle', badge: 'TGL', category: 'accessibility', status: 'planned' },
]

// for the "At a glance" card next to the theory: cost from 1 (almost free) to 5 (very expensive)
export const costs = {
  resolution: { performance: 5, memory: 3 },
  vsync: { performance: 2, memory: 1 },
  'frame-rate-limit': { performance: 1, memory: 1 },
  'anti-aliasing': { performance: 3, memory: 2 },
  'texture-filtering': { performance: 1, memory: 1 },
  shadows: { performance: 4, memory: 3 },
  bloom: { performance: 1, memory: 1 },
  'motion-blur': { performance: 2, memory: 1 },
  'depth-of-field': { performance: 2, memory: 1 },
  'spatial-audio': { performance: 1, memory: 1 },
  'volume-mix': { performance: 1, memory: 1 },
  'speaker-setup': { performance: 1, memory: 1 },
  'dynamic-range': { performance: 1, memory: 1 },
  deadzone: { performance: 1, memory: 1 },
  'aim-assist': { performance: 1, memory: 1 },
  'field-of-view': { performance: 2, memory: 1 },
  'colorblind-mode': { performance: 1, memory: 1 },
}

export function getSettingById(id) {
  return settings.find((setting) => setting.id === id)
}
