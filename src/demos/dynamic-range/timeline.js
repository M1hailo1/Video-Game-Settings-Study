// one scripted loop that both the sound and the picture follow
export const LOOP = 16 // seconds

// gain is the level before any compression; the whispers are ~30 dB below the explosions,
// about the same gap as in a film or a game mixed for a wide dynamic range
export const EVENTS = [
  { at: 0.4, type: 'whisper', sound: 0, speaker: 0, line: 0, length: 1.5, gain: 0.035 },
  { at: 2.2, type: 'whisper', sound: 1, speaker: 1, line: 1, length: 1.7, gain: 0.035 },
  { at: 4.4, type: 'explosion', sound: 0, position: [30, 0, -70], length: 3, gain: 0.8 },
  { at: 7.6, type: 'gunfire', sound: 0, position: [-16, 0, -45], length: 1.4, gain: 0.45 },
  { at: 9.2, type: 'whisper', sound: 2, speaker: 0, line: 2, length: 1.2, gain: 0.035 },
  { at: 10.8, type: 'explosion', sound: 1, position: [-12, 0, -38], length: 3.4, gain: 1 },
  { at: 12.6, type: 'whisper', sound: 3, speaker: 1, line: 3, length: 1.4, gain: 0.035 },
]

export const SPEAKERS = [
  { position: [-0.9, 0, -0.45], pan: -0.3 },
  { position: [0.9, 0, -0.45], pan: 0.3 },
]

// the events playing at loop time t, with how far into each one we are
export function activeEvents(t) {
  return EVENTS.filter((event) => t >= event.at && t < event.at + event.length).map((event) => ({
    event,
    elapsed: t - event.at,
  }))
}
