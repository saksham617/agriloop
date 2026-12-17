import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useItemLabel, SuggestionList } from '../components/Match'
import { useAuth } from '../lib/auth'
import { getListing, itemIcon, photoUrl, rupees, shortDate, startConversation, type ListingDetail, type Side } from '../lib/shop'
import { VerifiedBadge } from './Browse'

// One listing: details, the lister's public profile, and "message" / "make an offer".

const SELLER_TYPE: Record<string, string> = {
  farmer: 'Farmer', processor: 'Processor / factory', enterprise: 'Company / buyer', team: 'The AgriLoop team handles this listing and answers your messages', admin: 'AgriLoop',
}

export default function Listing() {
  const { side, id } = useParams()
  const { t } = useTranslation()
  const label = useItemLabel()
  const { session, profile } = useAuth()
  const navigate = useNavigate()
  const [l, setL] = useState<ListingDetail | null | undefined>(undefined)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const s = (side === 'buy' ? 'buy' : 'sell') as Side
  useEffect(() => {
    getListing(s, Number(id)).then(({ data }) => {
      setL(data)
      if (data) setMsg(s === 'sell'
        ? `Hello, I am interested in your ${label(data).toLowerCase()}. Is it still available? Please share more details.`
        : `Hello, I can supply ${label(data).toLowerCase()} for your requirement. Let us discuss quantity and price.`)
    })
    // label depends on the language only; reload when the listing changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s, id])

  if (l === undefined) return <div className="mx-auto max-w-6xl px-4 py-10">Loading…</div>
  if (l === null) return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-leaf-900">Listing not found</h1>
      <p className="mt-2 text-leaf-900/70">It may have been sold or withdrawn.</p>
      <Link to="/browse" className="mt-4 inline-block font-semibold text-leaf-700 underline">Back to the marketplace</Link>
    </div>
  )

  async function contact(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!session) return navigate('/login')
    setBusy(true)
    const { data, error } = await startConversation(s, l!.id, msg)
    setBusy(false)
    if (error) return setError(error.message)
    navigate(`/messages/${data}`)
  }

  const img = photoUrl(l.photo_path)
  const unit = t(`market.units.${l.unit}`)
  const facts: [string, string | null][] = [
    ['Quantity', `${Number(l.quantity).toLocaleString('en-IN')} ${unit}`],
    ['How often', l.frequency ? t(`market.frequencies.${l.frequency}`, { defaultValue: l.frequency }) : null],
    ['Grade', l.grade ? t(`market.grades.${l.grade}`) : null],
    ['Location', [l.taluk, l.district].filter(Boolean).join(', ')],
    [s === 'sell' ? 'Ready from' : 'Needed by', l.date ? shortDate(l.date) : null],
    ['Ready until', l.date_until ? shortDate(l.date_until) : null],
    ['Listed', shortDate(l.created_at)],
  ]
  const canContact = !l.is_mine && profile?.status !== 'blocked'

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/browse" className="text-sm font-semibold text-leaf-700 hover:underline">← Marketplace</Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className={`flex h-72 items-center justify-center overflow-hidden rounded-2xl ${s === 'sell' ? 'bg-leaf-50' : 'bg-amber-50'}`}>
            {img ? <img src={img} alt={label(l)} className="h-full w-full object-cover" /> : <span className="text-9xl" aria-hidden>{itemIcon(l)}</span>}
          </div>
          <span className={`mt-5 inline-block rounded-full px-3 py-1 text-xs font-bold ${s === 'sell' ? 'bg-leaf-600 text-white' : 'bg-amber-400 text-amber-950'}`}>
            {s === 'sell' ? 'FOR SALE' : 'WANTED'}
          </span>
          <h1 className="mt-2 text-3xl font-bold text-leaf-900">{label(l)}</h1>
          <p className="mt-2 text-2xl font-bold text-leaf-800">
            {l.price != null ? <>{rupees(l.price)} <span className="text-base font-normal text-leaf-900/60">per {unit.replace(/s$/, '')} {s === 'buy' ? '(budget)' : ''}</span></> : <span className="text-lg text-leaf-900/60">Price on request</span>}
          </p>
          {l.description && <p className="mt-4 whitespace-pre-line text-leaf-900/85">{l.description}</p>}
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 rounded-2xl border border-leaf-600/15 bg-white p-5 sm:grid-cols-3">
            {facts.filter(([, v]) => v).map(([k, v]) => (
              <div key={k}><dt className="text-xs text-leaf-900/60">{k}</dt><dd className="font-semibold text-leaf-900">{v}</dd></div>
            ))}
          </dl>
          {l.is_mine && (
            <div className="mt-8 rounded-2xl border border-leaf-600/20 bg-white p-5">
              <h2 className="text-lg font-bold text-leaf-900">{s === 'sell' ? 'Best buyers for this listing' : 'Best sellers for this listing'}</h2>
              <SuggestionList side={s === 'sell' ? 'offer' : 'request'} listingId={l.id} />
            </div>
          )}
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-leaf-600/15 bg-white p-5">
            <p className="text-xs uppercase tracking-wide text-leaf-900/60">{s === 'sell' ? 'Seller' : 'Buyer'}</p>
            <div className="mt-1 flex items-center gap-2">
              <p className="text-lg font-bold text-leaf-900">{l.seller.name}</p>
              {l.seller.verified && <VerifiedBadge />}
            </div>
            <p className="text-sm text-leaf-900/70">{SELLER_TYPE[l.seller.type] ?? 'Member'}</p>
            {l.seller.about && <p className="mt-3 text-sm text-leaf-900/85">{l.seller.about}</p>}
            {l.seller.deals_in && l.seller.deals_in.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">{l.seller.deals_in.map((d) => <li key={d} className="rounded-full bg-leaf-50 px-2 py-0.5 text-xs text-leaf-900">{d}</li>)}</ul>
            )}
            <p className="mt-3 text-xs text-leaf-900/60">
              {l.seller.member_since ? `Member since ${new Date(l.seller.member_since).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })} · ` : ''}
              {l.seller.type !== 'team' && `${l.seller.open_listings} open listing${l.seller.open_listings === 1 ? '' : 's'}`}
            </p>
          </div>

          {l.is_mine ? (
            <div className="rounded-2xl border-2 border-leaf-600 bg-leaf-50 p-5">
              <p className="font-semibold text-leaf-900">This is your listing.</p>
              <p className="mt-1 text-sm text-leaf-900/80">Replies arrive in Messages. You can withdraw it from your dashboard.</p>
              <div className="mt-3 flex gap-2">
                <Link to="/messages" className="rounded-xl bg-leaf-600 px-4 py-2 text-sm font-semibold text-white">Messages</Link>
                <Link to="/account" className="rounded-xl border border-leaf-600/40 px-4 py-2 text-sm font-semibold text-leaf-800">Dashboard</Link>
              </div>
            </div>
          ) : canContact && (
            <form onSubmit={contact} className="rounded-2xl border-2 border-leaf-600/40 bg-white p-5">
              <h2 className="font-bold text-leaf-900">{s === 'sell' ? 'Contact the seller' : 'Offer to supply'}</h2>
              <p className="mt-1 text-xs text-leaf-900/60">Your phone and email stay private. You can agree a price in the chat and pay safely through AgriLoop.</p>
              <textarea className="mt-3 h-28 w-full rounded-xl border border-leaf-600/30 p-3 text-sm focus:border-leaf-600 focus:outline-none" value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={2000} required />
              {error && <p role="alert" className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
              <button disabled={busy} className="mt-3 w-full rounded-xl bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700 disabled:opacity-60">
                {!session ? 'Log in to send a message' : busy ? 'Sending…' : 'Send message'}
              </button>
              {!session && <p className="mt-2 text-center text-sm text-leaf-900/70">New here? <Link to="/signup" className="font-semibold text-leaf-700 underline">Create a free account</Link></p>}
            </form>
          )}

          <div className="rounded-2xl bg-leaf-50 p-5 text-sm text-leaf-900/85">
            <p className="font-semibold text-leaf-900">How buying works</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Message the {s === 'sell' ? 'seller' : 'buyer'} and ask questions.</li>
              <li>Make an offer with price and quantity.</li>
              <li>When it is accepted, an order is created.</li>
              <li>Pay through AgriLoop; the seller dispatches; confirm delivery.</li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  )
}
