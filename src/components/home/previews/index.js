import { drawAimAssist } from './aimAssist.js'
import { drawAmbientOcclusion } from './ambientOcclusion.js'
import { drawAntiAliasing } from './antiAliasing.js'
import { drawBloom } from './bloom.js'
import { drawBrightness } from './brightness.js'
import { drawHdr } from './hdr.js'
import { drawChromaticAberration } from './chromaticAberration.js'
import { drawColorblindMode } from './colorblindMode.js'
import { drawDeadzone } from './deadzone.js'
import { drawDepthOfField } from './depthOfField.js'
import { drawDifficulty } from './difficulty.js'
import { drawDisplayMode } from './displayMode.js'
import { drawDynamicRange } from './dynamicRange.js'
import { drawFieldOfView } from './fieldOfView.js'
import { drawFilmGrain } from './filmGrain.js'
import { drawFrameRateLimit } from './frameRateLimit.js'
import { drawGlobalIllumination } from './globalIllumination.js'
import { drawHud } from './hud.js'
import { drawLensFlare } from './lensFlare.js'
import { drawMotionBlur } from './motionBlur.js'
import { drawRayTracing } from './rayTracing.js'
import { drawReflections } from './reflections.js'
import { drawResolution } from './resolution.js'
import { drawShadowQuality } from './shadows.js'
import { drawSharpening } from './sharpening.js'
import { drawSpatialAudio } from './spatialAudio.js'
import { drawSpeakerSetup } from './speakerSetup.js'
import { drawSubtitles } from './subtitles.js'
import { drawUiScale } from './uiScale.js'
import { drawHoldToggle } from './holdToggle.js'
import { drawTextureFiltering } from './textureFiltering.js'
import { drawTextureQuality } from './textureQuality.js'
import { drawFrameGeneration } from './frameGeneration.js'
import { drawUpscaling } from './upscaling.js'
import { drawVignette } from './vignette.js'
import { drawVolumeMix } from './volumeMix.js'
import { drawDrawDistance } from './drawDistance.js'
import { drawCameraShake } from './cameraShake.js'
import { drawMouseSensitivity } from './mouseSensitivity.js'
import { drawMouseAcceleration } from './mouseAcceleration.js'
import { drawInvertY } from './invertY.js'
import { drawVibration } from './vibration.js'
import { drawVolumetrics } from './volumetrics.js'
import { drawVsync } from './vsync.js'

// draw(ctx, width, height, levelIndex, dpr); the level index matches settings.<id>.levels
export const previews = {
  resolution: drawResolution,
  'display-mode': drawDisplayMode,
  vsync: drawVsync,
  'frame-rate-limit': drawFrameRateLimit,
  brightness: drawBrightness,
  hdr: drawHdr,
  'anti-aliasing': drawAntiAliasing,
  upscaling: drawUpscaling,
  'frame-generation': drawFrameGeneration,
  'texture-quality': drawTextureQuality,
  'texture-filtering': drawTextureFiltering,
  shadows: drawShadowQuality,
  'ray-tracing': drawRayTracing,
  'ambient-occlusion': drawAmbientOcclusion,
  reflections: drawReflections,
  'global-illumination': drawGlobalIllumination,
  'draw-distance': drawDrawDistance,
  'camera-shake': drawCameraShake,
  'mouse-sensitivity': drawMouseSensitivity,
  'mouse-acceleration': drawMouseAcceleration,
  'invert-y': drawInvertY,
  vibration: drawVibration,
  volumetrics: drawVolumetrics,
  bloom: drawBloom,
  'motion-blur': drawMotionBlur,
  'depth-of-field': drawDepthOfField,
  'lens-flare': drawLensFlare,
  'chromatic-aberration': drawChromaticAberration,
  'film-grain': drawFilmGrain,
  vignette: drawVignette,
  sharpening: drawSharpening,
  'volume-mix': drawVolumeMix,
  'speaker-setup': drawSpeakerSetup,
  'spatial-audio': drawSpatialAudio,
  'dynamic-range': drawDynamicRange,
  deadzone: drawDeadzone,
  'aim-assist': drawAimAssist,
  'field-of-view': drawFieldOfView,
  difficulty: drawDifficulty,
  hud: drawHud,
  subtitles: drawSubtitles,
  'ui-scale': drawUiScale,
  'hold-toggle': drawHoldToggle,
  'colorblind-mode': drawColorblindMode,
}
