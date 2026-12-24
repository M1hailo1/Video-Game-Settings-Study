// each level is half the size of the one before, down to a single texel
export function buildMips(pixels, width, height) {
  const chain = [{ data: pixels, width, height }]
  while (width > 1 || height > 1) {
    const from = chain.at(-1)
    width = Math.max(1, width >> 1)
    height = Math.max(1, height >> 1)
    const data = new Uint8Array(width * height * 4)
    const stepX = from.width > 1 ? 4 : 0
    const stepY = from.height > 1 ? from.width * 4 : 0
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const source = (y * 2 * from.width * (stepY ? 1 : 0) + x * (stepX ? 2 : 0)) * 4
        const target = (y * width + x) * 4
        for (let c = 0; c < 4; c++) {
          const at = source + c
          const sum =
            from.data[at] +
            from.data[at + stepX] +
            from.data[at + stepY] +
            from.data[at + stepX + stepY]
          data[target + c] = (sum + 2) >> 2
        }
      }
    }
    chain.push({ data, width, height })
  }
  return chain
}

const to565 = (r, g, b) =>
  (Math.round((r * 31) / 255) << 11) |
  (Math.round((g * 63) / 255) << 5) |
  Math.round((b * 31) / 255)

const clamp = (value) => Math.min(255, Math.max(0, value))

// BC1: every 4 × 4 block becomes two 16-bit colours and sixteen 2-bit steps between them, 8 bytes in all
export function compressBC1({ data, width, height }) {
  const across = Math.ceil(width / 4)
  const down = Math.ceil(height / 4)
  const out = new Uint8Array(across * down * 8)
  const block = new Float32Array(48)
  const low = [0, 0, 0]
  const high = [0, 0, 0]

  for (let by = 0; by < down; by++) {
    for (let bx = 0; bx < across; bx++) {
      low.fill(255)
      high.fill(0)
      for (let i = 0; i < 16; i++) {
        const x = Math.min(width - 1, bx * 4 + (i & 3))
        const y = Math.min(height - 1, by * 4 + (i >> 2))
        const at = (y * width + x) * 4
        for (let c = 0; c < 3; c++) {
          const value = data[at + c]
          block[i * 3 + c] = value
          if (value < low[c]) low[c] = value
          if (value > high[c]) high[c] = value
        }
      }

      // the box has four diagonals: follow the one along which the colours really change
      const middle = [0, 1, 2].map((c) => (low[c] + high[c]) / 2)
      let red = 0
      let blue = 0
      for (let i = 0; i < 16; i++) {
        const green = block[i * 3 + 1] - middle[1]
        red += (block[i * 3] - middle[0]) * green
        blue += (block[i * 3 + 2] - middle[2]) * green
      }
      if (red < 0) [low[0], high[0]] = [high[0], low[0]]
      if (blue < 0) [low[2], high[2]] = [high[2], low[2]]

      // pulled in a little, because most texels sit away from the extremes
      const inset = [0, 1, 2].map((c) => (high[c] - low[c]) / 16)
      let first = to565(...high.map((value, c) => clamp(value - inset[c])))
      let second = to565(...low.map((value, c) => clamp(value + inset[c])))
      // the order of the two colours picks the mode, and the larger one first means four steps
      const swapped = first < second
      if (swapped) [first, second] = [second, first]

      const from = swapped ? high : low
      const to = swapped ? low : high
      const axis = to.map((value, c) => value - from[c])
      const length = axis[0] ** 2 + axis[1] ** 2 + axis[2] ** 2
      let bits = 0
      if (first !== second && length > 0) {
        for (let i = 0; i < 16; i++) {
          let along = 0
          for (let c = 0; c < 3; c++) along += (block[i * 3 + c] - from[c]) * axis[c]
          const step = Math.round(clamp((along / length) * 255) / 85)
          bits |= [1, 3, 2, 0][step] << (i * 2)
        }
      }

      const at = (by * across + bx) * 8
      out[at] = first & 255
      out[at + 1] = first >> 8
      out[at + 2] = second & 255
      out[at + 3] = second >> 8
      for (let i = 0; i < 4; i++) out[at + 4 + i] = (bits >>> (i * 8)) & 255
    }
  }
  return { data: out, width, height }
}
