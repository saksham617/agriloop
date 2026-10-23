# AgriLoop app (agri-waste supply chain)

A simple field app for the areca sheath pilot. It's kept **separate from `mobile/`** (the MyKitchenAI app), so neither project breaks the other.

## Status
| Step | What | Status |
|---|---|---|
| 1 | Database: 20 tables, same as the Google Sheet *Field Data – Agri-Waste Pilot (Database)* | ✅ Done (tested on Postgres 16) |
| 2 | App setup: login + main menu + database check | ✅ Done (type-checks, Android bundle builds) |
| 3 | Farmers & farms (consent, GPS) | Next |
| 4 | Organisations, contacts, call log | |
| 5 | Farm visit, sample count, A/B/C grading, photos | |
| 6 | Weather snapshot + pickup go/no-go; batches | |
| 7 | Trips, deliveries, payments, simple dashboard | |

## What the database does (`supabase/migrations/0001_core_schema.sql`)
- **Same tables, columns and IDs as the Google Sheet** (ORG-001, GUB-01, BAT-001…), so sheet rows can be imported directly.
- **Links between tables are enforced.** For example, a batch must belong to a farm that exists.
- **Required fields can't be left empty** (e.g., a farm's GPS location).
- **`deliveries.amount_due` is calculated automatically** as accepted sheaths × price.
- **Every insert, change or delete is written to `event_log`**, which can't be edited.
- **Only signed-in team members can read or write** (row-level security).
- **Dropdown lists** come from `lookups` (111 values), and waste types from `waste_codes` (50 codes from our taxonomy).

## One-time setup (10 minutes, done by you)
1. Go to **supabase.com** → sign in → **New project**.
   - Name it `agriloop`.
   - Region: **Mumbai (ap-south-1)**.
   - Choose a strong database password and save it somewhere safe.
2. Wait about 2 minutes. Then open **SQL Editor → New query**, paste the whole of `supabase/migrations/0001_core_schema.sql`, and click **Run**. It should say "Success". Run it **only once**.
3. Go to **Authentication → Sign In / Providers** and keep **Email** turned on. That's the simplest login for the team for now; phone OTP can come later.
4. Go to **Project Settings → API** and copy two things:
   - the **Project URL**;
   - the **publishable (anon) key**.

   Send me both. The anon key is safe to put in the app. **Never share the `service_role` key or the database password.**

## Run the app on your phone (Expo Go)
1. Install **Node.js 22** on your laptop, and **Expo Go** on your Android phone (Play Store).
2. Make the settings file `app/.env` by copying `.env.example` and filling in the Supabase **Project URL** and **publishable key**. It's kept out of git on purpose.
3. In a terminal, run:
   ```bash
   cd app
   npm install
   npx expo start
   ```
4. Scan the QR code with Expo Go. The laptop and phone must be on the same Wi-Fi; if they can't connect, use `npx expo start --tunnel`.

## Make team accounts (once per person)
Supabase → **Authentication → Users → Add user → Create new user**. Enter an email and password, and tick **Auto Confirm User**. Then sign in to the app with that email and password.

## First test
After signing in, the **Database connection** card should show: **✓ Connected · 111 dropdown values · 50 waste codes**.
- "relation … does not exist" or "Could not find the table" → the schema file wasn't run. Run it in the SQL Editor.
- "Connected, but the tables are empty" → only part of the file ran. Run the whole file once more in a **new project**, or ask Claude to send a repair script.
