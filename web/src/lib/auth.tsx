import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

// Who is logged in, and their profile row (role + approval status).
// The profile row is created by the database when the account is made (migration 0002).

export type Role = 'farmer' | 'processor' | 'enterprise' | 'team' | 'admin'
export type Status = 'pending' | 'approved' | 'blocked'
export type Profile = {
  user_id: string
  requested_role: Role
  role: Role | null
  status: Status
  display_name: string
  org_name: string | null
  phone: string | null
  language: string
  district: string | null
  taluk: string | null
  /** migration 0009 */
  about?: string | null
  deals_in?: string[]
  lat?: number | null
  lng?: number | null
  verified?: boolean
}

type AuthState = {
  session: Session | null
  profile: Profile | null
  loading: boolean
  /** true after the person opened a "reset password" email link */
  recovering: boolean
  doneRecovering: () => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthState>({
  session: null, profile: null, loading: true, recovering: false,
  doneRecovering: () => {}, refresh: async () => {},
})

async function fetchProfile(session: Session | null): Promise<Profile | null> {
  if (!session) return null
  const { data } = await supabase.from('profiles').select('*').eq('user_id', session.user.id).maybeSingle()
  return (data as Profile | null) ?? null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [recovering, setRecovering] = useState(false)

  useEffect(() => {
    let alive = true
    supabase.auth.getSession().then(async ({ data }) => {
      const p = await fetchProfile(data.session)
      if (!alive) return
      setSession(data.session)
      setProfile(p)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
      setSession(s)
      // Supabase advises not to await other Supabase calls inside this callback.
      setTimeout(async () => {
        const p = await fetchProfile(s)
        if (alive) setProfile(p)
      }, 0)
    })
    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const refresh = useCallback(async () => setProfile(await fetchProfile(session)), [session])

  return (
    <AuthContext.Provider value={{ session, profile, loading, recovering, doneRecovering: () => setRecovering(false), refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

/** Turns a Supabase auth error into one of our message keys (auth.err.*). */
export function authErrorKey(err: { code?: string; message?: string } | null): string {
  const code = err?.code ?? ''
  const msg = (err?.message ?? '').toLowerCase()
  if (code === 'invalid_credentials' || msg.includes('invalid login')) return 'invalid'
  if (code === 'email_not_confirmed' || msg.includes('not confirmed')) return 'notConfirmed'
  if (code === 'signup_disabled' || msg.includes('signups not allowed')) return 'closed'
  if (code === 'user_already_exists' || msg.includes('already registered')) return 'exists'
  if (code === 'weak_password') return 'weak'
  if (code.includes('rate_limit') || msg.includes('rate limit')) return 'rate'
  if (code === 'email_address_invalid' || code === 'email_address_not_authorized' || msg.includes('is invalid')) return 'badEmail'
  return 'generic'
}
