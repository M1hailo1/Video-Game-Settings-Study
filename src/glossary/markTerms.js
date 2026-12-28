import { TERMS } from './glossary.js'
import { PATTERNS } from './patterns.js'

const SKIPPED = new Set(['h1', 'h2', 'h3', 'a', 'code', 'table'])

function matchersFor(id, lang) {
  const patterns = PATTERNS[lang] ?? PATTERNS.en
  return TERMS.filter(({ only }) => !only || only.includes(id)).map((term) => ({
    id: term.id,
    // \b only knows English letters, and 'aliasing' inside 'anti-aliasing' is a different word
    regex: new RegExp(`(?<![\\p{L}\\p{N}-])(?:${patterns[term.id]})(?![\\p{L}\\p{N}])`, 'iu'),
  }))
}

// the earliest term in the text, and of those that start together the longest
function findFirst(text, matchers) {
  let first = null
  for (const matcher of matchers) {
    const match = matcher.regex.exec(text)
    if (!match) continue
    const [word] = match
    const earlier = !first || match.index < first.index
    if (earlier || (match.index === first.index && word.length > first.word.length)) {
      first = { matcher, word, index: match.index }
    }
  }
  return first
}

// rehype plugin: wraps the first appearance of each glossary term on the page in <dfn>
export function markTerms({ id, lang }) {
  return (tree) => {
    const waiting = new Set(matchersFor(id, lang))

    function split(text) {
      const nodes = []
      let rest = text
      for (let found; (found = findFirst(rest, waiting));) {
        const { matcher, word, index } = found
        waiting.delete(matcher)
        nodes.push({ type: 'text', value: rest.slice(0, index) })
        nodes.push({
          type: 'element',
          tagName: 'dfn',
          properties: { dataTerm: matcher.id },
          children: [{ type: 'text', value: word }],
        })
        rest = rest.slice(index + word.length)
      }
      return [...nodes, { type: 'text', value: rest }]
    }

    function visit(node) {
      node.children = node.children.flatMap((child) => {
        if (child.type === 'text') return split(child.value)
        if (child.type === 'element' && !SKIPPED.has(child.tagName)) visit(child)
        return child
      })
    }
    visit(tree)
  }
}
