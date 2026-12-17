# AgriLoop Transport — product and build spec

**For:** the teammate building the Transport tab · **Status:** proposal, ready to build · **Date:** 17 Dec 2026

The marketplace gets a deal agreed and paid. Transport moves the material from the seller's
pickup point to the buyer's factory gate, and proves what arrived. This spec says what to
build, how it plugs into the code that already exists, and in what order.

---

## 1. What already exists (build on this, don't duplicate it)

| Existing piece | Where | What Transport reuses |
|---|---|---|
| `orders` table, statuses `awaiting_payment → paid → dispatched → delivered / cancelled` | `app/supabase/migrations/0009_marketplace_app.sql` (line ~389) | Every shipment belongs to one order. Shipment events drive the order's `dispatched` and `delivered` steps. |
| `update_order(p_order, 'dispatch' / 'deliver' / 'cancel')` | same file (line ~489) | Call it (or move its logic) when a shipment is picked up / delivered, so the order and chat stay in sync. |
| `post_message(..., 'system', ...)` | same file | Post "Truck assigned", "Picked up", "Delivered: 7.85 t" into the deal's chat. |
| `places` (district centres with lat/lng), `km_between()` | `0008_smart_matching.sql` | Fallback pickup/drop points and straight-line distance before a road route is known. |
| `offers.lat/lng`, `requests.lat/lng`, `profiles.lat/lng` | 0008 / 0009 | Pickup point = offer location; drop point = buyer's profile or request location. Exact points are private (only owner and team) — keep it that way. |
| Roles `farmer, processor, enterprise, team, admin`, `is_team()`, `my_role()` | `0002_accounts_and_roles.sql` | Add `transporter` here. |
| `log_event` audit trigger | 0009 | Add it on every new table. |
| Security tests (187 passing) | `web/scripts/db-security.test.mjs`, run with `npm run test:db` | Add tests for every new rule. All old tests must still pass. |
| Supabase Realtime (already used by chat) | `web/src/pages/Messages.tsx` | Live truck position on the map. |

**Rule kept from the marketplace:** AgriLoop is the platform, not a party to the deal. Transport is
arranged by the seller, the buyer, or a transporter they pick. Admin only approves transporters and
handles disputes.

---

## 2. Who uses it

| Who | What they do in Transport |
|---|---|
| **Seller** (farmer / processor) | Says who arranges transport when making or accepting the offer; marks the load ready; hands over at pickup; sees live position. |
| **Buyer** (enterprise / processor) | Same choice; sees ETA and live position; confirms delivery with weight and photo; raises a dispute. |
| **Transporter** (new role: truck owner, tractor-trolley owner, baler owner, fleet company) | Registers vehicles and drivers; gets trip requests; quotes; accepts; runs the trip. |
| **Driver** (a person under a transporter; may be the owner) | Phone-only screen: today's trip, navigation route, "Arrived / Loaded / Start / Arrived at drop / Unloaded" buttons, photo upload. Shares GPS while on trip. |
| **AgriLoop team / admin** | Approves transporters and vehicles (documents), sees all live trips, resolves disputes. Not in the money flow. |

---

## 3. Features (what "professional" means here)

### 3.1 Transport planning on the deal
- In the offer/counter-offer: **"Transport by: Seller / Buyer / AgriLoop transporter network"** and **price basis: ex-farm or delivered**. Stored on the order.
- **Freight estimate** shown before accepting: road km × rate for the vehicle type, or ₹/tonne. Clearly marked *estimate*.
- **Vehicle suggestion** from quantity *and volume* (crop waste is bulky; loose straw fills a truck long before its weight limit):

  | Vehicle | Typical use | Notes |
  |---|---|---|
  | Tractor-trolley | farm → nearby collection point, short haul | cheapest, slow, local only |
  | Mini truck / pickup (1–3 t) | small lots, sheaths, husk | |
  | 6–10 wheeler truck (9–20 t) | baled straw, long haul | bales needed for good load factor |
  | Trailer / container | big buyer, long distance | |

  Keep the capacity numbers as editable settings, not hard-coded truth.

