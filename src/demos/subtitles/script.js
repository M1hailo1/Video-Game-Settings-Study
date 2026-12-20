export const LOOP = 25 // seconds

// who can be heard and where. The colors also work for the most common types of color blindness
export const SOURCES = {
  mila: { position: [-1.35, 1.1, -0.5], color: '#ffd166' },
  stefan: { position: [1.35, 1.1, -0.5], color: '#7cc7ff' },
  andrej: { position: [-5, 1.5, 9], color: '#ff9fb2' },
  wolf: { position: [16, 1, 3] },
  steps: { position: [4, 0, 12] },
}

// text is the index in demos.subtitles.lines, sounds aren't spoken
export const LINES = [
  { at: 0.5, end: 4, from: 'mila' },
  { at: 4.3, end: 7.8, from: 'stefan' },
  { at: 8.6, end: 11, from: 'wolf', sound: true },
  { at: 11.3, end: 13.2, from: 'mila' },
  { at: 14, end: 17.8, from: 'andrej' },
  { at: 18.4, end: 20.6, from: 'steps', sound: true },
  { at: 20.9, end: 24.2, from: 'stefan' },
]

export function lineAt(time) {
  return LINES.findIndex((line) => time >= line.at && time < line.end)
}
