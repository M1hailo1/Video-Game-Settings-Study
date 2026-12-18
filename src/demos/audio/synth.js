// every sound is drawn sample by sample, so nothing has to be downloaded

export function random(seed) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return (state / 2147483647) * 2 - 1
  }
}

export function normalize(data, peak = 0.8) {
  let max = 0
  for (const value of data) max = Math.max(max, Math.abs(value))
  if (max > 0) for (let i = 0; i < data.length; i++) data[i] *= peak / max
}

export function render(ctx, seconds, draw) {
  const buffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * seconds), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  draw(data, ctx.sampleRate)
  normalize(data)
  return buffer
}

// a one-pole low-pass; 'amount' near 0 removes more of the highs
export function lowPass(amount) {
  let last = 0
  return (value) => {
    last += amount * (value - last)
    return last
  }
}

// fades the last 'fade' seconds into the start and cuts them off, so noise loops without a click
export function seamless(ctx, buffer, fade = 0.5) {
  const data = buffer.getChannelData(0)
  const overlap = Math.round(ctx.sampleRate * fade)
  const length = data.length - overlap
  for (let i = 0; i < overlap; i++) {
    const mix = i / overlap
    data[i] = data[i] * mix + data[length + i] * (1 - mix)
  }
  const looped = ctx.createBuffer(1, length, ctx.sampleRate)
  looped.copyToChannel(data.subarray(0, length), 0)
  return looped
}
