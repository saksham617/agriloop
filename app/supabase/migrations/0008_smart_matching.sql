-- AgriLoop migration 0008: open marketplace with smart, nearest-first matching.
-- Run once in the Supabase SQL editor after 0006 (it does not depend on 0007).
--
-- In plain words:
--   * places         = district centres with map coordinates, so we can measure distance in km.
--   * offers/requests get lat/lng (filled from the district, or from the phone's GPS) and an
--     "other item" name, so any crop or product can be listed, not only the 50 waste codes.
--   * suggest_sellers(request) / suggest_buyers(offer) rank the best partners with a score out
--     of 100 and the reasons (distance, price, quantity, timing, grade, item).
--     People never see the other side's name, village, phone or exact price.
--   * match_interest  = every "Interested" / "Not relevant" click. The team uses it to make
--     deals; later it is the training data for machine-learning ranking.
--   * market_demand() = public supply vs demand summary. Prices appear only when at least
--     3 listings share them, so nobody's own price can be worked out.

-- ---------- places ----------
create table if not exists places (
  name text primary key check (length(name) between 2 and 60),
  state text not null check (length(state) between 2 and 40),
  lat numeric not null check (lat between 6 and 37.5),
  lng numeric not null check (lng between 68 and 97.5)
);
comment on table places is 'District centres (approximate headquarters coordinates) used to measure distance';

insert into places (name, state, lat, lng) values
  -- Karnataka
  ('Bengaluru Urban','Karnataka',12.97,77.59), ('Bengaluru Rural','Karnataka',13.29,77.54),
  ('Tumakuru','Karnataka',13.34,77.10), ('Chikkaballapur','Karnataka',13.43,77.73),
  ('Ramanagara','Karnataka',12.72,77.28), ('Kolar','Karnataka',13.14,78.13),
  ('Hassan','Karnataka',13.01,76.10), ('Mandya','Karnataka',12.52,76.90),
  ('Mysuru','Karnataka',12.30,76.64), ('Chamarajanagar','Karnataka',11.92,76.94),
  ('Chitradurga','Karnataka',14.23,76.40), ('Shivamogga','Karnataka',13.93,75.57),
  ('Davanagere','Karnataka',14.46,75.92), ('Chikkamagaluru','Karnataka',13.32,75.77),
  ('Dakshina Kannada','Karnataka',12.91,74.86), ('Udupi','Karnataka',13.34,74.75),
  ('Uttara Kannada','Karnataka',14.81,74.13), ('Kodagu','Karnataka',12.42,75.74),
  -- Haryana
  ('Panipat','Haryana',29.39,76.97), ('Karnal','Haryana',29.69,76.99), ('Sonipat','Haryana',28.99,77.02),
  ('Kurukshetra','Haryana',29.97,76.85), ('Jind','Haryana',29.32,76.31), ('Kaithal','Haryana',29.80,76.40),
  ('Yamunanagar','Haryana',30.13,77.29), ('Ambala','Haryana',30.38,76.78), ('Hisar','Haryana',29.15,75.72),
  ('Fatehabad','Haryana',29.52,75.45), ('Sirsa','Haryana',29.53,75.03),
  -- Punjab
  ('Ludhiana','Punjab',30.90,75.85), ('Patiala','Punjab',30.34,76.39), ('Sangrur','Punjab',30.25,75.84),
  ('Bathinda','Punjab',30.21,74.95), ('Amritsar','Punjab',31.63,74.87),
  -- Other buyer hubs
  ('Delhi','Delhi',28.61,77.21), ('Meerut','Uttar Pradesh',28.98,77.71), ('Muzaffarnagar','Uttar Pradesh',29.47,77.70),
  ('Pune','Maharashtra',18.52,73.86), ('Coimbatore','Tamil Nadu',11.02,76.96), ('Kozhikode','Kerala',11.26,75.78)
on conflict (name) do nothing;

alter table places enable row level security;
create policy places_read on places for select to anon, authenticated using (true);
create policy places_team on places for all to authenticated using (is_team()) with check (is_team());
revoke all on places from anon, authenticated;
grant select on places to anon, authenticated;
grant insert, update, delete on places to authenticated;

-- ---------- coordinates + "other item" on listings ----------
alter table offers add column if not exists lat numeric check (lat is null or lat between 6 and 37.5);
alter table offers add column if not exists lng numeric check (lng is null or lng between 68 and 97.5);
alter table offers add column if not exists item_name text check (item_name is null or length(item_name) between 2 and 80);
alter table requests add column if not exists lat numeric check (lat is null or lat between 6 and 37.5);
alter table requests add column if not exists lng numeric check (lng is null or lng between 68 and 97.5);
alter table requests add column if not exists item_name text check (item_name is null or length(item_name) between 2 and 80);
comment on column offers.item_name is 'Any crop or waste not in the waste-code list (raw offers)';
comment on column requests.item_name is 'Any crop or waste not in the waste-code list (raw requests)';
comment on column offers.lat is 'Exact point only the owner and the team see; others see distance only';

-- A raw listing now needs either a waste code or an "other item" name.
do $$
declare c record;
begin
  for c in
    select conrelid::regclass as t, conname from pg_constraint
    where conrelid in ('offers'::regclass, 'requests'::regclass) and contype = 'c'
      and pg_get_constraintdef(oid) like '%waste_code IS NOT NULL%'
  loop
    execute format('alter table %s drop constraint %I', c.t, c.conname);
  end loop;
end $$;
alter table offers add constraint offers_item_given check (
  (kind = 'raw' and (waste_code is not null or item_name is not null)) or (kind = 'product' and product is not null));
alter table requests add constraint requests_item_given check (
  (kind = 'raw' and (waste_code is not null or item_name is not null)) or (kind = 'product' and product is not null));

-- Fill lat/lng from the district when the person did not share GPS.
create or replace function set_listing_place() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' and new.district is distinct from old.district
     and new.lat is not distinct from old.lat and new.lng is not distinct from old.lng then
    new.lat := null; new.lng := null;
  end if;
  if new.lat is null or new.lng is null then
    select p.lat, p.lng into new.lat, new.lng from places p where lower(p.name) = lower(trim(new.district));
  end if;
  return new;
end $$;
revoke execute on function set_listing_place() from public, anon;
create trigger offers_place before insert or update on offers for each row execute function set_listing_place();
create trigger requests_place before insert or update on requests for each row execute function set_listing_place();
-- Fill rows that already exist. The guard triggers are paused so old matched rows are not refused.
alter table offers disable trigger offers_guard;
alter table requests disable trigger requests_guard;
update offers o set lat = p.lat, lng = p.lng from places p where o.lat is null and lower(p.name) = lower(trim(o.district));
update requests r set lat = p.lat, lng = p.lng from places p where r.lat is null and lower(p.name) = lower(trim(r.district));
alter table offers enable trigger offers_guard;
alter table requests enable trigger requests_guard;

-- ---------- scoring ----------
create or replace function km_between(lat1 numeric, lng1 numeric, lat2 numeric, lng2 numeric) returns numeric
language sql immutable as $$
  select case when lat1 is null or lng1 is null or lat2 is null or lng2 is null then null else
    round((6371 * 2 * asin(sqrt(
      power(sin(radians((lat2 - lat1)::float8) / 2), 2)
      + cos(radians(lat1::float8)) * cos(radians(lat2::float8)) * power(sin(radians((lng2 - lng1)::float8) / 2), 2)
    )))::numeric, 1) end
$$;

-- "ARECA.SHEATH.LOOSE.DRY" -> "areca sheath"; any other text -> lower-case, trimmed
create or replace function item_words(code text, free text) returns text
language sql immutable as $$
  select coalesce(lower(replace(split_part(code, '.', 1) || ' ' || split_part(code, '.', 2), '_', ' ')), lower(trim(free)))
$$;

-- Score one offer against one request. Returns null when they are not the same kind of item.
create or replace function score_pair(o offers, r requests) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  km numeric := km_between(o.lat, o.lng, r.lat, r.lng);
  item int; dist int; price int; qty int; timing int; grade int;
  why text[] := '{}';
  a text; b text; ratio numeric; over numeric;
begin
  if o.kind <> r.kind then return null; end if;

  -- item (10)
  if o.kind = 'raw' and o.waste_code is not null and r.waste_code is not null then
    if o.waste_code = r.waste_code then item := 10; why := array_append(why, ('Exact item')::text);
    elsif split_part(o.waste_code, '.', 1) = split_part(r.waste_code, '.', 1)
      and split_part(o.waste_code, '.', 2) = split_part(r.waste_code, '.', 2) then item := 6; why := array_append(why, ('Same crop waste, different form')::text);
    else return null; end if;
  else
    a := case when o.kind = 'raw' then item_words(o.waste_code, o.item_name) else lower(trim(o.product)) end;
    b := case when r.kind = 'raw' then item_words(r.waste_code, r.item_name) else lower(trim(r.product)) end;
    if a is null or b is null then return null;
    elsif a = b then item := 10; why := array_append(why, ('Exact item')::text);
    elsif position(a in b) > 0 or position(b in a) > 0 then item := 7; why := array_append(why, ('Similar item')::text);
    else return null; end if;
  end if;

  -- distance (30): full marks within 25 km, nothing beyond 300 km
  if km is null then dist := 10; why := array_append(why, ('Distance unknown')::text);
  else
    dist := round(30 * greatest(0, least(1, (300 - km) / 275.0)));
    why := array_append(why, ((km || ' km away'))::text);
  end if;

  -- price (25): seller asking price vs buyer budget, same unit only
  if o.price_hint is null or r.price_max is null or o.unit <> r.unit then price := 12; why := array_append(why, ('Price to be agreed')::text);
  elsif o.price_hint <= r.price_max then price := 25; why := array_append(why, ('Price within budget')::text);
  else
    over := (o.price_hint - r.price_max) / nullif(r.price_max, 0);
    price := round(25 * greatest(0, 1 - coalesce(over, 1) / 0.3));
    why := array_append(why, ('Asking more than budget')::text);
  end if;

  -- quantity (15)
  if o.unit <> r.unit then qty := 3; why := array_append(why, ('Different unit')::text);
  else
    ratio := least(o.quantity / r.quantity, 1);
    qty := round(15 * ratio);
    why := array_append(why, ((case when ratio >= 1 then 'Enough quantity' else 'Covers ' || round(ratio * 100) || '% of quantity' end))::text);
  end if;

  -- timing (10)
  if o.ready_from is null or r.needed_by is null then timing := 7;
  elsif o.ready_from <= r.needed_by then timing := 10; why := array_append(why, ('Ready in time')::text);
  else timing := 0; why := array_append(why, ('Ready after needed date')::text); end if;

  -- grade (10)
  if r.grade is null or r.grade = 'mixed' or o.grade = r.grade then grade := 10;
  elsif o.grade is null then grade := 6;
  else grade := 2; why := array_append(why, ('Different grade')::text); end if;

  return jsonb_build_object(
    'score', item + dist + price + qty + timing + grade,
    'km', km,
    'parts', jsonb_build_object('item', item, 'distance', dist, 'price', price, 'quantity', qty, 'timing', timing, 'grade', grade),
    'reasons', to_jsonb(why));
end $$;
revoke execute on function score_pair(offers, requests) from public, anon, authenticated;

-- Who may ask for suggestions about a listing
create or replace function owns_request(rid bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from requests r where r.id = rid and (is_team()
    or (my_role() is not null and (r.owner_id = auth.uid() or (r.org_id is not null and r.org_id = my_org_id())))))
$$;
create or replace function owns_offer(oid bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from offers o where o.id = oid and (is_team()
    or (my_role() is not null and (o.owner_id = auth.uid() or (o.farmer_id is not null and o.farmer_id = my_farmer_id())))))
$$;

-- Best sellers for one of my requests (buyer view). Price shown to the team only.
create or replace function suggest_sellers(p_request bigint, p_limit int default 10)
returns table (listing_id bigint, kind text, waste_code text, product text, item_name text, grade text,
  quantity numeric, unit text, district text, taluk text, ready_date date,
  distance_km numeric, score int, parts jsonb, reasons jsonb, price numeric)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not owns_request(p_request) then raise exception 'You can only see matches for your own requests'; end if;
  return query
    select o.id, o.kind, o.waste_code, o.product, o.item_name, o.grade, o.quantity, o.unit, o.district, o.taluk,
           o.ready_from, (s->>'km')::numeric, (s->>'score')::int, s->'parts', s->'reasons',
           case when is_team() then o.price_hint end
    from requests r, offers o, lateral (select score_pair(o, r) as s) x
    where r.id = p_request and o.status = 'open' and s is not null
      and (r.owner_id is null or o.owner_id is distinct from r.owner_id)
    order by (s->>'score')::int desc, (s->>'km')::numeric nulls last
    limit least(greatest(p_limit, 1), 50);
end $$;

-- Best buyers for one of my offers (seller view: "find customers"). Budget shown to the team only.
create or replace function suggest_buyers(p_offer bigint, p_limit int default 10)
returns table (listing_id bigint, kind text, waste_code text, product text, item_name text, grade text,
  quantity numeric, unit text, district text, taluk text, ready_date date,
  distance_km numeric, score int, parts jsonb, reasons jsonb, price numeric)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not owns_offer(p_offer) then raise exception 'You can only see matches for your own offers'; end if;
  return query
    select r.id, r.kind, r.waste_code, r.product, r.item_name, r.grade, r.quantity, r.unit, r.district, r.taluk,
           r.needed_by, (s->>'km')::numeric, (s->>'score')::int, s->'parts', s->'reasons',
           case when is_team() then r.price_max end
    from offers o, requests r, lateral (select score_pair(o, r) as s) x
    where o.id = p_offer and r.status = 'open' and s is not null
      and (o.owner_id is null or r.owner_id is distinct from o.owner_id)
    order by (s->>'score')::int desc, (s->>'km')::numeric nulls last
    limit least(greatest(p_limit, 1), 50);
end $$;

revoke execute on function owns_request(bigint), owns_offer(bigint), suggest_sellers(bigint, int), suggest_buyers(bigint, int) from public, anon;
grant execute on function suggest_sellers(bigint, int), suggest_buyers(bigint, int) to authenticated;

-- ---------- interest clicks (the team acts on them; later ML training data) ----------
create table if not exists match_interest (
  id bigint generated always as identity primary key,
  offer_id bigint not null references offers(id),
  request_id bigint not null references requests(id),
  by_user uuid not null references auth.users(id) on delete cascade,
  side text not null check (side in ('buyer','seller')),
  action text not null check (action in ('interested','not_relevant')),
  score int,
  created_at timestamptz not null default now(),
  unique (offer_id, request_id, by_user)
);
comment on table match_interest is 'Interested / Not relevant clicks on suggestions. Written only through mark_interest().';
alter table match_interest enable row level security;
create policy match_interest_read on match_interest for select to authenticated using (is_team() or by_user = auth.uid());
revoke all on match_interest from anon, authenticated;
grant select on match_interest to authenticated;
create trigger match_interest_log after insert or update or delete on match_interest for each row execute function log_event('id');

create or replace function mark_interest(p_offer bigint, p_request bigint, p_action text) returns bigint
language plpgsql security definer set search_path = public as $$
declare who text; sc int; new_id bigint;
begin
  if p_action not in ('interested','not_relevant') then raise exception 'Unknown action'; end if;
  if owns_request(p_request) and not is_team() then who := 'buyer';
  elsif owns_offer(p_offer) and not is_team() then who := 'seller';
  else raise exception 'You can only respond to suggestions for your own listings'; end if;
  select (score_pair(o, r)->>'score')::int into sc
    from offers o, requests r where o.id = p_offer and r.id = p_request and o.status = 'open' and r.status = 'open';
  if sc is null then raise exception 'This suggestion is no longer open'; end if;
  insert into match_interest (offer_id, request_id, by_user, side, action, score)
    values (p_offer, p_request, auth.uid(), who, p_action, sc)
    on conflict (offer_id, request_id, by_user) do update set action = excluded.action, score = excluded.score, created_at = now()
    returning id into new_id;
  return new_id;
end $$;
revoke execute on function mark_interest(bigint, bigint, text) from public, anon;
grant execute on function mark_interest(bigint, bigint, text) to authenticated;

-- ---------- public market summary ----------
create or replace function market_demand()
returns table (kind text, item text, unit text, supply_listings int, supply_qty numeric, demand_listings int, demand_qty numeric,
  median_ask numeric, median_budget numeric, supply_places text[], demand_places text[])
language sql stable security definer set search_path = public as $$
  with s as (
    select kind, coalesce(waste_code, lower(trim(product)), lower(trim(item_name))) as item, unit,
           count(*)::int n, sum(quantity) q, count(price_hint)::int pn,
           percentile_cont(0.5) within group (order by price_hint) med, array_agg(distinct district) places
    from offers where status = 'open' group by 1, 2, 3),
  d as (
    select kind, coalesce(waste_code, lower(trim(product)), lower(trim(item_name))) as item, unit,
           count(*)::int n, sum(quantity) q, count(price_max)::int pn,
           percentile_cont(0.5) within group (order by price_max) med, array_agg(distinct district) places
    from requests where status = 'open' group by 1, 2, 3)
  select coalesce(s.kind, d.kind), coalesce(s.item, d.item), coalesce(s.unit, d.unit),
         coalesce(s.n, 0), coalesce(s.q, 0), coalesce(d.n, 0), coalesce(d.q, 0),
         case when s.pn >= 3 then round(s.med::numeric, 2) end,
         case when d.pn >= 3 then round(d.med::numeric, 2) end,
         coalesce(s.places, '{}'), coalesce(d.places, '{}')
  from s full join d on s.kind = d.kind and s.item = d.item and s.unit = d.unit
  order by coalesce(d.n, 0) + coalesce(s.n, 0) desc, 2
$$;
revoke execute on function market_demand() from public;
grant execute on function market_demand() to anon, authenticated;
