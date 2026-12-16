import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Profile } from '../lib/auth'
import { DISTRICT_LIST_ID, DistrictOptions, groupByCrop } from '../components/Places'
import { SuggestionList } from '../components/Match'
import { Link } from 'react-router-dom'
import { uploadPhoto } from '../lib/shop'
import {
  GRADES, MATCH_STEPS, UNITS, addOffer, addRequest, myMatches, myOffers, myRequests, wasteCodes,
  withdrawOffer, withdrawRequest,
  type BuyRequest, type Grade, type Kind, type MyMatch, type Offer, type Unit,
} from '../lib/market'

// Dashboard for approved factories (processor) and companies (enterprise), shown on /account.
// The database decides what each person may see and change (migration 0005); this page only shows it.

const input = 'w-full rounded-xl border border-leaf-600/30 bg-white px-3 py-2.5 text-base focus:border-leaf-600 focus:outline-none'
const primaryBtn = 'rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white hover:bg-leaf-700 disabled:opacity-60'
const outlineBtn = 'rounded-xl border-2 border-leaf-600 px-4 py-2 font-semibold text-leaf-700 hover:bg-leaf-50'

type Tab = 'need' | 'sell' | 'buy' | 'have' | 'matches'
type WasteCode = { code: string; crop: string; waste: string; form: string; condition: string }
// need = factory wants raw waste; sell = factory offers product; buy = company wants product; have = farmer offers raw waste
type Mode = 'need' | 'sell' | 'buy' | 'have'

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-leaf-900">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-leaf-900/60">{hint}</span>}
    </label>
  )
}

/** "Areca leaf sheath (loose, dry)" in the chosen language. */
function useWasteLabel() {
  const { t } = useTranslation()
  return (code: string | null) => {
    if (!code) return ''
    const [crop, waste, form, condition] = code.split('.')
    const w = (group: string, key: string | undefined) =>
      key ? t(`market.${group}.${key}`, { defaultValue: key.toLowerCase() }) : ''
    const extra = [w('forms', form), w('conditions', condition)].filter(Boolean).join(', ')
    return `${w('crops', crop)} ${w('wastes', waste)}${extra ? ` (${extra})` : ''}`
  }
}

function useDate() {
  const { i18n } = useTranslation()
  return (d: string | null) =>
    d ? new Date(d).toLocaleDateString(i18n.language === 'en' ? 'en-IN' : `${i18n.language}-IN`, { day: 'numeric', month: 'short', year: 'numeric' }) : ''
}

export function RoleDashboard({ profile }: { profile: Profile }) {
  const { t } = useTranslation()
  const tabs: Tab[] = profile.role === 'processor' ? ['need', 'sell', 'matches']
    : profile.role === 'farmer' ? ['have', 'matches'] : ['buy', 'matches']
  const [tab, setTab] = useState<Tab>(tabs[0])
  const wantsPost = typeof window !== 'undefined' && window.location.hash === '#post'
  useEffect(() => {
    if (wantsPost) document.getElementById('post')?.scrollIntoView({ behavior: 'smooth' })
  }, [wantsPost])

  return (
    <div className="mt-10 max-w-4xl" id="post">
      <h2 className="text-2xl font-bold text-leaf-900">{t('market.dashTitle')}</h2>
      <p className="mt-2 text-leaf-900/80">{profile.role === 'farmer' ? t('market.farmerIntro') : t('market.dashIntro')}</p>
      <div className="mt-5 flex flex-wrap gap-2" role="tablist">
        {tabs.map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`rounded-xl px-4 py-2 font-semibold ${tab === k ? 'bg-leaf-600 text-white' : 'border border-leaf-600/30 bg-white text-leaf-800 hover:bg-leaf-50'}`}>
            {t(`market.tabs.${k === 'matches' && profile.role === 'farmer' ? 'sales' : k}`)}
          </button>
        ))}
      </div>
      <div className="mt-5">
        {tab === 'matches' ? <MatchList /> : <Listings key={tab} mode={tab} profile={profile} startAdding={wantsPost && tab === tabs[0]} />}
      </div>
    </div>
  )
}

