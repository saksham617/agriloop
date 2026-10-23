# Stage 2 — Waste categorisation system (the foundation for the software)

*Research date: 12 Oct 2026. Tags: FACT / ESTIMATE / ASSUMPTION / HYPOTHESIS. Source IDs → `../SOURCES.md`.*

---

## 1. Plain-language summary

We need a "menu" of waste that works for two very different people:

- A **farmer** who may not read English should be able to open the app, **tap a picture** of his crop, **tap a picture** of the waste, and **tap a picture** of how it is lying (loose pile, bundles, bags). Three taps. No typing.
- A **factory (processor)** should be able to say "I want **Grade A areca sheaths, dry, at least 30 cm wide**" and get exactly that, with no phone calls back and forth.

To do this we use a **tree** (Crop → Waste type → Form → Condition), give every leaf of the tree a **code** (like `ARECA.SHEATH.BUNDLED.DRY`), and attach a small set of **quality checks** that a farmer or driver can do with **eyes, a ₹2,000–5,000 moisture meter and a hanging scale**. Those checks turn into **Grade A / B / C**.

Two important real-world points:

1. **Areca sheaths are traded by count (per piece), not by weight.** Plate units pay "₹2–3 per sheath" [S14]. So for areca, our main unit is *pieces*, with weight as a secondary check. Most other wastes are traded by weight or by "load".
2. **There is no official Indian grading standard for raw areca sheaths or crop residues like cane trash.** Grades below are our own, built from what buyers say they reject (torn, mouldy, dirty, small). They must be confirmed with 2–3 real buyers (HYPOTHESIS).

---

## 2. Category tree

Level 1 **Crop** → Level 2 **Waste type (plant part)** → Level 3 **Form** → Level 4 **Condition**.

Only crops/wastes shortlisted in Stage 1 are included (lead + backups). Excluded wastes (ragi straw, bagasse, coffee husk) are left out on purpose so the farmer menu stays short.

```
ARECA (Arecanut)
 ├─ SHEATH (fallen leaf sheath)        ← LEAD
 │    ├─ LOOSE      ─ DRY / WET
 │    ├─ BUNDLED    ─ DRY / WET        (tied stacks, e.g. 25/50/100 pieces)
 │    └─ FLATTENED  ─ DRY              (pressed flat & stacked — best for plate units)
 ├─ HUSK (nut husk from dehusking)
 │    └─ LOOSE ─ DRY / WET
 └─ FROND (leaf blade without sheath)
      └─ LOOSE ─ DRY / WET
COCONUT
 ├─ HUSK        ─ LOOSE / BAGGED ─ DRY / WET
 ├─ FROND       ─ WHOLE / CHOPPED ─ DRY / GREEN
 ├─ SHELL       ─ LOOSE / BAGGED ─ DRY
 └─ SPATHE_BUNCH (spathes, empty bunches) ─ LOOSE ─ DRY
SUGARCANE
 ├─ TRASH (dry leaves)  ─ LOOSE / BALED / CHOPPED ─ DRY / WET
 └─ TOPS (green tops)   ─ LOOSE ─ GREEN            (usually fodder — flagged)
MAIZE
 ├─ COB (de-grained)    ─ LOOSE / BAGGED ─ DRY / WET
 ├─ HUSK (cob sheath)   ─ LOOSE ─ DRY
 └─ STOVER (stalks)     ─ LOOSE / BALED / CHOPPED ─ DRY / GREEN (fodder — flagged)
PADDY
 └─ STRAW               ─ LOOSE / BALED / CHOPPED ─ DRY / WET (fodder — paid input)
GROUNDNUT
 └─ SHELL               ─ LOOSE / BAGGED ─ DRY
BANANA
 └─ PSEUDOSTEM          ─ WHOLE / CHOPPED ─ FRESH
```

Each code is `CROP.WASTE.FORM.CONDITION`, e.g. `ARECA.SHEATH.FLATTENED.DRY`, `SUGARCANE.TRASH.BALED.DRY`. The full machine-readable tree is in `taxonomy.json` with Kannada/Hindi labels, default units, typical weights and flags.

**Why "Condition" is its own level:** wet vs dry changes the price, the weight per truck and the rot risk more than anything else. A farmer can judge "wet or dry" by touch; the app then asks for a moisture reading only when the listing is about to be picked up.

