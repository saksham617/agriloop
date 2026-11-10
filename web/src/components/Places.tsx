import { DISTRICTS, DISTRICT_LIST_ID } from '../lib/places'

/** Render once inside a form; then give district inputs list={DISTRICT_LIST_ID}. */
export function DistrictOptions() {
  return (
    <datalist id={DISTRICT_LIST_ID}>
      {DISTRICTS.map((d) => <option key={d.name} value={d.name} label={d.state} />)}
    </datalist>
  )
}
