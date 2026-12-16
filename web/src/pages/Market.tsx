import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Section } from '../components/Bits'
import { useItemLabel } from '../components/Match'
import { marketDemand, type DemandRow } from '../lib/market'

// Public market page: open supply vs demand per item (migration 0008, market_demand()).
// Anyone can see it; no names, villages or single prices are ever shown.

export default function Market() {
  const { t } = useTranslation()
  const label = useItemLabel()
  const [rows, setRows] = useState<DemandRow[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    marketDemand().then(({ data, error }) => {
      setError(!!error)
      setRows(data ?? [])
    })
  }, [])

  const item = (r: DemandRow) =>
    r.kind === 'raw' && r.item.includes('.') ? label({ kind: 'raw', waste_code: r.item }) : r.item.charAt(0).toUpperCase() + r.item.slice(1)
  const unit = (r: DemandRow) => t(`market.units.${r.unit}`)
  const how = t('match.market.how', { returnObjects: true }) as [string, string][]
  const ai = t('match.market.ai', { returnObjects: true }) as [string, string][]

  return (
    <>
      <Section title={t('match.market.title')} intro={t('match.market.intro')}>
        {rows === null && <p>{t('market.loading')}</p>}
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{t('market.loadError')}</p>}
        {rows?.length === 0 && !error && <p className="text-leaf-900/70">{t('match.market.empty')}</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {rows?.map((r) => {
            const total = Math.max(r.supply_qty + r.demand_qty, 1)
            return (
              <div key={`${r.kind}-${r.item}-${r.unit}`} className="rounded-2xl border border-leaf-600/20 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-leaf-700">{t(`match.market.${r.kind}`)}</p>
                <h3 className="text-lg font-bold text-leaf-900">{item(r)}</h3>
                <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-stone-100" aria-hidden>
                  <div className="bg-leaf-600" style={{ width: `${(100 * r.supply_qty) / total}%` }} />
                  <div className="ml-0.5 bg-amber-400" style={{ width: `${(100 * r.demand_qty) / total}%` }} />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="flex items-center gap-1.5 font-semibold text-leaf-900"><span className="h-2.5 w-2.5 rounded-full bg-leaf-600" />{t('match.market.supply')}</dt>
                    <dd className="text-leaf-900/80">{r.supply_qty} {unit(r)} · {t('match.market.listings', { count: r.supply_listings })}</dd>
                    {r.median_ask != null && <dd className="text-leaf-900/70">{t('match.market.typicalAsk')}: ₹{r.median_ask}</dd>}
                    {r.supply_places.length > 0 && <dd className="text-xs text-leaf-900/60">{r.supply_places.join(', ')}</dd>}
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 font-semibold text-leaf-900"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" />{t('match.market.demand')}</dt>
                    <dd className="text-leaf-900/80">{r.demand_qty} {unit(r)} · {t('match.market.listings', { count: r.demand_listings })}</dd>
                    {r.median_budget != null && <dd className="text-leaf-900/70">{t('match.market.typicalBudget')}: ₹{r.median_budget}</dd>}
                    {r.demand_places.length > 0 && <dd className="text-xs text-leaf-900/60">{r.demand_places.join(', ')}</dd>}
                  </div>
                </dl>
              </div>
            )
          })}
        </div>
        <Link to="/signup" className="mt-8 inline-block rounded-xl bg-leaf-600 px-6 py-3 font-semibold text-white hover:bg-leaf-700">{t('match.market.cta')}</Link>
      </Section>

      <Section title={t('match.market.howTitle')} intro={t('match.market.howIntro')}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {how.map(([h, d]) => (
            <div key={h} className="rounded-xl border border-leaf-600/20 bg-white p-4">
              <p className="font-bold text-leaf-900">{h}</p>
              <p className="mt-1 text-sm text-leaf-900/80">{d}</p>
            </div>
          ))}
        </div>
        <h3 className="mt-10 text-xl font-bold text-leaf-900">{t('match.market.aiTitle')}</h3>
        <ol className="mt-4 space-y-3">
          {ai.map(([h, d]) => (
            <li key={h} className="flex gap-4 rounded-xl border border-leaf-600/20 bg-white p-4">
              <span className="w-24 shrink-0 font-bold text-leaf-700">{h}</span>
              <span className="text-leaf-900/85">{d}</span>
            </li>
          ))}
        </ol>
      </Section>
    </>
  )
}
