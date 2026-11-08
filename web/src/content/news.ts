import { SOURCES } from './sources'
import { supabase } from '../lib/supabase'

// Hand-picked background articles from research/SOURCES.md.
// Title, link and year come from SOURCES; "why" is our own one-line note.
const PICKS: { id: string; topic: string; why: string; title?: string; source?: string }[] = [
  { id: 'S63', title: 'FDA Import Alert 23-15: areca palm leaf dinnerware', source: 'US FDA', topic: 'Areca', why: 'The US now blocks areca leaf plates at the border. Plate makers must sell more in India and the EU, which changes the prices they can pay for sheaths.' },
  { id: 'S65', title: 'Areca plates market report (May 2026)', source: 'India Sea Trade News', topic: 'Areca', why: 'A snapshot of the areca plate industry in 2026: about 600 units in Tamil Nadu and south Karnataka, under pressure from export bans.' },
  { id: 'S86', topic: 'Fodder', why: 'Karnataka faced severe drought and fodder shortages in 2026 – the reason shredded sheath fodder could matter to dairy farmers.' },
  { id: 'S87', title: "Fodder scarcity looms over Chikkaballapur's dairy sector", source: 'Deccan Herald', topic: 'Fodder', why: 'Dairy farmers in Chikkaballapur, close to our pilot area, face fodder scarcity.' },
  { id: 'S88', title: 'Farmers struggle as drought worsens fodder scarcity in Karnataka', topic: 'Fodder', why: 'Officials bought paddy stubble for drought cattle camps – a reference price for dry fodder.' },
  { id: 'S14', title: 'From tree to table', topic: 'Areca', why: 'How areca sheaths go from palm to plate, and what plate units paid per sheath in 2023.' },
  { id: 'S11', title: 'Karnataka arecanut crisis: productivity falls 37% despite 32% growth in cultivation area', topic: 'Areca', why: 'Areca area keeps growing in Karnataka while yields fall – more palms means more fallen sheaths.' },
  { id: 'S102', title: 'Sugarcane crushing launched at MySugar factory for 2026-27', topic: 'Crop residue', why: 'Sugarcane crushing season timing in Mandya – when cane trash is available.' },
  { id: 'S80', title: 'Farm Watt raises ₹32.5 crore to build a biomass collection network for CBG', source: 'Inc42', topic: 'Bioenergy', why: 'A start-up raised funding to build a biomass collection network – proof that investors back farm-waste logistics.' },
  { id: 'S116', title: 'Thermal plants missed biomass targets in FY25 due to supply constraints', source: 'Energetica India', topic: 'Bioenergy', why: 'Power plants missed biomass targets because pellets failed moisture tests – quality control is the hard part.' },
  { id: 'S119', title: "Punjab's push for biogas from paddy straw faces resistance in villages", source: 'Bioenergy Times', topic: 'Bioenergy', why: 'Biogas plants in Punjab stalled after village opposition – a lesson about working with communities.' },
  { id: 'S10', title: 'Arecanut cultivation increases in Karnataka despite environmental concerns', topic: 'Areca', why: 'Areca is spreading into dry districts like Tumakuru and the Bengaluru outskirts.' },
]

export type Article = {
  title: string
  link: string
  source: string
  date: string | null
  year?: string
  topics: string[]
  local?: boolean
  why?: string
}

const publisher = (title: string) => title.split(' – ')[0].split(' / ')[0]
const headline = (title: string) => (title.includes(' – ') ? title.split(' – ').slice(1).join(' – ') : title).replace(/^"|"$/g, '')

export const BACKGROUND: Article[] = PICKS.filter((p) => SOURCES[p.id]).map((p) => {
  const s = SOURCES[p.id]
  return {
    title: p.title ?? headline(s.title),
    link: s.url,
    source: p.source ?? publisher(s.title),
    date: null,
    year: s.year.replace(/\(.*?\)/g, '').replace(/\s*\/\s*undated|~/g, '').trim(),
    topics: [p.topic],
    why: p.why,
  }
})

export type NewsFile = { updatedAt: string; articles: Article[] }

// Automatic feed (public/news.json, refreshed every morning) + news the team added on the admin page.
// Team-picked items come first; if the database is unreachable the automatic feed still shows.
export async function loadNews(): Promise<NewsFile> {
  const [feed, picked] = await Promise.all([loadFeed(), loadPicked()])
  const seen = new Set(picked.map((a) => a.link))
  return { updatedAt: feed.updatedAt, articles: [...picked, ...feed.articles.filter((a) => !seen.has(a.link))] }
}

async function loadFeed(): Promise<NewsFile> {
  try {
    const res = await fetch('/news.json', { cache: 'no-cache' })
    if (!res.ok) throw new Error()
    return await res.json()
  } catch {
    return { updatedAt: '', articles: [] }
  }
}

async function loadPicked(): Promise<Article[]> {
  const { data, error } = await supabase
    .from('news_items')
    .select('title, link, source, published_on, topics, why, local')
    .eq('visible', true)
    .order('published_on', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .limit(20)
  if (error || !data) return []
  return data.map((n) => ({
    title: n.title, link: n.link, source: n.source, date: n.published_on,
    topics: n.topics ?? [], why: n.why ?? undefined, local: n.local,
  }))
}
