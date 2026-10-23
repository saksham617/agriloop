# Prompt for the Phase 1 evaluation PPT

*Copy everything below the line and send it to the person making the slides. It can also be pasted into an AI slide tool (Gamma, Copilot, ChatGPT, Claude), but read every slide before presenting.*

---

## PROMPT START

You are making a **college Phase 1 project evaluation presentation** (PowerPoint, 16:9). The panel is academic: faculty evaluators who will judge problem clarity, literature and gap analysis, methodology, system design, feasibility and a realistic implementation plan.

The project is real, not only on paper:
- We have done 12 stages of desk research.
- We have built a live database in Google Sheets.
- We have a dated field visit planned.

Make it look like a **serious engineering and research project**: clear structure, numbered figures, cited sources, honest labelling of estimates.

### A. Project identity (title slide)
- **Title:** *AgriLoop: A Software-Enabled Supply Chain for Agricultural Waste Valorisation. Phase 1: Areca Leaf Sheath Pilot, Tumakuru District, Karnataka*
  - "AgriLoop" is a working name. Replace it if the team has a different one.
- **Subtitle:** Phase 1 Evaluation: Research Foundation, System Design and Implementation Plan
- Team member names and USNs, guide's name, department, college (RV College of Engineering, Bengaluru), date.
  - **[PLACEHOLDERS: fill these in]**

