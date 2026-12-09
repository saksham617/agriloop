# AgriLoop: software-led agri-waste supply chain

Pilot: **areca leaf sheaths** from farms in Gubbi taluk (Tumakuru, Karnataka).
- Good sheaths (Grade A) go to plate-making units.
- Lower grades (B/C) become shredded cattle fodder.

Designed to scale to the rest of Karnataka, then North India.

| Folder | What's inside |
|---|---|
| `research/` | 12-stage research (129 sources), `FOUNDATION_PLAN.md`, economics model, month and week plans, call scripts, field checklists, funding pack, Phase 1 PPT prompt |
| `app/` | Field app: Supabase/Postgres database (20 tables, same as the Google Sheet) and the Expo app (in progress) |

**Live database (Wave 0):** the Google Sheet *Field Data – Agri-Waste Pilot (Database)*. The link is in `research/README.md`.

**Current plan:** `research/13_month_plan/week_plan_23oct_1nov.md`

## Run the website on any computer

Needs Git and Node.js 20 or newer (https://nodejs.org).

```bash
git clone https://github.com/saksham617/agriloop.git
cd agriloop/web
git switch web/business-model-page   # skip this once the branch is merged
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. The data lives in the online Supabase project, so every computer sees the same accounts and listings. The **Business model** page is at http://localhost:5173/business.
