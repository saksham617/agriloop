# Stage 12 — How agri-waste supply chains work in India today, their limitations, and how our software fixes them

*Added 12 Oct 2026 on Saksham's request. Covers **South (Karnataka, our start)** and **North (Haryana/Punjab, the planned next step)**. Tags: FACT / ESTIMATE / ASSUMPTION / HYPOTHESIS. Sources → `../SOURCES.md`. Full matrix → `limitations_matrix.csv`.*

---

## 1. Plain-language summary

- **This business already exists in India, in two very different forms:**
  - **South (Karnataka): small, informal, crop-specific trades.** Areca-plate factories or their agents drive around villages buying sheaths, coconut husk goes to coir/cocopeat units, and cobs and shells go to boilers. It runs on cash, phone calls and trust. Nobody grades at the farm, and nobody keeps proper records.
  - **North (Haryana/Punjab): a large, government-pushed system for paddy straw.** Farmers have to clear fields in a **~3-week window** between paddy and wheat [S122]. The government gives incentives (₹1,000–1,200 per acre in Haryana [S112, S114]), subsidised balers, and mandates for power plants and biogas plants to use straw [S116, S118]. Aggregators bale, store and deliver to industry.
- **Both forms break in the same places:**
  1. **Farms are small and scattered**, so collection is costly [S124].
  2. **Timing is tight** (a short harvest window in the north, monsoon rain in the south), so machines and trucks aren't there when needed [S111, S122].
  3. **Quality is inconsistent.** Wet or mixed loads are rejected by factories and power plants [S116, S122].
  4. **Storage is dangerous and wasteful.** 5 of 8 straw-using companies in a Punjab study had a fire, and 7 of 8 lost **15–25%** of stock a year [S109].
  5. **Payments are late and trust is low.** Haryana farmers waited months for incentives, and verification cut many claims [S113]. A research trial found farmers comply more when part of the money is **paid upfront** [S121].
  6. **Demand is fragile.** It depends on policies and shocks: the US block on areca plates [S63], power plants missing targets [S116], village protests against biogas plants [S119], and delays in tenders [S117].
  7. **Almost no reliable data.** Even officials say data on aggregation hubs is unavailable [S117], and incentive checks are done by committees on paper [S112, S113].
- **Big players are tackling parts of this:** BiofuelCircle (online marketplace + "biomass banks") [S120] and Farm Watt (collection hubs) [S80]. Government portals register farmers for incentives [S114].
- **The gap we can fill** is the **day-to-day execution layer**: grading at the farm, a count at every hand-over, GPS trips, weather-aware pickups, on-time payments, and clean records. That same layer works for **areca sheaths in Karnataka and paddy straw in Haryana**. Only the settings change (crop, season, language, schemes).

---

## 2. How the chain works today

### 2.1 South (Karnataka): what we found in Stages 1–6
| Step | How it works now | Evidence |
|---|---|---|
| Farmer | Sheaths and husk are burned, rotted, or sold when someone comes by | FACT [S15, S16, S20] |
| Collection | Plate units or their agents collect; a few traders sell raw sheaths | FACT/HYPOTHESIS [S84] |
| Grading | Done **at the factory**, by hand, after transport | FACT [S51] |
| Transport | Hired pickups; no tracking | HYPOTHESIS |
| Payment | Cash/UPI per load; prices vary (₹1.20 farm-gate vs ₹2–3.20 landed) | FACT [S13, S14] |
| Demand | Plate units (hit by the US FDA alert), coir/cocopeat units, boilers | FACT [S63, S82] |
| Data | Almost none | HYPOTHESIS |

### 2.2 North (Haryana/Punjab): the paddy-straw system
| Step | How it works now | Evidence |
|---|---|---|
| Scale | Haryana ~7.3 Mt non-basmati straw from ~14.8 lakh ha; Punjab ~20 Mt | FACT [S112, S109] |
| Policy | Haryana Ex-situ Policy (Oct 2023): end burning by 2027; incentives; plans for an online farmer–industry linkage | FACT [S114] |
| Farmer incentive | ₹1,000/acre (some reports say ₹1,200) for in-situ/ex-situ management; register on the Meri Fasal Mera Byora portal; **GPS-tagged field photos**; village committee verifies, district committee approves; paid to the bank account | FACT [S112, S114] |
| Machines | 50% subsidy for individuals, 80% for co-ops/custom hiring centres; balers often short at peak, idle elsewhere | FACT [S114, S111] |
| Aggregators | Bale, store and deliver to industry on the industry's timelines; **must insure stock** against storage, transit, fire and theft (Haryana guidelines) | FACT [S110] |
| Prices | Straw ₹250–300 per quintal (₹2,500–3,000/t) in one Karnal report; a trader sold at ₹700/q in 2020; aggregator spreads of ₹160 → ₹280/q seen in Punjab | FACT [S115] |
| Buyers | Thermal power plants (5% pellet co-firing mandatory in NCR from 2025-26) [S116]; CBG plants (Haryana 17 functional) [S118]; boilers, gaushalas, brick kilns [S114] | FACT |
| Digital | Government registration portals; private marketplaces (BiofuelCircle: says 1.7 lakh farmers, 1,300 suppliers, 400 buyers; raised ₹35 cr) [S120] | FACT (company claims) |