// ---------- my requests / offers ----------
function Listings({ mode, profile, startAdding }: { mode: Mode; profile: Profile; startAdding?: boolean }) {
  const { t } = useTranslation()
  const wasteLabel = useWasteLabel()
  const date = useDate()
  const isOffer = mode === 'sell' || mode === 'have'
  const kind: Kind = mode === 'need' || mode === 'have' ? 'raw' : 'product'
  const [rows, setRows] = useState<(Offer | BuyRequest)[] | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [adding, setAdding] = useState(!!startAdding)
  const [open, setOpen] = useState<number | null>(null)

  async function load() {
    const { data, error } = isOffer ? await myOffers() : await myRequests()
    if (error) { setError(t('market.loadError')); setRows([]); return }
    setError('')
    // Only the person's own rows come back; keep the kind this tab is about.
    setRows((data ?? []).filter((r) => r.kind === kind))
  }
  useEffect(() => { load() }, [])

  async function withdraw(id: number) {
    if (!window.confirm(t('market.withdrawConfirm'))) return
    const { error } = isOffer ? await withdrawOffer(id) : await withdrawRequest(id)
    if (error) setError(t('market.withdrawError'))
    else { setNotice(''); load() }
  }

  const addLabel = { need: t('market.addNeed'), sell: t('market.addSell'), buy: t('market.addBuy'), have: t('market.addHave') }[mode]
  const emptyLabel = { need: t('market.emptyNeed'), sell: t('market.emptySell'), buy: t('market.emptyBuy'), have: t('market.emptyHave') }[mode]

  return (
    <div>
      {adding ? (
        <ListingForm mode={mode} profile={profile} onCancel={() => setAdding(false)}
          onSaved={() => { setAdding(false); setNotice(t('market.saved')); load() }} />
      ) : (
        <button className={primaryBtn} onClick={() => { setAdding(true); setNotice('') }}>{addLabel}</button>
      )}
      {notice && <p role="status" className="mt-4 rounded-xl bg-leaf-50 px-4 py-3 text-sm text-leaf-900">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <div className="mt-6 space-y-3">
        {rows === null && <p>{t('market.loading')}</p>}
        {rows?.length === 0 && !error && <p className="text-leaf-900/70">{emptyLabel}</p>}
        {rows?.map((r) => {
          const price = 'price_max' in r ? r.price_max : (r as Offer).price_hint
          const freq = 'frequency' in r ? r.frequency : null
          return (
            <div key={r.id} className="rounded-2xl border border-leaf-600/15 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-leaf-900">
                    {r.kind === 'raw' ? (r.waste_code ? wasteLabel(r.waste_code) : r.item_name) : r.product}
                    {r.grade && <span className="ml-2 text-sm font-normal text-leaf-900/70">{t('market.grade')}: {t(`market.grades.${r.grade}`)}</span>}
                  </p>
                  <p className="text-sm text-leaf-900/80">
                    {freq
                      ? t('market.every', { qty: r.quantity, unit: t(`market.units.${r.unit}`), freq: t(`market.frequencies.${freq}`) })
                      : `${r.quantity} ${t(`market.units.${r.unit}`)}`}
                    {' · '}{[r.taluk, r.district].filter(Boolean).join(', ')}
                  </p>
                  {price != null && (
                    <p className="text-sm text-leaf-900/70">{t(isOffer ? 'market.askShown' : 'market.maxShown', { price })}</p>
                  )}
                  {r.notes && <p className="mt-1 text-sm text-leaf-900/70">{r.notes}</p>}
                  {r.status === 'open' && (
                    <Link to={`/listing/${isOffer ? 'sell' : 'buy'}/${r.id}`} className="mt-1 inline-block text-sm font-semibold text-leaf-700 underline">View on the marketplace →</Link>
                  )}
                  <p className="mt-1 text-xs text-leaf-900/50">{t('market.added', { date: date(r.created_at) })}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${r.status === 'open' ? 'bg-leaf-100 text-leaf-800' : r.status === 'matched' ? 'bg-sky-100 text-sky-800' : 'bg-stone-200 text-stone-700'}`}>
                    {t(`market.listing.${r.status}`)}
                  </span>
                  {r.status === 'open' && r.owner_id === profile.user_id && (
                    <button className={outlineBtn} onClick={() => withdraw(r.id)}>{t('market.withdraw')}</button>
                  )}
                  {r.status === 'open' && r.owner_id !== profile.user_id && (
                    <span className="max-w-40 text-xs text-leaf-900/60">{t('market.callToChange')}</span>
                  )}
                </div>
              </div>
              {r.status === 'open' && (
                <div className="mt-3 border-t border-leaf-600/10 pt-3">
                  <button className={outlineBtn} onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id}>
                    {open === r.id ? t('match.hide') : isOffer ? t('match.findBuyers') : t('match.findSellers')}
                  </button>
                  {open === r.id && <SuggestionList side={isOffer ? 'offer' : 'request'} listingId={r.id} />}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------- add form ----------
function ListingForm({ mode, profile, onCancel, onSaved }: {
  mode: Mode; profile: Profile; onCancel: () => void; onSaved: () => void
}) {
  const { t } = useTranslation()
  const wasteLabel = useWasteLabel()
  const isRaw = mode === 'need' || mode === 'have'
  const isOffer = mode === 'sell' || mode === 'have'
  const [codes, setCodes] = useState<WasteCode[]>([])
  const [f, setF] = useState({
    waste_code: '', product: '', grade: '' as Grade | '', quantity: '', unit: (isRaw ? 'tonnes' : 'pieces') as Unit,
    frequency: 'once' as 'once' | 'weekly' | 'monthly', date: '', district: profile.district ?? '', taluk: profile.taluk ?? '',
    price: '', notes: '', village: '', item_name: '', description: '',
  })
  const [pricePublic, setPricePublic] = useState(true)
  const [photo, setPhoto] = useState<File | null>(null)
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null)
  const [gpsMsg, setGpsMsg] = useState('')
  function askLocation() {
    if (!navigator.geolocation) return setGpsMsg(t('match.locationError'))
    navigator.geolocation.getCurrentPosition(
      (p) => { setGps({ lat: Number(p.coords.latitude.toFixed(4)), lng: Number(p.coords.longitude.toFixed(4)) }); setGpsMsg(t('match.locationSet')) },
      () => setGpsMsg(t('match.locationError')),
      { timeout: 10000 },
    )
  }
  const other = f.waste_code === '__other'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  useEffect(() => {
    if (isRaw) wasteCodes().then(({ data }) => setCodes(data ?? []))
  }, [isRaw])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const quantity = Number(f.quantity)
    if (!(quantity > 0)) return setError(t('market.errQuantity'))
    if (isRaw && (!f.waste_code || (other && f.item_name.trim().length < 2))) return setError(t('market.errWaste'))
    if (!isRaw && f.product.trim().length < 2) return setError(t('market.errProduct'))
    if (f.district.trim().length < 2) return setError(t('market.errDistrict'))

    const common = {
      kind: (isRaw ? 'raw' : 'product') as Kind,
      quantity,
      unit: f.unit,
      district: f.district.trim(),
      taluk: f.taluk.trim() || null,
      notes: f.notes.trim() || null,
      ...(isRaw
        ? (other ? { item_name: f.item_name.trim(), grade: f.grade || null } : { waste_code: f.waste_code, grade: f.grade || null })
        : { product: f.product.trim() }),
      ...(gps ?? {}),
    }
    const price = f.price === '' ? null : Number(f.price)
    setBusy(true)
    let photo_path: string | null = null
    if (photo) {
      const up = await uploadPhoto(profile.user_id, photo)
      if (up.error) { setBusy(false); return setError(up.error) }
      photo_path = up.path
    }
    Object.assign(common, { description: f.description.trim() || null, photo_path, price_public: pricePublic })
    const { error } = isOffer
      ? await addOffer({ ...common, ready_from: f.date || null, price_hint: price, ...(mode === 'have' ? { village: f.village.trim() || null } : {}) })
      : await addRequest({ ...common, frequency: f.frequency, needed_by: f.date || null, price_max: price })
    setBusy(false)
    if (error) setError(t('market.saveError'))
    else onSaved()
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-leaf-600/20 bg-white p-5 md:grid-cols-2">
      {isRaw ? (
        <>
          <Field label={t('market.wasteType')}>
            <select className={input} value={f.waste_code} onChange={set('waste_code')} required>
              <option value="">{t('market.chooseWaste')}</option>
              {groupByCrop(codes.map((c) => c.code)).map(([crop, list]) => (
                <optgroup key={crop} label={t(`market.crops.${crop}`, { defaultValue: crop })}>
                  {list.map((c) => <option key={c} value={c}>{wasteLabel(c)}</option>)}
                </optgroup>
              ))}
              <option value="__other">{t('match.otherItem')}</option>
            </select>
          </Field>
          {other && (
            <Field label={t('match.otherItemLabel')} hint={t('match.otherItemHint')}>
              <input className={input} value={f.item_name} onChange={set('item_name')} required minLength={2} maxLength={80} />
            </Field>
          )}
          <Field label={t('market.grade')}>
            <select className={input} value={f.grade} onChange={set('grade')}>
              <option value="">{t('market.anyGrade')}</option>
              {GRADES.map((g) => <option key={g} value={g}>{t(`market.grades.${g}`)}</option>)}
            </select>
          </Field>
        </>
      ) : (
        <div className="md:col-span-2">
          <Field label={t('market.product')} hint={t('market.productHint')}>
            <input className={input} value={f.product} onChange={set('product')} required minLength={2} maxLength={120} />
          </Field>
        </div>
      )}
      <Field label={t('market.quantity')}>
        <input className={input} type="number" min="0" step="any" inputMode="decimal" value={f.quantity} onChange={set('quantity')} required />
      </Field>
      <Field label={t('market.unit')}>
        <select className={input} value={f.unit} onChange={set('unit')}>
          {UNITS.map((u) => <option key={u} value={u}>{t(`market.units.${u}`)}</option>)}
        </select>
      </Field>
      {!isOffer && (
        <Field label={t('market.frequency')}>
          <select className={input} value={f.frequency} onChange={set('frequency')}>
            {(['once', 'weekly', 'monthly'] as const).map((k) => <option key={k} value={k}>{t(`market.frequencies.${k}`)}</option>)}
          </select>
        </Field>
      )}
      <Field label={isOffer ? t('market.readyFrom') : t('market.neededBy')}>
        <input className={input} type="date" value={f.date} onChange={set('date')} />
      </Field>
      <Field label={t('market.district')}>
        <input className={input} list={DISTRICT_LIST_ID} value={f.district} onChange={set('district')} required maxLength={60} />
        <DistrictOptions />
      </Field>
      <Field label={t('market.taluk')}>
        <input className={input} value={f.taluk} onChange={set('taluk')} maxLength={60} />
      </Field>
      <div className="md:col-span-2">
        <button type="button" className={outlineBtn} onClick={askLocation}>📍 {t('match.useLocation')}</button>
        <span className="ml-3 text-sm text-leaf-900/70">{gpsMsg || t('match.locationHint')}</span>
      </div>
      {mode === 'have' && (
        <Field label={t('market.village')} hint={t('market.privateNote')}>
          <input className={input} value={f.village} onChange={set('village')} maxLength={80} />
        </Field>
      )}
      <div>
        <Field label={isOffer ? t('market.priceHint') : t('market.priceMax')}>
          <input className={input} type="number" min="0" step="any" inputMode="decimal" value={f.price} onChange={set('price')} />
        </Field>
        <label className="mt-2 flex items-center gap-2 text-sm text-leaf-900/80">
          <input type="checkbox" checked={pricePublic} onChange={(e) => setPricePublic(e.target.checked)} />
          Show this price on the marketplace
        </label>
      </div>
      <div className="md:col-span-2">
        <Field label="Description (shown on the marketplace)" hint="Quality, packing, how it is stored, pickup details…">
          <textarea className={input} rows={3} maxLength={600} value={f.description} onChange={set('description')} />
        </Field>
      </div>
      <div className="md:col-span-2">
        <Field label="Photo (optional, under 3 MB)">
          <input className={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
        </Field>
      </div>
      <div className="md:col-span-2">
        <Field label={t('market.notes')} hint="Private: only the AgriLoop team sees this">
          <textarea className={input} rows={2} maxLength={1000} value={f.notes} onChange={set('notes')} />
        </Field>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 md:col-span-2">{error}</p>}
      <div className="flex gap-3 md:col-span-2">
        <button className={primaryBtn} disabled={busy}>{busy ? t('market.saving') : t('market.save')}</button>
        <button type="button" className={outlineBtn} onClick={onCancel}>{t('market.cancel')}</button>
      </div>
    </form>
  )
}

// ---------- my matches ----------
function MatchList() {
  const { t } = useTranslation()
  const wasteLabel = useWasteLabel()
  const date = useDate()
  const [rows, setRows] = useState<MyMatch[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    myMatches().then(({ data, error }) => {
      if (error) setError(t('market.loadError'))
      setRows((data ?? []) as MyMatch[])
    })
  }, [t])

  if (rows === null) return <p>{t('market.loading')}</p>
  if (error) return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
  if (rows.length === 0) return <p className="text-leaf-900/70">{t('market.emptyMatches')}</p>

  return (
    <div className="space-y-3">
      {rows.map((m) => {
        const step = MATCH_STEPS.indexOf(m.status)
        return (
          <div key={`${m.my_side}-${m.match_id}`} className="rounded-2xl border border-leaf-600/15 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-leaf-700">{m.my_side === 'seller' ? t('market.youSell') : t('market.youBuy')}</p>
            <p className="font-semibold text-leaf-900">
              {m.kind === 'raw' ? wasteLabel(m.waste_code) : m.product}
              {m.grade && <span className="ml-2 text-sm font-normal text-leaf-900/70">{t('market.grade')}: {t(`market.grades.${m.grade}`)}</span>}
            </p>
            <p className="text-sm text-leaf-900/80">
              {m.quantity} {t(`market.units.${m.unit}`)}
              {' · '}{m.my_price != null ? t('market.yourPrice', { price: m.my_price }) : t('market.priceTbc')}
            </p>
            {m.my_side === 'buyer' && (
              <p className="text-sm text-leaf-900/70">{t('market.fromPlace', { place: [m.from_taluk, m.from_district].filter(Boolean).join(', ') })}</p>
            )}
            {(m.pickup_date || m.delivery_date) && (
              <p className="text-sm text-leaf-900/70">
                {[m.pickup_date && t('market.pickup', { date: date(m.pickup_date) }), m.delivery_date && t('market.delivery', { date: date(m.delivery_date) })].filter(Boolean).join(' · ')}
              </p>
            )}
            {m.status === 'cancelled' ? (
              <p className="mt-3 inline-block rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-700">{t('market.matchStatus.cancelled')}</p>
            ) : (
              <ol className="mt-3 flex flex-wrap gap-1.5">
                {MATCH_STEPS.map((s, i) => (
                  <li key={s} aria-current={i === step ? 'step' : undefined}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${i < step ? 'bg-leaf-100 text-leaf-800' : i === step ? 'bg-leaf-600 text-white' : 'bg-stone-100 text-stone-500'}`}>
                    {t(`market.matchStatus.${s}`)}
                  </li>
                ))}
              </ol>
            )}
          </div>
        )
      })}
    </div>
  )
}
