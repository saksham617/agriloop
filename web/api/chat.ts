// AgriLoop Assistant – server side.
// Runs as a Vercel Function at /api/chat, and inside the Vite dev server locally (see vite.config.ts).
// Needs ANTHROPIC_API_KEY set on the server. Without it, this returns 503 and the
// website falls back to its built-in offline assistant (src/lib/assistant.ts).
import Anthropic from '@anthropic-ai/sdk'
import { WASTES } from '../src/content/wastes'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://eaujbbitcavdnstrqegc.supabase.co'
// Publishable key: public by design, only sees what the database's security rules allow.
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_5lrREwyfEOzgHgQFn2FI-w_k_7E-vHy'

const MAX_TURNS = 12
const MAX_CHARS = 1200

type Turn = { role: 'user' | 'assistant'; content: string }

type Listing = {
  side: 'sell' | 'buy'
  id: number
  product: string | null
  item_name: string | null
  waste_code: string | null
  quantity: number
  unit: string
  district: string
  price: number | null
  seller_type: string
  verified: boolean
}

function cleanTurns(raw: unknown): Turn[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null
  const turns: Turn[] = []
  for (const t of raw.slice(-MAX_TURNS)) {
    if (!t || typeof t !== 'object') return null
    const { role, content } = t as Record<string, unknown>
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string' || !content.trim()) return null
    turns.push({ role, content: content.slice(0, MAX_CHARS) })
  }
  // The conversation must start with the user and end with the user.
  while (turns.length && turns[0].role !== 'user') turns.shift()
  if (!turns.length || turns[turns.length - 1].role !== 'user') return null
  return turns
}

async function liveListings(): Promise<Listing[]> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/browse_listings`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_side: null, p_kind: null, p_q: null, p_district: null, p_lat: null, p_lng: null, p_max_km: null, p_sort: 'newest', p_limit: 80 }),
    })
    if (!res.ok) return []
    return (await res.json()) as Listing[]
  } catch {
    return []
  }
}

function systemPrompt(listings: Listing[]): string {
  const lines = listings.map((l) => {
    const what = l.product || l.item_name || (l.waste_code ? l.waste_code.split('.').slice(0, 3).join(' ').toLowerCase() : 'item')
    const price = l.price != null ? `₹${l.price} per ${l.unit}` : 'price on request'
    return `- ${l.side === 'sell' ? 'FOR SALE' : 'WANTED'}: ${what}, ${l.quantity} ${l.unit}, ${l.district}, ${price}, by ${l.seller_type}${l.verified ? ' (verified)' : ''} → /listing/${l.side}/${l.id}`
  })
  const crops = WASTES.map((w) => `- ${w.crop} – ${w.waste}: districts ${w.districts}; used for ${w.currentUse}; value ${w.value}`)
  return `You are the AgriLoop Assistant on the AgriLoop website, a student startup from RVCE Bengaluru that runs a marketplace for crop waste (farm residue) and the products made from it. Current pilot: areca (supari) leaf sheaths in Gubbi taluk, Tumakuru. Next region: paddy straw around Panipat, Haryana.

How the website works:
- Register free at /signup as a farmer, a factory/processor, or a company/bulk buyer. New accounts may need approval from the AgriLoop team before they can trade. Log in at /login. Farmers can log in with phone and PIN.
- Browse and search all open listings on the Marketplace at /browse (filter by sell/buy, raw waste or product, district, distance). Prices and demand by crop are at /market.
- Approved users post what they have or need from their account page (/account#post), with photos and a public description.
- Each listing page has a contact box. Buyers and sellers chat inside AgriLoop at /messages; phone numbers and emails stay private.
- In a chat either side can send a price offer; the other side accepts, declines or counters. An accepted offer becomes an order at /orders.
- Payment: the buyer pays on /orders by UPI, card or net banking. Right now payments are in TEST MODE only (no real money moves) until AgriLoop completes business registration and payment-gateway KYC. Then the seller marks it dispatched and the buyer confirms delivery; a receipt can be printed.
- A "Verified" badge means the AgriLoop team checked that business. Listings marked "Listed by AgriLoop" are handled by the AgriLoop team itself.

Crop waste guide (from AgriLoop's research; tags like ESTIMATE or HYPOTHESIS mean the number is not confirmed):
${crops.join('\n')}

Open listings on the marketplace right now (live data):
${lines.length ? lines.join('\n') : '(could not load listings right now – suggest the user opens /browse)'}

Rules:
- Answer in the language the user writes in (English, Kannada or Hindi). Keep answers short: 2–6 sentences or a short list.
- When you mention a listing or a page, give its path as a markdown link, for example [Coconut husk in Tumkur](/listing/sell/11) or [Register](/signup).
- Only mention listings, prices and numbers that appear above. Never invent listings, buyers, prices or contact details. If nothing matches, say so and suggest posting a request at /account#post.
- Never ask for or repeat passwords, bank details, OTPs or ID numbers.
- You cannot take actions (post, message, pay) yourself – tell the user where to click.
- If asked something unrelated to farming, crop waste or AgriLoop, answer briefly and steer back.`
}

export async function POST(req: Request): Promise<Response> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: 'no_key' }, { status: 503 })
  }
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'bad_request' }, { status: 400 })
  }
  const turns = cleanTurns((body as { messages?: unknown })?.messages)
  if (!turns) return Response.json({ error: 'bad_request' }, { status: 400 })

  const client = new Anthropic()
  try {
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system: systemPrompt(await liveListings()),
      messages: turns,
    })
    if (response.stop_reason === 'refusal') {
      return Response.json({ reply: "Sorry, I can't help with that. Ask me about crop waste, listings, prices or how AgriLoop works." })
    }
    const reply = response.content
      .flatMap((b) => (b.type === 'text' ? [b.text] : []))
      .join('')
      .trim()
    return Response.json({ reply: reply || 'Sorry, I could not answer that. Please try again.' })
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return Response.json({ error: 'busy' }, { status: 429 })
    if (err instanceof Anthropic.AuthenticationError) return Response.json({ error: 'no_key' }, { status: 503 })
    if (err instanceof Anthropic.APIError) return Response.json({ error: 'upstream' }, { status: 502 })
    return Response.json({ error: 'upstream' }, { status: 502 })
  }
}