---

## 3. The limitations (with evidence) and how our software helps

Each row: **problem → proof → what our software does → what still needs non-software action.** Phase: **P** = pilot / first app, **S** = scale stage, **N** = needed for north entry.

### A. Farmers and supply
| # | Limitation | Evidence | How our software helps | Non-software action | Phase |
|---|---|---|---|---|---|
| 1 | **Small, scattered farms → tiny lots, high cost per tonne** | Fragmented landholdings named as a key constraint [S124]; in Karnataka 1 acre ≈ 375–540 sheaths/month (Stage 2 ESTIMATE) | Village clustering of listings; **minimum full-load trigger**; route pooling; village collection points | Recruit whole villages, not single farms | P |
| 2 | **Short or uncertain windows** (3-week paddy–wheat gap; monsoon mould in the south) | [S122]; Stage 11 | **Harvest-date capture + pre-booking** of balers and trucks before harvest; season calendar; weather go/no-go | Agreements with machine owners before the season | P (south), N |
| 3 | **Farmers don't see a fair, clear price; middlemen take the swing** | ₹1.20 farm-gate vs ₹2–3.20 landed [S13, S14]; straw ₹250–700/q swings captured by traders [S115] | **Posted price per grade**, a receipt for every sale, a price history board, a monthly farmer statement | Fair-price policy (farmer share target) | P |
| 4 | **Late payments → no trust** | Haryana CRM incentives delayed for months; Karnal claims cut from 2.35 → 1.91 lakh acres after verification [S113] | **Pay by UPI within 2 h of pickup**; optional **small advance at booking** (an RCT showed upfront payment raises compliance by 8–11 points [S121]); ledger and receipts | Working-capital line | P |
| 5 | **Low digital literacy, many languages** | HYPOTHESIS (farmer surveys pending) | Picture taps, voice prompts, agent-assisted listing, WhatsApp/IVR; **languages per region** (Kannada now; Hindi/Punjabi for the north) | Field agents from the village | P, N |
| 6 | **Farmers bear collection costs** (e.g., ~₹500/acre if the buyer is far) | [S122] | Match each cluster to the **nearest suitable buyer**; we organise and price the transport | — | S |
| 7 | **Incentive paperwork is manual** (GPS-tagged photos, committee checks) | [S112, S113] | Our pickup record *already has* GPS-tagged, time-stamped photos and weights → a **one-tap "proof of residue management" report** the farmer can show for scheme claims | Check what format the agriculture department accepts | N |

### B. Machines (balers, shredders)
| # | Limitation | Evidence | How our software helps | Non-software action | Phase |
|---|---|---|---|---|---|
| 8 | **Shortage at peak, idle machines elsewhere; even machine owners still burn** | Karnal farmers waited for balers; a Fatehabad baler sat idle with no bale demand [S111]; half of Punjab's crop-residue-machine users still burn [S123] | **Machine booking & scheduling** (custom hiring centres, private baler owners), live demand map, utilisation tracking; link each machine job to an assured buyer | Partnerships with hiring centres and baler owners | S, N |

### C. Transport and logistics
| # | Limitation | Evidence | How our software helps | Non-software action | Phase |
|---|---|---|---|---|---|
| 9 | **Bulky, light material → trucks fill by space; empty returns** | Bulk densities (Stage 3) [S48] | **Vehicle capacity per material** (learned from real loads), load planning, back-haul matching | Baling and flattening | P |
| 10 | **No tracking, count disputes, informal drivers** | Aggregation not fully achieved, and hub data unavailable [S117] (HYPOTHESIS for disputes) | GPS trips, geofence check-ins, **count at every hand-over**, proof of delivery, vehicle and driver document checks | Driver onboarding | P |

### D. Storage
| # | Limitation | Evidence | How our software helps | Non-software action | Phase |
|---|---|---|---|---|---|
| 11 | **Fires and 15–25% yearly losses; no storage standards** | 5 of 8 companies had a fire; 7 of 8 lost 15–25% [S109]; Haryana requires aggregators to insure stock [S110] | **Depot inventory by batch and age**, first-in-first-out dispatch, moisture logs, **heat/fire weather alerts**, insurance documents and expiry, incident log | Depot design (spacing, firebreaks, water) | S, N |

