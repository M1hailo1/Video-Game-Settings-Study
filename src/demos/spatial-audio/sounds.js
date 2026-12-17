// every sound is a short mono loop drawn sample by sample, so nothing has to be downloaded.
// loop lengths hold a whole number of cycles of every tone, so the loops have no click at the seam

function random(seed) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return (state / 2147483647) * 2 - 1
  }
}

function normalize(data, peak = 0.8) {
  let max = 0
  for (const value of data) max = Math.max(max, Math.abs(value))
  if (max > 0) for (let i = 0; i < data.length; i++) data[i] *= peak / max
}

function render(ctx, seconds, draw) {
  const buffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * seconds), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  draw(data, ctx.sampleRate)
  normalize(data)
  return buffer
}

// a one-pole low-pass; 'amount' near 0 removes more of the highs
function lowPass(amount) {
  let last = 0
  return (value) => {
    last += amount * (value - last)
    return last
  }
}

// two rotors at slightly different speeds beat against each other, plus air noise.
// the noise matters: a wide range of frequencies is what lets the ears tell directions apart
function drone(ctx) {
  return render(ctx, 2, (data, rate) => {
    const noise = random(3)
    const air = lowPass(0.25)
    for (let i = 0; i < data.length; i++) {
      const t = i / rate
      let tone = 0
      for (let n = 1; n <= 14; n++) {
        tone += Math.sin(2 * Math.PI * 120 * n * t) / n
        tone += (0.7 * Math.sin(2 * Math.PI * 126 * n * t)) / n
      }
      const flutter = 1 + 0.35 * Math.sin(2 * Math.PI * 40 * t)
      data[i] = tone * 0.25 * flutter + air(noise()) * 1.4 * flutter
    }
  })
}

// two steps per loop: a low thump and a short crunch of noise
function footsteps(ctx) {
  return render(ctx, 1.1, (data, rate) => {
    const noise = random(11)
    const crunch = lowPass(0.35)
    for (const [start, pitch] of [
      [0.02, 1],
      [0.57, 0.9],
    ]) {
      const from = Math.round(start * rate)
      for (let i = 0; i < rate * 0.25; i++) {
        const t = i / rate
        const thump = Math.sin(2 * Math.PI * 70 * pitch * t) * Math.exp(-t * 30)
        const grit = crunch(noise()) * Math.exp(-t * 18) * (1 + 0.5 * noise())
        data[from + i] += thump * 0.8 + grit * 1.6
      }
    }
  })
}

// tick and tock: a click of noise and a short metallic ring, at two pitches
function clock(ctx) {
  return render(ctx, 1, (data, rate) => {
    const noise = random(5)
    for (const [start, ring] of [
      [0, 3200],
      [0.5, 2500],
    ]) {
      const from = Math.round(start * rate)
      const body = lowPass(0.6)
      for (let i = 0; i < rate * 0.06; i++) {
        const t = i / rate
        const click = (noise() - body(noise())) * Math.exp(-t * 900)
        const tone = Math.sin(2 * Math.PI * ring * t) * Math.exp(-t * 90) * 0.5
        data[from + i] += click + tone
      }
    }
  })
}

export const SOUNDS = { drone, footsteps, clock }
