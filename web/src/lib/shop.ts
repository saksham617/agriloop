import { supabase } from './supabase'
import type { Grade, Kind, Unit } from './market'

// The open marketplace (migration 0009): browsing, chat, deal offers, orders, test payments.
// Every call goes through database functions that hide phone numbers, emails, villages and notes.

export type Side = 'sell' | 'buy'

export type ListingCard = {
  side: Side
  id: number
  kind: Kind
  waste_code: string | null
  product: string | null
  item_name: string | null
  grade: Grade | null
  quantity: number
  unit: Unit
  frequency: string | null
  district: string
  taluk: string | null
  date: string | null
  price: number | null
  photo_path: string | null
  description: string | null
  distance_km: number | null
  seller_name: string
  seller_type: string
  verified: boolean
  created_at: string
  is_mine: boolean
}

export type ListingDetail = Omit<ListingCard, 'distance_km' | 'seller_name' | 'seller_type' | 'verified'> & {
  date_until: string | null
  status: string
  seller: {
    name: string
    verified: boolean
    type: string
    about: string | null
    deals_in: string[] | null
    member_since: string | null
    open_listings: number
  }
}

export type InboxRow = {
  id: number
  side: 'buyer' | 'seller'
  listing_side: Side
  listing_id: number
  kind: Kind
  waste_code: string | null
  product: string | null
  item_name: string | null
  district: string
  other_name: string
  last_body: string | null
  last_kind: string | null
  last_message_at: string
  unread: boolean
}

export type Message = {
  id: number
  conversation_id: number
  sender_side: 'buyer' | 'seller' | 'system'
  kind: 'text' | 'offer' | 'system'
  body: string | null
  price: number | null
  quantity: number | null
  unit: Unit | null
  status: 'pending' | 'accepted' | 'declined' | 'withdrawn' | null
  order_id: number | null
  created_at: string
}

export type OrderStatus = 'awaiting_payment' | 'paid' | 'dispatched' | 'delivered' | 'cancelled'
export type Order = {
  id: number
  side: 'buyer' | 'seller' | null
  conversation_id: number
  item: string
  kind: Kind
  quantity: number
  unit: Unit
  unit_price: number
  amount: number
  status: OrderStatus
  payment_mode: string | null
  payment_ref: string | null
  created_at: string
  paid_at: string | null
  dispatched_at: string | null
  delivered_at: string | null
  cancelled_at: string | null
  buyer_name: string
  seller_name: string
  district: string | null
}

type Err = { message: string } | null
async function list<T>(q: PromiseLike<{ data: unknown; error: Err }>): Promise<{ data: T[]; error: Err }> {
  const { data, error } = await q
  return { data: (data as T[] | null) ?? [], error }
}
async function one<T>(q: PromiseLike<{ data: unknown; error: Err }>): Promise<{ data: T | null; error: Err }> {
  const { data, error } = await q
  return { data: (data as T | null) ?? null, error }
}

export type BrowseFilters = {
  side?: Side | null
  kind?: Kind | null
  q?: string
  district?: string
  lat?: number | null
  lng?: number | null
  maxKm?: number | null
  sort?: 'newest' | 'nearest' | 'price_low' | 'price_high'
}

export const browse = (f: BrowseFilters) =>
  list<ListingCard>(supabase.rpc('browse_listings', {
    p_side: f.side ?? null,
    p_kind: f.kind ?? null,
    p_q: f.q?.trim() || null,
    p_district: f.district?.trim() || null,
    p_lat: f.lat ?? null,
    p_lng: f.lng ?? null,
    p_max_km: f.maxKm ?? null,
    p_sort: f.sort ?? 'newest',
    p_limit: 120,
  }))

export const getListing = (side: Side, id: number) =>
  one<ListingDetail>(supabase.rpc('get_listing', { p_side: side, p_id: id }))

export const startConversation = (side: Side, listingId: number, message: string) =>
  one<number>(supabase.rpc('start_conversation', { p_side: side, p_listing: listingId, p_message: message }))
export const inbox = () => list<InboxRow>(supabase.rpc('my_inbox'))
export const messagesOf = (conv: number) =>
  list<Message>(supabase.from('messages').select('*').eq('conversation_id', conv).order('id'))
export const sendMessage = (conv: number, body: string) => supabase.rpc('send_message', { p_conv: conv, p_body: body })
export const markRead = (conv: number) => supabase.rpc('mark_read', { p_conv: conv })
export const makeOffer = (conv: number, price: number, qty: number, note: string) =>
  supabase.rpc('make_offer', { p_conv: conv, p_price: price, p_qty: qty, p_note: note || null })
export const respondOffer = (messageId: number, accept: boolean) =>
  one<number>(supabase.rpc('respond_offer', { p_message: messageId, p_accept: accept }))

export const myOrders = () => list<Order>(supabase.rpc('my_orders'))
export const payDemo = (orderId: number, method: 'upi' | 'card' | 'netbanking') =>
  one<string>(supabase.rpc('pay_order_demo', { p_order: orderId, p_method: method }))
export const updateOrder = (orderId: number, action: 'dispatch' | 'deliver' | 'cancel') =>
  supabase.rpc('update_order', { p_order: orderId, p_action: action })

// ---------- photos ----------
const BUCKET = 'listing-photos'
export const photoUrl = (path: string | null) =>
  path ? supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : null

/** Uploads into the person's own folder (the database only allows that folder). */
export async function uploadPhoto(userId: string, file: File) {
  if (file.size > 3 * 1024 * 1024) return { path: null, error: 'Photo must be under 3 MB' }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return { path: null, error: 'Use a JPG, PNG or WebP photo' }
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${userId}/${Date.now()}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false })
  return { path: error ? null : path, error: error?.message ?? null }
}

// ---------- small display helpers ----------
const CROP_ICON: Record<string, string> = {
  ARECA: '🌴', BANANA: '🍌', COCONUT: '🥥', COTTON: '☁️', GROUNDNUT: '🥜', MAIZE: '🌽',
  MUSTARD: '🌼', PADDY: '🌾', SUGARCANE: '🎋', WHEAT: '🌾',
}
export function itemIcon(r: { kind: Kind; waste_code: string | null; item_name?: string | null; product?: string | null }) {
  if (r.waste_code) return CROP_ICON[r.waste_code.split('.')[0]] ?? '🌿'
  const text = `${r.item_name ?? ''} ${r.product ?? ''}`.toLowerCase()
  for (const [k, v] of Object.entries(CROP_ICON)) if (text.includes(k.toLowerCase())) return v
  if (text.includes('rice')) return '🌾'
  return r.kind === 'product' ? '📦' : '🌿'
}

export const rupees = (n: number) => `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
export const shortDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : ''
export const timeAgo = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  return `${Math.floor(s / 86400)} d ago`
}

export type ImpactStats = {
  delivered_orders: number
  delivered_tonnes: number
  delivered_other_units: number
  delivered_value: number | null
  in_progress_orders: number
  in_progress_tonnes: number
  listed_lots: number
  listed_tonnes: number
  listed_other_units: number
  listed_districts: number
  wanted_lots: number
  wanted_tonnes: number
  as_of: string
}

/** Public totals for the Impact page (migration 0013). */
export const impactStats = async (): Promise<{ data: ImpactStats | null; error: string | null }> => {
  const { data, error } = await supabase.rpc('impact_stats')
  return { data: (data as ImpactStats) ?? null, error: error?.message ?? null }
}
