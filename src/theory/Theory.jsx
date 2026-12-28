import { use } from 'react'
import { useTranslation } from 'react-i18next'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import GlossaryTerm from '../glossary/GlossaryTerm.jsx'
import { markTerms } from '../glossary/markTerms.js'
import styles from './Theory.module.css'

const files = import.meta.glob('./*.md', { query: '?raw', import: 'default' })

// use() needs the same promise on every render, so cache them
const cache = new Map()

function loadTheory(id, lang) {
  const path = files[`./${id}.${lang}.md`] ?? files[`./${id}.en.md`]
  if (!path) return null
  const key = `${id}.${lang}`
  if (!cache.has(key)) cache.set(key, path())
  return cache.get(key)
}

// page already has an h2, so markdown headings move one level down
const components = { h1: 'h3', h2: 'h3', h3: 'h4', dfn: GlossaryTerm }

function Theory({ id }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.resolvedLanguage.split('-')[0]
  const request = loadTheory(id, lang)

  if (!request) return <p className={styles.muted}>{t('settingPage.theoryPlaceholder')}</p>

  return <TheoryText id={id} lang={lang} request={request} />
}

function TheoryText({ id, lang, request }) {
  const text = use(request)

  return (
    <div className={styles.theory}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[markTerms, { id, lang }]]}
        components={components}
      >
        {text}
      </Markdown>
    </div>
  )
}

export default Theory
