import { lowPass, random, render, seamless } from '../audio/synth.js'

// a smooth bump from 0 to 1 and back over 'length' seconds
const bump = (t, length) => (t < 0 || t > length ? 0 : Math.sin((Math.PI * t) / length) ** 2)

// breath noise with the lows and the hiss filtered out, shaped into syllables
function whisper(ctx, seed, syllables, tone) {
  const length = syllables.reduce((end, [start, size]) => Math.max(end, start + size), 0) + 0.1
  return render(ctx, length, (data, rate) => {
    const noise = random(seed)
    const body = lowPass(0.04)
    const soft = lowPass(tone)
    for (let i = 0; i < data.length; i++) {
      const t = i / rate
      const raw = noise()
      const breath = soft(raw - body(raw))
      let envelope = 0
      for (const [start, size] of syllables) envelope += bump(t - start, size)
      // a slow wobble, like the mouth changing shape between sounds
      data[i] = breath * envelope * (1 + 0.4 * Math.sin(2 * Math.PI * 7 * t))
    }
  })
}

function syllables(seed, count, pace) {
  const next = random(seed)
  let time = 0.05
  return Array.from({ length: count }, () => {
    const size = pace * (0.8 + 0.4 * Math.abs(next()))
    const start = time
    time += size * 0.85 + (Math.abs(next()) > 0.8 ? 0.15 : 0)
    return [start, size]
  })
}

// a quick crack, a falling low thump and a long rumble
function explosion(ctx, seed) {
  return render(ctx, 3.5, (data, rate) => {
    const noise = random(seed)
    const rumble = lowPass(0.012)
    const crack = lowPass(0.3)
    let phase = 0
    for (let i = 0; i < data.length; i++) {
      const t = i / rate
      phase += (2 * Math.PI * (30 + 40 * Math.exp(-t * 6))) / rate
      const attack = Math.min(1, t / 0.008)
      const thump = Math.sin(phase) * Math.exp(-t * 3.5)
      const roar = rumble(noise()) * 9 * Math.exp(-t * 1.1)
      const snap = crack(noise()) * Math.exp(-t * 30)
      data[i] = attack * (thump * 0.9 + roar + snap * 0.8)
    }
  })
}

// a burst of shots, each with a fainter echo off the hills
function gunfire(ctx, seed) {
  return render(ctx, 1.8, (data, rate) => {
    const noise = random(seed)
    const shots = Array.from({ length: 7 }, (_, i) => i * 0.11 + Math.abs(noise()) * 0.03)
    const add = (start, gain, dull) => {
      const crack = lowPass(dull)
      const from = Math.round(start * rate)
      for (let i = 0; i < rate * 0.25 && from + i < data.length; i++) {
        const t = i / rate
        const bang =
          crack(noise()) * Math.exp(-t * 35) + Math.sin(2 * Math.PI * 140 * t) * Math.exp(-t * 50)
        data[from + i] += bang * gain
      }
    }
    for (const shot of shots) {
      add(shot, 1, 0.45)
      add(shot + 0.3, 0.22, 0.12)
    }
  })
}

// low wind, looped without a seam
function wind(ctx) {
  return seamless(
    ctx,
    render(ctx, 6.5, (data, rate) => {
      const noise = random(21)
      const low = lowPass(0.006)
      for (let i = 0; i < data.length; i++) {
        const t = i / rate
        data[i] = low(noise()) * (1 + 0.5 * Math.sin(2 * Math.PI * 0.3 * t))
      }
    }),
  )
}

export function createSounds(ctx) {
  return {
    whisper: [
      whisper(ctx, 7, syllables(7, 7, 0.2), 0.5),
      whisper(ctx, 13, syllables(13, 9, 0.17), 0.35),
      whisper(ctx, 17, syllables(17, 5, 0.22), 0.5),
      whisper(ctx, 29, syllables(29, 7, 0.18), 0.35),
    ],
    explosion: [explosion(ctx, 3), explosion(ctx, 9)],
    gunfire: [gunfire(ctx, 5)],
    wind: wind(ctx),
  }
}
