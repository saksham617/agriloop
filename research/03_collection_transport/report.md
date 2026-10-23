# Stage 3 — Collection and transport, and how to cut costs

*Research date: 12 Oct 2026. Tags: FACT / ESTIMATE / ASSUMPTION / HYPOTHESIS. Source IDs → `../SOURCES.md`. Full model → `cost_model.csv` (45 rows: 5 material set-ups × 3 distances × 3 scenarios).*

---

## 1. Plain-language summary

- **Moving waste is mostly paying for air and labour.** Crop waste is light and fluffy. A truck fills up by **space** long before it reaches its **weight** limit. So the cost per tonne depends mostly on **how tightly you pack it** (bundling, flattening, baling) and **how full every trip is**.
- **Hired vehicles near Bengaluru cost roughly ₹25–30 per km** (small pickup, Tata Ace class) based on Porter's published outstation fares, and more for a 14-ft/407 truck (our assumption ~₹50/km, needs quotes).
- **With today's assumptions, simply buying raw waste and reselling it gives a thin margin** — in the base case roughly **₹100–1,250 per tonne at 20–50 km**, and **negative at 100 km** for every material. That is an important, honest result: **raw-waste trading only works if trips are short, loads are full, and rejects are low.** Our software should attack exactly those three things.
- **Areca sheaths come out best**: they have a real price (₹2–3.20 per sheath delivered [S14]) and pack reasonably when flattened and bundled. **Loose sugarcane trash loses money at every distance in the base case**; it only works if **baled**.
- **Keep the radius small.** For the pilot, collect within **~20–50 km** of the buyer, not of Bengaluru city.

---

## 2. How each shortlisted waste is collected today

