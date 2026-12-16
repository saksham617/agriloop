import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useItemLabel } from '../components/Match'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import {
  inbox, itemIcon, makeOffer, markRead, messagesOf, respondOffer, rupees, sendMessage, timeAgo,
  type InboxRow, type Message,
} from '../lib/shop'

// Chat inside AgriLoop: contact details stay private; deal offers turn into orders.

export function useUnreadCount() {
  const { session } = useAuth()
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!session) return
    let alive = true
    const load = () => inbox().then(({ data }) => { if (alive) setN(data.filter((c) => c.unread).length) })
    load()
    const timer = setInterval(load, 15000)
    return () => { alive = false; clearInterval(timer) }
  }, [session])
  return session ? n : 0
}

export default function Messages() {
  const { id } = useParams()
  const { session, loading, profile } = useAuth()
  const label = useItemLabel()
  const [rows, setRows] = useState<InboxRow[] | null>(null)

  const load = useCallback(() => inbox().then(({ data }) => setRows(data)), [])
  useEffect(() => {
    if (!session) return
    load()
    const timer = setInterval(load, 8000)
    return () => clearInterval(timer)
  }, [session, load, id])

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-10">Loading…</div>
  if (!session) return <Navigate to="/login" replace />
  if (profile && profile.status !== 'approved') return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-leaf-900">Messages</h1>
      <p className="mt-2 text-leaf-900/70">Your account is not active yet. See <Link className="underline" to="/account">your account</Link>.</p>
    </div>
  )

  const active = id ? Number(id) : null
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="text-2xl font-bold text-leaf-900">Messages</h1>
      <div className="mt-4 grid min-h-[70vh] overflow-hidden rounded-2xl border border-leaf-600/15 bg-white md:grid-cols-[320px_1fr]">
        <ul className={`divide-y divide-leaf-600/10 overflow-y-auto border-r border-leaf-600/10 ${active ? 'hidden md:block' : ''}`}>
          {rows === null && <li className="p-4 text-sm text-leaf-900/60">Loading…</li>}
          {rows?.length === 0 && (
            <li className="p-6 text-sm text-leaf-900/70">
              No chats yet. Open a listing in the <Link to="/browse" className="font-semibold text-leaf-700 underline">marketplace</Link> and send a message.
            </li>
          )}
          {rows?.map((c) => (
            <li key={c.id}>
              <Link to={`/messages/${c.id}`} className={`flex gap-3 p-4 hover:bg-leaf-50 ${active === c.id ? 'bg-leaf-50' : ''}`}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-leaf-100 text-xl" aria-hidden>{itemIcon(c)}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={`truncate text-sm ${c.unread ? 'font-bold' : 'font-semibold'} text-leaf-900`}>{c.other_name}</span>
                    <span className="shrink-0 text-[11px] text-leaf-900/50">{timeAgo(c.last_message_at)}</span>
                  </span>
                  <span className="block truncate text-xs text-leaf-700">{c.side === 'buyer' ? 'Buying' : 'Selling'}: {label(c)}</span>
                  <span className={`block truncate text-xs ${c.unread ? 'font-semibold text-leaf-900' : 'text-leaf-900/60'}`}>
                    {c.last_kind === 'offer' ? '💰 Deal offer' : c.last_body}
                  </span>
                </span>
                {c.unread && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" aria-label="unread" />}
              </Link>
            </li>
          ))}
        </ul>
        <div className={active ? '' : 'hidden md:flex md:items-center md:justify-center'}>
          {active ? <Thread key={active} id={active} info={rows?.find((r) => r.id === active)} onChange={load} />
            : <p className="p-8 text-center text-leaf-900/60">Pick a chat on the left.</p>}
        </div>
      </div>
    </div>
  )
}