### E. Quality
| # | Limitation | Evidence | How our software helps | Non-software action | Phase |
|---|---|---|---|---|---|
| 12 | **Inconsistent quality → rejections** | Pellets often rejected for moisture/volatiles [S116]; plants can't use wet straw [S122]; plate units sort by hand [S51]; buyer complaints about inconsistent quality [S117] | **Grading at the farm**, moisture readings at pickup and delivery, **buyer spec per contract**, photo evidence, **reject-reason analytics** feeding back to farmers and agents | Cheap meters; training | P |

### F. Demand and markets
| # | Limitation | Evidence | How our software helps | Non-software action | Phase |
|---|---|---|---|---|---|
| 13 | **Demand depends on policy and shocks** | US FDA areca alert [S63]; power plants miss biomass targets [S116]; village opposition to CBG plants [S119]; tender delays [S117] | **Multi-buyer, multi-product routing** (e.g., plates *or* fodder; CBG *or* boilers *or* gaushalas); a buyer registry with live needs | Always keep ≥2 buyer types per waste | P, S |
| 14 | **No price discovery; seasonal price swings** | [S115, S117] | Price history per region and grade, simple **forward contracts** (quantity, grade, price, dates), a "store or sell now" helper | — | S |
| 15 | **Buyers need year-round supply; farms supply in short seasons** | Aggregators must deliver on industry timelines [S110] | Supply forecast from listings, harvest dates and history; stock planning; delivery schedules per contract | Storage partners | S, N |

### G. Money, paperwork, data, trust
| # | Limitation | Evidence | How our software helps | Non-software action | Phase |
|---|---|---|---|---|---|
| 16 | **Working-capital squeeze** (pay farmers now, industry pays later) | HYPOTHESIS; MSME 45-day rule [S107] | Receivables tracking, automatic invoices and reminders, buyer payment-behaviour score; later, invoice financing | Udyam registration; credit line | S |
| 17 | **Paperwork burden** (insurance, TDS, GST, e-way bills, scheme claims) | [S106, S107, S110, S93] | Document vault with expiry alerts, auto invoices, e-way-bill-ready data, scheme eligibility helper | CA support | S |
| 18 | **No reliable data for anyone** (government, buyers, ESG, carbon) | Hub data unavailable [S117]; manual verification [S113] | **Append-only logs**: farm → batch → trip → delivery with GPS, photos and weights → reports for buyers, scheme claims and ESG | — | P |
| 19 | **Low community trust / social licence** | Village protests stopped CBG plants in Punjab [S119] | **Village transparency report** (how much was bought, how much paid, burning avoided), grievance channel, local agents | Community meetings | S, N |

---

## 4. Where we sit next to existing players

| Player | What they do | Their gap (HYPOTHESIS unless sourced) | Our angle |
|---|---|---|---|
| Government portals (e.g., Meri Fasal Mera Byora in Haryana) | Register farmers for incentives | Registration and verification only; no logistics, quality or payment tracking [S112–S114] | Feed verified records to farmers for claims; don't duplicate the portal |
| BiofuelCircle (Pune) | Online marketplace, price discovery, logistics, quality assurance, trade finance, biomass banks [S120] | Marketplace scale, focused on bigger buyers; independent evidence of field-level execution not found | Possible **partner**: we can be a field-execution supplier on their marketplace |
| Farm Watt (Delhi NCR) | Collection hubs, baling, quality control, logistics for CBG [S80] | Energy-focused and north-heavy | A partner or buyer in the north |
| Informal agents and traders (everywhere) | Collect, store, resell | No records, price opacity [S115] | Make agents **our field partners** with better tools and fair, visible pricing |

**Positioning (HYPOTHESIS):** an **operations platform for small and medium agri-waste flows**, the "last mile" from farm to processor, that works across crops and regions and plugs into marketplaces and government schemes instead of fighting them.

---

## 5. What this means for us (plain language)

- **The problems are the same in Karnataka and Haryana:** scattered farms, tight seasons, bad storage, inconsistent quality, late payments and no data. Only the crop, season, language and government schemes differ.
- **So we build one system with "region settings",** not a Bengaluru-only app. Every feature we design (grading, hand-over counts, GPS, weather, payments, logs) is reused in Haryana.
- **Our strongest weapons** are what others skip: **quality checked at the farm, payment within hours, a count at every hand-over, and clean records.** These fix the limitations that make factories reject loads and farmers burn.
- **For the north**, the big extras are: machine (baler) booking, storage depots with fire safety, Hindi/Punjabi, scheme-claim support, and very large volumes in a 3-week window. The design for that is in `scale_north_design.md`.

---

## 6. Open questions
1. Read the full CEEW storage report [S109] and the Haryana policy text [S114] (blocked here) for exact rules and numbers.
2. Does Haryana's incentive verification accept third-party digital proof (our GPS/photo records)?
3. Would BiofuelCircle or Farm Watt partner with a field-execution operator?
4. Real aggregator margins and payment terms from CBG/pellet buyers in Haryana.
5. Off-season wastes in Haryana (cotton stalks, mustard residue, sugarcane trash in Yamunanagar): volumes and buyers.
