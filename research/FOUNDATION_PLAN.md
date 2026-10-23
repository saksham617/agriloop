# Foundation Plan — Agricultural Waste Supply Chain (Bengaluru Pilot)

*12 Oct 2026 · Prepared for Saksham · Summary of Stages 1–10 in this folder. Tags: **FACT** (sourced, see `SOURCES.md`), **ESTIMATE** (calculated), **ASSUMPTION** (placeholder), **HYPOTHESIS** (to test). Research limitation: sources were read through web-search summaries only, because direct page access was blocked. Re-check "Verify: Yes" sources before spending money.*

---

## 1. Executive summary (plain language)

**Start with arecanut (supari) leaf sheaths, the big leaf "boots" that fall off areca palms.** Areca has spread fast into the dry districts around Bengaluru (Tumakuru, Chikkaballapur, Bengaluru Rural) [S10, S12]. Many sheaths are burned or left to rot [S15, S16], yet factories already pay **₹1.20–3.20 per sheath** to press them into plates [S13, S14], and some of those factories are within 60–70 km of Bengaluru [S84].

**Our job is the part nobody does well:** reliable collection from many small farms, **sorting into Grade A/B/C at the farm**, counting, and delivering. Good sheaths (A) go to plate units. Torn or small ones (B/C) become **shredded cattle fodder**, a method developed by ICAR's animal-nutrition institute in Bengaluru [S66]. This matters now because Karnataka is short of fodder in 2026 [S86, S87].

**Three warnings.** First, the plate business took a hit: since **May 2025 the US FDA blocks areca-leaf plates** (arecoline concerns), and Canada and Australia restrict them too [S63, S64]. Plate units may now pay less. Second, **raw-waste trading margins are thin**: about **₹0.25–0.32 per sheath** in the base case. Break-even needs **~60,000 good sheaths a month**, which is 50–150 farms (ESTIMATE). Third, **most of our numbers are still guesses.**

**So week one is a ₹15,000–25,000 measurement pilot, not a business.** Over 7 days: call 3 plate units, count and grade sheaths on 1–2 farms, make one delivery, and run a small fodder trial. Then we decide with real numbers. If plate prices fall below ₹1.80 per sheath, we switch to fodder-first, or to coconut husk and fronds in the same villages.

---

## 2. Chosen pilot combination and two backups

| | Waste → Product → Buyer | Where | Why |
|---|---|---|---|
| **Pilot** | **Areca leaf sheath → (A) sorted raw sheaths → plate units; (B/C) shredded fodder → dairy households / milk societies** | Tumakuru district areca villages within ~30 km of a plate unit (fallback: Chikkaballapur) | Real price and existing buyers; no factory; light material; uses every sheath |
| **Backup 1** | **Coconut husk → cocopeat units; coconut fronds → shredded mulch → Bengaluru landscapers** | Same Tumakuru villages (Tiptur/Turuvekere cocopeat units [S82]) | Burned waste [S20]; units nearby; but husk margins are thin (~₹130/t at 20 km, base) and **no mulch price is known** |
| **Backup 2** | **Maize cobs / groundnut shells → loose boiler fuel / briquette makers** | Chikkaballapur/Tumakuru shelling points; Magadi briquette supplier [S68] | No processing; dense; but already traded, thin margin (~₹100–400/t base) |

Ruled out for now: ragi and paddy straw (cattle feed, not waste [S28, S29]), bagasse (mills burn it [S03]), mushroom substrate (Bengaluru oyster output is only ~47 t a year [S67]), compost (slow, regulated, and a state corporation competes [S81]), cocopeat or briquette factories (₹15–50 lakh).

---

## 3. Waste categorisation system (short version)

- **Tree:** Crop → Waste type → Form → Condition, with codes like `ARECA.SHEATH.FLATTENED.DRY` (50 codes in `02_categorisation/taxonomy.json`, with Kannada and Hindi labels, region-tagged South/North).
- **Farmer flow:** 3–4 **picture taps** + a **picture-based quantity** ("5 bundles", "a heap as tall as a person"). No typing.
- **Areca sheath grades (ASSUMPTION thresholds; confirm with units):**
  - **A**: moisture ≤15%, no mould, no tears in the blade, flat width ≥30 cm, light tan, clean → 10–12" plates.
  - **B**: ≤20% moisture, no mould, small edge tears, width 20–30 cm → small plates, or fodder.
  - **C**: mouldy, torn, <20 cm, or wet → fodder, mulch or compost.
