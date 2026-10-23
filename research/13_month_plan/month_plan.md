# One-month plan (13 Oct – 12 Nov 2026): field work and software, step by step and connected

*Prepared 12 Oct 2026. This is the master plan; the files linked below hold the details. Tags: FACT / ESTIMATE / ASSUMPTION / HYPOTHESIS; sources → `../SOURCES.md`.*

| Detail file | What's in it |
|---|---|
| **`tomorrow_and_trip1_simple.md`** | **Printable: tomorrow's calls hour by hour + Trip 1 (rented car) timetable, roles and packing list** |
| `first_farm_visit_protocol.md` + `farm_visit_form.csv` | Exactly what to measure and ask on the first farm visits (the form is also the first database design) |
| `field_itinerary.md` | Trip-by-trip plan: where, when, how to travel, cost |
| `call_scripts.md` | Who to call this week, with scripts in English and Kannada |
| `transport_setup.md` | Our small transport system: transporter panel, rate card, trip SOP |
| `next_focus_after_sheaths.md` | What comes after sheaths, and when |
| `funding_pack/` | Investor brief, pitch outline, budget & ask for the principal |
| `software_build_plan.md` | Day-by-day software build + **dependency map** (what starts now vs what waits for field outputs) |

---

## 0. Tomorrow (Tue 13 Oct): start here

**Field (morning):**
- [ ] Make calls 1–4 in `call_scripts.md` (Navami, Greense, Sri Agro, KVK Hirehalli). Log the answers.
- [ ] Book the Trip 1 slots (KVK and plate unit on Fri 16 Oct).
- [ ] Order the moisture meter + hanging scale; print the reference card and the visit forms.
- [ ] Create the Google Sheet with tabs: Calls · Farms · Visits · Sample counts · Grades & measures · Trips · Payments · Fodder trial · Weather · Vehicles & drivers · Issues.

**Software (afternoon/evening):**
- [ ] SW-0: Supabase project + OTP login in the existing Expo app.
- [ ] Read `farm_visit_form.csv` → start data model v0 (SW-1).

**Both (evening, 15 min):**
- [ ] Sync: what did the calls tell us that changes the data model or the trip plan?

**Daily rhythm for the whole month:**
- 15-minute sync every evening covering field outputs → software inputs, software builds → the next field use, and blockers.
- Weekly review every Sunday covering targets (§4), budget used and risks.

**Parallel rule:** both tracks run every day. A task waits only for its real dependency (map in `software_build_plan.md` §1). If the app isn't ready, the field uses the Sheet and keeps going.

---

## 1. The month in plain words

- **Two tracks run at the same time:**
  - **Field:** calls, farm visits, deliveries, building a small transport system.
  - **Software:** building the first version of the app.
- **They are linked step by step.** Every field step produces something the software needs: forms, photos, prices, trip records. Every software step goes back to the field to be tested on the next trip.
- **Where:** **Gubbi taluk, Tumakuru district.** It is the **No. 1 areca taluk** in Tumakuru (the district has ~34,719 ha of areca; Gubbi, Tumakuru and Sira taluks rank 1–2–3) [S125]. The **ICAR-KVK at Hirehalli** sits on NH-48, ~10 km before Tumakuru, so it's on our way [S126]. Fallback cluster: **Chikkaballapur** (near the Sri Agro Foods plate unit) [S84].
- **By Monday 2 November (3 weeks):** a **funding pack v1** with real field data and an app demo goes to the principal. **By Thursday 5 November:** the final presentation. This is before Deepavali (8–9 November [S127]).
- **By 12 November:** we know the **real sheath price, real sheaths per palm, grade mix, reject rate, transport cost and fodder acceptance**. We decide: scale sheaths in December, switch, or add coconut.

**Calendar notes:**
- Sunday 1 Nov is Kannada Rajyotsava [S127].
- Deepavali is 8–9 Nov, so no field work then.
- The north-east monsoon makes **afternoons rainy**, so do field work **07:30–13:00** (Stage 11).
- Plan trips around college classes. Factory visits must be on weekdays; farm visits can be on weekends.

---

## 2. Team roles (placeholders — fill in names)

| Role | Main job this month | Track |
|---|---|---|
| **Field lead** (Saksham) | Farmer and factory relationships, visits, measurements | Field |
| **Software lead** | App build, data model, AI tests | Software |
| **Ops & data** | Calls, transport panel, Google Sheet, payments, receipts | Field ↔ Software bridge |
| **Funding & story** | Funding pack, slides, evidence binder | Both |

