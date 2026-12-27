import { useEffect, useRef } from 'react'

const EVERY = 50 // ms between two commands
const LONG = 110 // a little longer than that, so it doesn't stutter

const findPad = () => [...(navigator.getGamepads?.() ?? [])].find((pad) => pad?.vibrationActuator)

// a real controller gets what the game asks for, its own motors add their own delay
export function useRumble(rally, onChange) {
  const peakRef = useRef({ low: 0, high: 0 })

  useEffect(() => {
    let was = false
    let silent = true
    const timer = setInterval(() => {
      const pad = findPad()
      if (Boolean(pad) !== was) {
        was = Boolean(pad)
        onChange(was)
      }
      // a short click between two commands must not get lost
      const { low, high } = peakRef.current
      peakRef.current = { low: 0, high: 0 }
      if (!pad || document.hidden) return
      if (low + high < 0.01) {
        if (!silent) pad.vibrationActuator.reset()
        silent = true
        return
      }
      silent = false
      pad.vibrationActuator
        .playEffect('dual-rumble', { duration: LONG, strongMagnitude: low, weakMagnitude: high })
        .catch(() => {})
    }, EVERY)
    return () => {
      clearInterval(timer)
      findPad()?.vibrationActuator.reset()
    }
  }, [rally, onChange])

  return peakRef
}