- **Field tools:** moisture meter ₹3,000–9,500 [S46], hanging scale, tape, colour card. Total < ₹12,000.
- **Units:** sheaths are traded **per piece** [S14]. ~0.25 kg each (ASSUMPTION). ~4,500–6,500 sheaths per acre per year (ESTIMATE from ~10 per palm per year [S13]).
- **Photos can tell:** crop, waste type, form, visible mould and tears. **Photos can't tell:** moisture or weight, which need measurement.

---

## 4. Delivered cost and margin per tonne (pilot combination)

1 tonne ≈ 4,000 sheaths (ASSUMPTION). Grade A to a plate unit 30 km away, buy-and-resell model (Stage 7):

| ₹ per tonne collected | Pessimistic | **Base** | Optimistic | Tag |
|---|---|---|---|---|
| Farmer payment | 6,000 (₹1.50/sheath) | **4,800 (₹1.20)** | 4,000 (₹1.00) | FACT-range [S13] / ASSUMPTION |
| Sorting & collection | 1,750 | **1,000** | 600 | ESTIMATE |
| Loading | 400 | **300** | 200 | ASSUMPTION |
| Transport (14-ft truck) | 2,000 | **1,125** | 625 | ESTIMATE [S52] |
| Overhead | 800 | **500** | 300 | ASSUMPTION |
| **Total cost** | 10,950 | **7,725** | 5,725 | |
| Rejects | 20% | **10%** | 5% | HYPOTHESIS |
| Selling price | ₹2.00/sheath | **₹2.50** | ₹3.00 | FACT-range [S14] / ASSUMPTION post-FDA |
| **Revenue** | 6,400 | **9,000** | 11,400 | |
| **Margin** | **–4,550** | **+1,275 (₹0.32/sheath)** | **+5,675** | |
| Break-even (₹20k/month fixed, base) | never | **~16 t ≈ 63,000 A-sheaths/month** | ~3 t | ESTIMATE |

**Combined stream** (A to plates, B/C to fodder at ₹5/kg): base **+₹985/t collected (₹0.25/sheath)**, break-even ~20 t/month.

**What moves margin most:** sheath selling price (±20% → ±₹1,800/t), then farmer price (±₹960/t), then truck fill, rejects and sorting labour (₹200–280/t each). **Fodder is best run as a shredding service** (~₹2/kg fee): about +₹500/t, with no working capital. **Working capital** is small: ~₹4,600 per tonne/month of volume.

---

## 5. Who we partner with and who we sell to

| Type | Named public examples (verify before contacting) | Role |
|---|---|---|
| Areca plate units | **Sri Agro Foods and Products** (Chikkaballapur; KVIC PMEGP unit), **Navami Enterprises** (Tumakuru), **Greense Eco Organic Foods** (Tumakuru/Bengaluru) [S84] | **Buyers** of Grade A sheaths |
| Raw sheath trader | **Abe Traders** (Tumakuru) [S84] | Possible partner or competitor |
| Research / extension | **ICAR-NIANP** (Bengaluru, sheath fodder) [S66]; **UAS Bangalore**; KVKs (Tumakuru, Chikkaballapur) | Technical partners; farmer introductions |
| Equipment access | **Krushi Yantra Dhaare** custom-hire centres (~164, SKDRDP) [S56]; SMAM subsidy 50–80% [S98] | Shredder hire or subsidised purchase |
| Fodder buyers | Dairy households; milk societies in the BAMUL, KOMUL and TUMUL areas; gaushalas; drought fodder banks (paddy stubble procured at ~₹6,000/t [S88]) | **Buyers** of shredded fodder or shredding service |
| Backup buyers | Cocopeat units: **SMC Impex** (Tiptur), **Sphere Exim / Elite Agri Tech** (Turuvekere), **Coco House India** (Nagamangala) [S82]; briquette supplier (Magadi) [S68] | Husk and cob buyers |
| Larger ecosystem | **Farm Watt Innovations** (biomass hubs, ₹32.5 cr raised) [S80]; **Carbon Masters** (Bengaluru) [S80] | Future partners for low-grade residues |

