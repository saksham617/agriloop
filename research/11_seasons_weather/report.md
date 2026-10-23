# Stage 11 — Seasons and weather: when to work, and how weather drives the plan

*Added 12 Oct 2026 on Saksham's request. Tags: FACT / ESTIMATE / ASSUMPTION / HYPOTHESIS. Sources → `../SOURCES.md`. Month-by-month table → `season_calendar.csv`.*

---

## 1. Plain-language summary

- **Weather decides whether our waste is "good" or "bad".** A dry areca sheath is Grade A. The same sheath left in the rain for a week goes mouldy and becomes Grade C. Rain also turns farm roads to mud and makes trucks wait longer. **Weather therefore directly changes our margin.**
- **Bengaluru's year has three operating seasons:**
  1. **Dry season, December–May: best for collection.** January–March is the driest period [S99]. Sheaths stay dry, roads are good, and **fodder demand peaks in April–May**, before the monsoon. The risk in this season is **fire** in stored piles during the hot months.
  2. **Main monsoon, June–October: hardest for sheaths.** This is the primary rainy season, and **September–October are the most flood-prone months** [S99]. Mould risk is high, so sheaths should not be stored. Use this time for **software building, contracts and the backup wastes**: the Mandya sugar mill crushes cane from **15 July** [S102], so cane trash is available, and maize harvest runs **September–November**.
  3. **North-east monsoon, October–December: a mixed period.** It is the secondary rainy season, with rain easing through November and December [S99]. Collection restarts as it dries.
- **We are starting the pilot in mid-October, in the wettest part of the year.** That is acceptable for a **measurement** pilot, and even useful: it shows us the worst-case moisture and mould. But **don't store anything**, collect only on **dry days**, and **cover every load**.
- **The real scale-up should be timed for December–May.** Build the farmer network in December–February, run peak sheath + fodder operations in March–May, and slow down in June–September.

---

## 2. Season by waste (near Bengaluru)

| Waste | Best months | Avoid | Why | Tag |
|---|---|---|---|---|
| **Areca sheath** | Dec–May | Jun–Oct (rain) | Sheaths fall all year (5–10 per palm per year [S13, S104]), but they mould when wet; plate units run hardest in dry months | FACT (falls all year); HYPOTHESIS (mould/plate-season pattern, to be confirmed with units) |
| **Sheath fodder / shredding service** | Mar–Jun | Jul–Oct | Fodder is scarcest before the monsoon (2026 drought shortages [S86, S87]); during the monsoon, green fodder is plentiful | HYPOTHESIS based on FACT [S86, S87] |
| **Coconut husk & fronds** | Dec–May | Jun–Oct | Harvest every 45–60 days, all year; husk soaks up water in rain | HYPOTHESIS |
| **Sugarcane trash (Mandya)** | Jul–Nov (crushing) | — | MySugar (Mandya) 2026-27 crushing from 15 Jul, target end November [S102]; statewide historical window Aug–May [S103] | FACT |
| **Maize cobs** | Sep–Nov (kharif), Feb–Mar (rabi) | — | Harvest periods (Stage 1) | ESTIMATE |
| **Groundnut shells** | Oct–Jan | — | Harvest Oct–Dec, then decorticating | ESTIMATE |
| **Ragi / paddy straw** (only as market signal) | — | — | Harvest Nov–Jan makes straw plentiful and cheaper → **less fodder demand for our product** in Dec–Feb | HYPOTHESIS |

**Year-round plan (one waste per season):**

| Period | Main activity | Backup activity |
|---|---|---|
| Oct–Nov 2026 | Pilot (measurement) on dry days | Note maize cobs and cane trash availability |
| Dec 2026–Feb 2027 | Build the farm network (5 → 30+ farms); steady sheath routes | Coconut husk to Tiptur units |
| Mar–May 2027 | **Peak sheaths + fodder/shredding service** | — |
| Jun–Sep 2027 | Slow season: software, analysis, contracts; fodder only during dry spells | Sugarcane trash (Jul–Nov), maize cobs (Sep–Nov) |

---

## 3. How weather data should be used (software)

### 3.1 Weather sources
| Source | What it offers | Access | Tag |
|---|---|---|---|
| **IMD API portal** (api.imd.gov.in) | Observations, forecasts, warnings, bulletins | Registration + secure token (JWT) | FACT [S100] |
| **KSNDMC (Karnataka)** | Weather stations at **hobli level**, rain gauges at **gram-panchayat level**; Varunamitra portal; Meghasandesha app | No public API found → ask KSNDMC for data access | FACT [S100] |
| **Open-Meteo** | Hourly forecasts up to 16 days; 80-year history | Free tier is **non-commercial only** (<10,000 calls/day); commercial use needs a paid plan | FACT [S101] |
| **Our own measurements** | Moisture meter readings at pickup and delivery | From the app | — |

**Recommendation:** use IMD (official) as the main forecast source, plus a commercial forecast API as backup. Store a **weather snapshot** with every listing, batch and trip. Over time, our own moisture readings will show how weather affects quality *on our farms*.

### 3.2 What the software does with weather
| Feature | Simple rule (ASSUMPTION, tune with pilot data) | Benefit |
|---|---|---|
| **Pickup go / no-go** | Don't schedule a pickup if rain probability in the pickup window is >60%, or if >10 mm of rain fell in the previous 24 h, unless the sheaths are stored under cover | Fewer wet loads, fewer rejects |
| **Drying advice to farmers** (Kannada SMS/voice) | "Next 3 days are sunny: spread sheaths to dry, then stack them under cover" | Higher share of Grade A |
| **Mould-risk score** for stored lots | Humidity high + days in storage + last moisture reading → Low / Medium / High; "High" means pick up first | Less loss |
| **Fire-risk alert** (Mar–May) | Temperature >35 °C and low humidity → "keep stacks away from cooking fires and power lines; keep water nearby" | Safety |
| **Route / road alert** | Heavy rain → warn the driver that unpaved farm roads may be blocked; suggest the roadside collection point | Less waiting, fewer stuck trucks |
| **Load protection** | Rain expected on the route → tarpaulin checkbox becomes mandatory | No wet deliveries |
| **Fodder demand signal** | Rainfall deficit or drought declaration in a taluk → prioritise fodder/shredding offers there | Sell where demand is |
| **Weather log for AI later** | Save temperature, humidity, rain (past 24 h / 72 h) and forecast with every record | Future quality and supply prediction |

---

## 4. What this means for us (plain language)

- **Right now (October) it's the rainy season.** Do the pilot, but only collect on dry days, check the forecast every morning, cover every load, and don't store anything. The pilot will show us the worst case.
- **Our main business season is December to May.** That's when we should be ready with 5–30 farms and a working app.
- **June to September is for building**: software, partnerships, analysis, plus sugarcane trash and maize cobs as side income.
- **The app will check the weather before every pickup** and tell farmers when to dry and when to stack their sheaths. This is cheap to build and directly lowers rejects.

---

## 5. Open questions
1. Do plate units near us produce less in the monsoon? (Ask on Day 1.)
2. Does sheath fall vary by month in irrigated dry-zone gardens? (Count again in 30 days.)
3. Can we get KSNDMC hobli-level data, and on what terms?
4. Pricing of a commercial weather API vs IMD access for a small startup.
5. Fodder price by month near Tumakuru and Chikkaballapur (to time fodder sales).
