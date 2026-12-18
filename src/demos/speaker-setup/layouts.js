export const SETUPS = ['headphones', 'stereo', 'surround5', 'surround7']

export const PLAYING = '#4fd1c5'
export const LOST = '#f56565'

// in the order games and Windows list them
export const CHANNELS = ['L', 'R', 'C', 'LFE', 'SL', 'SR', 'BL', 'BR']

const CHANNELS_OF = {
  headphones: ['L', 'R'],
  stereo: ['L', 'R'],
  surround5: ['L', 'R', 'C', 'LFE', 'SL', 'SR'],
  surround7: CHANNELS,
}

// where each speaker stands: degrees from straight ahead, positive to the right. 5.1 puts its
// surrounds a little behind you, 7.1 moves them to your sides and adds two at the back
const ANGLES = {
  stereo: { L: -30, R: 30 },
  surround5: { L: -30, R: 30, C: 0, SL: -110, SR: 110 },
  surround7: { L: -30, R: 30, C: 0, SL: -90, SR: 90, BL: -150, BR: 150 },
}
// low bass gives no sense of direction, so the subwoofer can stand anywhere; here in a corner
const SUBWOOFER = -42

export const LISTENING_DISTANCE = 2.6 // metres from your head to each speaker

export const channelsOf = (setup) => CHANNELS_OF[setup]
export const angleOf = (setup, channel) => (channel === 'LFE' ? SUBWOOFER : ANGLES[setup][channel])

const toRadians = (degrees) => (degrees * Math.PI) / 180

// how much of a sound coming from 'azimuth' each channel gets, keeping its total power the same.
// Headphones mode gets nothing here: the game filters the sound for each ear instead
export function panGains(setup, azimuth) {
  if (setup === 'headphones') return {}
  if (setup === 'stereo') {
    // only left and right exist, so a sound behind you lands in the same place as one in front
    const angle = ((Math.sin(toRadians(azimuth)) + 1) * Math.PI) / 4
    return { L: Math.cos(angle), R: Math.sin(angle) }
  }
  // shared between the two neighbouring speakers the sound sits between
  const speakers = Object.entries(ANGLES[setup]).sort((a, b) => a[1] - b[1])
  for (let i = 0; i < speakers.length; i++) {
    const [from, fromAngle] = speakers[i]
    const [to, toAngle] = speakers[(i + 1) % speakers.length]
    const span = (toAngle - fromAngle + 360) % 360
    const into = (((azimuth - fromAngle) % 360) + 360) % 360
    if (into <= span) {
      const mix = (into / span) * (Math.PI / 2)
      return { [from]: Math.cos(mix), [to]: Math.sin(mix) }
    }
  }
  return {}
}

// dialogue has its own center speaker; without one it's split evenly between left and right
export const dialogueGains = (setup) =>
  CHANNELS_OF[setup].includes('C') ? { C: 1 } : { L: Math.SQRT1_2, R: Math.SQRT1_2 }

// which channels the game sends that your gear can't play, which speakers get nothing,
// and which explanation fits
export function routing(game, gear) {
  const sent = CHANNELS_OF[game]
  const playable = CHANNELS_OF[gear]
  const lost = sent.filter((channel) => !playable.includes(channel))
  const unused = playable.filter((channel) => !sent.includes(channel))
  let advice = lost.length ? 'lost' : 'unused'
  if (game === gear) advice = 'match'
  else if (game === 'headphones') advice = 'binauralOnSpeakers'
  else if (gear === 'headphones')
    advice = game === 'stereo' ? 'stereoOnHeadphones' : 'surroundOnHeadphones'
  return { lost, unused, advice }
}
