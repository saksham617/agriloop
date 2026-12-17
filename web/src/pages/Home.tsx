import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { browse } from '../lib/shop'
import { useTranslation } from 'react-i18next'
import { PRODUCTS, WASTES } from '../content/wastes'
import { WasteCard, ProductCard, SeasonStrip } from '../components/Cards'
import { Section, TagLegend } from '../components/Bits'
import { NewsCard, useNews } from '../components/News'
import { BACKGROUND } from '../content/news'

const steps = ['farmer', 'collect', 'transport', 'processor', 'buyer'] as const
const icons = { farmer: '👩‍🌾', collect: '📦', transport: '🚚', processor: '🏭', buyer: '🏢' }

export default function Home() {
  const { t } = useTranslation()
  const news = useNews()
  // Fresh news first, topped up with background articles so the section is never empty.
  const front = [...(news?.articles ?? []), ...BACKGROUND].slice(0, 7)
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [stats, setStats] = useState<{ sell: number; buy: number; districts: number } | null>(null)
  useEffect(() => {
    browse({}).then(({ data }) => {
      if (!data) return
      setStats({
        sell: data.filter((l) => l.side === 'sell').length,
        buy: data.filter((l) => l.side === 'buy').length,
        districts: new Set(data.map((l) => l.district)).size,
      })
    })
  }, [])
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-leaf-900 via-leaf-800 to-leaf-700 text-white">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-leaf-600/40 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[1.3fr_1fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-200 ring-1 ring-white/15">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" /> Crop-waste marketplace
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">{t('hero.title')}</h1>
            <p className="mt-4 max-w-2xl text-lg text-white/80">{t('hero.subtitle')}</p>
            <form
              onSubmit={(e) => { e.preventDefault(); navigate(`/browse${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`) }}
              className="mt-7 flex max-w-xl gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-black/20"
            >
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search: areca sheath, paddy straw, coconut husk…"
                aria-label="Search the marketplace"
                className="min-w-0 flex-1 rounded-xl bg-white px-3 py-2.5 text-leaf-900 outline-none placeholder:text-leaf-900/40"
              />
              <button className="rounded-xl bg-amber-400 px-5 py-2.5 font-bold text-amber-950 hover:bg-amber-300">Search</button>
            </form>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/signup?role=farmer" className="rounded-xl bg-white px-5 py-2.5 font-semibold text-leaf-800 hover:bg-leaf-50">
                {t('hero.ctaFarmer')}
              </Link>
              <Link to="/signup" className="rounded-xl border border-white/40 px-5 py-2.5 font-semibold text-white hover:bg-white/10">
                {t('hero.ctaBuyer')}
              </Link>
            </div>
          </div>
          <div className="grid content-center gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Stat value={stats ? String(stats.sell) : '…'} label="Lots for sale" />
              <Stat value={stats ? String(stats.buy) : '…'} label="Buyer requests" />
              <Stat value={stats ? String(stats.districts) : '…'} label="Districts" />
              <Link to="/impact" className="block transition hover:-translate-y-0.5"><Stat value="🌱" label="See burning avoided →" /></Link>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 text-sm ring-1 ring-white/15 backdrop-blur">
              <p className="font-semibold">✨ Ask AgriLoop AI</p>
              <p className="mt-1 text-white/75">Type “who buys paddy straw near Panipat?” in the assistant at the bottom-right and get matching listings instantly.</p>
            </div>
            <p className="rounded-xl bg-white/5 px-3 py-2 text-sm text-white/80">🌱 {t('hero.pilot')}</p>
            <p className="rounded-xl bg-white/5 px-3 py-2 text-sm text-white/70">🌾 {t('hero.next')}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-bold text-leaf-900">How the marketplace works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['📝', 'Register free', 'Farmer, factory or bulk buyer. Takes two minutes.'],
            ['🔎', 'List or search', 'Post what you have or need. Nearest matches are ranked for you.'],
            ['💬', 'Chat and agree', 'Talk inside AgriLoop, send offers and counter-offers. Phone numbers stay private.'],
            ['✅', 'Pay and deliver', 'Pay through AgriLoop, track dispatch and confirm delivery.'],
          ].map(([icon, title, text], i) => (
            <li key={title} className="rounded-2xl border border-leaf-600/15 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-3xl" aria-hidden>{icon}</p>
              <p className="mt-2 font-bold text-leaf-900">{i + 1}. {title}</p>
              <p className="mt-1 text-sm text-leaf-900/75">{text}</p>
            </li>
          ))}
        </ol>
        <Link to="/browse" className="mt-6 inline-block rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white hover:bg-leaf-700">Open the marketplace →</Link>
      </section>

      <Section title={t('news.latest')} intro={t('news.autoNote')}>
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
          {front.map((a, i) => <NewsCard key={a.link} a={a} featured={i === 0} />)}
        </div>
        <Link to="/news" className="mt-6 inline-block rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white hover:bg-leaf-700">{t('news.all')} →</Link>
      </Section>

      <Section title={t('chain.title')}>
        <ol className="grid gap-3 sm:grid-cols-5">
          {steps.map((s, i) => (
            <li key={s} className="relative rounded-2xl border border-leaf-600/15 bg-white p-4 text-center">
              <div className="text-4xl" aria-hidden>{icons[s]}</div>
              <p className="mt-2 font-bold text-leaf-900">{i + 1}. {t(`chain.${s}`)}</p>
              <p className="mt-1 text-sm text-leaf-900/70">{t(`chain.${s}Text`)}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {(['p1', 'p2', 'p3'] as const).map((p) => (
            <div key={p} className="rounded-xl bg-leaf-700 p-4 text-white">✓ {t(`promise.${p}`)}</div>
          ))}
        </div>
      </Section>

      <Section title={t('home.wasteTitle')} intro={t('home.wasteIntro')}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {WASTES.slice(0, 6).map((w) => <WasteCard key={w.id} w={w} compact />)}
        </div>
        <div className="mt-6 flex flex-wrap items-start gap-4">
          <Link to="/guide" className="rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white hover:bg-leaf-700">{t('home.seeAll')} →</Link>
          <div className="flex-1 min-w-64"><TagLegend /></div>
        </div>
      </Section>

      <Section title={t('home.seasonsTitle')}>
        <SeasonStrip />
      </Section>

      <Section title={t('home.productsTitle')}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.filter((p) => p.status !== 'Screened out').slice(0, 6).map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </Section>
    </>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
      <p className="text-3xl font-extrabold text-amber-300">{value}</p>
      <p className="mt-1 text-sm text-white/75">{label}</p>
    </div>
  )
}
