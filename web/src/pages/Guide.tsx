import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PRODUCTS, WASTES } from '../content/wastes'
import { WasteCard, ProductCard, SeasonStrip } from '../components/Cards'
import { Section, TagLegend } from '../components/Bits'

export default function Guide() {
  const { t } = useTranslation()
  const [q, setQ] = useState('')
  const match = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase())
  const wastes = WASTES.filter((w) => !q || match(w.crop + w.waste + w.districts))
  return (
    <>
      <Section title={t('nav.knowledge')} intro={t('home.wasteIntro')}>
        <div className="mb-6 grid gap-4 md:grid-cols-[1fr_22rem]">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search crop or district, e.g. Tumakuru, coconut…"
            className="h-12 rounded-xl border border-leaf-600/30 bg-white px-4"
          />
          <TagLegend />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {wastes.map((w) => <WasteCard key={w.id} w={w} />)}
        </div>
      </Section>
      <Section title={t('home.seasonsTitle')}><SeasonStrip /></Section>
      <Section title={t('home.productsTitle')}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </Section>
    </>
  )
}
