# Operations modules — Weather, Transport (vehicle, driver, GPS), Logs, Payments & Task deadlines

*Design notes only — no code. Added 12 Oct 2026 on Saksham's request. Extends `foundation.md`. Tags: FACT / ESTIMATE / ASSUMPTION / HYPOTHESIS; sources → `../SOURCES.md`.*

---

## 0. Plain-language summary

Our system must be able to answer four questions at any moment:

1. **"Is today a good day to collect?"** → **Weather module.**
2. **"Which truck and which driver carried which sheaths, from which farm, along which road, and did everything arrive?"** → **Transport module**: vehicle record, driver record, GPS trip, and the count at every hand-over.
3. **"Who did what, and when?"** → **Logs**: a permanent diary of every action that nobody can secretly change.
4. **"Who must we pay, how much, by when, and has it been paid?"** → **Payments & task deadlines**: every job has an owner and a due time, and every payment has a method, a trigger and a deadline.

The guiding idea is **"count at every hand-over, pay on time, record everything"**. That builds trust with farmers, drivers and factories, which is our real product.

---

## 1. Weather module

(Full background in `../11_seasons_weather/report.md`.)

**Data stored — `WeatherSnapshot`:** location (farm, or the nearest hobli station), time, temperature, humidity, rainfall in the past 24 h and 72 h, rain probability for the next 24 h, wind, source (IMD / commercial API / KSNDMC), and forecast vs observed.

**When a snapshot is taken (automatically):**
- when a listing is created,
- when a pickup is scheduled and on the morning of the pickup,
- at the start and end of each trip,
- when a batch is delivered.

**Decisions it drives (rules first, AI later):**
- **Pickup go / no-go** (rain probability, rain in the past 24 h, covered storage or not), with an automatic reschedule message to the farmer and driver.
- **Drying and stacking advice** to farmers (SMS or voice in Kannada).
- **Mould-risk score** for lots waiting at farms → decides the pickup order.
- **Fire-risk alerts** in hot, dry months.
- **Tarpaulin made mandatory** when rain is forecast on the route.
- **Monthly operating plan** follows the season calendar (`../11_seasons_weather/season_calendar.csv`).

**Later (after a season of data):** predicting the grade mix from weather + farm, and predicting supply by month.

---

## 2. Transport module: vehicle, driver, GPS, trip reports

