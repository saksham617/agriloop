# Feature backlog: a living list (update it as we implement)

*Started 12 Oct 2026. Design notes only. Machine-readable copy: `feature_backlog.csv` (open it in Excel/Sheets and filter by phase or status).*

---

## How to use this list
- **Status**: `Idea` → `Planned` → `Building` → `Done` (or `Dropped`, with a reason). Change the status here and in the CSV whenever we start or finish something.
- **Phase**:
  - **App v1**: first app, after the pilot.
  - **Scale**: when running 30+ farms.
  - **North**: needed for Haryana.
  - **Later**: needs data or money first.
- **Priority**: **Must** (can't run without it) · **Should** (big benefit) · **Could** (nice to have).
- **Solves**: the problem it fixes. L1–L19 refer to `../12_current_system_gaps/limitations_matrix.csv`.
- **New?**: `NEW` = added in this round; `Existing` = already in `foundation.md` / `operations_modules.md`.
- **Rule:** after every pilot week or field visit, add what we learned. Real problems seen in the field beat ideas from a desk.

---

## The most useful new ideas (plain language)

1. **Missed-call / WhatsApp listing (F02, F03).** Many farmers won't use an app. A missed call, or a WhatsApp photo or voice note, is enough to start a listing.
2. **Village champion (F07).** A trusted local farmer earns a small fee for bringing in neighbours and filling trucks. This is the cheapest way to fix "scattered small farms".
3. **Quality dispute workflow (B03).** When a factory rejects sheaths, both sides see the photos and moisture readings from pickup, and the dispute is settled within 48 hours. That protects our margin and our relationship with the factory.
4. **Exception inbox (O02).** One screen listing everything going wrong today: late trucks, count mismatches, overdue payments, expired papers, lots about to go mouldy.
5. **Live unit economics (M07).** Our Stage 7 profit maths running on real trip costs, so we always know our real margin per sheath or tonne.
6. **Safety SOS (T06).** For drivers and agents in remote farms: accidents, snakes, fire.
7. **Consent and privacy centre (D03).** Required by India's data-protection law, and it builds trust.
8. **Factory gate slot booking (T03).** Trucks stop waiting hours at the factory; waiting time is hidden cost.
9. **Fraud checks (D02).** Duplicate photos, fake GPS, weights bigger than the truck can carry. These matter once money moves at scale.
10. **Farm and vehicle "knowledge profiles" (AI7).** The system remembers each farm's monthly output and quality and each truck's real capacity, and every planner uses that memory.
11. **SaaS for FPOs and aggregators (P05).** Later, other groups could pay to use our software for their own waste. That would be a second way to earn.

---

## Suggested build order (don't build everything at once)

| Wave | When | Features |
|---|---|---|
| **0 — Pilot** | Now | No app. Google Sheet + WhatsApp + UPI (see `../09_pilot/pilot_plan.md`) |
| **1 — App v1 core** (Must) | After the pilot | P01 offline app · D06 roles · D03 consent · F01 picture listing · A01 guided photos · A02 grading · B02 buyer specs · W01 weather go/no-go · T01 vehicle/driver · T02 GPS trip · T06 SOS · M01 ledger & receipts · O04 tasks & deadlines · O02 exception inbox · B03 disputes · M07 live unit economics · D01 event log · W03 region settings · P02 feature flags · **AI (see below): AI1 photo → waste type · AI8 defect suggestion · AI12 mould/fire risk score** |
| **2 — App v1 extras** (Should) | 1–2 months later | F04 earnings card · A04 agent day plan · T05 trip expenses · S04 shredding job cards · B07 multi-buyer routing · O03 KPI dashboard · D04 grievances · F06 tips · **AI: AI2 ops assistant · AI5 route & load planner · AI7 farm/vehicle profiles · AI9 photo quantity · AI10 voice listing · AI11 starter supply estimate · AI13 sanity checks · AI14 auto-translated messages** |
| **3 — Scale** | 30+ farms | F02/F03 missed-call & WhatsApp · F07 village champions · A03 QR tags · T03 gate slots · B01 demand board · M02 bulk payouts · M03 account check · M05 GST invoices · M06 receivables · D02 fraud checks · O01 live map · W02 capacity planner · AI7 knowledge profiles · P03 admin config |
| **4 — North** | Before Oct 2027 | S01 depots · S02 fire/mould monitoring · S03 machine booking · F09 scheme-proof report · X01 farmer-ID links · Hindi/Punjabi packs |
| **5 — Later** | With data/money | AI3 estimate-vs-actual model · AI4 reject prediction · AI6 price/demand forecasting · trained in-house grading model · A05 Bluetooth devices · I02 carbon-ready data · X03 marketplace connectors · P04 partner API · P05 SaaS |

---

---

## AI in Wave 1 (before we add many farms)

**The rule:** AI that works **without our own history** comes in Wave 1. AI that must **learn from our own data** waits for Wave 5, but Wave 1 starts **collecting that data from the first pickup**.

| Wave 1 AI | Why it works now | Guardrail |
|---|---|---|
| AI1 Photo → waste type | Ready-made vision AI already knows what leaves, husks and straw look like | Human confirms; every confirmation is saved as a label |
| AI8 Defect suggestion (mould, tears, soil) | Same vision AI, asked narrow yes/no questions on close-ups | Suggestion only; the agent decides the grade |
| AI9 Photo quantity estimate | Counting bundles/bales in a photo is a general vision task | Farmer/agent confirms; estimate vs actual is logged |
| AI10 Voice-to-listing (Kannada/Hindi) | Speech-to-text + AI form filling | Read back to the farmer before saving |
| AI11 Starter supply estimate | Uses our research ratios (palms × sheaths per palm per month); each real count updates that farm | Shown as a range, labelled "estimate" |
| AI12 Mould & fire risk score | Rules + weather forecast + moisture readings | Rules are visible and tunable |
| AI13 Sanity checks | Rules catch impossible numbers before ML fraud detection exists | Flags for review, never auto-punishes |
| AI5 Route & load planner | A standard route-planning solver needs only map distances and truck capacity | Ops can override the plan |
| AI7 Farm & vehicle profiles | Starts filling from the first trip | — |
| AI2 Ops assistant | AI answering questions over our own tables | Read-only; shows the records it used |
| AI14 Auto-translated messages | AI writes receipts and alerts in the reader's language | Key templates checked by native speakers |

**Waits for data (Wave 5):** estimate-vs-actual model (AI3), reject/quality prediction (AI4), price & demand forecasting (AI6), our own trained grading model. These need roughly one season and thousands of confirmed photos and records. Wave 1 AI generates exactly that data.

**Practical notes:**
- Vision and voice AI need internet. In offline villages, the app falls back to manual entry and runs the AI when it syncs.
- Track the cost per AI call.
- Measure accuracy every month: how often humans override the AI suggestion.

---

## Full list

### Farmer

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| F01 | Picture-tap listing (crop → waste → form → condition) | Farmer lists waste with 3–4 picture taps, no typing | L5; Stage 2 | App v1 | Must | Planned | Existing |
| F02 | Missed-call / IVR listing in Kannada/Hindi | Farmer gives a missed call; we call back with a voice menu to list waste — works on basic phones | L5 | Scale | Should | Idea | NEW |
| F03 | WhatsApp chatbot (voice notes + photos) | Farmer sends a photo/voice note on WhatsApp; the bot creates a draft listing for the agent to confirm | L5 | Scale | Should | Idea | NEW |
| F04 | Earnings & impact card | 'You earned ₹X this year from waste you used to burn; Y tonnes of burning avoided' — monthly, in their language | L3; L4 | App v1 | Should | Idea | NEW |
| F05 | Harvest/fall reminders from crop calendar | 'Your paddy harvest is due in ~2 weeks — book your baler now' / 'Dry season: stack sheaths under cover' | L2 | Scale | Should | Idea | NEW |
| F06 | Advisory tips library (voice + pictures) | How to dry, stack, store safely; snake/fire safety; what each grade means | L12; L11 | App v1 | Could | Idea | NEW |
| F07 | Village champion / referral rewards | A trusted local farmer gets a small fee for each new farmer and each full load from their village | L1; L19 | Scale | Should | Idea | NEW |
| F08 | Farmer reliability & loyalty bonus | Farmers who deliver dry, Grade-A, on-time lots get a small bonus per sheath/tonne | L12 | Scale | Could | Idea | NEW |
| F09 | Proof-of-residue-management report | One-tap PDF with GPS photos, dates and weights for government incentive claims | L7 | North | Should | Planned | Existing |
| F10 | Advance payment at booking (optional) | Small upfront amount when a pickup is booked, balance at pickup (research shows upfront money builds compliance) | L4 | Scale | Could | Planned | Existing |

### Field agent

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| A01 | Guided photo capture | App shows a frame + asks for the reference card in the photo, close-up and overview — so photos are usable for grading and AI | L12; L18 | App v1 | Must | Idea | NEW |
| A02 | Grading checklist → auto A/B/C with override reason | Stage 2 rules computed in the app; overrides become training data | L12 | App v1 | Must | Planned | Existing |
| A03 | QR/bundle tag printing & scanning | Each bundle/bale gets a tag; scan at farm, truck, factory | L10 | Scale | Should | Planned | Existing |
| A04 | Daily plan & route for agents | List of farms to visit today, ordered by mould risk and distance | L1; L2 | App v1 | Should | Idea | NEW |
| A05 | Bluetooth moisture meter & scale | Readings flow straight into the app — no typing errors | L12 | Later | Could | Idea | NEW |
| A06 | Agent performance & commission | Lots graded, reject rate on their lots, on-time pickups → incentive pay | L12 | Scale | Could | Idea | NEW |

### Transport

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| T01 | Vehicle & driver records with document expiry | RC, insurance, fitness, permit, PUC, licence + alerts | L10 | App v1 | Must | Planned | Existing |
| T02 | GPS trip trail, geofence check-ins, trip report | Where the truck went, waits, fill %, cost | L10 | App v1 | Must | Planned | Existing |
| T03 | Factory gate slot booking | Book a delivery time at the buyer's gate so trucks don't wait for hours | L9; L10 | Scale | Should | Idea | NEW |
| T04 | Back-haul / return-load matching | Find a paid load for the truck's return trip | L9 | Scale | Could | Planned | Existing |
| T05 | Trip expense capture | Driver photographs toll/fuel/loading bills; auto-added to trip cost | L16 | App v1 | Should | Idea | NEW |
| T06 | Driver/agent SOS & incident report | One button to alert ops with location (accident, snake bite, fire, breakdown) | Safety | App v1 | Must | Idea | NEW |
| T07 | Transporter marketplace / rate cards | Compare vehicle quotes per route; rate history | L9 | Scale | Could | Idea | NEW |

### Storage

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| S01 | Depot inventory by batch & age (FIFO) | Know exactly what is stored where and since when | L11; L15 | North | Should | Planned | Existing |
| S02 | Fire & mould risk monitoring | Weather + moisture + days stored → alerts; optional cheap temperature sensors in bale stacks later | L11 | North | Should | Planned | Existing |

### Machines

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| S03 | Machine booking (balers, shredders) | Book CHC/private machines before harvest; track utilisation | L8 | North | Should | Planned | Existing |
| S04 | Shredding-service job cards | For the fodder service: farmer, kg shredded, fee, payment | Stage 7 | App v1 | Should | Idea | NEW |

### Buyer

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| B01 | Buyer demand board & standing orders | Buyer posts need: grade, quantity, dates; repeats automatically | L13; L15 | Scale | Should | Idea | NEW |
| B02 | Buyer spec per contract | Each buyer's own grading rules (size, moisture, ash) | L12 | App v1 | Must | Planned | Existing |
| B03 | Quality dispute workflow | Buyer flags rejects with photos → we see our pickup photos/moisture → resolved within 48 h with a recorded decision | L12; L10 | App v1 | Must | Idea | NEW |
| B04 | Sample approval before first order | Send a 50-sheath/1-bale sample; buyer approves grade definition in the app | L12 | Scale | Could | Idea | NEW |
| B05 | Traceability & impact certificate | Per delivery: farms, dates, grades, km, burning avoided — for ESG/CSR reports | L18 | Scale | Could | Idea | NEW |
| B06 | Forward contracts & price history | Agreed quantity/price/dates; price trends per region | L14 | Scale | Could | Planned | Existing |
| B07 | Multi-buyer routing | Each lot goes to the best buyer for its grade (plates vs fodder vs mulch) | L13 | App v1 | Should | Planned | Existing |

### Money

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| M01 | Ledger, receipts, payment deadlines | Who owes whom, by when; Kannada/English receipts | L4; L16 | App v1 | Must | Planned | Existing |
| M02 | Bulk UPI payouts via payout API | Pay many farmers/drivers in one go, auto-reconciled | L4 | Scale | Should | Planned | Existing |
| M03 | Bank-account check before first payout | Validate the farmer's account/UPI name matches (penny-drop style) to avoid wrong payments | Fraud | Scale | Should | Idea | NEW |
| M04 | Price calculator shown to farmer | Shows how the price per grade is made (buyer price – transport – sorting – our fee) — builds trust | L3 | Scale | Could | Idea | NEW |
| M05 | GST invoices / e-invoice-ready, accounting export | Proper invoices; export to Tally/Excel for the CA | L17 | Scale | Should | Idea | NEW |
| M06 | Receivables & buyer payment score | Overdue tracking, reminders, buyer reliability score; later invoice financing (e.g., TReDS — verify fit) | L16 | Scale | Should | Planned | Existing |
| M07 | Live unit economics per trip/lot | ₹ margin per sheath/tonne from real costs — the Stage 7 model running on real data | Stage 7 | App v1 | Must | Idea | NEW |

### Weather

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| W01 | Weather snapshot + pickup go/no-go | See operations_modules.md | L2 | App v1 | Must | Planned | Existing |

### Planning

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| W02 | Supply forecast & capacity planner | Expected tonnes per village per week vs trucks/machines/buyers available | L15; L2 | Scale | Should | Planned | Existing |
| W03 | Region & season settings (config) | Crops, calendars, languages, units, schemes per region — no code changes to enter a new state | Stage 12 | App v1 | Must | Planned | Existing |

### Ops

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| O01 | Control-tower live map | All listings, agents, trucks, depots and buyers on one map | L10; L18 | Scale | Should | Idea | NEW |
| O02 | Exception inbox | One list of everything going wrong: late pickups, count mismatch, overdue payments, expired documents, high mould risk | L10; L4 | App v1 | Must | Idea | NEW |
| O03 | KPI dashboard | ₹ margin/tonne, truck fill %, reject %, payment-on-time %, farmer repeat rate | Stage 7 | App v1 | Should | Idea | NEW |
| O04 | Task list with deadlines & escalation | See operations_modules.md §4.2 | L4 | App v1 | Must | Planned | Existing |

### Trust

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| D01 | Append-only event log & photo fingerprints | Permanent diary; tamper detection | L18 | App v1 | Must | Planned | Existing |
| D02 | Fraud checks | Duplicate photos, GPS spoofing, same person with many IDs, weights that don't match vehicle capacity, sudden grade inflation | L10 | Scale | Should | Idea | NEW |
| D03 | Consent & privacy centre | Record consent; farmer can see/delete their data; GPS only during trips (DPDP Act) | Stage 8 | App v1 | Must | Idea | NEW |
| D04 | Grievance & feedback channel | Farmer/driver/buyer can complain by voice/WhatsApp; tracked to resolution | L19 | App v1 | Should | Idea | NEW |
| D05 | Village transparency report | Monthly: tonnes bought, ₹ paid, burning avoided per village | L19 | Scale | Could | Planned | Existing |
| D06 | Roles & permissions by region/organisation | Each user sees only what they should | Stage 10 | App v1 | Must | Planned | Existing |

### Impact

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| I01 | Burning-avoided & emissions calculator | Estimates CO₂/PM avoided per tonne diverted (method to be chosen; label as estimate) | L18 | Scale | Could | Idea | NEW |
| I02 | Carbon-credit-ready data trail | Keep records in a form a carbon standard could audit later — no promises now | L18 | Later | Could | Idea | NEW |

### Integrations

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| X01 | Government farmer IDs | Link to state/national farmer registries where allowed (e.g., Karnataka FRUITS, AgriStack farmer ID, Haryana MFMB — verify access rules) | L7 | North | Could | Idea | NEW |
| X02 | Weather, maps, payouts, Vahan, e-way bill APIs | Plug-ins chosen per region | Various | Scale | Should | Planned | Existing |
| X03 | Marketplace connectors | List our graded lots on partner marketplaces (e.g., BiofuelCircle) when useful | L13 | Later | Could | Idea | NEW |

### Platform

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| P01 | Offline-first, low-end Android, small app size | Works in villages with weak network on cheap phones | L5 | App v1 | Must | Planned | Existing |
| P02 | Feature flags per region | Switch modules on/off (machine booking, depots) per state | Stage 12 | App v1 | Must | Idea | NEW |
| P03 | Admin config screens | Ops can change prices, grades, taxonomy, languages without a developer | Stage 12 | Scale | Should | Idea | NEW |
| P04 | Partner API & data export | Buyers/partners pull their delivery data; full export for us | L18 | Later | Could | Idea | NEW |

### Business

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| P05 | SaaS / white-label for FPOs, CHCs and other aggregators | Other organisations use our software for their own waste flows — a second revenue line | Business | Later | Could | Idea | NEW |

### AI

| ID | Feature | What it means | Solves | Phase | Priority | Status | New? |
|---|---|---|---|---|---|---|---|
| AI1 | Photo → waste-type suggestion (human confirms) | A ready-made vision AI names the waste in the photo; agent/farmer confirms. No training data needed | Stage 10 | App v1 | Must | Planned | Existing |
| AI2 | Ops assistant over our own data | Ask 'what was last week's reject rate in Gubbi?' in plain language; read-only, cites the records it used | Stage 10 | App v1 | Should | Planned | Existing |
| AI3 | Estimate-vs-actual quantity model | Learns how farmer estimates compare with real counts | L15 | Later | Could | Planned | Existing |
| AI4 | Reject & quality prediction (weather + farm + storage days) | Warns before a lot goes bad | L12 | Later | Could | Planned | Existing |
| AI5 | Route & load optimisation | Best pickup order and vehicle per day, using a standard route-planning solver + map distances + each vehicle's capacity — works from day 1 (no history needed); gets better as real travel times are logged | L1; L9 | App v1 | Should | Planned | Existing |
| AI6 | Price & demand forecasting | When to sell, where, at what price | L14 | Later | Could | Planned | Existing |
| AI7 | Farm & vehicle knowledge profiles | System remembers each farm's monthly yield/grade pattern and each vehicle's real capacity — used by every planner; starts in Wave 1 from the first trip | Stage 10+ | App v1 | Should | Idea | NEW |
| AI8 | Visible-defect suggestion from close-up photos | Vision AI flags likely mould spots, tears, blackening, soil; agent confirms → feeds the A/B/C grade | L12 | App v1 | Must | Idea | NEW |
| AI9 | Photo-based quantity estimate | AI counts bundles/bales in a photo (or estimates a heap's size against the reference stick) → suggested quantity, farmer/agent confirms | L1; L15 | App v1 | Should | Idea | NEW |
| AI10 | Voice-to-listing in Kannada/Hindi | Farmer speaks ('about 20 bundles of dry areca sheaths, ready on Friday'); speech-to-text + AI fills the listing form for confirmation | L5 | App v1 | Should | Idea | NEW |
| AI11 | Starter supply estimate from research | Expected sheaths per farm per month = palms/acres × research ratios (Stage 1–2); every real count updates the farm's own estimate (learning starts from day 1) | L15 | App v1 | Should | Idea | NEW |
| AI12 | Mould & fire risk score (rules + weather) | Combines moisture reading, days stored, humidity/rain forecast, heat → Low/Medium/High; tuned with pilot data | L11; L12 | App v1 | Must | Idea | NEW |
| AI13 | Smart sanity checks (rule-based anomaly flags) | Flags impossible numbers: weight > vehicle capacity, count jumps, same photo reused, payment to a new account — before full ML fraud detection | L10; D02 | App v1 | Should | Idea | NEW |
| AI14 | Auto-translated messages & summaries | Receipts, alerts, trip and dispute summaries generated in the reader's language; key templates reviewed by native speakers | L5 | App v1 | Should | Idea | NEW |

---

## Notes and things to verify
- **Government registries** (X01): Karnataka FRUITS, the national AgriStack farmer ID, and Haryana Meri Fasal Mera Byora. Check the access rules and whether a private company may link to them before building anything.
- **Invoice financing** (M06): check whether TReDS or similar fits our size and buyer type.
- **Emissions calculator** (I01, I02): pick a published method and always label results as estimates. Never sell carbon claims without a proper standard.
- **Bank-account checks** (M03): confirm DPDP-compliant consent and the payout provider's verification features.
