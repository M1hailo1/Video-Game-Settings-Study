import { getSettingById } from './registry.js'

const STORAGE_KEY = 'last-setting'

// for "Continue" in the main menu
export function loadLastSetting() {
  try {
    return getSettingById(localStorage.getItem(STORAGE_KEY))
  } catch {
    return undefined
  }
}

export function saveLastSetting(id) {
  try {
    localStorage.setItem(STORAGE_KEY, id)
  } catch {
    // storage blocked, the menu then has no "Continue"
  }
}
