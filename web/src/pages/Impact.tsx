import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { browse, impactStats, type ImpactStats } from '../lib/shop'
import { FACTORS, GWP100, SOURCES, ifBurned } from '../content/impact'

const num = (n: number, d = 1) => n.toLocaleString('en-IN', { maximumFractionDigits: d })
const toT = (q: number, u: string) => (u === 'tonnes' ? q : u === 'quintals' ? q / 10 : u === 'kg' ? q / 1000 : null)

type View = Pick<ImpactStats, 'listed_lots' | 'listed_tonnes' | 'listed_other_units' | 'listed_districts' | 'wanted_lots' | 'wanted_tonnes'> &
  Partial<ImpactStats>

export default function Impact() {
  const [s, setS] = useState<View | null>(null)
  const [live, setLive] = useState(true)
  const [calc, setCalc] = useState('10')

  useEffect(() => {
    impactStats().then(async ({ data }) => {
      if (data) return setS(data)
      // Database function not installed yet: count public listings in the browser instead.
      setLive(false)
      const { data: rows } = await browse({})
      const sell = rows.filter((l) => l.side === 'sell'), buy = rows.filter((l) => l.side === 'buy')
      const sum = (ls: typeof rows) => ls.reduce((a, l) => a + (toT(Number(l.quantity), l.unit) ?? 0), 0)
      setS({
        listed_lots: sell.length,
        listed_tonnes: sum(sell),
        listed_other_units: sell.filter((l) => toT(Number(l.quantity), l.unit) === null).length,
        listed_districts: new Set(sell.map((l) => l.district.trim().toLowerCase())).size,
        wanted_lots: buy.length,
        wanted_tonnes: sum(buy),
      })
    })
  }, [])

  const delivered = s?.delivered_tonnes ?? 0
  const listed = s?.listed_tonnes ?? 0
  const calcT = Math.max(0, Number(calc) || 0)

  return (
    <>
      <section className="bg-gradient-to-br from-leaf-900 via-leaf-800 to-leaf-700 text-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">SDG 9 · 11.6 · 13 · 7.2</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Impact: waste traded instead of burned</h1>
          <p className="mt-3 max-w-3xl text-white/80">
            Live totals from the marketplace, and what the same residue would have released if it had been burned in the open field.
            Every number is an <b>estimate</b> with its source below.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Big value={s ? num(delivered) + ' t' : '…'} label="Delivered through AgriLoop" />
            <Big value={s?.delivered_orders !== undefined ? String(s.delivered_orders) : '—'} label="Deals completed" />
            <Big value={s ? num(listed) + ' t' : '…'} label="On offer right now" />
            <Big value={s ? num(s.wanted_tonnes) + ' t' : '…'} label="Wanted by buyers" />
          </div>
          {!live && (
            <p className="mt-4 rounded-xl bg-amber-400/15 px-3 py-2 text-sm text-amber-100">
              Deal totals will appear once the impact update is installed on the database. Listing totals below are counted from the public marketplace.
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-2xl font-bold text-leaf-900">Burning avoided by completed deals</h2>
        <p className="mt-1 text-sm text-leaf-900/70">
          {delivered > 0
            ? `For the ${num(delivered)} t delivered so far, assuming it would otherwise have been burned in the field.`
            : 'No deal has been delivered yet, so this is zero. It fills in automatically as deliveries are confirmed.'}
        </p>
        <Avoided t={delivered} />
        {s?.delivered_value != null && (
          <p className="mt-4 rounded-xl bg-leaf-50 px-4 py-3 text-leaf-900">
            💰 <b>₹{num(s.delivered_value, 0)}</b> paid to sellers for residue that used to have little or no value.
          </p>
        )}
        {s?.in_progress_orders ? (
          <p className="mt-3 text-sm text-leaf-900/70">🚚 {s.in_progress_orders} more deal(s) in progress ({num(s.in_progress_tonnes ?? 0)} t).</p>
        ) : null}
      </section>

      <section className="bg-leaf-50/60">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="text-2xl font-bold text-leaf-900">Potential: if every lot on offer finds a buyer</h2>
          <p className="mt-1 text-sm text-leaf-900/70">
            {s ? `${s.listed_lots} lots from ${s.listed_districts} districts, ${num(listed)} t by weight` : '…'}
            {s && s.listed_other_units > 0 ? ` (plus ${s.listed_other_units} lots listed in bales, pieces or bundles, not counted because their weight varies)` : ''}.
            During the prototype most listings are sample data.
          </p>
          <Avoided t={listed} muted />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-2xl font-bold text-leaf-900">Try it: how much does one load save?</h2>
        <label className="mt-4 flex max-w-sm items-center gap-3">
          <span className="text-leaf-900">Tonnes of dry residue</span>
          <input
            type="number" min="0" step="0.5" value={calc} onChange={(e) => setCalc(e.target.value)}
            className="w-28 rounded-xl border border-leaf-600/30 px-3 py-2 text-leaf-900"
          />
        </label>
        <Avoided t={calcT} />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="rounded-2xl border border-leaf-600/15 bg-white p-6">
          <h2 className="text-xl font-bold text-leaf-900">How these numbers are worked out</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-leaf-900/80">
            <li>
              <b>Factors per tonne of dry residue burned in the open</b> (average ± SD): CO₂ {FACTORS.co2.kgPerT} ± {FACTORS.co2.sd} kg,
              methane {FACTORS.ch4.kgPerT} ± {FACTORS.ch4.sd} kg, nitrous oxide {FACTORS.n2o.kgPerT} ± {FACTORS.n2o.sd} kg,
              PM2.5 {FACTORS.pm25.kgPerT} ± {FACTORS.pm25.sd} kg, black carbon {FACTORS.bc.kgPerT} ± {FACTORS.bc.sd} kg. The spread between studies is wide, so treat results as a rough size, not an exact figure.
            </li>
            <li>
              <b>Climate:</b> CO₂ from burning crops is taken up again by next season's crop, so the warming we count is methane × {GWP100.ch4} plus nitrous oxide × {GWP100.n2o} (100-year warming potentials).
              The CO₂ figure is shown for context only.
            </li>
            <li>
              <b>ASSUMPTION — upper bound:</b> every tonne traded would otherwise have been burned in the open. In reality some residue is used as fuel, fodder or left to rot, so true savings are lower.
            </li>
            <li><b>ASSUMPTION:</b> quantities are treated as dry weight. Wet residue weighs more, which also makes these numbers an overestimate.</li>
            <li>Only lots listed in kg, quintals or tonnes are counted. Deal values are hidden until at least 3 deals are delivered, so no single deal's price can be read off.</li>
            <li>Not yet included: emissions from trucks carrying the residue and from the factory using it. These will come from the Transport module's real trip distances.</li>
          </ul>
          <p className="mt-4 text-sm font-semibold text-leaf-900">Sources</p>
          <ul className="mt-1 space-y-1 text-sm">
            {SOURCES.map((x) => (
              <li key={x.url}><a href={x.url} target="_blank" rel="noreferrer" className="text-leaf-700 underline">{x.label}</a></li>
            ))}
          </ul>
          {s?.as_of && <p className="mt-3 text-xs text-leaf-900/50">Totals as of {new Date(s.as_of).toLocaleString('en-IN')}</p>}
        </div>
        <Link to="/browse" className="mt-6 inline-block rounded-xl bg-leaf-600 px-5 py-2.5 font-semibold text-white hover:bg-leaf-700">Open the marketplace →</Link>
      </section>
    </>
  )
}

function Big({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15">
      <p className="text-3xl font-extrabold text-amber-300">{value}</p>
      <p className="mt-1 text-sm text-white/75">{label}</p>
    </div>
  )
}

function Avoided({ t, muted }: { t: number; muted?: boolean }) {
  const x = ifBurned(t)
  const cards: [string, string, string][] = [
    ['🌫️', num(x.pm25Kg) + ' kg', 'fine smoke particles (PM2.5) kept out of the air'],
    ['🔥', num(x.otherGhgT, 2) + ' t CO₂e', 'methane and nitrous oxide avoided (net warming)'],
    ['⚫', num(x.bcKg, 1) + ' kg', 'black carbon (soot) avoided'],
    ['🌍', num(x.co2T) + ' t', 'CO₂ not released at once (context)'],
  ]
  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(([icon, v, label]) => (
        <div key={label} className={`rounded-2xl border p-4 shadow-sm ${muted ? 'border-leaf-600/10 bg-white/70' : 'border-leaf-600/15 bg-white'}`}>
          <p className="text-2xl" aria-hidden>{icon}</p>
          <p className="mt-1 text-2xl font-extrabold text-leaf-900">{v}</p>
          <p className="text-sm text-leaf-900/70">{label}</p>
        </div>
      ))}
    </div>
  )
}
