import { speak } from '../audio/speech.js'
import { lowPass, random, render, seamless } from '../audio/synth.js'
import { HAMMER_HITS, HAMMER_LOOP, LINES, LOOP, MUSIC_LOOP } from './script.js'

function dialogue(ctx) {
  return render(ctx, LOOP, (data, rate) => {
    for (const line of LINES) speak(data, rate, Math.round(line.at * rate), line)
  })
}

// Karplus-Strong: a burst of noise circulating in a short delay line, averaged a little on
// every pass, sounds like a plucked string. Tails that run past the end wrap to the start
function pluck(data, rate, start, frequency, gain) {
  const period = Math.round(rate / frequency)
  const noise = random(Math.round(frequency * 10 + start * 100))
  const soft = lowPass(0.5)
  const string = Float32Array.from({ length: period }, () => soft(noise()))
  const from = Math.round(start * rate)
  for (let i = 0; i < rate * 2.5; i++) {
    const at = i % period
    const value = string[at]
    string[at] = (value + string[(at + 1) % period]) * 0.5 * 0.998
    data[(from + i) % data.length] += value * gain
  }
}

const NOTE = (semitones) => 220 * 2 ** (semitones / 12) // semitones from A3
// A minor, F, C, G: a bar each, played as an arpeggio over a bass note
const CHORDS = [
  [-12, [0, 3, 7]],
  [-16, [-4, 0, 3]],
  [-9, [3, 7, 10]],
  [-14, [-2, 2, 5]],
]
const PATTERN = [0, 2, 1, 2, 0, 2, 1, 2]

function music(ctx) {
  return render(ctx, MUSIC_LOOP, (data, rate) => {
    const bar = MUSIC_LOOP / CHORDS.length
    CHORDS.forEach(([bass, chord], b) => {
      pluck(data, rate, b * bar, NOTE(bass), 1)
      pluck(data, rate, b * bar + bar / 2, NOTE(bass), 0.7)
      PATTERN.forEach((note, n) => {
        const octave = n === 4 ? 12 : 0
        pluck(data, rate, b * bar + (n * bar) / PATTERN.length, NOTE(chord[note] + octave), 0.55)
      })
    })
  })
}

// a hammer on an anvil: a few out-of-tune partials ringing out, like any struck metal
const PARTIALS = [
  [523, 1, 9],
  [1247, 0.6, 12],
  [2093, 0.4, 16],
  [3311, 0.25, 22],
]

function hammer(ctx) {
  return render(ctx, HAMMER_LOOP, (data, rate) => {
    const noise = random(4)
    HAMMER_HITS.forEach((hit, n) => {
      const from = Math.round(hit * rate)
      const strength = n % 2 ? 0.75 : 1
      for (let i = 0; i < rate * 0.8; i++) {
        const t = i / rate
        let ring = 0
        for (const [frequency, gain, decay] of PARTIALS) {
          ring += gain * Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t * decay)
        }
        const thump = Math.sin(2 * Math.PI * 90 * t) * Math.exp(-t * 40)
        const knock = noise() * Math.exp(-t * 150)
        data[(from + i) % data.length] += strength * (ring * 0.5 + thump * 0.6 + knock * 0.5)
      }
    })
  })
}

// splashing water: noise without the lows, swelling and fading at random
function fountain(ctx) {
  return seamless(
    ctx,
    render(ctx, 5.5, (data) => {
      const noise = random(31)
      const body = lowPass(0.04)
      const soft = lowPass(0.5)
      const swell = lowPass(0.0004)
      for (let i = 0; i < data.length; i++) {
        const raw = noise()
        data[i] = soft(raw - body(raw)) * (0.7 + 12 * Math.abs(swell(noise())))
      }
    }),
  )
}

export function createSounds(ctx) {
  return {
    dialogue: dialogue(ctx),
    music: music(ctx),
    hammer: hammer(ctx),
    fountain: fountain(ctx),
  }
}
