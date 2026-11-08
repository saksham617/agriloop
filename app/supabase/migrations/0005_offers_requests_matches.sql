-- AgriLoop migration 0005: offers, requests and matches (the managed marketplace).
-- Phase B step 4. Run once in the Supabase SQL editor after 0004.
--
-- In plain words:
--   offers   = "I have this to sell"   (farmer: raw waste;  factory: finished product)
--   requests = "I want to buy this"    (factory: raw waste; company: finished product)
--   matches  = the AgriLoop team links one offer to one request, agrees prices,
--              and tracks it: proposed -> agreed -> picked up -> delivered -> paid.
--
-- Managed model (who sees what):
--   * People see only their OWN offers and requests. There is no public list of other people's.
--   * For matches, people see their own side through my_matches(): item, quantity, THEIR price
--     and the status. A buyer sees only the seller's district/taluk, never the name, village or phone.
--     A seller never sees who the buyer is.
--   * The team (approved team/admin) sees and edits everything.
--   * Offers can also belong to a farmer the team entered by hand (farmer_id), so a farmer who
--     later gets a login (profiles.farmer_id) sees those too.

-- ---------- helpers ----------
create or replace function my_farmer_id() returns text
language sql stable security definer set search_path = public as $$
  select farmer_id from profiles where user_id = auth.uid() and status = 'approved'
$$;
create or replace function my_org_id() returns text
language sql stable security definer set search_path = public as $$
  select org_id from profiles where user_id = auth.uid() and status = 'approved'
$$;
grant execute on function my_farmer_id(), my_org_id() to authenticated;
revoke execute on function my_farmer_id(), my_org_id() from anon;

