import { SOUNDS } from './sounds.js'

const VOLUME = 0.6 // at 100%
const SMOOTHING = 0.02 // seconds, avoids zipper noise when positions jump between frames

// source → panner → mix → speakers, with the mix also split into two meters, one per ear.
// mono squeezes the mix into one channel, which is then played equally on both sides
export function createAudioGraph() {
  const ctx = new AudioContext()
  const panner = new PannerNode(ctx, {
    distanceModel: 'inverse',
    refDistance: 1.5,
    rolloffFactor: 1,
  })
  const mix = new GainNode(ctx)
  // back to two channels (a mono mix lands equally on both), so each meter really hears one ear
  const stereo = new GainNode(ctx, {
    channelCount: 2,
    channelCountMode: 'explicit',
    channelInterpretation: 'speakers',
  })
  const master = new GainNode(ctx, { gain: VOLUME })
  const splitter = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 })
  const ears = [0, 1].map(() => new AnalyserNode(ctx, { fftSize: 1024 }))

  panner.connect(mix).connect(stereo).connect(master).connect(ctx.destination)
  stereo.connect(splitter)
  ears.forEach((ear, i) => splitter.connect(ear, i))

  const buffers = {}
  let source = null

  return {
    ctx,
    ears,
    samples: new Float32Array(1024),

    setSound(name) {
      buffers[name] ??= SOUNDS[name](ctx)
      source?.stop()
      source = new AudioBufferSourceNode(ctx, { buffer: buffers[name], loop: true })
      source.connect(panner)
      source.start()
    },

    // mono, stereo (equal-power panning, the usual "off") or hrtf
    setMode(mode) {
      panner.panningModel = mode === 'hrtf' ? 'HRTF' : 'equalpower'
      mix.channelCount = mode === 'mono' ? 1 : 2
      mix.channelCountMode = mode === 'mono' ? 'explicit' : 'max'
    },

    setVolume(level) {
      master.gain.setTargetAtTime(VOLUME * level, ctx.currentTime, SMOOTHING)
    },

    setFalloff(on) {
      panner.rolloffFactor = on ? 1 : 0
    },

    setPositions(source, head, forward) {
      const now = ctx.currentTime
      const set = (param, value) => param.setTargetAtTime(value, now, SMOOTHING)
      set(panner.positionX, source.x)
      set(panner.positionY, source.y)
      set(panner.positionZ, source.z)
      const { listener } = ctx
      // Firefox only has the older setPosition / setOrientation methods
      if (listener.positionX) {
        set(listener.positionX, head.x)
        set(listener.positionY, head.y)
        set(listener.positionZ, head.z)
        set(listener.forwardX, forward.x)
        set(listener.forwardY, forward.y)
        set(listener.forwardZ, forward.z)
        listener.upX.value = 0
        listener.upY.value = 1
        listener.upZ.value = 0
      } else {
        listener.setPosition(head.x, head.y, head.z)
        listener.setOrientation(forward.x, forward.y, forward.z, 0, 1, 0)
      }
    },

    // loudness reaching each ear in decibels
    levels() {
      return ears.map((ear) => {
        ear.getFloatTimeDomainData(this.samples)
        let sum = 0
        for (const value of this.samples) sum += value * value
        return 10 * Math.log10(sum / this.samples.length + 1e-10)
      })
    },

    setPlaying(playing) {
      return playing ? ctx.resume() : ctx.suspend()
    },

    close() {
      source?.stop()
      return ctx.close()
    },
  }
}
