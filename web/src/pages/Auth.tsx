import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Section } from '../components/Bits'
import { DISTRICT_LIST_ID, DistrictOptions } from '../components/Places'
import { supabase } from '../lib/supabase'
import { authErrorKey, useAuth, type Role } from '../lib/auth'
import { RoleDashboard } from './Dashboard'
import { farmerLoginEmail, isFarmerLogin } from '../lib/farmer'

// ---------- small form pieces ----------
const input = 'w-full rounded-xl border border-leaf-600/30 bg-white px-4 py-3 text-base focus:border-leaf-600 focus:outline-none'
const primary = 'w-full rounded-xl bg-leaf-600 px-6 py-3 text-lg font-semibold text-white hover:bg-leaf-700 disabled:opacity-60'

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-leaf-900">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-leaf-900/60">{hint}</span>}
    </label>
  )
}

function Message({ kind, children }: { kind: 'error' | 'ok'; children: ReactNode }) {
  return (
    <p role={kind === 'error' ? 'alert' : 'status'}
      className={`rounded-xl px-4 py-3 text-sm ${kind === 'error' ? 'bg-red-50 text-red-800' : 'bg-leaf-50 text-leaf-900'}`}>
      {children}
    </p>
  )
}

function Card({ children }: { children: ReactNode }) {
  return <div className="max-w-md rounded-2xl border border-leaf-600/15 bg-white p-6 shadow-sm">{children}</div>
}

const site = () => window.location.origin

