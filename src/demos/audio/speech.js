import { lowPass, random } from './synth.js'

const VOWELS = ['a', 'e', 'i', 'o', 'u']

// syllables of made-up speech: when each starts, how long it is, its vowel and whether it opens
// with a hissing consonant. Short pauses split it into words
export function layoutLine({ seed, syllables }) {
  const next = random(seed)
  const list = []
  let time = 0
  for (let i = 0; i < syllables; i++) {
    const length = 0.15 + Math.abs(next()) * 0.09
    list.push({
      start: time,
      length,
      vowel: VOWELS[Math.floor(Math.abs(next()) * VOWELS.length)],
      hiss: Math.abs(next()) > 0.55,
    })
    time += length + (Math.abs(next()) > 0.7 ? 0.08 : 0)
  }
  return { syllables: list, length: time }
}

// the first three resonances of the mouth (formants) for each vowel, in Hz
const FORMANTS = {
  a: [730, 1090, 2440],
  e: [530, 1840, 2480],
  i: [300, 2200, 2900],
  o: [570, 840, 2410],
  u: [320, 900, 2300],
}
const FORMANT_GAINS = [1, 0.6, 0.25]
const FORMANT_WIDTHS = [90, 110, 170]
const BLOCK = 32 // samples between updates of the harmonic levels; cheaper and still smooth

// a voice: a buzz of harmonics at the speaking pitch, each harmonic as loud as the vowel's
// formants let it be. The pitch drifts down over the sentence, like it does in real speech
export function speak(data, rate, offset, line) {
  const { syllables, length } = layoutLine(line)
  const noise = random(line.seed + 100)
  const hissBody = lowPass(0.15)
  const formants = [...FORMANTS[syllables[0].vowel]]
  let phase = 0
  let amps = []
  for (let i = 0; i < length * rate; i++) {
    const t = i / rate
    const index = syllables.findLastIndex((s) => s.start <= t)
    const syllable = syllables[index]
    const into = t - syllable.start
    const pitch =
      (line.pitch ?? 125) * (1 + 0.1 * Math.sin(t * 4.4 + line.seed)) * (1 - (0.15 * t) / length)
    phase += (2 * Math.PI * pitch) / rate

    if (i % BLOCK === 0) {
      // glide towards this syllable's vowel instead of jumping
      const target = FORMANTS[syllable.vowel]
      for (let f = 0; f < 3; f++) formants[f] += (target[f] - formants[f]) * 0.35
      amps = []
      for (let k = 1; k * pitch < 3800; k++) {
        let amp = 0
        for (let f = 0; f < 3; f++) {
          amp += FORMANT_GAINS[f] / (1 + ((k * pitch - formants[f]) / FORMANT_WIDTHS[f]) ** 2)
        }
        amps.push(amp / k)
      }
    }

    let voice = 0
    for (let k = 0; k < amps.length; k++) voice += amps[k] * Math.sin((k + 1) * phase)
    const envelope =
      into > syllable.length
        ? 0
        : Math.min(1, into / 0.03) * Math.min(1, (syllable.length - into) / 0.05)
    const raw = noise()
    const hiss = syllable.hiss && into < 0.05 ? (raw - hissBody(raw)) * 0.5 : 0
    data[offset + i] += voice * envelope * (into < 0.04 && syllable.hiss ? 0.3 : 1) + hiss
  }
}
