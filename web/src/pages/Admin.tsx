import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { Section } from '../components/Bits'
import { supabase } from '../lib/supabase'
import { useAuth, type Role, type Status } from '../lib/auth'
import Matching from './AdminMatching'
import Farmers from './AdminFarmers'

// Admin dashboard (Phase B step 3). English only: it is used by the AgriLoop team, not the public.
// Every action goes through the database's own checks (migrations 0002 and 0004),
// so hiding this page is not what keeps it safe.

type UserRow = {
  user_id: string
  email: string
  email_confirmed: boolean
  signed_up_at: string
  last_sign_in_at: string | null
  requested_role: Role
  role: Role | null
  status: Status
  display_name: string
  org_name: string | null
  phone: string | null
  district: string | null
  taluk: string | null
  consent_data: boolean
}

type NewsItem = {
  id: number
  title: string
  link: string
  source: string
  published_on: string | null
  topics: string[]
  why: string | null
  local: boolean
  visible: boolean
}

const ROLES: Role[] = ['farmer', 'processor', 'enterprise', 'team', 'admin']
const ROLE_LABEL: Record<Role, string> = {
  farmer: 'Farmer', processor: 'Factory / processor', enterprise: 'Company', team: 'AgriLoop team', admin: 'Admin',
}
// Same topic names as the automatic news feed (scripts/fetch-news.mjs)
const TOPICS = ['Areca', 'Coconut', 'Crop residue', 'Bioenergy', 'Fodder', 'Compost & soil', 'Circular economy']

const input = 'w-full rounded-lg border border-leaf-600/30 bg-white px-3 py-2 text-sm focus:border-leaf-600 focus:outline-none'
const btn = 'rounded-lg px-3 py-1.5 text-sm font-semibold disabled:opacity-50'
const btnGreen = `${btn} bg-leaf-600 text-white hover:bg-leaf-700`
const btnLine = `${btn} border border-leaf-600/40 text-leaf-800 hover:bg-leaf-50`
const btnRed = `${btn} border border-red-300 text-red-800 hover:bg-red-50`
const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '–')

