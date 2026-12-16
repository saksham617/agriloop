import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { markInterest, myInterest, suggestBuyers, suggestSellers, type Kind, type Suggestion } from '../lib/market'

// Smart matching on the dashboard: ranked partners for one of my listings (migration 0008).
// The database decides who may ask and hides the other side's name, village and exact price.

/** "Areca leaf sheath (loose, dry)", a product name, or an "other crop" name, in the chosen language. */
export function useItemLabel() {
  const { t } = useTranslation()
  return (r: { kind: Kind; waste_code: string | null; product?: string | null; item_name?: string | null }) => {
    if (r.kind === 'product') return r.product ?? ''
    if (!r.waste_code) return r.item_name ?? ''
    const [crop, waste, form, condition] = r.waste_code.split('.')
    const w = (group: string, key: string | undefined) =>
      key ? t(`market.${group}.${key}`, { defaultValue: key.toLowerCase() }) : ''
    const extra = [w('forms', form), w('conditions', condition)].filter(Boolean).join(', ')
    return `${w('crops', crop)} ${w('wastes', waste)}${extra ? ` (${extra})` : ''}`
  }
}

export function scoreColour(score: number) {
  return score >= 75 ? 'bg-leaf-600 text-white' : score >= 50 ? 'bg-amber-400 text-amber-950' : 'bg-stone-300 text-stone-800'
}

/** Ranked matches for one listing. `side` = 'offer' means I am selling and want buyers. */
export function SuggestionList({ side, listingId }: { side: 'offer' | 'request'; listingId: number }) {
  const { t, i18n } = useTranslation()
  const label = useItemLabel()
  const [rows, setRows] = useState<Suggestion[] | null>(null)
  const [error, setError] = useState('')
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const q = side === 'offer' ? suggestBuyers(listingId) : suggestSellers(listingId)
    q.then(({ data, error }) => {
      if (error) setError(t('match.error'))
      setRows(data ?? [])
    })
    myInterest().then(({ data }) => {
      const map: Record<number, string> = {}
      for (const x of data ?? []) {
        if (side === 'offer' && x.offer_id === listingId) map[x.request_id] = x.action
        if (side === 'request' && x.request_id === listingId) map[x.offer_id] = x.action
      }
      setAnswers(map)
    })
  }, [side, listingId, t])

  async function answer(otherId: number, action: 'interested' | 'not_relevant') {
    setNotice('')
    const [offerId, requestId] = side === 'offer' ? [listingId, otherId] : [otherId, listingId]
    const { error } = await markInterest(offerId, requestId, action)
    if (error) return setNotice(t('match.markError'))
    setAnswers({ ...answers, [otherId]: action })
    setNotice(action === 'interested' ? t('match.markedInterested') : t('match.markedNo'))
  }

  const date = (d: string | null) =>
    d ? new Date(d).toLocaleDateString(i18n.language === 'en' ? 'en-IN' : `${i18n.language}-IN`, { day: 'numeric', month: 'short' }) : ''

  if (rows === null) return <p className="mt-3 text-sm text-leaf-900/70">{t('match.loading')}</p>
  if (error) return <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
  if (rows.length === 0) return <p className="mt-3 text-sm text-leaf-900/70">{t('match.none')}</p>

  return (
    <div className="mt-4 space-y-2">
      <p className="text-xs text-leaf-900/60">{t('match.privacy')}</p>
      {notice && <p role="status" className="rounded-xl bg-leaf-50 px-3 py-2 text-sm text-leaf-900">{notice}</p>}
      {rows.map((s) => {
        const a = answers[s.listing_id]
        return (
          <div key={s.listing_id} className={`rounded-xl border p-3 ${a === 'interested' ? 'border-leaf-600 bg-leaf-50' : a === 'not_relevant' ? 'border-stone-200 bg-stone-50 opacity-70' : 'border-leaf-600/20 bg-white'}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-leaf-900">
                  {label(s)}
                  {s.grade && <span className="ml-2 text-sm font-normal text-leaf-900/70">{t('market.grade')}: {t(`market.grades.${s.grade}`)}</span>}
                </p>
                <p className="text-sm text-leaf-900/80">
                  {s.quantity} {t(`market.units.${s.unit}`)} · {[s.taluk, s.district].filter(Boolean).join(', ')} ·{' '}
                  {s.distance_km != null ? t('match.away', { km: s.distance_km }) : t('match.awayUnknown')}
                  {s.ready_date && ` · ${t(side === 'offer' ? 'match.needed' : 'match.ready', { date: date(s.ready_date) })}`}
                </p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {s.reasons.map((r) => <li key={r} className="rounded-full bg-leaf-100 px-2 py-0.5 text-xs text-leaf-900">{r}</li>)}
                </ul>
                <p className="mt-2 text-[11px] text-leaf-900/60">
                  {(Object.keys(s.parts) as (keyof Suggestion['parts'])[]).map((k) => `${t(`match.parts.${k}`)} ${s.parts[k]}`).join(' · ')}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`rounded-lg px-2.5 py-1 text-sm font-bold ${scoreColour(s.score)}`}>{t('match.score', { score: s.score })}</span>
                <div className="flex gap-2">
                  <button onClick={() => answer(s.listing_id, 'interested')} disabled={a === 'interested'}
                    className="rounded-lg bg-leaf-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-leaf-700 disabled:opacity-60">
                    {t('match.interested')}
                  </button>
                  <button onClick={() => answer(s.listing_id, 'not_relevant')} disabled={a === 'not_relevant'}
                    className="rounded-lg border border-leaf-600/40 px-3 py-1.5 text-sm font-semibold text-leaf-800 hover:bg-white disabled:opacity-60">
                    {t('match.notRelevant')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
