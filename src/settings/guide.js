// the order in which to turn things down for each problem, best trade first.
// gain and loss go from 1 to 5, like the costs in registry.js: how much faster the game gets
// and how much worse it looks. The advice for each step is in the locale files under guide.problems
export const PROBLEMS = [
  {
    id: 'gpu',
    steps: [
      { id: 'ray-tracing', gain: 5, loss: 2 },
      { id: 'upscaling', gain: 5, loss: 1 },
      { id: 'shadows', gain: 4, loss: 1 },
      { id: 'global-illumination', gain: 4, loss: 2 },
      { id: 'volumetrics', gain: 3, loss: 1 },
      { id: 'reflections', gain: 3, loss: 2 },
      { id: 'anti-aliasing', gain: 3, loss: 1 },
      { id: 'ambient-occlusion', gain: 2, loss: 2 },
      { id: 'resolution', gain: 5, loss: 4 },
    ],
    skip: ['texture-filtering', 'texture-quality', 'bloom', 'lens-flare', 'vignette', 'film-grain'],
  },
  {
    id: 'cpu',
    steps: [
      { id: 'draw-distance', gain: 4, loss: 3 },
      { id: 'shadows', gain: 3, loss: 1 },
      { id: 'ray-tracing', gain: 3, loss: 2 },
      { id: 'field-of-view', gain: 2, loss: 2 },
      { id: 'frame-rate-limit', gain: 1, loss: 1 },
      { id: 'frame-generation', gain: 4, loss: 2 },
    ],
    skip: ['resolution', 'upscaling', 'anti-aliasing', 'ambient-occlusion', 'bloom'],
  },
  {
    id: 'stutter',
    steps: [
      { id: 'texture-quality', gain: 5, loss: 2 },
      { id: 'ray-tracing', gain: 4, loss: 2 },
      { id: 'frame-generation', gain: 2, loss: 1 },
      { id: 'vsync', gain: 3, loss: 1 },
      { id: 'frame-rate-limit', gain: 3, loss: 1 },
    ],
    skip: ['texture-filtering', 'ambient-occlusion', 'bloom', 'motion-blur', 'vignette'],
  },
  {
    // nothing here is about speed, so the steps have no gain and loss
    id: 'response',
    steps: [
      { id: 'vsync' },
      { id: 'frame-rate-limit' },
      { id: 'frame-generation' },
      { id: 'display-mode' },
    ],
    skip: [],
  },
]
