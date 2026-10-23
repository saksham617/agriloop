# Designing for scale: Bengaluru → Karnataka → North India (Haryana first)

*Added 12 Oct 2026. Design notes only (no code). Tags: FACT / ESTIMATE / ASSUMPTION / HYPOTHESIS. Sources → `../SOURCES.md`.*

---

## 1. Plain-language summary

- We **start small in Bengaluru**, but the system must never be "Bengaluru-only". Everything that changes from place to place (crop, season, language, units, prices, government schemes, tax rules, buyers) is stored as **settings for each region**, not written into the app.
- **Haryana is very different in size and speed.** Instead of a few thousand sheaths from small gardens, it's **lakhs of tonnes of paddy straw cleared in about 3 weeks** (October–November) [S112, S122], with balers, big storage depots and industrial buyers (biogas and power plants).
- **Timing:** if we decide on the north **after January 2027**, the next paddy season is **October–November 2027**. So **February–September 2027 is preparation time**: partnerships, team, Hindi/Punjabi screens, the machine-booking and depot features, and maybe off-season wastes there.

---

## 2. Rules so we never get locked into one region

| Design rule | What it means in practice |
|---|---|
| **Region as data** | A `Region` (state → district → taluk/tehsil → village) holds: languages, crop calendar, the waste codes in use, default units, grading rules per buyer, price lists, weather source, scheme rules, tax/state settings (GST state code, e-way bill thresholds), and the support phone number |
| **Taxonomy is open** | New crops and wastes are added as data (`taxonomy.json` already has PADDY.STRAW.BALED; north crops are added: WHEAT, COTTON, MUSTARD). Codes never change meaning |
| **Units are flexible** | Pieces (areca), bales, quintals, tonnes, trolley loads, acres. Always store **the unit as entered + the converted standard unit (kg)** |
| **Grading is per buyer** | Rules live in a table: areca plate unit (size, mould), CBG plant (moisture, soil), pellet plant (moisture, ash/volatiles) |
| **Languages are packs** | Kannada and English now; Hindi next; Punjabi/Haryanvi voice prompts for the north. Every label and voice prompt comes from translation files reviewed by native speakers |
| **Season calendar per region** | Each region has its own calendar (Karnataka's is in `../11_seasons_weather/`). The weather rules and task deadlines read from it |
| **Scheme connectors are optional modules** | Karnataka: SMAM, Krushi Yantra Dhaare. Haryana: ₹1,000/acre crop-residue incentive (needs GPS-tagged photos) [S112], 50–80% machine subsidy [S114]. Our records can generate the evidence each scheme needs |
| **Scale-ready data and roles** | Organisations can have many depots, vehicles, agents and districts. Row-level access by region (a district manager sees only their district). Tasks and deadlines per region |
| **Offline-first + low-bandwidth** | Villages in both regions have weak networks |
| **Modules switch on by region** | Machine booking, depots/storage and forward contracts are **off in the Bengaluru pilot** but built so they can be **switched on for Haryana** without rewriting |

---

## 3. What changes in Haryana (paddy straw), feature by feature

| Area | Karnataka (areca sheath) | Haryana (paddy straw) | Feature needed |
|---|---|---|---|
| Unit of trade | Pieces | Bales/tonnes; straw ~₹250–300/q in one report [S115] | Bale counter + weighbridge slips |
| Window | All year (dry season best) | **~3 weeks** in Oct–Nov [S122] | **Pre-season booking** of farms, balers and trucks; daily capacity plan |
| Machines | None/shredder | Balers, rakes, cutters (subsidised) [S114]; shortage at peak [S111] | **Machine booking & scheduling** with custom hiring centres and baler owners |
| Storage | Avoid | Essential (buyers need year-round feed); fire & loss risk [S109] | **Depot module**: stock by batch/age, first-in-first-out, moisture logs, fire alerts, insurance |
| Buyers | Small plate units, dairy | CBG plants (Haryana 17 functional) [S118], thermal plants (5% co-firing in NCR) [S116], boilers, gaushalas, brick kilns [S114] | Contracts with delivery schedules; buyer specs (moisture, ash) |
| Farmer incentive | — | ₹1,000/acre with GPS-tagged photos [S112] | **"Proof of residue management" report** for the farmer |
| Rules | KSPCB, Karnataka GST | CAQM directions, Haryana aggregator guidelines (insure stock, deliver on industry timelines) [S110] | Compliance checklists per state |
| Language | Kannada | Hindi, Punjabi/Haryanvi | Language packs, voice |
| Payment | UPI within 2 h | Same principle; volumes are bigger | Bulk payouts (payout API) |

---

## 4. Off-season in Haryana: work outside October–November (HYPOTHESES to research)

| Waste | Likely season | Possible buyers | Status |
|---|---|---|---|
| Cotton stalks (Sirsa, Hisar, Fatehabad belt) | Oct–Dec | Boilers, briquette/pellet makers | HYPOTHESIS — research volumes |
| Mustard residue | Mar–Apr | Boilers, brick kilns | HYPOTHESIS |
| Sugarcane trash (Yamunanagar area) | Nov–Apr | Mulch, boilers | HYPOTHESIS |
| Stored paddy-straw bales | All year (from depots) | CBG, power plants | FACT that buyers need year-round supply [S110] |
| Wheat straw | Apr–May | Valuable fodder — **don't divert** (same lesson as ragi straw in Karnataka) | HYPOTHESIS |

---

## 5. Proposed timeline (ASSUMPTION — adjust after pilot results)

| When | Karnataka | North (Haryana) |
|---|---|---|
| Oct–Nov 2026 | Pilot (areca sheaths), on dry days | Desk research; read the Haryana policy text and the CEEW reports in full |
| Dec 2026–Feb 2027 | 5 → 30 farms; first app (ops) | **Go/no-go decision (after Jan)**; visit Karnal/Kurukshetra/Yamunanagar; meet CBG plants, hiring centres, aggregators; talk to BiofuelCircle/Farm Watt about partnering |
| Mar–May 2027 | Peak sheaths + fodder | Build the machine-booking, depot and Hindi modules; sign 1–2 buyer contracts; recruit local agents |
| Jun–Sep 2027 | Monsoon: build/analyse; cane trash, maize | Pre-season: register farmers, book balers and trucks, set up the depot and its fire plan |
| Oct–Nov 2027 | Dry-season restart | **First north season: a small cluster** (e.g., 1 block, 500–2,000 acres — ASSUMPTION) |

---

## 6. What this means for us (plain language)

- **Build once, configure per region.** The same app handles areca sheaths in Tumakuru and paddy straw in Karnal by changing settings, not code.
- **Haryana adds three big features:** machine booking, storage depots (with fire safety), and scheme-proof reports. We design them now, switch them off in Karnataka, and switch them on for the north.
- **The north is about speed and volume** (3 weeks, huge tonnage). Start there with **one small cluster** in October 2027 after a full year of learning in Karnataka.

---

## 7. Open questions
1. Exact Haryana policy text: incentives, aggregator rules, transport support.
2. CBG/power-plant buyer specs, prices and payment terms in Haryana.
3. Will government portals accept our digital proof for incentives?
4. Off-season waste volumes in Haryana (cotton stalks, mustard, cane trash).
5. Local partner options: custom hiring centres, FPOs, existing aggregators.
