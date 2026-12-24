import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const locales = import.meta.glob('./locales/*.json', { eager: true, import: 'default' })

// 'sr-Latn' is in sr.json
const textsFor = (code) => locales[`./locales/${code.split('-')[0]}.json`]

// a button stays disabled until the file for its language exists in locales/
export const languages = [
  { code: 'sr-Latn', label: 'SR', name: 'Srpski' },
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'de', label: 'DE', name: 'Deutsch' },
  { code: 'fr', label: 'FR', name: 'Français' },
  { code: 'es', label: 'ES', name: 'Español' },
  { code: 'it', label: 'IT', name: 'Italiano' },
].map((lang) => ({ ...lang, disabled: !textsFor(lang.code) }))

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
  resources: Object.fromEntries(
    languages
      .filter((lang) => !lang.disabled)
      .map((lang) => [lang.code, { translation: textsFor(lang.code) }]),
  ),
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
