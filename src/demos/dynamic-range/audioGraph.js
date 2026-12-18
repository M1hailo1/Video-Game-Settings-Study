import { createSounds } from './sounds.js'
import { EVENTS, LOOP, SPEAKERS } from './timeline.js'

const LOOKAHEAD = 0.3 // seconds of events scheduled ahead, so a slow frame never delays a sound
const WIND = 0.012

// makeup lifts everything back up after the compressor has pulled the loud parts down
// (the browser's compressor already adds some on its own). Measured gap between the
// whispers and the explosions: wide ~30 dB, medium ~15 dB, night ~8 dB
export const PRESETS = {
  wide: null,
  medium: { threshold: -36, knee: 12, ratio: 3, attack: 0.01, release: 0.3, makeup: 1.2 },
  night: { threshold: -40, knee: 6, ratio: 5, attack: 0.003, release: 0.25, makeup: 1.5 },
}

// every sound → mix → (straight through for wide, or compressor → makeup → limiter)
// → meter → volume → speakers, with a second meter on the mix to show the level before
export function createAudioGraph() {
  const ctx = new AudioContext()
  const sounds = createSounds(ctx)
  const mix = new GainNode(ctx)
  const direct = new GainNode(ctx)
  const compressor = new DynamicsCompressorNode(ctx)
  const makeup = new GainNode(ctx, { gain: 0 })
  // catches the few peaks the compressor lets through while it reacts
  const limiter = new DynamicsCompressorNode(ctx, {
    threshold: -3,
    knee: 0,
    ratio: 20,
    attack: 0.001,
    release: 0.1,
  })
  const output = new GainNode(ctx)
  const volume = new GainNode(ctx)
  const before = new AnalyserNode(ctx, { fftSize: 2048 })
  const after = new AnalyserNode(ctx, { fftSize: 2048 })

  mix.connect(direct).connect(output)
  mix.connect(compressor).connect(makeup).connect(limiter).connect(output)
  mix.connect(before)
  output.connect(after)
  output.connect(volume).connect(ctx.destination)

  const windSource = new AudioBufferSourceNode(ctx, { buffer: sounds.wind, loop: true })
  windSource.connect(new GainNode(ctx, { gain: WIND })).connect(mix)
  windSource.start()

  const start = ctx.currentTime + 0.1
  let next = 0 // index of the next event to schedule, counted across loops
  const samples = new Float32Array(2048)

  const play = (event, when) => {
    const source = new AudioBufferSourceNode(ctx, { buffer: sounds[event.type][event.sound] })
    const gain = new GainNode(ctx, { gain: event.gain })
    const pan = new StereoPannerNode(ctx, {
      pan: event.position
        ? Math.max(-0.8, Math.min(0.8, event.position[0] / 40))
        : SPEAKERS[event.speaker].pan,
    })
    source.connect(gain).connect(pan).connect(mix)
    source.start(when)
  }

  const rms = (analyser) => {
    analyser.getFloatTimeDomainData(samples)
    let sum = 0
    for (const value of samples) sum += value * value
    return 10 * Math.log10(sum / samples.length + 1e-10)
  }

  return {
    // where in the loop the listener is right now
    time() {
      return (((ctx.currentTime - start) % LOOP) + LOOP) % LOOP
    },

    // queues the events that start within the lookahead
    update() {
      for (;;) {
        const lap = Math.floor(next / EVENTS.length)
        const event = EVENTS[next % EVENTS.length]
        const when = start + lap * LOOP + event.at
        if (when > ctx.currentTime + LOOKAHEAD) break
        if (when >= ctx.currentTime - 0.05) play(event, when)
        next++
      }
    },

    setPreset(name) {
      const preset = PRESETS[name]
      const now = ctx.currentTime
      direct.gain.setTargetAtTime(preset ? 0 : 1, now, 0.02)
      makeup.gain.setTargetAtTime(preset ? preset.makeup : 0, now, 0.02)
      if (!preset) return
      for (const key of ['threshold', 'knee', 'ratio', 'attack', 'release']) {
        compressor[key].setValueAtTime(preset[key], now)
      }
    },

    setVolume(level) {
      volume.gain.setTargetAtTime(level, ctx.currentTime, 0.02)
    },

    // loudness before and after compression in dB, and how much the compressor is pulling down
    levels() {
      return { before: rms(before), after: rms(after), reduction: compressor.reduction }
    },

    setPlaying(playing) {
      return playing ? ctx.resume() : ctx.suspend()
    },

    close() {
      return ctx.close()
    },
  }
}
