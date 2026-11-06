// Content taken from research/01_crops_and_waste/waste_inventory.csv,
// research/04_products/product_matrix.csv and research/11_seasons_weather/season_calendar.csv.
// Every number keeps its tag: FACT (with source), ESTIMATE, ASSUMPTION or HYPOTHESIS.
// Do not add numbers here without a source ID from SOURCES.md.

export type Tag = 'FACT' | 'ESTIMATE' | 'ASSUMPTION' | 'HYPOTHESIS' | 'OLD'

export type Waste = {
  id: string
  crop: string
  waste: string
  districts: string
  season: string
  amount: string
  amountTag: Tag
  currentUse: string
  burned: string
  value: string
  confidence: 'High' | 'Medium' | 'Low-Medium' | 'Low'
  sources: string[]
  focus?: boolean
}

export const WASTES: Waste[] = [
  {
    id: 'areca-sheath',
    crop: 'Arecanut (supari)',
    waste: 'Leaf sheath',
    districts: 'Tumakuru, Chikkaballapur, Bengaluru Rural, Ramanagara, Hassan',
    season: 'Falls year-round; plate-making season roughly Oct–May (HYPOTHESIS)',
    amount: '3.4–5.1 lakh tonnes a year in the region (137–205 crore sheaths × 0.25 kg each, an ASSUMPTION). Plate-grade share 40–60% (HYPOTHESIS).',
    amountTag: 'ESTIMATE',
    currentUse: 'Firewood, sold to plate units, or left to rot',
    burned: 'Yes – burned as firewood or rots',
    value: '₹1.20 per sheath at the farm (2019, OLD) up to ₹2–3.20 per sheath paid by plate units (2023)',
    confidence: 'Medium',
    sources: ['S10', 'S11', 'S13', 'S14', 'S15', 'S16'],
    focus: true,
  },
  {
    id: 'coconut-husk',
    crop: 'Coconut',
    waste: 'Husk',
    districts: 'Tumakuru (Tiptur), Hassan, Mandya, Ramanagara',
    season: 'Year-round',
    amount: '9.5–12 lakh tonnes a year (2,400–3,000 million nuts × 0.4 kg, an ASSUMPTION)',
    amountTag: 'ESTIMATE',
    currentUse: 'About 20% to coir; the rest burned as fuel (2011 data, OLD)',
    burned: 'Yes',
    value: '₹100 per 1,000 husks (2011, OLD); recent marketplace signals ₹5,000–15,000 per tonne',
    confidence: 'Low-Medium',
    sources: ['S20', 'S21', 'S22', 'S23', 'S24'],
    focus: true,
  },
  {
    id: 'coconut-fronds',
    crop: 'Coconut',
    waste: 'Fronds (leaves)',
    districts: 'Tumakuru, Hassan, Mandya, Ramanagara',
    season: 'Year-round',
    amount: 'About 70 kg per palm per year (non-Indian study); regional total not calculated',
    amountTag: 'ESTIMATE',
    currentUse: 'Firewood, thatch, brooms, burned (HYPOTHESIS)',
    burned: 'Yes (HYPOTHESIS)',
    value: 'Close to zero (HYPOTHESIS)',
    confidence: 'Low',
    sources: ['S21'],
  },
  {
    id: 'sugarcane-trash',
    crop: 'Sugarcane',
    waste: 'Trash (dry leaves and tops)',
    districts: 'Mandya, Mysuru, Chamarajanagar',
    season: 'Crushing season, about Jul/Aug to Feb/Mar (ASSUMPTION)',
    amount: 'Mandya alone 1.3–2.7 lakh tonnes (26,587 ha × 5–10 t/ha)',
    amountTag: 'ESTIMATE',
    currentUse: 'Burned in the field; green tops fed to cattle',
    burned: 'Yes – widely burned',
    value: 'About zero at the field',
    confidence: 'Medium',
    sources: ['S05', 'S25', 'S26', 'S27'],
  },
  {
    id: 'paddy-straw',
    crop: 'Paddy (rice)',
    waste: 'Straw',
    districts: 'Mandya, Mysuru, Chamarajanagar, Hassan',
    season: 'Nov–Dec and Apr–May',
    amount: 'Karnataka about 70 lakh tonnes; Mandya 5–7 lakh tonnes',
    amountTag: 'ESTIMATE',
    currentUse: 'Cattle fodder, mushroom growing',
    burned: 'Rarely in south Karnataka (no evidence found)',
    value: '₹20,000–35,000 per load (load size unknown); ₹20/kg chopped and bagged (retail)',
    confidence: 'Medium',
    sources: ['S06', 'S30', 'S33', 'S41'],
  },
  {
    id: 'ragi-straw',
    crop: 'Ragi (finger millet)',
    waste: 'Straw',
    districts: 'All districts around Bengaluru; Tumakuru is a top district',
    season: 'Nov–Jan',
    amount: 'Karnataka about 17.6 lakh tonnes (13.5 lakh t grain × 1.3)',
    amountTag: 'ESTIMATE',
    currentUse: 'Premium dry fodder for dairy cattle',
    burned: 'No',
    value: 'Not found; assumed ₹4,000–8,000 per tonne',
    confidence: 'Medium',
    sources: ['S01', 'S28', 'S41'],
  },
  {
    id: 'maize-cob',
    crop: 'Maize',
    waste: 'Cob',
    districts: 'Chikkaballapur, Hassan, Tumakuru',
    season: 'Sep–Nov and Feb–Mar',
    amount: '1.7–2.6 lakh tonnes in the region (ASSUMPTION: 10–15% of state maize × 0.3)',
    amountTag: 'ESTIMATE',
    currentUse: 'Boiler and brick-kiln fuel (HYPOTHESIS)',
    burned: 'Some (HYPOTHESIS)',
    value: 'Not found',
    confidence: 'Low',
    sources: ['S02', 'S41'],
  },
  {
    id: 'banana-stem',
    crop: 'Banana',
    waste: 'Pseudostem (trunk)',
    districts: 'Mysuru, Hassan, Chamarajanagar, Ramanagara',
    season: 'Year-round',
    amount: 'Karnataka 74–119 lakh tonnes (wet) (29.73 lakh t fruit × 2.5–4)',
    amountTag: 'ESTIMATE',
    currentUse: 'Left to rot; farmers pay to remove it',
    burned: 'Dumped / rots',
    value: 'Negative: farmers pay ₹12,000–15,000 per hectare to clear it',
    confidence: 'Medium',
    sources: ['S09', 'S39', 'S40'],
  },
  {
    id: 'groundnut-shell',
    crop: 'Groundnut',
    waste: 'Shell',
    districts: 'Tumakuru (Pavagada, Sira, Madhugiri), Chitradurga, Kolar, Chikkaballapur',
    season: 'Oct–Dec',
    amount: 'Not calculated (about 0.3 t of shell per tonne of pods)',
    amountTag: 'ESTIMATE',
    currentUse: 'Boiler fuel',
    burned: 'No (HYPOTHESIS)',
    value: '₹3,000–8,000 per tonne (signal from outside Karnataka)',
    confidence: 'Low',
    sources: ['S38', 'S41'],
  },
  {
    id: 'market-waste',
    crop: 'Vegetables (city markets)',
    waste: 'Market waste',
    districts: 'Bengaluru KR Market, Yeshwanthpur, Kolar APMC',
    season: 'Year-round',
    amount: 'KR Market about 60–70 tonnes a day (2011, OLD)',
    amountTag: 'FACT',
    currentUse: 'City disposal; some to cattle sheds or compost',
    burned: 'Dumped',
    value: 'Zero or negative',
    confidence: 'Low-Medium',
    sources: ['S35', 'S36'],
  },
]

