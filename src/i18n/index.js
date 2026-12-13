import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import sr from './locales/sr.json'

export const languages = [
  { code: 'sr-Latn', label: 'SR', name: 'Srpski' },
  { code: 'en', label: 'EN', name: 'English' },
  // shown but disabled until their translations exist
  { code: 'de', label: 'DE', name: 'Deutsch', disabled: true },
  { code: 'fr', label: 'FR', name: 'Français', disabled: true },
  { code: 'es', label: 'ES', name: 'Español', disabled: true },
  { code: 'it', label: 'IT', name: 'Italiano', disabled: true },
]

const DEFAULT_LANGUAGE = 'sr-Latn'

const STORAGE_KEY = 'lang'

function getSavedLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return languages.some((lang) => lang.code === saved && !lang.disabled)
      ? saved
      : DEFAULT_LANGUAGE
  } catch {
    return DEFAULT_LANGUAGE
  }
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    'sr-Latn': { translation: sr },
  },
  lng: getSavedLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

document.documentElement.lang = i18n.language

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
  try {
    localStorage.setItem(STORAGE_KEY, lng)
  } catch {
    // ignore, same as theme
  }
})

export default i18n
