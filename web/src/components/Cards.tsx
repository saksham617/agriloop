import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Product, Waste } from '../content/wastes'
import { SEASONS } from '../content/wastes'
import { SourceLinks, TagChip } from './Bits'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-1 text-sm">
      <dt className="text-leaf-900/60">{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

export function WasteCard({ w, compact = false }: { w: Waste; compact?: boolean }) {
  const { t } = useTranslation()
  return (
    <article className={`rounded-2xl border bg-white p-5 shadow-sm ${w.focus ? 'border-leaf-600' : 'border-leaf-600/15'}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-soil-600">{w.crop}</p>
          <h3 className="text-lg font-bold text-leaf-900">{w.waste}</h3>
        </div>
        {w.focus && <span className="rounded-full bg-leaf-600 px-2 py-0.5 text-xs font-semibold text-white">{t('labels.focus')}</span>}
      </div>
      <dl className="mt-3 divide-y divide-leaf-600/10">
        <Row label={t('labels.where')}>{w.districts}</Row>
        <Row label={t('labels.when')}>{w.season}</Row>
        <Row label={t('labels.amount')}><TagChip tag={w.amountTag} /> {w.amount}</Row>
        {!compact && <Row label={t('labels.now')}>{w.currentUse}</Row>}
        {!compact && <Row label={t('labels.burned')}>{w.burned}</Row>}
        {!compact && <Row label={t('labels.value')}>{w.value}</Row>}
        <Row label={t('labels.sources')}>
          <SourceLinks ids={w.sources} /> <span className="ml-1 text-xs text-leaf-900/60">{t('labels.confidence')}: {w.confidence}</span>
        </Row>
      </dl>
    </article>
  )
}

const statusColour: Record<Product['status'], string> = {
  Pilot: 'bg-leaf-600 text-white',
  Next: 'bg-sky-600 text-white',
  Possible: 'bg-stone-200 text-stone-800',
  'Screened out': 'bg-stone-100 text-stone-500 line-through',
}

export function ProductCard({ p }: { p: Product }) {
  const { t } = useTranslation()
  return (
    <article className="rounded-2xl border border-leaf-600/15 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-bold text-leaf-900">{p.product}</h3>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${statusColour[p.status]}`}>{p.status}</span>
      </div>
      <dl className="mt-3 divide-y divide-leaf-600/10">
        <Row label={t('labels.from')}>{p.from}</Row>
        <Row label={t('labels.process')}>{p.process}</Row>
        <Row label={t('labels.cost')}>{p.startupCost}</Row>
        <Row label={t('labels.buyers')}>{p.buyers}</Row>
        <Row label={t('labels.sources')}><SourceLinks ids={p.sources} /></Row>
      </dl>
    </article>
  )
}

const fieldColour = { Good: 'bg-leaf-600 text-white', Fair: 'bg-amber-400 text-amber-950', Poor: 'bg-stone-300 text-stone-700' }

export function SeasonStrip() {
  const { t } = useTranslation()
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
      {SEASONS.map((s) => (
        <div key={s.month} className="rounded-xl border border-leaf-600/15 bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-leaf-900">{s.month}</span>
            <span className={`rounded px-1.5 text-[11px] font-semibold ${fieldColour[s.field]}`}>
              {t(`labels.${s.field.toLowerCase()}`)}
            </span>
          </div>
          <p className="mt-1 text-xs text-leaf-900/75">{s.note}</p>
        </div>
      ))}
    </div>
  )
}
