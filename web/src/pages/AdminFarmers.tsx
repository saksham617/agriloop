import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { farmerLoginEmail } from '../lib/farmer'
import { QuestionFields } from '../components/Questions'
import { cleanAnswers, englishText, QUESTIONS, type Answers } from '../lib/questions'

// Admin "Farmers" tab (Phase B step 7). English only: used by the AgriLoop team.
// Add farmers (with their consent), then give each one a login: mobile number + 6-digit PIN.
// Creating logins and resetting PINs happens inside the database (migration 0006, admins only).

type Farmer = {
  farmer_id: string
  name: string
  phone: string | null
  language: string | null
  whatsapp: string | null
  upi: string | null
  best_contact_time: string | null
  consent_data: string
  consent_photos: string
  consent_date: string
  notes: string | null
  created_at: string
}

const input = 'w-full rounded-lg border border-leaf-600/30 bg-white px-3 py-2 text-sm focus:border-leaf-600 focus:outline-none'
const btn = 'rounded-lg px-3 py-1.5 text-sm font-semibold disabled:opacity-50'
const btnGreen = `${btn} bg-leaf-600 text-white hover:bg-leaf-700`
const btnLine = `${btn} border border-leaf-600/40 text-leaf-800 hover:bg-leaf-50`
const today = () => new Date().toISOString().slice(0, 10)
const EASY = ['123456', '654321', '012345', '543210', '123123', '121212', '112233', '000111']

/** A random 6-digit PIN that the database will accept. */
function randomPin(): string {
  for (;;) {
    const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000
    const p = String(n).padStart(6, '0')
    if (!/^(.)\1{5}$/.test(p) && !EASY.includes(p)) return p
  }
}

/** FMR-001, FMR-002, ... (the format in the data dictionary). */
function nextId(rows: Farmer[]) {
  const max = rows.reduce((m, f) => Math.max(m, Number(/^FMR-(\d+)$/.exec(f.farmer_id)?.[1] ?? 0)), 0)
  return `FMR-${String(max + 1).padStart(3, '0')}`
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-leaf-900/80">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-leaf-900/60">{hint}</span>}
    </label>
  )
}

