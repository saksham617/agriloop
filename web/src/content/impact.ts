// Emission factors for open burning of crop residue, per tonne of dry residue burned.
// Source: M. O. Andreae (2019), "Emission of trace gases and aerosols from biomass burning –
// an updated assessment", Atmos. Chem. Phys. 19, 8523–8546, Table 1, column
// "Agricultural residues (open)" (average ± SD, g per kg dry matter = kg per tonne).
// GWP100: IPCC AR6 WG1 (2021) Table 7.15 — methane (non-fossil) 27.0, nitrous oxide 273.
// Do not change these numbers without a new source.

export const FACTORS = {
  co2: { kgPerT: 1430, sd: 230 },
  ch4: { kgPerT: 5.7, sd: 6.0 },
  n2o: { kgPerT: 0.09, sd: 0.04 },
  pm25: { kgPerT: 8.2, sd: 4.4 },
  bc: { kgPerT: 0.42, sd: 0.28 },
} as const

export const GWP100 = { ch4: 27.0, n2o: 273 } as const

export const SOURCES = [
  {
    label: 'Andreae (2019), Atmos. Chem. Phys. 19, 8523 — Table 1, agricultural residues (open burning)',
    url: 'https://acp.copernicus.org/articles/19/8523/2019/',
  },
  {
    label: 'IPCC AR6 WG1 (2021), Chapter 7, Table 7.15 — global warming potentials (100 years)',
    url: 'https://www.ipcc.ch/report/ar6/wg1/chapter/chapter-7/',
  },
] as const

/** What burning `t` tonnes of dry crop residue in the open would release (central estimates). */
export function ifBurned(t: number) {
  const ch4 = t * FACTORS.ch4.kgPerT
  const n2o = t * FACTORS.n2o.kgPerT
  return {
    co2T: (t * FACTORS.co2.kgPerT) / 1000,
    // Methane and nitrous oxide only: the CO2 from burning crops is regrown each season,
    // so climate accounting counts the other gases as the real extra warming.
    otherGhgT: (ch4 * GWP100.ch4 + n2o * GWP100.n2o) / 1000,
    pm25Kg: t * FACTORS.pm25.kgPerT,
    bcKg: t * FACTORS.bc.kgPerT,
  }
}
