# Simple guide: tomorrow's calls (Tue 13 Oct) + first trip (Fri 16 Oct, rented car)

*Print this. Times and costs are estimates; adjust on the day.*

---

## The plan in one paragraph
For one month, two things happen side by side:
- **Field work:** calls, farm visits, deliveries.
- **Software:** building the app slowly.

The field tells the software what to build (real forms, photos, prices, trips). The software is then tried on the next field trip. We start in **Gubbi (Tumakuru)**, the biggest areca area near us. In 3 weeks we show the principal **real numbers + a working demo + a funding plan**. In 4 weeks we decide what's next.

---

## TOMORROW — Tue 13 Oct

### 09:00–09:30 Prepare (15–30 min)
- Open the Google Sheet and make a tab called **Calls** with these columns: `time | who | role | answered? | price per sheath | monthly need | what they reject | payment terms | visit date | next step`.
- Keep `call_scripts.md` open. Use a notebook as backup.
- Find the **public phone numbers** from these listings:
  - **Navami Enterprises** (Tumakuru) → GlobalLinker seller page
  - **Greense Eco Organic Foods** (Tumakuru) → GlobalLinker seller page
  - **Sri Agro Foods and Products** (Chikkaballapur) → GlobalLinker seller page
  - **ICAR-KVK Hirehalli** → office phone on its annual report: 0816-2243175 / 2243177 (verify on kvktumakuru2.icar.gov.in)

### 10:00–12:00 Calls (offices open around 10)
| Order | Call | Your goal (one sentence) | Must write down |
|---|---|---|---|
| 1 | **KVK Hirehalli** | "Can we meet you on Friday morning, and can you connect us to 3–5 areca farmers in Gubbi?" | Name/role of the officer, meeting time, farmer contacts or the Gubbi RSK contact |
| 2 | **Navami Enterprises** | "How many sheaths do you need, what do you pay, what do you reject? Can we visit on Friday?" | Price per sheath (good vs small), monthly need, reject reasons, payment terms, visit time |
| 3 | **Greense Eco Organic** | Same as Navami | Same |
| 4 | **Sri Agro Foods** (Chikkaballapur) | Same; visit on Tue 27 Oct | Same |

**How to talk:**
- Say who you are: a student, starting a small service that **collects, sorts and delivers areca sheaths** from Gubbi farms.
- Ask your questions, then **stop and listen**.
- **Don't promise prices or quantities.** Say "we're starting with a small trial delivery".
- End every call with a **fixed date and time** for a visit or call-back.

**If nobody answers:** send a WhatsApp message (template below) and call again at 15:00.

> *Namaskara, I'm Saksham, a student from Bengaluru. We're starting a small service to collect and sort areca sheaths from Gubbi farmers and supply units like yours. Can I call you for 5 minutes, or visit on Friday 16 Oct? Thank you.*
> *(ಕನ್ನಡ: ನಮಸ್ಕಾರ, ನಾನು ಸಾಕ್ಷಮ್, ಬೆಂಗಳೂರಿನ ವಿದ್ಯಾರ್ಥಿ. ಗುಬ್ಬಿಯ ರೈತರಿಂದ ಅಡಿಕೆ ಹಾಳೆ ಸಂಗ್ರಹಿಸಿ, ಗ್ರೇಡ್ ಮಾಡಿ ನಿಮ್ಮಂತಹ ಘಟಕಗಳಿಗೆ ಕೊಡುವ ಸೇವೆ ಆರಂಭಿಸುತ್ತಿದ್ದೇವೆ. 5 ನಿಮಿಷ ಮಾತನಾಡಬಹುದೇ, ಅಥವಾ ಶುಕ್ರವಾರ ಭೇಟಿಯಾಗಬಹುದೇ?)*

### 12:00–13:00 Book the car for Friday
Get 2–3 quotes. Choose one of these:

| Option | What you get | Rough cost (ESTIMATE — get quotes) |
|---|---|---|
| **A. Car with driver (recommended)** — local taxi operator / app "outstation" booking | Hatchback/sedan, ~200 km, ~12 hours; you can note things and sleep on the way back | Often priced per km with a daily minimum (~₹11–14/km × ~250 km min) + driver allowance → **~₹3,000–4,000** |
| **B. Self-drive rental** (Zoomcar/Revv etc.) | You drive; needs a valid licence + deposit | **~₹1,800–3,000/day + fuel (~₹1,500)** |

Tell them: "Bengaluru → Tumakuru (Hirehalli) → Tumakuru city → Gubbi → back. About 200 km, 06:45 to 19:00, Friday 16 Oct."

### 13:00–16:00 Shopping & setup
- **Buy:** moisture meter (₹3,000–6,000), hanging scale 50–100 kg (~₹1,000–2,000), measuring tape, 2 rolls of coloured ribbon, chalk, twine, gloves, tarpaulin (can wait until Trip 2).
- **Print:** 4 copies of the visit form (`farm_visit_form.csv`), 5 copies of the Kannada one-page explainer, 2 **reference cards** (A4: 10 cm ruler + colour strip + space to write the farm code).
- **Google Sheet:** create the remaining tabs: Farms · Visits · Sample counts · Grades & measures · Trips · Payments · Fodder trial · Weather · Vehicles & drivers · Issues.

### 16:00–19:00 Software start (software person, or you)
- Create the Supabase project and get the login working in the existing app (SW-0).
- Start the database design from `farm_visit_form.csv` (SW-1).

