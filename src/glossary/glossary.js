// names and explanations live in the locale files under glossary.terms.<id>
// see: demos where the thing can be seen
// only: theory pages where the word has this meaning, because some words also mean something else
// ('motor' is an engine in Spanish, but also the thing that shakes a controller)
export const GROUPS = [
  {
    id: 'picture',
    terms: [
      { id: 'pixel', see: ['resolution'] },
      { id: 'resolution', see: ['resolution'] },
      { id: 'frame', see: ['frame-rate-limit'] },
      { id: 'fps', see: ['frame-rate-limit'] },
      {
        id: 'refreshRate',
        see: ['vsync'],
        only: ['display-mode', 'frame-generation', 'frame-rate-limit', 'vsync'],
      },
      {
        id: 'latency',
        see: ['vsync', 'frame-generation'],
        only: [
          'display-mode',
          'frame-generation',
          'frame-rate-limit',
          'ray-tracing',
          'upscaling',
          'vsync',
        ],
      },
      { id: 'nit', see: ['hdr'] },
      { id: 'aliasing', see: ['anti-aliasing'] },
      { id: 'ghosting', see: ['anti-aliasing', 'upscaling'], only: ['anti-aliasing', 'upscaling'] },
      {
        id: 'noise',
        see: ['ray-tracing', 'film-grain'],
        only: ['film-grain', 'ray-tracing', 'sharpening', 'texture-filtering', 'volumetrics'],
      },
    ],
  },
  {
    id: 'computer',
    terms: [
      { id: 'gpu', see: ['resolution'] },
      { id: 'cpu', see: ['draw-distance'] },
      { id: 'vram', see: ['texture-quality'] },
      { id: 'bottleneck', see: ['resolution'] },
    ],
  },
  {
    id: 'drawing',
    terms: [
      {
        id: 'engine',
        see: [],
        only: ['chromatic-aberration', 'motion-blur', 'vignette', 'volumetrics'],
      },
      {
        id: 'render',
        see: ['resolution'],
        only: ['anti-aliasing', 'display-mode', 'resolution', 'texture-quality', 'ui-scale'],
      },
      { id: 'texture', see: ['texture-quality'] },
      { id: 'texel', see: ['texture-filtering'] },
      { id: 'mipmap', see: ['texture-filtering'] },
      { id: 'triangle', see: ['draw-distance'] },
      { id: 'shader', see: [] },
      {
        id: 'sample',
        see: ['anti-aliasing'],
        only: [
          'anti-aliasing',
          'depth-of-field',
          'motion-blur',
          'ray-tracing',
          'texture-filtering',
        ],
      },
      {
        id: 'ray',
        see: ['ray-tracing'],
        only: ['ambient-occlusion', 'global-illumination', 'ray-tracing', 'reflections', 'shadows'],
      },
      { id: 'motionVector', see: ['frame-generation'] },
      { id: 'shadowMap', see: ['shadows'] },
      { id: 'cubemap', see: ['reflections'] },
      { id: 'toneMapping', see: ['hdr'] },
    ],
  },
  {
    id: 'playing',
    terms: [
      { id: 'controller', see: ['deadzone', 'vibration'] },
      { id: 'hud', see: ['hud'] },
      {
        id: 'crosshair',
        see: ['mouse-sensitivity', 'aim-assist'],
        only: ['aim-assist', 'camera-shake', 'hud', 'invert-y', 'mouse-sensitivity'],
      },
      { id: 'decibel', see: ['dynamic-range'] },
    ],
  },
]

export const TERMS = GROUPS.flatMap((group) => group.terms)
