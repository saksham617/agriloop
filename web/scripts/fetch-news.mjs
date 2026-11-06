// Fetches real news from publishers' own RSS feeds, keeps only articles about
// farm waste and related topics, and writes public/news.json for the website.
// We store only the headline, publisher, date and link (never article text),
// and every card links to the original article.
//
// Run: node scripts/fetch-news.mjs   (runs daily via .github/workflows/news.yml)

import { readFile, writeFile } from 'node:fs/promises'

const OUT = new URL('../public/news.json', import.meta.url)
const KEEP_DAYS = 45
const MAX_ITEMS = 60

const FEEDS = [
  { source: 'The Hindu – Agriculture', url: 'https://www.thehindu.com/sci-tech/agriculture/feeder/default.rss' },
  { source: 'The Hindu – Karnataka', url: 'https://www.thehindu.com/news/national/karnataka/feeder/default.rss' },
  { source: 'BusinessLine – Agri-business', url: 'https://www.thehindubusinessline.com/economy/agri-business/feeder/default.rss' },
  { source: 'Economic Times – Agriculture', url: 'https://economictimes.indiatimes.com/news/economy/agriculture/rssfeeds/1202099874.cms' },
  { source: 'Krishi Jagran', url: 'https://krishijagran.com/feeds/rss/' },
  { source: 'Mongabay India', url: 'https://india.mongabay.com/feed/' },
  { source: 'The Hindu – Energy & Environment', url: 'https://www.thehindu.com/sci-tech/energy-and-environment/feeder/default.rss' },
  { source: 'BusinessLine – Commodities', url: 'https://www.thehindubusinessline.com/markets/commodities/feeder/default.rss' },
  { source: 'Economic Times – Renewables', url: 'https://economictimes.indiatimes.com/industry/renewables/rssfeeds/81585238.cms' },
  { source: 'Times of India – Bengaluru', url: 'https://timesofindia.indiatimes.com/rssfeeds/7098551.cms' },
]

// Topic → keywords (lower case). An article must match at least one.
const TOPICS = {
  'Areca': ['areca', 'arecanut', 'supari', 'leaf plate', 'leaf sheath'],
  'Coconut': ['coconut husk', 'coir', 'cocopeat', 'coco peat', 'coconut'],
  'Crop residue': ['crop residue', 'stubble', 'parali', 'straw', 'residue burning', 'farm fire', 'crop waste', 'agri waste', 'agricultural waste', 'farm waste', 'husk', 'bagasse'],
  'Bioenergy': ['biomass', 'briquette', 'biomass pellet', 'agro pellet', 'torrefied', 'bio-cng', 'biocng', 'compressed biogas', 'biogas', 'biochar', 'ethanol from'],
  'Fodder': ['fodder', 'cattle feed', 'silage'],
  'Compost & soil': ['compost', 'vermicompost', 'organic manure', 'mulch'],
  'Circular economy': ['circular economy', 'upcycl', 'waste to wealth', 'waste-to-wealth', 'plastic-free', 'single-use plastic', 'biodegradable'],
}
// Headlines containing these are dropped even if a keyword matched.
const EXCLUDE = ['human compost', 'cheetah', 'tiger', 'leopard', 'cricket', 'film', 'movie']
const LOCAL = ['karnataka', 'tumakuru', 'tumkur', 'bengaluru', 'bangalore', 'gubbi', 'tiptur', 'mandya', 'hassan', 'chikkaballapur', 'mysuru', 'shivamogga']

const decode = (s) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;|&#8217;/g, "'").replace(/&#8216;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"').replace(/&#8211;|&#8212;/g, '–').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim()

const field = (xml, tag) => {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))
  return m ? decode(m[1]) : ''
}

async function fetchFeed({ source, url }) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'AgriLoopNewsBot/1.0 (headline links only)' }, signal: AbortSignal.timeout(20000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const xml = await res.text()
    const items = xml.split(/<item[\s>]/).slice(1)
    return items.map((it) => {
      const title = field(it, 'title')
      const link = field(it, 'link') || (it.match(/<guid[^>]*>([^<]+)</) || [])[1] || ''
      const date = new Date(field(it, 'pubDate') || field(it, 'dc:date'))
      const text = (title + ' ' + field(it, 'description') + ' ' + field(it, 'category')).toLowerCase()
      const topics = Object.entries(TOPICS).filter(([, kws]) => kws.some((k) => text.includes(k))).map(([t]) => t)
      if (EXCLUDE.some((k) => title.toLowerCase().includes(k))) return null
      const local = LOCAL.some((k) => text.includes(k))
      return { title, link: link.trim(), source, date: isNaN(date) ? null : date.toISOString(), topics, local }
    }).filter((a) => a && a.title && a.link.startsWith('http') && a.date && a.topics.length)
  } catch (e) {
    console.warn(`! ${source}: ${e.message}`)
    return []
  }
}

const old = await readFile(OUT, 'utf8').then(JSON.parse).catch(() => ({ articles: [] }))
const fresh = (await Promise.all(FEEDS.map(fetchFeed))).flat()

const cutoff = Date.now() - KEEP_DAYS * 864e5
const byLink = new Map()
for (const a of [...old.articles, ...fresh]) byLink.set(a.link, a) // newer copy wins
const articles = [...byLink.values()]
  .filter((a) => new Date(a.date).getTime() >= cutoff)
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, MAX_ITEMS)

await writeFile(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), articles }, null, 1) + '\n')
console.log(`news.json: ${articles.length} articles (${fresh.length} matched today)`)
