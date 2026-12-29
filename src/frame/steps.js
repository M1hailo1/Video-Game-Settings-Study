import { PRESETS } from '../playground/profile.js'

// The steps in the order pipeline.js does them. settings are the pages of what changes a step, before is
// what the comparison shows on the left: the picture one step earlier, or the finished one for the
// steps that only prepare something
export const STEPS = [
  { id: 'shadows', settings: ['shadows'] },
  { id: 'surface', settings: ['draw-distance'] },
  { id: 'mirror', settings: ['reflections', 'ray-tracing'] },
  { id: 'occlusion', settings: ['ambient-occlusion'] },
  { id: 'light', settings: ['texture-quality', 'texture-filtering', 'anti-aliasing'] },
  { id: 'fog', settings: ['volumetrics'], before: 'light' },
  { id: 'focus', settings: ['depth-of-field'], before: 'fog' },
  { id: 'motion', settings: ['motion-blur'], before: 'focus' },
  { id: 'bloom', settings: ['bloom'], before: 'motion' },
  { id: 'flare', settings: ['lens-flare'], before: 'bloom' },
  { id: 'tone', settings: ['hdr', 'brightness'], before: 'flare' },
  {
    id: 'finish',
    settings: ['sharpening', 'chromatic-aberration', 'vignette', 'film-grain'],
    before: 'tone',
  },
]

export const LAST = STEPS.length - 1

// everything is on, so that no step is missing
export const PROFILE = {
  ...PRESETS.ultra,
  sharpening: 1,
  'chromatic-aberration': 1,
  vignette: 1,
  'film-grain': 1,
}