export type Product = {
  id: string
  from: string
  product: string
  process: string
  startupCost: string
  buyers: string
  status: 'Pilot' | 'Next' | 'Possible' | 'Screened out'
  sources: string[]
}

export const PRODUCTS: Product[] = [
  {
    id: 'P2',
    from: 'Areca sheath (Grade A)',
    product: 'Sorted, graded sheaths for plate-makers',
    process: 'Collect → dry → sort A/B/C → flatten and bundle → count → deliver',
    startupCost: 'Under ₹12,000 (moisture meter, scale, tape)',
    buyers: 'Areca plate and bowl units (Tumakuru, Chikkaballapur)',
    status: 'Pilot',
    sources: ['S13', 'S14'],
  },
  {
    id: 'P3',
    from: 'Areca sheath (Grade B/C)',
    product: 'Shredded dry cattle fodder',
    process: 'Dry → shred → (mix with concentrate) → bag → deliver',
    startupCost: '₹16,000–1,25,000 for a shredder (price signals)',
    buyers: 'Dairy farmers, especially in the Apr–May fodder shortage',
    status: 'Pilot',
    sources: ['S16'],
  },
  {
    id: 'P1',
    from: 'Areca sheath',
    product: 'Pressed plates and bowls',
    process: 'Soak → scrub → shade-dry → heat-press → trim → pack',
    startupCost: '₹25,000–3,50,000 for a press (signals)',
    buyers: 'Caterers, retailers, exporters (US import alert in force since 2025)',
    status: 'Possible',
    sources: ['S69'],
  },
  {
    id: 'P7',
    from: 'Coconut husk',
    product: 'Cocopeat / coir pith blocks',
    process: 'Decorticate → separate → wash → dry → sieve → press',
    startupCost: 'Large (₹20–50 lakh, ASSUMPTION) – we supply existing units instead',
    buyers: 'Tiptur cocopeat units, nurseries, exporters',
    status: 'Next',
    sources: ['S20'],
  },
  {
    id: 'P4',
    from: 'Coconut/areca fronds, cane trash',
    product: 'Shredded garden mulch',
    process: 'Collect dry → shred 2–5 cm → bag → deliver',
    startupCost: '₹54,000–1,25,000 for a shredder (signals)',
    buyers: 'Bengaluru nurseries and landscapers (price not yet found)',
    status: 'Possible',
    sources: ['S73'],
  },
  {
    id: 'P8',
    from: 'Maize cob, groundnut shell',
    product: 'Loose boiler fuel',
    process: 'Collect at mills → load → deliver (no processing)',
    startupCost: 'None',
    buyers: 'Industrial boilers, brick kilns',
    status: 'Possible',
    sources: ['S37', 'S38'],
  },
  {
    id: 'P5',
    from: 'Mixed farm waste + dung',
    product: 'Compost / vermicompost',
    process: 'Chop → mix with dung → 45–90 days → sieve → bag',
    startupCost: '₹10,000–1,00,000 (ASSUMPTION)',
    buyers: 'Farmers, home gardeners',
    status: 'Possible',
    sources: ['S74'],
  },
  {
    id: 'P9',
    from: 'Cobs, shells, husk, trash',
    product: 'Biomass briquettes / pellets',
    process: 'Dry → grind → press → store',
    startupCost: '₹15–30 lakh plant',
    buyers: 'Industrial boilers',
    status: 'Screened out',
    sources: ['S68'],
  },
]