With only 2 people: Field lead + Ops is one person, and Software + Funding is the other. **Every field trip should include the software person at least twice** (Steps 2 and 7), so they see the real conditions.

---

## 3. The connected steps

Each step: **Field does → Software does → what passes between them (the link) → done when.**

### Step 1 — Tue 13 to Thu 15 Oct: "Calls and foundations"
| Field | Software | Link (hand-off) | Done when |
|---|---|---|---|
| Make the calls in `call_scripts.md`: 3 plate units, ICAR-NIANP, KVK Hirehalli, Gubbi Raitha Samparka Kendra, 3 transporters. Book the Step 2 visits. Buy the tools (moisture meter, hanging scale, tape, colour card, tarpaulin) | Set up the app project (existing Expo + Supabase). Turn `farm_visit_form.csv` into **data model v0** (Farm, Farmer, Listing, Batch, QualityCheck, Trip, Delivery, Buyer, Payment, EventLog, WeatherSnapshot, Vehicle, Driver). Load `taxonomy.json` and the Karnataka/Gubbi region settings | **Call answers → `Buyer` spec fields** (price per grade, size/mould rules, monthly need, payment terms). **Form columns → database columns** | ≥3 factories reached and price heard; 2 visits booked; schema v0 written |

### Step 2 — Fri 16 to Sat 17 Oct: "First field trip (look and learn)"
| Field | Software | Link | Done when |
|---|---|---|---|
| **Trip 1** (`field_itinerary.md`): KVK Hirehalli → a Tumakuru plate unit (see their sorting and rejects) → 3–5 areca farms in Gubbi (short interviews, choose 2 for measuring) | Software lead joins the trip and photographs sheaths with the reference card (good, torn, mouldy, small). Runs the **vision AI (AI1/AI8) on these photos** that evening to get a first accuracy baseline | **Real photos → AI test set + grading rules**. Factory reject rules → grading thresholds (replace our ASSUMPTIONS) | 2 farms agreed for measuring; ≥60 labelled photos; grading rules v1 confirmed by a factory |

### Step 3 — Mon 19 to Thu 22 Oct: "Measure the farms"
| Field | Software | Link | Done when |
|---|---|---|---|
| **Trip 2**: full protocol on Farm 1 and Farm 2 (palm count, sample sheath counts, grading, 50-sheath weights, moisture, photos, interview, consent) | Build screens: **farm & farmer registration with consent, picture-tap listing, grading checklist → auto A/B/C**. Enter Trip 2 data **both on paper and in the app** to test them side by side | **Paper vs app comparison → fix confusing fields.** Measured sheaths per palm and grade mix → **AI11 starter supply estimate** gets real numbers | Both farms measured; data in the Sheet and in app test entries |

### Step 4 — Fri 23 to Sun 25 Oct: "First delivery and the transport system"
| Field | Software | Link | Done when |
|---|---|---|---|
| Onboard **2 transporters** (`transport_setup.md`). **Delivery 1 (Trip 3, Sat 24 Oct)**: pickup at Farm 1 → plate unit. Load test, count at every hand-over, farmer paid by UPI within 2 h, transporter within 48 h | Build **Vehicle & Driver records, Trip with stops and times, ledger & receipts**. The driver shares live location on WhatsApp and we copy the times into the app | **Real trip cost, payload and reject count → trip module and live unit economics** | 1 delivery done; real ₹ per sheath known; first receipt sent |

### Step 5 — Mon 26 to Thu 29 Oct: "Second outlet and second cluster"
| Field | Software | Link | Done when |
|---|---|---|---|
| **Fodder trial**: shred 100–250 kg of B/C sheaths (borrowed or hired cutter); 50 kg bags for 3–5 dairy households in Gubbi. **Trip 4 (Tue 27 Oct)**: Chikkaballapur (Sri Agro unit + 2 farms) to compare price and quality; the fodder trial is on Wed 28 Oct | Add **weather snapshot + pickup go/no-go (W01)**, **exception inbox (O02)**, **shredding job card (S04)**, **mould/fire risk score (AI12)**. Build the **KPI view** from real data | **Fodder feedback → buyer/product settings; weather rules tuned on real days** | Fodder bags delivered; second unit's price known; KPI view shows real numbers |

### Step 6 — Fri 30 Oct to Tue 3 Nov: "Funding pack v1 + next-focus scouting"
| Field | Software | Link | Done when |
|---|---|---|---|
| **Trip 5 (Sat 31 Oct)**: Tiptur/Turuvekere: coconut farms + one cocopeat unit (scouting for the next focus). Fodder follow-up calls (did the cattle eat it?) | **Demo build** (Android app + 3-minute screen recording) showing a real farm, a real batch, a real trip and a receipt | **Real field data inside the demo.** The funding pack uses only measured or sourced numbers | **Funding pack v1 to the principal on Mon 2 Nov** |

