# Software build plan, running alongside field work (starts Tue 13 Oct)

*Design and task plan only. The app is the existing Expo (React Native) + Supabase project in `mobile/`. Scope = Wave 1 from `../10_software_foundation/feature_backlog.md`, built in slices. Each slice is tested on the next field trip.*

---

## 1. How the two tracks fit together: the dependency map

**Rule:** start everything that doesn't depend on the other track **now**. Tasks that need a field output wait only for that output, while the rest keeps moving.

### 1.1 Software tasks that need **nothing** from the field (start tomorrow)
| ID | Task | Backlog |
|---|---|---|
| SW-0 | Project setup: repo structure, environments, Supabase project, OTP login | P01, D06 |
| SW-1 | Data model v0 from `farm_visit_form.csv` + entities in `foundation.md` / `operations_modules.md` | — |
| SW-2 | Region & taxonomy config: load `taxonomy.json`, Karnataka/Gubbi region settings, feature flags | W03, P02 |
| SW-3 | Append-only event log + photo storage with fingerprints | D01 |
| SW-4 | Consent & privacy screens | D03 |
| SW-5 | Kannada/English language files (drafts; native speaker checks later) | P01 |
| SW-6 | Offline storage + sync skeleton | P01 |
| SW-7 | Vision-AI test harness: run AI1/AI8 on any sheath photos (start with internet images, swap in our own later) | AI1, AI8 |
| SW-8 | Weather snapshot service (IMD / backup API) + go/no-go rule skeleton | W01, AI12 |
| SW-9 | Route/load planner prototype using map distances + vehicle capacity | AI5 |

### 1.2 Software tasks that **wait for a field output**
| Software task | Needs this field output | Comes from | Earliest |
|---|---|---|---|
| Buyer spec & grading rules final (B02, A02) | Factory's real accept/reject rules + price per grade | Step 1 calls, Step 2 factory visit | Sat 17 Oct |
| AI accuracy baseline (AI1, AI8) | ≥60 labelled photos of our sheaths | Step 2 (Trip 1) | Sat 17 Oct |
| Listing & grading screens tested (F01, A02, A01) | Real farm data entered on paper | Step 3 (Trip 2) | Thu 22 Oct |
| Starter supply estimate (AI11) | Measured sheaths per palm, grade mix, weight per sheath | Step 3, recount in Step 8 | 22 Oct / 12 Nov |
| Trip, vehicle/driver, ledger with real numbers (T01, T02, M01) | Transporter documents, a real trip (times, payload, cost), farmer payment | Step 4 (Delivery 1) | Sun 25 Oct |
| Live unit economics + KPI view (M07, O03) | Real price, cost, reject data | Steps 3–4 | Mon 26 Oct |
| Shredding job card & fodder product (S04) | Fodder trial details | Step 5 | Thu 29 Oct |
| Weather rules tuned (W01, AI12) | Real rain days vs moisture readings | Steps 3–5 | Thu 29 Oct |
| Demo build with real data | All of the above | Step 6 | Mon 2 Nov |

### 1.3 Field tasks that **wait for a software output**
| Field task | Needs this software output | Earliest |
|---|---|---|
| Dual entry (paper + app) on Trip 2 | Test build with registration, consent, listing, grading (SW-1…6, F01, A02) | Mon 19 Oct (test build) |
| Delivery 1 logged in the app | Trip + vehicle/driver + ledger screens | Fri 23 Oct (basic version) |
| Delivery 2 run fully on the app | Full Wave-1 demo slice | Wed 4 Nov |
| Funding pack v1 | Demo recording + KPI view | Mon 2 Nov |

**If something is late:** the field never waits for the app. Use the Google Sheet and keep going; the app catches up from the Sheet data.

---

## 2. Day-by-day software plan (aligned to the field steps)

