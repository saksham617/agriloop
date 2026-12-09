import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Section, TagChip } from '../components/Bits'
import type { Tag } from '../content/wastes'

// Business model page for pitches and the entrepreneurship course.
// Every number here is tagged. Numbers come from our own research notes (Nov 2026)
// and the Farm waste guide; none of them is a result from our own sales yet.

const canvas: { title: string; items: string[] }[] = [
  { title: 'Key partners', items: ['Farmer groups and FPOs', 'Baler owners and custom hiring centres (Haryana)', 'Local transporters', 'Krishi Vigyan Kendras and the agriculture department'] },
  { title: 'Key activities', items: ['Finding and verifying farmers and buyers', 'Grading waste and planning pickups', 'Matching supply with demand', 'Tracking deliveries and payments'] },
  { title: 'Key resources', items: ['The AgriLoop platform (website, database, field app)', 'Field team and local contacts', 'Grading rules and 50 waste codes for 10 crops'] },
  { title: 'Value proposition', items: ['Farmers: money for waste that is now burned or left to rot', 'Factories: steady, graded raw material from one supplier', 'Both: clear prices, records and on-time payment'] },
  { title: 'Customer relationships', items: ['Managed service: our team handles each deal', 'Phone and in-person support in Kannada, Hindi and English'] },
  { title: 'Channels', items: ['Village visits and farmer meetings', 'Direct sales to factories', 'Website and field app'] },
  { title: 'Customer segments', items: ['Buyers (who pay us): leaf-plate units, biomass and pellet makers, bioenergy plants', 'Suppliers: small and medium farmers, baler owners'] },
  { title: 'Cost structure', items: ['Transport and loading', 'Field team salaries and travel', 'Software hosting (low today)'] },
  { title: 'Revenue streams', items: ['Trade margin: buyer price minus price paid to the seller', 'Per-tonne service fee in partnerships', 'Later: storage, pellets and data services'] },
]

const tagged: { label: string; value: string; tag: Tag; note: string }[] = [
  { label: 'Areca sheath, price at the farm', value: '₹1.20 per sheath', tag: 'OLD', note: '2019 figure from our Farm waste guide' },
  { label: 'Areca sheath, price paid by plate units', value: '₹2–3.20 per sheath', tag: 'ESTIMATE', note: '2023 figures from our Farm waste guide' },
  { label: 'Paddy straw bale, price paid by factories near Panipat', value: '~₹1,800 per tonne', tag: 'ESTIMATE', note: 'Our research notes, 2023–2026 reports' },
  { label: 'Margin left after baling and ~15 km of transport', value: '~₹470 per tonne', tag: 'ESTIMATE', note: 'Turns into a loss beyond about 50 km' },
  { label: 'Stored bale sold in Jan–Mar', value: '₹2,800–3,000 per tonne', tag: 'ESTIMATE', note: 'Punjab, 2023; shows the value of storage' },
]

const roadmap: { when: string; what: string }[] = [
  { when: 'Now', what: 'Platform live: farmer, factory, company and admin accounts, matching with two prices, English / Kannada / Hindi.' },
  { when: 'Pilot', what: 'Areca leaf sheaths in Gubbi taluk, Tumakuru: onboard farmers and plate units, run trial deliveries, measure real costs.' },
  { when: 'Mar 2027', what: 'Decision point: do the pilot numbers show a margin per sheath after transport?' },
  { when: 'Aug 2027', what: 'Sign at least one buyer and one baler partner for the Panipat paddy season.' },
  { when: 'Oct–Nov 2027', what: 'Panipat paddy straw season through partnerships: we bring buyers, scheduling and payment tracking; partners own the balers.' },
]

const risks: { risk: string; test: string }[] = [
  { risk: 'Margin is too thin after transport', test: 'Measure the real cost per trip in the pilot and keep routes short (under ~50 km).' },
  { risk: 'Supply is seasonal', test: 'Combine wastes with different seasons (areca, coconut, paddy straw).' },
  { risk: 'Buyers delay payment', test: 'Start with buyers who pay on delivery; record every payment in the platform.' },
  { risk: 'Farmers and buyers bypass us', test: 'Make our value grading, logistics and guaranteed payment, not just introductions.' },
]

