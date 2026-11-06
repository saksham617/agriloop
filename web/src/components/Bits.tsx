import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { SOURCES } from '../content/sources'
import type { Tag } from '../content/wastes'

const tagColour: Record<Tag, string> = {
  FACT: 'bg-emerald-100 text-emerald-800',
  ESTIMATE: 'bg-sky-100 text-sky-800',
  ASSUMPTION: 'bg-amber-100 text-amber-800',
  HYPOTHESIS: 'bg-violet-100 text-violet-800',
  OLD: 'bg-stone-200 text-stone-700',
}

export function TagChip({ tag }: { tag: Tag }) {
  return <span className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold ${tagColour[tag]}`}>{tag}</span>
}

/** Small numbered links to the sources behind a claim. */
export function SourceLinks({ ids }: { ids: string[] }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {ids.map((id) => {
        const s = SOURCES[id]
        if (!s) return null
        return (
          <a
            key={id}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            title={`${s.title} (${s.year})`}
            className="rounded border border-leaf-600/30 px-1 text-[11px] text-leaf-700 hover:bg-leaf-50"
          >
            {id}
          </a>
        )
      })}
    </span>
  )
}

export function TagLegend() {
  const { t } = useTranslation()
  const tags: Tag[] = ['FACT', 'ESTIMATE', 'ASSUMPTION', 'HYPOTHESIS', 'OLD']
  return (
    <details className="rounded-xl border border-leaf-600/20 bg-white p-4 text-sm">
      <summary className="cursor-pointer font-semibold text-leaf-900">{t('tags.note')}</summary>
      <ul className="mt-3 space-y-1.5">
        {tags.map((tag) => (
          <li key={tag} className="flex gap-2 items-start"><TagChip tag={tag} /><span>{t(`tags.${tag}`)}</span></li>
        ))}
      </ul>
      <p className="mt-3 text-leaf-900/70">{t('tags.disclaimer')}</p>
    </details>
  )
}

export function Section({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h2 className="text-2xl font-bold text-leaf-900">{title}</h2>
      {intro && <p className="mt-1 text-leaf-900/70">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}
