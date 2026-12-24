import { lazy } from 'react'

// lazy so three.js only downloads when a setting page is opened, not on the home page
export const PreviewDemo = lazy(() => import('./PreviewDemo.jsx'))

export const demos = {
  resolution: lazy(() => import('./resolution/ResolutionDemo.jsx')),
  'display-mode': lazy(() => import('./display-mode/DisplayModeDemo.jsx')),
  vsync: lazy(() => import('./vsync/VsyncDemo.jsx')),
  'frame-rate-limit': lazy(() => import('./frame-rate-limit/FrameRateLimitDemo.jsx')),
  brightness: lazy(() => import('./brightness/BrightnessDemo.jsx')),
  hdr: lazy(() => import('./hdr/HdrDemo.jsx')),
  'anti-aliasing': lazy(() => import('./anti-aliasing/AntiAliasingDemo.jsx')),
  upscaling: lazy(() => import('./upscaling/UpscalingDemo.jsx')),
  'frame-generation': lazy(() => import('./frame-generation/FrameGenerationDemo.jsx')),
  'texture-quality': lazy(() => import('./texture-quality/TextureQualityDemo.jsx')),
  'texture-filtering': lazy(() => import('./texture-filtering/TextureFilteringDemo.jsx')),
  shadows: lazy(() => import('./shadows/ShadowsDemo.jsx')),
  'ray-tracing': lazy(() => import('./ray-tracing/RayTracingDemo.jsx')),
  bloom: lazy(() => import('./bloom/BloomDemo.jsx')),
  'motion-blur': lazy(() => import('./motion-blur/MotionBlurDemo.jsx')),
  'depth-of-field': lazy(() => import('./depth-of-field/DepthOfFieldDemo.jsx')),
  'lens-flare': lazy(() => import('./lens-flare/LensFlareDemo.jsx')),
  'chromatic-aberration': lazy(() => import('./chromatic-aberration/ChromaticAberrationDemo.jsx')),
  'film-grain': lazy(() => import('./film-grain/FilmGrainDemo.jsx')),
  vignette: lazy(() => import('./vignette/VignetteDemo.jsx')),
  sharpening: lazy(() => import('./sharpening/SharpeningDemo.jsx')),
  'volume-mix': lazy(() => import('./volume-mix/VolumeMixDemo.jsx')),
  'speaker-setup': lazy(() => import('./speaker-setup/SpeakerSetupDemo.jsx')),
  'spatial-audio': lazy(() => import('./spatial-audio/SpatialAudioDemo.jsx')),
  'dynamic-range': lazy(() => import('./dynamic-range/DynamicRangeDemo.jsx')),
  deadzone: lazy(() => import('./deadzone/DeadzoneDemo.jsx')),
  'aim-assist': lazy(() => import('./aim-assist/AimAssistDemo.jsx')),
  'field-of-view': lazy(() => import('./field-of-view/FieldOfViewDemo.jsx')),
  subtitles: lazy(() => import('./subtitles/SubtitlesDemo.jsx')),
  'ui-scale': lazy(() => import('./ui-scale/UiScaleDemo.jsx')),
  'hold-toggle': lazy(() => import('./hold-toggle/HoldToggleDemo.jsx')),
  'colorblind-mode': lazy(() => import('./colorblind-mode/ColorblindDemo.jsx')),
}
