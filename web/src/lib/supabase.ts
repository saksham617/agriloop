import { createClient } from '@supabase/supabase-js'

// One shared database connection for the whole website.
// The publishable key is meant to be public (it only works within the database's security rules).
// web/.env can override these; NEVER put the service_role key or database password in the website.
const url = (import.meta.env.VITE_SUPABASE_URL as string) || 'https://eaujbbitcavdnstrqegc.supabase.co'
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string) || 'sb_publishable_5lrREwyfEOzgHgQFn2FI-w_k_7E-vHy'

export const supabase = createClient(url, key)

// Quick health check: true if the database answers.
// Tables are locked to signed-in team members, so a visitor gets an empty list – that still counts as "up".
export async function databaseIsUp(): Promise<boolean> {
  const { error } = await supabase.from('waste_codes').select('code', { head: true, count: 'exact' })
  return !error
}
