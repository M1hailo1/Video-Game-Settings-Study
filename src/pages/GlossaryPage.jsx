import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { GROUPS } from '../glossary/glossary.js'
import styles from './GlossaryPage.module.css'

function GlossaryPage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const chosen = params.get('term')

  useEffect(() => {
    if (!chosen) return
    // after the router has put the new page at its top
    const frame = requestAnimationFrame(() =>
      document.getElementById(`term-${chosen}`)?.scrollIntoView({ block: 'center' }),
    )
    return () => cancelAnimationFrame(frame)
  }, [chosen])

  return (
    <div className={`container ${styles.page}`}>
      <h1>{t('glossary.title')}</h1>
      <p className={styles.lead}>{t('glossary.lead')}</p>

      {GROUPS.map((group) => (
        <section key={group.id}>
          <h2>{t(`glossary.groups.${group.id}`)}</h2>
          <dl className={styles.terms}>
            {group.terms.map(({ id, see }) => (
              <div
                key={id}
                id={`term-${id}`}
                className={styles.term}
                data-chosen={id === chosen || undefined}
              >
                <dt>{t(`glossary.terms.${id}.name`)}</dt>
                <dd>{t(`glossary.terms.${id}.text`)}</dd>
                {see.length > 0 && (
                  <dd className={styles.see}>
                    {t('glossary.see')}{' '}
                    {see.map((setting, i) => (
                      <span key={setting}>
                        {i > 0 && ', '}
                        <Link to={`/settings/${setting}`}>{t(`settings.${setting}.name`)}</Link>
                      </span>
                    ))}
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}

export default GlossaryPage