export default function Farmers() {
  const [rows, setRows] = useState<Farmer[] | null>(null)
  const [logins, setLogins] = useState<Record<string, string>>({}) // farmer_id -> status of their login
  const [error, setError] = useState('')
  const [notice, setNotice] = useState<ReactNode>('')
  const [adding, setAdding] = useState(false)
  const [pinFor, setPinFor] = useState<string | null>(null)

  const load = useCallback(async () => {
    const [f, p] = await Promise.all([
      supabase.from('farmers').select('*').order('farmer_id'),
      supabase.from('profiles').select('farmer_id, status').not('farmer_id', 'is', null),
    ])
    if (f.error || p.error) setError((f.error ?? p.error)!.message)
    setRows((f.data ?? []) as Farmer[])
    setLogins(Object.fromEntries(((p.data ?? []) as { farmer_id: string; status: string }[]).map((x) => [x.farmer_id, x.status])))
  }, [])
  useEffect(() => { load() }, [load])

  if (!rows) return error ? <p className="text-red-800">{error}</p> : <p>Loading farmers…</p>

  return (
    <div>
      <p className="mb-4 text-sm text-leaf-900/70">
        Add a farmer only after they agree to us keeping their details. Then create a login and tell them their
        mobile number and PIN in person. Farmers log in at <b>/login → Farmer: phone and PIN</b>.
      </p>
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-800">{error}</p>}
      {notice && <div role="status" className="mb-4 rounded-lg border-2 border-leaf-600 bg-leaf-50 px-4 py-3 text-sm text-leaf-900">{notice}</div>}
      <button className={adding ? btnLine : btnGreen} onClick={() => { setAdding(!adding); setNotice('') }}>
        {adding ? 'Close the form' : 'Add a farmer'}
      </button>
      {adding && (
        <AddFarmer id={nextId(rows)} onError={setError}
          onSaved={async (id) => { setAdding(false); setError(''); setNotice(`Farmer ${id} added. You can now create their login.`); await load() }} />
      )}

      <p className="mb-2 mt-6 text-sm text-leaf-900/70">{rows.length} {rows.length === 1 ? 'farmer' : 'farmers'} · {Object.keys(logins).length} with a login</p>
      <div className="space-y-3">
        {rows.map((f) => {
          const login = logins[f.farmer_id]
          const phoneOk = !!f.phone && !!farmerLoginEmail(f.phone)
          return (
            <div key={f.farmer_id} className="rounded-xl border border-leaf-600/15 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-leaf-900">{f.name} · {f.farmer_id}</p>
                  <p className="text-leaf-900/80">
                    {f.phone ?? 'no phone'}{f.language ? ` · ${f.language}` : ''}{f.whatsapp === 'Yes' ? ' · WhatsApp' : ''}{f.upi === 'Yes' ? ' · UPI' : ''}
                    {f.best_contact_time ? ` · best time: ${f.best_contact_time}` : ''}
                  </p>
                  <p className="text-xs text-leaf-900/60">
                    Data consent: {f.consent_data} · Photo consent: {f.consent_photos} · given {f.consent_date}
                    {f.notes ? ` · ${f.notes}` : ''}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${login ? 'bg-leaf-100 text-leaf-900' : 'bg-stone-100 text-stone-600'}`}>
                  {login ? (login === 'approved' ? 'Has login' : `Login ${login}`) : 'No login'}
                </span>
              </div>
              <div className="mt-3 border-t border-leaf-600/10 pt-3">
                {f.consent_data !== 'Yes' ? (
                  <p className="text-xs text-leaf-900/60">No login without data consent.</p>
                ) : !phoneOk ? (
                  <p className="text-xs text-leaf-900/60">Needs a 10-digit mobile number before a login can be made.</p>
                ) : pinFor === f.farmer_id ? (
                  <PinForm farmer={f} reset={!!login} onCancel={() => setPinFor(null)}
                    onDone={async (pin) => {
                      setPinFor(null); setError('')
                      setNotice(<>
                        <b>Tell {f.name} in person:</b> mobile <b>{f.phone}</b>, PIN <b className="tracking-widest">{pin}</b>.
                        {' '}Write it down for them now: it is not shown again.
                        <button className={`${btnLine} ml-3`} onClick={() => setNotice('')}>Done, I told them</button>
                      </>)
                      await load()
                    }}
                    onError={setError} />
                ) : (
                  <button className={login ? btnLine : btnGreen} onClick={() => { setPinFor(f.farmer_id); setNotice('') }}>
                    {login ? 'Reset PIN' : 'Create login'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PinForm({ farmer, reset, onCancel, onDone, onError }: {
  farmer: Farmer; reset: boolean; onCancel: () => void; onDone: (pin: string) => void; onError: (m: string) => void
}) {
  const [pin, setPin] = useState(randomPin)
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    const { error } = reset
      ? await supabase.rpc('admin_set_farmer_pin', { p_farmer_id: farmer.farmer_id, p_pin: pin })
      : await supabase.rpc('admin_create_farmer_login', { p_farmer_id: farmer.farmer_id, p_pin: pin })
    setBusy(false)
    if (error) onError(error.message)
    else onDone(pin)
  }
  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
      <Field label={reset ? 'New 6-digit PIN' : '6-digit PIN'} hint="A random PIN is filled in. You can type another one.">
        <input className={`${input} w-32 tracking-widest`} inputMode="numeric" maxLength={6} pattern="[0-9]{6}" required
          value={pin} onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))} />
      </Field>
      <button type="button" className={btnLine} onClick={() => setPin(randomPin())}>New random PIN</button>
      <button className={btnGreen} disabled={busy}>{busy ? 'Saving…' : reset ? 'Save new PIN' : 'Create login'}</button>
      <button type="button" className={btnLine} onClick={onCancel}>Cancel</button>
    </form>
  )
}

function AddFarmer({ id, onSaved, onError }: { id: string; onSaved: (id: string) => void; onError: (m: string) => void }) {
  const [f, setF] = useState({
    farmer_id: id, name: '', phone: '', language: 'Kannada', smartphone: '', whatsapp: '', upi: '',
    best_contact_time: '', consent_data: false, consent_photos: false, consent_date: today(), notes: '',
  })
  const [answers, setAnswers] = useState<Answers>({})
  const [busy, setBusy] = useState(false)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const yn = (k: 'smartphone' | 'whatsapp' | 'upi', label: string) => (
    <Field label={label}>
      <select className={input} value={f[k]} onChange={set(k)}>
        <option value="">Not asked</option><option>Yes</option><option>No</option>
      </select>
    </Field>
  )

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!f.consent_data) return onError('The farmer must agree to us keeping their details before you add them.')
    if (f.phone && !farmerLoginEmail(f.phone)) return onError('The phone must be a 10-digit mobile number (or leave it empty).')
    setBusy(true)
    const { error } = await supabase.from('farmers').insert({
      farmer_id: f.farmer_id.trim(), name: f.name.trim(), phone: f.phone.trim() || null, language: f.language || null,
      smartphone: f.smartphone || null, whatsapp: f.whatsapp || null, upi: f.upi || null,
      best_contact_time: f.best_contact_time.trim() || null,
      consent_data: 'Yes', consent_photos: f.consent_photos ? 'Yes' : 'No', consent_date: f.consent_date, notes: f.notes.trim() || null,
      answers: Object.keys(cleanAnswers(answers)).length ? cleanAnswers(answers) : null,
    })
    setBusy(false)
    if (error) onError(error.code === '23505' ? `The ID ${f.farmer_id} is already used. Change it and try again.` : error.message)
    else onSaved(f.farmer_id)
  }

  return (
    <form onSubmit={submit} className="mt-4 grid gap-3 rounded-2xl border border-leaf-600/20 bg-white p-5 md:grid-cols-4">
      <Field label="Farmer ID"><input className={input} value={f.farmer_id} onChange={set('farmer_id')} required pattern="FMR-[0-9]{3,}" /></Field>
      <Field label="Name (as they wish to be called)"><input className={input} value={f.name} onChange={set('name')} required minLength={2} maxLength={120} /></Field>
      <Field label="Mobile number"><input className={input} type="tel" inputMode="numeric" value={f.phone} onChange={set('phone')} /></Field>
      <Field label="Language">
        <select className={input} value={f.language} onChange={set('language')}>
          <option>Kannada</option><option>Hindi</option><option>English</option><option>Tamil</option><option>Telugu</option><option>Other</option>
        </select>
      </Field>
      {yn('smartphone', 'Smartphone')}
      {yn('whatsapp', 'WhatsApp')}
      {yn('upi', 'Uses UPI')}
      <Field label="Best time to call"><input className={input} value={f.best_contact_time} onChange={set('best_contact_time')} placeholder="morning" /></Field>
      <Field label="Consent given on"><input className={input} type="date" value={f.consent_date} onChange={set('consent_date')} required /></Field>
      <div className="md:col-span-3"><Field label="Notes"><input className={input} value={f.notes} onChange={set('notes')} maxLength={1000} /></Field></div>
      <div className="rounded-xl border border-leaf-600/15 bg-leaf-50/60 p-4 md:col-span-4">
        <p className="mb-3 text-sm font-semibold text-leaf-900">Short questions (ask the farmer, tap their answers; all optional)</p>
        <QuestionFields questions={QUESTIONS.farmer} value={answers} onChange={setAnswers} text={englishText} />
      </div>
      <label className="flex items-start gap-2 text-sm text-leaf-900 md:col-span-4">
        <input type="checkbox" className="mt-1" checked={f.consent_data} onChange={(e) => setF({ ...f, consent_data: e.target.checked })} />
        The farmer agreed that AgriLoop keeps their name, phone and farm location to buy their waste and pay them. (Required)
      </label>
      <label className="flex items-start gap-2 text-sm text-leaf-900 md:col-span-4">
        <input type="checkbox" className="mt-1" checked={f.consent_photos} onChange={(e) => setF({ ...f, consent_photos: e.target.checked })} />
        The farmer agreed that we take photos of the waste and the farm.
      </label>
      <div className="md:col-span-4"><button className={btnGreen} disabled={busy}>{busy ? 'Saving…' : 'Add farmer'}</button></div>
    </form>
  )
}
