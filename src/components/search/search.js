import { settings } from '../../settings/registry.js'

// 'Šum' and 'sum' are the same word here, since many people type without š, č or ž
const fold = (text) =>
  text
    .toLowerCase()
    .replaceAll('đ', 'dj')
    .replaceAll('ß', 'ss')
    .replaceAll('œ', 'oe')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')

const split = (text) => fold(text).match(/[\p{L}\p{N}]+/gu) ?? []

// the glued version lets 'vsync' find 'V-Sync' and 'motionblur' find 'Motion Blur'
function wordsOf(text) {
  const words = split(text)
  return words.length > 1 ? [...words, words.join('')] : words
}

const field = (weight, text) => ({ weight, text, words: wordsOf(text) })

export function buildIndex(t, english) {
  return settings.map((setting) => {
    const key = `settings.${setting.id}`
    const name = t(`${key}.name`)
    const englishName = english(`${key}.name`)
    const aliases = t(`${key}.glance.aliases`).split(', ')
    return {
      setting,
      name: field(10, name),
      aliases: [field(8, englishName), ...aliases.map((alias) => field(7, alias))].filter(
        (alias) => alias.text !== name,
      ),
      rest: [
        field(8, setting.badge),
        field(3, t(`categories.${setting.category}`)),
        field(2, t(`${key}.summary`)),
        ...t(`${key}.levels`, { returnObjects: true }).map((level) => field(1, level)),
      ],
    }
  })
}

// Serbian words change their ending ('senke', 'senki'), English ones get an s and German ones often -en
const stemOf = (term) => (term.length >= 5 ? term.replace(/(en|[aeious])$/, '') : term)

// inside a word only for names: in a summary it finds unrelated words, like 'miš' in 'izmišljanje'
function matchWord(word, term, inside) {
  if (word === term) return 1
  if (word === stemOf(term)) return 0.95
  if (word.startsWith(term)) return 0.8
  if (word.startsWith(stemOf(term))) return 0.75
  return inside && term.length >= 3 && word.includes(term) ? 0.3 : 0
}

const scoreField = ({ weight, words }, term) =>
  weight * Math.max(0, ...words.map((word) => matchWord(word, term, weight >= 7)))

// returns [{ setting, alias }], best first; alias is the other name that matched, if the shown one didn't
export function search(index, query) {
  const terms = split(query)
  if (terms.length === 0) return index.map(({ setting }) => ({ setting, alias: null }))

  const results = []
  for (const { setting, name, aliases, rest } of index) {
    let total = 0
    let alias = { score: 0, text: null }
    let named = false
    const matched = terms.every((term) => {
      const nameScore = scoreField(name, term)
      const restScore = Math.max(...rest.map((item) => scoreField(item, term)))
      let best = Math.max(nameScore, restScore)
      if (nameScore > 0) named = true
      for (const item of aliases) {
        const score = scoreField(item, term)
        if (score > alias.score) alias = { score, text: item.text }
        best = Math.max(best, score)
      }
      total += best
      return best > 0
    })
    if (matched) results.push({ setting, alias: named ? null : alias.text, total })
  }
  return results.sort((a, b) => b.total - a.total)
}
