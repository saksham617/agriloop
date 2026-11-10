// One app for every region: suggested district names, so the same place is always spelled
// the same way (matching compares district text). People can still type any other district.

export const DISTRICTS: { name: string; state: string }[] = [
  // Karnataka (areca pilot around Bengaluru)
  ...['Bengaluru Urban', 'Bengaluru Rural', 'Tumakuru', 'Chikkaballapur', 'Ramanagara', 'Kolar', 'Hassan',
      'Mandya', 'Mysuru', 'Chamarajanagar', 'Chitradurga', 'Shivamogga', 'Davanagere']
    .map((name) => ({ name, state: 'Karnataka' })),
  // Haryana (paddy straw and sugarcane around Panipat)
  ...['Panipat', 'Karnal', 'Sonipat', 'Kurukshetra', 'Jind', 'Kaithal', 'Yamunanagar']
    .map((name) => ({ name, state: 'Haryana' })),
]

export const DISTRICT_LIST_ID = 'agriloop-districts'

/** Render once inside a form; then give district inputs list={DISTRICT_LIST_ID}. */
export function DistrictOptions() {
  return (
    <datalist id={DISTRICT_LIST_ID}>
      {DISTRICTS.map((d) => <option key={d.name} value={d.name} label={d.state} />)}
    </datalist>
  )
}

/** Waste codes grouped by crop (PADDY.STRAW.BALED.DRY -> PADDY), for <optgroup> lists. */
export function groupByCrop(codes: string[]): [string, string[]][] {
  const groups = new Map<string, string[]>()
  for (const c of codes) {
    const crop = c.split('.')[0]
    groups.set(crop, [...(groups.get(crop) ?? []), c])
  }
  return [...groups.entries()]
}