function Thread({ id, info, onChange }: { id: number; info?: InboxRow; onChange: () => void }) {
  const { t } = useTranslation()
  const label = useItemLabel()
  const navigate = useNavigate()
  const [msgs, setMsgs] = useState<Message[] | null>(null)
  const [text, setText] = useState('')
  const [offering, setOffering] = useState(false)
  const [price, setPrice] = useState('')
  const [qty, setQty] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)

  const load = useCallback(async () => {
    const { data } = await messagesOf(id)
    setMsgs((old) => (old && old.length === data.length && old.every((m, i) => m.status === data[i].status) ? old : data))
  }, [id])

  useEffect(() => {
    load()
    markRead(id).then(onChange)
    const timer = setInterval(load, 4000)
    // Live updates when Supabase Realtime is on; the timer above is the fallback.
    const channel = supabase.channel(`chat-${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, () => { load(); markRead(id) })
      .subscribe()
    return () => { clearInterval(timer); supabase.removeChannel(channel) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, load])

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs?.length])

  async function run(fn: () => PromiseLike<{ error: { message: string } | null }>) {
    setError(''); setBusy(true)
    const { error } = await fn()
    setBusy(false)
    if (error) { setError(error.message); return false }
    await load(); onChange()
    return true
  }
  async function send(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    if (await run(() => sendMessage(id, text))) setText('')
  }
  async function offer(e: FormEvent) {
    e.preventDefault()
    if (await run(() => makeOffer(id, Number(price), Number(qty), note))) { setOffering(false); setPrice(''); setQty(''); setNote('') }
  }
  async function answer(m: Message, accept: boolean) {
    setError(''); setBusy(true)
    const { data, error } = await respondOffer(m.id, accept)
    setBusy(false)
    if (error) return setError(error.message)
    await load(); onChange()
    if (accept && data) navigate(`/orders?open=${data}`)
  }

  const me = info?.side
  const unit = (u: string | null) => (u ? t(`market.units.${u}`) : '')
  return (
    <div className="flex h-[70vh] flex-col">
      <div className="flex items-center gap-3 border-b border-leaf-600/10 p-4">
        <Link to="/messages" className="text-leaf-700 md:hidden" aria-label="Back to chats">←</Link>
        <span className="text-2xl" aria-hidden>{info ? itemIcon(info) : '💬'}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-leaf-900">{info?.other_name ?? 'Chat'}</p>
          {info && <Link to={`/listing/${info.listing_side}/${info.listing_id}`} className="block truncate text-xs text-leaf-700 hover:underline">{me === 'buyer' ? 'You are buying' : 'You are selling'}: {label(info)} · {info.district}</Link>}
        </div>
        <Link to="/orders" className="rounded-lg border border-leaf-600/30 px-3 py-1.5 text-xs font-semibold text-leaf-800 hover:bg-leaf-50">Orders</Link>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-stone-50 p-4">
        {msgs === null && <p className="text-sm text-leaf-900/60">Loading…</p>}
        {msgs?.map((m) => {
          if (m.kind === 'system') return (
            <p key={m.id} className="mx-auto max-w-md rounded-full bg-leaf-100 px-4 py-1.5 text-center text-xs text-leaf-900">
              {m.body} {m.order_id && <Link to={`/orders?open=${m.order_id}`} className="font-semibold underline">View order</Link>}
            </p>
          )
          const mine = m.sender_side === me
          const bubble = `max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${mine ? 'ml-auto bg-leaf-600 text-white' : 'bg-white text-leaf-900'}`
          if (m.kind === 'offer') return (
            <div key={m.id} className={`${mine ? 'ml-auto' : ''} max-w-sm rounded-2xl border-2 bg-white p-4 shadow-sm ${m.status === 'accepted' ? 'border-leaf-600' : m.status === 'pending' ? 'border-amber-400' : 'border-stone-200 opacity-70'}`}>
              <p className="text-xs font-semibold uppercase tracking-wide text-leaf-700">💰 Deal offer {mine ? 'from you' : ''}</p>
              <p className="mt-1 text-lg font-bold text-leaf-900">{rupees(m.price!)} <span className="text-sm font-normal">per {unit(m.unit).replace(/s$/, '')}</span></p>
              <p className="text-sm text-leaf-900/80">{Number(m.quantity).toLocaleString('en-IN')} {unit(m.unit)} · total <b>{rupees(Number(m.price) * Number(m.quantity))}</b></p>
              {m.body && <p className="mt-1 text-sm italic text-leaf-900/75">“{m.body}”</p>}
              <p className="mt-2 text-xs font-semibold">
                {m.status === 'pending' && (mine ? 'Waiting for the other side' : '')}
                {m.status === 'accepted' && <span className="text-leaf-700">✓ Accepted {m.order_id && <Link to={`/orders?open=${m.order_id}`} className="underline">· Order #{m.order_id}</Link>}</span>}
                {m.status === 'declined' && <span className="text-red-700">Declined</span>}
                {m.status === 'withdrawn' && <span className="text-leaf-900/60">Replaced by a newer offer</span>}
              </p>
              {m.status === 'pending' && !mine && (
                <div className="mt-3 flex gap-2">
                  <button disabled={busy} onClick={() => answer(m, true)} className="flex-1 rounded-lg bg-leaf-600 px-3 py-2 text-sm font-semibold text-white hover:bg-leaf-700">Accept</button>
                  <button disabled={busy} onClick={() => answer(m, false)} className="rounded-lg border border-leaf-600/40 px-3 py-2 text-sm font-semibold text-leaf-800">Decline</button>
                  <button disabled={busy} onClick={() => { setOffering(true); setPrice(String(m.price)); setQty(String(m.quantity)) }} className="rounded-lg border border-leaf-600/40 px-3 py-2 text-sm font-semibold text-leaf-800">Counter</button>
                </div>
              )}
              <p className="mt-1 text-right text-[10px] text-leaf-900/50">{timeAgo(m.created_at)}</p>
            </div>
          )
          return (
            <div key={m.id} className={bubble}>
              <p className="whitespace-pre-line">{m.body}</p>
              <p className={`mt-1 text-right text-[10px] ${mine ? 'text-white/70' : 'text-leaf-900/50'}`}>{timeAgo(m.created_at)}</p>
            </div>
          )
        })}
        <div ref={end} />
      </div>

      {error && <p role="alert" className="bg-red-50 px-4 py-2 text-sm text-red-800">{error}</p>}
      {offering ? (
        <form onSubmit={offer} className="grid gap-2 border-t border-leaf-600/10 p-4 sm:grid-cols-4">
          <label className="text-xs font-medium text-leaf-900/80">Price per unit (₹)
            <input type="number" min="0.01" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1 w-full rounded-lg border border-leaf-600/30 px-3 py-2 text-sm" />
          </label>
          <label className="text-xs font-medium text-leaf-900/80">Quantity
            <input type="number" min="0.01" step="0.01" required value={qty} onChange={(e) => setQty(e.target.value)} className="mt-1 w-full rounded-lg border border-leaf-600/30 px-3 py-2 text-sm" />
          </label>
          <label className="text-xs font-medium text-leaf-900/80 sm:col-span-2">Note (optional)
            <input value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="e.g. pickup on Monday" className="mt-1 w-full rounded-lg border border-leaf-600/30 px-3 py-2 text-sm" />
          </label>
          <p className="text-sm text-leaf-900/80 sm:col-span-2">Total: <b>{price && qty ? rupees(Number(price) * Number(qty)) : '–'}</b></p>
          <div className="flex gap-2 sm:col-span-2 sm:justify-end">
            <button type="button" onClick={() => setOffering(false)} className="rounded-lg border border-leaf-600/40 px-4 py-2 text-sm font-semibold text-leaf-800">Cancel</button>
            <button disabled={busy} className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-amber-950 hover:bg-amber-300">Send offer</button>
          </div>
        </form>
      ) : (
        <form onSubmit={send} className="flex gap-2 border-t border-leaf-600/10 p-3">
          <button type="button" onClick={() => setOffering(true)} className="shrink-0 rounded-xl bg-amber-400 px-3 py-2 text-sm font-bold text-amber-950 hover:bg-amber-300">💰 Make offer</button>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message…" maxLength={2000}
            className="min-w-0 flex-1 rounded-xl border border-leaf-600/30 px-4 py-2 text-sm focus:border-leaf-600 focus:outline-none" aria-label="Message" />
          <button disabled={busy || !text.trim()} className="shrink-0 rounded-xl bg-leaf-600 px-4 py-2 text-sm font-semibold text-white hover:bg-leaf-700 disabled:opacity-50">Send</button>
        </form>
      )}
    </div>
  )
}