// Month-by-month view (simplified from season_calendar.csv; mostly HYPOTHESIS, weather from S99).
export const SEASONS: { month: string; field: 'Good' | 'Fair' | 'Poor'; note: string }[] = [
  { month: 'Jan', field: 'Good', note: 'Dry. Sheaths and husk collect well; ragi straw plentiful.' },
  { month: 'Feb', field: 'Good', note: 'Dry. Peak sheath stock; maize harvest.' },
  { month: 'Mar', field: 'Good', note: 'Heat begins. High fire risk for stored stacks.' },
  { month: 'Apr', field: 'Good', note: 'Fodder shortage builds – best time to sell sheath fodder.' },
  { month: 'May', field: 'Fair', note: 'Pre-monsoon storms. Cover every load.' },
  { month: 'Jun', field: 'Fair', note: 'Monsoon starts. Wet sheaths mould fast – no storage.' },
  { month: 'Jul', field: 'Poor', note: 'Heavy rain. Sugarcane crushing begins in Mandya.' },
  { month: 'Aug', field: 'Poor', note: 'Monsoon. Mostly planning and software work.' },
  { month: 'Sep', field: 'Poor', note: 'Flood-prone. Maize harvest begins.' },
  { month: 'Oct', field: 'Poor', note: 'Heaviest rain with Sep. Collect only on dry days.' },
  { month: 'Nov', field: 'Fair', note: 'Rain eases. Collection restarts; paddy and ragi straw.' },
  { month: 'Dec', field: 'Good', note: 'Turning dry. Mould risk falls – start steady routes.' },
]
