-- AgriLoop migration 0009: the open marketplace.
-- Run once in the Supabase SQL editor after 0008.
--
-- In plain words:
--   * Open registration: farmers, factories and companies who sign up can use the marketplace at
--     once (an admin can switch this off). Team accounts still need an admin. The team gives a
--     "Verified" badge after checking a business.
--   * Profiles get "about", "deals in", a map point and the badge.
--   * Listings get a public description, an optional photo and a "show my price" choice.
--     Existing listings keep their prices hidden.
--   * browse_listings() / get_listing() = the public marketplace. Never shows phone, email,
--     village, private notes or exact GPS; farmers appear as "Farmer", companies by business name.
--   * conversations + messages = chat inside AgriLoop, so contact details stay private.
--     Listings added by the team (no owner) are answered by the AgriLoop team.
--   * Deal offers inside a chat: price + quantity, the other side accepts or declines.
--     Accepting creates an order.
--   * orders: awaiting payment -> paid -> dispatched -> delivered. Payment here is TEST MODE
--     (no real money); a real gateway (Razorpay) is a later step that needs a registered business.

-- ---------- settings ----------
create table if not exists app_settings (
  id boolean primary key default true check (id),
  open_signup boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into app_settings (id) values (true) on conflict do nothing;
alter table app_settings enable row level security;
create policy app_settings_read on app_settings for select to anon, authenticated using (true);
revoke all on app_settings from anon, authenticated;
grant select on app_settings to anon, authenticated;

create or replace function set_open_signup(p_open boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Only admins can change registration'; end if;
  update app_settings set open_signup = p_open, updated_at = now();
end $$;

-- ---------- richer profiles ----------
alter table profiles add column if not exists about text check (about is null or length(about) <= 500);
alter table profiles add column if not exists deals_in text[] not null default '{}' check (cardinality(deals_in) <= 20);
alter table profiles add column if not exists lat numeric check (lat is null or lat between 6 and 37.5);
alter table profiles add column if not exists lng numeric check (lng is null or lng between 68 and 97.5);
alter table profiles add column if not exists verified boolean not null default false;
alter table profiles add column if not exists verified_at timestamptz;
comment on column profiles.verified is 'Set by the AgriLoop team after checking the business';
grant update (about, deals_in, lat, lng) on profiles to authenticated;

create or replace function set_verified(target uuid, p_verified boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_team() then raise exception 'Only the AgriLoop team can verify accounts'; end if;
  update profiles set verified = p_verified, verified_at = case when p_verified then now() end where user_id = target;
end $$;

-- Same as 0003, plus the new profile fields, and instant access when registration is open.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  req text := meta ->> 'requested_role';
  lang text := meta ->> 'language';
  open_now boolean := coalesce((select open_signup from app_settings limit 1), false);
  deals text[];
  la numeric; ln numeric;
begin
  if req is null or req not in ('farmer','processor','enterprise','team') then
    req := 'team';  -- users added by hand in the dashboard have no metadata
  end if;
  if lang is null or lang not in ('en','kn','hi') then lang := 'en'; end if;
  begin
    select coalesce(array_agg(left(x, 40)), '{}') into deals
      from (select jsonb_array_elements_text(meta -> 'deals_in') x limit 20) s;
  exception when others then deals := '{}';
  end;
  begin
    la := (meta ->> 'lat')::numeric; ln := (meta ->> 'lng')::numeric;
    if la is null or ln is null or la not between 6 and 37.5 or ln not between 68 and 97.5 then la := null; ln := null; end if;
  exception when others then la := null; ln := null;
  end;
  insert into profiles (user_id, requested_role, display_name, org_name, phone, language, district, taluk,
                        consent_data, consent_at, about, deals_in, role, status, approved_at, lat, lng)
  values (
    new.id, req,
    left(coalesce(meta ->> 'display_name', ''), 120),
    left(meta ->> 'org_name', 120),
    left(meta ->> 'phone', 20),
    lang,
    left(meta ->> 'district', 60),
    left(meta ->> 'taluk', 60),
    coalesce((meta ->> 'consent_data')::boolean, false),
    case when coalesce((meta ->> 'consent_data')::boolean, false) then now() end,
    left(meta ->> 'about', 500),
    coalesce(deals, '{}'),
    case when open_now and req <> 'team' then req end,
    case when open_now and req <> 'team' then 'approved' else 'pending' end,
    case when open_now and req <> 'team' then now() end,
    round(la, 4), round(ln, 4)
  )
  on conflict (user_id) do nothing;
  return new;
end $$;
revoke execute on function handle_new_user() from public, anon;

-- ---------- richer listings ----------
alter table offers add column if not exists description text check (description is null or length(description) <= 600);
alter table offers add column if not exists photo_path text check (photo_path is null or length(photo_path) <= 200);
alter table offers add column if not exists price_public boolean not null default false;
alter table requests add column if not exists description text check (description is null or length(description) <= 600);
alter table requests add column if not exists photo_path text check (photo_path is null or length(photo_path) <= 200);
alter table requests add column if not exists price_public boolean not null default false;
-- Existing listings were made under "prices stay private"; new ones show the price unless unticked.
alter table offers alter column price_public set default true;
alter table requests alter column price_public set default true;
update offers set price_public = true where notes like 'SAMPLE%';
update requests set price_public = true where notes like 'SAMPLE%';
comment on column offers.description is 'Public description shown on the marketplace (notes stay private)';

-- Photos: public bucket, each person uploads only into a folder named after their login id.
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values ('listing-photos', 'listing-photos', true, 3145728, array['image/jpeg','image/png','image/webp'])
      on conflict (id) do nothing;
    execute $p$create policy listing_photos_read on storage.objects for select to anon, authenticated
      using (bucket_id = 'listing-photos')$p$;
    execute $p$create policy listing_photos_add on storage.objects for insert to authenticated
      with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = auth.uid()::text and my_role() is not null)$p$;
    execute $p$create policy listing_photos_delete on storage.objects for delete to authenticated
      using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = auth.uid()::text)$p$;
  end if;
end $$;

-- ---------- public marketplace ----------
-- How a lister appears to others: never a phone, email or a farmer's name.
create or replace function seller_label(owner uuid) returns text
language sql stable security definer set search_path = public as $$
  select case
    when owner is null then 'AgriLoop (for a farmer)'
    else coalesce((select case when p.role = 'farmer' then 'Farmer'
                               else coalesce(nullif(trim(p.org_name), ''), 'Business') end
                   from profiles p where p.user_id = owner), 'Member') end
$$;
create or replace function seller_verified(owner uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select owner is null or coalesce((select verified from profiles where user_id = owner), false)
$$;

create or replace function browse_listings(
  p_side text default null, p_kind text default null, p_q text default null, p_district text default null,
  p_lat numeric default null, p_lng numeric default null, p_max_km numeric default null,
  p_sort text default 'newest', p_limit int default 60)
returns table (side text, id bigint, kind text, waste_code text, product text, item_name text, grade text,
  quantity numeric, unit text, frequency text, district text, taluk text, date date, price numeric,
  photo_path text, description text, distance_km numeric, seller_name text, seller_type text,
  verified boolean, created_at timestamptz, is_mine boolean)
language sql stable security definer set search_path = public as $$
  with l as (
    select 'sell'::text side, o.id, o.kind, o.waste_code, o.product, o.item_name, o.grade, o.quantity, o.unit,
           null::text frequency, o.district, o.taluk, o.ready_from date,
           case when o.price_public then o.price_hint end price, o.photo_path, o.description,
           o.lat, o.lng, o.owner_id, o.created_at
      from offers o where o.status = 'open'
    union all
    select 'buy', r.id, r.kind, r.waste_code, r.product, r.item_name, r.grade, r.quantity, r.unit,
           r.frequency, r.district, r.taluk, r.needed_by,
           case when r.price_public then r.price_max end, r.photo_path, r.description,
           r.lat, r.lng, r.owner_id, r.created_at
      from requests r where r.status = 'open'
  ), x as (
    select l.*, km_between(p_lat, p_lng, l.lat, l.lng) km,
           lower(translate(concat_ws(' ', l.waste_code, l.product, l.item_name, l.district, l.taluk, l.description), '._', '  ')) words
    from l
  )
  select x.side, x.id, x.kind, x.waste_code, x.product, x.item_name, x.grade, x.quantity, x.unit, x.frequency,
         x.district, x.taluk, x.date, x.price, x.photo_path, x.description, x.km,
         seller_label(x.owner_id),
         case when x.owner_id is null then 'team'
              else (select coalesce(p.role, p.requested_role) from profiles p where p.user_id = x.owner_id) end,
         seller_verified(x.owner_id), x.created_at,
         (auth.uid() is not null and x.owner_id = auth.uid())
  from x
  where (p_side is null or x.side = p_side)
    and (p_kind is null or x.kind = p_kind)
    and (p_district is null or lower(x.district) = lower(trim(p_district)))
    and (p_q is null or trim(p_q) = '' or not exists (
           select 1 from unnest(string_to_array(lower(trim(p_q)), ' ')) w where w <> '' and position(w in x.words) = 0))
    and (p_max_km is null or (x.km is not null and x.km <= p_max_km))
  order by
    case when p_sort = 'nearest' then x.km end asc nulls last,
    case when p_sort = 'price_low' then x.price end asc nulls last,
    case when p_sort = 'price_high' then x.price end desc nulls last,
    x.created_at desc
  limit least(greatest(coalesce(p_limit, 60), 1), 200)
$$;

create or replace function get_listing(p_side text, p_id bigint) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare j jsonb; owner uuid;
begin
  if p_side = 'sell' then
    select to_jsonb(t), t.owner_id into j, owner from (
      select 'sell' side, o.id, o.kind, o.waste_code, o.product, o.item_name, o.grade, o.quantity, o.unit, null::text frequency,
             o.district, o.taluk, o.ready_from date, o.ready_until date_until,
             case when o.price_public then o.price_hint end price, o.photo_path, o.description, o.status, o.created_at, o.owner_id
      from offers o where o.id = p_id) t;
  elsif p_side = 'buy' then
    select to_jsonb(t), t.owner_id into j, owner from (
      select 'buy' side, r.id, r.kind, r.waste_code, r.product, r.item_name, r.grade, r.quantity, r.unit, r.frequency,
             r.district, r.taluk, r.needed_by date, null::date date_until,
             case when r.price_public then r.price_max end price, r.photo_path, r.description, r.status, r.created_at, r.owner_id
      from requests r where r.id = p_id) t;
  else
    raise exception 'Unknown side';
  end if;
  if j is null then return null; end if;
  if j ->> 'status' <> 'open' and not (is_team() or owner = auth.uid()) then return null; end if;
  return (j - 'owner_id') || jsonb_build_object(
    'is_mine', auth.uid() is not null and owner = auth.uid(),
    'seller', jsonb_build_object(
      'name', seller_label(owner),
      'verified', seller_verified(owner),
      'type', case when owner is null then 'team' else (select coalesce(role, requested_role) from profiles where user_id = owner) end,
      'about', (select about from profiles where user_id = owner and role <> 'farmer'),
      'deals_in', (select deals_in from profiles where user_id = owner),
      'member_since', (select created_at from profiles where user_id = owner),
      'open_listings', (select count(*) from offers where owner_id = owner and status = 'open')
                     + (select count(*) from requests where owner_id = owner and status = 'open')));
end $$;

revoke execute on function seller_label(uuid), seller_verified(uuid) from public, anon, authenticated;
revoke execute on function browse_listings(text, text, text, text, numeric, numeric, numeric, text, int), get_listing(text, bigint) from public;
grant execute on function browse_listings(text, text, text, text, numeric, numeric, numeric, text, int), get_listing(text, bigint) to anon, authenticated;

-- ---------- chat ----------
create table if not exists conversations (
  id bigint generated always as identity primary key,
  offer_id bigint references offers(id),
  request_id bigint references requests(id),
  buyer_id uuid references auth.users(id) on delete set null,
  seller_id uuid references auth.users(id) on delete set null,
  started_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  buyer_read_at timestamptz,
  seller_read_at timestamptz,
  check ((offer_id is null) <> (request_id is null)),
  unique (offer_id, started_by),
  unique (request_id, started_by)
);
comment on table conversations is 'One chat per listing and person who replied. A null side is answered by the AgriLoop team.';

create table if not exists messages (
  id bigint generated always as identity primary key,
  conversation_id bigint not null references conversations(id) on delete cascade,
  sender_id uuid references auth.users(id) on delete set null,
  sender_side text check (sender_side in ('buyer','seller','system')),
  kind text not null check (kind in ('text','offer','system')),
  body text check (body is null or length(body) between 1 and 2000),
  price numeric check (price is null or price > 0),
  quantity numeric check (quantity is null or quantity > 0),
  unit text,
  status text check (status in ('pending','accepted','declined','withdrawn')),
  order_id bigint,
  created_at timestamptz not null default now(),
  check (kind <> 'offer' or (price is not null and quantity is not null and unit is not null and status is not null))
);
create index if not exists messages_conv on messages (conversation_id, id);

-- Which side of a chat am I on? The team speaks for a side that has no login (team-added listings).
create or replace function chat_side(c conversations) returns text
language sql stable security definer set search_path = public as $$
  select case
    when auth.uid() is null then null
    when c.buyer_id = auth.uid() then 'buyer'
    when c.seller_id = auth.uid() then 'seller'
    when is_team() and c.seller_id is null then 'seller'
    when is_team() and c.buyer_id is null then 'buyer'
    else null end
$$;
create or replace function in_chat(conv bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from conversations c where c.id = conv and (chat_side(c) is not null or is_team()))
$$;

alter table conversations enable row level security;
create policy conversations_read on conversations for select to authenticated
  using (buyer_id = auth.uid() or seller_id = auth.uid() or is_team());
alter table messages enable row level security;
create policy messages_read on messages for select to authenticated using (in_chat(conversation_id));
revoke all on conversations, messages from anon, authenticated;
grant select on conversations, messages to authenticated;
create trigger conversations_log after insert or update or delete on conversations for each row execute function log_event('id');
create trigger messages_log after insert or delete on messages for each row execute function log_event('id');

create or replace function post_message(conv bigint, side text, p_kind text, p_body text,
  p_price numeric default null, p_qty numeric default null, p_unit text default null, p_status text default null, p_order bigint default null)
returns bigint language plpgsql security definer set search_path = public as $$
declare mid bigint;
begin
  insert into messages (conversation_id, sender_id, sender_side, kind, body, price, quantity, unit, status, order_id)
    values (conv, case when side = 'system' then null else auth.uid() end, side, p_kind, p_body, p_price, p_qty, p_unit, p_status, p_order)
    returning id into mid;
  update conversations set last_message_at = now(),
    buyer_read_at = case when side = 'buyer' then now() else buyer_read_at end,
    seller_read_at = case when side = 'seller' then now() else seller_read_at end
    where id = conv;
  return mid;
end $$;
revoke execute on function post_message(bigint, text, text, text, numeric, numeric, text, text, bigint) from public, anon, authenticated;

-- Reply to a listing: starts (or continues) my chat with its owner.
create or replace function start_conversation(p_side text, p_listing bigint, p_message text) returns bigint
language plpgsql security definer set search_path = public as $$
declare owner uuid; st text; conv bigint; me text;
begin
  if my_role() is null then raise exception 'Please log in with an active account to send messages'; end if;
  if p_message is null or length(trim(p_message)) = 0 then raise exception 'Write a message first'; end if;
  if p_side = 'sell' then
    select owner_id, status into owner, st from offers where id = p_listing;
    me := 'buyer';
  elsif p_side = 'buy' then
    select owner_id, status into owner, st from requests where id = p_listing;
    me := 'seller';
  else raise exception 'Unknown side'; end if;
  if st is null or st <> 'open' then raise exception 'This listing is no longer open'; end if;
  if owner = auth.uid() then raise exception 'This is your own listing'; end if;
  if owner is null and is_team() then raise exception 'The team answers chats on its own listings; reply from a customer account'; end if;

  if p_side = 'sell' then
    select id into conv from conversations where offer_id = p_listing and started_by = auth.uid();
    if conv is null then
      insert into conversations (offer_id, buyer_id, seller_id, started_by) values (p_listing, auth.uid(), owner, auth.uid()) returning id into conv;
    end if;
  else
    select id into conv from conversations where request_id = p_listing and started_by = auth.uid();
    if conv is null then
      insert into conversations (request_id, buyer_id, seller_id, started_by) values (p_listing, owner, auth.uid(), auth.uid()) returning id into conv;
    end if;
  end if;
  perform post_message(conv, me, 'text', left(trim(p_message), 2000));
  return conv;
end $$;

create or replace function send_message(p_conv bigint, p_body text) returns bigint
language plpgsql security definer set search_path = public as $$
declare side text;
begin
  select chat_side(c) into side from conversations c where c.id = p_conv;
  if side is null then raise exception 'You are not part of this chat'; end if;
  if p_body is null or length(trim(p_body)) = 0 then raise exception 'Write a message first'; end if;
  return post_message(p_conv, side, 'text', left(trim(p_body), 2000));
end $$;

create or replace function mark_read(p_conv bigint) returns void
language plpgsql security definer set search_path = public as $$
declare side text;
begin
  select chat_side(c) into side from conversations c where c.id = p_conv;
  if side = 'buyer' then update conversations set buyer_read_at = now() where id = p_conv;
  elsif side = 'seller' then update conversations set seller_read_at = now() where id = p_conv; end if;
end $$;

-- My chats, newest first, with what the listing is and whether there is something unread.
create or replace function my_inbox()
returns table (id bigint, side text, listing_side text, listing_id bigint, kind text, waste_code text, product text, item_name text,
  district text, other_name text, last_body text, last_kind text, last_message_at timestamptz, unread boolean)
language sql stable security definer set search_path = public as $$
  select c.id, chat_side(c),
         case when c.offer_id is not null then 'sell' else 'buy' end,
         coalesce(c.offer_id, c.request_id),
         coalesce(o.kind, r.kind), coalesce(o.waste_code, r.waste_code), coalesce(o.product, r.product),
         coalesce(o.item_name, r.item_name), coalesce(o.district, r.district),
         case when chat_side(c) = 'buyer' then seller_label(c.seller_id) else
           coalesce((select case when p.role = 'farmer' then 'Farmer' else coalesce(nullif(trim(p.org_name), ''), nullif(trim(p.display_name), ''), 'Member') end
                     from profiles p where p.user_id = c.buyer_id), 'AgriLoop') end,
         m.body, m.kind, c.last_message_at,
         coalesce(m.sender_side <> chat_side(c) and m.created_at > coalesce(case when chat_side(c) = 'buyer' then c.buyer_read_at else c.seller_read_at end, '-infinity'), false)
  from conversations c
  left join offers o on o.id = c.offer_id
  left join requests r on r.id = c.request_id
  left join lateral (select * from messages where conversation_id = c.id order by id desc limit 1) m on true
  where chat_side(c) is not null
  order by c.last_message_at desc
$$;

-- ---------- deal offers and orders ----------
create table if not exists orders (
  id bigint generated always as identity primary key,
  conversation_id bigint not null references conversations(id),
  offer_id bigint references offers(id),
  request_id bigint references requests(id),
  buyer_id uuid references auth.users(id) on delete set null,
  seller_id uuid references auth.users(id) on delete set null,
  item text not null,
  kind text not null,
  quantity numeric not null check (quantity > 0),
  unit text not null,
  unit_price numeric not null check (unit_price > 0),
  amount numeric not null check (amount > 0),
  status text not null default 'awaiting_payment'
    check (status in ('awaiting_payment','paid','dispatched','delivered','cancelled')),
  payment_mode text,
  payment_ref text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  dispatched_at timestamptz,
  delivered_at timestamptz,
  cancelled_at timestamptz
);
comment on table orders is 'Made when a deal offer is accepted. payment_mode demo-* = test payment, no money moved.';
alter table orders enable row level security;
create policy orders_read on orders for select to authenticated using (buyer_id = auth.uid() or seller_id = auth.uid() or is_team());
revoke all on orders from anon, authenticated;
grant select on orders to authenticated;
create trigger orders_log after insert or update or delete on orders for each row execute function log_event('id');
alter table messages add constraint messages_order_fk foreign key (order_id) references orders(id);

create or replace function make_offer(p_conv bigint, p_price numeric, p_qty numeric, p_note text default null) returns bigint
language plpgsql security definer set search_path = public as $$
declare c conversations; side text; u text; st text;
begin
  select * into c from conversations where id = p_conv;
  side := chat_side(c);
  if side is null then raise exception 'You are not part of this chat'; end if;
  if p_price is null or p_price <= 0 or p_qty is null or p_qty <= 0 then raise exception 'Give a price and quantity above zero'; end if;
  if c.offer_id is not null then select unit, status into u, st from offers where id = c.offer_id;
  else select unit, status into u, st from requests where id = c.request_id; end if;
  if st <> 'open' then raise exception 'This listing is no longer open'; end if;
  update messages set status = 'withdrawn' where conversation_id = p_conv and kind = 'offer' and status = 'pending';
  return post_message(p_conv, side, 'offer', nullif(left(trim(coalesce(p_note, '')), 500), ''), p_price, p_qty, u, 'pending');
end $$;

create or replace function respond_offer(p_message bigint, p_accept boolean) returns bigint
language plpgsql security definer set search_path = public as $$
declare m messages; c conversations; side text; oid bigint; label text; k text;
begin
  select * into m from messages where id = p_message for update;
  if m.id is null or m.kind <> 'offer' then raise exception 'Not a deal offer'; end if;
  select * into c from conversations where id = m.conversation_id;
  side := chat_side(c);
  if side is null then raise exception 'You are not part of this chat'; end if;
  if side = m.sender_side then raise exception 'The other side must answer your offer'; end if;
  if m.status <> 'pending' then raise exception 'This offer was already answered'; end if;
  if not p_accept then
    update messages set status = 'declined' where id = m.id;
    perform post_message(c.id, 'system', 'system', 'Offer declined.');
    return null;
  end if;
  select coalesce(o.product, o.item_name, o.waste_code), o.kind into label, k from offers o where o.id = c.offer_id;
  if label is null then
    select coalesce(r.product, r.item_name, r.waste_code), r.kind into label, k from requests r where r.id = c.request_id;
  end if;
  insert into orders (conversation_id, offer_id, request_id, buyer_id, seller_id, item, kind, quantity, unit, unit_price, amount)
    values (c.id, c.offer_id, c.request_id, c.buyer_id, c.seller_id, label, k, m.quantity, m.unit, m.price, round(m.quantity * m.price, 2))
    returning id into oid;
  update messages set status = 'accepted', order_id = oid where id = m.id;
  perform post_message(c.id, 'system', 'system', 'Offer accepted. Order #' || oid || ' created, waiting for payment.', null, null, null, null, oid);
  return oid;
end $$;

create or replace function order_side(o orders) returns text
language sql stable security definer set search_path = public as $$
  select case
    when auth.uid() is null then null
    when o.buyer_id = auth.uid() then 'buyer'
    when o.seller_id = auth.uid() then 'seller'
    when is_team() and o.seller_id is null then 'seller'
    when is_team() and o.buyer_id is null then 'buyer'
    else null end
$$;

-- TEST MODE payment: marks the order paid with a DEMO reference. No money moves.
create or replace function pay_order_demo(p_order bigint, p_method text) returns text
language plpgsql security definer set search_path = public as $$
declare o orders; ref text;
begin
  select * into o from orders where id = p_order for update;
  if o.id is null or order_side(o) is distinct from 'buyer' then raise exception 'Only the buyer can pay this order'; end if;
  if o.status <> 'awaiting_payment' then raise exception 'This order is not waiting for payment'; end if;
  if p_method not in ('upi','card','netbanking') then raise exception 'Unknown payment method'; end if;
  ref := 'DEMO-' || o.id || '-' || to_char(now(), 'YYMMDDHH24MISS');
  update orders set status = 'paid', paid_at = now(), payment_mode = 'demo-' || p_method, payment_ref = ref where id = o.id;
  perform post_message(o.conversation_id, 'system', 'system', 'Payment received for order #' || o.id || ' (test mode, ref ' || ref || ').', null, null, null, null, o.id);
  return ref;
end $$;

create or replace function update_order(p_order bigint, p_action text) returns void
language plpgsql security definer set search_path = public as $$
declare o orders; side text;
begin
  select * into o from orders where id = p_order for update;
  side := order_side(o);
  if o.id is null or (side is null and not is_team()) then raise exception 'Not your order'; end if;
  if p_action = 'dispatch' and o.status = 'paid' and (side = 'seller' or is_team()) then
    update orders set status = 'dispatched', dispatched_at = now() where id = o.id;
    perform post_message(o.conversation_id, 'system', 'system', 'Order #' || o.id || ' dispatched.', null, null, null, null, o.id);
  elsif p_action = 'deliver' and o.status = 'dispatched' and (side = 'buyer' or is_team()) then
    update orders set status = 'delivered', delivered_at = now() where id = o.id;
    perform post_message(o.conversation_id, 'system', 'system', 'Order #' || o.id || ' delivered. Thank you!', null, null, null, null, o.id);
  elsif p_action = 'cancel' and (o.status = 'awaiting_payment' or (is_team() and o.status in ('paid','dispatched'))) then
    update orders set status = 'cancelled', cancelled_at = now() where id = o.id;
    perform post_message(o.conversation_id, 'system', 'system', 'Order #' || o.id || ' cancelled.', null, null, null, null, o.id);
  else
    raise exception 'That step is not allowed now';
  end if;
end $$;

-- My orders with the other side's public name.
create or replace function my_orders()
returns table (id bigint, side text, conversation_id bigint, item text, kind text, quantity numeric, unit text, unit_price numeric,
  amount numeric, status text, payment_mode text, payment_ref text, created_at timestamptz, paid_at timestamptz,
  dispatched_at timestamptz, delivered_at timestamptz, cancelled_at timestamptz, buyer_name text, seller_name text, district text)
language sql stable security definer set search_path = public as $$
  select o.id, order_side(o), o.conversation_id, o.item, o.kind, o.quantity, o.unit, o.unit_price, o.amount, o.status,
         o.payment_mode, o.payment_ref, o.created_at, o.paid_at, o.dispatched_at, o.delivered_at, o.cancelled_at,
         coalesce((select coalesce(nullif(trim(p.org_name), ''), nullif(trim(p.display_name), ''), 'Buyer') from profiles p where p.user_id = o.buyer_id), 'AgriLoop'),
         seller_label(o.seller_id),
         coalesce((select district from offers where id = o.offer_id), (select district from requests where id = o.request_id))
  from orders o
  where order_side(o) is not null or is_team()
  order by o.created_at desc
$$;

revoke execute on function chat_side(conversations), order_side(orders) from public, anon;
revoke execute on function in_chat(bigint) from public, anon;
grant execute on function in_chat(bigint) to authenticated;
revoke execute on function set_open_signup(boolean), set_verified(uuid, boolean), start_conversation(text, bigint, text),
  send_message(bigint, text), mark_read(bigint), my_inbox(), make_offer(bigint, numeric, numeric, text),
  respond_offer(bigint, boolean), pay_order_demo(bigint, text), update_order(bigint, text), my_orders() from public, anon;
grant execute on function set_open_signup(boolean), set_verified(uuid, boolean), start_conversation(text, bigint, text),
  send_message(bigint, text), mark_read(bigint), my_inbox(), make_offer(bigint, numeric, numeric, text),
  respond_offer(bigint, boolean), pay_order_demo(bigint, text), update_order(bigint, text), my_orders() to authenticated;

-- Live chat updates where Supabase Realtime is available (the website also checks every few seconds).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table messages;
  end if;
end $$;