### 19:30 Team check (15 min)
- What did the calls tell us? Confirm the Friday times. Update the trip plan below.

**Tomorrow is a success if:** ✅ the KVK meeting is fixed · ✅ at least 1 plate unit visit is fixed for Friday · ✅ at least 1 price heard · ✅ the car is booked · ✅ tools are bought · ✅ the Sheet is ready.

---

## FIRST TRIP — Fri 16 Oct (rented car): "Look and learn"

**Purpose:**
1. Meet the KVK and get farmer introductions.
2. See how a plate factory sorts and what it rejects (and get prices).
3. Meet 3–5 Gubbi farmers and pick **2 farms** for the measuring visit (Tue 20 – Wed 21).
4. Take ~60 good photos of sheaths for the app's AI.

**Route:** Bengaluru → NH-48 (Tumakuru Road) → **KVK Hirehalli** (~10 km before Tumakuru) → **Tumakuru plate unit** → **Gubbi** (~20 km west of Tumakuru) → back. **~200 km total.**

| Time | Where | What you do |
|---|---|---|
| 06:30 | Home | Check the weather (if heavy rain is forecast, the farm part can move). Load the kit. Share live location with the team |
| 06:45 | Leave Bengaluru | Beat the city traffic; breakfast on the highway (~07:45, Nelamangala–Dobbaspet stretch) |
| 09:00 | Reach Hirehalli | Wait or have tea nearby (offices open ~09:30–10:00) |
| **09:45–10:45** | **KVK Hirehalli** | Explain the project (2 min). Ask: which Gubbi villages have the most areca? Can they introduce 3–5 farmers (and the Gubbi RSK)? What do farmers do with sheaths? Any advice on sheath fodder? **Write down names/roles and next steps** |
| 11:00–12:15 | **Plate unit, Tumakuru** (Navami or Greense, whoever confirmed) | Watch: how they soak, sort and press. **Photograph accepted vs rejected sheaths** (with the reference card). Ask: price per sheath (good vs small), monthly need, busy months, reject reasons and %, how they pay, who supplies them now. Ask: "If we bring pre-sorted dry bundles of 50, would you buy a trial lot of 1,000–2,000?" |
| 12:15–13:00 | Drive to Gubbi + lunch | Enter the factory answers into the Sheet on the phone |
| **13:00–16:00** | **Gubbi: 3–5 areca farms** (from the KVK/RSK/unit contacts) | At each farm (~35–45 min): greet → explain using the Kannada sheet → **ask permission** → walk the garden → see the fallen sheaths and any stockpile → ask the **short interview** (current use, any buyer and price, sheaths per month, cattle, UPI/WhatsApp, road access) → take 10–15 photos with the reference card (good, torn, mouldy, small) → note GPS. **Don't buy or promise prices yet.** |
| 16:00–16:15 | Decide | Choose **2 farms** for Tue 20–Wed 21 (truck access, plenty of sheaths, willing farmer, cattle at home is a bonus). Confirm the date with them |
| 16:15 | Leave Gubbi | (Afternoon rain is common, so finish farms by 16:00) |
| ~19:00 | Home | **Same night:** upload photos into folders named `GUB01_date`; fill in the Sheet; write 5 lines on "what surprised us"; message thanks to the KVK and the unit |

### Who does what (2 people)
- **Person 1 (Field lead):** talks, asks questions, builds trust.
- **Person 2 (Software/data):** writes answers, takes photos with the reference card, notes GPS, watches what's hard to record in the field (useful for the app).

### What to carry (checklist)
**Documents & money**
- [ ] College ID card; your ID; driving licence (if self-drive)
- [ ] 5 printed Kannada explainers, 4 visit forms, clipboard, 3 pens, notebook
- [ ] Cash ₹2,000 (tea, small expenses, tips) + UPI working

**Measuring kit** (some is only needed from Trip 2, but carry it to show farmers)
- [ ] Moisture meter (batteries tested)
- [ ] Hanging scale
- [ ] Measuring tape
- [ ] 2 reference cards
- [ ] Ribbon + chalk (for marking palms in Trip 2)
- [ ] Twine
- [ ] 2–3 large plastic bags (to bring 5–10 sample sheaths back for photos and the sun-dry test)

**Phones**
- [ ] 2 phones fully charged + power bank + cables
- [ ] Location/GPS on; camera lens clean
- [ ] Google Sheet works offline
- [ ] Offline map of the Tumakuru–Gubbi area downloaded

**Safety & comfort**
- [ ] Closed shoes or boots, gloves (lift sheath piles with a stick — snakes and scorpions)
- [ ] Cap, raincoat or umbrella
- [ ] Water bottles, snacks, small first-aid kit, hand sanitiser

### Rules for the day
- **Ask before taking photos of people** or entering a garden.
- **Never promise a price or a pickup date** until the factory price is clear.
- **Write the farmer's own words** for any problem they mention; these become app features.
- Be back before dark. Keep live location on all day.

### Trip 1 cost (ESTIMATE)
Car with driver ₹3,000–4,000 (or self-drive ₹1,800–3,000 + fuel ~₹1,500) · food ₹600 · small expenses ₹500 → **₹4,000–5,500 total**

### Trip 1 is a success if
✅ KVK contact + farmer list · ✅ a plate unit's real price & reject rules · ✅ 3–5 farmers met · ✅ **2 farms confirmed** for 20–21 Oct · ✅ ~60 labelled photos · ✅ everything in the Sheet the same night
