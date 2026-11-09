# Phase B plan: accounts and role views

Status (9 Nov 2026): **B1–B7 done (Phase B complete).** B1 security (0002), B2 login/sign-up (0003), B3 admin dashboard (0004), B4 offers/requests/matches database (0005), B5 factory and company dashboards on /account (no new migration), B6 admin matching screen on /admin (no new migration), B7 farmer phone + PIN login, admin Farmers tab and farmer dashboard (0006). Public sign-up is still switched off.

## 0. Problem found while planning (fix first)

**FACT:** Every table's security rule today is "any signed-in user can read and change everything" (`using (true)` in `0001_core_schema.sql`).
**FACT:** Public sign-up is switched **on** in Supabase (checked on 7 Nov 2026: `disable_signup = false`, email confirmation on).

Together, these mean anyone could create an account with a real email and then read every table. The tables are empty today, so nothing has leaked. But this must be closed **before any real farmer or buyer data goes in**.

- **Quick fix now:** switch off "Allow new users to sign up" in Supabase (one toggle). Team members are added by hand instead.
- **Proper fix (step B1 below):** replace the rules so that only approved team members see internal tables.

## 1. Who logs in

| Role | Who | How they sign in | What they see |
|---|---|---|---|
| Farmer | Areca grower | Phone number + 6-digit PIN; the account is usually made by our field person | Their farms, what they offered, our pickups and their payments |
| Processor | Plate unit, fodder/compost maker | Email + password | What raw material they asked for, deliveries to them, payments due; they can also list products to sell |
| Enterprise | Company buying finished products | Email + password | What products they asked for, offers we send them, orders |
| Admin / team | Us | Email + password | Everything: approve users, match supply with demand, manage news |
| Driver | Hired driver | No account; gets a trip link (Phase C) | One trip |

**Rules:**
- The role chosen at sign-up is only a **request**. New accounts start as *pending* until an admin approves them. This stops anyone from making themselves admin, and lets us check that a "factory" is real.
- **Managed model:** users never see each other's names, phones or exact locations. A processor sees "Grade A sheaths, about 2 t, Gubbi taluk", not which farm they came from. Contacts go through us.

**Challenge (your call):** Do farmers need their own login at all in the pilot? **ASSUMPTION:** most Gubbi farmers will talk to us by phone or WhatsApp, not open a website. I suggest we build the farmer view last and keep it read-only: "what did I sell, what was I paid". The field person enters data for them.

**Why phone + PIN, not an SMS code:** **FACT:** Supabase phone login needs a paid SMS provider (for example Twilio). Phone + PIN works with no SMS cost. It can be swapped for SMS codes later.

## 2. Database changes (new migration `0002_accounts_and_roles.sql`)

1. **`profiles`**, one row per login:
   - user id, role (requested and approved), status (pending / approved / blocked)
   - display name, phone, language, district, taluk
   - link to `farmers.farmer_id` or `organisations.org_id`
2. **Helper checks:** `is_team()` and `my_role()`, used inside the security rules.
3. **Tighten all 21 existing tables** so the rule becomes "approved team only". Today's rule is "anyone signed in".
4. **New marketplace tables:**
   - **`offers`:** what someone has to sell.
     - farmer: raw waste
     - processor: finished product
     - fields: waste or product code, approximate quantity, unit, ready date, taluk/district only
   - **`requests`:** what someone wants to buy.
     - processor: raw waste
     - enterprise: products
     - fields: item, quantity per month, grade, district, price range (optional)
   - **`matches`:** an admin links an offer to a request, with status (proposed → agreed → picked up → delivered → paid) and agreed price.
5. **Safe views:** a user only sees their own offers, requests and the matches touching them, through views that hide the other side's identity.
   - Row rules alone can't hide some columns, so these views or functions do that job.
6. **`news_items`:** news the admin adds by hand. The home page shows these next to the automatic feed.

## 3. Website pages

- `/login`: sign in (email + password; phone + PIN for farmers).
- `/signup`: choose a role (text cards, no icons), then name, organisation, district/taluk and phone, and a consent checkbox.
- `/pending`: "We'll check and approve your account".
- `/app` sends each user to their role's dashboard:
  - **Farmer** `/app/farmer`:
    - my offers
    - "I have sheaths ready" form
    - my pickups and payments
  - **Processor** `/app/processor`:
    - my raw-material requests
    - deliveries and payments due
    - my product offers
  - **Enterprise** `/app/enterprise`:
    - my product requests
    - offers from us
    - orders
  - **Admin** `/app/admin`:
    - approve users
    - all offers and requests side by side
    - make a match
    - add news
- Header: shows "My dashboard" and "Sign out" when logged in.
- All new screens in English, Kannada and Hindi. Kannada and Hindi still need a native speaker's check.

## 4. Build order (each step is a separate pull request you can check)

| Step | What | Why this order |
|---|---|---|
| B1 | Migration 0002 part 1: profiles, `is_team()`, tighter rules on existing tables | Closes the security gap above |
| B2 | Login, sign-up, pending page, sign out; add your team account as admin | Everything else needs login |
| B3 | Admin dashboard: approve users, add news | Lets us control who gets in |
| B4 | Offers, requests and matches tables plus safe views | The core of the business |
| B5 | Processor and enterprise dashboards | These are the paying side; most useful first |
| B6 | Admin matching screen | Lets us actually connect supply to demand |
| B7 | Farmer phone + PIN login and farmer dashboard | Least urgent (see challenge above) |

**Testing for each step:**
- make test accounts for each role on the local site
- check that each role sees only its own rows
- check that a pending user sees nothing
- check that a visitor who is not logged in sees nothing

## 5. What I'll need from you

1. **Now:** OK to switch off public sign-up in Supabase until B2 is done (one toggle; I can click it in the browser pane).
2. **At B2:** add yourself as the first admin in Supabase (Authentication → Users → Add user). I'll guide you, and you type your own password.
3. **Decide:** farmer login in the pilot, or field person only? (see challenge in section 1)
4. **Later (optional):** Google sign-in needs a Google Cloud project, about 10 minutes of setup on your side.

## 6. Not in Phase B (Phase C)
- field visit tools (GPS, 50-sheath count, grading, photos, offline)
- transport and trips, driver links
- AI assistant
- translating user posts