| Waste | Current practice | Who does it | Labour | Tag |
|---|---|---|---|---|
| Areca sheath | Fallen sheaths picked up by hand; some farmers stack/dry them for plate units; others burn them as fuel. Plate units or their agents collect in bundles; units then soak, scrub and sort [S51] | Farm family / farm workers; agents of plate units | Light, piecemeal | FACT (practice) / HYPOTHESIS (share collected) |
| Coconut husk | Husk piles up where nuts are dehusked (farm or trader yard); some goes to coir units, most burned as fuel (Tumkur, 2011) [S20] | Dehusking labour, traders | Heaped already | FACT (OLD) |
| Sugarcane trash | Left in field after harvest and usually burned; handling seen as laborious [S25, S26] | Nobody (that's the problem) | Raking/heaping needed | FACT |
| Maize cob | Accumulates at mobile/stationary shellers; taken by fuel buyers (HYPOTHESIS) | Sheller operators | Heaped already | HYPOTHESIS |

**Equipment access:** Karnataka runs hobli-level **Custom Hire Service Centres ("Krushi Yantra Dhaare")**, ~164 centres started from 2014, many operated by SKDRDP [S56]. A 2025 evaluation found **inadequate machinery availability** and low awareness [S56]. Maize farmers in Shivamogga saved ~₹2,928/acre (15.7%) using CHSCs vs private hire [S57]. **No published baler hire rate was found** → open question (ask nearest CHSC).

**Balers:** tractor balers in India cost roughly **₹2.5–18 lakh** [S58] → we will **not** buy. Hand-operated box balers (wooden box + lever) are a known low-cost design that makes 10–50 kg bales [S59]; no Indian price found (could be built locally — HYPOTHESIS ₹10,000–25,000).

---

## 3. Vehicles near Bengaluru

| Vehicle | Rated payload | Rough deck volume (heaped) | Hire cost basis | Best for | Tag |
|---|---|---|---|---|---|
| **Tata Ace / small pickup** | ~750 kg [S52] | ~4–6 m³ | Porter Bengaluru: base from ₹230 (city); Ramanagara (48 km) from **₹1,300**; Mysuru (143 km) from **₹4,200** → **~₹27–29/km** of one-way distance; helper +₹150 [S52] | Sheath bundles, small lots, 1–2 farms | FACT (fares) / ESTIMATE (per km) |
| **14-ft / Tata 407-class truck** | ~2–3.5 t | ~12–20 m³ with side frames | Porter 14-ft from **₹1,100** local, outstation up to 300 km [S52]; modelled at **~₹42–60/km**, min ₹1,500–2,000 | Main pilot vehicle for bulky waste | FACT (base) / ASSUMPTION (per km) |
| **Tractor + trolley** | 2–5 t rated (trolleys sold 2–10 t) [S60] | ~10–15 m³ heaped | Trringo (Mahindra) Karnataka ~₹400–700/hr (older) [S53]; modelled ₹600–900/hr, 18 km/h | Field-to-roadside, ≤ 20–30 km; slow | FACT (old) / ASSUMPTION |
| **10-wheeler / 20-ft+ truck** | 10–16 t | 30–45 m³ | FTL ~₹45/km for large trucks from Bengaluru (marketplace) [S61] | Only later at scale | Signal |

Fuel context: diesel ~**₹98.8/litre** in Bengaluru (Sep 2026) [S62] — hire rates move with it.

**Weight vs volume — worked example (ESTIMATE):** a 14-ft truck with ~16 m³ of space carrying loose cane trash at ~50 kg/m³ = **~0.8 t**, even though it is rated for ~3 t. The same truck carrying bales at ~150 kg/m³ = **~2.4 t**. Baling triples the useful load. (Densities: loose rice straw 13–18 kg/m³ dry matter, chopped 57–60 kg/m³, bales 60–200 kg/m³ [S48].)

---

## 4. Loading, unloading, storage

- **Labour rate:** rural wage floor in Karnataka is **₹382/day** under the new VB-G RAM G Act (₹370 under MGNREGA 2025-26) [S55]. Actual farm labour near Bengaluru is higher — **ASSUMPTION ₹600–800/day** (verify in villages).
- **Loading time (ASSUMPTION):** bundles/bales: 2 workers ~1 hr per tonne; loose trash: 2–3 hrs per tonne.
- **Storage:**
  - **Areca sheaths** must stay **dry and shaded** — damp sheaths mould and become Grade C (HYPOTHESIS). A covered shed or tarpaulin stack on pallets. Low fire risk if kept away from cooking fires, but still combustible.
  - **Cane trash / straw** — open stacks under tarpaulin; **high fire risk**; rots if rained on. Typical dry-matter loss in stored biomass is a few % per month if dry, much more if wet (HYPOTHESIS; no local source found).
  - **Husk** — piles can stay outdoors but absorb water, adding weight we pay to move.
- **Best practice for the pilot: no storage.** Go **farm → buyer directly** in one trip, booked only when a full load is confirmed.

---

## 5. Cost-reduction levers (where our profit should come from)

| Lever | What it means | Expected effect (ESTIMATE from model) |
|---|---|---|
| **Pack tighter** | Flatten + tie sheaths in fixed bundles; bale trash | Loose → baled trash cuts transport/t by **~60%** (₹2,778 → ₹1,087/t at 50 km base) |
| **Full loads only** | Book the vehicle only when listed quantity ≥ 90% of vehicle capacity; combine 3–6 nearby farms in one route | Transport/t scales directly with payload — a half-full truck doubles cost/t |
| **Short radius** | Choose farms within 20–50 km of the *buyer* | Areca base margin: ₹1,250/t at 20 km vs **–₹972/t at 100 km** |
| **Fewer rejects** | Grade at farm (Stage 2 rules) so only A/B travel | Each 10% fewer rejects ≈ +₹900–1,000/t on areca (ESTIMATE: delivered cost ÷ (1–loss)) |
| **Back-haul** | Use the empty return (e.g., carry plates/compost back toward farms, or pick up a second material) | Can cut trip cost by up to ~30–50% if a paid return load exists (HYPOTHESIS) |
| **Pre-drying** | Ask farmers to sun-dry before pickup | Less water weight, less mould loss |
| **Collection points** | One village drop point where 5–10 farmers bring bundles | Cuts our labour and stops; farmer bears small walking cost |
| **Timing** | Pick up in dry months; avoid monsoon pickups for sheaths/trash | Lower rejects, less rot |

---

## 6. Delivered-cost-per-tonne model

### 6.1 Formula

```
Transport per tonne  = Trip cost ÷ Payload (t)
   Trip cost (pickup/truck) = max(minimum fare, rate_per_km × one-way km)
   Trip cost (tractor)      = hourly rate × (2 × km ÷ 18 km/h + 1.5 h loading/waiting)

Cost before losses   = Farmer price + Collection labour + Loading/unloading
                       + Storage + Our overhead + Transport per tonne

Delivered cost/t     = Cost before losses ÷ (1 − loss %)      ← we pay for what is lost/rejected
Gross margin/t       = Buyer price − Delivered cost/t
```

The model picks the cheapest vehicle per tonne for each case (tractor only up to 50 km). Every input and its tag is in the `tags` column of `cost_model.csv`. **Scenarios move all inputs together** (pessimistic = high cost + low price + high loss), so pessimistic is a *stress test*, not a likely outcome.

### 6.2 Key inputs (base case)

| Input | Areca sheath | Cane trash loose | Cane trash baled | Coconut husk | Maize cob | Tag |
|---|---|---|---|---|---|---|
| Farmer price ₹/t | 4,800 (₹1.20/sheath × 4,000) | 250 | 250 | 1,000 | 1,800 | FACT-old for areca [S13]; others ASSUMPTION |
| Collection ₹/t | 1,000 | 1,000 | 1,100 (incl. baler) | 400 | 200 | ESTIMATE/ASSUMPTION |
| Load/unload ₹/t | 300 | 400 | 200 | 300 | 250 | ASSUMPTION |
| Storage ₹/t | 150 | 200 | 150 | 150 | 150 | ASSUMPTION |
| Overhead ₹/t | 500 | 400 | 400 | 350 | 300 | ASSUMPTION |
| Payload, 14-ft truck (t) | 1.6 | 0.9 | 2.3 | 1.8 | 2.4 | ESTIMATE (volume-limited) |
| Loss % | 10 | 12 | 6 | 5 | 4 | HYPOTHESIS |
| Buyer price ₹/t | **10,000** (₹2.50/sheath) | 4,000 | 4,000 | 3,500 | 4,000 | FACT range for areca [S14]; others ASSUMPTION |

### 6.3 Results — delivered cost and gross margin, ₹ per tonne (base case)

| Material | 20 km cost | 20 km margin | 50 km cost | 50 km margin | 100 km cost | 100 km margin |
|---|---|---|---|---|---|---|
| **Areca sheath (bundled)** | 8,750 | **+1,250** | 9,236 | **+764** | 10,972 | –972 |
| Cane trash (loose) | 4,830 | –830 | 5,713 | –1,713 | 8,870 | –4,870 |
| Cane trash (baled) | 3,067 | +933 | 3,390 | +610 | 4,547 | –547 |
| Coconut husk (loose) | 3,368 | +132 | 3,778 | –278 | 5,240 | –1,740 |
| Maize cob (loose) | 3,594 | +406 | 3,898 | +102 | 4,983 | –983 |

### 6.4 Pessimistic and optimistic (₹/t gross margin)

| Material | 20 km P / O | 50 km P / O | 100 km P / O |
|---|---|---|---|
| Areca sheath | –6,188 / +6,774 | –7,438 / +6,511 | –11,188 / +5,589 |
| Cane trash loose | –5,417 / +2,340 | –7,500 / +1,809 | –13,750 / –53 |
| Cane trash baled | –1,790 / +3,144 | –2,407 / +2,897 | –4,259 / +2,031 |
| Coconut husk | –2,876 / +3,170 | –3,731 / +2,912 | –6,295 / +2,010 |
| Maize cob | –2,106 / +2,653 | –2,638 / +2,408 | –4,234 / +1,551 |

**Per sheath view (areca, base, 50 km):** delivered cost ≈ **₹2.31/sheath** vs buyer price ₹2.50 → margin ≈ **₹0.19/sheath**. Transport is only ~₹0.39/sheath; the **farmer price (₹1.20) and rejects (10%)** dominate. → Our biggest levers on areca are **grading accuracy and reject rate**, not just trucks.

---

## 7. What this means for us (plain language)

1. **Trading raw waste alone is a thin business.** In the base case we make ₹100–1,250 per tonne at short distances and lose money at 100 km. Don't plan a business that hauls waste far.
2. **Areca sheaths are the best raw-waste option** because the buyer price per tonne is 2–3× higher than for other wastes. Even so, a 10% reject rate wipes out most of the margin — **grading at the farm is the job.**
3. **Loose cane trash is a money-loser.** It only works baled — and we have no baler price yet. Keep it as a backup.
4. **Stay within ~50 km of the buyer.** Choose farms near an existing processor, not near our home.
5. **Fairness check:** in the base areca case the farmer gets ₹1.20 of every ₹2.50 (48%) — and gets paid for something they used to burn. Our margin should grow by cutting rejects, empty trips and waiting, **not** by lowering that ₹1.20.
6. Because raw-trade margins are thin, Stage 7 compares this "buy-resell" model with a **transport/coordination fee** and a **processor partnership** model.

---

## 8. Open questions
1. Real hire quotes for a 14-ft/407 truck from Tumakuru/Chikkaballapur villages (per trip at 20/50 km). **Get 3 quotes in week 1.**
2. How many flattened, bundled areca sheaths fit in a Tata Ace / 14-ft truck? (Load test.)
3. Baler hire rates and availability at nearest CHSC (Mandya for cane trash).
4. Real farm labour rate in target villages.
5. Do plate units pay for sheaths **delivered** or **at the farm gate**, and do they collect themselves?
6. Storage losses for sheaths over 1–3 months (mould rate).
