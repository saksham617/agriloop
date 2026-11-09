// Farmers log in with phone number + 6-digit PIN (migration 0006).
// The phone number is turned into an internal login address that can never receive mail.
// This must match farmer_login_email() in the database.
const DOMAIN = '@farmer.agriloop.invalid'

export function farmerLoginEmail(phone: string): string | null {
  let d = phone.replace(/[^0-9]/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return /^[6-9][0-9]{9}$/.test(d) ? `p91${d}${DOMAIN}` : null
}

export const isFarmerLogin = (email: string | null | undefined) => !!email && email.endsWith(DOMAIN)