export default function Admin() {
  const { session, profile, loading } = useAuth()
  const [tab, setTab] = useState<'users' | 'farmers' | 'matching' | 'news'>('users')

  if (loading) return <Section title="Admin"><p>Loading…</p></Section>
  if (!session) return <Navigate to="/login" replace />
  if (profile?.role !== 'admin' || profile.status !== 'approved') return <Navigate to="/account" replace />

  return (
    <Section title="Admin dashboard" intro="Approve accounts, add farmers and their logins, match buyers with sellers, and add news. Only admins can see this page.">
      <div className="mb-6 flex gap-2" role="tablist">
        {(['users', 'farmers', 'matching', 'news'] as const).map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === k ? 'bg-leaf-600 text-white' : 'bg-white text-leaf-800 border border-leaf-600/30 hover:bg-leaf-50'}`}>
            {{ users: 'Accounts', farmers: 'Farmers', matching: 'Matching', news: 'News' }[k]}
          </button>
        ))}
      </div>
      {tab === 'users' ? <Users me={session.user.id} /> : tab === 'farmers' ? <Farmers /> : tab === 'matching' ? <Matching /> : <News />}
    </Section>
  )
}

// ---------- Accounts ----------
function Users({ me }: { me: string }) {
  const [rows, setRows] = useState<UserRow[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [pick, setPick] = useState<Record<string, Role>>({})
  const [verified, setVerified] = useState<Record<string, boolean>>({})
  const [openSignup, setOpenSignup] = useState<boolean | null>(null)

  const load = useCallback(async () => {
    const [{ data, error }, v, st] = await Promise.all([
      supabase.rpc('admin_list_users'),
      supabase.from('profiles').select('user_id, verified'),
      supabase.from('app_settings').select('open_signup').maybeSingle(),
    ])
    if (error) setError(error.message)
    else setRows(data as UserRow[])
    setVerified(Object.fromEntries(((v.data ?? []) as { user_id: string; verified: boolean }[]).map((x) => [x.user_id, x.verified])))
    setOpenSignup(st.data ? !!st.data.open_signup : null)
  }, [])
  useEffect(() => { load() }, [load])

  async function run(id: string, fn: () => PromiseLike<{ error: { message: string } | null }>) {
    setBusy(id); setError('')
    const { error } = await fn()
    if (error) setError(error.message)
    await load()
    setBusy(null)
  }
  const approve = (u: UserRow) => run(u.user_id, () =>
    supabase.rpc('approve_user', { target: u.user_id, new_role: pick[u.user_id] ?? u.role ?? u.requested_role }))
  const setStatus = (u: UserRow, s: Status) => run(u.user_id, () =>
    supabase.rpc('set_user_status', { target: u.user_id, new_status: s }))

  if (!rows) return error ? <p className="text-red-800">{error}</p> : <p>Loading accounts…</p>
  const counts = { pending: 0, approved: 0, blocked: 0 }
  rows.forEach((r) => counts[r.status]++)

  return (
    <div>
      {openSignup !== null && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-leaf-600/20 bg-white p-4">
          <div className="flex-1">
            <p className="font-semibold text-leaf-900">Registration: {openSignup ? 'open' : 'approval needed'}</p>
            <p className="text-sm text-leaf-900/70">{openSignup
              ? 'Farmers, factories and companies who sign up can trade at once. Team accounts still wait for you.'
              : 'Every new account waits here until you approve it.'}</p>
          </div>
          <button className={openSignup ? btnRed : btnGreen} onClick={() => run('settings', () => supabase.rpc('set_open_signup', { p_open: !openSignup }))}>
            {openSignup ? 'Require approval' : 'Open registration'}
          </button>
        </div>
      )}
      <p className="mb-4 text-sm text-leaf-900/70">
        {rows.length} {rows.length === 1 ? 'account' : 'accounts'} · <b>{counts.pending} waiting</b> · {counts.approved} approved · {counts.blocked} paused
      </p>
      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-800">{error}</p>}
      <div className="space-y-3">
        {rows.map((u) => {
          const self = u.user_id === me
          const chosen = pick[u.user_id] ?? u.role ?? u.requested_role
          return (
            <div key={u.user_id} className={`rounded-xl border bg-white p-4 ${u.status === 'pending' ? 'border-soil-600/50' : u.status === 'blocked' ? 'border-red-200' : 'border-leaf-600/15'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-leaf-900">
                    {u.display_name || '(no name)'}{u.org_name ? ` · ${u.org_name}` : ''}{self ? ' (you)' : ''}
                    {verified[u.user_id] && <span className="ml-2 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-800">✓ Verified</span>}
                  </p>
                  <p className="text-sm text-leaf-900/70 break-all">
                    {u.email}{!u.email_confirmed && ' · email not confirmed'}{u.phone ? ` · ${u.phone}` : ''}
                  </p>
                  <p className="mt-1 text-xs text-leaf-900/60">
                    Asked to be: <b>{ROLE_LABEL[u.requested_role]}</b>
                    {u.role && <> · Role now: <b>{ROLE_LABEL[u.role]}</b></>}
                    {(u.district || u.taluk) && <> · {[u.taluk, u.district].filter(Boolean).join(', ')}</>}
                    {' '}· Signed up {fmt(u.signed_up_at)} · Last login {fmt(u.last_sign_in_at)}
                    {!u.consent_data && ' · no consent recorded'}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${u.status === 'approved' ? 'bg-leaf-100 text-leaf-900' : u.status === 'blocked' ? 'bg-red-100 text-red-900' : 'bg-soil-50 text-soil-600'}`}>
                  {u.status === 'pending' ? 'Waiting' : u.status === 'approved' ? 'Approved' : 'Paused'}
                </span>
              </div>
              {!self && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-leaf-600/10 pt-3">
                  <label className="text-sm text-leaf-900/70" htmlFor={`role-${u.user_id}`}>Role</label>
                  <select id={`role-${u.user_id}`} value={chosen} disabled={busy === u.user_id}
                    onChange={(e) => setPick({ ...pick, [u.user_id]: e.target.value as Role })}
                    className="rounded-lg border border-leaf-600/30 bg-white px-2 py-1.5 text-sm">
                    {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                  </select>
                  {u.status !== 'approved' || chosen !== u.role ? (
                    <button className={btnGreen} disabled={busy === u.user_id} onClick={() => approve(u)}>
                      {u.status === 'approved' ? 'Save role' : 'Approve'}
                    </button>
                  ) : null}
                  {u.status === 'approved' && (
                    <button className={btnLine} disabled={busy === u.user_id}
                      onClick={() => run(u.user_id, () => supabase.rpc('set_verified', { target: u.user_id, p_verified: !verified[u.user_id] }))}>
                      {verified[u.user_id] ? 'Remove badge' : 'Mark verified'}
                    </button>
                  )}
                  {u.status !== 'blocked' && (
                    <button className={btnRed} disabled={busy === u.user_id} onClick={() => setStatus(u, 'blocked')}>Pause</button>
                  )}
                  {chosen === 'admin' && u.role !== 'admin' && (
                    <span className="text-xs text-red-800">Admin can see and change everything.</span>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------- News ----------
const EMPTY = { title: '', link: '', source: '', published_on: '', why: '', local: false, topics: [] as string[] }

function News() {
  const [items, setItems] = useState<NewsItem[] | null>(null)
  const [f, setF] = useState(EMPTY)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('news_items').select('*').order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setItems(data as NewsItem[])
  }, [])
  useEffect(() => { load() }, [load])

  async function add(e: FormEvent) {
    e.preventDefault()
    setError(''); setSaved(false); setBusy(true)
    const { error } = await supabase.from('news_items').insert({
      title: f.title.trim(), link: f.link.trim(), source: f.source.trim(),
      published_on: f.published_on || null, why: f.why.trim() || null, local: f.local, topics: f.topics,
    })
    setBusy(false)
    if (error) { setError(error.message.includes('check constraint') ? 'Check the fields: title 5+ characters, link starting with https://, source 2+ characters.' : error.message); return }
    setF(EMPTY); setSaved(true)
    load()
  }
  async function change(fn: () => PromiseLike<{ error: { message: string } | null }>) {
    setError('')
    const { error } = await fn()
    if (error) setError(error.message)
    load()
  }
  const toggle = (n: NewsItem) => change(() => supabase.from('news_items').update({ visible: !n.visible }).eq('id', n.id))
  const remove = (n: NewsItem) => {
    if (window.confirm(`Delete "${n.title}"? This cannot be undone. (Use Hide to keep it.)`)) {
      change(() => supabase.from('news_items').delete().eq('id', n.id))
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={add} className="space-y-3 rounded-xl border border-leaf-600/15 bg-white p-5">
        <h2 className="font-semibold text-leaf-900">Add a news item</h2>
        <p className="text-xs text-leaf-900/60">Only the headline, link and source are shown, plus your own one-line note. Never paste the article text.</p>
        <input className={input} placeholder="Headline" required minLength={5} maxLength={300} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <input className={input} placeholder="Link (https://…)" type="url" required pattern="https?://.+" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <input className={input} placeholder="Source (e.g. The Hindu)" required minLength={2} maxLength={100} value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} />
          <input className={input} type="date" aria-label="Date published" value={f.published_on} onChange={(e) => setF({ ...f, published_on: e.target.value })} />
        </div>
        <textarea className={input} rows={2} maxLength={500} placeholder="Why it matters to AgriLoop (your own words, optional)" value={f.why} onChange={(e) => setF({ ...f, why: e.target.value })} />
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-1 text-sm text-leaf-900/70">Topics</legend>
          {TOPICS.map((tp) => {
            const on = f.topics.includes(tp)
            return (
              <button type="button" key={tp} aria-pressed={on}
                onClick={() => setF({ ...f, topics: on ? f.topics.filter((x) => x !== tp) : [...f.topics, tp] })}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${on ? 'bg-leaf-600 text-white' : 'border border-leaf-600/30 text-leaf-800'}`}>
                {tp}
              </button>
            )
          })}
        </fieldset>
        <label className="flex items-center gap-2 text-sm text-leaf-900/80">
          <input type="checkbox" checked={f.local} onChange={(e) => setF({ ...f, local: e.target.checked })} /> Karnataka story
        </label>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        {saved && <p role="status" className="rounded-lg bg-leaf-50 px-3 py-2 text-sm text-leaf-900">Added. It now shows on Home and News.</p>}
        <button className={btnGreen} disabled={busy}>{busy ? 'Saving…' : 'Add news'}</button>
      </form>

      <div>
        <h2 className="mb-3 font-semibold text-leaf-900">Added by the team ({items?.length ?? 0})</h2>
        {!items ? <p>Loading…</p> : items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-leaf-600/30 bg-white p-5 text-sm text-leaf-900/70">Nothing added yet. The automatic feed still updates every morning.</p>
        ) : (
          <ul className="space-y-2">
            {items.map((n) => (
              <li key={n.id} className={`rounded-xl border bg-white p-3 ${n.visible ? 'border-leaf-600/15' : 'border-dashed border-stone-300 opacity-70'}`}>
                <a href={n.link} target="_blank" rel="noreferrer" className="font-semibold text-leaf-900 hover:underline">{n.title}</a>
                <p className="text-xs text-leaf-900/60">{n.source} · {fmt(n.published_on)} · {n.topics.join(', ') || 'no topic'}{n.visible ? '' : ' · hidden'}</p>
                <div className="mt-2 flex gap-2">
                  <button className={btnLine} onClick={() => toggle(n)}>{n.visible ? 'Hide' : 'Show'}</button>
                  <button className={btnRed} onClick={() => remove(n)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