---

## 6. The 7-day action plan

| Day | Do | Cost (₹, ESTIMATE) |
|---|---|---|
| 1 | Call 3 plate units (price per grade post-FDA, monthly need, rejects, terms), ICAR-NIANP and a KVK; buy a moisture meter and scale | 4,000–8,000 |
| 2 | Pick the cluster where a unit says "yes at ₹X"; get 3 vehicle quotes; prepare a Kannada one-pager and the log sheet | ~200 |
| 3 | Visit the plate unit (learn its sorting, photograph good and bad sheaths); visit 3–5 farms; shortlist 2 | 1,200–1,700 |
| 4 | On 1 marked acre: count, grade, weigh (50 per grade), take moisture readings and photos; agree prices; flatten and bundle Grade A | 2,400 |
| 5 | Load test; pay the farmer by UPI; deliver Grade A; record the unit's rejects and reasons; time every step | 2,500–6,000 (mostly recovered) |
| 6 | Shred 100–250 kg of B/C (borrowed or hired cutter); give 50 kg trial bags to 3–5 dairy households; ask willingness to pay | 1,000–1,500 |
| 7 | Put real numbers into the Stage 7 model; check the kill criteria; plan week 2 | 0 |

**Total ≈ ₹15,000–25,000.**

---

## 7. Minimum software for the pilot, and the "not now" list

- **Week 1:** Google Sheet (Farms, Listings, Quality checks, Trips, Deliveries, Payments, Fodder trials) + WhatsApp + UPI + phone camera.
- **Weeks 2–4 (ops-only app on the existing Expo + Supabase scaffold):** OTP login; farm and farmer registration with consent; picture-tap listing; grading checklist → auto A/B/C with override reason; trip, delivery and reject recording; payment refs; margin view; offline-first; Kannada + English.
- **Day-1 "AI":** photo-based waste suggestion (human confirms), rule-based grading, batch reports, margin calculator, read-only data assistant.
- **After a season of data:** quantity, quality and price prediction; a trained image grader; route optimisation; anomaly detection.
- **Not now:** farmer self-service app, driver app, buyer portals, in-app payments, bidding, forecasting, carbon/ESG products, other crops' screens, Hindi and voice, IoT meters.

**Seasons, weather, transport records and payments (added 12 Oct):**
- **Season plan:**
  - Pilot now, on dry days only (October is the wettest, most flood-prone time [S99]).
  - Scale in the **December–May dry season**.
  - Fodder peaks **March–May**.
  - The **June–September** monsoon is for building software and contracts, plus backup wastes: sugarcane trash from mid-July [S102], maize cobs September–November.
- **Weather module:** a weather snapshot on every listing, pickup and trip; a pickup go/no-go rule; drying advice to farmers; mould and fire alerts. Sources: IMD API, KSNDMC hobli stations, and a commercial forecast API.
- **Transport module:**
  - Vehicle and driver records with document expiry (RC, insurance, fitness, permit, PUC, licence).
  - Measured load capacity per material ("vehicle knowledge").
  - GPS trail during trips, with consent.
  - A **count at every hand-over** (farm → truck → buyer).
  - An automatic trip report.
- **Logs:** an append-only event diary with photo fingerprints, plus daily and weekly reconciliation.
- **Payments & deadlines:**
  - Farmer paid by UPI **within 2 h of pickup**.
  - Labour paid the same day.
  - Transporter paid **within 48 h of delivery**, keeping MSME ≤45-day and TDS 194C(6) rules [S106, S107].
  - Buyer invoiced at delivery, with reminders.
  - Every job is a task with an owner and a due time.
- Details: `11_seasons_weather/` and `10_software_foundation/operations_modules.md`.

**How the chain works today, and where we fit (added 12 Oct; Stage 12):**
- **South (Karnataka):** small, informal, cash-and-phone trades, with grading done only at the factory.
- **North (Haryana/Punjab):** a large, policy-driven paddy-straw system, built on ₹1,000/acre incentives [S112], balers, aggregators, and CBG and power-plant buyers [S116, S118].
- **Shared limitations:**
  - scattered small farms [S124];
  - tight windows (about 3 weeks in the north [S122]);
  - machine shortages [S111];
  - storage fires and 15–25% losses [S109];
  - quality rejections [S116];
  - late incentive payments [S113];
  - policy-driven, shock-prone demand [S63, S119];
  - no reliable data [S117].