### B. Design rules
- **Count and time:** about **26–28 slides** for a 15–20 minute talk, with backup slides after "Thank you".
- **Look:**
  - Clean academic template: white background, one accent colour (deep green, #2E5E3D works), dark grey text.
  - Sans-serif font (Calibri, Arial or Inter).
  - Slide titles 28–32 pt, body text at least 18 pt.
  - **At most 6 bullets per slide, at most 12 words per bullet.**
  - Put detail in the **speaker notes**, not on the slide.
- **Figures and tables:**
  - Every diagram is labelled "Fig. N: …" and every table "Table N: …".
  - Use proper diagrams (flowcharts, block diagrams, ER diagram, Gantt chart), not clip-art.
  - Draw them in PowerPoint SmartArt, draw.io or Lucidchart.
- **Citations:** put short citations on the slide (e.g., "[3]") and a full **References** slide at the end in IEEE style.
- **Evidence labels:** tag numbers as **(Data)** for sourced facts, **(Est.)** for our calculations, and **(Assump.)** for placeholders to be measured. Evaluators respect honesty about which numbers are measured and which are estimated.
- **Footer:** slide numbers, plus a footer with the project title.
- **Speaker notes:** write 3–5 lines on every slide, in simple English.

---

### C. Slide-by-slide content

**Slide 1: Title** (see section A)

**Slide 2: Outline**
1. Introduction
2. Problem statement
3. Literature and existing system
4. Research gap
5. Objectives
6. Methodology
7. Study area
8. Proposed system
9. Waste grading
10. Feasibility and economics
11. Software architecture
12. Database
13. AI components
14. Implementation plan
15. Risks
16. Expected outcomes
17. Field visit plan
18. Conclusion

**Slide 3: Introduction / Background**
- India produces a huge amount of crop residue every year. Much of it is burnt or left to rot, which causes air pollution and wastes a resource.
- North India (Punjab/Haryana) has a large, policy-driven paddy-straw system:
  - Haryana: ~7.3 Mt of non-basmati straw from ~14.8 lakh ha.
  - Punjab: ~20 Mt (Data).
- South India has many smaller, scattered waste streams (areca, coconut, maize, sugarcane) with **no organised collection**.
- **Areca nut** area in Karnataka grew from **2.79 lakh ha (2017) to 5.49 lakh ha (2021)**, mostly in dry districts like Tumakuru (Data [1]).
  - Each palm drops about **10 leaf sheaths a year**.
  - These can be pressed into **eco-friendly plates** or shredded into **cattle fodder** (Data [2], [3]).
- Speaker note: "Waste is a resource in the wrong place. The missing piece is the supply chain, not the technology."

**Slide 4: Problem statement**
State it formally:
> "Agricultural waste around Bengaluru, especially areca leaf sheaths, is produced on many small, scattered farms. There is no reliable system to collect it, grade its quality at source, transport it efficiently, and pay farmers fairly and on time. So most of it is burnt or wasted, while processing units face irregular, poor-quality supply."

Sub-problems (one line each):
- Fragmented supply.
- No grading at the farm.
- Unclear prices and middlemen.
- No tracking of quantities or trips.
- Late payments.
- Weather-related spoilage.
- No data.

**Slide 5: Literature survey: existing work** (Table 1: author/source, year, finding, limitation)

| # | Source | Finding | Limitation / gap |
|---|---|---|---|
| 1 | Manjunatha G R et al., *Eco-friendly Arecanut Leaf Sheath Products: An Economic Analysis*, 2019 | ~10 sheaths per palm per year; plate making is viable | Focuses on the factory, not on raw-material collection |
| 2 | Chinnappa et al., *Economic Utilisation of Areca Leaf Sheath*, AgEcon, 2020 | Growers earned ~₹7,120/acre selling sheaths | Informal sale; no grading or logistics model |
| 3 | ICAR-NIANP, areca sheath as dry fodder (ICAR / Feedipedia) | Shredded sheath is usable cattle fodder | No collection or delivery system for farmers |
| 4 | Deccan Herald, *From tree to table*, 2023 | Plate units pay ₹2–3.20 per sheath | Units sort manually and reject at the factory |
| 5 | CEEW, *Paddy Straw Storage & Biomass Supply Chain*, Punjab | 15–25% storage losses; fires at storage sites | North-specific; no digital traceability |
| 6 | Powerline / APP reports on biomass co-firing, 2025–26 | Thermal plants missed biomass targets; inconsistent quality | Shows quality and supply-reliability failure |
| 7 | US FDA Import Alert 23-15, 2025 | US blocks areca-leaf plates (arecoline) | Demand risk; needs a multi-outlet design |

**Slide 6: How the system works today (existing system)**
- Fig. 1: a flow diagram of today's chain:
  - Farmer → (informal agent or trader) → processing unit.
  - Grading happens **only at the factory**.
  - Cash or phone payments, no records.
- Then two short columns:
  - **South (Karnataka):** small informal trades, grading only at the factory, prices hidden by middlemen.
  - **North (Haryana/Punjab):** ₹1,000/acre government incentive, balers, aggregators, bio-CNG and power-plant buyers. Problems: a 3-week harvest window, machine shortages, storage fires, late incentive payments.

**Slide 7: Limitations of the existing system** (Table 2: 19 limitations in 8 groups; show the top 10 on the slide, the rest in a backup slide)

| ID | Limitation | Our software answer |
|---|---|---|
| L1 | Small scattered farms make cost per tonne high | Cluster planning, milk-run routes, village collection points |
| L2 | Short or uncertain windows (monsoon mould, 3-week paddy gap) | Harvest-date capture, weather go/no-go, pre-booking |
| L3 | No clear price; middlemen capture the margin | Posted price per grade, digital receipts |
| L4 | Late payments, low trust | UPI payment to the farmer within 2 hours of pickup |
| L9 | Bulky, light material; empty return trips | Vehicle capacity per material, load planning |
| L10 | No tracking; count disputes | GPS trips, a count at every hand-over |
| L11 | Storage fires, 15–25% losses | Mould/fire risk score, storage alerts |
| L12 | Inconsistent quality, so rejections | Grading at the farm (A/B/C) with photos |
| L13 | Demand shocks (e.g., FDA ban) | Multiple outlets: plates **and** fodder |
| L18 | No reliable data | Append-only event logs: farm → batch → trip → delivery |

**Slide 8: Research gap**
- Existing studies cover **products** (plates, fodder) or **north-India straw policy**. They don't cover the **collection–grading–transport–payment layer** for scattered southern farms.
- No existing system **grades at the farm**, **counts at every hand-over**, **links weather to pickups** and **pays within hours**, all in one place.
- No region-independent design that scales from Karnataka to the North.
- Our contribution: **a software-led execution layer for the agri-waste supply chain, validated with real field data.**

**Slide 9: Objectives** (numbered, measurable)
1. Map agricultural waste streams within ~150 km of Bengaluru and choose the most viable one using sourced data.
2. Design a **waste classification and quality grading system** (A/B/C) usable by farmers through pictures.
3. Build a **unit-economics model** (cost, price, margin, break-even) and test it on real deliveries.
4. Design and build a **mobile application with a relational database** for listing, grading, transport tracking, payments and logs.
5. Bring in **AI from version 1**: photo-based waste identification, defect detection, route planning and risk scoring.
6. Run a **field pilot** in Tumakuru district: 2 measured farms, at least 2 deliveries, a fodder trial.
7. Design for **scale**: Karnataka first, then North India (Haryana) after Jan 2027.

**Slide 10: Methodology** (Fig. 2: 10-stage research pipeline, drawn as a flow of boxes)
1. Crop and waste mapping
2. Waste categorisation
3. Collection and transport
4. Products
5. Players
6. Buyers
7. Economics
8. Regulation
9. Pilot design
10. Software foundation

Then two added stages:
- Stage 11: seasons and weather.
- Stage 12: existing-system gaps.

Below the diagram:
- **Method:** desk research with **129 cited sources**. Every claim is tagged FACT, ESTIMATE, ASSUMPTION or HYPOTHESIS, and then **validated in the field** (calls, visits, measurements).
- **Approach:** iterative and parallel. A **research → field → software** feedback loop: every field result updates the software and the model.

**Slide 11: Study area and waste selection**
- **Study area:** Tumakuru district.
  - Gubbi taluk ranks **#1 for areca** in the district, which has ~34,719 ha of areca (Data [KVK Tumakuru]).
  - Gubbi is ~20 km west of Tumakuru and ~90 km from Bengaluru.
- Optional: a small map with Bengaluru, Tumakuru, Gubbi and Chikkaballapur marked.
- Table 3, waste options compared:

| Option | Waste → product → buyer | Decision |
|---|---|---|
| **Pilot** | Areca sheath → Grade A to plate units; Grade B/C → shredded fodder | **Chosen**: existing buyers, no factory needed, light material, every sheath used |
| Backup 1 | Coconut husk → cocopeat units (Tiptur); fronds → mulch | Next focus |
| Backup 2 | Maize cobs / groundnut shells → boiler fuel | Later |
| Rejected | Ragi/paddy straw (already cattle feed), bagasse (mills burn it), compost (slow, regulated) | Not viable now |

**Slide 12: Proposed system: end-to-end supply chain** (Fig. 3, the main diagram of the talk)
**Farmer → Listing (photo) → Farm-level grading (A/B/C) → Collection & bundling → Transport (GPS-tracked vehicle) → Processor (plate unit / fodder) → Product → Buyer**
- Show the **software layer underneath**, spanning the whole chain:
  - weather check, grading, count at each hand-over, GPS trip, UPI payments, event log, dashboard.
- Show the **two outlets**: Grade A → plate units; Grade B/C → ICAR-NIANP-method fodder for dairy farmers. This is our protection against demand shocks.

**Slide 13: Waste categorisation and quality grading**
- **Taxonomy:** Crop → Waste type → Form → Condition, e.g., `ARECA.SHEATH.FLATTENED.DRY`.
  - 50 codes, with Kannada and Hindi labels, tagged for South and North regions.
  - Farmers list waste with **3–4 picture taps**, no typing.
- Table 4, grades (Assump., to be confirmed with plate units):

| Grade | Moisture | Size (flat width) | Defects | Goes to |
|---|---|---|---|---|
| A | ≤15% | ≥30 cm | No mould, no tears, clean | Plate units (10–12" plates) |
| B | ≤20% | 20–30 cm | Small edge tears | Small plates or fodder |
| C | Any | <20 cm | Mouldy, torn, wet | Fodder or mulch |

- Field tools: moisture meter, hanging scale, measuring tape, colour reference card (< ₹12,000).
- Note: photos can show type, mould and tears, but **not moisture or weight**. Those need measurement, so the design combines AI and instruments.

**Slide 14: Seasonality and weather** (Fig. 4: a 12-month bar showing the seasons)
- Dry season **Dec–May**: the best time to collect and scale.
- SW monsoon **Jun–Sep** and NE monsoon **Oct–Dec**: mould risk. Use this time to build software and contracts, and to collect backup wastes.
- **Weather in the software:**
  - A weather snapshot on every listing, pickup and trip.
  - An automatic **pickup go/no-go** rule.
  - Drying advice to farmers.
  - Mould and fire alerts.
  - Data sources: IMD, KSNDMC, a forecast API.

**Slide 15: Economic feasibility** (Table 5; label everything Est. or Assump.)
- Assume 1 tonne ≈ 4,000 sheaths.

| Per tonne | Pessimistic | **Base** | Optimistic |
|---|---|---|---|
| Farmer payment | ₹6,000 | **₹4,800** (₹1.20/sheath) | ₹4,000 |
| Sorting + loading + transport + overhead | ₹4,950 | **₹2,925** | ₹1,725 |
| Total cost | ₹10,950 | **₹7,725** | ₹5,725 |
| Selling price (Grade A) | ₹2.00 | **₹2.50**/sheath | ₹3.00 |
| Rejects | 20% | **10%** | 5% |
| **Margin** | –₹4,550 | **+₹1,275/t (₹0.32/sheath)** | +₹5,675 |

Below the table:
- Break-even ≈ **16 t/month (~63,000 Grade A sheaths)**, i.e., 50–150 farms.
- **Sensitivity:** selling price matters most, then farmer price, then truck fill and rejects.
- **Kill criterion:** if the buyer pays **< ₹1.80 per Grade A sheath**, switch to fodder-first or coconut husk.
- Speaker note: "Margins are thin. That's why the first month is a measurement pilot, not a business. We decide with real numbers."

**Slide 16: Software architecture** (Fig. 5: block diagram)
- **Client:** cross-platform mobile app (**React Native with Expo**), offline-first, in Kannada and English. Roles: field agent, operations, driver, admin.
- **Backend:** **Supabase**, providing:
  - a **PostgreSQL** relational database;
  - authentication (phone OTP);
  - row-level security;
  - file storage for photos;
  - REST/real-time APIs.
- **External services:** weather API (IMD / commercial), maps and GPS, UPI payment references, vision AI model, WhatsApp messages.
- **Layers** to show in the diagram:
  - Presentation (app screens)
  - Business logic (grading rules, payment deadlines, go/no-go)
  - Data (Postgres + event log)
  - Integrations
- **Design principles:**
  - Offline-first (villages have weak network).
  - Region-configurable (Karnataka → Haryana without rewriting code).
  - Every action logged (append-only).
  - Human confirms all AI output.

**Slide 17: Software modules** (Fig. 6: module diagram, 8 boxes)
1. **Farmer & farm registry:** profiles, GPS location, consent, palm count.
2. **Listing & grading:** picture-tap listing; checklist that gives an automatic A/B/C grade, with an override reason.
3. **Transport:** vehicle and driver records with document expiry (RC, insurance, licence), GPS trip trail, count at every hand-over, automatic trip report.
4. **Weather:** snapshots, pickup go/no-go, mould/fire risk.
5. **Payments & ledger:**
   - Farmer paid by UPI within 2 h.
   - Transporter paid within 48 h (meets the MSME 45-day rule and TDS 194C).
   - Buyer invoices, receipts in Kannada and English.
6. **Tasks & exceptions:** every job has an owner and a deadline; an exception inbox.
7. **Event log & audit:** append-only, with photo fingerprints.
8. **Dashboard / KPIs:** live unit economics (₹ per sheath, reject %, on-time payments).

Mention: **78 features** in a living backlog, prioritised with MoSCoW (Must/Should/Could), and built in **Waves 0–5**.

**Slide 18: Development roadmap** (Table 6 or a timeline figure)

| Wave | When | What |
|---|---|---|
| 0: Pilot | Oct 2026 (now) | Google Sheet database + WhatsApp + UPI |
| 1: App v1 core | Oct–Dec 2026 | Offline app, roles, consent, listing, grading, weather, vehicles, GPS trips, ledger, event log, **first AI features** |
| 2: App v1 extras | +1–2 months | Route and load planner, ops assistant, voice listing, KPI dashboard |
| 3: Scale | 30+ farms | WhatsApp/missed-call listing, QR bundle tags, bulk payouts, GST invoices, live map |
| 4: North | Before Oct 2027 | Storage depots, machine booking, scheme-proof reports, Hindi/Punjabi |
| 5: Later | With data | Price/demand forecasting, reject prediction, trained grading model |

**Slide 19: Database design** (Fig. 7: ER diagram, the main academic slide for software)
- A **relational schema of 20 tables**, normalised, with primary keys and foreign keys.
- Draw an ER diagram with these entities and their links:
  - **organisations** (ORG-) → **contacts** (CON-) → **interactions** (INT-)
  - **buyer_profiles**, **buyer_specs** (SPEC-) → organisations
  - **farmers** (FMR-) → **farms** (GUB-xx) → **farm_visits** (VIS-) → **sample_counts** (CNT-)
  - farms → **batches** (BAT-) → **deliveries** (DEL-) → **payments** (PAY-)
  - **vehicles** (VEH-), **drivers** (DRV-) → **trips** (TRP-) → deliveries
  - Supporting: **photos**, **weather** (WX-), **tasks** (TSK-), **expenses** (EXP-), **daily_log**
- Plus: a **data dictionary** (290 field definitions), **lookup tables** for controlled values, and dropdown-enforced foreign keys.
- Speaker note: "This schema maps directly to PostgreSQL tables in Supabase. The Google Sheet is version 0 of the same database."

**Slide 20: Live database: Google Sheet (Wave 0)**
- **Insert 2–3 screenshots** of the Google Sheet *Field Data – Agri-Waste Pilot (Database)*:
  1. The **tab bar** showing all 24 tabs (README, data_dictionary, lookups, then the 20 data tabs).
  2. The **organisations** or **interactions** tab with real rows: KVK Hirehalli, Navami Enterprises, Greense Eco Organic Foods, Sri Agro Foods, ICAR-NIANP, and the planned calls INT-001 to INT-006.
  3. The **data_dictionary** tab, or a dropdown open on a foreign-key column (e.g., org_id).
- Points:
  - Built as a proper database: ID primary keys, dropdown foreign keys, an example row, a computed field (amount_due = accepted sheaths × price).
  - Filled live during calls and field visits.
  - It will be **migrated into the app's database** in Wave 1.
- Link (only if allowed to share): https://docs.google.com/spreadsheets/d/1HbBvadeCoAZIHWph2ZJ8Yy-21Rth3Hv5wktAfr7Ed84/edit
  - *(Saksham must share the sheet with you, or send you the screenshots.)*

**Slide 21: AI components in Version 1** (Table 7)
- These need **no historical data**, so they work from day one:

| AI feature | Technique | Guardrail |
|---|---|---|
| Photo → waste type | Pre-trained vision model (image classification) | Human confirms; each confirmation saved as a training label |
| Defect detection (mould, tears, soil) | Vision model asked narrow yes/no questions | Suggestion only; the agent decides the grade |
| Photo quantity estimate | Object counting on bundle photos | Estimate vs actual logged |
| Voice-to-listing (Kannada) | Speech-to-text + form filling | Read back before saving |
| Route and load planner | Vehicle-routing solver (distances + capacity) | Operations can override |
| Mould and fire risk score | Rules + weather forecast + moisture | Rules visible and tunable |
| Data sanity checks | Rule-based anomaly flags | Flags only, never auto-punishes |

- After one season of data (Wave 5): supply and price forecasting, reject prediction, a custom-trained grading model.
- Evaluation plan: a labelled photo set of at least 150 images from our farms → accuracy baseline → improve.

**Slide 22: Implementation plan: two parallel tracks** (Fig. 8: Gantt chart, 13 Oct – 12 Nov 2026)
- Two rows of bars, **Field track** and **Software track**, with **dependency arrows** between them. Field outputs feed software, and software builds go back to the field.

| Step | Dates | Field track | Software track | Hand-off |
|---|---|---|---|---|
| 1 | 13–15 Oct | Calls to KVK, plate units, ICAR-NIANP, transporters; buy tools | Project setup, data model v0, taxonomy load | Call answers → buyer-spec fields |
| 2 | 16–17 Oct | **Trip 1: first field visit** | Vision AI baseline on field photos | Photos → AI test set; factory rules → grading |
| 3 | 19–22 Oct | Measure 2 farms (full protocol) | Registration, listing, grading screens; paper vs app test | Real counts → supply estimate |
| 4 | 23–25 Oct | Onboard 2 transporters; **Delivery 1 (24 Oct)** | Vehicle/driver, trip, ledger and receipts | Real trip cost → unit economics |
| 5 | 26–29 Oct | Chikkaballapur unit (27 Oct); fodder trial (28 Oct) | Weather go/no-go, exception inbox, risk score, KPI view | Fodder feedback → product settings |
| 6 | 30 Oct–3 Nov | Coconut scouting (Tiptur, 31 Oct) | Demo build with real data | Funding pack v1 (2 Nov) |
| 7 | 4–7 Nov | **Delivery 2 run fully on the app** | Field bug fixes | Final presentation (5–6 Nov) |
| 8 | 10–12 Nov | Recount farms; farmer feedback | Retrospective; Wave 1 plan | Go/no-go decision |

**Slide 23: Month targets and evaluation metrics** (Table 8)
- Buyers: ≥3 plate units contacted, ≥2 visited, written price per grade from ≥2.
- Farms: ≥8 farmers interviewed, 2 farms fully measured, recount done.
- Deliveries: ≥2 (1 fully on the app), with a count at each hand-over and receipts.
- Payments: 100% of farmers paid by UPI within 2 h; transporters within 48 h.
- Fodder: ≥3 dairy households trialled, with feedback.
- Software: a demo app with registration, listing, grading, trips, ledger, weather, KPI view and vision AI.
- Data: ≥150 labelled photos; every trip logged.

**Slide 24: Risks and mitigation** (Table 9)

| Risk | Mitigation / test |
|---|---|
| Plate prices fall after the US FDA alert | Ask the price on the first call; fodder as a second outlet; kill criterion ₹1.80 |
| Too few Grade A sheaths per acre | Measure on 2 farms; recount after 3 weeks |
| Our grading ≠ the factory's grading | Learn the factory's reject rules during the visit; track rejects per delivery |
| Monsoon mould and rain | Weather go/no-go; dry-season scale-up (Dec–May) |
| Farmers or agents undercut us | Fast UPI payment, transparent price per grade |
| Thin margins | Milk-run routes, village collection points, fodder shredding service |

**Slide 25: Scalability: Karnataka to North India**
- Region-configurable software: crops, languages, seasons, prices, rules.
- Path:
  - Tumakuru pilot (Oct 2026) → Karnataka clusters (Dec 2026–May 2027).
  - North go/no-go after Jan 2027.
  - First Haryana paddy-straw cluster: Oct–Nov 2027.
- North add-ons: baler/machine booking, storage depots with fire monitoring, government-incentive proof reports (GPS photos), Hindi/Punjabi.

**Slide 26: Expected outcomes and impact**
- **Farmers:** new income from waste (est. ₹1.00–1.50 per good sheath), paid within hours.
- **Environment:** less burning (connects to **SDG 12**, Responsible consumption; **SDG 13**, Climate action; **SDG 2**, fodder security).
- **Industry:** reliable, pre-graded supply for plate units and fodder users.
- **Academic:** a validated dataset (counts, grades, prices, trip costs) and a reusable supply-chain software model.
- **Funding:** milestone-based funding pack (~₹6.3–7 lakh for 6 months, Est.), being prepared with the Principal; Startup Karnataka schemes as a next step.

**Slide 27: Our planned field visit (Trip 1, Friday 16 October 2026)**
Make this slide **visual**: a **route map** (Bengaluru → KVK Hirehalli → Tumakuru → Gubbi) plus a **timeline strip**.

| Time | Place | Purpose |
|---|---|---|
| 06:45 | Leave Bengaluru (by car, NH-48) | |
| 09:45–10:45 | **ICAR-Krishi Vigyan Kendra, Hirehalli** (Tumakuru) | Meet the scientists; get introductions to 3–5 areca farmers in Gubbi; learn current sheath use and fodder advice |
| 11:00–12:15 | **Areca plate unit, Tumakuru** (Navami Enterprises / Greense Eco Organic Foods) | See how they sort and press; photograph accepted vs rejected sheaths; **price per grade, monthly need, reject rules**; discuss a trial order |
| 13:00–16:00 | **3–5 areca farms, Gubbi taluk** | Farmer interviews; see fallen sheaths and stock; GPS of each farm; 10–15 reference photos per farm; select **2 farms** for detailed measurement |
| Evening | — | Enter all data in the Google Sheet database; upload photos; run the first AI test on the photos |

Expected outputs from the visit:
- Confirmed buyer price and grading rules.
- 2 farms selected.
- ≥60 labelled photos for the AI baseline.
- First real rows in the database.
- 2–3 vehicle contacts for Delivery 1 (Sat 24 Oct).

Next visits (one line): measure 2 farms (20–21 Oct); first delivery (24 Oct); Chikkaballapur unit (27 Oct); fodder trial (28 Oct); coconut scouting, Tiptur (31 Oct).

*(If the calls have confirmed the meetings, write "Confirmed". If not, write "Scheduled, confirmation in progress". Ask Saksham before finalising.)*

**Slide 28: Conclusion**
- Phase 1 delivered:
  - 12-stage research with 129 sources.
  - A chosen pilot (areca sheaths, two outlets).
  - An economic model with kill criteria.
  - Full software design (architecture, 20-table database, 78-feature backlog, AI in v1).
  - A live database.
  - A dated, dependency-linked implementation plan.
- **Next (Phase 2):** field validation (trips, deliveries), app v1 build, and real-data results.
- One closing line: *"We are not guessing. Every number gets measured in the field and fed back into the software."*

**Slide 29: References** (IEEE style; the numbering must match the citations on the slides)
1. Krishi Jagran, "Arecanut cultivation increases in Karnataka despite environmental concerns," 2022.
2. G. R. Manjunatha et al., "Eco-friendly Arecanut Leaf Sheath Products: An Economic Analysis," 2019.
3. ICAR-NIANP, "Areca sheath as a dry fodder source," ICAR / India Science & Technology portal.
4. Deccan Herald, "From tree to table," 2023.
5. Chinnappa et al., "Economic Utilisation of Areca Leaf Sheath," AgEcon Search, 2020.
6. U.S. FDA, "Import Alert 23-15: Areca palm leaf dinnerware," 2025.
7. CEEW (Saboo, Kemanth, Arya), "How can Paddy Straw Storage Strengthen the Biomass Supply Chain?"
8. Powerline / Renewable Watch, "Need to address inconsistent biomass quality," Sep 2026.
9. The Tribune, "Farmers to get cash incentives for managing crop residue" (Haryana), 2024–25.
10. The Tribune, "Shortage of balers behind farm fires, claim farmers," ~2023.
11. ICAR-KVK Tumakuru (Hirehalli), district information and annual reports.
12. IMD Bengaluru, climatological tables 1991–2020.
13. TaxGuru, "Section 43B(h) & MSMED Act s.15: 45-day MSME payment rule," 2024–26.
14. The Week, "Karnataka seeks urgent central aid as severe drought grips the state," Aug 2026.

**Slide 30: Thank you / Questions**

**Backup slides (after Thank you):**
- B1: The full 19-limitation table.
- B2: Full sensitivity analysis.
- B3: The 78-feature backlog summary by module.
- B4: Budget for the month and the 6-month ask.
- B5: Glossary (RPR, break-even, working capital, payload, Grade A/B/C).

---

### D. Answers to likely panel questions (put these in the speaker notes of the relevant slides)
- **"Why software? Isn't this just logistics?"** The problems are coordination and trust: scattered farms, disputes, late payments, spoilage. Software fixes those with grading at source, a count at every hand-over, GPS, payment deadlines and weather rules. Logistics without data doesn't scale.
- **"Why areca?"** Existing buyers and a real price (₹2–3.20 per sheath), fast-growing area near Bengaluru, a light and simple material, and a second outlet (fodder) for every sheath.
- **"What about the FDA ban?"** That's exactly why the design has two outlets and a kill criterion. We'll know the real post-ban price this week.
- **"Is the AI real?"** Version 1 uses pre-trained models with human confirmation. Every confirmation becomes a label, so a custom model is trained later on our own data.
- **"What's novel?"** A region-independent execution layer: farm-level grading + hand-over counts + weather-aware pickups + fast payments + audit logs, validated with real field data.
- **"How is this a college project and a startup?"** The college project is the research, the system design and the validated prototype. The pilot gives real data for both the evaluation and the funding pack.

## PROMPT END