### 3.2 Shipments and trips
- **Shipment** = one order's movement. Can be split into several **trips** (8 t on two trucks).
- **Pooled pickup (milk run):** one trip collects from several small farms on the way (core AgriLoop problem: supply is scattered). A trip has an ordered list of **stops** (pickup 1, pickup 2, …, drop).
- **Trip statuses:**
  `requested → quoted → assigned → driver_en_route → at_pickup → loaded → in_transit → at_drop → delivered → closed`
  plus `cancelled`, `failed_pickup`, `disputed`.
- **Time windows:** pickup window and delivery window (harvest windows are short).

### 3.3 Transporter marketplace
- Transporters register **vehicles** (type, registration number, capacity t and m³, permit/insurance expiry, photo) and **drivers** (name, licence expiry; phone kept private like farmers').
- Team approves documents → **verified transporter** badge (same pattern as `set_verified`).
- **Trip request → quotes → accept:** the arranging side posts a trip; nearby verified transporters quote; the arranging side accepts one. Or assign directly to a known transporter.
- Transporter **service area** (districts) and **availability** (dates).
- Ratings after each trip (on time, careful handling, communication).

### 3.4 GPS, map and in-app route (the key ask)
Everything is shown **inside AgriLoop**: no "open in Google Maps" button needed.

- **Plan view:** map with pickup and drop pins (and pooled stops), the **road route** drawn as a line, total road km and estimated drive time. Route is fetched once when the trip is created and stored.
- **Driver navigation view:** big map, route line, next stop, distance and time left, turn list. Buttons for each status step. Works on a cheap Android phone.
- **Live tracking:** while a trip is active the driver's phone sends its position every 15–30 s. Buyer, seller and team see the truck moving on the route with **ETA**.
- **Geofence events:** auto-suggest "Arrived at pickup / drop" when within ~300 m of the stop (driver still confirms).
- **Off-route / stopped alerts:** position more than ~2 km from the route, or no movement for 45+ min while `in_transit` → notice to both sides and the team.
- **Trip history:** the path actually driven is saved (breadcrumb) and shown after delivery.
- **Privacy:** exact farm location is shown only to the assigned transporter/driver and the team, and only from `assigned` onwards. Others see district only. Live position is visible only to buyer, seller, transporter and team, and only while the trip is active. Stop recording at `delivered`.

### 3.5 Proof of pickup and delivery
- At pickup: **photo of the load**, number of bales/bags, optional weighbridge slip.
- At drop: **weighbridge weight**, photo, buyer's confirm (in-app). Optional OTP: buyer reads a 4-digit code to the driver to prove handover.
- **Quantity variance:** if delivered weight differs from order quantity by more than the agreed tolerance (e.g. 5 %, moisture loss is normal for straw), flag it and let both sides adjust the amount before closing.
- **e-Way bill / consignment note number** fields (GST e-way bill is needed above set value thresholds for goods movement; check the rule for the specific goods; agri residue may be exempt). Store the number and a PDF upload; don't generate them in v1.

### 3.6 Money (keep AgriLoop out of the middle)
- Freight is a separate amount from the goods amount, paid by whichever side arranged transport.
- v1: record agreed freight and mark "paid to transporter" (test mode, like `pay_order_demo`).
- Later with a real gateway (Razorpay Route): freight goes straight to the transporter's account; AgriLoop takes a fee if any. No holding of funds.

### 3.7 Dashboards
- **Buyer/seller "Transport" tab:** my shipments, live map of active trips, upcoming pickups, history, documents.
- **Transporter dashboard:** open trip requests near me, my quotes, today's trips, vehicles, drivers, earnings.
- **Team view:** all active trips on one map, alerts (off-route, late, disputes), approvals queue.
- **Reports:** tonnes moved, average ₹/t-km, on-time %, load factor, km saved by pooled pickups. These numbers are also good evidence for the paper and SDG claims.

### 3.8 Notifications
In-app (chat system messages + a bell) in v1. SMS/WhatsApp later (needs a paid provider and templates).

---

## 4. Map and GPS technology (free to start)

| Need | Recommended | Why / notes |
|---|---|---|
| Map display | **MapLibre GL JS** (`maplibre-gl`) or **Leaflet** (`react-leaflet`) | Open source, no per-load fee. Leaflet is simpler; MapLibre looks more modern and is smoother on phones. |
| Map tiles | OpenStreetMap-based tiles from a provider with a free tier (MapTiler, Stadia, or similar) | Don't use `tile.openstreetmap.org` for production traffic; its policy forbids heavy app use. |
| Road route + distance + time | **OpenRouteService** (free key, daily limit) or **OSRM** (self-host later) | Called from a Vercel function (like `web/api/chat.ts`) so the API key stays server-side. The public OSRM demo server is for testing only. |
| Address → point | Pin-drop on the map first (farmers often have no address); district centre fallback from `places`. Geocoding search later. | |
| Phone GPS | Browser **Geolocation API**, `navigator.geolocation.watchPosition` (high accuracy) | Works on HTTPS (Vercel is HTTPS). Ask permission only when the trip starts. |
| Live updates | **Supabase Realtime** on the positions table | Already used for chat. |

**Known limit to state honestly:** a web page cannot reliably send GPS while the phone screen is off
or the browser is in the background. v1: driver keeps the trip screen open (Screen Wake Lock API helps).
For reliable background tracking later, wrap the driver screen in a small Android app (the
`app/` Expo project already exists and has background-location libraries available).

Google Maps Platform also works but bills per map load and route call after the free credit; only switch if needed.

---

## 5. Data model (new migration `0010_transport.sql`)

Sketch; adjust names to taste, but keep the patterns (RLS on, `log_event` trigger, writes only through `security definer` functions, checks on every column).

```text
transporters      id, user_id → auth.users, company_name, service_districts text[], verified, verified_at, created_at
vehicles          id, transporter_id, type (tractor_trolley|mini_truck|truck|trailer), reg_no, capacity_t, capacity_m3,
                  permit_expiry, insurance_expiry, photo_path, verified, active
drivers           id, transporter_id, user_id (nullable: driver may log in), name, phone (private), licence_expiry, active

shipments         id, order_id → orders, arranged_by (seller|buyer|network), price_basis (ex_farm|delivered),
                  planned_qty, delivered_qty, freight_amount, freight_paid_mode, status, created_at, closed_at
trips             id, shipment_id, transporter_id, vehicle_id, driver_id, status, planned_km, planned_minutes,
                  route_geojson (planned line), pickup_window, drop_window, otp_hash, created_at, started_at, delivered_at
trip_stops        id, trip_id, seq, kind (pickup|drop), lat, lng, place_name, offer_id (for pooled pickups),
                  arrived_at, done_at, qty, photo_path, weighbridge_path
trip_quotes       id, trip_id, transporter_id, amount, vehicle_type, valid_until, status
trip_positions    id, trip_id, lat, lng, accuracy_m, speed_kmh, heading, recorded_at     (append-only)
trip_events       id, trip_id, kind (status|alert|note), body, created_by, created_at    (timeline + alerts)
trip_documents    id, trip_id, kind (eway_bill|lr|weighbridge|photo|invoice), number, file_path
ratings           id, trip_id, from_user, to_user, stars 1–5, note
```

Role change: add `transporter` (and `driver` if drivers log in) to the role checks in 0002 via a new migration; don't edit old migrations.

**Order status link:** trip `loaded`/`in_transit` → call the existing `dispatch` step; shipment fully `delivered` → call `deliver`. Keep `update_order` as the single place where order status changes.

**Positions table size:** one point / 20 s ≈ 180 points per hour per truck. Fine for Postgres at pilot scale; keep only the last point "hot" (a `trips.last_lat/last_lng/last_seen_at` column) and simplify old breadcrumbs after 90 days.

---

## 6. Security rules (must have tests)

- Buyer and seller of the order: read their shipment, trips, stops, events, live position, documents.
- Transporter: read/write only trips assigned to them; read open trip requests in their service districts **without exact farm points** until assigned.
- Driver: only their current and past trips; can only insert positions for their own active trip; positions rejected when trip is not active.
- Nobody else (other buyers, sellers, anon) can see any position or exact stop point.
- Status changes only through functions that check who you are and that the step is allowed (same as `update_order`).
- Team: read everything, resolve disputes. Admin approves transporters/vehicles.
- Add these as cases in `web/scripts/db-security.test.mjs` with a transporter and driver test user. Target: every rule above has a pass and a deny test.

---

## 7. Screens (web, `web/src/pages/`)

| Route | Screen |
|---|---|
| `/transport` | My shipments (buyer/seller): list + live map of active trips |
| `/transport/:shipmentId` | Shipment detail: route map, stops, timeline, documents, rate |
| `/transport/new?order=…` | Plan transport for an order: who arranges, vehicle suggestion, freight estimate, post request or pick transporter |
| `/carrier` | Transporter dashboard: open requests, quotes, trips, vehicles, drivers |
| `/drive/:tripId` | Driver screen: full-screen map, route, next stop, status buttons, photo, GPS sharing on/off |
| `/admin/transport` | Team: all active trips map, alerts, approvals |

Add "Transport" to the header in `web/src/components/Layout.tsx` and a "Plan transport" button on paid orders in `Orders.tsx`. All text through i18next in en / kn / hi like the rest of the site.

---

## 8. Build order (suggested)

| Step | Deliverable | Demo-able result |
|---|---|---|
| 1 | Migration 0010: transporters, vehicles, shipments, trips, stops, events + RLS + tests | Tests pass |
| 2 | Plan transport on a paid order; straight-line km from existing `km_between` | Shipment visible to both sides |
| 3 | Map component (MapLibre/Leaflet) + route function (`web/api/route.ts`) → route line, road km, time | **Route shown inside the app** |
| 4 | Driver screen: status buttons + `watchPosition` → `trip_positions`; Realtime map for buyer/seller | **Live truck on the map** |
| 5 | Proof at pickup/drop (photo, weight, OTP) and order status sync | Full farm-to-factory trip |
| 6 | Transporter registration, verification, quotes | Transporter marketplace |
| 7 | Pooled pickups, alerts (geofence, off-route, idle), reports | "Professional" layer |
| 8 | Android wrapper for background GPS; SMS/WhatsApp; real freight payout | After pilot |

Steps 1–4 are the minimum for a convincing demo of "GPS + route inside the app".

---

## 9. How to work

- Branch from `web/marketplace-app` (or from `main` once that is merged): `git switch -c web/transport`.
- New migration file only (`0010_…`); never edit 0001–0009.
- Run `npm run build`, `npm run lint`, `npm run test:db` before every PR. Open a PR; don't push to main.
- Keys (route API, tiles) go in Vercel env vars / `web/.env.local`, never in the repo (it is public).
- Test GPS on a real phone over HTTPS (the Vercel preview URL), not only on `localhost`.

## 10. Open questions for the team

1. Who arranges transport by default in the pilot: seller, buyer, or AgriLoop's partner transporters?
2. Do drivers get their own login, or does the transporter account run the driver screen?
3. Which map/route provider and free tier limits are acceptable for the pilot?
4. Freight: recorded only (v1) or collected in app later?
5. Tolerance for weight difference at delivery (moisture loss)?