- **Our answer** is an execution layer that works the same in every region: grading at the farm, a count at every hand-over, GPS trips, weather-aware pickups, payment within hours, and clean logs. For the north we add machine booking, storage depots and scheme-proof reports.
- **Scale plan:** Karnataka pilot now → north go/no-go after January 2027 → preparation February–September → first Haryana cluster in October–November 2027.
- Details: `12_current_system_gaps/`.

---

## 8. Top risks, kill criteria and open questions

**Top risks** (and the cheap check for each):
1. Plate units pay too little after the FDA alert (check: Day 1 calls).
2. Too few Grade A sheaths per acre (check: Day 4 count).
3. Our grading doesn't match the unit's (check: Day 5 rejects).
4. Farmers or unit agents undercut us (check: Day 3–4 conversations).
5. Cattle owners reject sheath fodder (check: Day 6 trial).

**Kill criteria** (switch if any holds after week 1 or 3 loads):
- Landed price below ₹1.80 per Grade A sheath, or no buyer within 50 km.
- Grade A share below 30%, or fewer than ~200 sheaths per acre per month.
- Farmers need more than ₹1.80 per A sheath.
- Unit rejects on our "A" stay above 20%.
- Delivered cost above 90% of price on 3 trips.
- Drop fodder if fewer than 2 of 5 households would buy it.

**Key open questions:**
- Current post-FDA sheath price.
- Plates per sheath.
- Real sheaths per acre and grade mix in dry-zone gardens.
- Sheath weight.
- Fodder willingness to pay and shredding cost.
- Bengaluru mulch prices.
- GST classification of raw sheath.
- KSPCB category for shredding and pressing.
- District-level 2023-24 crop data, which could not be retrieved.

---

## 9. Glossary (simple explanations)

