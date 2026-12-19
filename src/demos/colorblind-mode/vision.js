// everything here works on linear RGB, matrices are written row by row
const IDENTITY = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]

// how the picture looks with one kind of cone missing (Machado, Oliveira and Fernandes, 2009)
const MISSING_CONE = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
}

// where the filter moves the part of the color that the eye can't see
const RED_GREEN_SHIFT = [
  [0, 0, 0],
  [0.7, 1, 0],
  [0.7, 0, 1],
]
const BLUE_SHIFT = [
  [1, 0, 0.7],
  [0, 1, 0.7],
  [0, 0, 0],
]

export const TYPES = ['protanopia', 'deuteranopia', 'tritanopia']

// colors that mean something and must not be mixed up
export const PAIRS = [
  { id: 'teams', colors: ['ally', 'enemy'] },
  { id: 'zones', colors: ['heal', 'danger'] },
  { id: 'uncommonLegendary', colors: ['uncommon', 'legendary'] },
  { id: 'rareEpic', colors: ['rare', 'epic'] },
  { id: 'uncommonRare', colors: ['uncommon', 'rare'] },
]

const DEFAULT_COLORS = {
  ally: '#4caf3f',
  enemy: '#d9482f',
  heal: '#58c23c',
  danger: '#e8562e',
  uncommon: '#5fbf3a',
  rare: '#2f76e6',
  epic: '#c552dc',
  legendary: '#f08a1c',
}
const RED_GREEN_COLORS = {
  ally: '#2f7de0',
  enemy: '#ffa01f',
  heal: '#3f9bff',
  danger: '#ffb400',
  uncommon: '#bfe8ff',
  rare: '#2f7de0',
  epic: '#4c1f66',
  legendary: '#ffb400',
}
const COLORS = {
  off: DEFAULT_COLORS,
  protanopia: RED_GREEN_COLORS,
  deuteranopia: RED_GREEN_COLORS,
  tritanopia: {
    ally: '#17b3b8',
    enemy: '#d9302f',
    heal: '#2fd0d0',
    danger: '#ee3b3b',
    uncommon: '#c8f5ee',
    rare: '#14969c',
    epic: '#7a1f4a',
    legendary: '#ff6a5a',
  },
}

function multiply(a, b) {
  return a.map((row) => b[0].map((_, col) => row.reduce((sum, v, i) => sum + v * b[i][col], 0)))
}

function combine(a, b, scale) {
  return a.map((row, i) => row.map((value, j) => value + b[i][j] * scale))
}

export function visionMatrix(type, strength = 1) {
  if (type === 'normal') return IDENTITY
  return combine(combine(IDENTITY, IDENTITY, -strength), MISSING_CONE[type], strength)
}

// "daltonization": take what is lost to the eye and add it to the colors it can still see
export function filterMatrix(mode, method) {
  if (mode === 'off' || method !== 'filter') return IDENTITY
  const lost = combine(IDENTITY, MISSING_CONE[mode], -1)
  const shift = mode === 'tritanopia' ? BLUE_SHIFT : RED_GREEN_SHIFT
  return combine(IDENTITY, multiply(shift, lost), 1)
}

export function gameColors(mode, method) {
  return method === 'colors' ? COLORS[mode] : DEFAULT_COLORS
}

const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const toSrgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)
const clamp = (v) => Math.min(1, Math.max(0, v))

function parse(hex) {
  return [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255))
}

function apply(matrix, color) {
  return matrix.map((row) => clamp(row.reduce((sum, v, i) => sum + v * color[i], 0)))
}

function toCss(color) {
  return `rgb(${color.map((v) => Math.round(toSrgb(v) * 255)).join(' ')})`
}

// OKLab, where equal distances look about equally different
function toOklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

// the same two steps as the shader: first the game's filter, then the player's eyes
function seen(hex, filter, vision) {
  return apply(vision, apply(filter, parse(hex)))
}

export function seenColor(hex, filter, vision) {
  return toCss(seen(hex, filter, vision))
}

export function comparePairs({ mode, method, vision, strength }) {
  const colors = gameColors(mode, method)
  const filter = filterMatrix(mode, method)
  const eyes = visionMatrix(vision, strength)
  return PAIRS.map(({ id, colors: names }) => {
    const both = names.map((name) => seen(colors[name], filter, eyes))
    const [a, b] = both.map(toOklab)
    const difference = Math.round(Math.hypot(...a.map((v, i) => v - b[i])) * 100)
    return { id, seen: both.map(toCss), difference, verdict: verdictOf(difference) }
  })
}

function verdictOf(difference) {
  if (difference < 10) return 'same'
  return difference < 22 ? 'close' : 'clear'
}
