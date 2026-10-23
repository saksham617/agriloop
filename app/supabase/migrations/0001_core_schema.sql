-- AgriLoop core schema v1 — generated from the Field Data sheet's data_dictionary.
-- Same tables, columns and IDs as the Google Sheet, so sheet rows import 1:1.
-- Run once in Supabase: SQL Editor → paste → Run.

-- ---------- reference tables ----------
create table if not exists lookups (list_name text not null, value text not null, sort int not null default 0, primary key (list_name, value));
create table if not exists waste_codes (code text primary key, crop text not null, waste text not null, form text not null, condition text not null);

create table if not exists organisations (
  org_id text primary key,
  name text not null,
  org_type text not null,
  waste_codes_handled text,
  address_area text,
  taluk text,
  district text not null,
  state text not null,
  gps_lat numeric,
  gps_lng numeric,
  public_contact text,
  source text not null,
  status text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column organisations.org_id is 'Unique ID for every company/institute/office';
comment on column organisations.name is 'Business/institute name';
comment on column organisations.org_type is 'What role they play';
comment on column organisations.waste_codes_handled is 'Wastes they buy/handle (codes from lookups_waste)';
comment on column organisations.address_area is 'Area/address';
comment on column organisations.state is 'For multi-region scale';
comment on column organisations.gps_lat is 'Gate latitude';
comment on column organisations.gps_lng is 'Gate longitude';
comment on column organisations.public_contact is 'Only public business contact';
comment on column organisations.source is 'Where we found them';
comment on column organisations.status is 'Relationship status';

create table if not exists contacts (
  contact_id text primary key,
  org_id text,
  name text not null,
  role text,
  phone text,
  whatsapp text,
  email text,
  language text,
  consent_to_store text not null,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column contacts.contact_id is 'Person ID';
comment on column contacts.org_id is 'Which organisation they belong to';
comment on column contacts.phone is 'Only if shared with consent';
comment on column contacts.consent_to_store is 'Did they agree we store their contact?';

create table if not exists interactions (
  interaction_id text primary key,
  date_time timestamptz not null,
  org_id text,
  contact_id text,
  farm_id text,
  channel text not null,
  purpose text not null,
  result text not null,
  summary text,
  next_step text,
  next_date timestamptz,
  logged_by text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column interactions.interaction_id is 'Every call/visit/message';
comment on column interactions.farm_id is 'If with a farmer';
comment on column interactions.summary is 'Key answers in short';

create table if not exists buyer_profiles (
  org_id text primary key,
  as_of_date date not null,
  source_interaction_id text not null,
  years_running numeric,
  workers numeric,
  machines_dies text,
  products_sizes text,
  output_per_day_normal numeric,
  output_per_day_peak numeric,
  busy_months text,
  slow_months text,
  raw_need_per_month_normal numeric,
  raw_need_per_month_peak numeric,
  items_per_sheath numeric,
  current_suppliers text,
  self_collects text,
  storage_notes text,
  reject_per_100 numeric,
  reject_disposal text,
  product_buyers text,
  product_prices text,
  us_ban_impact text,
  payment_method text,
  payment_days numeric,
  needs_gst_bill text,
  buys_sorted_bundles text,
  premium_for_sorted text,
  biggest_problem_quote text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column buyer_profiles.org_id is 'One row per buyer (latest known facts)';
comment on column buyer_profiles.as_of_date is 'When these facts were collected';
comment on column buyer_profiles.source_interaction_id is 'Which call/visit gave these facts';
comment on column buyer_profiles.output_per_day_normal is 'plates/day';
comment on column buyer_profiles.raw_need_per_month_normal is 'sheaths/month';
comment on column buyer_profiles.items_per_sheath is 'plates per sheath';
comment on column buyer_profiles.reject_per_100 is 'received sheaths rejected per 100';
comment on column buyer_profiles.payment_days is '0 = on delivery';
comment on column buyer_profiles.biggest_problem_quote is 'Their exact words';

create table if not exists buyer_specs (
  spec_id text primary key,
  org_id text not null,
  waste_code text not null,
  grade text not null,
  grade_definition text not null,
  min_width_cm numeric,
  max_moisture_pct numeric,
  reject_reasons text,
  price numeric not null,
  unit text not null,
  price_basis text not null,
  valid_from date not null,
  source_interaction_id text not null,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column buyer_specs.spec_id is 'One row per buyer × waste × grade';
comment on column buyer_specs.grade_definition is 'Buyer''s own words';
comment on column buyer_specs.price is 'Price per unit';
comment on column buyer_specs.price_basis is 'delivered / farm gate';

create table if not exists farmers (
  farmer_id text primary key,
  name text not null,
  phone text,
  language text,
  smartphone text,
  whatsapp text,
  upi text,
  upi_id text,
  best_contact_time text,
  consent_data text not null,
  consent_photos text not null,
  consent_date date not null,
  introduced_by_org_id text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column farmers.name is 'As they wish to be called';
comment on column farmers.phone is 'With consent';
comment on column farmers.upi_id is 'Only when paying';
comment on column farmers.consent_data is 'Store data/phone/location';

create table if not exists farms (
  farm_id text primary key,
  farmer_id text not null,
  village text,
  hobli text,
  taluk text not null,
  district text not null,
  state text not null,
  gps_gate_lat numeric not null,
  gps_gate_lng numeric not null,
  gps_inside_lat numeric,
  gps_inside_lng numeric,
  areca_acres numeric,
  palm_count numeric,
  palm_age_years numeric,
  irrigation text,
  other_crops text,
  vehicle_access text,
  tar_road_km numeric,
  dry_storage text,
  network text,
  cattle_count numeric,
  chaff_cutter text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column farms.farm_id is 'Place code: taluk prefix + number';
comment on column farms.gps_gate_lat is 'Where a truck stops';
comment on column farms.gps_inside_lat is 'Middle of garden';

create table if not exists farm_visits (
  visit_id text primary key,
  farm_id text not null,
  date date not null,
  arrival_time time,
  departure_time time,
  team text,
  sheath_current_use text,
  current_buyer_and_price text,
  clearing_frequency text,
  farmer_estimate_sheaths_month numeric,
  peak_months text,
  rot_months text,
  stockpile_now text,
  price_fair_good numeric,
  price_fair_small numeric,
  can_bundle text,
  payment_pref text,
  fodder_bought_and_price text,
  fodder_trial_ok text,
  other_waste text,
  neighbour_leads numeric,
  vehicle_owner_leads text,
  burn_marks_seen text,
  interest text,
  farmer_quote text,
  next_visit_agreed text,
  next_visit_datetime timestamptz,
  weather_id text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column farm_visits.farmer_estimate_sheaths_month is 'Farmer''s guess';
comment on column farm_visits.price_fair_good is '₹/sheath farmer finds fair';
comment on column farm_visits.farmer_quote is 'Exact words';

create table if not exists sample_counts (
  count_id text primary key,
  visit_id text not null,
  farm_id text not null,
  palms_counted numeric not null,
  fresh_sheaths numeric not null,
  old_sheaths numeric not null,
  grade_A numeric,
  grade_B numeric,
  grade_C numeric,
  widths_cm text,
  weight_50_kg numeric,
  moisture_readings_pct text,
  weeks_since_clearing numeric,
  area_cleared_for_recount text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column sample_counts.palms_counted is '10 (Trip 1) or 30 (Trip 2)';
comment on column sample_counts.fresh_sheaths is 'light brown, bendable';
comment on column sample_counts.old_sheaths is 'dark, brittle';
comment on column sample_counts.widths_cm is 'semicolon-separated';
comment on column sample_counts.weight_50_kg is 'weight of 50 sheaths (Trip 2)';

create table if not exists batches (
  batch_id text primary key,
  farm_id text not null,
  date date not null,
  waste_code text not null,
  grade text not null,
  quantity numeric not null,
  unit text not null,
  bundles numeric,
  est_weight_kg numeric,
  moisture_avg_pct numeric,
  farmer_price numeric not null,
  payment_id text,
  trip_id text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column batches.batch_id is 'A counted, graded lot from one farm';
comment on column batches.farmer_price is 'per unit';

create table if not exists vehicles (
  vehicle_id text primary key,
  owner_org_id text not null,
  registration_no text not null,
  vehicle_type text not null,
  deck_l_w_h_ft text,
  rated_payload_kg numeric,
  measured_bundles_capacity numeric,
  rate_per_trip numeric,
  rate_per_extra_km numeric,
  waiting_charge_per_hr numeric,
  rc_expiry date,
  insurance_expiry date,
  fitness_expiry date,
  permit_expiry date,
  puc_expiry date,
  tds_194c_declaration text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column vehicles.owner_org_id is 'Transporter organisation';
comment on column vehicles.measured_bundles_capacity is 'Learned from real loads';
comment on column vehicles.rate_per_trip is 'route-specific notes below';
comment on column vehicles.tds_194c_declaration is '≤10 vehicles + PAN';

create table if not exists drivers (
  driver_id text primary key,
  owner_org_id text,
  name text not null,
  phone text not null,
  licence_no text,
  licence_expiry date,
  gps_consent text not null,
  language text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column drivers.phone is 'With consent';
comment on column drivers.gps_consent is 'Live location during trips';

create table if not exists trips (
  trip_id text primary key,
  date date not null,
  vehicle_id text not null,
  driver_id text,
  status text not null,
  stops_farm_ids text not null,
  destination_org_id text not null,
  start_time time,
  arrival_time time,
  end_time time,
  km numeric,
  waiting_min numeric,
  load_bundles numeric,
  fill_pct numeric,
  trip_cost numeric,
  weather_id text,
  issues text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column trips.trip_id is 'One vehicle run (goods)';
comment on column trips.stops_farm_ids is 'in order';
comment on column trips.fill_pct is '% of vehicle capacity';
comment on column trips.trip_cost is '₹ paid to transporter';

create table if not exists deliveries (
  delivery_id text primary key,
  trip_id text not null,
  org_id text not null,
  batch_id text not null,
  delivered_qty numeric not null,
  accepted_qty numeric not null,
  rejected_qty numeric not null,
  reject_reasons text,
  price numeric not null,
  amount_due numeric generated always as (accepted_qty * price) stored,
  pod_ref text,
  payment_id text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column deliveries.delivery_id is 'What the buyer received from a trip';
comment on column deliveries.price is 'per unit accepted';
comment on column deliveries.amount_due is 'Auto-calculated (formula)';
comment on column deliveries.pod_ref is 'Proof of delivery';

create table if not exists payments (
  payment_id text primary key,
  date_time timestamptz not null,
  direction text not null,
  party_type text not null,
  party_id text not null,
  amount numeric not null,
  method text not null,
  reference text not null,
  related_id text,
  due_date date,
  on_time text,
  receipt_sent text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column payments.payment_id is 'Every rupee in or out';
comment on column payments.party_id is 'ID of who paid/received';
comment on column payments.amount is '₹';
comment on column payments.related_id is 'What it was for';
comment on column payments.due_date is 'Deadline (e.g., transporter ≤48 h)';

create table if not exists photos (
  photo_file text primary key,
  entity_type text not null,
  entity_id text not null,
  category text not null,
  grade text,
  has_reference_card text,
  gps_lat numeric,
  gps_lng numeric,
  taken_at timestamptz,
  label_confirmed_by text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column photos.photo_file is 'File name in Drive';
comment on column photos.entity_type is 'What it belongs to';
comment on column photos.grade is 'For sheath close-ups';
comment on column photos.gps_lat is 'From photo location tag';
comment on column photos.label_confirmed_by is 'Human-confirmed label (AI training)';

create table if not exists weather (
  weather_id text primary key,
  date_time timestamptz not null,
  place_id text not null,
  source text not null,
  temp_c numeric,
  humidity_pct numeric,
  rain_last_24h_mm numeric,
  rain_prob_next_24h_pct numeric,
  sky text,
  go_no_go text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column weather.go_no_go is 'Pickup go?';

create table if not exists tasks (
  task_id text primary key,
  title text not null,
  category text,
  related_id text,
  owner text,
  due date,
  status text not null,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column tasks.task_id is 'Project/operations task';

create table if not exists expenses (
  expense_id text primary key,
  date date not null,
  category text not null,
  description text not null,
  amount numeric not null,
  related_id text,
  paid_by text,
  bill_ref text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column expenses.expense_id is 'Business expenses only';
comment on column expenses.amount is '₹';

create table if not exists daily_log (
  date date primary key,
  field_done text,
  software_done text,
  field_to_software text,
  software_to_field text,
  blockers text,
  tomorrow_top3 text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on column daily_log.field_to_software is 'Hand-off';
comment on column daily_log.software_to_field is 'Hand-off';

-- ---------- foreign keys (added after all tables exist, because some point both ways) ----------
alter table contacts add constraint contacts_org_id_fk foreign key (org_id) references organisations(org_id);
alter table interactions add constraint interactions_org_id_fk foreign key (org_id) references organisations(org_id);
alter table interactions add constraint interactions_contact_id_fk foreign key (contact_id) references contacts(contact_id);
alter table interactions add constraint interactions_farm_id_fk foreign key (farm_id) references farms(farm_id);
alter table buyer_profiles add constraint buyer_profiles_org_id_fk foreign key (org_id) references organisations(org_id);
alter table buyer_profiles add constraint buyer_profiles_source_interaction_id_fk foreign key (source_interaction_id) references interactions(interaction_id);
alter table buyer_specs add constraint buyer_specs_org_id_fk foreign key (org_id) references organisations(org_id);
alter table buyer_specs add constraint buyer_specs_waste_code_fk foreign key (waste_code) references waste_codes(code);
alter table buyer_specs add constraint buyer_specs_source_interaction_id_fk foreign key (source_interaction_id) references interactions(interaction_id);
alter table farmers add constraint farmers_introduced_by_org_id_fk foreign key (introduced_by_org_id) references organisations(org_id);
alter table farms add constraint farms_farmer_id_fk foreign key (farmer_id) references farmers(farmer_id);
alter table farm_visits add constraint farm_visits_farm_id_fk foreign key (farm_id) references farms(farm_id);
alter table farm_visits add constraint farm_visits_weather_id_fk foreign key (weather_id) references weather(weather_id);
alter table sample_counts add constraint sample_counts_visit_id_fk foreign key (visit_id) references farm_visits(visit_id);
alter table sample_counts add constraint sample_counts_farm_id_fk foreign key (farm_id) references farms(farm_id);
alter table batches add constraint batches_farm_id_fk foreign key (farm_id) references farms(farm_id);
alter table batches add constraint batches_waste_code_fk foreign key (waste_code) references waste_codes(code);
alter table batches add constraint batches_payment_id_fk foreign key (payment_id) references payments(payment_id);
alter table batches add constraint batches_trip_id_fk foreign key (trip_id) references trips(trip_id);
alter table vehicles add constraint vehicles_owner_org_id_fk foreign key (owner_org_id) references organisations(org_id);
alter table drivers add constraint drivers_owner_org_id_fk foreign key (owner_org_id) references organisations(org_id);
alter table trips add constraint trips_vehicle_id_fk foreign key (vehicle_id) references vehicles(vehicle_id);
alter table trips add constraint trips_driver_id_fk foreign key (driver_id) references drivers(driver_id);
alter table trips add constraint trips_destination_org_id_fk foreign key (destination_org_id) references organisations(org_id);
alter table trips add constraint trips_weather_id_fk foreign key (weather_id) references weather(weather_id);
alter table deliveries add constraint deliveries_trip_id_fk foreign key (trip_id) references trips(trip_id);
alter table deliveries add constraint deliveries_org_id_fk foreign key (org_id) references organisations(org_id);
alter table deliveries add constraint deliveries_batch_id_fk foreign key (batch_id) references batches(batch_id);
alter table deliveries add constraint deliveries_payment_id_fk foreign key (payment_id) references payments(payment_id);

-- ---------- append-only event log (every insert/update/delete is recorded) ----------
create table if not exists event_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid default auth.uid(),
  table_name text not null,
  row_id text,
  action text not null,
  data jsonb
);
create or replace function log_event() returns trigger language plpgsql security definer set search_path = public as $$
declare rec jsonb;
begin
  rec := to_jsonb(coalesce(new, old));
  insert into event_log(table_name, row_id, action, data)
  values (tg_table_name, rec ->> tg_argv[0], tg_op, rec);
  return coalesce(new, old);
end $$;
create trigger organisations_log after insert or update or delete on organisations for each row execute function log_event('org_id');
create trigger contacts_log after insert or update or delete on contacts for each row execute function log_event('contact_id');
create trigger interactions_log after insert or update or delete on interactions for each row execute function log_event('interaction_id');
create trigger buyer_profiles_log after insert or update or delete on buyer_profiles for each row execute function log_event('org_id');
create trigger buyer_specs_log after insert or update or delete on buyer_specs for each row execute function log_event('spec_id');
create trigger farmers_log after insert or update or delete on farmers for each row execute function log_event('farmer_id');
create trigger farms_log after insert or update or delete on farms for each row execute function log_event('farm_id');
create trigger farm_visits_log after insert or update or delete on farm_visits for each row execute function log_event('visit_id');
create trigger sample_counts_log after insert or update or delete on sample_counts for each row execute function log_event('count_id');
create trigger batches_log after insert or update or delete on batches for each row execute function log_event('batch_id');
create trigger vehicles_log after insert or update or delete on vehicles for each row execute function log_event('vehicle_id');
create trigger drivers_log after insert or update or delete on drivers for each row execute function log_event('driver_id');
create trigger trips_log after insert or update or delete on trips for each row execute function log_event('trip_id');
create trigger deliveries_log after insert or update or delete on deliveries for each row execute function log_event('delivery_id');
create trigger payments_log after insert or update or delete on payments for each row execute function log_event('payment_id');
create trigger photos_log after insert or update or delete on photos for each row execute function log_event('photo_file');
create trigger weather_log after insert or update or delete on weather for each row execute function log_event('weather_id');
create trigger tasks_log after insert or update or delete on tasks for each row execute function log_event('task_id');
create trigger expenses_log after insert or update or delete on expenses for each row execute function log_event('expense_id');
create trigger daily_log_log after insert or update or delete on daily_log for each row execute function log_event('date');

-- ---------- security: only signed-in team members can read/write; the log can't be edited ----------
alter table organisations enable row level security;
create policy organisations_team on organisations for all to authenticated using (true) with check (true);
alter table contacts enable row level security;
create policy contacts_team on contacts for all to authenticated using (true) with check (true);
alter table interactions enable row level security;
create policy interactions_team on interactions for all to authenticated using (true) with check (true);
alter table buyer_profiles enable row level security;
create policy buyer_profiles_team on buyer_profiles for all to authenticated using (true) with check (true);
alter table buyer_specs enable row level security;
create policy buyer_specs_team on buyer_specs for all to authenticated using (true) with check (true);
alter table farmers enable row level security;
create policy farmers_team on farmers for all to authenticated using (true) with check (true);
alter table farms enable row level security;
create policy farms_team on farms for all to authenticated using (true) with check (true);
alter table farm_visits enable row level security;
create policy farm_visits_team on farm_visits for all to authenticated using (true) with check (true);
alter table sample_counts enable row level security;
create policy sample_counts_team on sample_counts for all to authenticated using (true) with check (true);
alter table batches enable row level security;
create policy batches_team on batches for all to authenticated using (true) with check (true);
alter table vehicles enable row level security;
create policy vehicles_team on vehicles for all to authenticated using (true) with check (true);
alter table drivers enable row level security;
create policy drivers_team on drivers for all to authenticated using (true) with check (true);
alter table trips enable row level security;
create policy trips_team on trips for all to authenticated using (true) with check (true);
alter table deliveries enable row level security;
create policy deliveries_team on deliveries for all to authenticated using (true) with check (true);
alter table payments enable row level security;
create policy payments_team on payments for all to authenticated using (true) with check (true);
alter table photos enable row level security;
create policy photos_team on photos for all to authenticated using (true) with check (true);
alter table weather enable row level security;
create policy weather_team on weather for all to authenticated using (true) with check (true);
alter table tasks enable row level security;
create policy tasks_team on tasks for all to authenticated using (true) with check (true);
alter table expenses enable row level security;
create policy expenses_team on expenses for all to authenticated using (true) with check (true);
alter table daily_log enable row level security;
create policy daily_log_team on daily_log for all to authenticated using (true) with check (true);
alter table lookups enable row level security;
create policy lookups_team on lookups for all to authenticated using (true) with check (true);
alter table waste_codes enable row level security;
create policy waste_codes_team on waste_codes for all to authenticated using (true) with check (true);
alter table event_log enable row level security;
create policy event_log_read on event_log for select to authenticated using (true);

-- ---------- seed: dropdown lists + 50 waste codes ----------
insert into lookups (list_name, value, sort) values
  ('org_type', 'Buyer - plate unit', 0),
  ('org_type', 'Buyer - cocopeat unit', 1),
  ('org_type', 'Buyer - fodder/dairy', 2),
  ('org_type', 'Buyer - other', 3),
  ('org_type', 'Institute', 4),
  ('org_type', 'Govt office', 5),
  ('org_type', 'Trader/aggregator', 6),
  ('org_type', 'Transporter', 7),
  ('org_type', 'Equipment hire', 8),
  ('org_type', 'Other', 9),
  ('channel', 'Call', 0),
  ('channel', 'WhatsApp', 1),
  ('channel', 'Visit', 2),
  ('channel', 'Email', 3),
  ('channel', 'Meeting', 4),
  ('interaction_result', 'Planned', 0),
  ('interaction_result', 'Answered', 1),
  ('interaction_result', 'No answer', 2),
  ('interaction_result', 'Call back', 3),
  ('interaction_result', 'WhatsApp sent', 4),
  ('interaction_result', 'Visited', 5),
  ('interaction_result', 'Wrong number', 6),
  ('interaction_result', 'Not interested', 7),
  ('yes_no', 'Yes', 0),
  ('yes_no', 'No', 1),
  ('yes_no', 'Maybe', 2),
  ('yes_no', 'N/A', 3),
  ('grade', 'A', 0),
  ('grade', 'B', 1),
  ('grade', 'C', 2),
  ('unit', 'pieces', 0),
  ('unit', 'kg', 1),
  ('unit', 'tonnes', 2),
  ('unit', 'bundles_50', 3),
  ('unit', 'bales', 4),
  ('unit', 'quintals', 5),
  ('sheath_use', 'Burn in field', 0),
  ('sheath_use', 'Cooking fuel', 1),
  ('sheath_use', 'Sell', 2),
  ('sheath_use', 'Left to rot', 3),
  ('sheath_use', 'Cattle', 4),
  ('sheath_use', 'Mixed', 5),
  ('sheath_use', 'Other', 6),
  ('vehicle_type', 'Tata Ace / pickup', 0),
  ('vehicle_type', '14-ft / 407', 1),
  ('vehicle_type', 'Tractor-trolley', 2),
  ('vehicle_type', '10-wheeler', 3),
  ('vehicle_type', 'Other', 4),
  ('vehicle_access', '14-ft to gate', 0),
  ('vehicle_access', 'Ace to gate', 1),
  ('vehicle_access', 'Tractor only', 2),
  ('vehicle_access', 'Head-load only', 3),
  ('network', 'Good', 0),
  ('network', 'Weak', 1),
  ('network', 'None', 2),
  ('interest', 'High', 0),
  ('interest', 'Medium', 1),
  ('interest', 'Low', 2),
  ('task_status', 'To do', 0),
  ('task_status', 'Doing', 1),
  ('task_status', 'Done', 2),
  ('task_status', 'Blocked', 3),
  ('task_status', 'N/A', 4),
  ('payment_method', 'UPI', 0),
  ('payment_method', 'Cash', 1),
  ('payment_method', 'NEFT/IMPS', 2),
  ('payment_method', 'Other', 3),
  ('party_type', 'Farmer', 0),
  ('party_type', 'Transporter', 1),
  ('party_type', 'Labour', 2),
  ('party_type', 'Buyer', 3),
  ('party_type', 'Vendor', 4),
  ('party_type', 'Other', 5),
  ('direction', 'Out (we pay)', 0),
  ('direction', 'In (we receive)', 1),
  ('photo_category', 'place_slate', 0),
  ('photo_category', 'gate_access', 1),
  ('photo_category', 'garden_overview', 2),
  ('photo_category', 'sheath_in_field', 3),
  ('photo_category', 'sheath_close_A', 4),
  ('photo_category', 'sheath_close_B', 5),
  ('photo_category', 'sheath_close_C', 6),
  ('photo_category', 'stockpile', 7),
  ('photo_category', 'storage_spot', 8),
  ('photo_category', 'burn_spot', 9),
  ('photo_category', 'cattle_shed', 10),
  ('photo_category', 'unit_accepted', 11),
  ('photo_category', 'unit_rejected', 12),
  ('photo_category', 'unit_process', 13),
  ('photo_category', 'finished_product', 14),
  ('photo_category', 'vehicle_load', 15),
  ('photo_category', 'delivery_pod', 16),
  ('photo_category', 'document', 17),
  ('photo_category', 'other', 18),
  ('expense_category', 'Tools & equipment', 0),
  ('expense_category', 'Printing & stationery', 1),
  ('expense_category', 'Vehicle hire (goods)', 2),
  ('expense_category', 'Field labour', 3),
  ('expense_category', 'Shredding/machine hire', 4),
  ('expense_category', 'Packing material', 5),
  ('expense_category', 'Software & data', 6),
  ('expense_category', 'Registration/legal', 7),
  ('expense_category', 'Other business', 8),
  ('weather_source', 'IMD', 0),
  ('weather_source', 'KSNDMC', 1),
  ('weather_source', 'Commercial API', 2),
  ('weather_source', 'Observed on site', 3),
  ('trip_status', 'Planned', 0),
  ('trip_status', 'Running', 1),
  ('trip_status', 'Delivered', 2),
  ('trip_status', 'Cancelled', 3)
on conflict do nothing;
insert into waste_codes (code, crop, waste, form, condition) values
  ('ARECA.SHEATH.LOOSE.DRY', 'ARECA', 'SHEATH', 'LOOSE', 'DRY'),
  ('ARECA.SHEATH.LOOSE.WET', 'ARECA', 'SHEATH', 'LOOSE', 'WET'),
  ('ARECA.SHEATH.BUNDLED.DRY', 'ARECA', 'SHEATH', 'BUNDLED', 'DRY'),
  ('ARECA.SHEATH.BUNDLED.WET', 'ARECA', 'SHEATH', 'BUNDLED', 'WET'),
  ('ARECA.SHEATH.FLATTENED.DRY', 'ARECA', 'SHEATH', 'FLATTENED', 'DRY'),
  ('ARECA.HUSK.LOOSE.DRY', 'ARECA', 'HUSK', 'LOOSE', 'DRY'),
  ('ARECA.HUSK.LOOSE.WET', 'ARECA', 'HUSK', 'LOOSE', 'WET'),
  ('ARECA.FROND.LOOSE.DRY', 'ARECA', 'FROND', 'LOOSE', 'DRY'),
  ('ARECA.FROND.LOOSE.WET', 'ARECA', 'FROND', 'LOOSE', 'WET'),
  ('COCONUT.HUSK.LOOSE.DRY', 'COCONUT', 'HUSK', 'LOOSE', 'DRY'),
  ('COCONUT.HUSK.LOOSE.WET', 'COCONUT', 'HUSK', 'LOOSE', 'WET'),
  ('COCONUT.HUSK.BAGGED.DRY', 'COCONUT', 'HUSK', 'BAGGED', 'DRY'),
  ('COCONUT.HUSK.BAGGED.WET', 'COCONUT', 'HUSK', 'BAGGED', 'WET'),
  ('COCONUT.FROND.WHOLE.DRY', 'COCONUT', 'FROND', 'WHOLE', 'DRY'),
  ('COCONUT.FROND.WHOLE.GREEN', 'COCONUT', 'FROND', 'WHOLE', 'GREEN'),
  ('COCONUT.FROND.CHOPPED.DRY', 'COCONUT', 'FROND', 'CHOPPED', 'DRY'),
  ('COCONUT.FROND.CHOPPED.GREEN', 'COCONUT', 'FROND', 'CHOPPED', 'GREEN'),
  ('COCONUT.SHELL.LOOSE.DRY', 'COCONUT', 'SHELL', 'LOOSE', 'DRY'),
  ('COCONUT.SHELL.BAGGED.DRY', 'COCONUT', 'SHELL', 'BAGGED', 'DRY'),
  ('COCONUT.SPATHE_BUNCH.LOOSE.DRY', 'COCONUT', 'SPATHE_BUNCH', 'LOOSE', 'DRY'),
  ('SUGARCANE.TRASH.LOOSE.DRY', 'SUGARCANE', 'TRASH', 'LOOSE', 'DRY'),
  ('SUGARCANE.TRASH.LOOSE.WET', 'SUGARCANE', 'TRASH', 'LOOSE', 'WET'),
  ('SUGARCANE.TRASH.BALED.DRY', 'SUGARCANE', 'TRASH', 'BALED', 'DRY'),
  ('SUGARCANE.TRASH.CHOPPED.DRY', 'SUGARCANE', 'TRASH', 'CHOPPED', 'DRY'),
  ('SUGARCANE.TOPS.LOOSE.GREEN', 'SUGARCANE', 'TOPS', 'LOOSE', 'GREEN'),
  ('MAIZE.COB.LOOSE.DRY', 'MAIZE', 'COB', 'LOOSE', 'DRY'),
  ('MAIZE.COB.LOOSE.WET', 'MAIZE', 'COB', 'LOOSE', 'WET'),
  ('MAIZE.COB.BAGGED.DRY', 'MAIZE', 'COB', 'BAGGED', 'DRY'),
  ('MAIZE.COB.BAGGED.WET', 'MAIZE', 'COB', 'BAGGED', 'WET'),
  ('MAIZE.HUSK.LOOSE.DRY', 'MAIZE', 'HUSK', 'LOOSE', 'DRY'),
  ('MAIZE.STOVER.LOOSE.DRY', 'MAIZE', 'STOVER', 'LOOSE', 'DRY'),
  ('MAIZE.STOVER.LOOSE.GREEN', 'MAIZE', 'STOVER', 'LOOSE', 'GREEN'),
  ('MAIZE.STOVER.BALED.DRY', 'MAIZE', 'STOVER', 'BALED', 'DRY'),
  ('MAIZE.STOVER.CHOPPED.DRY', 'MAIZE', 'STOVER', 'CHOPPED', 'DRY'),
  ('MAIZE.STOVER.CHOPPED.GREEN', 'MAIZE', 'STOVER', 'CHOPPED', 'GREEN'),
  ('PADDY.STRAW.LOOSE.DRY', 'PADDY', 'STRAW', 'LOOSE', 'DRY'),
  ('PADDY.STRAW.LOOSE.WET', 'PADDY', 'STRAW', 'LOOSE', 'WET'),
  ('PADDY.STRAW.BALED.DRY', 'PADDY', 'STRAW', 'BALED', 'DRY'),
  ('PADDY.STRAW.CHOPPED.DRY', 'PADDY', 'STRAW', 'CHOPPED', 'DRY'),
  ('GROUNDNUT.SHELL.LOOSE.DRY', 'GROUNDNUT', 'SHELL', 'LOOSE', 'DRY'),
  ('GROUNDNUT.SHELL.BAGGED.DRY', 'GROUNDNUT', 'SHELL', 'BAGGED', 'DRY'),
  ('BANANA.PSEUDOSTEM.WHOLE.FRESH', 'BANANA', 'PSEUDOSTEM', 'WHOLE', 'FRESH'),
  ('BANANA.PSEUDOSTEM.CHOPPED.FRESH', 'BANANA', 'PSEUDOSTEM', 'CHOPPED', 'FRESH'),
  ('WHEAT.STRAW.LOOSE.DRY', 'WHEAT', 'STRAW', 'LOOSE', 'DRY'),
  ('WHEAT.STRAW.BALED.DRY', 'WHEAT', 'STRAW', 'BALED', 'DRY'),
  ('COTTON.STALK.LOOSE.DRY', 'COTTON', 'STALK', 'LOOSE', 'DRY'),
  ('COTTON.STALK.CHOPPED.DRY', 'COTTON', 'STALK', 'CHOPPED', 'DRY'),
  ('COTTON.STALK.BALED.DRY', 'COTTON', 'STALK', 'BALED', 'DRY'),
  ('MUSTARD.STALK.LOOSE.DRY', 'MUSTARD', 'STALK', 'LOOSE', 'DRY'),
  ('MUSTARD.STALK.BALED.DRY', 'MUSTARD', 'STALK', 'BALED', 'DRY')
on conflict do nothing;

-- ---------- grants: the app's signed-in users can use the tables (row-level security above still applies) ----------
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke update, delete on event_log from authenticated;
grant usage, select on all sequences in schema public to authenticated;
