import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DISTRICT_LIST_ID, DistrictOptions } from '../components/Places'
import { useItemLabel } from '../components/Match'
import { useAuth } from '../lib/auth'
import { browse, itemIcon, photoUrl, rupees, shortDate, timeAgo, type BrowseFilters, type ListingCard, type Side } from '../lib/shop'
import { useTranslation } from 'react-i18next'

// Public marketplace: everything for sale and everything wanted, with search, filters and distance.

const input = 'w-full rounded-xl border border-leaf-600/30 bg-white px-3 py-2.5 text-sm focus:border-leaf-600 focus:outline-none'

export function VerifiedBadge({ small }: { small?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-sky-100 font-semibold text-sky-800 ${small ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs'}`}
      title="Checked by the AgriLoop team">✓ Verified</span>
  )
}

export function ListingTile({ l }: { l: ListingCard }) {
  const label = useItemLabel()
  const { t } = useTranslation()
  const img = photoUrl(l.photo_path)
  return (
    <Link to={`/listing/${l.side}/${l.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-leaf-600/15 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className={`relative flex h-36 items-center justify-center ${l.side === 'sell' ? 'bg-leaf-50' : 'bg-amber-50'}`}>
        {img ? <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />
          : <span className="text-6xl" aria-hidden>{itemIcon(l)}</span>}
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold ${l.side === 'sell' ? 'bg-leaf-600 text-white' : 'bg-amber-400 text-amber-950'}`}>
          {l.side === 'sell' ? 'FOR SALE' : 'WANTED'}
        </span>
        {l.is_mine && <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-leaf-800">Yours</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-leaf-700">{l.kind === 'raw' ? 'Crop waste' : 'Product'}{l.grade ? ` · Grade ${l.grade}` : ''}</p>
        <h3 className="mt-0.5 font-bold leading-snug text-leaf-900 group-hover:underline">{label(l)}</h3>
        <p className="mt-1 text-sm text-leaf-900/80">
          {Number(l.quantity).toLocaleString('en-IN')} {t(`market.units.${l.unit}`)}
          {l.frequency && l.frequency !== 'once' ? ` · ${l.frequency}` : ''}
        </p>
        <p className="text-sm text-leaf-900/70">
          📍 {[l.taluk, l.district].filter(Boolean).join(', ')}
          {l.distance_km != null && <span className="font-semibold text-leaf-800"> · {Math.round(l.distance_km)} km</span>}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <p className="text-lg font-bold text-leaf-900">
              {l.price != null ? <>{rupees(l.price)}<span className="text-xs font-normal text-leaf-900/60"> / {t(`market.units.${l.unit}`).replace(/s$/, '')}</span></> : <span className="text-sm font-semibold text-leaf-900/60">Price on request</span>}
            </p>
            {l.date && <p className="text-xs text-leaf-900/60">{l.side === 'sell' ? 'Ready' : 'Needed by'} {shortDate(l.date)}</p>}
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-leaf-900/80">{l.seller_name}</p>
            <div className="mt-0.5 flex items-center justify-end gap-1">
              {l.verified && <VerifiedBadge small />}
              <span className="text-[10px] text-leaf-900/50">{timeAgo(l.created_at)}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default function Browse() {
  const { profile } = useAuth()
  const [params, setParams] = useSearchParams()
  const side = (params.get('side') as Side | null) ?? null
  const [q, setQ] = useState(params.get('q') ?? '')
  const [kind, setKind] = useState<'' | 'raw' | 'product'>('')
  const [district, setDistrict] = useState('')
  const [sort, setSort] = useState<NonNullable<BrowseFilters['sort']>>('newest')
  const [maxKm, setMaxKm] = useState('')
  const [here, setHere] = useState<{ lat: number; lng: number; label: string } | null>(null)
  const [gpsMsg, setGpsMsg] = useState('')
  const [rows, setRows] = useState<ListingCard[] | null>(null)
  const [error, setError] = useState('')

  // Start from the location saved on the profile, if any.
  useEffect(() => {
    if (profile?.lat != null && profile.lng != null && !here)
      setHere({ lat: Number(profile.lat), lng: Number(profile.lng), label: 'your saved location' })
  }, [profile, here])

  const filters = useMemo<BrowseFilters>(() => ({
    side, kind: kind || null, q: params.get('q') ?? '', district, sort,
    lat: here?.lat ?? null, lng: here?.lng ?? null, maxKm: maxKm && here ? Number(maxKm) : null,
  }), [side, kind, params, district, sort, here, maxKm])

  useEffect(() => {
    let alive = true
    browse(filters).then(({ data, error }) => {
      if (!alive) return
      setError(error ? 'Could not load listings. Please refresh.' : '')
      setRows(data)
    })
    return () => { alive = false }
  }, [filters])

  function locate() {
    setGpsMsg('Finding you…')
    navigator.geolocation?.getCurrentPosition(
      (p) => { setHere({ lat: p.coords.latitude, lng: p.coords.longitude, label: 'your current location' }); setGpsMsg(''); setSort('nearest') },
      () => setGpsMsg('Location not allowed. Pick a district instead.'),
      { timeout: 10000 },
    )
  }

  const setSide = (s: Side | null) => {
    const next = new URLSearchParams(params)
    if (s) next.set('side', s); else next.delete('side')
    setParams(next, { replace: true })
  }
  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const next = new URLSearchParams(params)
    if (q.trim()) next.set('q', q.trim()); else next.delete('q')
    setParams(next, { replace: true })
  }
  const tab = (on: boolean) => `rounded-full px-4 py-2 text-sm font-semibold ${on ? 'bg-leaf-700 text-white' : 'bg-white text-leaf-800 border border-leaf-600/30 hover:bg-leaf-50'}`

  return (
    <div>
      <div className="bg-gradient-to-br from-leaf-700 to-leaf-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <h1 className="text-3xl font-bold md:text-4xl">AgriLoop Marketplace</h1>
          <p className="mt-2 max-w-2xl text-white/85">Buy and sell crop waste and farm-waste products across India. Chat safely inside AgriLoop, agree a price, and pay securely.</p>
          <form onSubmit={submitSearch} className="mt-6 flex max-w-2xl gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: areca sheath, paddy straw, leaf plates, Tumakuru…"
              className="flex-1 rounded-xl border-0 bg-white px-4 py-3 text-leaf-900 placeholder:text-leaf-900/50 focus:outline-none focus:ring-2 focus:ring-amber-300" aria-label="Search listings" />
            <button className="rounded-xl bg-amber-400 px-6 py-3 font-bold text-amber-950 hover:bg-amber-300">Search</button>
          </form>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/account#post" className="rounded-xl bg-white px-5 py-2.5 font-semibold text-leaf-800 hover:bg-leaf-50">+ Post a listing</Link>
            <Link to="/market" className="rounded-xl border border-white/40 px-5 py-2.5 font-semibold text-white hover:bg-white/10">See prices & demand</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center gap-2">
          <button className={tab(side === null)} onClick={() => setSide(null)}>All</button>
          <button className={tab(side === 'sell')} onClick={() => setSide('sell')}>For sale</button>
          <button className={tab(side === 'buy')} onClick={() => setSide('buy')}>Wanted by buyers</button>
          {params.get('q') && (
            <span className="ml-2 rounded-full bg-leaf-100 px-3 py-1.5 text-sm text-leaf-900">
              “{params.get('q')}” <button className="ml-1 font-bold" aria-label="Clear search" onClick={() => { setQ(''); const n = new URLSearchParams(params); n.delete('q'); setParams(n, { replace: true }) }}>×</button>
            </span>
          )}
        </div>

        <div className="mt-4 grid gap-3 rounded-2xl border border-leaf-600/15 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block text-xs font-medium text-leaf-900/80">Type
            <select className={input} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
              <option value="">Everything</option><option value="raw">Crop waste</option><option value="product">Products</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-leaf-900/80">District
            <input className={input} list={DISTRICT_LIST_ID} value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="Any district" />
            <DistrictOptions />
          </label>
          <label className="block text-xs font-medium text-leaf-900/80">Sort by
            <select className={input} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="newest">Newest first</option>
              <option value="nearest" disabled={!here}>Nearest first{here ? '' : ' (set location)'}</option>
              <option value="price_low">Price: low to high</option>
              <option value="price_high">Price: high to low</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-leaf-900/80">Within
            <select className={input} value={maxKm} onChange={(e) => setMaxKm(e.target.value)} disabled={!here}>
              <option value="">Any distance</option><option value="50">50 km</option><option value="100">100 km</option><option value="250">250 km</option><option value="500">500 km</option>
            </select>
          </label>
          <div className="flex flex-col justify-end text-xs">
            <button type="button" onClick={locate} className="rounded-xl border border-leaf-600/40 px-3 py-2.5 text-sm font-semibold text-leaf-800 hover:bg-leaf-50">📍 Use my location</button>
            <span className="mt-1 text-leaf-900/60">{gpsMsg || (here ? `Distances from ${here.label}` : 'Shows distance to each listing')}</span>
          </div>
        </div>

        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {rows === null ? <p className="mt-6 text-leaf-900/70">Loading listings…</p> : (
          <>
            <p className="mt-6 text-sm text-leaf-900/70">{rows.length} listing{rows.length === 1 ? '' : 's'}</p>
            {rows.length === 0 && (
              <div className="mt-4 rounded-2xl border border-dashed border-leaf-600/30 p-8 text-center">
                <p className="font-semibold text-leaf-900">Nothing matches yet.</p>
                <p className="mt-1 text-sm text-leaf-900/70">Try another word or district, or post what you need and sellers will find you.</p>
                <Link to="/account#post" className="mt-4 inline-block rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white hover:bg-leaf-700">Post a listing</Link>
              </div>
            )}
            <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {rows.map((l) => <ListingTile key={`${l.side}-${l.id}`} l={l} />)}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
