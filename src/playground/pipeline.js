import {
  DataTexture,
  DepthTexture,
  HalfFloatType,
  Matrix4,
  MeshNormalMaterial,
  ShaderMaterial,
  UniformsUtils,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from 'three'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import * as occlusion from '../demos/ambient-occlusion/shaders.js'
import { fragmentShader as aberrationShader } from '../demos/chromatic-aberration/shader.js'
import * as focusing from '../demos/depth-of-field/shaders.js'
import { fragmentShader as grainShader } from '../demos/film-grain/shader.js'
import * as flares from '../demos/lens-flare/shaders.js'
import * as motion from '../demos/motion-blur/pipeline.js'
import { fragmentShader as sharpenShader } from '../demos/sharpening/shader.js'
import { spatialShader } from '../demos/upscaling/shaders.js'
import { fragmentShader as vignetteShader } from '../demos/vignette/shader.js'
import * as fog from '../demos/volumetrics/shaders.js'
import {
  copyShader,
  inspectShader,
  marchShader,
  plainFogShader,
  shadowMapShader,
  vertexShader,
} from './shaders.js'
import { REFLECTIONS } from './water.js'

export const RESOLUTIONS = [0.25, 0.5, 0.75, 1]
const UPSCALING = [1, 1 / 1.5, 1 / 1.7, 0.5]
const SAMPLES = [0, 2, 4, 8]
const EXPOSURES = [0.62, 1, 1.6]

const FOG_DENSITY = 0.0028
// the march can't afford every pixel: how many steps, on a picture how many times smaller
const FOG_QUALITY = { 2: { steps: 18, scale: 4 }, 3: { steps: 56, scale: 2 } }
const BLOOM = [null, { strength: 0.22, radius: 0.35 }, { strength: 0.42, radius: 0.7 }]
const BLUR_SAMPLES = [0, 8, 24]
const LENSES = [0, 0.07, 0.13]
const MAX_BLUR = 22 // css pixels

const HDR = 0
const FINISHED = 1
const DIRECTIONS = 2
const DISTANCE = 3
const CORNERS = 4

const justDo = (name, work) => work()

const quad = (fragmentShader) =>
  new FullScreenQuad(
    new ShaderMaterial({ vertexShader, fragmentShader, depthTest: false, depthWrite: false }),
  )
const quadOf = (shader) =>
  new FullScreenQuad(
    new ShaderMaterial({ ...shader, uniforms: UniformsUtils.clone(shader.uniforms) }),
  )

// what the materials of the scene need to know about ambient occlusion
export function createOcclusionUniforms() {
  const white = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
  white.needsUpdate = true
  return { tOcclusion: { value: white }, occlusionSize: { value: new Vector2(1, 1) } }
}

function draw(gl, fsQuad, target, values) {
  const { uniforms } = fsQuad.material
  for (const [name, value] of Object.entries(values)) {
    uniforms[name] ??= { value }
    uniforms[name].value = value
  }
  gl.setRenderTarget(target)
  fsQuad.render(gl)
}

// One frame of a small game engine: every setting of the profile switches its own steps on or off,
// so what is off really costs nothing
export function createPipeline(gl, world, shared) {
  const hdr = () => new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false })
  const flat = () => new WebGLRenderTarget(1, 1, { depthBuffer: false })
  const white = shared.tOcclusion.value

  const surface = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    depthTexture: new DepthTexture(1, 1),
  })
  const color = new WebGLRenderTarget(1, 1, { type: HalfFloatType })
  // same size as the drawn picture
  const drawn = { surface, color, spare: hdr(), other: hdr(), history: hdr(), occlusion: hdr() }
  const halves = [hdr(), hdr()]
  const quarters = [hdr(), hdr()]
  const mist = [hdr(), hdr()]
  const rawOcclusion = hdr()
  const toned = flat()
  const screens = [flat(), flat()]
  const shown = flat()

  const quads = {
    occlusion: quadOf(occlusion.occlusionShader),
    occlusionBlur: quadOf(occlusion.blurShader),
    plainFog: quad(plainFogShader),
    march: quad(marchShader),
    fogBlur: quadOf(fog.blurShader),
    fogMix: quadOf(fog.mixShader),
    coc: quadOf(focusing.cocShader),
    gaussian: quadOf(focusing.gaussianShader),
    gaussianMix: quadOf(focusing.mixShader),
    downsample: quadOf(focusing.downsampleShader),
    bokeh: quadOf(focusing.bokehShader),
    bokehMix: quadOf(focusing.bokehMixShader),
    bright: quad(flares.brightShader),
    ghosts: quad(flares.ghostShader),
    flareBlur: quad(flares.blurShader),
    flareMix: quad(flares.mixShader),
    copy: quad(copyShader),
    inspect: quad(inspectShader),
    shadowMap: quad(shadowMapShader),
    upscale: quad(spatialShader),
    sharpen: quad(sharpenShader),
    aberration: quad(aberrationShader),
    vignette: quad(vignetteShader),
    grain: quad(grainShader),
  }
  const normals = new MeshNormalMaterial()
  const blur = motion.createPipeline(gl)
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0, 0, 1)
  const output = new OutputPass()
  output.renderToScreen = false

  const previousView = new Matrix4()
  const fireColor = new Vector3()
  const fogSun = new Vector3()
  const size = { width: 1, height: 1, full: new Vector2(1, 1), dpr: 1 }
  let hadBlur = false
  let hasHistory = false

  function resize(width, height, dpr, profile) {
    const scale = RESOLUTIONS[profile.resolution] * UPSCALING[profile.upscaling]
    const [w, h] = [width, height].map((side) => Math.max(8, Math.round(side * scale)))
    const samples = Math.min(SAMPLES[profile['anti-aliasing']], gl.capabilities.maxSamples)
    if (color.samples !== samples) {
      color.samples = samples
      color.dispose()
    }
    Object.assign(size, { width: w, height: h, dpr: dpr * scale })
    size.full.set(width, height)
    const part = (targets, by) =>
      targets.forEach((target) => target.setSize(Math.ceil(w / by), Math.ceil(h / by)))
    part([...Object.values(drawn), toned], 1)
    part(halves, 2)
    part(quarters, 4)
    part(mist, FOG_QUALITY[profile.volumetrics]?.scale ?? 4)
    part([rawOcclusion], 2)
    ;[...screens, shown].forEach((target) => target.setSize(width, height))
    bloom.setSize(w, h)
    motion.resize(blur, w, h, profile['motion-blur'] === 1 ? 0.5 : 0.9)
    world.resizeMirror(w, h)
    shared.occlusionSize.value.set(w, h)
    hasHistory = false
    return { width: w, height: h }
  }

  function drawOcclusion(camera, level) {
    const method = ['ssao', 'hbao', 'gtao'][level - 1]
    const { samples, ...grid } = occlusion.QUALITY.medium
    const [rays, steps] = grid[method] ?? [1, 1]
    const input = {
      tDepth: surface.depthTexture,
      tNormal: surface.texture,
      unproject: camera.projectionMatrixInverse,
    }
    draw(gl, quads.occlusion, rawOcclusion, {
      ...input,
      project: camera.projectionMatrix,
      method: level - 1,
      radius: 0.9,
      samples,
      rays,
      steps,
    })
    draw(gl, quads.occlusionBlur, drawn.occlusion, {
      ...input,
      tInput: rawOcclusion.texture,
      blur: true,
      strength: 1.5,
    })
  }

  function drawScene(scene, camera, profile, { measure, inspect }) {
    const mode = profile.reflections
    const level = profile['ambient-occlusion']
    const needsSurface =
      level > 0 ||
      mode === REFLECTIONS.screen ||
      profile.volumetrics > 0 ||
      profile['depth-of-field'] > 0
    const { water, sky } = world
    const { uniforms } = water.material

    if (needsSurface) {
      measure('surface', () => {
        water.visible = sky.visible = false
        scene.overrideMaterial = normals
        gl.setRenderTarget(surface)
        gl.render(scene, camera)
        scene.overrideMaterial = null
        water.visible = sky.visible = true
      })
      inspect('surface', surface.texture, DIRECTIONS)
    }
    if (mode === REFLECTIONS.cubemap || mode === REFLECTIONS.screen) {
      world.photographSurroundings(gl, scene)
    }
    if (mode === REFLECTIONS.mirror) {
      measure('mirror', () => world.drawMirror(gl, scene, camera))
      inspect('mirror', water.getRenderTarget().texture, HDR)
    }

    if (level > 0) {
      measure('occlusion', () => drawOcclusion(camera, level))
      inspect('occlusion', drawn.occlusion.texture, CORNERS)
      shared.tOcclusion.value = drawn.occlusion.texture
    }
    uniforms.mode.value = mode === REFLECTIONS.screen && !hasHistory ? REFLECTIONS.cubemap : mode
    uniforms.tHistory.value = drawn.history.texture
    uniforms.tDepth.value = surface.depthTexture
    uniforms.project.value.copy(camera.projectionMatrix)
    uniforms.unproject.value.copy(camera.projectionMatrixInverse)
    uniforms.previousViewProjection.value.copy(previousView)
    measure('light', () => {
      gl.setRenderTarget(color)
      gl.render(scene, camera)
    })
    inspect('light', color.texture, HDR)
    shared.tOcclusion.value = white

    hasHistory = mode === REFLECTIONS.screen
    if (hasHistory) draw(gl, quads.copy, drawn.history, { image: color.texture })
    previousView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  }

  function drawFog(from, to, camera, level, time) {
    const { sun, fire } = world
    const { haze, sunLight, skyLight } = world.getTime()
    const place = { tDepth: surface.depthTexture, unproject: camera.projectionMatrixInverse }
    if (level === 1) {
      draw(gl, quads.plainFog, to, {
        ...place,
        image: from.texture,
        fogColor: haze,
        density: FOG_DENSITY,
      })
      return
    }
    const sunMap = sun.shadow.map?.depthTexture
    if (!sunMap) {
      draw(gl, quads.copy, to, { image: from.texture })
      return
    }
    draw(gl, quads.march, mist[0], {
      ...place,
      cameraWorld: camera.matrixWorld,
      steps: FOG_QUALITY[level].steps,
      density: FOG_DENSITY * 1.9,
      time,
      fogColor: fogSun
        .setFromColor(haze)
        .multiplyScalar(0.3 + skyLight * 0.12)
        .clone(),
      sunColor: fogSun.setFromColor(sun.color).multiplyScalar(sunLight * 0.13),
      sunDirection: world.getTime().sun,
      sunMap,
      sunMatrix: sun.shadow.matrix,
      firePosition: fire.position,
      fireColor: fireColor.setFromColor(fire.color).multiplyScalar(fire.intensity * 0.11),
    })
    for (const [a, b, along] of [
      [mist[0], mist[1], new Vector2(1, 0)],
      [mist[1], mist[0], new Vector2(0, 1)],
    ]) {
      draw(gl, quads.fogBlur, b, { ...place, tInput: a.texture, along })
    }
    draw(gl, quads.fogMix, to, {
      ...place,
      tColor: from.texture,
      tFog: mist[0].texture,
      mode: 2,
      only: false,
      fogColor: haze,
    })
  }

  function drawFocus(from, to, camera, level, focus) {
    const maxCoc = MAX_BLUR * size.dpr
    const [a, b] = halves
    // both steps read the picture with the size of the blur stored next to each color
    const measured = drawn.occlusion
    draw(gl, quads.coc, measured, {
      tColor: from.texture,
      tDepth: surface.depthTexture,
      near: camera.near,
      far: camera.far,
      focus,
      cocScale: LENSES[level] * size.height,
      maxCoc,
    })
    if (level === 1) {
      let source = measured
      for (const [target, x, y] of [
        [a, 2 / size.width, 0],
        [b, 0, 1 / a.height],
        [a, 2 / a.width, 0],
        [b, 0, 2 / a.height],
      ]) {
        draw(gl, quads.gaussian, target, { tInput: source.texture, step: new Vector2(x, y) })
        source = target
      }
      draw(gl, quads.gaussianMix, to, {
        tSharp: measured.texture,
        tBlurred: b.texture,
        fullBlur: 8 * size.dpr,
      })
      return
    }
    draw(gl, quads.downsample, a, { tInput: measured.texture })
    draw(gl, quads.bokeh, b, { tInput: a.texture, maxCoc: maxCoc / 2, hexagon: false })
    draw(gl, quads.bokehMix, to, { tSharp: measured.texture, tBokeh: b.texture })
  }

  function drawMotion(from, to, scene, camera, level) {
    world.water.visible = false
    motion.renderVelocity(gl, scene, camera, blur, !hadBlur)
    world.water.visible = true
    motion.renderBlur(gl, blur, { samples: BLUR_SAMPLES[level], image: from.texture })
    draw(gl, quads.copy, to, { image: blur.targets.blurred.texture })
  }

  function drawFlare(from, to) {
    const [a, b] = quarters
    draw(gl, quads.bright, a, {
      image: from.texture,
      texel: new Vector2(1 / size.width, 1 / size.height),
    })
    draw(gl, quads.ghosts, b, { image: a.texture })
    draw(gl, quads.flareBlur, a, { image: b.texture, direction: new Vector2(1 / a.width, 0) })
    draw(gl, quads.flareBlur, b, { image: a.texture, direction: new Vector2(0, 1 / a.height) })
    draw(gl, quads.flareMix, to, {
      image: from.texture,
      flare: b.texture,
      strength: 0.55,
      onlyFlare: false,
    })
  }

  // the last steps work on the finished colors at the size of the screen
  function drawScreen(profile, time) {
    const upscaled = profile.upscaling > 0
    const steps = [
      upscaled
        ? [quads.upscale, { inputSize: new Vector2(size.width, size.height) }]
        : [quads.copy, {}],
    ]
    const sharpness = [0, 0.25, 0.9][profile.sharpening]
    if (sharpness) {
      steps.push([quads.sharpen, { amount: sharpness, adaptive: true, onlyChange: false }])
    }
    if (profile['chromatic-aberration']) {
      steps.push([quads.aberration, { strength: 0.007, lens: true, samples: 8 }])
    }
    if (profile.vignette) {
      steps.push([
        quads.vignette,
        { strength: 0.62, start: 0.35, oval: true, tint: new Vector3(0, 0, 0) },
      ])
    }
    const grain = [0, 0.022, 0.05][profile['film-grain']]
    if (grain) {
      const values = { strength: grain, grain: 1.5 * size.dpr, colored: false, rate: 24 }
      steps.push([quads.grain, { ...values, frame: 0 }])
    }
    let source = toned
    steps.forEach(([pass, values], i) => {
      const target = i === steps.length - 1 ? null : screens[i % 2]
      draw(gl, pass, target, { image: source.texture, resolution: size.full, time, ...values })
      source = target
    })
  }

  // show is the step whose result goes on the screen instead of the finished picture, view a second
  // way to look at it. measure(name, work) can time each step, see createFrameTimer
  function render(scene, camera, profile, { time, focus, show, view, measure = justDo }) {
    const inspect = (step, texture, kind) => {
      if (step !== show) return
      draw(gl, quads.inspect, shown, {
        image: texture,
        kind: kind === DIRECTIONS && view === 'distance' ? DISTANCE : kind,
        tDepth: surface.depthTexture,
        unproject: camera.projectionMatrixInverse,
      })
    }
    gl.toneMappingExposure = EXPOSURES[profile.brightness]
    // once per frame is enough, the scene itself is drawn several times
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
    if (show) {
      measure('shadows', () => world.drawShadows(gl, scene))
      const map = world.sun.shadow.map?.depthTexture
      if (show === 'shadows' && map) {
        draw(gl, quads.shadowMap, shown, { map, aspect: size.full.x / size.full.y })
      }
    }
    drawScene(scene, camera, profile, { measure, inspect })

    let [picture, next] = [color, drawn.spare]
    const step = (name, work, level) => {
      if (!level) return
      measure(name, () => work(picture, next))
      ;[picture, next] = [next, picture === color ? drawn.other : picture]
      inspect(name, picture.texture, HDR)
    }
    const levels = {
      fog: profile.volumetrics,
      focus: profile['depth-of-field'],
      blur: profile['motion-blur'],
    }
    step('fog', (from, to) => drawFog(from, to, camera, levels.fog, time), levels.fog)
    step('focus', (from, to) => drawFocus(from, to, camera, levels.focus, focus), levels.focus)
    step('motion', (from, to) => drawMotion(from, to, scene, camera, levels.blur), levels.blur)
    hadBlur = levels.blur > 0
    if (profile.bloom) {
      // the glow is added on top, and a multisampled target can't be drawn over
      if (picture === color) {
        step('copy', (from, to) => draw(gl, quads.copy, to, { image: from.texture }), 1)
      }
      Object.assign(bloom, BLOOM[profile.bloom])
      measure('bloom', () => bloom.render(gl, null, picture, 0, false))
      inspect('bloom', picture.texture, HDR)
    }
    step('flare', drawFlare, profile['lens-flare'])
    measure('tone', () => output.render(gl, toned, picture))
    inspect('tone', toned.texture, FINISHED)
    measure('finish', () => drawScreen(profile, time))
    if (show && show !== 'finish') draw(gl, quads.copy, null, { image: shown.texture })
  }

  return {
    resize,
    render,
    dispose() {
      const targets = [
        ...Object.values(drawn),
        ...halves,
        ...quarters,
        ...mist,
        ...screens,
        rawOcclusion,
        toned,
        shown,
      ]
      targets.forEach((target) => target.dispose())
      surface.depthTexture.dispose()
      Object.values(quads).forEach((fsQuad) => {
        fsQuad.material.dispose()
        fsQuad.dispose()
      })
      normals.dispose()
      motion.dispose(blur)
      bloom.dispose()
      output.dispose()
      white.dispose()
    },
  }
}