| Date | Field step (for context) | Software work | Output |
|---|---|---|---|
| **Tue 13 Oct** | Step 1: calls start | SW-0 setup; read the research docs; list the Wave-1 demo slice | Supabase project, auth working |
| Wed 14 Oct | Calls | SW-1 data model v0 (tables + relations + row-level rules); SW-2 taxonomy/region load | Schema v0 |
| Thu 15 Oct | Calls, buy tools | SW-3 event log, SW-4 consent, SW-5 language files; **receive call answers → add buyer-spec fields** | Schema v0.1 |
| Fri 16 Oct | **Trip 1** (software lead joins) | Field day: take labelled photos with the reference card; note real field conditions (network, sunlight, hands busy) | ≥60 photos |
| Sat 17 Oct | Trip 1 / review | SW-7: run the vision AI on the photos → accuracy baseline; update grading rules from the factory | AI baseline report |
| Sun 18 Oct | — | Screens: farm & farmer registration + consent; picture-tap listing (F01) | Test build 1 |
| Mon 19 Oct | Step 3 prep | Grading checklist → auto A/B/C + override reason (A02); guided photo capture (A01); SW-6 offline | **Test build 2 for Trip 2** |
| Tue 20 – Wed 21 Oct | **Trip 2** measurement | Dual entry in the field; note every confusing field | Field bug list |
| Thu 22 Oct | Data entry | Fix fields; import Trip 2 data; AI11 starter estimate with real ratios | Build 3 |
| Fri 23 Oct | Transport onboarding | Vehicle & driver records + document expiry (T01); trip with stops & times (T02 basic) | Build 4 |
| Sat 24 Oct | **Delivery 1 (Trip 3)** | Log the trip live (times from the WhatsApp location); ledger entries | Real trip record |
| Sun 25 Oct | — | Ledger & receipts in Kannada/English (M01); task deadlines (O04) | Build 5 |
| Mon 26 Oct | Step 5 start | Live unit economics (M07) from real numbers; KPI view (O03) | First real ₹/sheath |
| Tue 27 Oct | **Trip 4** Chikkaballapur | SW-8 weather snapshot + go/no-go (W01); mould/fire score (AI12) | Build 6 |
| Wed 28 Oct | **Fodder trial** | Shredding job card (S04); exception inbox (O02) | Build 7 |
| Thu 29 Oct | Follow-ups | SW-9 route/load planner prototype (AI5); sanity checks (AI13) | Prototype |
| Fri 30 Oct | Funding pack drafting | Demo script; seed the demo with real data; polish key screens | Demo build |
| **Sat 31 Oct** | **Trip 5** Tiptur/Turuvekere | Record the 3-minute demo video | Demo video |
| Sun 1 Nov | Rajyotsava | Buffer / rest | — |
| **Mon 2 Nov** | **Funding pack v1 → principal** | Bug fixes; prepare the APK for the Delivery 2 run | APK v0.9 |
| Tue 3 Nov | Prep | Ops assistant (AI2) read-only prototype (optional) | — |
| **Wed 4 Nov** | **Delivery 2 on the app (Trip 6)** | Ride along; log issues | Field bug list 2 |
| **Thu 5 – Fri 6 Nov** | **Final presentation** | Fix critical bugs; live demo | APK v1.0-pilot |
| 7 – 9 Nov | Deepavali | Break | — |
| Tue 10 Nov | Step 8 | Retrospective; update backlog statuses | Updated backlog |
| **Wed 11 Nov** | **Trip 7** recount | Enter recount → exact sheaths/palm/month; update AI11 | Real supply rate |
| Thu 12 Nov | Month review | December plan: finish the remaining Wave 1 items | December sprint plan |

---

## 3. "Done" rules for every software slice
- It works **offline** and syncs later.
- Kannada and English labels exist.
- Every create or update writes to the **event log**.
- It was **tried in the field** (or on real field data) before being marked Done in the backlog.
- Anything not finished moves to the next slice. **No field trip is delayed for software.**
