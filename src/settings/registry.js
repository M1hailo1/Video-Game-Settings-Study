// names live in the locale files under categories.<id>; a category without settings shows as "soon"
export const categories = [{ id: 'graphics' }, { id: 'audio' }, { id: 'gameplay' }]

// name, summary and levels live in the locale files under settings.<id>
// status: 'planned' until the demo exists, then 'ready'
export const settings = [
  { id: 'resolution', badge: 'RES', category: 'graphics', status: 'ready' },
  { id: 'anti-aliasing', badge: 'AA', category: 'graphics', status: 'planned' },
  { id: 'texture-filtering', badge: 'AF', category: 'graphics', status: 'planned' },
  { id: 'shadows', badge: 'SHD', category: 'graphics', status: 'planned' },
  { id: 'bloom', badge: 'BLM', category: 'graphics', status: 'planned' },
]

export function getSettingById(id) {
  return settings.find((setting) => setting.id === id)
}