export default function Business() {
  const { t } = useTranslation()
  return (
    <>
      <section className="bg-gradient-to-b from-leaf-100 to-soil-50">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <p className="text-sm font-semibold uppercase tracking-wide text-leaf-700">{t('nav.business')}</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-tight text-leaf-900">How AgriLoop works as a business</h1>
          <p className="mt-4 max-w-2xl text-lg text-leaf-900/80">
            We buy crop waste from farmers, grade it, move it and sell it to factories that turn it into products.
            We earn the difference between what the buyer pays and what we pay the seller, after our costs.
          </p>
        </div>
      </section>

      <Section title="The problem and the opportunity">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-leaf-600/20 bg-white p-5">
            <h3 className="font-bold text-leaf-900">For farmers</h3>
            <p className="mt-2 text-leaf-900/80">Crop waste such as areca sheaths and paddy straw is burned, dumped or sold for very little, because there is no reliable buyer close by.</p>
          </div>
          <div className="rounded-xl border border-leaf-600/20 bg-white p-5">
            <h3 className="font-bold text-leaf-900">For factories</h3>
            <p className="mt-2 text-leaf-900/80">Plate makers, pellet makers and bioenergy plants need a steady, graded supply, but buying from many small farms is slow and costly.</p>
          </div>
        </div>
        <p className="mt-4 max-w-3xl text-leaf-900/80">
          AgriLoop sits in the middle as a <strong>managed marketplace</strong>: our team verifies every user, matches supply with demand and handles the deal end to end.
        </p>
      </Section>

      <Section title="How we make money" intro="One deal, step by step.">
        <ol className="grid gap-3 md:grid-cols-4">
          {[
            ['1. Buy', 'We agree a price with the farmer or baler owner (the seller price).'],
            ['2. Sell', 'We agree a higher price with the factory (the buyer price).'],
            ['3. Deliver', 'We grade, load and transport the waste and record the delivery.'],
            ['4. Earn', 'Margin = buyer price − seller price − transport and handling.'],
          ].map(([h, d]) => (
            <li key={h} className="rounded-xl border border-leaf-600/20 bg-white p-4">
              <p className="font-bold text-leaf-900">{h}</p>
              <p className="mt-1 text-sm text-leaf-900/80">{d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 max-w-3xl text-sm text-leaf-900/70">
          The platform already stores both prices for every match. The farmer sees only the seller price, and the buyer sees only the buyer price,
          so each side gets a clear deal and the margin stays with AgriLoop.
        </p>
      </Section>

      <Section title="Business model canvas">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {canvas.map((b) => (
            <div key={b.title} className="rounded-xl border border-leaf-600/20 bg-white p-4">
              <h3 className="font-bold text-leaf-900">{b.title}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-leaf-900/80">
                {b.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Numbers we are testing" intro="These are research figures, not our own sales results. The pilot is meant to confirm or reject them.">
        <div className="overflow-x-auto rounded-xl border border-leaf-600/20 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-leaf-50 text-leaf-900">
              <tr><th className="p-3">What</th><th className="p-3">Value</th><th className="p-3">Type</th><th className="p-3">Note</th></tr>
            </thead>
            <tbody>
              {tagged.map((r) => (
                <tr key={r.label} className="border-t border-leaf-600/10">
                  <td className="p-3 text-leaf-900">{r.label}</td>
                  <td className="p-3 font-semibold text-leaf-900 whitespace-nowrap">{r.value}</td>
                  <td className="p-3"><TagChip tag={r.tag} /></td>
                  <td className="p-3 text-leaf-900/70">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Roadmap">
        <ol className="space-y-3">
          {roadmap.map((r) => (
            <li key={r.when} className="flex gap-4 rounded-xl border border-leaf-600/20 bg-white p-4">
              <span className="w-28 shrink-0 font-bold text-leaf-700">{r.when}</span>
              <span className="text-leaf-900/85">{r.what}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Risks and how we test them">
        <div className="grid gap-3 md:grid-cols-2">
          {risks.map((r) => (
            <div key={r.risk} className="rounded-xl border border-leaf-600/20 bg-white p-4">
              <p className="font-bold text-leaf-900">{r.risk}</p>
              <p className="mt-1 text-sm text-leaf-900/80">{r.test}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/signup?role=farmer" className="rounded-xl bg-leaf-600 px-6 py-3 font-semibold text-white hover:bg-leaf-700">{t('hero.ctaFarmer')}</Link>
          <Link to="/signup" className="rounded-xl border-2 border-leaf-600 bg-white px-6 py-3 font-semibold text-leaf-700 hover:bg-leaf-50">{t('hero.ctaBuyer')}</Link>
        </div>
      </Section>
    </>
  )
}
