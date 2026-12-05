// status: 'planned' until the demo exists, then 'ready'
export const settings = [
  {
    id: 'resolution',
    name: 'Resolution & Render Scale',
    badge: 'RES',
    category: 'graphics',
    summary: 'How many pixels the game draws, and why fewer pixels means more frames.',
    status: 'planned',
  },
  {
    id: 'anti-aliasing',
    name: 'Anti-Aliasing',
    badge: 'AA',
    category: 'graphics',
    summary: 'Smoothing the jagged "staircase" edges that appear on diagonal lines.',
    status: 'planned',
  },
  {
    id: 'texture-filtering',
    name: 'Texture Filtering',
    badge: 'AF',
    category: 'graphics',
    summary: 'Keeping surfaces sharp when you look at them from a steep angle.',
    status: 'planned',
  },
  {
    id: 'shadows',
    name: 'Shadow Quality',
    badge: 'SHD',
    category: 'graphics',
    summary: 'The resolution and softness of shadows, and their surprising cost.',
    status: 'planned',
  },
  {
    id: 'bloom',
    name: 'Bloom',
    badge: 'BLM',
    category: 'graphics',
    summary: 'The glow that bleeds around bright lights, imitating a real camera lens.',
    status: 'planned',
  },
]

export function getSettingById(id) {
  return settings.find((setting) => setting.id === id)
}
