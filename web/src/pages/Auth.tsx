import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Section } from '../components/Bits'
import { DistrictOptions } from '../components/Places'
import { DISTRICT_LIST_ID } from '../lib/places'
import { HelpUsCard, QuestionFields } from '../components/Questions'
import { cleanAnswers, QUESTIONS, type Answers } from '../lib/questions'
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

// ---------- /signup ----------
type PublicRole = Extract<Role, 'farmer' | 'processor' | 'enterprise'>
const PUBLIC_ROLES: PublicRole[] = ['farmer', 'processor', 'enterprise']

export function Signup() {
  const { t, i18n } = useTranslation()
  const { session, loading } = useAuth()
  const [params] = useSearchParams()
  const start = params.get('role')
  const [role, setRole] = useState<PublicRole | null>(
    PUBLIC_ROLES.includes(start as PublicRole) ? (start as PublicRole) : null,
  )
  const [f, setF] = useState({ name: '', org: '', email: '', password: '', phone: '', district: '', taluk: '' })
  const [consent, setConsent] = useState(false)
  const [answers, setAnswers] = useState<Answers>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sentTo, setSentTo] = useState('')
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  if (!loading && session) return <Navigate to="/account" replace />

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
          org_name: f.org.trim(),
          phone: f.phone.trim() || null,
          district: f.district.trim(),
          taluk: f.taluk.trim() || null,
          language: i18n.language,
          consent_data: true,
          answers: cleanAnswers(answers),
        },
      },
    })
    setBusy(false)
    if (error) { setError(t(`auth.err.${authErrorKey(error)}`)); return }
    // With email confirmation on, Supabase returns no session until the link is clicked.
    // For an email that is already registered it also returns a user with no identities.
    if (data.user && data.user.identities?.length === 0) { setError(t('auth.err.exists')); return }
    if (!data.session) setSentTo(f.email.trim())
  }

  if (sentTo) {
    return (
      <Section title={t('auth.checkEmailTitle')}>
        <Card>
          <p className="text-leaf-900/85">{t('auth.checkEmail', { email: sentTo })}</p>
          <Link to="/login" className="mt-4 inline-block font-semibold text-leaf-700 underline">{t('auth.loginBtn')}</Link>
        </Card>
      </Section>
    )
  }

  return (
    <Section title={t('auth.signupTitle')} intro={t('auth.signupIntro')}>
      <p className="mb-3 font-medium text-leaf-900">{t('auth.iAm')}</p>
      <div className="grid max-w-3xl gap-3 sm:grid-cols-3" role="radiogroup">
        {PUBLIC_ROLES.map((r) => (
          <button key={r} type="button" role="radio" aria-checked={role === r} onClick={() => setRole(r)}
            className={`rounded-2xl border-2 bg-white p-5 text-left font-semibold text-leaf-900 hover:border-leaf-600/60 ${role === r ? 'border-leaf-600 ring-2 ring-leaf-600/20' : 'border-leaf-600/15'}`}>
            {t(`login.${r}`)}
          </button>
        ))}
      </div>

      {role === 'farmer' && (
        <div className="mt-6 max-w-2xl">
          <Message kind="ok">{t('auth.farmerNote')} <Link to="/about" className="underline">{t('nav.about')}</Link></Message>
          <p className="mt-3 text-sm text-leaf-900/80">
            {t('auth.farmerHasPin')} <Link to="/login?as=farmer" className="font-semibold text-leaf-700 underline">{t('auth.loginAsFarmer')}</Link>
          </p>
        </div>
      )}

      {(role === 'processor' || role === 'enterprise') && (
        <div className="mt-6">
          <Card>
            <form onSubmit={submit} className="space-y-4">
              <Field label={t('auth.name')}>
                <input className={input} required autoComplete="name" value={f.name} onChange={set('name')} />
              </Field>
              <Field label={role === 'processor' ? t('auth.orgProcessor') : t('auth.orgEnterprise')}>
                <input className={input} required autoComplete="organization" value={f.org} onChange={set('org')} />
              </Field>
              <Field label={t('auth.email')}>
                <input className={input} type="email" required autoComplete="email" value={f.email} onChange={set('email')} />
              </Field>
              <Field label={t('auth.password')} hint={t('auth.passwordHint')}>
                <input className={input} type="password" required minLength={8} autoComplete="new-password" value={f.password} onChange={set('password')} />
              </Field>
              <Field label={t('auth.phone')}>
                <input className={input} type="tel" autoComplete="tel" maxLength={20} value={f.phone} onChange={set('phone')} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('auth.district')}>
                  <input className={input} list={DISTRICT_LIST_ID} required maxLength={60} value={f.district} onChange={set('district')} />
                  <DistrictOptions />
                </Field>
                <Field label={t('auth.taluk')}>
                  <input className={input} maxLength={60} value={f.taluk} onChange={set('taluk')} />
                </Field>
              </div>
              <div className="rounded-xl border border-leaf-600/15 bg-leaf-50/60 p-4">
                <p className="font-semibold text-leaf-900">{t('q.title')}</p>
                <p className="mb-3 text-sm text-leaf-900/70">{t('q.intro')}</p>
                <QuestionFields questions={QUESTIONS[role]} value={answers} onChange={setAnswers} />
              </div>
              <label className="flex items-start gap-3 text-sm text-leaf-900/85">
                <input type="checkbox" className="mt-1 h-4 w-4" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>{t('auth.consent')}</span>
              </label>
              {error && <Message kind="error">{error}</Message>}
              <button className={primary} disabled={busy}>{busy ? t('auth.working') : t('auth.signupBtn')}</button>
            </form>
          </Card>
        </div>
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
    [t('auth.role'), profile ? t(`auth.roles.${profile.role ?? profile.requested_role}`) : null],
    [t('auth.status'), t(`auth.statuses.${status}`)],
  ]

  return (
    <Section title={t('auth.accountTitle')}>
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <div className={`rounded-2xl border-2 p-6 ${status === 'approved' ? 'border-leaf-600 bg-leaf-50' : status === 'blocked' ? 'border-red-300 bg-red-50' : 'border-soil-600/40 bg-soil-50'}`}>
          <h2 className="text-xl font-bold text-leaf-900">{box.title}</h2>
          <p className="mt-2 text-leaf-900/85">{box.text}</p>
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
          <button onClick={signOut} className="mt-6 rounded-xl border-2 border-leaf-600 px-5 py-2 font-semibold text-leaf-700 hover:bg-leaf-50">
            {t('auth.signOut')}
          </button>
        </div>
      </div>
      {status !== 'blocked' && profile && <HelpUsCard profile={profile} />}
      {status === 'approved' && profile && (profile.role === 'processor' || profile.role === 'enterprise' || profile.role === 'farmer') && (
        <RoleDashboard profile={profile} />
      )}
    </Section>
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
