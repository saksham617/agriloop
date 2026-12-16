import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { MARKET_TEXT } from '../i18n-market'
import { DISTRICT_LIST_ID, DistrictOptions, groupByCrop } from '../components/Places'
import {
  GRADES, MATCH_STEPS, UNITS, suggestSellers, wasteCodes,
  type BuyRequest, type Suggestion, type Grade, type Kind, type ListingStatus, type MatchStatus, type Offer, type Unit,
} from '../lib/market'

// Admin matching screen (Phase B step 6). English only: used by the AgriLoop team.
// The team links one request (buyer) to one offer (seller), sets both prices and moves the match along.
// The database allows all of this only for approved team/admin accounts (migration 0005).

type Match = {
  id: number
  offer_id: number
  request_id: number
  quantity: number
  unit: Unit
  price_to_seller: number | null
  price_to_buyer: number | null
  status: MatchStatus
  pickup_date: string | null
  delivery_date: string | null
  notes: string | null
  created_at: string
}
type Who = { name: string; extra: string }

const T = MARKET_TEXT.en
const LISTING_STATUSES: ListingStatus[] = ['open', 'matched', 'closed', 'withdrawn']

const input = 'w-full rounded-lg border border-leaf-600/30 bg-white px-3 py-2 text-sm focus:border-leaf-600 focus:outline-none'
const btn = 'rounded-lg px-3 py-1.5 text-sm font-semibold disabled:opacity-50'
const btnGreen = `${btn} bg-leaf-600 text-white hover:bg-leaf-700`
const btnLine = `${btn} border border-leaf-600/40 text-leaf-800 hover:bg-leaf-50`
const btnRed = `${btn} border border-red-300 text-red-800 hover:bg-red-50`
const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '–')
const rupees = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
const num = (s: string) => (s.trim() === '' ? null : Number(s))

function wasteName(code: string | null) {
  if (!code) return ''
  const [crop, waste, form, condition] = code.split('.')
  const pick = (m: Record<string, string>, k?: string) => (k ? m[k] ?? k.toLowerCase() : '')
  return `${pick(T.crops, crop)} ${pick(T.wastes, waste)} (${[pick(T.forms, form), pick(T.conditions, condition)].filter(Boolean).join(', ')})`
}
const itemName = (r: { kind: Kind; waste_code: string | null; product: string | null; grade: Grade | null; item_name?: string | null }) =>
  `${r.kind === 'raw' ? (r.waste_code ? wasteName(r.waste_code) : r.item_name ?? '') : r.product}${r.grade ? ` · grade ${r.grade}` : ''}`
const place = (r: { taluk: string | null; district: string }) => [r.taluk, r.district].filter(Boolean).join(', ')

