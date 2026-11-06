import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { loadNews, type Article, type NewsFile } from '../content/news'

export function useNews() {
  const [news, setNews] = useState<NewsFile | null>(null)
  useEffect(() => { loadNews().then(setNews) }, [])
  return news
}

const fmtDate = (iso: string, lang: string) =>
  new Date(iso).toLocaleDateString(lang === 'en' ? 'en-IN' : lang, { day: 'numeric', month: 'short', year: 'numeric' })

const topicColour: Record<string, string> = {
  Areca: 'bg-leaf-100 text-leaf-900',
  Coconut: 'bg-amber-100 text-amber-900',
  'Crop residue': 'bg-orange-100 text-orange-900',
  Bioenergy: 'bg-sky-100 text-sky-900',
  Fodder: 'bg-lime-100 text-lime-900',
  'Compost & soil': 'bg-stone-200 text-stone-800',
  'Circular economy': 'bg-teal-100 text-teal-900',
}

export function NewsCard({ a, featured = false }: { a: Article; featured?: boolean }) {
  const { t, i18n } = useTranslation()
  return (
    <a
      href={a.link}
      target="_blank"
      rel="noreferrer"
      className={`group flex flex-col rounded-2xl border border-leaf-600/15 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-leaf-600/50 hover:shadow-md ${featured ? 'md:col-span-2 md:row-span-2 md:p-7' : ''}`}
    >
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {a.topics.map((tp) => (
          <span key={tp} className={`rounded-full px-2 py-0.5 font-semibold ${topicColour[tp] ?? 'bg-stone-100'}`}>{tp}</span>
        ))}
        {a.local && <span className="rounded-full bg-red-100 px-2 py-0.5 font-semibold text-red-900">📍 {t('news.local')}</span>}
      </div>
      <h3 className={`mt-3 font-bold leading-snug text-leaf-900 group-hover:underline ${featured ? 'text-2xl md:text-3xl' : 'text-base'}`}>{a.title}</h3>
      {a.why && (
        <p className="mt-2 text-sm text-leaf-900/75"><span className="font-semibold">{t('news.why')}:</span> {a.why}</p>
      )}
      <p className="mt-auto pt-4 text-xs text-leaf-900/60">
        {a.source} · {a.date ? fmtDate(a.date, i18n.language) : a.year} ↗
      </p>
    </a>
  )
}
