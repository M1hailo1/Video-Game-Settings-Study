// what can be changed in the playground. levels is how many entries settings.<id>.levels has
export const GROUPS = [
  {
    category: 'display',
    settings: [
      { id: 'resolution', levels: 4 },
      { id: 'upscaling', levels: 4 },
      { id: 'frame-rate-limit', levels: 4 },
      { id: 'field-of-view', levels: 3 },
      { id: 'brightness', levels: 3 },
    ],
  },
  {
    category: 'graphics',
    settings: [
      { id: 'anti-aliasing', levels: 4 },
      { id: 'texture-quality', levels: 4 },
      { id: 'texture-filtering', levels: 4 },
      { id: 'shadows', levels: 4 },
      { id: 'ambient-occlusion', levels: 4 },
      { id: 'reflections', levels: 4 },
      { id: 'draw-distance', levels: 4 },
      { id: 'volumetrics', levels: 4 },
    ],
  },
  {
    category: 'effects',
    settings: [
      { id: 'bloom', levels: 3 },
      { id: 'motion-blur', levels: 3 },
      { id: 'depth-of-field', levels: 3 },
      { id: 'lens-flare', levels: 2 },
      { id: 'chromatic-aberration', levels: 2 },
      { id: 'film-grain', levels: 3 },
      { id: 'vignette', levels: 2 },
      { id: 'sharpening', levels: 3 },
    ],
  },
]

const ALL = GROUPS.flatMap((group) => group.settings)
export const NO_LIMIT = 3

// the ones whose cost can be measured by turning them down
export const MEASURED = GROUPS.slice(1).flatMap((group) => group.settings.map(({ id }) => id))

const profile = (display, graphics, effects) =>
  Object.fromEntries([...display, ...graphics, ...effects].map((level, i) => [ALL[i].id, level]))

// levels in the order of GROUPS
export const PRESETS = {
  low: profile([2, 0, 3, 1, 1], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]),
  medium: profile([3, 0, 3, 1, 1], [1, 1, 2, 1, 1, 1, 1, 1], [1, 0, 0, 1, 0, 0, 0, 0]),
  high: profile([3, 0, 3, 1, 1], [2, 2, 3, 2, 2, 2, 2, 2], [2, 1, 0, 1, 0, 0, 0, 0]),
  ultra: profile([3, 0, 3, 1, 1], [3, 3, 3, 3, 3, 3, 3, 3], [2, 2, 1, 1, 0, 0, 0, 0]),
  cinematic: profile([3, 0, 3, 0, 1], [2, 3, 3, 3, 3, 3, 3, 3], [2, 2, 2, 1, 1, 1, 1, 0]),
  competitive: profile([3, 0, 3, 2, 2], [1, 1, 3, 0, 0, 0, 3, 0], [0, 0, 0, 0, 0, 0, 0, 2]),
}

export const sameProfile = (a, b) => ALL.every(({ id }) => a[id] === b[id])

const STORAGE_KEY = 'playground-profile'

export function loadProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    const valid = ALL.every(
      ({ id, levels }) => Number.isInteger(saved[id]) && saved[id] >= 0 && saved[id] < levels,
    )
    return valid ? saved : null
  } catch {
    return null
  }
}

export function saveProfile(value) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // storage can be blocked, the profile then lasts until the page is closed
  }
}