-- ---------- offers ----------
create table if not exists offers (
  id bigint generated always as identity primary key,
  owner_id uuid references auth.users(id) on delete set null,
  farmer_id text references farmers(farmer_id),
  org_id text references organisations(org_id),
  kind text not null check (kind in ('raw','product')),
  waste_code text references waste_codes(code),
  product text check (product is null or length(product) between 2 and 120),
  grade text check (grade is null or grade in ('A','B','C','mixed')),
  quantity numeric not null check (quantity > 0),
  unit text not null check (unit in ('kg','tonnes','quintals','pieces','bundles_50','bales')),
  ready_from date,
  ready_until date check (ready_until is null or ready_from is null or ready_until >= ready_from),
  district text not null check (length(district) between 2 and 60),
  taluk text check (taluk is null or length(taluk) <= 60),
  village text check (village is null or length(village) <= 80),
  price_hint numeric check (price_hint is null or price_hint >= 0),
  status text not null default 'open' check (status in ('open','matched','closed','withdrawn')),
  notes text check (notes is null or length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((kind = 'raw' and waste_code is not null) or (kind = 'product' and product is not null))
);
comment on table offers is 'Something a farmer or factory has to sell. Private to the owner and the team.';
comment on column offers.village is 'Exact place - only the owner and the team see it';
comment on column offers.price_hint is 'Asking price per unit - only the owner and the team see it';

-- ---------- requests ----------
create table if not exists requests (
  id bigint generated always as identity primary key,
  owner_id uuid references auth.users(id) on delete set null,
  org_id text references organisations(org_id),
  kind text not null check (kind in ('raw','product')),
  waste_code text references waste_codes(code),
  product text check (product is null or length(product) between 2 and 120),
  grade text check (grade is null or grade in ('A','B','C','mixed')),
  quantity numeric not null check (quantity > 0),
  unit text not null check (unit in ('kg','tonnes','quintals','pieces','bundles_50','bales')),
  frequency text not null default 'once' check (frequency in ('once','weekly','monthly')),
  needed_by date,
  district text not null check (length(district) between 2 and 60),
  taluk text check (taluk is null or length(taluk) <= 60),
  price_max numeric check (price_max is null or price_max >= 0),
  status text not null default 'open' check (status in ('open','matched','closed','withdrawn')),
  notes text check (notes is null or length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((kind = 'raw' and waste_code is not null) or (kind = 'product' and product is not null))
);
comment on table requests is 'Something a factory or company wants to buy. Private to the owner and the team.';
comment on column requests.price_max is 'Highest price per unit they would pay - only the owner and the team see it';

-- ---------- matches ----------
create table if not exists matches (
  id bigint generated always as identity primary key,
  offer_id bigint not null references offers(id),
  request_id bigint not null references requests(id),
  quantity numeric not null check (quantity > 0),
  unit text not null check (unit in ('kg','tonnes','quintals','pieces','bundles_50','bales')),
  price_to_seller numeric check (price_to_seller is null or price_to_seller >= 0),
  price_to_buyer numeric check (price_to_buyer is null or price_to_buyer >= 0),
  status text not null default 'proposed'
    check (status in ('proposed','agreed','picked_up','delivered','paid','cancelled')),
  pickup_date date,
  delivery_date date,
  trip_id text references trips(trip_id),
  notes text check (notes is null or length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on table matches is 'Team links an offer to a request. Only the team sees this table directly; people use my_matches().';
comment on column matches.price_to_seller is 'Per unit, what AgriLoop pays the seller';
comment on column matches.price_to_buyer is 'Per unit, what the buyer pays AgriLoop';

-- ---------- guard: what non-team users may set ----------
-- Row rules decide WHICH rows someone may touch; this trigger decides WHAT they may change.
create or replace function guard_offer() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text := my_role();
begin
  if is_team() then
    new.updated_at := now();
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.owner_id := auth.uid();
    new.farmer_id := null;
    new.org_id := null;
    new.status := 'open';
    if not ((r = 'farmer' and new.kind = 'raw') or (r = 'processor' and new.kind = 'product')) then
      raise exception 'Farmers offer raw waste; factories offer products';
    end if;
  else
    new.owner_id := old.owner_id;
    new.farmer_id := old.farmer_id;
    new.org_id := old.org_id;
    new.kind := old.kind;
    new.created_at := old.created_at;
    if new.status not in ('open','withdrawn') then
      raise exception 'You can only keep an offer open or withdraw it';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

create or replace function guard_request() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text := my_role();
begin
  if is_team() then
    new.updated_at := now();
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.owner_id := auth.uid();
    new.org_id := null;
    new.status := 'open';
    if not ((r = 'processor' and new.kind = 'raw') or (r = 'enterprise' and new.kind = 'product')) then
      raise exception 'Factories request raw waste; companies request products';
    end if;
  else
    new.owner_id := old.owner_id;
    new.org_id := old.org_id;
    new.kind := old.kind;
    new.created_at := old.created_at;
    if new.status not in ('open','withdrawn') then
      raise exception 'You can only keep a request open or withdraw it';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

create or replace function touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger offers_guard before insert or update on offers for each row execute function guard_offer();
create trigger requests_guard before insert or update on requests for each row execute function guard_request();
create trigger matches_touch before update on matches for each row execute function touch_updated_at();

create trigger offers_log after insert or update or delete on offers for each row execute function log_event('id');
create trigger requests_log after insert or update or delete on requests for each row execute function log_event('id');
create trigger matches_log after insert or update or delete on matches for each row execute function log_event('id');

-- ---------- security rules ----------
alter table offers enable row level security;
create policy offers_read on offers for select to authenticated using (
  is_team()
  or (my_role() is not null and (owner_id = auth.uid() or (farmer_id is not null and farmer_id = my_farmer_id())))
);
create policy offers_add on offers for insert to authenticated with check (
  is_team() or (owner_id = auth.uid() and my_role() in ('farmer','processor'))
);
create policy offers_edit on offers for update to authenticated
  using (is_team() or (owner_id = auth.uid() and my_role() in ('farmer','processor') and status = 'open'))
  with check (is_team() or owner_id = auth.uid());
create policy offers_delete on offers for delete to authenticated using (is_team());

alter table requests enable row level security;
create policy requests_read on requests for select to authenticated using (
  is_team()
  or (my_role() is not null and (owner_id = auth.uid() or (org_id is not null and org_id = my_org_id())))
);
create policy requests_add on requests for insert to authenticated with check (
  is_team() or (owner_id = auth.uid() and my_role() in ('processor','enterprise'))
);
create policy requests_edit on requests for update to authenticated
  using (is_team() or (owner_id = auth.uid() and my_role() in ('processor','enterprise') and status = 'open'))
  with check (is_team() or owner_id = auth.uid());
create policy requests_delete on requests for delete to authenticated using (is_team());

alter table matches enable row level security;
create policy matches_team on matches for all to authenticated using (is_team()) with check (is_team());

revoke all on offers, requests, matches from anon, authenticated;
grant select, insert, update, delete on offers, requests, matches to authenticated;

-- ---------- my_matches(): each person's own side only ----------
create or replace function my_matches()
returns table (
  match_id bigint, my_side text, kind text, waste_code text, product text, grade text,
  quantity numeric, unit text, my_price numeric, status text,
  pickup_date date, delivery_date date, from_district text, from_taluk text,
  my_offer_id bigint, my_request_id bigint, created_at timestamptz
)
language sql stable security definer set search_path = public as $$
  -- seller side: they see their own offer and their price, nothing about the buyer
  select m.id, 'seller', o.kind, o.waste_code, o.product, o.grade,
         m.quantity, m.unit, m.price_to_seller, m.status,
         m.pickup_date, m.delivery_date, o.district, o.taluk,
         o.id, null::bigint, m.created_at
  from matches m join offers o on o.id = m.offer_id
  where my_role() is not null
    and (o.owner_id = auth.uid() or (o.farmer_id is not null and o.farmer_id = my_farmer_id()))
  union all
  -- buyer side: they see where it comes from (district/taluk only) and their price
  select m.id, 'buyer', o.kind, o.waste_code, o.product, o.grade,
         m.quantity, m.unit, m.price_to_buyer, m.status,
         m.pickup_date, m.delivery_date, o.district, o.taluk,
         null::bigint, r.id, m.created_at
  from matches m join offers o on o.id = m.offer_id join requests r on r.id = m.request_id
  where my_role() is not null
    and (r.owner_id = auth.uid() or (r.org_id is not null and r.org_id = my_org_id()))
  order by 17 desc
$$;
revoke execute on function my_matches() from public, anon;
grant execute on function my_matches() to authenticated;
revoke execute on function guard_offer(), guard_request() from public, anon;