// ---------- /login ----------
export function Login() {
  const { t } = useTranslation()
  const { session, loading } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const asFarmer = params.get('as') === 'farmer'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  if (!loading && session) return <Navigate to="/account" replace />

  function switchTo(farmer: boolean) {
    setError(''); setInfo('')
    setParams(farmer ? { as: 'farmer' } : {}, { replace: true })
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(''); setInfo('')
    let login = email.trim()
    let secret = password
    if (asFarmer) {
      const fl = farmerLoginEmail(phone)
      if (!fl) { setError(t('auth.err.badPhone')); return }
      if (!/^[0-9]{6}$/.test(pin)) { setError(t('auth.err.badPin')); return }
      login = fl; secret = pin
    }
    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: login, password: secret })
    setBusy(false)
    if (error) {
      const key = authErrorKey(error)
      setError(asFarmer && key === 'invalid' ? t('auth.err.invalidPin') : t(`auth.err.${key}`))
    } else navigate('/account')
  }

  async function forgot() {
    setError(''); setInfo('')
    if (!email.trim()) { setError(t('auth.enterEmailFirst')); return }
    setBusy(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${site()}/account` })
    setBusy(false)
    // Same message whether or not the email exists, so nobody can test which emails are registered.
    if (error && authErrorKey(error) === 'rate') setError(t('auth.err.rate'))
    else setInfo(t('auth.resetSent'))
  }

  const tab = (on: boolean) =>
    `flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold ${on ? 'bg-leaf-600 text-white' : 'border border-leaf-600/30 bg-white text-leaf-800 hover:bg-leaf-50'}`

  return (
    <Section title={t('auth.loginTitle')} intro={asFarmer ? t('auth.farmerLoginIntro') : t('auth.loginIntro')}>
      <Card>
        <div className="mb-5 flex gap-2" role="tablist">
          <button type="button" role="tab" aria-selected={asFarmer} className={tab(asFarmer)} onClick={() => switchTo(true)}>{t('auth.loginAsFarmer')}</button>
          <button type="button" role="tab" aria-selected={!asFarmer} className={tab(!asFarmer)} onClick={() => switchTo(false)}>{t('auth.loginAsEmail')}</button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          {asFarmer ? (
            <>
              <Field label={t('auth.mobile')}>
                <input className={input} type="tel" inputMode="numeric" autoComplete="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98xxxxxxxx" />
              </Field>
              <Field label={t('auth.pin')}>
                <input className={`${input} tracking-[0.4em]`} type="password" inputMode="numeric" autoComplete="current-password" required maxLength={6}
                  value={pin} onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))} />
              </Field>
            </>
          ) : (
            <>
              <Field label={t('auth.email')}>
                <input className={input} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
              <Field label={t('auth.password')}>
                <input className={input} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </Field>
            </>
          )}
          {error && <Message kind="error">{error}</Message>}
          {info && <Message kind="ok">{info}</Message>}
          <button className={primary} disabled={busy}>{busy ? t('auth.working') : t('auth.loginBtn')}</button>
          {asFarmer
            ? <p className="text-sm text-leaf-900/70">{t('auth.farmerForgot')}</p>
            : <button type="button" onClick={forgot} disabled={busy} className="text-sm text-leaf-700 underline">{t('auth.forgot')}</button>}
        </form>
        <p className="mt-6 border-t border-leaf-600/10 pt-4 text-sm text-leaf-900/80">
          {asFarmer ? t('auth.farmerNoPin') : <>{t('auth.noAccount')} <Link to="/signup" className="font-semibold text-leaf-700 underline">{t('auth.createAccount')}</Link></>}
        </p>
      </Card>
    </Section>
  )
}

// ---------- /signup: step-by-step registration ----------
type PublicRole = Extract<Role, 'farmer' | 'processor' | 'enterprise'>
const PUBLIC_ROLES: PublicRole[] = ['farmer', 'processor', 'enterprise']
const ROLE_INFO: Record<PublicRole, { icon: string; title: string; text: string }> = {
  farmer: { icon: '🧑‍🌾', title: 'Farmer / collector', text: 'I have crop waste to sell: sheaths, straw, husk, stalks…' },
  processor: { icon: '🏭', title: 'Processor / factory', text: 'I buy crop waste and make products: plates, pellets, briquettes…' },
  enterprise: { icon: '🏢', title: 'Company / bulk buyer', text: 'I buy finished products: caterers, retailers, exporters, power plants…' },
}
const DEALS = ['Areca sheath', 'Paddy straw', 'Wheat straw', 'Coconut husk', 'Coconut shell', 'Sugarcane trash', 'Banana stem',
  'Maize cobs', 'Cotton stalks', 'Groundnut shells', 'Leaf plates & bowls', 'Biomass pellets', 'Briquettes', 'Compost', 'Coir', 'Packaging']
const STEP_NAMES = ['You are', 'Business', 'What you deal in', 'Account']

export function Signup() {
  const { t, i18n } = useTranslation()
  const { session, loading } = useAuth()
  const [params] = useSearchParams()
  const start = params.get('role')
  const [role, setRole] = useState<PublicRole | null>(PUBLIC_ROLES.includes(start as PublicRole) ? (start as PublicRole) : null)
  const [step, setStep] = useState(role ? 1 : 0)
  const [f, setF] = useState({ name: '', org: '', email: '', password: '', phone: '', district: '', taluk: '', about: '' })
  const [deals, setDeals] = useState<string[]>([])
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null)
  const [gpsMsg, setGpsMsg] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [open, setOpen] = useState<boolean | null>(null)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  useEffect(() => {
    supabase.from('app_settings').select('open_signup').maybeSingle().then(({ data }) => setOpen(data ? !!data.open_signup : null))
  }, [])

  if (!loading && session) return <Navigate to="/account" replace />

  function locate() {
    setGpsMsg('Finding you…')
    navigator.geolocation?.getCurrentPosition(
      (p) => { setGps({ lat: Number(p.coords.latitude.toFixed(4)), lng: Number(p.coords.longitude.toFixed(4)) }); setGpsMsg('✓ Location saved. Buyers will see distance, never your exact spot.') },
      () => setGpsMsg('Could not get your location. Your district will be used.'),
      { timeout: 10000 },
    )
  }

  function next(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (step === 1) {
      if (f.name.trim().length < 2) return setError('Please enter your name.')
      if (role !== 'farmer' && f.org.trim().length < 2) return setError('Please enter your business name.')
      if (f.phone.trim() && !/^[0-9+\-\s]{10,15}$/.test(f.phone.trim())) return setError('Please enter a valid mobile number.')
      if (f.district.trim().length < 2) return setError('Please choose your district.')
    }
    if (step === 2 && deals.length === 0) return setError('Pick at least one thing you buy or sell.')
    setStep(step + 1)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (f.password.length < 8) { setError(t('auth.err.short')); return }
    if (!consent) { setError(t('auth.err.consent')); return }
    setBusy(true)
    const { data, error } = await supabase.auth.signUp({
      email: f.email.trim(),
      password: f.password,
      options: {
        emailRedirectTo: `${site()}/account`,
        data: {
          requested_role: role,
          display_name: f.name.trim(),
          org_name: role === 'farmer' ? null : f.org.trim(),
          phone: f.phone.trim() || null,
          district: f.district.trim(),
          taluk: f.taluk.trim() || null,
          about: f.about.trim() || null,
          deals_in: deals,
          lat: gps?.lat ?? null,
          lng: gps?.lng ?? null,
          language: i18n.language,
          consent_data: true,
        },
      },
    })
    setBusy(false)
    if (error) { setError(t(`auth.err.${authErrorKey(error)}`)); return }
    if (data.user && data.user.identities?.length === 0) { setError(t('auth.err.exists')); return }
    if (!data.session) setSentTo(f.email.trim())
  }

  if (sentTo) {
    return (
      <Section title="Check your email">
        <Card>
          <p className="text-5xl">📧</p>
          <p className="mt-3 text-leaf-900/85">We sent a confirmation link to <b>{sentTo}</b>. Click it to activate your account{open ? ' and start using the marketplace' : ''}.</p>
          <Link to="/login" className="mt-4 inline-block font-semibold text-leaf-700 underline">{t('auth.loginBtn')}</Link>
        </Card>
      </Section>
    )
  }

  const back = <button type="button" onClick={() => { setError(''); setStep(step - 1) }} className="rounded-xl border-2 border-leaf-600/40 px-5 py-3 font-semibold text-leaf-800 hover:bg-leaf-50">Back</button>
  const nextBtn = (txt = 'Continue') => <button className="flex-1 rounded-xl bg-leaf-600 px-6 py-3 text-lg font-semibold text-white hover:bg-leaf-700">{txt}</button>

  return (
    <Section title="Join the AgriLoop marketplace" intro="Free to join. Buy and sell crop waste and farm-waste products, chat safely and pay securely.">
      <ol className="mb-6 flex max-w-2xl gap-2" aria-label="Registration steps">
        {STEP_NAMES.map((n, i) => (
          <li key={n} className="flex-1">
            <div className={`h-1.5 rounded-full ${i <= step ? 'bg-leaf-600' : 'bg-leaf-600/15'}`} />
            <p className={`mt-1 text-xs ${i === step ? 'font-bold text-leaf-900' : 'text-leaf-900/60'}`}>{i + 1}. {n}</p>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="grid max-w-3xl gap-3 sm:grid-cols-3" role="radiogroup" aria-label={t('auth.iAm')}>
          {PUBLIC_ROLES.map((r) => (
            <button key={r} type="button" role="radio" aria-checked={role === r} onClick={() => { setRole(r); setStep(1) }}
              className={`rounded-2xl border-2 bg-white p-5 text-left hover:border-leaf-600/60 ${role === r ? 'border-leaf-600 ring-2 ring-leaf-600/20' : 'border-leaf-600/15'}`}>
              <span className="text-4xl" aria-hidden>{ROLE_INFO[r].icon}</span>
              <span className="mt-2 block font-bold text-leaf-900">{ROLE_INFO[r].title}</span>
              <span className="mt-1 block text-sm text-leaf-900/70">{ROLE_INFO[r].text}</span>
            </button>
          ))}
        </div>
      )}

      {step === 1 && role && (
        <Card>
          <form onSubmit={next} className="space-y-4">
            <p className="text-sm text-leaf-900/70">{ROLE_INFO[role].icon} Registering as <b>{ROLE_INFO[role].title}</b> · <button type="button" className="underline" onClick={() => setStep(0)}>change</button></p>
            <Field label={t('auth.name')}><input className={input} required autoComplete="name" value={f.name} onChange={set('name')} /></Field>
            {role !== 'farmer' && (
              <Field label={role === 'processor' ? t('auth.orgProcessor') : t('auth.orgEnterprise')} hint="Shown to other members on your listings">
                <input className={input} required autoComplete="organization" value={f.org} onChange={set('org')} />
              </Field>
            )}
            <Field label={t('auth.phone')} hint="Private. Only the AgriLoop team sees it.">
              <input className={input} type="tel" autoComplete="tel" maxLength={15} value={f.phone} onChange={set('phone')} placeholder="98xxxxxxxx" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('auth.district')}>
                <input className={input} list={DISTRICT_LIST_ID} required maxLength={60} value={f.district} onChange={set('district')} />
                <DistrictOptions />
              </Field>
              <Field label={t('auth.taluk')}><input className={input} maxLength={60} value={f.taluk} onChange={set('taluk')} /></Field>
            </div>
            <div>
              <button type="button" onClick={locate} className="rounded-xl border border-leaf-600/40 px-4 py-2 text-sm font-semibold text-leaf-800 hover:bg-leaf-50">📍 Use my location</button>
              <p className="mt-1 text-xs text-leaf-900/60">{gpsMsg || 'Optional. Helps us find the nearest buyers and sellers for you.'}</p>
            </div>
            {error && <Message kind="error">{error}</Message>}
            <div className="flex gap-3">{back}{nextBtn()}</div>
          </form>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <form onSubmit={next} className="space-y-4">
            <p className="font-medium text-leaf-900">What do you {role === 'farmer' ? 'sell' : role === 'processor' ? 'buy or make' : 'buy'}? <span className="text-sm font-normal text-leaf-900/60">Pick all that apply.</span></p>
            <div className="flex flex-wrap gap-2">
              {DEALS.map((d) => {
                const on = deals.includes(d)
                return (
                  <button key={d} type="button" aria-pressed={on} onClick={() => setDeals(on ? deals.filter((x) => x !== d) : [...deals, d])}
                    className={`rounded-full border px-3 py-1.5 text-sm ${on ? 'border-leaf-600 bg-leaf-600 text-white' : 'border-leaf-600/30 bg-white text-leaf-900 hover:bg-leaf-50'}`}>
                    {on ? '✓ ' : ''}{d}
                  </button>
                )
              })}
            </div>
            {role !== 'farmer' && (
              <Field label="About your business (optional)" hint="Shown on your listings. What you make, capacity, certifications…">
                <textarea className={input} rows={3} maxLength={500} value={f.about} onChange={set('about')} />
              </Field>
            )}
            {error && <Message kind="error">{error}</Message>}
            <div className="flex gap-3">{back}{nextBtn()}</div>
          </form>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <form onSubmit={submit} className="space-y-4">
            <Field label={t('auth.email')}><input className={input} type="email" required autoComplete="email" value={f.email} onChange={set('email')} /></Field>
            <Field label={t('auth.password')} hint={t('auth.passwordHint')}>
              <input className={input} type="password" required minLength={8} autoComplete="new-password" value={f.password} onChange={set('password')} />
            </Field>
            <div className="rounded-xl bg-leaf-50 p-3 text-sm text-leaf-900/85">
              <p className="font-semibold text-leaf-900">Summary</p>
              <p>{role && ROLE_INFO[role].title} · {f.name}{f.org && role !== 'farmer' ? ` · ${f.org}` : ''}</p>
              <p>{[f.taluk, f.district].filter(Boolean).join(', ')}{gps ? ' · location shared' : ''}</p>
              <p>{deals.join(', ')}</p>
            </div>
            <label className="flex items-start gap-3 text-sm text-leaf-900/85">
              <input type="checkbox" className="mt-1 h-4 w-4" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>{t('auth.consent')}</span>
            </label>
            {open === false && <Message kind="ok">New accounts are checked by our team before they can trade. We will email you.</Message>}
            {error && <Message kind="error">{error}</Message>}
            <div className="flex gap-3">{back}<button className={`${primary} flex-1`} disabled={busy}>{busy ? t('auth.working') : 'Create my account'}</button></div>
          </form>
        </Card>
      )}

      {role === 'farmer' && step > 0 && (
        <p className="mt-4 max-w-md text-sm text-leaf-900/70">No email? Our field team can make a mobile + PIN login for you. {t('auth.farmerHasPin')} <Link to="/login?as=farmer" className="font-semibold text-leaf-700 underline">{t('auth.loginAsFarmer')}</Link></p>
      )}
      <p className="mt-6 text-sm text-leaf-900/80">
        {t('auth.haveAccount')} <Link to="/login" className="font-semibold text-leaf-700 underline">{t('auth.loginBtn')}</Link>
      </p>
    </Section>
  )
}

// ---------- /account ----------
export function Account() {
  const { t } = useTranslation()
  const { session, profile, loading, recovering } = useAuth()
  const navigate = useNavigate()

  if (loading) return <Section title={t('auth.accountTitle')}><p>{t('auth.loading')}</p></Section>
  if (!session) return <Navigate to="/login" replace />
  if (recovering) return <SetPassword />

  async function signOut() {
    await supabase.auth.signOut()
    navigate('/')
  }

  const status = profile?.status ?? 'pending'
  const box = {
    pending: { title: t('auth.pendingTitle'), text: t('auth.pendingText') },
    blocked: { title: t('auth.blockedTitle'), text: t('auth.blockedText') },
    approved: { title: t('auth.approvedTitle', { name: profile?.display_name || (isFarmerLogin(session.user.email) ? '' : session.user.email) }), text: t('auth.approvedText') },
  }[status]

  const rows: [string, string | null | undefined][] = [
    [t('auth.name'), profile?.display_name],
    [t('auth.org'), profile?.org_name],
    [t('auth.email'), isFarmerLogin(session.user.email) ? null : session.user.email],
    [t('auth.mobile'), profile?.phone],
    [t('auth.district'), [profile?.taluk, profile?.district].filter(Boolean).join(', ')],
    ['Deals in', profile?.deals_in?.join(', ')],
    ['About', profile?.about],
    [t('auth.role'), profile ? t(`auth.roles.${profile.role ?? profile.requested_role}`) : null],
    [t('auth.status'), t(`auth.statuses.${status}`)],
  ]

  return (
    <Section title={t('auth.accountTitle')}>
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <div className={`rounded-2xl border-2 p-6 ${status === 'approved' ? 'border-leaf-600 bg-leaf-50' : status === 'blocked' ? 'border-red-300 bg-red-50' : 'border-soil-600/40 bg-soil-50'}`}>
          <h2 className="text-xl font-bold text-leaf-900">{box.title} {profile?.verified && <span className="ml-1 rounded-full bg-sky-100 px-2 py-0.5 align-middle text-xs font-semibold text-sky-800">✓ Verified</span>}</h2>
          <p className="mt-2 text-leaf-900/85">{status === 'approved' ? 'Your marketplace account is active.' : box.text}</p>
          {status === 'approved' && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link to="/browse" className="rounded-xl bg-leaf-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-leaf-700">🛒 Marketplace</Link>
              <Link to="/messages" className="rounded-xl border border-leaf-600/40 bg-white px-4 py-2.5 text-center text-sm font-semibold text-leaf-800 hover:bg-leaf-50">💬 Messages</Link>
              <Link to="/orders" className="rounded-xl border border-leaf-600/40 bg-white px-4 py-2.5 text-center text-sm font-semibold text-leaf-800 hover:bg-leaf-50">📦 Orders</Link>
              <a href="#post" className="rounded-xl bg-amber-400 px-4 py-2.5 text-center text-sm font-bold text-amber-950 hover:bg-amber-300">+ Post listing</a>
            </div>
          )}
          {profile?.role === 'admin' && status === 'approved' && (
            <Link to="/admin" className="mt-4 inline-block rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white hover:bg-leaf-700">
              {t('auth.openAdmin')}
            </Link>
          )}
        </div>
        <div className="rounded-2xl border border-leaf-600/15 bg-white p-6">
          <h2 className="mb-3 font-semibold text-leaf-900">{t('auth.details')}</h2>
          <dl className="space-y-2 text-sm">
            {rows.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex gap-3"><dt className="w-32 shrink-0 text-leaf-900/60">{k}</dt><dd className="text-leaf-900">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-2">
            {profile && !isFarmerLogin(session.user.email) && <EditProfileButton profile={profile} />}
            <button onClick={signOut} className="rounded-xl border-2 border-leaf-600 px-5 py-2 font-semibold text-leaf-700 hover:bg-leaf-50">
              {t('auth.signOut')}
            </button>
          </div>
        </div>
      </div>
      {status === 'approved' && profile && (profile.role === 'processor' || profile.role === 'enterprise' || profile.role === 'farmer') && (
        <RoleDashboard profile={profile} />
      )}
    </Section>
  )
}

function EditProfileButton({ profile }: { profile: NonNullable<ReturnType<typeof useAuth>['profile']> }) {
  const { refresh } = useAuth()
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({
    display_name: profile.display_name ?? '', org_name: profile.org_name ?? '', phone: profile.phone ?? '',
    district: profile.district ?? '', taluk: profile.taluk ?? '', about: profile.about ?? '',
  })
  const [deals, setDeals] = useState<string[]>(profile.deals_in ?? [])
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    const { error } = await supabase.from('profiles').update({
      display_name: f.display_name.trim(), org_name: f.org_name.trim() || null, phone: f.phone.trim() || null,
      district: f.district.trim() || null, taluk: f.taluk.trim() || null, about: f.about.trim() || null, deals_in: deals,
      ...(gps ?? {}),
    }).eq('user_id', profile.user_id)
    setBusy(false)
    if (error) return setError(error.message)
    await refresh(); setOpen(false)
  }

  if (!open) return <button onClick={() => setOpen(true)} className="rounded-xl bg-leaf-600 px-5 py-2 font-semibold text-white hover:bg-leaf-700">Edit profile</button>
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Edit profile">
      <form onSubmit={save} className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-2xl bg-white p-6">
        <h2 className="text-xl font-bold text-leaf-900">Edit your profile</h2>
        <Field label="Your name"><input className={input} required value={f.display_name} onChange={set('display_name')} maxLength={120} /></Field>
        {profile.role !== 'farmer' && <Field label="Business name"><input className={input} value={f.org_name} onChange={set('org_name')} maxLength={120} /></Field>}
        <Field label="Mobile (private)"><input className={input} type="tel" value={f.phone} onChange={set('phone')} maxLength={20} /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="District"><input className={input} list={DISTRICT_LIST_ID} value={f.district} onChange={set('district')} maxLength={60} /><DistrictOptions /></Field>
          <Field label="Taluk"><input className={input} value={f.taluk} onChange={set('taluk')} maxLength={60} /></Field>
        </div>
        <button type="button" className="text-sm font-semibold text-leaf-700 underline" onClick={() => navigator.geolocation?.getCurrentPosition((p) => setGps({ lat: Number(p.coords.latitude.toFixed(4)), lng: Number(p.coords.longitude.toFixed(4)) }))}>
          📍 {gps ? 'Location updated' : 'Update my location'}
        </button>
        <div>
          <p className="mb-1 text-sm font-medium text-leaf-900">Deals in</p>
          <div className="flex flex-wrap gap-1.5">
            {DEALS.map((d) => {
              const on = deals.includes(d)
              return <button type="button" key={d} aria-pressed={on} onClick={() => setDeals(on ? deals.filter((x) => x !== d) : [...deals, d])}
                className={`rounded-full border px-2.5 py-1 text-xs ${on ? 'border-leaf-600 bg-leaf-600 text-white' : 'border-leaf-600/30 text-leaf-900'}`}>{d}</button>
            })}
          </div>
        </div>
        {profile.role !== 'farmer' && <Field label="About your business"><textarea className={input} rows={3} maxLength={500} value={f.about} onChange={set('about')} /></Field>}
        {error && <Message kind="error">{error}</Message>}
        <div className="flex gap-2">
          <button type="button" onClick={() => setOpen(false)} className="rounded-xl border-2 border-leaf-600/40 px-5 py-2.5 font-semibold text-leaf-800">Cancel</button>
          <button disabled={busy} className="flex-1 rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  )
}

function SetPassword() {
  const { t } = useTranslation()
  const { doneRecovering } = useAuth()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (password.length < 8) { setError(t('auth.err.short')); return }
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) setError(t(`auth.err.${authErrorKey(error)}`))
    else doneRecovering()
  }

  return (
    <Section title={t('auth.setPasswordTitle')}>
      <Card>
        <form onSubmit={submit} className="space-y-4">
          <Field label={t('auth.newPassword')} hint={t('auth.passwordHint')}>
            <input className={input} type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          {error && <Message kind="error">{error}</Message>}
          <button className={primary} disabled={busy}>{busy ? t('auth.working') : t('auth.savePassword')}</button>
        </form>
      </Card>
    </Section>
  )
}
