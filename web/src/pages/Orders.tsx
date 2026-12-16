import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../lib/auth'
import { myOrders, payDemo, rupees, updateOrder, type Order, type OrderStatus } from '../lib/shop'

// Orders: made when a deal offer is accepted. Payment is TEST MODE until a real gateway is connected.

const STEPS: { key: OrderStatus; label: string; at: keyof Order }[] = [
  { key: 'awaiting_payment', label: 'Order placed', at: 'created_at' },
  { key: 'paid', label: 'Paid', at: 'paid_at' },
  { key: 'dispatched', label: 'Dispatched', at: 'dispatched_at' },
  { key: 'delivered', label: 'Delivered', at: 'delivered_at' },
]
const STATUS_TEXT: Record<OrderStatus, string> = {
  awaiting_payment: 'Waiting for payment', paid: 'Paid · to be dispatched', dispatched: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled',
}
const STATUS_COLOUR: Record<OrderStatus, string> = {
  awaiting_payment: 'bg-amber-100 text-amber-900', paid: 'bg-sky-100 text-sky-900', dispatched: 'bg-indigo-100 text-indigo-900',
  delivered: 'bg-leaf-100 text-leaf-900', cancelled: 'bg-stone-200 text-stone-700',
}
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '')

export function useItemText() {
  const { t } = useTranslation()
  return (item: string) => {
    if (!item.includes('.')) return item
    const [crop, waste, form, cond] = item.split('.')
    const w = (g: string, k?: string) => (k ? t(`market.${g}.${k}`, { defaultValue: k.toLowerCase() }) : '')
    return `${w('crops', crop)} ${w('wastes', waste)} (${[w('forms', form), w('conditions', cond)].filter(Boolean).join(', ')})`
  }
}

