# Stage 7 — Unit economics of the top combinations

*Research date: 12 Oct 2026. Workbook: `unit_economics.xlsx` (sheets: README, Inputs, Detail, Summary, Combined_areca_stream, Sensitivity_C1a_base). CSV copies: `summary.csv`, `combined_areca_stream.csv`, `sensitivity_c1a_base.csv`. Every input in the `Inputs` sheet carries its tag and source. **Most inputs are ASSUMPTIONS or ESTIMATES** — the only FACT-based prices are the areca sheath price range [S13, S14] and the plate-unit margin [S70].*

---

## 1. Plain-language summary

- **Combination 1 — Grade A areca sheaths → plate units (buy & resell):** base case **+₹1,275 per tonne (~₹0.32 per sheath)**. To cover even modest running costs (₹20,000/month, not counting our own time) we'd need **~16 tonnes ≈ 63,000 Grade A sheaths a month**. That is the output of roughly **230–330 acres of areca**, i.e. **50–150 farms** (ESTIMATE). **So 1–2 farms is a test, not a business.**
- **The price the plate unit pays decides everything.** A 20% change in sheath selling price swings our margin by **₹1,800/t** — more than the whole base margin. Farmer price is next (₹960/t). Transport matters much less at 30 km.
- **Combination 2 — shredded sheath fodder:** buying B/C sheaths and selling fodder at ₹5/kg makes **only ~₹100/t** in the base case. The better model is a **shredding service** (we bring a shredder to the village, farmers pay ~₹2/kg to turn their own sheaths into fodder): **~₹500/t**, with **no working capital**. Fodder is mainly valuable as the **outlet for rejects**, not a profit engine — unless drought pushes fodder prices to ₹6/kg+ (then ~₹2,600/t).
- **Combination 3 — frond mulch:** **loses money in the base case (–₹125/t)** because the sale price is a pure guess. Only test it if a landscaper gives a real price above ~₹5/kg.
- **Best business model for the pilot:** start as **(a) buy & resell for Grade A sheaths** (simple, we control quality), and run fodder as **(b) a shredding service**. Move toward **(b) coordination fee** for sheaths once units trust our grading — it needs almost no working capital.
- **Working capital is small:** base case ~₹4,600 stuck per tonne/month of volume (15 days buyer credit + 3 days stock). At 16 t/month ≈ **₹75,000**. At pilot size (1–2 t) it's **< ₹10,000**.
- **Fairness:** in the base case the farmer gets ₹1.20 of the ₹2.50 sheath price (48%) for something often burned. We make money only if we **cut rejects, fill trucks and keep distances short** — not by cutting the ₹1.20.

---

## 2. Inputs (base case; P / O in workbook)

| Input | C1 Grade A → plate unit | C2 B/C → fodder | C3 fronds → mulch | Tag |
|---|---|---|---|---|
| Farmer price | ₹1.20/sheath (₹4,800/t) | ₹0.45/sheath (₹1,800/t) | ₹250/t | FACT-range [S13] / ASSUMPTION |
| Collection & sorting | ₹1,000/t | ₹600/t | ₹900/t | ESTIMATE / ASSUMPTION |
| Loading | ₹300/t | in collection | in collection | ASSUMPTION |
| Transport | 30 km, 14-ft truck, 1.6 t → ₹1,125/t | village loop, local delivery ₹400/t | 60 km, 1.6 t → ~₹1,725/t | ESTIMATE [S52] |
| Processing | — | shredding ₹1,100/t + bags ₹250/t | shredding ₹1,100/t + bags ₹300/t | ESTIMATE [S73] |
| Overhead | ₹500/t | ₹400/t | ₹450/t | ASSUMPTION |
| Losses / rejects | 10% | yield 93% | yield 92% | HYPOTHESIS |
| Selling price | **₹2.50/sheath** | **₹5/kg** | **₹5/kg** | FACT-range [S14] / ASSUMPTION [S88, S89] / **ASSUMPTION (no data)** |
| Fixed monthly cost | ₹20,000 (P ₹30,000 / O ₹15,000), founders unpaid | same | same | ASSUMPTION |

---

## 3. Results — margin per tonne (₹), three business models

| Combination | Business model | Pessimistic | **Base** | Optimistic |
|---|---|---|---|---|
| **C1 Grade A sheaths → plate unit** | a) buy & resell | –4,550 | **+1,275** (₹0.32/sheath) | +5,675 |
| | b) coordination fee (₹0.45/accepted sheath, buyer pays farmer) | –1,430 | **+120** | +1,190 |
| | c) partner, 25% of plate unit's net margin (₹0.53/plate [S70]) | +179 | **+477** | +1,197 |
| **C2 B/C sheaths → fodder** | a) buy & resell at ₹5/kg | –2,500 | **+100** | +2,600 |
| | b) shredding-service fee (₹2,000/t) | –500 | **+500** | +1,450 |
| | c) sourcing fee from milk society/CHSC | –500 | **+200** | +950 |
| **C3 fronds → mulch** | a) buy & resell | –4,200 | **–125** | +4,503 |
| | b) coordination fee | –300 | **+150** | +600 |
| | c) partner share | +200 | **+500** | +900 |

