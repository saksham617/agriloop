// Text for smart matching and the public market page (key: `match.*`).
// Kannada and Hindi cover the main buttons for now; anything missing falls back to English.
// A native speaker must check them before launch.

const en = {
  findBuyers: 'Find buyers',
  findSellers: 'Find sellers',
  hide: 'Hide matches',
  loading: 'Finding the best matches…',
  none: 'No open matches yet. We will keep looking as new listings come in.',
  error: 'Could not load matches. Please try again.',
  score: 'Match {{score}}/100',
  away: '{{km}} km away',
  awayUnknown: 'distance not known',
  ready: 'ready from {{date}}',
  needed: 'needed by {{date}}',
  interested: 'Interested',
  notRelevant: 'Not relevant',
  markedInterested: 'Our team will contact you about this match.',
  markedNo: 'Marked as not relevant.',
  markError: 'Could not save. Please try again.',
  privacy: 'Names, villages and exact prices stay private. Our team confirms every deal.',
  otherItem: 'Other crop or waste (type it)',
  otherItemLabel: 'Crop or waste name',
  otherItemHint: 'For example: coconut husk, maize cobs, banana stem',
  useLocation: 'Use my location',
  locationSet: 'Location set from your phone',
  locationError: 'Could not get your location. The district will be used instead.',
  locationHint: 'Optional. Gives more accurate distances. Only our team sees the exact point.',
  parts: { item: 'Item', distance: 'Distance', price: 'Price', quantity: 'Quantity', timing: 'Timing', grade: 'Grade' },
  market: {
    nav: 'Market',
    title: 'Market: who has what, who needs what',
    intro: 'Live supply and demand from listings on AgriLoop. Names and exact prices stay private; a typical price appears only when at least 3 listings share one.',
    item: 'Item',
    supply: 'For sale',
    demand: 'Wanted',
    listings: '{{count}} listings',
    typicalAsk: 'Typical asking price',
    typicalBudget: 'Typical budget',
    places: 'Places',
    empty: 'No open listings yet.',
    raw: 'Crop waste',
    product: 'Product',
    howTitle: 'How AgriLoop matches buyers and sellers',
    howIntro: 'For every request, the system ranks open offers with a score out of 100 and shows the reasons.',
    how: [
      ['Distance (30)', 'Nearer is better. Full marks within 25 km, nothing beyond 300 km, because transport decides the margin.'],
      ['Price (25)', "The seller's asking price compared with the buyer's budget, in the same unit."],
      ['Quantity (15)', 'How much of the order this seller can fill.'],
      ['Item (10)', 'Exact same item, same crop in another form, or a similar name for crops outside our list.'],
      ['Timing (10)', 'Ready before the date the buyer needs it.'],
      ['Grade (10)', 'The quality grade the buyer asked for.'],
    ],
    aiTitle: 'Where AI comes in',
    ai: [
      ['Today', 'Clear scoring rules that anyone can check, and every Interested / Not relevant click is recorded.'],
      ['Next', 'AI listing: a farmer types or speaks in Kannada or Hindi and the form fills itself.'],
      ['With data', 'Machine learning learns better ranking from accepted matches, suggests fair prices from past deals and forecasts seasonal demand.'],
    ],
    cta: 'Register to list or find matches',
  },
}

type Text = typeof en
type Partial2<T> = { [K in keyof T]?: T[K] extends object ? Partial<T[K]> : T[K] }

const kn: Partial2<Text> = {
  findBuyers: 'ಖರೀದಿದಾರರನ್ನು ಹುಡುಕಿ',
  findSellers: 'ಮಾರಾಟಗಾರರನ್ನು ಹುಡುಕಿ',
  hide: 'ಮುಚ್ಚಿ',
  interested: 'ಆಸಕ್ತಿ ಇದೆ',
  notRelevant: 'ಬೇಡ',
  useLocation: 'ನನ್ನ ಸ್ಥಳ ಬಳಸಿ',
  market: { nav: 'ಮಾರುಕಟ್ಟೆ' },
}

const hi: Partial2<Text> = {
  findBuyers: 'खरीदार खोजें',
  findSellers: 'विक्रेता खोजें',
  hide: 'छिपाएँ',
  interested: 'रुचि है',
  notRelevant: 'काम का नहीं',
  useLocation: 'मेरी लोकेशन लें',
  market: { nav: 'बाज़ार' },
}

export const MATCH_TEXT = { en, kn, hi }

// Menu labels for the marketplace (key: `shop.*`). Page text is English for now.
export const SHOP_TEXT = {
  en: { nav: { browse: 'Marketplace', prices: 'Prices & demand', messages: 'Messages', orders: 'Orders', post: 'Post listing' } },
  kn: { nav: { browse: 'ಮಾರುಕಟ್ಟೆ', prices: 'ಬೆಲೆ ಮತ್ತು ಬೇಡಿಕೆ', messages: 'ಸಂದೇಶಗಳು', orders: 'ಆರ್ಡರ್‌ಗಳು', post: 'ಜಾಹೀರಾತು ಹಾಕಿ' } },
  hi: { nav: { browse: 'मार्केटप्लेस', prices: 'भाव और माँग', messages: 'संदेश', orders: 'ऑर्डर', post: 'लिस्टिंग डालें' } },
}
