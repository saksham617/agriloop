# AgriLoop website (React + Vite + TypeScript)

The public website and, later, the farmer / processor / enterprise / admin views. It replaces the Expo app in `../app` (kept until we're sure; the database SQL in `../app/supabase` stays the same).

## Run it on your laptop
```bash
cd web
npm install
npm run dev
```
Open the address it prints (usually http://localhost:5173).

## Where things are
| File | What it holds |
|---|---|
| `src/content/wastes.ts` | Waste types, products and the month calendar, copied from `research/` with their FACT / ESTIMATE / ASSUMPTION / HYPOTHESIS tags |
| `src/content/sources.ts` | All 129 sources, generated from `research/SOURCES.md` |
| `src/i18n.ts` | All screen text in English, Kannada and Hindi (Kannada and Hindi need a native speaker's check) |
| `src/pages/` | Home, Farm waste guide, News, About, Login (placeholder) |
| `src/components/` | Header and footer, cards, tag chips, source links |

## Build status (Phase A: public site)
- [x] Home: how it works, promises, waste cards, season calendar, products
- [x] Farm waste guide with search
- [x] Three languages with a switcher
- [ ] News added from an admin page (Phase B, needs the database)
- [ ] Hosting on Vercel
- [ ] Accounts and role views (Phase B)