**Check on model (b) for C1:** the plate unit's landed cost per accepted sheath ≈ **₹2.20** (farmer ₹1.33 per accepted sheath + loading + transport + our ₹0.45 fee) vs ₹2.50 today → the unit **saves ~₹0.30/sheath** *and* gets sorted sheaths. That makes (b) easy to sell once trust exists.

### 3.1 Combined areca stream (one collection, two outlets)
Per tonne of mixed sheaths collected (Grade A share 40/50/60% — HYPOTHESIS; pre-grading halves unit rejects — HYPOTHESIS; rejects + B/C go to fodder at ₹4/5/6 per kg):

| Scenario | Margin per t collected | Per sheath | Break-even t/month |
|---|---|---|---|
| Pessimistic | –₹3,004 | –₹0.75 | never |
| **Base** | **+₹985** | **+₹0.25** | **~20 t** |
| Optimistic | +₹4,682 | +₹1.17 | ~3 t |

The combined stream earns slightly less per tonne than "Grade A only", but it **pays the farmer for every sheath** (more goodwill, fewer burned sheaths) and **doesn't depend 100% on plate units**.

---

## 4. Break-even and working capital (base)

| Combination / model | Margin ₹/t | Break-even volume / month | What that means | Working capital per (t/month) |
|---|---|---|---|---|
| C1 a) buy & resell | 1,275 | **15.7 t ≈ 63,000 Grade A sheaths** | ≈ 230–330 acres of areca (ESTIMATE: 375–540 sheaths/acre/month × 50% Grade A) | ₹4,635 |
| C1 b) coordination fee | 120 | 167 t | Not viable at low fee — needs ≥ ₹0.60/sheath fee or more volume | ₹750 |
| C1 c) partnership | 477 | 42 t | Only with a big partner unit | ₹11,588 (we wait for plate sales) |
| C2 b) shredding service | 500 | 40 t shredded | Many villages/dairy farms | ₹0 |
| Combined areca stream | 985 | ~20 t mixed | ≈ 80,000 sheaths/month | — |

**Pilot reality (1–2 farms):** 2 farms × ~3 acres × ~450 sheaths/acre/month ≈ **~2,700 sheaths ≈ 0.7 t a month**. Margin at base ≈ **₹400–700 a month** (0.7 t × ₹985/t combined, or 0.34 t Grade A × ₹1,275/t) — it will not cover even fuel for our visits. **The pilot's purpose is measurement** (real sheath counts, grade mix, reject rate, price), not profit. *(If farmers already have stockpiles of dry sheaths, the first pickup can be larger — HYPOTHESIS to check.)*

---

## 5. Sensitivity — what hurts margin most (C1 buy & resell, base, ±20%)

| Input | Base | Margin at –20% | Margin at +20% | Swing |
|---|---|---|---|---|
| **Sheath selling price** | ₹2.50 | –₹525 | ₹3,075 | **₹1,800** |
| **Farmer price** | ₹1.20 | ₹2,235 | ₹315 | **₹960** |
| Truck payload | 1.6 t | ₹994 | ₹1,462 | ₹281 |
| Reject % | 10% | ₹1,475 | ₹1,075 | ₹200 |
| Sorting/collection cost | ₹1,000/t | ₹1,475 | ₹1,075 | ₹200 |
| Overhead | ₹500/t | ₹1,375 | ₹1,175 | ₹100 |
| Loading | ₹300/t | ₹1,335 | ₹1,215 | ₹60 |
| Distance (30 km) | 30 km | ₹1,275 | ₹1,275 | 0 (minimum fare applies) |

**Reading this:** a **₹0.50 drop in what plate units pay** (very possible after the FDA alert) turns the base case **negative**. Before committing to anything, **get the real current sheath price from 2–3 units**. That is the #1 week-one task.

---

## 6. What this means for us (plain language)

1. **Raw sheath trading is a volume game with thin margins.** It works only at ~60,000+ Grade A sheaths a month, from 50–150 farms. Build the farmer network gradually.
2. **The pilot won't make money, and that's fine.** It's there to replace our guesses (sheath count per acre, Grade A share, reject %, the price units pay) with real numbers.
3. **Fodder works best as a service**: bring a shredder to the village and charge per kg. No stock, no credit, and farmers keep their own fodder.
4. **Mulch is a guess.** Don't spend money on it until a landscaper names a price.
5. **The software's value shows up in the sensitivity table**: anything that lowers rejects, raises truck fill, or helps negotiate a fair sheath price moves margin. That's our product.

---

## 7. Open questions
1. Current (post-FDA) price per sheath that units pay, and whether they'd pay a premium for pre-sorted lots.
2. Real Grade A share and sheaths per acre per month (count on 2 farms).
3. Would dairy farmers pay ~₹2/kg for shredding their own sheaths? Would they buy shredded fodder at ₹5/kg?
4. Buyer payment terms (cash on delivery vs 15–30 days).
5. Do farmers keep stockpiles of dry sheaths (one-off larger first lots)?
