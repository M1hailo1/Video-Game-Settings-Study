import { layoutLine, speak } from '../audio/speech.js'
import { lowPass, random, render, seamless } from '../audio/synth.js'
import { BLADE_RATE, LINES, LOOP, ROTOR_LOOP } from './script.js'

// a helicopter: a thump of air each time a blade passes, the rush of the rotor wash
// and the whine of the engine. The extra half second is faded into the start to loop it
function helicopter(ctx) {
  const fade = 0.5
  return seamless(
    ctx,
    render(ctx, ROTOR_LOOP + fade, (data, rate) => {
      const noise = random(9)
      const wash = lowPass(0.05)
      const chopBody = lowPass(0.12)
      for (let i = 0; i < data.length; i++) {
        const t = i / rate
        const sinceBlade = ((t * BLADE_RATE) % 1) / BLADE_RATE
        const blade = Math.exp(-sinceBlade * 38)
        const raw = noise()
        const thump = Math.sin(2 * Math.PI * 48 * sinceBlade) * blade
        const chop = chopBody(raw) * blade * 3
        const whine =
          Math.sin(2 * Math.PI * 1180 * t) * 0.03 + Math.sin(2 * Math.PI * 2360 * t) * 0.015
        data[i] = thump * 0.9 + chop + wash(raw) * 0.9 + whine
      }
    }),
    fade,
  )
}

// a teammate on the radio: the voice squeezed into a narrow band, with a burst of static
// when the button is released
function radio(ctx) {
  return render(ctx, LOOP, (data, rate) => {
    for (const line of LINES) speak(data, rate, Math.round(line.at * rate), line)
    const noise = random(2)
    for (const line of LINES) {
      const end = Math.round((line.at + layoutLine(line).length + 0.05) * rate)
      for (let i = 0; i < rate * 0.12; i++) data[end + i] += noise() * 0.25
    }
    const lows = lowPass(0.06)
    const highs = lowPass(0.3)
    for (let i = 0; i < data.length; i++) {
      const narrow = highs(data[i])
      data[i] = narrow - lows(narrow)
    }
  })
}

export function createSounds(ctx) {
  return { helicopter: helicopter(ctx), radio: radio(ctx) }
}
