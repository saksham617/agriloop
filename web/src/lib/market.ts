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
  item_name: string | null
  lat: number | null
  lng: number | null
  description?: string | null
  photo_path?: string | null
  price_public?: boolean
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
  item_name: string | null
  lat: number | null
  lng: number | null
  description?: string | null
  photo_path?: string | null
  price_public?: boolean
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
  Partial<Pick<Offer, 'waste_code' | 'product' | 'grade' | 'ready_from' | 'ready_until' | 'taluk' | 'village' | 'price_hint' | 'notes' | 'item_name' | 'lat' | 'lng' | 'description' | 'photo_path' | 'price_public'>>
export type NewRequest = Pick<BuyRequest, 'kind' | 'quantity' | 'unit' | 'district'> &
  Partial<Pick<BuyRequest, 'waste_code' | 'product' | 'grade' | 'frequency' | 'needed_by' | 'taluk' | 'price_max' | 'notes' | 'item_name' | 'lat' | 'lng' | 'description' | 'photo_path' | 'price_public'>>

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

// ---------- smart matching (migration 0008) ----------

/** One ranked partner for a listing. The other side's name, village and exact price are never sent. */
export type Suggestion = {
  listing_id: number
  kind: Kind
  waste_code: string | null
  product: string | null
  item_name: string | null
  grade: Grade | null
  quantity: number
  unit: Unit
  district: string
  taluk: string | null
  ready_date: string | null
  distance_km: number | null
  score: number
  parts: { item: number; distance: number; price: number; quantity: number; timing: number; grade: number }
  reasons: string[]
  /** Only filled for the AgriLoop team */
  price: number | null
}

export type DemandRow = {
  kind: Kind
  item: string
  unit: Unit
  supply_listings: number
  supply_qty: number
  demand_listings: number
  demand_qty: number
  median_ask: number | null
  median_budget: number | null
  supply_places: string[]
  demand_places: string[]
}

type Rows<T> = { data: T[] | null; error: { message: string } | null }
async function rows<T>(q: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<Rows<T>> {
  const { data, error } = await q
  return { data: (data as T[] | null) ?? null, error }
}
export const suggestSellers = (requestId: number, limit = 10) =>
  rows<Suggestion>(supabase.rpc('suggest_sellers', { p_request: requestId, p_limit: limit }))
export const suggestBuyers = (offerId: number, limit = 10) =>
  rows<Suggestion>(supabase.rpc('suggest_buyers', { p_offer: offerId, p_limit: limit }))
export const markInterest = (offerId: number, requestId: number, action: 'interested' | 'not_relevant') =>
  supabase.rpc('mark_interest', { p_offer: offerId, p_request: requestId, p_action: action })
export const myInterest = () =>
  supabase.from('match_interest').select('offer_id, request_id, action').returns<{ offer_id: number; request_id: number; action: string }[]>()
export const marketDemand = () => rows<DemandRow>(supabase.rpc('market_demand'))
export const places = () =>
  supabase.from('places').select('name, state, lat, lng').order('name').returns<{ name: string; state: string; lat: number; lng: number }[]>()
