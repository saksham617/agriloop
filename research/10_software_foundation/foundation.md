# Stage 10 — Software foundation (design notes only — no code)

*Prepared 12 Oct 2026. Translates Stages 1–9 into what the software must know and record. Kept minimal for the pilot. The repo already has an **Expo (React Native) app connected to Supabase** (`mobile/`). These notes assume that stack (Supabase Auth phone OTP, Postgres with row-level security, Storage for photos), but nothing here depends on it.*

---

## 1. Plain-language summary

- **Week 1 needs almost no software.** A **shared spreadsheet + WhatsApp + UPI + phone camera** is enough to run the pilot. The app should be built *after* the pilot proves the numbers, using the **exact fields we logged by hand**.
- **The first app version has 3 jobs:** (1) a farmer or field agent lists sheaths with **picture taps**, (2) a field agent **grades, counts and records a pickup**, (3) we (ops) **plan a trip, record the delivery and the buyer's rejects, and see the margin**.
- **AI on day 1 is honest and small:** a pre-trained image model *suggests* the waste type (a human confirms it), grading is **rule-based** (Stage 2), and margin per tonne is **just arithmetic**. Prediction features (quantity, price, quality, routes) need **a season of data** first.
- **Log the right things from day one**, so AI is possible later: farm location, sheath counts, grades, moisture, photos, estimated vs actual quantities, times, costs, rejects and reasons, prices.
- **The full, living feature list** (78 features, with phase, priority and status, updated as we build; includes the **AI-in-Wave-1** plan) is in **`feature_backlog.md`** / `feature_backlog.csv`.
- **Built for many regions from day one, not just Bengaluru.** Region, crop calendar, languages, units, grading rules, prices, schemes and tax settings are **data per region**. Modules such as machine booking, storage depots and forward contracts are designed now and switched on when we enter Haryana. See `../12_current_system_gaps/scale_north_design.md`; the limitations this system fixes are in `../12_current_system_gaps/report.md`.
- **Four operations modules are core, not extras** (full design in **`operations_modules.md`**):
  1. **Weather.** Pickup go/no-go, drying advice, mould and fire alerts, and a weather snapshot on every record. The season plan is in `../11_seasons_weather/`.
  2. **Transport.** Vehicle and driver records with document expiry, measured capacity per material, GPS trip trail, a count at every hand-over (farm → truck → buyer), and automatic trip reports.
  3. **Logs.** An append-only event diary, photo fingerprints, and daily/weekly reconciliation.
  4. **Payments and task deadlines.** Farmer paid by UPI within 2 h of pickup, transporter within 48 h of delivery, and buyer invoices raised at delivery with reminders. Every job has an owner and a due time.

---

## 2. Roles

