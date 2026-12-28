import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'theme'
const listeners = new Set()

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// index.html already set data-theme before React loaded
const getTheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

function toggleTheme() {
  const theme = getTheme() === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // storage blocked (private mode), theme just won't persist
  }
  listeners.forEach((listener) => listener())
}

export function useTheme() {
  return { theme: useSyncExternalStore(subscribe, getTheme), toggleTheme }
}
