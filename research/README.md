# Agri-Waste Research — Bengaluru Pilot Foundation

Research (no application code) for a software-led supply chain that moves agricultural waste from farms near Bengaluru to processors and buyers. Prepared 12 Oct 2026.

## Start here
0. **`13_month_plan/month_plan.md`**: what we do from tomorrow (field + software, step by step).
1. **`FOUNDATION_PLAN.md`**: the ~6-page summary. Read this first.
2. **`09_pilot/pilot_plan.md`**: what to do in the next 7 days.
3. **`07_economics/report.md`**: whether the money works, and what would break it.

## Bottom line
- **Pilot:** fallen **areca leaf sheaths** from 1–2 farms in Tumakuru district (fallback Chikkaballapur). **Grade A** goes to existing **plate units**; **Grade B/C** becomes **shredded cattle fodder** (ICAR-NIANP method).
- **Biggest risk:** the **US FDA import alert on areca-leaf plates (May 2025)** may have pushed down what plate units pay for sheaths. Confirm the price on Day 1.
- **Economics:** thin margins (~₹0.25–0.32 per sheath in the base case). Break-even needs ~60,000 good sheaths a month (50–150 farms). Week 1 is a ₹15–25k **measurement** pilot.
- **Backups:** coconut husk/fronds (same villages), and maize cobs/groundnut shells as fuel.
- **Scale:** designed multi-region from day one. North India (Haryana paddy straw) go/no-go after January 2027; first north season October–November 2027.

## Folder index
| Folder / file | Stage | Contents |
|---|---|---|
| `01_crops_and_waste/` | 1 | `report.md`, `waste_inventory.csv`: crops, wastes, ratios, seasons, current uses, burning, competition |
| `02_categorisation/` | 2 | `report.md`, `taxonomy.json` (50 codes, EN/KN/HI, region-tagged), `quality_grading.csv`: tree, quality checks, A/B/C rules, units, standards, photo vs measurement |
| `03_collection_transport/` | 3 | `report.md`, `cost_model.csv`: collection practices, vehicles, delivered cost/t at 20/50/100 km × 3 scenarios |
| `04_products/` | 4 | `report.md`, `product_matrix.csv`: 14 products scored; ranked shortlist (**pause-point summary at the top**) |
| `05_players/` | 5 | `report.md`, `players.csv`: plate units, cocopeat units, research bodies, startups (public info only) |
| `06_buyers/` | 6 | `report.md`, `buyers.csv`: buyer types, order sizes, prices, switch triggers, traceability value |
| `07_economics/` | 7 | `report.md`, `unit_economics.xlsx` (+ CSVs): 3 combinations × 3 business models × 3 scenarios; break-even, working capital, sensitivity |
| `08_regulation/` | 8 | `report.md`: GST, KSPCB, burning rules, FCO, schemes (pilot vs scale) |
| `09_pilot/` | 9 | `pilot_plan.md`: choice, farms, metrics, 7-day plan, risks, kill criteria |
| `10_software_foundation/` | 10 | `foundation.md`: roles, tap-to-select design, data to log, honest AI staging, MVP and "not now" list, entities |
| `10_software_foundation/feature_backlog.md` | 10+ | **Living feature list** (78 features, incl. Wave-1 AI, build order in waves, status to update as we build) + `feature_backlog.csv` |
| `11_seasons_weather/` | 11 | `report.md`, `season_calendar.csv`: best months per waste, monsoon timing, how weather drives pickups (added on request) |
| `10_software_foundation/operations_modules.md` | 10+ | Weather, transport (vehicle, driver, GPS, hand-over counts, trip reports), logs, payments and task deadlines |
| `12_current_system_gaps/` | 12 | `report.md` (how the chain works today in South & North India, 19 limitations, software answers), `limitations_matrix.csv`, `scale_north_design.md` (multi-region design, Haryana plan) |
| `13_month_plan/` | 13 | **One-month plan (13 Oct – 12 Nov)**: `month_plan.md` (connected field + software steps, tomorrow's checklist, targets, budget), `software_build_plan.md` (dependency map + daily build), `first_farm_visit_protocol.md` + `farm_visit_form.csv`, `field_itinerary.md`, `call_scripts.md`, `transport_setup.md`, `next_focus_after_sheaths.md`, `funding_pack/`, **`Field_Data_Workbook.xlsx` + `database_schema/` (20-table database foundation)** |
| `SOURCES.md` | all | 129 sources with URL, year, what they support, and whether to verify |

**Live database (Google Sheet):** [Field Data – Agri-Waste Pilot (Database)](https://docs.google.com/spreadsheets/d/1HbBvadeCoAZIHWph2ZJ8Yy-21Rth3Hv5wktAfr7Ed84/edit). This is the working copy that gets filled during calls and trips. `Field_Data_Workbook.xlsx` + `database_schema/` are the offline mirror of its structure.

## How to read the numbers
Every important number is tagged:
- **FACT**: sourced; the ID points to `SOURCES.md`.
- **ESTIMATE**: calculated by us; the calculation is shown.
- **ASSUMPTION**: a placeholder for modelling.
- **HYPOTHESIS**: must be tested in the field.

Data older than 5 years is marked **OLD**. Marketplace prices (IndiaMART etc.) are labelled **signal** only.

## Important limitation
The research environment's network policy blocked opening web pages and PDFs directly. All sources were read through **web-search summaries**. District-level 2023-24 crop tables (IndiaStat, DES, Horticulture Dept) could not be opened. Re-check every source marked **Verify: Yes** before making money decisions. To allow full-page access in a future session, widen *Network access* in the cloud environment settings.

## Quality checklist
- [x] Numbers carry FACT / ESTIMATE / ASSUMPTION / HYPOTHESIS tags; FACTs have source + year
- [x] Total waste is never presented as sellable supply (4-level funnel, Stage 1 §2)
- [x] Pilot can start within a week with no factory or big licence (Stages 8–9)
- [x] Every report has a plain-language "What this means for us" section
- [x] Open questions are listed in each report
- [x] No long copied text from sources (summaries in our own words)
- [x] No application code written (a scratch script outside the repo generated the CSV/XLSX tables)
