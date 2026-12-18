import {
  CHANNELS,
  LISTENING_DISTANCE,
  angleOf,
  channelsOf,
  dialogueGains,
  panGains,
} from './layouts.js'
import { LOOP, helicopterAngle } from './script.js'
import { createSounds } from './sounds.js'

const VOLUME = 0.7 // at 100%
const SMOOTHING = 0.03
const HELICOPTER_DISTANCE = 3

const toRadians = (degrees) => (degrees * Math.PI) / 180
// the listener faces -z, so straight ahead is negative z and the right is positive x
const around = (degrees, distance, height = 0) => [
  Math.sin(toRadians(degrees)) * distance,
  height,
  -Math.cos(toRadians(degrees)) * distance,
]

// The game: the helicopter and the radio are panned into up to eight channels, or in
// headphones mode filtered for each ear (HRTF). The gear: each channel either goes straight
// to one ear (headphones) or to a speaker in the room, which is recreated around you with the
// same ear filters, so on headphones you hear where every speaker stands. A channel the gear
// has no speaker for is lost, like on a setup where nothing mixes it down
export function createAudioGraph() {
  const ctx = new AudioContext()
  const sounds = createSounds(ctx)
  const start = ctx.currentTime + 0.1
  const play = (buffer) => {
    const player = new AudioBufferSourceNode(ctx, { buffer, loop: true })
    player.start(start)
    return player
  }
  const helicopter = play(sounds.helicopter)
  const radio = play(sounds.radio)

  const master = new GainNode(ctx, { gain: VOLUME })
  master.connect(ctx.destination)
  const ears = new ChannelMergerNode(ctx, { numberOfInputs: 2 })
  ears.connect(master)

  const channels = Object.fromEntries(
    CHANNELS.map((name) => {
      const sum = new GainNode(ctx)
      const meter = new AnalyserNode(ctx, { fftSize: 1024 })
      const helicopterGain = new GainNode(ctx, { gain: 0 })
      const radioGain = new GainNode(ctx, { gain: 0 })
      // the subwoofer only gets the deep end of the helicopter
      const helicopterFeed =
        name === 'LFE'
          ? helicopter.connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 120 }))
          : helicopter
      helicopterFeed.connect(helicopterGain).connect(sum)
      radio.connect(radioGain).connect(sum)
      sum.connect(meter)

      const toEar = new GainNode(ctx, { gain: 0 })
      if (name === 'L' || name === 'R') sum.connect(toEar).connect(ears, 0, name === 'L' ? 0 : 1)
      const toSpeaker = new GainNode(ctx, { gain: 0 })
      const speaker = new PannerNode(ctx, {
        panningModel: 'HRTF',
        distanceModel: 'inverse',
        refDistance: LISTENING_DISTANCE,
      })
      sum.connect(toSpeaker).connect(speaker).connect(master)
      return [name, { sum, helicopterGain, radioGain, meter, toEar, toSpeaker, speaker }]
    }),
  )

  // headphones mode: the game's own ear filters, straight into the left and right channels
  const binaural = new GainNode(ctx, { gain: 0 })
  const headphonePanner = new PannerNode(ctx, {
    panningModel: 'HRTF',
    distanceModel: 'inverse',
    refDistance: HELICOPTER_DISTANCE,
  })
  const splitter = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 })
  helicopter.connect(binaural).connect(headphonePanner).connect(splitter)
  splitter.connect(channels.L.sum, 0)
  splitter.connect(channels.R.sum, 1)

  let game = null
  const now = () => ctx.currentTime
  const set = (param, value) => param.setTargetAtTime(value, now(), SMOOTHING)

  return {
    time() {
      return (((ctx.currentTime - start) % LOOP) + LOOP) % LOOP
    },

    // what the game sends out: 'headphones', 'stereo', 'surround5' or 'surround7'
    setGame(setup) {
      game = setup
      const sent = channelsOf(setup)
      const voice = dialogueGains(setup)
      for (const name of CHANNELS) set(channels[name].radioGain.gain, voice[name] ?? 0)
      set(binaural.gain, setup === 'headphones' ? 1 : 0)
      set(channels.LFE.helicopterGain.gain, sent.includes('LFE') ? 0.8 : 0)
      this.update()
    },

    // what plays it: the same four choices
    setGear(setup) {
      const playable = channelsOf(setup)
      for (const name of CHANNELS) {
        const channel = channels[name]
        const onSpeaker = setup !== 'headphones' && playable.includes(name)
        set(channel.toEar.gain, setup === 'headphones' && playable.includes(name) ? 1 : 0)
        set(channel.toSpeaker.gain, onSpeaker ? 1 : 0)
        if (onSpeaker) {
          const [x, y, z] = around(angleOf(setup, name), LISTENING_DISTANCE)
          channel.speaker.positionX.value = x
          channel.speaker.positionY.value = y
          channel.speaker.positionZ.value = z
        }
      }
    },

    // moves the helicopter along its circle; called every frame
    update() {
      const angle = helicopterAngle(this.time())
      const gains = panGains(game, angle)
      for (const name of CHANNELS) {
        if (name !== 'LFE') set(channels[name].helicopterGain.gain, gains[name] ?? 0)
      }
      const [x, y, z] = around(angle, HELICOPTER_DISTANCE, 1)
      set(headphonePanner.positionX, x)
      set(headphonePanner.positionY, y)
      set(headphonePanner.positionZ, z)
    },

    setVolume(level) {
      set(master.gain, VOLUME * level)
    },

    // each channel the game sends, in dB
    levels() {
      const samples = new Float32Array(1024)
      return Object.fromEntries(
        CHANNELS.map((name) => {
          channels[name].meter.getFloatTimeDomainData(samples)
          let sum = 0
          for (const value of samples) sum += value * value
          return [name, 10 * Math.log10(sum / samples.length + 1e-10)]
        }),
      )
    },

    setPlaying(playing) {
      return playing ? ctx.resume() : ctx.suspend()
    },

    close() {
      return ctx.close()
    },
  }
}