### 2.1 Vehicle record (`Vehicle`)
| Field | Why |
|---|---|
| Registration number, type (Tata Ace / 407 / 14-ft / tractor-trolley), body length × width × side height | Identity; **deck volume** decides how much waste fits |
| Rated payload (kg) **and measured capacity per material** (e.g., "14-ft = 2,600 flattened sheath bundles" from load tests) | **"Vehicle knowledge"**: the system learns how much of each waste each vehicle really carries, and plans loads with it |
| Owner / transporter (link to `Transporter`) | Who we pay |
| Documents with expiry dates: **RC, insurance, fitness, permit, PUC** (photo + number + expiry) | Legal and safety check before each trip; expiry alerts |
| Verification status | Vahan-based RC lookup services can return owner, insurance expiry, PUC and vehicle category [S105]; these are commercial vendors, so verify manually in the pilot |
| GPS source (driver's phone / fitted tracker / none) | How we track |
| Trip history, average fill %, delays, damage or loss incidents | Choosing better vehicles |

### 2.2 Driver record (`Driver`)
| Field | Why |
|---|---|
| Name, phone, preferred language, photo | Identity and communication |
| **Driving licence number, class and expiry** (photo) | Legal; Sarathi is the official licence system; no public verification API was found, so check manually [S105] |
| Linked transporter, emergency contact | Accountability and safety |
| **Consent to GPS tracking during trips** (recorded) | Privacy (DPDP Act) |
| Performance: on-time %, count mismatches, incidents, farmer and buyer feedback | Driver report card |

### 2.3 Transporter record (`Transporter`)
Name, PAN, bank/UPI details, number of goods vehicles owned, and the **TDS declaration**: a transporter owning **≤10 goods carriages** who gives a PAN declaration is exempt from TDS under section 194C(6). Keep the declaration on file [S106]; verify with a CA under the new Income-tax Act numbering. Also their rate card (per trip or per km) and their Udyam (MSME) status (this affects payment deadlines; see §4).

### 2.4 Trip (`Trip`, `TripStop`, `GPSPoint`)
**Before the trip (checklist in the driver's link or app):**
- vehicle and driver assigned, documents valid (automatic check),
- **empty-deck photo**, tarpaulin and ropes on board, odometer photo,
- weather check passed.

**During the trip:**
- **GPS trail** from the driver's phone, a location point every 30–60 s, **only while the trip is active**, buffered offline when there's no signal. A fitted tracker is an option later for regular vehicles (ASSUMPTION: a few thousand rupees plus a SIM).
- **Geofence check-in/out** at every farm and at the buyer gives automatic arrival, waiting and departure times.
- **At each pickup stop:** bundles loaded per grade and a photo of the load. The farmer confirms the count with an **OTP or thumbs-up reply**, and the driver confirms the same count.
- **Load covered** photo before leaving.

**At delivery:**
- **Proof of delivery**: buyer's count of accepted and rejected sheaths per grade with reasons, a weighbridge slip photo if weighed, and a buyer OTP or signature.
- Odometer photo, end time.

**Automatic trip report (one page, also sent on WhatsApp):**
- route map, km, total time and time per stop (driving, waiting, loading),
- weather on the way,
- **load vs vehicle capacity (fill %)**,
- counts at farm → truck → buyer, and any mismatch,
- trip cost and cost per sheath/tonne,
- delays and incidents.

### 2.5 Chain of custody (how vehicle records protect the waste record)
Every **batch** gets a tag (a printed QR or a simple code written on the bundle tag). The count is taken at three hand-overs:

| Hand-over | Who confirms | Recorded |
|---|---|---|
| Farm → our agent (graded count) | Farmer (OTP) + agent | Batch count per grade, moisture, photos |
| Agent → vehicle (loading) | Driver | Bundles loaded, linked to the trip and vehicle |
| Vehicle → buyer (delivery) | Buyer | Accepted / rejected per grade + reasons |

If the three counts don't match, the system **flags a mismatch** and creates a task to resolve it. Because each batch is linked to a vehicle, driver and GPS trail, we can always answer **"where did these sheaths go?"**. Over time, the vehicle's own history ("this 14-ft truck carries ~2,600 bundles") helps **plan full loads** and **catch wrong counts**.

---

## 3. Logs (the permanent diary)

- **`EventLog`** is append-only: every create, update and delete stores **who, what (old → new value), when, where (device GPS) and which device**. Nothing is overwritten. Corrections are new entries that point to the old one.
- **Photos** are stored with their time and location, plus a fingerprint (hash) so a swapped photo can be spotted.
- **Daily automatic backups** of the database and photos.
- **Reconciliation reports:**
  - daily: counts (farm vs truck vs buyer),
  - weekly: money (paid out vs received vs owed),
  - monthly: per-farmer statements.
- **Audit views:** a timeline of any batch, trip, farmer or payment.
- **Why it matters:** settles disputes ("I gave you 600 sheaths, not 550"), builds trust, supports GST/tax records, and gives clean training data for AI later.

---

## 4. Payments & task deadlines

### 4.1 Who gets paid, how and when
| Party | What for | Method | Trigger | Deadline (our standard) | Tag |
|---|---|---|---|---|---|
| **Farmer** | Graded sheaths at pickup (A/B/C price) | **UPI** (direct, or via a payout API later) | Farmer confirms the batch count at pickup | **Same day, target within 2 hours; never later than 24 h** | ASSUMPTION (our trust rule) |
| **Farmer**, rejects at the factory | — | — | — | **We absorb the factory's rejects** (we paid on our own grading), so grading errors are ours to fix | ASSUMPTION (policy) |
| **Field labour** (sorting, loading) | Daily work | UPI or cash with a receipt | End of the work day | **Same day** | ASSUMPTION; minimum wage floor [S55] |
| **Transporter / driver** | Trip | UPI / IMPS to the transporter | Proof of delivery recorded | **Within 24–48 h of delivery**. If the transporter is a registered micro/small enterprise, legally **≤45 days** under MSMED Act s.15, or our tax deduction is disallowed under s.43B(h) [S107]. Collect the 194C(6) declaration [S106] | FACT [S106, S107] / ASSUMPTION (our 48 h target) |
| **Shredding service** (farmer pays us) | Shredding per kg | Farmer pays by UPI QR | Job completed, kg recorded | On completion | ASSUMPTION |
| **Buyer** (plate unit / dairy society) pays us | Accepted sheaths / fodder | Invoice → UPI / NEFT | Delivery accepted | **Agreed terms, 7–15 days**. If we register as a micro enterprise (Udyam), buyers must pay us within the agreed term, max **45 days** [S107] | FACT [S107] / ASSUMPTION |

**Payment rails:**
- **UPI** for small amounts. Standard UPI payments carry zero MDR, but gateways may charge platform fees [S108].
- **Payout APIs** (e.g., RazorpayX, Cashfree) for automated bulk payouts later, at roughly **₹2–5 per payout** (third-party estimate, signal) [S108].
- **NEFT/IMPS** for larger buyer payments.
- **Cash only as an exception**, always with a receipt in the log.

**Receipts:** every payment generates a Kannada/English receipt (SMS/WhatsApp) with batch codes, counts, grade prices and the UPI reference.

**Ledger:** each party (farmer, transporter, labour, buyer) has a running balance: owed, paid and overdue. Money in and money out are reconciled weekly.

### 4.2 Task deadlines (the "timely requirements")
Every operational job is a **`Task`** with an owner, a due time, a status (open / in progress / done / overdue), reminders and escalation:

| Task | Owner | Due (our standard, ASSUMPTION) | Reminder / escalation |
|---|---|---|---|
| Respond to a new farmer listing | Ops | Within 24 h | Escalate to admin after 24 h |
| Farm visit / grading | Field agent | Within 3 days of listing (sooner if the mould-risk score is High) | Weather may reschedule it automatically |
| Book a vehicle for a confirmed full load | Ops | 1 day before pickup | Alert if no vehicle 12 h before |
| Vehicle and driver document check | System | Before each trip | Block the trip if anything is expired |
| Pickup | Driver + agent | Scheduled window | Auto-alert if late by more than 1 h |
| **Farmer payment** | Ops | **Within 2 h of the pickup count (max 24 h)** | Alert at 2 h, escalate at 12 h |
| Labour payment | Ops | End of day | — |
| Delivery + proof of delivery | Driver | Same day | Alert if not delivered by evening |
| Buyer invoice | System | **At delivery (automatic)** | — |
| **Transporter payment** | Ops | **≤48 h after proof of delivery** | Alert at 24 h |
| **Buyer payment follow-up** | Ops | Due date per terms | Reminders 2 days before, on the due day, and 1 day after; escalate at 7 days overdue |
| Count-mismatch resolution | Ops | 48 h | Escalate |
| Document expiry renewal (vehicle/driver) | Transporter | 15 days before expiry | Alerts at 30 and 15 days |
| Weekly reconciliation (counts + money) | Admin | Every Monday | — |
| Monthly farmer statement | System | 1st of the month | — |

---

## 5. New data entities (added to the list in `foundation.md`)

| Entity | Why |
|---|---|
| `WeatherSnapshot` | Weather at each listing, pickup, trip and delivery; drives go/no-go and future AI |
| `Vehicle` + `VehicleDocument` | Capacity knowledge per material; legal documents with expiry |
| `Driver` | Licence, consent, performance |
| `Transporter` | Who owns the vehicles and gets paid; PAN/TDS declaration; MSME status |
| `TripStop` + `GPSPoint` | Where and when the vehicle was; arrival, wait and departure times |
| `CustodyCheck` | Count at each hand-over (farm → truck → buyer) with confirmations |
| `Task` | Every job with owner, due time, status, reminders |
| `LedgerEntry` (payment obligations) | What is owed to or by whom, the due date, and the paid reference |
| `Receipt` | Proof sent to farmers, transporters and buyers |

---

## 6. What to do in the pilot vs later

| Feature | Week 1 (manual) | Weeks 2–4 (first app) | Later |
|---|---|---|---|
| Weather | Check the IMD / Meghasandesha forecast each morning; write rain/humidity in the sheet | Auto weather snapshot + pickup go/no-go rule | Prediction models; KSNDMC hobli data |
| Vehicle & driver | Write vehicle number, type, owner, driver name/phone; photo of RC, insurance and licence | Vehicle/driver records with expiry alerts; measured capacity per material | Vahan-based verification API; fitted GPS trackers |
| GPS & trip | Driver shares live location on WhatsApp/Google Maps; we note times at each stop | In-app GPS trail during trips, geofence check-ins, auto trip report | Route optimisation |
| Chain of custody | Count at farm, at loading and at the factory, written + photographed | Batch tags + OTP confirmations + mismatch alerts | QR scanning, weighbridge integration |
| Logs | Sheet with change history + WhatsApp photos | Append-only event log, daily backups | Anomaly detection |
| Payments | UPI to farmer at pickup; screenshot ref in the sheet; pay the driver after delivery | Ledger, receipts in Kannada, deadline reminders | Payout API bulk payouts; automatic buyer reminders |
| Task deadlines | Checklist on paper/WhatsApp | Task list with due times and alerts | Full SLA dashboard |

---

## 7. Open questions
1. Will hired drivers agree to app-based GPS tracking during trips? Is a per-trip incentive needed?
2. Can farmers confirm counts by OTP, or is a voice/thumbs-up reply on WhatsApp better?
3. Commercial terms for weather APIs and Vahan verification services at small scale.
4. Payment-terms norm among plate units (cash on delivery vs 15–30 days).
5. CA advice: TDS on transport payments under the new Income-tax Act numbering; whether paying farmers through us makes us a "trader" for GST.
