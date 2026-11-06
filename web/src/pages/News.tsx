import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Section } from '../components/Bits'
import { NewsCard, useNews } from '../components/News'
import { BACKGROUND } from '../content/news'

export default function News() {
  const { t, i18n } = useTranslation()
  const news = useNews()
  const [topic, setTopic] = useState('')
  const latest = news?.articles ?? []
  const topics = [...new Set([...latest, ...BACKGROUND].flatMap((a) => a.topics))].sort()
  const pick = <T extends { topics: string[] }>(xs: T[]) => (topic ? xs.filter((a) => a.topics.includes(topic)) : xs)

  return (
    <>
      <Section title={t('news.latest')} intro={t('news.autoNote')}>
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {['', ...topics].map((tp) => (
            <button
              key={tp || 'all'}
              onClick={() => setTopic(tp)}
              className={`rounded-full border px-3 py-1 text-sm ${topic === tp ? 'border-leaf-600 bg-leaf-600 text-white' : 'border-leaf-600/30 bg-white'}`}
            >
              {tp || t('news.allTopics')}
            </button>
          ))}
          {news?.updatedAt && (
            <span className="ml-auto text-xs text-leaf-900/60">
              {t('news.updated')}: {new Date(news.updatedAt).toLocaleString(i18n.language === 'en' ? 'en-IN' : i18n.language)}
            </span>
          )}
        </div>
        {pick(latest).length ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{pick(latest).map((a) => <NewsCard key={a.link} a={a} />)}</div>
        ) : (
          <p className="rounded-xl border border-dashed border-leaf-600/30 bg-white p-6 text-leaf-900/70">{t('news.none')}</p>
        )}
      </Section>
      <Section title={t('news.background')} intro={t('news.backgroundIntro')}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{pick(BACKGROUND).map((a) => <NewsCard key={a.link} a={a} />)}</div>
      </Section>
    </>
  )
}