export default function Orders() {
  const { session, loading } = useAuth()
  const [params] = useSearchParams()
  const [rows, setRows] = useState<Order[] | null>(null)
  const [open, setOpen] = useState<number | null>(params.get('open') ? Number(params.get('open')) : null)
  const [paying, setPaying] = useState<Order | null>(null)
  const [invoice, setInvoice] = useState<Order | null>(null)
  const [error, setError] = useState('')
  const itemText = useItemText()

  const load = useCallback(() => myOrders().then(({ data, error }) => { setRows(data); if (error) setError(error.message) }), [])
  useEffect(() => { if (session) load() }, [session, load])

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-10">Loading…</div>
  if (!session) return <Navigate to="/login" replace />

  async function act(o: Order, action: 'dispatch' | 'deliver' | 'cancel') {
    if (action === 'cancel' && !window.confirm(`Cancel order #${o.id}?`)) return
    setError('')
    const { error } = await updateOrder(o.id, action)
    if (error) setError(error.message)
    await load()
  }

  const buying = rows?.filter((o) => o.side === 'buyer') ?? []
  const selling = rows?.filter((o) => o.side !== 'buyer') ?? []
  const spent = buying.filter((o) => o.status !== 'cancelled' && o.status !== 'awaiting_payment').reduce((s, o) => s + Number(o.amount), 0)
  const earned = selling.filter((o) => o.status !== 'cancelled' && o.status !== 'awaiting_payment').reduce((s, o) => s + Number(o.amount), 0)
  const active = (rows ?? []).filter((o) => !['delivered', 'cancelled'].includes(o.status)).length

  const card = (o: Order) => {
    const isOpen = open === o.id
    const stepIndex = STEPS.findIndex((s) => s.key === o.status)
    return (
      <li key={o.id} className={`rounded-2xl border bg-white ${isOpen ? 'border-leaf-600 shadow-md' : 'border-leaf-600/15'}`}>
        <button className="flex w-full flex-wrap items-center gap-3 p-4 text-left" onClick={() => setOpen(isOpen ? null : o.id)} aria-expanded={isOpen}>
          <span className="font-mono text-sm text-leaf-900/60">#{o.id}</span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-leaf-900">{itemText(o.item)}</span>
            <span className="block text-xs text-leaf-900/60">{o.side === 'buyer' ? `From ${o.seller_name}` : `To ${o.buyer_name}`} · {when(o.created_at)}</span>
          </span>
          <span className="font-bold text-leaf-900">{rupees(o.amount)}</span>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_COLOUR[o.status]}`}>{STATUS_TEXT[o.status]}</span>
        </button>
        {isOpen && (
          <div className="border-t border-leaf-600/10 p-4">
            {o.status !== 'cancelled' && (
              <ol className="grid grid-cols-4 gap-2">
                {STEPS.map((s, i) => (
                  <li key={s.key} className="text-center">
                    <div className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${i <= stepIndex ? 'bg-leaf-600 text-white' : 'bg-stone-200 text-stone-500'}`}>{i <= stepIndex ? '✓' : i + 1}</div>
                    <p className="mt-1 text-xs font-semibold text-leaf-900">{s.label}</p>
                    <p className="text-[10px] text-leaf-900/60">{when(o[s.at] as string | null)}</p>
                  </li>
                ))}
              </ol>
            )}
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div><dt className="text-xs text-leaf-900/60">Quantity</dt><dd className="font-semibold">{Number(o.quantity).toLocaleString('en-IN')} {o.unit}</dd></div>
              <div><dt className="text-xs text-leaf-900/60">Price</dt><dd className="font-semibold">{rupees(o.unit_price)} / unit</dd></div>
              <div><dt className="text-xs text-leaf-900/60">From</dt><dd className="font-semibold">{o.district ?? '–'}</dd></div>
              <div><dt className="text-xs text-leaf-900/60">Payment</dt><dd className="font-semibold">{o.payment_ref ? `${o.payment_ref} (test)` : 'Not paid yet'}</dd></div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {o.side === 'buyer' && o.status === 'awaiting_payment' && <button onClick={() => setPaying(o)} className="rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white hover:bg-leaf-700">Pay {rupees(o.amount)}</button>}
              {o.side === 'seller' && o.status === 'paid' && <button onClick={() => act(o, 'dispatch')} className="rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white hover:bg-leaf-700">Mark as dispatched</button>}
              {o.side === 'buyer' && o.status === 'dispatched' && <button onClick={() => act(o, 'deliver')} className="rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white hover:bg-leaf-700">Confirm delivery</button>}
              {o.status === 'awaiting_payment' && <button onClick={() => act(o, 'cancel')} className="rounded-xl border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-800 hover:bg-red-50">Cancel order</button>}
              <Link to={`/messages/${o.conversation_id}`} className="rounded-xl border border-leaf-600/40 px-4 py-2.5 text-sm font-semibold text-leaf-800 hover:bg-leaf-50">Open chat</Link>
              {o.paid_at && <button onClick={() => setInvoice(o)} className="rounded-xl border border-leaf-600/40 px-4 py-2.5 text-sm font-semibold text-leaf-800 hover:bg-leaf-50">Receipt</button>}
            </div>
          </div>
        )}
      </li>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-leaf-900">Orders</h1>
      <p className="mt-1 text-sm text-leaf-900/70">Orders are made when a deal offer is accepted in chat.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Stat label="Active orders" value={String(active)} />
        <Stat label="Paid as buyer" value={rupees(spent)} />
        <Stat label="Paid to you as seller" value={rupees(earned)} />
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {rows === null ? <p className="mt-6">Loading…</p> : rows.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-leaf-600/30 p-8 text-center">
          <p className="font-semibold text-leaf-900">No orders yet.</p>
          <p className="mt-1 text-sm text-leaf-900/70">Find a listing, chat, and make an offer.</p>
          <Link to="/browse" className="mt-4 inline-block rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white">Go to the marketplace</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <section><h2 className="mb-3 font-bold text-leaf-900">Buying ({buying.length})</h2>
            {buying.length === 0 ? <p className="text-sm text-leaf-900/60">Nothing bought yet.</p> : <ul className="space-y-3">{buying.map(card)}</ul>}</section>
          <section><h2 className="mb-3 font-bold text-leaf-900">Selling ({selling.length})</h2>
            {selling.length === 0 ? <p className="text-sm text-leaf-900/60">Nothing sold yet.</p> : <ul className="space-y-3">{selling.map(card)}</ul>}</section>
        </div>
      )}
      {paying && <Checkout order={paying} onClose={() => setPaying(null)} onPaid={async () => { setPaying(null); setOpen(paying.id); await load() }} />}
      {invoice && <Receipt order={invoice} onClose={() => setInvoice(null)} />}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-leaf-600/15 bg-white p-4"><p className="text-xs text-leaf-900/60">{label}</p><p className="text-2xl font-bold text-leaf-900">{value}</p></div>
}

function Modal({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  )
}

