import { Link } from 'react-router-dom'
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
  return (
    <>
      <section className="bg-gradient-to-b from-leaf-100 to-soil-50">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-leaf-900 sm:text-5xl">{t('hero.title')}</h1>
          <p className="mt-4 max-w-2xl text-lg text-leaf-900/80">{t('hero.subtitle')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/browse" className="rounded-xl bg-amber-400 px-6 py-3 text-lg font-bold text-amber-950 hover:bg-amber-300">
              🛒 {t('shop.nav.browse')}
            </Link>
            <Link to="/signup?role=farmer" className="rounded-xl bg-leaf-600 px-6 py-3 text-lg font-semibold text-white hover:bg-leaf-700">
              {t('hero.ctaFarmer')}
            </Link>
            <Link to="/signup" className="rounded-xl border-2 border-leaf-600 bg-white px-6 py-3 text-lg font-semibold text-leaf-700 hover:bg-leaf-50">
              {t('hero.ctaBuyer')}
            </Link>
          </div>
          <div className="mt-6 flex flex-col items-start gap-2">
            <p className="inline-block rounded-lg bg-white/70 px-3 py-2 text-sm text-leaf-900">🌱 {t('hero.pilot')}</p>
            <p className="inline-block rounded-lg bg-white/50 px-3 py-2 text-sm text-leaf-900/85">🌾 {t('hero.next')}</p>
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
            <li key={title} className="rounded-2xl border border-leaf-600/15 bg-white p-5">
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
