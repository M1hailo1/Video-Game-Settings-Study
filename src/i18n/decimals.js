import i18n from './index.js'

// 6.1 in English, 6,1 in Serbian; for text written straight to the page, outside of React
export function decimals(value, digits = 1) {
  return value.toLocaleString(i18n.language, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}
