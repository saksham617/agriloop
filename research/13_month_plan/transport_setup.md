# Building our small transport system (this month)

*We don't buy vehicles. We build a **panel of 2–3 trusted local transporters** plus Porter as a backup, with clear rates, documents, a trip routine and on-time payment. Everything recorded here feeds the app's `Vehicle`, `Driver`, `Transporter` and `Trip` tables.*

---

## 1. The panel (target by Sun 25 Oct)
| Slot | Vehicle | Use | Where to find |
|---|---|---|---|
| T1 | Tata Ace / small pickup (~750 kg) | Small lots, first deliveries | Gubbi/Tumakuru town (KVK/RSK/plate-unit referrals) |
| T2 | 14-ft / 407-class truck | Full loads of flattened bundles | Tumakuru transport nagar / the plate unit's usual transporter |
| T3 (backup) | Porter (Ace / 14-ft), Bengaluru-based | When locals are busy | Porter app; outstation fares, e.g., ₹1,300 for 48 km [S52] |

## 2. What we collect from each transporter (onboarding checklist)
- [ ] Owner name, phone, UPI/bank details, **PAN**
- [ ] **194C(6) declaration** if they own ≤10 goods vehicles (no TDS then) [S106]
- [ ] For each vehicle: registration number, type, **deck length × width × side height**, rated payload; photos of **RC, insurance, fitness, permit, PUC** with expiry dates
- [ ] For each driver: name, phone, **driving licence photo + expiry**, consent to share location during trips
- [ ] Udyam (MSME) status, if any (payment-deadline rule [S107])
- [ ] Agreed **rate card** (section 3)

## 3. Rate card template (fill in from 3 quotes)
| Route | Vehicle | Rate per trip | Extra per km | Waiting (per hour after 1 h) | Loading help |
|---|---|---|---|---|---|
| Gubbi farm → Tumakuru unit (~20–30 km) | Ace | ₹___ | ₹___ | ₹___ | ₹___ |
| Gubbi farm → Tumakuru unit | 14-ft | ₹___ | ₹___ | ₹___ | ₹___ |
| Chikkaballapur farm → unit (~10–20 km) | Ace | ₹___ | ₹___ | ₹___ | ₹___ |

**Benchmark:** Porter outstation fares work out to about **₹27–29/km** for an Ace (ESTIMATE from [S52]). Stage 3 assumed ~₹50/km for a 14-ft truck. Local quotes should beat these.

## 4. Trip routine (SOP), the same on the Sheet now and in the app later
1. **Booking (day before):** confirm a full load is ready (listing ≥ 90% of vehicle capacity); weather check; send the driver the stops on WhatsApp.
2. **Pre-trip (at the first stop):** empty-deck photo · odometer photo · tarpaulin & ropes on board · documents valid.
3. **At each farm:** count bundles per grade → farmer agrees (OTP/thumbs-up reply) → load → driver agrees count → load photo → **pay the farmer by UPI within 2 h** → receipt.
4. **On the road:** live location shared · cover the load if rain is forecast.
5. **At the buyer:** buyer counts accepted/rejected per grade with reasons → proof of delivery (photo + signature/OTP) → weighbridge slip if weighed.
6. **After:** odometer photo · trip sheet completed · **pay the transporter within 48 h** · trip report (km, time per stop, fill %, cost per sheath/tonne, issues).

## 5. Trip sheet columns (Sheet tab "Trips")
`trip_id | date | transporter | vehicle_no | vehicle_type | driver | start_time | stops (farm codes) | bundles per grade per stop | farmer confirmations | load_photo_ids | departure | arrival_buyer | accepted per grade | rejected per grade + reasons | POD ref | km (odometer) | trip cost | waiting time | weather | fill % | cost per sheath | transporter paid (date, UPI ref) | issues`

## 6. Learning the vehicle (the "vehicle knowledge" feature)
- Record **bundles carried vs the vehicle's deck volume** on every trip → measured capacity per material (e.g., "Ace = ___ bundles of 50 flattened sheaths").
- After 3–5 trips, use this number to book the **right vehicle size** and to spot wrong counts (a count higher than the vehicle can hold).
