// AgriLoop Assistant – client side.
// Asks /api/chat (Claude, with live listings). If the server has no AI key or is unreachable,
// answers from a built-in offline guide plus a live marketplace search, so the chat always works.
import { browse, type ListingCard } from './shop'
import i18n from 'i18next'
import { WASTES } from '../content/wastes'

export type ChatTurn = { role: 'user' | 'assistant'; content: string }
export type Reply = { text: string; mode: 'ai' | 'offline' }

export async function ask(history: ChatTurn[]): Promise<Reply> {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history }),
    })
    if (res.ok) {
      const data = (await res.json()) as { reply?: string }
      if (data.reply) return { text: data.reply, mode: 'ai' }
    }
  } catch {
    // fall through to offline mode
  }
  const last = history[history.length - 1]?.content ?? ''
  return { text: await offline(last), mode: 'offline' }
}

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w))

const STOP = new Set(['i', 'want', 'to', 'buy', 'sell', 'need', 'find', 'me', 'a', 'an', 'the', 'of', 'for', 'in', 'near', 'is', 'there', 'any', 'show', 'where', 'can', 'get', 'have', 'do', 'you', 'some', 'tonnes', 'kg', 'what', 'listings', 'listing', 'buyers', 'buyer', 'sellers', 'seller', 'price', 'prices', 'please', 'looking', 'who'])

function itemName(l: ListingCard) {
  if (l.kind === 'product') return l.product || l.item_name || 'Product'
  if (!l.waste_code) return l.item_name || 'Listing'
  const [crop, waste, form] = l.waste_code.split('.')
  const w = (group: string, key: string | undefined) =>
    key ? i18n.t(`market.${group}.${key}`, { defaultValue: key.toLowerCase() }) : ''
  const name = `${w('crops', crop)} ${w('wastes', waste)}`.trim()
  return form ? `${name} (${w('forms', form)})` : name
}

function linkFor(l: ListingCard) {
  const what = itemName(l)
  const price = l.price != null ? ` · ₹${Number(l.price).toLocaleString('en-IN')}/${l.unit}` : ''
  return `- [${what}, ${l.quantity} ${l.unit}, ${l.district}${price}](/listing/${l.side}/${l.id})`
}

async function searchListings(q: string, side: 'sell' | 'buy' | null): Promise<string | null> {
  const words = q.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w))
  if (!words.length) return null
  // Try all words first, then each word on its own.
  const tries = [words.join(' '), ...words]
  for (const term of tries) {
    const { data } = await browse({ q: term, side })
    if (data && data.length) {
      const top = data.slice(0, 4).map(linkFor).join('\n')
      const label = side === 'sell' ? 'for sale' : side === 'buy' ? 'wanted by buyers' : 'on the marketplace'
      return `I found ${data.length} listing${data.length > 1 ? 's' : ''} ${label} for “${term}”:\n${top}\n\n[See all results](/browse?q=${encodeURIComponent(term)})`
    }
  }
  return null
}

async function offline(input: string): Promise<string> {
  const q = input.toLowerCase().trim()

  if (!q || has(q, 'hello', 'hi ', 'hey', 'namaste', 'namaskara') || q === 'hi') {
    return 'Namaste! I am the AgriLoop Assistant. Ask me to find crop waste or buyers (for example “paddy straw in Panipat”), or ask how registering, chat, offers or payments work.'
  }
  if (has(q, 'register', 'sign up', 'signup', 'create account', 'join', 'account')) {
    return 'Registering is free and takes about two minutes: [Create an account](/signup). Pick farmer, factory/processor or company, add your district and the crops you deal in, then confirm your email. The AgriLoop team may approve new accounts before they can trade. Farmers can also log in with phone and PIN at [Log in](/login).'
  }
  if (has(q, 'pay', 'upi', 'card', 'payment', 'money', 'refund')) {
    return 'When a seller accepts your offer, an order appears on [Orders](/orders). Pay there by UPI, card or net banking. Right now payments are in **test mode**: no real money moves until AgriLoop finishes business registration and payment-gateway KYC. After payment the seller marks it dispatched and you confirm delivery, then you can print a receipt.'
  }
  if (has(q, 'offer', 'negotiat', 'counter', 'deal', 'bargain')) {
    return 'Open any listing and send a message. Inside the chat on [Messages](/messages) either side can send a price offer; the other side can accept, decline or counter. An accepted offer becomes an order on [Orders](/orders).'
  }
  if (has(q, 'chat', 'message', 'contact', 'phone', 'call', 'talk')) {
    return 'Use the message box on any listing page to talk to the seller or buyer. All chats are on [Messages](/messages). Phone numbers and emails stay private, so no one can spam you.'
  }
  if (has(q, 'post', 'list my', 'add listing', 'upload', 'photo')) {
    return 'After your account is approved, go to [Post a listing](/account#post). Add the item, quantity, district, price (you can hide it), a public description and a photo. Your listing then shows on the [Marketplace](/browse) and AgriLoop suggests the nearest matches.'
  }
  if (has(q, 'verified', 'badge', 'trust', 'safe', 'fraud', 'scam')) {
    return 'A ✓ Verified badge means the AgriLoop team checked that business. Listings marked “Listed by AgriLoop” are handled by our team. Never share passwords, OTPs or bank details in chat.'
  }
  if (has(q, 'what is agriloop', 'about', 'who are you', 'startup', 'team')) {
    return 'AgriLoop is a student startup from RVCE Bengaluru that turns crop waste into income. We collect waste like areca leaf sheaths, grade it and deliver it to factories, and this marketplace lets farmers, factories and buyers find each other directly. [About us](/about)'
  }

  // "who buys X" / "buyer for X" → buyer requests; "buy X" / "need X" → lots for sale.
  const side: 'sell' | 'buy' | null =
    has(q, 'who buys', 'buyer', 'sell my', 'i sell', 'i want to sell', 'demand') ? 'buy'
      : has(q, 'buy', 'need', 'want', 'purchase', 'looking for', 'for sale') ? 'sell'
        : null
  const found = await searchListings(q, side)
  const crop = WASTES.find((w) => q.split(/\s+/).some((word) => word.length > 3 && (w.crop.toLowerCase().includes(word) || w.waste.toLowerCase().includes(word))))
  const cropNote = crop ? `\n\n**${crop.crop} – ${crop.waste}:** found in ${crop.districts}. Today it is mostly ${crop.currentUse.toLowerCase()}. Value: ${crop.value}. [Farm waste guide](/guide)` : ''

  if (found) return found + cropNote
  if (crop) return `I couldn't find an open listing for that right now.${cropNote}\n\nYou can [post a request](/account#post) and AgriLoop will match you with the nearest sellers.`
  if (has(q, 'price', 'rate', 'cost', 'demand')) {
    return 'See current prices and what buyers are asking for on [Prices & demand](/market).'
  }
  return 'I can help with finding crop waste or buyers, prices, registering, chat and offers, and payments. Try “areca sheath for sale”, “who buys paddy straw” or “how do payments work?”. You can also browse everything on the [Marketplace](/browse).'
}
