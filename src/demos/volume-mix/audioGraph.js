import { createSounds } from './sounds.js'
import { LOOP } from './script.js'

export const CHANNELS = ['music', 'effects', 'dialogue']
export const CHANNEL_COLORS = { music: '#b794f4', effects: '#f0a04b', dialogue: '#4fd1c5' }

// how loud each sound is before the sliders, so that at 100% the three channels sit
// at about the same level and the sliders alone decide the balance
const SOURCES = [
  { sound: 'music', channel: 'music', gain: 0.6 },
  { sound: 'hammer', channel: 'effects', gain: 0.63 },
  { sound: 'fountain', channel: 'effects', gain: 0.19 },
  { sound: 'dialogue', channel: 'dialogue', gain: 0.6 },
]

// sliders are drawn in steps of loudness, not of signal strength: squaring makes 50% about
// 12 dB quieter, which sounds like "half", where a straight line would barely change at the top
export const sliderGain = (percent) => (percent / 100) ** 2

export function createAudioGraph() {
  const ctx = new AudioContext()
  const sounds = createSounds(ctx)
  const master = new GainNode(ctx)
  const masterMeter = new AnalyserNode(ctx, { fftSize: 2048 })
  master.connect(masterMeter)
  master.connect(ctx.destination)

  const channels = Object.fromEntries(
    CHANNELS.map((name) => {
      const gain = new GainNode(ctx)
      const meter = new AnalyserNode(ctx, { fftSize: 2048 })
      gain.connect(meter)
      gain.connect(master)
      return [name, { gain, meter }]
    }),
  )

  const start = ctx.currentTime + 0.1
  for (const source of SOURCES) {
    const player = new AudioBufferSourceNode(ctx, { buffer: sounds[source.sound], loop: true })
    player.connect(new GainNode(ctx, { gain: source.gain })).connect(channels[source.channel].gain)
    player.start(start)
  }

  const samples = new Float32Array(2048)
  const rms = (analyser) => {
    analyser.getFloatTimeDomainData(samples)
    let sum = 0
    for (const value of samples) sum += value * value
    return 10 * Math.log10(sum / samples.length + 1e-10)
  }

  return {
    // seconds into the dialogue loop; the shorter loops divide it, so it times them all
    time() {
      return (((ctx.currentTime - start) % LOOP) + LOOP) % LOOP
    },

    // percent 0-100 for 'master' or a channel
    setLevel(name, percent) {
      const node = name === 'master' ? master : channels[name].gain
      node.gain.setTargetAtTime(sliderGain(percent), ctx.currentTime, 0.02)
    },

    // each channel's level after its slider, and the master after everything, in dB
    levels() {
      return {
        ...Object.fromEntries(CHANNELS.map((name) => [name, rms(channels[name].meter)])),
        master: rms(masterMeter),
      }
    },

    setPlaying(playing) {
      return playing ? ctx.resume() : ctx.suspend()
    },

    close() {
      return ctx.close()
    },
  }
}
