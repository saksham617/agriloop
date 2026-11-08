import { supabase } from './supabase'

// Offers, requests and matches (database: migration 0005).
// The database decides who may see or change each row; these helpers only shape the data.

export type Kind = 'raw' | 'product'
export type Grade = 'A' | 'B' | 'C' | 'mixed'
export type Unit = 'kg' | 'tonnes' | 'quintals' | 'pieces' | 'bundles_50' | 'bales'
export type ListingStatus = 'open' | 'matched' | 'closed' | 'withdrawn'
export type MatchStatus = 'proposed' | 'agreed' | 'picked_up' | 'delivered' | 'paid' | 'cancelled'

export const UNITS: Unit[] = ['kg', 'tonnes', 'quintals', 'pieces', 'bundles_50', 'bales']
export const GRADES: Grade[] = ['A', 'B', 'C', 'mixed']
export const MATCH_STEPS: MatchStatus[] = ['proposed', 'agreed', 'picked_up', 'delivered', 'paid']

export type Offer = {
  id: number
  owner_id: string | null
  farmer_id: string | null
  org_id: string | null
  kind: Kind
  waste_code: string | null
  product: string | null
  grade: Grade | null
  quantity: number
  unit: Unit
  ready_from: string | null
  ready_until: string | null
  district: string
  taluk: string | null
  village: string | null
  price_hint: number | null
  status: ListingStatus
  notes: string | null
  created_at: string
  updated_at: string
}

export type BuyRequest = {
  id: number
  owner_id: string | null
  org_id: string | null
  kind: Kind
  waste_code: string | null
  product: string | null
  grade: Grade | null
  quantity: number
  unit: Unit
  frequency: 'once' | 'weekly' | 'monthly'
  needed_by: string | null
  district: string
  taluk: string | null
  price_max: number | null
  status: ListingStatus
  notes: string | null
  created_at: string
  updated_at: string
}

/** One person's own view of a match (from my_matches()): never shows the other side's identity. */
export type MyMatch = {
  match_id: number
  my_side: 'seller' | 'buyer'
  kind: Kind
  waste_code: string | null
  product: string | null
  grade: Grade | null
  quantity: number
  unit: Unit
  my_price: number | null
  status: MatchStatus
  pickup_date: string | null
  delivery_date: string | null
  from_district: string
  from_taluk: string | null
  my_offer_id: number | null
  my_request_id: number | null
  created_at: string
}

export type NewOffer = Pick<Offer, 'kind' | 'quantity' | 'unit' | 'district'> &
  Partial<Pick<Offer, 'waste_code' | 'product' | 'grade' | 'ready_from' | 'ready_until' | 'taluk' | 'village' | 'price_hint' | 'notes'>>
export type NewRequest = Pick<BuyRequest, 'kind' | 'quantity' | 'unit' | 'district'> &
  Partial<Pick<BuyRequest, 'waste_code' | 'product' | 'grade' | 'frequency' | 'needed_by' | 'taluk' | 'price_max' | 'notes'>>

export const myOffers = () =>
  supabase.from('offers').select('*').order('created_at', { ascending: false }).returns<Offer[]>()
export const myRequests = () =>
  supabase.from('requests').select('*').order('created_at', { ascending: false }).returns<BuyRequest[]>()
export const myMatches = () => supabase.rpc('my_matches').returns<MyMatch[]>()

export const addOffer = (o: NewOffer) => supabase.from('offers').insert(o).select().single<Offer>()
export const addRequest = (r: NewRequest) => supabase.from('requests').insert(r).select().single<BuyRequest>()
export const withdrawOffer = (id: number) => supabase.from('offers').update({ status: 'withdrawn' }).eq('id', id)
export const withdrawRequest = (id: number) => supabase.from('requests').update({ status: 'withdrawn' }).eq('id', id)

/** Waste codes (e.g. ARECA.SHEATH.LOOSE.DRY) for the dropdowns; anyone can read them. */
export const wasteCodes = () =>
  supabase.from('waste_codes').select('code, crop, waste, form, condition').order('code')
    .returns<{ code: string; crop: string; waste: string; form: string; condition: string }[]>()