**Fodder flag:** STOVER, TOPS and PADDY.STRAW carry `"fodder_competition": true`. The app should show a gentle note ("This is usually cattle feed") and the ops team should only buy them deliberately — this protects us from accidentally pulling fodder away from local dairy.

---

## 3. Quality parameters and how to measure them cheaply

| Parameter | Why it matters | Cheap field method | Tool & approx. cost | Tag |
|---|---|---|---|---|
| **Moisture %** | Wet material moulds, rots, catches fire in piles (heating), weighs more (we pay to move water) | Pin-type moisture meter for sheaths/husk; for straw/trash a hay/grain meter; fallback: **squeeze/snap test** (dry trash snaps and crackles; damp bends) and **oven-dry test** (weigh 1 kg, sun-dry 2 days, re-weigh) | Grain/hay meters on Indian marketplaces **₹3,000–9,500**; an imported hay-specific tester ~**₹26,600** [S46]. Pin-type wood meters are typically cheaper (ASSUMPTION ₹1,000–3,000). Calibration for biomass is uncertain → check against sun-dry test | FACT (prices, marketplace signal) / HYPOTHESIS (accuracy) |
| **Mould / fungus** | Mouldy sheaths can't be used for food plates; mould in substrate ruins mushroom crops | **Visual**: black/white/green spots, powdery patches; **smell** (musty) | Eyes + phone photo | HYPOTHESIS (rule built from buyer practice) |
| **Physical damage (sheaths)** | Torn/split/holed sheaths give fewer or no plates | Visual: tears, splits, insect holes, brittle edges | Eyes | HYPOTHESIS |
| **Size (sheaths)** | Bigger flat area → bigger plates (10–12") which sell for more | Measure **width of the flat blade** with a marked stick/tape | Tape ₹50 | ASSUMPTION thresholds (see grading) |
| **Contamination** | Soil, stones, plastic, twine increase weight, damage machines, contaminate compost | Visual check; **shake test** (shake a sample over a sheet, look at what falls); count plastic pieces | Tarpaulin sheet | HYPOTHESIS |
| **Age / freshness** | Old sheaths go brittle/black; old trash partly rotted | Ask "when did it fall/harvest?" + colour + brittleness (bend test) | — | HYPOTHESIS |
| **Colour** | Buyer preference (light tan sheaths look best on plates); dark = old/mouldy/wet | Photo against a reference card | Printed colour card ₹20 | HYPOTHESIS |
| **Particle size** (chopped trash, cocopeat, cobs) | Substrate/briquette machines need a range | Hand sieve or "fist test" | Sieve ₹300–600 (ASSUMPTION) | ASSUMPTION |
| **Ash / silica** | Matters for fuel (briquettes/boilers): paddy straw & husk are high-silica, bad for boilers | Lab only (proximate analysis) | Lab test ₹1,000–3,000 per sample (ASSUMPTION) | Only later, for fuel buyers |
| **EC (salt) for cocopeat** | Cocopeat buyers require low EC (washed) | EC meter / lab | EC pen ₹1,500–4,000 (ASSUMPTION) | FACT: BIS IS 17739:2024 now includes pH and EC test methods for raw coir pith [S45] |
| **Weight** | Payment & truck planning | Hanging scale (50–100 kg) for bundles; weighbridge for loads | Hanging scale ~₹800–2,000 (ASSUMPTION); public weighbridge ₹50–150 per weighing (ASSUMPTION) | ASSUMPTION |

---

## 4. Grading rules (A / B / C)

Grades are designed so a **driver or farmer can grade with eyes + meter in under 5 minutes per lot**. Full table in `quality_grading.csv`.

### 4.1 Areca sheath (lead)

| Grade | Rule (all must be true) | What it's for | Price logic |
|---|---|---|---|
| **A** | Dry (moisture ≤ 15%, or snaps/rustles); **no** visible mould; no tears/holes in the flat blade; flat-blade width **≥ 30 cm**; light tan/brown colour; clean (no soil caked on) | 10–12" plates, deep bowls (highest value) | Full price per piece |
| **B** | Dry (≤ 20%); no mould; small edge tears OK; width **20–30 cm**; colour may be darker | 6–8" plates, small bowls, trays | ~50–70% of A price (HYPOTHESIS) |
| **C** | Any of: mouldy, badly torn, very small, wet (>20%) and can't be dried, very dark/black | **Not for plates** → mulch, compost, fuel | ₹0 or token price; better left with farmer or sent to compost |

Thresholds (15%/20% moisture, 30 cm/20 cm width) are **ASSUMPTIONS** based on the logic that a 10-inch (25 cm) plate needs a flat area a bit larger than the plate. **Confirm with 2–3 plate units in week 1** — this is the single most important grading test.

### 4.2 Coconut husk
- **A:** dry (≤ 20%), whole husks, from mature nuts (brown), no soil/plastic → coir fibre/cocopeat units.
- **B:** partially dry or broken husks, slight soil → cocopeat/pith only.
- **C:** rotten, mixed with garbage → compost/fuel.

### 4.3 Sugarcane trash (and paddy straw used as mushroom substrate)
- **A:** dry (≤ 15%), golden/brown, no mould, no soil, low green-leaf share → mushroom substrate mix, mulch, bedding.
- **B:** dry (≤ 20%), some soil or partly weathered, darker → mulch, compost feedstock.
- **C:** wet/rotting, mouldy, heavy soil → compost only.

Mushroom growers are strict about mould and pesticides; quality must be checked with the actual grower (HYPOTHESIS; UAS studies show paddy straw and paddy+cane trash are good substrates [S31, S32]).

### 4.4 Maize cob / groundnut shell (fuel use)
- **A:** dry (≤ 12–15%), clean, no soil/stones → boiler/briquette.
- **B:** 15–25% moisture or some dirt → needs drying.
- **C:** mouldy/wet/contaminated → reject.

---

## 5. Units and conversions

Farmers count in **pieces, bundles, bags, trolley loads, acres**. Buyers count in **pieces (areca)** or **tonnes (everything else)**. The app must do the conversion and **always record both the farmer's estimate and the measured actual**.

| Material | Farmer unit | Buyer unit | Conversion (typical) | Tag |
|---|---|---|---|---|
| Areca sheath | pieces; bundle of 25/50/100 | **pieces** (by grade) | ~0.2–0.3 kg per dry sheath | ASSUMPTION — weigh 50 sheaths in week 1 |
| Areca sheath (supply) | "acres of areca" | pieces/month | ~10 sheaths/palm/yr [S13]; ~1,100–1,600 palms/ha → **~4,500–6,500 sheaths/acre/yr** (≈ 375–540 per month) | ESTIMATE: 1,100–1,600 palms/ha ÷ 2.47 acres/ha × 10 |
| Coconut husk | per 1,000 husks; per tractor load | tonnes | dry husk ~0.4–0.5 kg each (heaviest dry husks in a Philippine survey ≈ 0.46 kg) [S47] → **1,000 husks ≈ 0.4–0.5 t** | ESTIMATE / FACT (non-Indian) |
| Coconut frond | per frond; bundle | tonnes | ~3–5 kg dry per frond incl. petiole | ASSUMPTION |
| Sugarcane trash | per acre; per trolley | tonnes | **5–10 t per ha (2–4 t per acre)** [S25, S26] | FACT |
| Loose straw/trash | trolley load | tonnes | loose rice straw ~13–18 kg/m³ (dry matter) [S48]; chopped ~57–60 kg/m³ [S48]; baled 60–200 kg/m³ depending on baler [S48] | FACT |
| Tractor trolley | "one load" | tonnes | Rated payload 2–5 t typical; for **loose** trash a trolley "fills" at maybe **0.5–1.5 t** because it runs out of volume first | ESTIMATE: ~10–20 m³ heaped × 30–70 kg/m³ |
| Maize cobs | bags / trolley | tonnes | bag ~25–40 kg (ASSUMPTION) | ASSUMPTION |
| Paddy straw | "soodi" (small bundle); load | tonnes / kg | soodi price ₹40–60 [S30]; soodi weight unknown (ASSUMPTION 8–15 kg) | FACT price / ASSUMPTION weight |

**Key lesson:** for loose bulky waste, the truck fills up by **volume** long before it reaches its **weight** limit. That is why baling (pressing into blocks) matters so much (Stage 3).

---

## 6. Existing standards and buyer specifications

| Item | Standard / spec found | Status | Tag |
|---|---|---|---|
| Raw coir pith | **IS 17739:2024** (Raw Coir Pith), revised to add pH and EC test methods; voluntary certification | Published | FACT [S45] |
| Coir pith blocks (cocopeat) | BIS draft specification for coir pith blocks (2024 draft) | Draft | FACT [S45] |
| Plates/bowls from agri by-products (incl. leaf plates) | **IS 18267** "Food serving utensils made from agri by-products" — a first-revision draft was out for comments | Draft revision; areca coverage unconfirmed | FACT [S49] |
| Compost / vermicompost | **Fertiliser (Control) Order 1985** schedules: compost moisture ≤ 25%, organic carbon ≥ 12%, C:N < 20, pH 6–8; vermicompost organic C ≥ 18% (per secondary copies) | In force (sale of compost as fertiliser needs FCO compliance) | FACT (secondary) [S50] — verify on official FCO text |
| Raw areca sheath | **None found.** Plate units grade manually (wash, scrub, select) [S51] | — | Open question |
| Sugarcane trash / straw as substrate or mulch | **None found** (buyer-specific) | — | Open question |
| Briquettes/pellets | BIS has biomass fuel standards (not checked in this stage) | — | Open question (check in Stage 4/8 only if fuel is chosen) |

---

## 7. What a photo can and cannot tell us (for AI later)

| Signal | From a photo? | Notes |
|---|---|---|
| **Crop & waste type** (areca sheath vs coconut frond vs cane trash vs maize cob) | **Yes – reliable** | Very distinct shapes/textures. Good first AI feature (with farmer confirmation). |
| **Form** (loose, bundled, baled, bagged) | **Yes – reliable** | |
| **Approximate count/volume** | **Partly** | Bundles can be counted; loose piles only roughly (needs a reference object, e.g. a person or a 1 m stick in the photo). |
| **Visible mould, blackening, tears, holes** | **Yes – fairly reliable up close** | Needs close-up photos of a few samples; overview photos hide defects. |
| **Colour / age** | **Partly** | Lighting changes colour; use a reference card in frame. |
| **Size (sheath width)** | **Partly** | Only with a reference object (tape, A4 sheet). |
| **Soil/stone contamination** | **Partly** | Surface only; hidden stones in piles not visible. |
| **Moisture %** | **No** | Needs meter or dry test. Photo can only flag "obviously wet" (dark, shiny). |
| **Weight** | **No** | Needs scale/weighbridge. |
| **EC, ash, silica, pesticide residue** | **No** | Lab only. |

**Rule for the app:** photo → *suggest* category and visible defects → **human confirms**; anything numeric (moisture, weight) is **measured and typed in** (or read via Bluetooth later).

---

## 8. What this means for us (plain language)

- The farmer's screen can be **three picture taps** (crop → waste → form) plus "how many / roughly how much" using pictures of bundles or trolleys. That's realistic for non-English users.
- For areca sheaths we **count pieces and sort into A/B/C** — this mirrors how plate units already buy. Our value: arriving with **pre-sorted, dry, counted** sheaths so the factory doesn't waste labour sorting rejects.
- We need just **three tools** in week 1: a **moisture meter** (₹3,000–9,500), a **hanging scale** (~₹1,000–2,000, ASSUMPTION), and a **tape/marked stick**. Total < ₹12,000.
- **No official grade exists** for raw sheaths or cane trash. Our grades are a guess until 2–3 buyers confirm them. That confirmation is a week-1 task.

---

## 9. Open questions
1. What exact size/defect rules do Bengaluru-area plate units use to accept or reject sheaths? (Ask 2–3 units.)
2. Average weight of a dry areca sheath, and % plate-grade in a typical dry-zone farm.
3. Does a cheap pin-type meter give usable readings on sheaths/trash? (Calibrate vs sun-dry test.)
4. Is IS 18267 revision final, and does it cover areca plates? Do domestic buyers ask for it?
5. Mushroom growers' acceptance rules for cane trash vs paddy straw (pesticide history, mould).
6. Weight of a "soodi" and of a typical tractor-trolley of loose cane trash near Mandya.