### Step 7 — Wed 4 to Sat 7 Nov: "Run a delivery on the app + present"
| Field | Software | Link | Done when |
|---|---|---|---|
| **Delivery 2 (Trip 6, Wed 4 Nov) run end-to-end on the app** (listing → grading → trip → hand-over counts → payment). Software lead rides along | Fix bugs found in the field the same evening | **Field bugs → app fixes → used again next trip** | **Final presentation to the principal (Thu 5 or Fri 6 Nov)**; delivery 2 done on the app |

### Step 8 — Tue 10 to Thu 12 Nov: "Recount, review, decide"
| Field | Software | Link | Done when |
|---|---|---|---|
| **Trip 7 (Wed 11 Nov)**: recount fresh sheaths under the marked palms on both farms (≈3 weeks of fall → real monthly rate); farmer feedback; monthly farmer statement | Update backlog statuses; write the v1 retrospective; plan Wave 1 completion for December | **Measured fall rate → supply estimate; decision → December plan** | Decision recorded: scale sheaths / add fodder service / add coconut (kill criteria in `../09_pilot/pilot_plan.md` §7) |

---

## 4. Targets for the month (what we show the principal)

| Area | Target by 12 Nov | Why it matters |
|---|---|---|
| Buyers | ≥3 plate units spoken to; ≥2 visited; **written price per grade** from ≥2 | #1 margin driver (Stage 7) |
| Farms | ≥8 farmers interviewed; **2 farms fully measured**; recount done | Real supply numbers |
| Deliveries | **≥2 deliveries** (1 on the app) with hand-over counts and receipts | Proves logistics |
| Payments | 100% of farmers paid by UPI within 2 h; transporters within 48 h | Trust |
| Fodder | ≥3 households trialled; feedback recorded | Second outlet go/no-go |
| Transport | 2 transporters onboarded with documents and a rate card | Small transport system |
| Software | Demo app with: registration + consent, listing, grading, trip, ledger/receipt, weather snapshot, exception inbox, KPI view, vision AI suggestion | Funding demo + field tool |
| Data | Photo set ≥150 labelled; every trip logged; Sheet ↔ app match | AI and evidence |
| Funding | Pack v1 on 2 Nov; final on 5–6 Nov | Principal's requirement |

---

## 5. Month budget (ESTIMATE / ASSUMPTION)

| Item | ₹ | Note |
|---|---|---|
| Tools: moisture meter, hanging scale, tape, colour card, tarpaulin, twine | 6,000–10,000 | Meter ₹3,000–9,500 [S46]; reusable |
| Travel: 5 trips × 2 people (train/bus + local taxi/auto + food) | 10,000–17,000 | `field_itinerary.md` |
| Field labour (sorting/bundling helpers) | 3,000–5,000 | ~₹700/day (ASSUMPTION) |
| Vehicle hire: 2–3 deliveries | 3,000–7,500 | ₹1,300–2,500 per trip [S52] |
| Farmer payments (working capital) | 5,000–15,000 | **Mostly recovered** from plate-unit sales |
| Fodder trial (cutter hire, bags) | 1,000–2,500 | |
| Printing (forms, cards, one-pagers) | 1,000 | |
| Software: cloud free tiers, AI calls, Play Store developer fee, domain | 3,000–6,000 | ASSUMPTION; Play Console one-time fee ≈ ₹2,000 (verify) |
| Phone/data | 1,000 | |
| **Total** | **≈ ₹33,000–65,000** | ~₹10,000–25,000 comes back from sales |

---

## 6. Risks this month and what we do

| Risk | Early sign | Response |
|---|---|---|
| Factories won't share a price or don't want sheaths (post-FDA) | Step 1 calls | Visit in person (Step 2); test fodder harder; scout coconut earlier |
| Rain ruins measuring/delivery days | Forecast the evening before | Swap days; measure under a shed; never leave bundles out |
| Farmers hesitant | Step 2 interviews | Go through KVK/RSK introductions; pay fast; show receipts |
| App not ready for Step 7 | End of Step 5 | Run delivery 2 on the Sheet; demo uses recorded flows; don't delay the field work |
| Classes/exams clash | Weekly | Shift farm visits to weekends; keep factory visits on weekdays |
| Over-promising to the principal | — | Use only tagged numbers; show kill criteria; say clearly what's unknown |