function Checkout({ order, onClose, onPaid }: { order: Order; onClose: () => void; onPaid: () => void }) {
  const [method, setMethod] = useState<'upi' | 'card' | 'netbanking'>('upi')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState('')
  const [error, setError] = useState('')
  const itemText = useItemText()

  async function pay() {
    setBusy(true); setError('')
    await new Promise((r) => setTimeout(r, 1200)) // feels like a gateway round trip
    const { data, error } = await payDemo(order.id, method)
    setBusy(false)
    if (error) return setError(error.message)
    setDone(data ?? '')
  }

  return (
    <Modal onClose={busy ? () => {} : onClose} title="Checkout">
      <div className="rounded-t-2xl bg-leaf-800 px-6 py-4 text-white">
        <p className="text-xs uppercase tracking-wide text-white/70">AgriLoop secure checkout</p>
        <p className="text-2xl font-bold">{rupees(order.amount)}</p>
        <p className="text-sm text-white/80">Order #{order.id} · {itemText(order.item)}</p>
      </div>
      <div className="p-6">
        <p className="mb-4 rounded-lg bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900">TEST MODE: no real money is charged. A real payment gateway will be connected after company registration.</p>
        {done ? (
          <div className="text-center">
            <p className="text-5xl">✅</p>
            <p className="mt-2 text-lg font-bold text-leaf-900">Payment successful</p>
            <p className="text-sm text-leaf-900/70">Reference {done}</p>
            <p className="mt-2 text-sm text-leaf-900/80">The seller has been told to dispatch your order.</p>
            <button onClick={onPaid} className="mt-5 w-full rounded-xl bg-leaf-600 px-5 py-3 font-semibold text-white">Done</button>
          </div>
        ) : (
          <>
            <p className="text-sm font-semibold text-leaf-900">Pay with</p>
            <div className="mt-2 space-y-2">
              {([['upi', 'UPI', 'Google Pay, PhonePe, Paytm, BHIM'], ['card', 'Debit / credit card', 'Visa, Mastercard, RuPay'], ['netbanking', 'Net banking', 'All major banks']] as const).map(([k, name, sub]) => (
                <label key={k} className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 ${method === k ? 'border-leaf-600 bg-leaf-50' : 'border-leaf-600/15'}`}>
                  <input type="radio" name="method" checked={method === k} onChange={() => setMethod(k)} />
                  <span><span className="block font-semibold text-leaf-900">{name}</span><span className="block text-xs text-leaf-900/60">{sub}</span></span>
                </label>
              ))}
            </div>
            <dl className="mt-4 space-y-1 border-t border-leaf-600/10 pt-3 text-sm">
              <div className="flex justify-between"><dt>{Number(order.quantity).toLocaleString('en-IN')} {order.unit} × {rupees(order.unit_price)}</dt><dd>{rupees(order.amount)}</dd></div>
              <div className="flex justify-between font-bold"><dt>Total</dt><dd>{rupees(order.amount)}</dd></div>
            </dl>
            {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
            <button onClick={pay} disabled={busy} className="mt-5 w-full rounded-xl bg-leaf-600 px-5 py-3 text-lg font-semibold text-white hover:bg-leaf-700 disabled:opacity-60">
              {busy ? 'Processing payment…' : `Pay ${rupees(order.amount)} (test)`}
            </button>
            <button onClick={onClose} disabled={busy} className="mt-2 w-full text-sm text-leaf-700 underline">Cancel</button>
          </>
        )}
      </div>
    </Modal>
  )
}

function Receipt({ order, onClose }: { order: Order; onClose: () => void }) {
  const itemText = useItemText()
  return (
    <Modal onClose={onClose} title="Receipt">
      <div className="p-6 print:p-0" id="receipt">
        <div className="flex items-start justify-between">
          <div><p className="text-xl font-bold text-leaf-700">♻ AgriLoop</p><p className="text-xs text-leaf-900/60">Farm waste marketplace</p></div>
          <div className="text-right text-sm"><p className="font-bold">Payment receipt</p><p className="text-leaf-900/60">Order #{order.id}</p></div>
        </div>
        <p className="mt-3 rounded bg-amber-100 px-2 py-1 text-center text-xs font-semibold text-amber-900">TEST MODE RECEIPT – not a tax invoice</p>
        <dl className="mt-4 space-y-1.5 text-sm">
          <div className="flex justify-between"><dt className="text-leaf-900/60">Buyer</dt><dd>{order.buyer_name}</dd></div>
          <div className="flex justify-between"><dt className="text-leaf-900/60">Seller</dt><dd>{order.seller_name}</dd></div>
          <div className="flex justify-between"><dt className="text-leaf-900/60">Paid on</dt><dd>{when(order.paid_at)}</dd></div>
          <div className="flex justify-between"><dt className="text-leaf-900/60">Method</dt><dd>{order.payment_mode?.replace('demo-', '').toUpperCase()}</dd></div>
          <div className="flex justify-between"><dt className="text-leaf-900/60">Reference</dt><dd className="font-mono text-xs">{order.payment_ref}</dd></div>
        </dl>
        <table className="mt-4 w-full text-sm">
          <thead><tr className="border-b text-left text-xs text-leaf-900/60"><th className="py-1">Item</th><th className="text-right">Qty</th><th className="text-right">Rate</th><th className="text-right">Amount</th></tr></thead>
          <tbody><tr className="border-b"><td className="py-2">{itemText(order.item)}</td><td className="text-right">{Number(order.quantity).toLocaleString('en-IN')} {order.unit}</td><td className="text-right">{rupees(order.unit_price)}</td><td className="text-right">{rupees(order.amount)}</td></tr></tbody>
          <tfoot><tr><td colSpan={3} className="py-2 text-right font-bold">Total paid</td><td className="text-right font-bold">{rupees(order.amount)}</td></tr></tfoot>
        </table>
        <div className="mt-5 flex gap-2 print:hidden">
          <button onClick={() => window.print()} className="flex-1 rounded-xl bg-leaf-600 px-4 py-2.5 font-semibold text-white">Print / save PDF</button>
          <button onClick={onClose} className="rounded-xl border border-leaf-600/40 px-4 py-2.5 font-semibold text-leaf-800">Close</button>
        </div>
      </div>
    </Modal>
  )
}