function Field({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? 'md:col-span-2' : ''}`}>
      <span className="mb-1 block text-xs font-medium text-leaf-900/80">{label}</span>
      {children}
    </label>
  )
}

export default function Matching() {
  const [offers, setOffers] = useState<Offer[] | null>(null)
  const [requests, setRequests] = useState<BuyRequest[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [users, setUsers] = useState<Record<string, Who>>({})
  const [farmers, setFarmers] = useState<{ farmer_id: string; name: string; phone: string | null }[]>([])
  const [orgs, setOrgs] = useState<{ org_id: string; name: string; district: string }[]>([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [reqId, setReqId] = useState<number | null>(null)
  const [offId, setOffId] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [scores, setScores] = useState<Record<number, Suggestion>>({})
  const [interest, setInterest] = useState<{ id: number; offer_id: number; request_id: number; side: string; action: string; score: number | null; created_at: string }[]>([])

  const load = useCallback(async () => {
    const [o, r, m, u, f, g, i] = await Promise.all([
      supabase.from('offers').select('*').order('created_at', { ascending: false }),
      supabase.from('requests').select('*').order('created_at', { ascending: false }),
      supabase.from('matches').select('*').order('created_at', { ascending: false }),
      supabase.rpc('admin_list_users'),
      supabase.from('farmers').select('farmer_id, name, phone').order('name'),
      supabase.from('organisations').select('org_id, name, district').order('name'),
      supabase.from('match_interest').select('*').eq('action', 'interested').order('created_at', { ascending: false }),
    ])
    const firstError = [o, r, m, u, f, g].find((x) => x.error)?.error
    setInterest((i.data ?? []) as typeof interest)
    if (firstError) setError(firstError.message)
    setOffers((o.data ?? []) as Offer[])
    setRequests((r.data ?? []) as BuyRequest[])
    setMatches((m.data ?? []) as Match[])
    const map: Record<string, Who> = {}
    for (const x of (u.data ?? []) as { user_id: string; display_name: string; org_name: string | null; email: string; phone: string | null }[]) {
      map[x.user_id] = { name: x.org_name ? `${x.org_name} (${x.display_name})` : x.display_name, extra: [x.email, x.phone].filter(Boolean).join(' · ') }
    }
    setUsers(map)
    setFarmers((f.data ?? []) as typeof farmers)
    setOrgs((g.data ?? []) as typeof orgs)
  }, [])
  useEffect(() => { load() }, [load])

  // When a request is picked, rank every open offer for it with the database's match score.
  useEffect(() => {
    if (reqId == null) { setScores({}); return }
    suggestSellers(reqId, 50).then(({ data }) => {
      const map: Record<number, Suggestion> = {}
      for (const x of data ?? []) map[x.listing_id] = x
      setScores(map)
    })
  }, [reqId, offers])

  /** Who owns an offer or request: a login, a farmer entered by hand, or an organisation. */
  const who = useCallback((r: { owner_id: string | null; org_id: string | null; farmer_id?: string | null }): Who => {
    if (r.owner_id && users[r.owner_id]) return users[r.owner_id]
    if (r.farmer_id) {
      const f = farmers.find((x) => x.farmer_id === r.farmer_id)
      return { name: f ? `${f.name} (farmer ${r.farmer_id})` : `Farmer ${r.farmer_id}`, extra: f?.phone ?? '' }
    }
    if (r.org_id) {
      const g = orgs.find((x) => x.org_id === r.org_id)
      return { name: g?.name ?? `Org ${r.org_id}`, extra: g?.district ?? '' }
    }
    return { name: 'Added by the team', extra: '' }
  }, [users, farmers, orgs])

  async function run(fn: () => PromiseLike<{ error: { message: string } | null }>, ok?: string) {
    setError(''); setNotice('')
    const { error } = await fn()
    if (error) setError(error.message)
    else if (ok) setNotice(ok)
    await load()
    return !error
  }

  if (!offers) return error ? <p className="text-red-800">{error}</p> : <p>Loading…</p>

  const req = requests.find((r) => r.id === reqId) ?? null
  const off = offers.find((o) => o.id === offId) ?? null
  const visReq = requests.filter((r) => showAll || r.status === 'open')
  // Offers that fit the chosen request come first: same kind, then same waste type / product.
  const visOff = offers
    .filter((o) => showAll || o.status === 'open')
    .filter((o) => !req || o.kind === req.kind)
    .sort((a, b) => (scores[b.id]?.score ?? -1) - (scores[a.id]?.score ?? -1))

  const setListing = (table: 'offers' | 'requests', id: number, status: ListingStatus) =>
    run(() => supabase.from(table).update({ status }).eq('id', id))

  return (
    <div className="space-y-8">
      <p className="text-sm text-leaf-900/70">
        Pick one request (buyer) and one offer (seller), then set the prices. People only ever see their own side:
        sellers see their price; buyers see their price and the seller's taluk and district.
      </p>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-leaf-50 px-4 py-2 text-sm text-leaf-900">{notice}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-leaf-900/80">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
          Also show matched, closed and withdrawn
        </label>
        <button className={btnLine} onClick={() => setAdding(!adding)}>{adding ? 'Close the form' : 'Add an offer or request for someone'}</button>
      </div>
      {interest.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
          <h3 className="font-semibold text-leaf-900">Users said "Interested" ({interest.length})</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {interest.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center gap-2">
                <span>{x.side === 'buyer' ? 'Buyer' : 'Seller'} on request #{x.request_id} ↔ offer #{x.offer_id} · score {x.score ?? '–'} · {fmt(x.created_at)}</span>
                <button className={btnLine} onClick={() => { setReqId(x.request_id); setOffId(x.offer_id) }}>Open this pair</button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {adding && (
        <AddForOthers farmers={farmers} orgs={orgs}
          onSaved={async (msg) => { setAdding(false); setNotice(msg); await load() }} onError={setError} />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <ListingColumn title={`Requests: who wants to buy (${visReq.length})`} empty="No open requests."
          rows={visReq} selected={reqId} onSelect={(id) => { setReqId(id === reqId ? null : id); setOffId(null) }}
          who={who} table="requests" onStatus={setListing} />
        <ListingColumn title={`Offers: who has it to sell (${visOff.length})`}
          empty={req ? 'No open offers of the same kind.' : 'No open offers.'}
          rows={visOff} selected={offId} onSelect={(id) => setOffId(id === offId ? null : id)}
          who={who} table="offers" onStatus={setListing} highlight={req?.waste_code ?? null} scores={req ? scores : undefined} />
      </div>

      {req && off && (
        <NewMatch key={`${req.id}-${off.id}`} req={req} off={off} who={who}
          onDone={async (ok) => { if (ok) { setReqId(null); setOffId(null) } }}
          run={run} />
      )}
      {(req || off) && !(req && off) && (
        <p className="rounded-lg border border-dashed border-leaf-600/30 px-4 py-3 text-sm text-leaf-900/70">
          {req ? 'Now pick an offer on the right.' : 'Now pick a request on the left.'}
        </p>
      )}

      <MatchList matches={matches} offers={offers} requests={requests} who={who} run={run} />
    </div>
  )
}

// ---------- one column of requests or offers ----------
function ListingColumn({ title, empty, rows, selected, onSelect, who, table, onStatus, highlight, scores }: {
  title: string; empty: string; rows: (Offer | BuyRequest)[]; selected: number | null; onSelect: (id: number) => void
  who: (r: Offer | BuyRequest) => Who; table: 'offers' | 'requests'
  onStatus: (table: 'offers' | 'requests', id: number, s: ListingStatus) => void; highlight?: string | null
  scores?: Record<number, Suggestion>
}) {
  return (
    <div>
      <h3 className="mb-2 font-semibold text-leaf-900">{title}</h3>
      {rows.length === 0 && <p className="text-sm text-leaf-900/60">{empty}</p>}
      <div className="space-y-2">
        {rows.map((r) => {
          const w = who(r)
          const price = 'price_max' in r ? r.price_max : (r as Offer).price_hint
          const isSel = selected === r.id
          const same = highlight && r.waste_code === highlight
          return (
            <div key={r.id} className={`rounded-xl border bg-white p-3 ${isSel ? 'border-leaf-600 ring-2 ring-leaf-600/30' : same ? 'border-leaf-600/50' : 'border-leaf-600/15'}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-leaf-900">#{r.id} · {itemName(r)}</p>
                  <p className="text-leaf-900/80">
                    {r.quantity} {T.units[r.unit]}{'frequency' in r ? `, ${T.frequencies[r.frequency].toLowerCase()}` : ''} · {place(r)}
                    {'village' in r && r.village ? ` (${r.village})` : ''}
                  </p>
                  <p className="text-leaf-900/70">
                    {w.name}{w.extra ? ` · ${w.extra}` : ''}
                  </p>
                  <p className="text-xs text-leaf-900/60">
                    {price != null ? `${'price_max' in r ? 'Will pay up to' : 'Asks'} ${rupees(price)} per unit · ` : ''}
                    {'needed_by' in r && r.needed_by ? `Needed by ${fmt(r.needed_by)} · ` : ''}
                    {'ready_from' in r && r.ready_from ? `Ready from ${fmt(r.ready_from)} · ` : ''}
                    Added {fmt(r.created_at)}
                  </p>
                  {r.notes && <p className="text-xs text-leaf-900/60">Note: {r.notes}</p>}
                  {scores && (scores[r.id]
                    ? <p className="mt-1 text-xs"><span className="rounded bg-leaf-600 px-1.5 py-0.5 font-bold text-white">Match {scores[r.id].score}/100</span> <span className="text-leaf-900/70">{scores[r.id].reasons.join(' · ')}</span></p>
                    : <p className="mt-1 text-xs text-leaf-900/50">Not a match for this request</p>)}
                </div>
                <select aria-label={`Status of ${table === 'offers' ? 'offer' : 'request'} ${r.id}`} value={r.status}
                  onChange={(e) => onStatus(table, r.id, e.target.value as ListingStatus)}
                  className="rounded-lg border border-leaf-600/30 bg-white px-2 py-1 text-xs">
                  {LISTING_STATUSES.map((s) => <option key={s} value={s}>{T.listing[s]}</option>)}
                </select>
              </div>
              <button className={`mt-2 ${isSel ? btnGreen : btnLine}`} onClick={() => onSelect(r.id)}>
                {isSel ? 'Picked (click to unpick)' : 'Pick'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------- create a match ----------
function NewMatch({ req, off, who, run, onDone }: {
  req: BuyRequest; off: Offer; who: (r: Offer | BuyRequest) => Who
  run: (fn: () => PromiseLike<{ error: { message: string } | null }>, ok?: string) => Promise<boolean>
  onDone: (ok: boolean) => void
}) {
  const [f, setF] = useState({
    quantity: String(Math.min(req.quantity, off.quantity)), unit: req.unit as Unit,
    seller: off.price_hint != null ? String(off.price_hint) : '', buyer: req.price_max != null ? String(req.price_max) : '',
    pickup: '', delivery: '', notes: '', markMatched: true,
  })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  const qty = Number(f.quantity)
  const seller = num(f.seller)
  const buyer = num(f.buyer)
  const warnings = [
    req.unit !== off.unit && `Units differ: request is in ${T.units[req.unit]}, offer in ${T.units[off.unit]}. Check the quantity.`,
    req.kind === 'raw' && req.waste_code !== off.waste_code && `Waste types differ: ${wasteName(req.waste_code)} wanted, ${wasteName(off.waste_code)} offered.`,
    req.grade && off.grade && req.grade !== off.grade && `Grades differ: ${req.grade} wanted, ${off.grade} offered.`,
    req.unit === off.unit && qty > off.quantity && `More than the offer has (${off.quantity}).`,
    seller != null && buyer != null && buyer < seller && 'The buyer price is below the seller price: AgriLoop would lose money.',
    req.price_max != null && buyer != null && buyer > req.price_max && `Above the buyer's highest price (${rupees(req.price_max)}).`,
  ].filter(Boolean) as string[]

  async function submit(e: FormEvent) {
    e.preventDefault()
    setErr('')
    if (!(qty > 0)) return setErr('Enter a quantity above 0.')
    if (req.kind !== off.kind) return setErr('A raw-waste request can only be matched with a raw-waste offer, and a product with a product.')
    if ((seller != null && seller < 0) || (buyer != null && buyer < 0)) return setErr('Prices cannot be negative.')
    setBusy(true)
    const ok = await run(async () => {
      const m = await supabase.from('matches').insert({
        offer_id: off.id, request_id: req.id, quantity: qty, unit: f.unit,
        price_to_seller: seller, price_to_buyer: buyer,
        pickup_date: f.pickup || null, delivery_date: f.delivery || null, notes: f.notes.trim() || null,
      })
      if (m.error || !f.markMatched) return m
      const a = await supabase.from('offers').update({ status: 'matched' }).eq('id', off.id)
      if (a.error) return a
      return supabase.from('requests').update({ status: 'matched' }).eq('id', req.id)
    }, `Match created: request #${req.id} with offer #${off.id}. Both people now see it under My matches.`)
    setBusy(false)
    onDone(ok)
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border-2 border-leaf-600 bg-leaf-50 p-5">
      <h3 className="text-lg font-bold text-leaf-900">New match</h3>
      <div className="mt-2 grid gap-1 text-sm text-leaf-900/85 md:grid-cols-2">
        <p><b>Buyer:</b> {who(req).name} · request #{req.id} · {itemName(req)} · {req.quantity} {T.units[req.unit]} · {place(req)}</p>
        <p><b>Seller:</b> {who(off).name} · offer #{off.id} · {itemName(off)} · {off.quantity} {T.units[off.unit]} · {place(off)}</p>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-4">
        <Field label="Quantity"><input className={input} type="number" min="0" step="any" value={f.quantity} onChange={set('quantity')} required /></Field>
        <Field label="Unit">
          <select className={input} value={f.unit} onChange={set('unit')}>{UNITS.map((u) => <option key={u} value={u}>{T.units[u]}</option>)}</select>
        </Field>
        <Field label="We pay the seller, ₹ per unit"><input className={input} type="number" min="0" step="any" value={f.seller} onChange={set('seller')} /></Field>
        <Field label="Buyer pays us, ₹ per unit"><input className={input} type="number" min="0" step="any" value={f.buyer} onChange={set('buyer')} /></Field>
        <Field label="Pickup date"><input className={input} type="date" value={f.pickup} onChange={set('pickup')} /></Field>
        <Field label="Delivery date"><input className={input} type="date" value={f.delivery} onChange={set('delivery')} /></Field>
        <Field label="Notes (team only)" wide><input className={input} value={f.notes} onChange={set('notes')} maxLength={1000} /></Field>
      </div>
      {seller != null && buyer != null && qty > 0 && (
        <p className="mt-3 text-sm text-leaf-900">
          Gross margin: {rupees(buyer - seller)} per unit × {qty} = <b>{rupees((buyer - seller) * qty)}</b>
          <span className="text-leaf-900/60"> (before transport and handling costs)</span>
        </p>
      )}
      {warnings.length > 0 && (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-soil-600">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>
      )}
      <label className="mt-3 flex items-center gap-2 text-sm text-leaf-900/80">
        <input type="checkbox" checked={f.markMatched} onChange={(e) => setF({ ...f, markMatched: e.target.checked })} />
        Mark the request and the offer as matched (untick if only part of the quantity is used)
      </label>
      {err && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-800">{err}</p>}
      <button className={`mt-4 ${btnGreen}`} disabled={busy}>{busy ? 'Saving…' : 'Create match'}</button>
    </form>
  )
}

// ---------- existing matches ----------
function MatchList({ matches, offers, requests, who, run }: {
  matches: Match[]; offers: Offer[]; requests: BuyRequest[]; who: (r: Offer | BuyRequest) => Who
  run: (fn: () => PromiseLike<{ error: { message: string } | null }>, ok?: string) => Promise<boolean>
}) {
  const [editing, setEditing] = useState<number | null>(null)
  const totals = useMemo(() => {
    const live = matches.filter((m) => m.status !== 'cancelled' && m.price_to_buyer != null && m.price_to_seller != null)
    return live.reduce((s, m) => s + (m.price_to_buyer! - m.price_to_seller!) * m.quantity, 0)
  }, [matches])

  async function move(m: Match, status: MatchStatus) {
    const o = offers.find((x) => x.id === m.offer_id)
    const r = requests.find((x) => x.id === m.request_id)
    if (status === 'cancelled') {
      if (!window.confirm(`Cancel match #${m.id}? The request and the offer will be opened again so they can be matched with someone else.`)) return
      await run(async () => {
        const a = await supabase.from('matches').update({ status }).eq('id', m.id)
        if (a.error) return a
        if (o?.status === 'matched') { const b = await supabase.from('offers').update({ status: 'open' }).eq('id', o.id); if (b.error) return b }
        if (r?.status === 'matched') return supabase.from('requests').update({ status: 'open' }).eq('id', r.id)
        return a
      }, `Match #${m.id} cancelled.`)
      return
    }
    await run(() => supabase.from('matches').update({ status }).eq('id', m.id), `Match #${m.id}: ${T.matchStatus[status]}.`)
  }

  return (
    <div>
      <h3 className="mb-1 font-semibold text-leaf-900">Matches ({matches.length})</h3>
      {matches.length > 0 && (
        <p className="mb-3 text-sm text-leaf-900/70">Gross margin on all matches that are not cancelled: <b>{rupees(totals)}</b> (before transport and handling)</p>
      )}
      {matches.length === 0 && <p className="text-sm text-leaf-900/60">No matches yet.</p>}
      <div className="space-y-3">
        {matches.map((m) => {
          const o = offers.find((x) => x.id === m.offer_id)
          const r = requests.find((x) => x.id === m.request_id)
          const step = MATCH_STEPS.indexOf(m.status)
          const next = step >= 0 && step < MATCH_STEPS.length - 1 ? MATCH_STEPS[step + 1] : null
          return (
            <div key={m.id} className={`rounded-xl border bg-white p-4 ${m.status === 'cancelled' ? 'border-stone-300 opacity-75' : 'border-leaf-600/15'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-leaf-900">Match #{m.id} · {o ? itemName(o) : `offer #${m.offer_id}`} · {m.quantity} {T.units[m.unit]}</p>
                  <p className="text-leaf-900/80">Seller: {o ? `${who(o).name} · ${place(o)}` : '–'} · gets {m.price_to_seller != null ? `${rupees(m.price_to_seller)}/unit` : 'price not set'}</p>
                  <p className="text-leaf-900/80">Buyer: {r ? `${who(r).name} · ${place(r)}` : '–'} · pays {m.price_to_buyer != null ? `${rupees(m.price_to_buyer)}/unit` : 'price not set'}</p>
                  <p className="text-xs text-leaf-900/60">
                    {m.pickup_date && `Pickup ${fmt(m.pickup_date)} · `}{m.delivery_date && `Delivery ${fmt(m.delivery_date)} · `}Created {fmt(m.created_at)}
                    {m.notes && ` · Note: ${m.notes}`}
                  </p>
                </div>
                {m.status === 'cancelled' ? (
                  <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-700">Cancelled</span>
                ) : (
                  <ol className="flex flex-wrap gap-1">
                    {MATCH_STEPS.map((s, i) => (
                      <li key={s} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${i < step ? 'bg-leaf-100 text-leaf-800' : i === step ? 'bg-leaf-600 text-white' : 'bg-stone-100 text-stone-500'}`}>
                        {T.matchStatus[s]}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
              {m.status !== 'cancelled' && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-leaf-600/10 pt-3">
                  {next && <button className={btnGreen} onClick={() => move(m, next)}>Move to: {T.matchStatus[next]}</button>}
                  {step > 0 && <button className={btnLine} onClick={() => move(m, MATCH_STEPS[step - 1])}>Back to: {T.matchStatus[MATCH_STEPS[step - 1]]}</button>}
                  <button className={btnLine} onClick={() => setEditing(editing === m.id ? null : m.id)}>{editing === m.id ? 'Close' : 'Edit prices and dates'}</button>
                  {m.status !== 'paid' && <button className={btnRed} onClick={() => move(m, 'cancelled')}>Cancel match</button>}
                </div>
              )}
              {editing === m.id && <EditMatch m={m} run={run} onDone={() => setEditing(null)} />}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function EditMatch({ m, run, onDone }: {
  m: Match; run: (fn: () => PromiseLike<{ error: { message: string } | null }>, ok?: string) => Promise<boolean>; onDone: () => void
}) {
  const [f, setF] = useState({
    quantity: String(m.quantity), seller: m.price_to_seller?.toString() ?? '', buyer: m.price_to_buyer?.toString() ?? '',
    pickup: m.pickup_date ?? '', delivery: m.delivery_date ?? '', notes: m.notes ?? '',
  })
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  async function save(e: FormEvent) {
    e.preventDefault()
    const ok = await run(() => supabase.from('matches').update({
      quantity: Number(f.quantity), price_to_seller: num(f.seller), price_to_buyer: num(f.buyer),
      pickup_date: f.pickup || null, delivery_date: f.delivery || null, notes: f.notes.trim() || null,
    }).eq('id', m.id), `Match #${m.id} saved.`)
    if (ok) onDone()
  }
  return (
    <form onSubmit={save} className="mt-3 grid gap-3 rounded-lg bg-leaf-50 p-3 md:grid-cols-3">
      <Field label="Quantity"><input className={input} type="number" min="0" step="any" value={f.quantity} onChange={set('quantity')} required /></Field>
      <Field label="We pay the seller, ₹ per unit"><input className={input} type="number" min="0" step="any" value={f.seller} onChange={set('seller')} /></Field>
      <Field label="Buyer pays us, ₹ per unit"><input className={input} type="number" min="0" step="any" value={f.buyer} onChange={set('buyer')} /></Field>
      <Field label="Pickup date"><input className={input} type="date" value={f.pickup} onChange={set('pickup')} /></Field>
      <Field label="Delivery date"><input className={input} type="date" value={f.delivery} onChange={set('delivery')} /></Field>
      <Field label="Notes (team only)"><input className={input} value={f.notes} onChange={set('notes')} maxLength={1000} /></Field>
      <div><button className={btnGreen}>Save</button></div>
    </form>
  )
}

// ---------- add an offer or request on someone's behalf ----------
// For farmers without a login (entered by the field team) and for buyers who called us.
function AddForOthers({ farmers, orgs, onSaved, onError }: {
  farmers: { farmer_id: string; name: string }[]; orgs: { org_id: string; name: string; district: string }[]
  onSaved: (msg: string) => void; onError: (msg: string) => void
}) {
  const [codes, setCodes] = useState<string[]>([])
  const [f, setF] = useState({
    what: 'offer' as 'offer' | 'request', kind: 'raw' as Kind, owner: '', waste_code: '', product: '', grade: '' as Grade | '',
    quantity: '', unit: 'tonnes' as Unit, frequency: 'once', date: '', district: 'Tumakuru', taluk: 'Gubbi', village: '', price: '', notes: '',
  })
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  useEffect(() => { wasteCodes().then(({ data }) => setCodes((data ?? []).map((c) => c.code))) }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!(Number(f.quantity) > 0)) return onError('Enter a quantity above 0.')
    if (f.kind === 'raw' && !f.waste_code) return onError('Choose the type of waste.')
    if (f.kind === 'product' && f.product.trim().length < 2) return onError('Write the product name.')
    const common = {
      kind: f.kind, quantity: Number(f.quantity), unit: f.unit, district: f.district.trim(), taluk: f.taluk.trim() || null,
      notes: f.notes.trim() || null, grade: f.grade || null,
      ...(f.kind === 'raw' ? { waste_code: f.waste_code } : { product: f.product.trim() }),
    }
    const { error } = f.what === 'offer'
      ? await supabase.from('offers').insert({ ...common, farmer_id: f.owner || null, village: f.village.trim() || null, ready_from: f.date || null, price_hint: num(f.price) })
      : await supabase.from('requests').insert({ ...common, org_id: f.owner || null, frequency: f.frequency, needed_by: f.date || null, price_max: num(f.price) })
    if (error) onError(error.message)
    else onSaved(f.what === 'offer' ? 'Offer added.' : 'Request added.')
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-leaf-600/20 bg-white p-5 md:grid-cols-4">
      <Field label="What">
        <select className={input} value={f.what} onChange={(e) => setF({ ...f, what: e.target.value as 'offer' | 'request', owner: '' })}>
          <option value="offer">Offer (has it to sell)</option>
          <option value="request">Request (wants to buy)</option>
        </select>
      </Field>
      <Field label="Kind">
        <select className={input} value={f.kind} onChange={set('kind')}>
          <option value="raw">Raw farm waste</option>
          <option value="product">Finished product</option>
        </select>
      </Field>
      <Field label={f.what === 'offer' ? 'Farmer (from the farmers list)' : 'Organisation (from the organisations list)'} wide>
        <select className={input} value={f.owner} onChange={set('owner')}>
          <option value="">Not linked</option>
          {f.what === 'offer'
            ? farmers.map((x) => <option key={x.farmer_id} value={x.farmer_id}>{x.name} ({x.farmer_id})</option>)
            : orgs.map((x) => <option key={x.org_id} value={x.org_id}>{x.name} · {x.district}</option>)}
        </select>
      </Field>
      {f.kind === 'raw' ? (
        <>
          <Field label="Waste type" wide>
            <select className={input} value={f.waste_code} onChange={set('waste_code')}>
              <option value="">Choose…</option>
              {groupByCrop(codes).map(([crop, list]) => (
                <optgroup key={crop} label={T.crops[crop as keyof typeof T.crops] ?? crop}>
                  {list.map((c) => <option key={c} value={c}>{wasteName(c)}</option>)}
                </optgroup>
              ))}
            </select>
          </Field>
          <Field label="Grade">
            <select className={input} value={f.grade} onChange={set('grade')}>
              <option value="">Not graded</option>
              {GRADES.map((g) => <option key={g} value={g}>{T.grades[g]}</option>)}
            </select>
          </Field>
        </>
      ) : (
        <Field label="Product" wide><input className={input} value={f.product} onChange={set('product')} maxLength={120} /></Field>
      )}
      <Field label="Quantity"><input className={input} type="number" min="0" step="any" value={f.quantity} onChange={set('quantity')} required /></Field>
      <Field label="Unit"><select className={input} value={f.unit} onChange={set('unit')}>{UNITS.map((u) => <option key={u} value={u}>{T.units[u]}</option>)}</select></Field>
      {f.what === 'request' && (
        <Field label="How often">
          <select className={input} value={f.frequency} onChange={set('frequency')}>
            <option value="once">Once</option><option value="weekly">Every week</option><option value="monthly">Every month</option>
          </select>
        </Field>
      )}
      <Field label={f.what === 'offer' ? 'Ready from' : 'Needed by'}><input className={input} type="date" value={f.date} onChange={set('date')} /></Field>
      <Field label="District"><input className={input} list={DISTRICT_LIST_ID} value={f.district} onChange={set('district')} required /><DistrictOptions /></Field>
      <Field label="Taluk"><input className={input} value={f.taluk} onChange={set('taluk')} /></Field>
      {f.what === 'offer' && <Field label="Village"><input className={input} value={f.village} onChange={set('village')} maxLength={80} /></Field>}
      <Field label={f.what === 'offer' ? 'Asking price, ₹ per unit' : 'Highest price, ₹ per unit'}><input className={input} type="number" min="0" step="any" value={f.price} onChange={set('price')} /></Field>
      <Field label="Notes" wide><input className={input} value={f.notes} onChange={set('notes')} maxLength={1000} /></Field>
      <div className="md:col-span-4"><button className={btnGreen}>Add {f.what}</button></div>
    </form>
  )
}