| Role | Login | Language | What they do (pilot) | Later |
|---|---|---|---|---|
| **Public visitor** | None | EN/KN/HI | Read what we buy, grades with photos, prices, how to contact us | Price board, success stories |
| **Farmer** | Phone + OTP | **Kannada first**, then English, Hindi; **voice prompts** and big pictures | Tap crop → waste → form; give a rough quantity (picture of bundles/piles); choose a pickup window; see grade and payment | Self-service listings, payment history, voice input |
| **Field agent / ops (us)** | Phone + OTP | EN/KN | Create listings *for* farmers (most farmers won't self-list at first), grade, count, weigh, photograph, pay | Multiple agents, performance view |
| **Driver (hired)** | Phone + OTP or **no login: a trip link via SMS/WhatsApp** | KN/HI | See pickup stops and drop point, mark arrived/loaded/delivered, add a photo | GPS trail, proof of delivery |
| **Processor (organisation, multiple users)** | Phone/email + OTP; organisation account | EN/KN | State needs (grade, quantity, dates); accept/reject a delivery with reasons; confirm payment | Forward contracts, quality dashboards, traceability reports |
| **Enterprise buyer** (end buyer: dairy society, landscaper) | Same as processor | EN/KN | Order fodder/mulch; confirm receipt | ESG/traceability reports |
| **Admin** (us) | Email + OTP + 2FA | EN | Prices per grade, users, taxonomy, see all data, margin dashboard | Analytics, model monitoring |

**Pilot shortcut:** only **ops/field agent** and **admin** roles need real screens. Farmers, drivers and buyers can be served through **SMS/WhatsApp messages and links** in the first weeks.

---

## 3. Categorisation in the app (Stage 2 → screens)

**Tap flow (farmer or agent), 3–4 taps, no typing:**
1. **Crop**: big photo tiles (Areca, Coconut, Sugarcane, Maize…). In the pilot, show **Areca only**, with the others greyed out as "coming soon", to avoid confusing choices.
2. **Waste type**: photo tiles (Sheath, Frond, Husk…) from `taxonomy.json`.
3. **Form**: photo tiles (Loose pile / Tied bundles / Flattened stack).
4. **Condition**: Dry / Wet (photo and a 1-line voice hint: "Does it crackle when bent?").
5. **Quantity**: pictures, not numbers: "about 1 bundle / 5 bundles / a heap as tall as a person / a tractor load". The app stores both the **picture choice** and the **converted estimate** (pieces or tonnes) using the conversion table.

**Auto-filled fields:** code (`ARECA.SHEATH.BUNDLED.DRY`), default unit (pieces), language labels, GPS location (with permission), timestamp, farmer ID, **season month**, **suggested grade from photo** (shown as "suggested", never final), and the estimated weight from the count × kg per piece.

**Grading screen (agent):** a checklist per Stage 2 (`quality_grading.csv`): moisture reading (typed, or via a Bluetooth meter later), mould yes/no, width ≥30 / 20–30 / <20 cm, damage, colour card match, cleanliness. The app **computes A/B/C by rule** and the agent can override **with a reason** (overrides are training data).

**Taxonomy management:** `taxonomy.json` is the single source. Admins can add crops and wastes without app releases. Every code is stable forever: never reuse a code.

---

## 4. What to log from day one (so AI/ML is possible later)

| Group | Fields | Used later for |
|---|---|---|
| Farm | GPS polygon or point, village/taluk/district, crop, **area (acres)**, palm count/age, irrigation type | Supply forecasting, route planning |
| Farmer | Phone (hashed for analytics), language, consent record, UPI ID | Payments, communication |
| Listing | Waste code, **farmer's estimate** (picture choice + converted), photos, date, availability window | Estimate-vs-actual model |
| Quality check | Per lot: counts per grade, **moisture at pickup**, mould, width bucket, damage, colour, **photos (close-up + overview with reference card)**, agent override + reason | Image grading model, quality prediction |
| Weighing | Sample weights (e.g., 50 sheaths per grade), total weight if weighbridge used | Pieces↔tonnes conversion |
| Trip | Vehicle type, hire cost, driver, planned vs actual stops, **GPS trail**, start/arrival/loading/waiting/unloading **times**, km, load (bundles) | Route optimisation, cost model, fill rate |
| Delivery | **Moisture at delivery**, buyer's accepted count per grade, **rejects + reasons** (picklist + photo), buyer price per grade | Reject prediction, grading calibration |
| Money | Farmer payment (amount, time, UPI ref), buyer invoice & payment date, all costs (labour, vehicle, bags, shredding) | **Margin per tonne**, working capital |
| Fodder trial | Household, kg given, acceptance (ate / partly / refused), milk change (reported), willingness to pay | Fodder go/no-go, demand model |
| Event log | Every create/update with who/when/where | Audit, anomaly detection |

**Rules:** store **raw measurements**, not just grades. Store **both estimate and actual**. Store the **units** (pieces vs kg). Keep photos at a sensible resolution with EXIF time/location. Ask for **consent** for photos and location (see Stage 8: DPDP Act).

---

## 5. AI/ML, staged honestly

### Works on day 1 (no historical data needed); the full Wave 1 AI list is in `feature_backlog.md`
| Feature | How | Guardrail |
|---|---|---|
| **Waste-type suggestion from a photo** | A general pre-trained image model (zero-shot classification or a vision-capable LLM) picks among the few crop/waste options on screen | Always **human-confirmed**; log the confirmation as a label |
| **Visible defect flags** (mould spots, tears) | Same model asked a narrow yes/no on close-ups | Suggestion only; agent decides |
| **Rule-based grading** | Stage 2 rules (moisture, width, mould, damage) → A/B/C | Rules are editable per buyer |
| **Auto batch report** | Farm → lot → trip → delivery summary PDF/WhatsApp message with counts, grades, moisture, photos | Shows measured data only |
| **Profit-per-tonne / per-sheath calculator** | Stage 7 formulas using the actual trip and lot data | Shows which inputs are assumed and which are measured |
| **Data-aware assistant** (ops) | An LLM that answers "what was our reject rate last week?" over our own tables (read-only) | Cites rows; no auto-actions |
| **Kannada/Hindi text and voice prompts** | Pre-recorded audio + reviewed translations | Native speaker review |

### Needs a season (6–12 months) of logged data
| Feature | Data needed | Earliest |
|---|---|---|
| **Quantity prediction** (sheaths per farm per month) | Repeated counts per farm × month, palm counts, irrigation | After ~1 season, across 30+ farms |
| **Quality prediction** (grade mix by farm/month/weather) | Graded lots + weather | ~1 season |
| **Image-based grading model** (trained on our photos) | Thousands of labelled close-ups with agent-confirmed grades | ~2–5k labelled photos |
| **Price prediction** | Our transaction prices + unit demand + fodder market | 1+ year |
| **Route optimisation** | GPS trails, stop times, listings density | When running 10+ stops a day |
| **Anomaly detection** (weights, rejects, payments) | Event log baseline | ~3 months of steady operations |

---

## 6. Minimum pilot feature list (what week 1–4 actually needs)

**Week 1 (no app):**
1. A Google Sheet with tabs: Farms, Listings, Quality checks, Trips, Deliveries, Payments, Fodder trials. The columns match Section 7 entities.
2. A WhatsApp group with the plate unit; UPI for payments; phone camera; printed grading/colour card.

**Weeks 2–4 (first app, ops-only):**
1. **Phone + OTP login** for ops/field agent and admin.
2. **Farm & farmer registration** (with a consent checkbox and recorded consent).
3. **Listing creation** with picture taps (Areca → Sheath → Form → Condition) + picture-based quantity.
4. **Quality check screen** with the Stage 2 checklist → auto grade + override reason + photos.
5. **Trip record**: vehicle, cost, stops, times (manual buttons), load count.
6. **Delivery record**: accepted/rejected per grade + reasons + buyer price.
7. **Payment record**: farmer UPI ref (manual entry); buyer payment status.
8. **Margin view**: per trip and per sheath/tonne using actual numbers.
9. **Offline-first** capture (rural network), syncing when online.
10. **Kannada + English** labels for all field screens.
11. **Weather snapshot** auto-attached to listings, pickups and trips, plus a simple pickup go/no-go rule.
12. **Vehicle & driver records** with document photos and expiry alerts, and measured load capacity per material.
13. **GPS trip trail** from the driver's phone (only during trips, with consent), geofence check-ins, and a one-page trip report.
14. **Count at each hand-over** (farm → truck → buyer) with mismatch alerts.
15. **Ledger + receipts + task deadlines**: farmer paid within 2 h of pickup, transporter within 48 h of delivery, buyer reminders.

### "NOT now" list
- Farmer self-service app (use agent-assisted listing + SMS first)
- A full driver app (weeks 2–4 use a light trip link: checklist, GPS during the trip, stop check-ins, delivery photo)
- Processor/buyer portals, ordering, contracts
- In-app payments/escrow (use UPI and record the ref)
- Marketplace bidding or dynamic pricing
- Route optimisation, demand/price forecasting, trained image models, weather-based quality prediction, payout-API automation, Vahan verification APIs, fitted GPS trackers
- Carbon credits, ESG dashboards, traceability reports as a paid product
- Multiple crops/wastes beyond areca sheath (keep the taxonomy, hide the screens)
- Hindi (add after Kannada works), voice input
- IoT / Bluetooth moisture meters, weighbridge integration
- Web dashboard polish; one simple admin table view is enough

---

## 7. Core data entities (pilot)

| Entity | Why we need it (one line) |
|---|---|
| **Farm** | Where the waste comes from: location, area, palms, irrigation. This is the basis for supply estimates and routing. |
| **Farmer** | Who we pay and talk to: language, consent, UPI. Kept separate from Farm because one farmer can have several farms. |
| **WasteListing** | "This farm has roughly this much of this waste code available in this window": the farmer's estimate and photos. |
| **Batch (Lot)** | A physical, counted group of sheaths from one listing, given a grade, so it can be traced farm → lot → delivery. |
| **QualityCheck** | The measurements (moisture, width, mould, damage, photos) and the rule-based grade plus any override. One batch can have a check at pickup and another at delivery. |
| **Trip** | One vehicle run: cost, stops, times, load, GPS. This is the unit of transport cost and truck fill. |
| **Delivery** | What arrived at the buyer: accepted and rejected counts per grade, reasons, price. This is where margin is realised. |
| **Buyer (Organisation)** | A plate unit, dairy society or landscaper, with its users, grade rules and payment terms. |
| **Payment** | Money in (buyer) and out (farmer, vehicle, labour), with UPI/bank refs and dates. Needed for margin and working capital. |
| **EventLog** | Append-only record of every change (who, what, when, where): audit trail, dispute resolution, and future anomaly detection. |

*(Pilot extra: **FodderTrial**: household, kg given, acceptance, reported milk change, willingness to pay. This can live as a simple table or a sheet.)*

**Operations entities** (details in `operations_modules.md` §5):

| Entity | Why |
|---|---|
| **WeatherSnapshot** | Weather at each listing, pickup, trip and delivery. |
| **Vehicle** + **VehicleDocument** | Capacity per material ("vehicle knowledge") and RC/insurance/fitness/permit/PUC expiry. |
| **Driver** | Licence, GPS consent, performance. |
| **Transporter** | Owner, PAN/TDS declaration, MSME status. |
| **TripStop** + **GPSPoint** | Route, arrival, wait and departure times. |
| **CustodyCheck** | Count confirmed at each hand-over. |
| **Task** | Owner, due time, reminders, escalation. |
| **LedgerEntry** | Who owes whom, by when, and the paid reference. |
| **Receipt** | Proof sent to each party. |

**Key relationships:** Farmer 1–n Farm · Farm 1–n WasteListing · WasteListing 1–n Batch · Batch 1–n QualityCheck · Trip n–n Batch (via stops) · Delivery 1–n Batch, n–1 Buyer · Payment links to Batch/Delivery/Trip.

**Access (row-level) rules, conceptually:** a farmer sees only their farms, batches and payments; a buyer sees only deliveries to their organisation; a driver sees only their trip; ops/admin see all.

---

## 8. What this means for us (plain language)

- **Don't build the app this week.** Run the pilot on a spreadsheet and WhatsApp. That spreadsheet *is* the app's data design.
- **Build for the field agent first, not the farmer.** Farmers will trust a person before a screen. The app should make *our* agent fast and accurate.
- **The "AI" we can honestly promise now** is: photo suggestions confirmed by humans, rule-based grading, and correct margin maths. Everything predictive comes after we've logged a season of real data.
- **Every reject reason and every estimate-vs-actual pair we record is future training data.** That data is the long-term moat.

---

## 9. Open questions
1. Will farmers share UPI IDs and accept SMS/WhatsApp messages in Kannada? Is voice better?
2. How reliable is mobile data in the chosen villages (offline-first needs)?
3. Which simple Bluetooth moisture meters work with phones, and at what price (later)?
4. DPDP Act consent wording for farmers (get advice).
5. Do plate units want a digital rejection record, or will a WhatsApp photo do?