| Term | Meaning |
|---|---|
| **Agricultural waste / crop residue** | Plant parts left after the main crop is harvested (straw, stalks, leaves, husks). |
| **Field waste vs processing waste** | Field waste stays on the farm (straw, sheaths). Processing waste piles up at a mill or yard (husk, bagasse, cobs at a sheller). |
| **Residue-to-product ratio (RPR)** | Tonnes of waste per tonne of crop harvested. |
| **Total → collectable → available → economic** | Total made → what can physically be picked up → what nobody else uses → what is worth collecting at today's prices. Only the last one is sellable supply. |
| **Areca leaf sheath** | The broad, stiff base of an areca palm leaf that falls off naturally; pressed into plates. |
| **Arecoline** | A natural alkaloid in areca; the reason the US FDA blocked areca-leaf plates. |
| **Import Alert (FDA)** | A US notice that lets border officials detain a product without inspecting it. |
| **Grade A/B/C** | Our quality classes, based on moisture, mould, size, damage and cleanliness. |
| **Moisture %** | Share of an item's weight that is water; high moisture means rot, mould and paying to move water. |
| **Bulk density** | Weight per cubic metre; decides whether a truck fills up by weight or by space. |
| **Payload** | How much weight a vehicle actually carries on a trip. |
| **Baling** | Pressing loose straw or trash into compact blocks to fit more in a truck. |
| **Back-haul** | Carrying a paid load on a truck's return trip instead of driving back empty. |
| **Delivered cost** | Everything it costs to get one tonne to the buyer (farmer price, labour, transport, losses, overhead). |
| **Gross margin** | Selling price minus delivered cost, before fixed costs. |
| **Fixed costs** | Monthly costs that don't change with volume (phone, a helper's salary, tools). |
| **Break-even volume** | How much we must sell each month for margins to cover fixed costs. |
| **Working capital** | Money stuck in the business: paid out to farmers, but not yet received from buyers. |
| **Sensitivity analysis** | Changing one input (e.g., price ±20%) to see how much the result moves. |
| **Pessimistic / base / optimistic** | Bad-case, middle-case and good-case sets of assumptions. |
| **Buy & resell / coordination fee / partnership** | Three business models: own the goods; charge a service fee while the farmer sells directly; or share a processor's profit. |
| **TMR (total mixed ration)** | Cattle feed that mixes roughage (like shredded sheath) with concentrate. |
| **Dry matter (DM)** | What's left of feed after removing water; used to measure fodder supply. |
| **Roughage / dry fodder** | Fibrous cattle feed such as straw or hay. |
| **Cocopeat / coir pith** | The spongy powder left after coir fibre is taken from coconut husk; used as a growing medium. |
| **EC (electrical conductivity)** | A measure of salt content; cocopeat buyers want it low. |
| **Mulch** | Material spread on soil to keep moisture in and weeds down. |
| **Briquettes / pellets** | Compressed biomass blocks used as boiler fuel. |
| **CBG (compressed biogas)** | Purified biogas compressed like CNG; made from residues and manure. |
| **FPO** | Farmer Producer Organisation: a farmer-owned company or co-operative. |
| **CHSC / Krushi Yantra Dhaare** | Karnataka's custom-hire centres that rent farm machines. |
| **SMAM** | Central scheme that subsidises farm machinery (50% for farmers, 80% for group hiring centres). |
| **PMEGP** | Central scheme giving credit-linked subsidies to new micro-enterprises. |
| **KVK** | Krishi Vigyan Kendra: a district farm science centre that trains farmers. |
| **ICAR-NIANP** | ICAR's National Institute of Animal Nutrition and Physiology, Bengaluru. |
| **KSPCB** | Karnataka State Pollution Control Board. |
| **White / Green category** | Pollution-board classes; white units are lowest-polluting and just inform the board, green units need simple consent. |
| **Consent to Establish / Operate** | Pollution-board permissions before building and before running a unit. |
| **FCO** | Fertiliser (Control) Order: rules for selling fertilisers, including compost. |
| **BIS / IS standard** | Bureau of Indian Standards and its numbered standards (e.g., IS 17739 for coir pith). |
| **GST, HSN code** | Goods & Services Tax, and the code that decides an item's tax rate. |
| **E-way bill** | Online document needed to move goods worth over ₹50,000. |
| **Udyam** | Free MSME registration for small businesses. |
| **UPI** | India's instant mobile payment system. |
| **OTP** | One-time password sent by SMS for login. |
| **DPDP Act** | India's Digital Personal Data Protection Act: rules on collecting personal data with consent. |
| **Traceability** | Being able to show where a product came from (farm → batch → delivery). |
| **ESG** | Environmental, Social and Governance reporting by companies. |
| **Taxonomy** | A structured list of categories with codes. |
| **Zero-shot image classification** | Using a general AI model to label photos without training it on our own photos. |
| **Rule-based grading** | Grades computed from fixed if-then rules, not AI. |
| **Offline-first** | An app that works without internet and syncs later. |
| **Row-level security** | Database rules so each user sees only their own rows. |
| **Geofence** | An invisible circle around a farm or factory on the map; the app notes when a vehicle enters or leaves it. |
| **Chain of custody / hand-over count** | Counting the goods every time they change hands, so nothing goes missing unnoticed. |
| **Proof of delivery (POD)** | The buyer's confirmation (count, OTP or signature, photo) that goods arrived. |
| **Ledger** | A running record of who owes whom and what has been paid. |
| **SLA / due time** | The agreed deadline for a task (e.g., pay the farmer within 2 hours). |
| **TDS (194C)** | Tax deducted at source on contractor/transport payments; small transporters (≤10 vehicles) can be exempt with a PAN declaration. |
| **MSMED Act 45-day rule** | Buyers must pay registered micro/small enterprises within the agreed time (max 45 days). |
| **Ex-situ / in-situ** | Ex-situ: removing straw from the field (baling) for use elsewhere. In-situ: mixing it back into the soil. |
| **Aggregator** | A business that collects waste from many farms, stores it and supplies it to industry. |
| **CHC (custom hiring centre)** | A centre that rents farm machines such as balers. |
| **Co-firing** | Burning biomass pellets together with coal in power plants. |
| **Region settings / configuration** | Storing what differs by place (crop, language, season, rules) as data, so one app works everywhere. |
| **Monsoon (SW / NE)** | South-west monsoon June–September (main rains); north-east monsoon October–December. |
