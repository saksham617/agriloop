-- AgriLoop migration 0002: accounts, roles and "approved team only" security.
-- Phase B step 1. Run once in the Supabase SQL editor after 0001.
--
-- What it changes, in plain words:
--  1. A `profiles` table: one row per login, with the role the person asked for,
--     the role an admin gave them, and a status (pending / approved / blocked).
--  2. Every new login gets a pending profile automatically.
--  3. Helper checks my_role(), is_team(), is_admin() used by the security rules.
--  4. All 21 internal tables: "anyone signed in" becomes "approved team or admin only".
--  5. The dropdown lists (lookups, waste_codes) can be read by anyone (they hold no
--     personal data and the sign-up form needs them); only admins can change them.
--  6. Admin-only functions to approve, change or block a user.
--
-- After running: make yourself the first admin with the snippet at the bottom.

-- ---------- 1. profiles ----------
create table if not exists profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  requested_role text not null check (requested_role in ('farmer','processor','enterprise','team')),
  role text check (role in ('farmer','processor','enterprise','team','admin')),
  status text not null default 'pending' check (status in ('pending','approved','blocked')),
  display_name text not null default '',
  phone text,
  language text not null default 'en' check (language in ('en','kn','hi')),
  district text,
  taluk text,
  farmer_id text references farmers(farmer_id),
  org_id text references organisations(org_id),
  consent_data boolean not null default false,
  consent_at timestamptz,
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now()
);
comment on table profiles is 'One row per login. role is null until an admin approves.';
comment on column profiles.requested_role is 'What the person chose at sign-up - only a request';
comment on column profiles.role is 'What an admin approved; this is what the security rules use';

create trigger profiles_log after insert or update or delete on profiles
  for each row execute function log_event('user_id');

-- ---------- 2. a profile for every new login ----------
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  req text := meta ->> 'requested_role';
  lang text := meta ->> 'language';
begin
  if req is null or req not in ('farmer','processor','enterprise','team') then
    req := 'team';  -- users added by hand in the dashboard have no metadata
  end if;
  if lang is null or lang not in ('en','kn','hi') then lang := 'en'; end if;
  insert into profiles (user_id, requested_role, display_name, phone, language, district, taluk, consent_data, consent_at)
  values (
    new.id, req,
    left(coalesce(meta ->> 'display_name', ''), 120),
    left(meta ->> 'phone', 20),
    lang,
    left(meta ->> 'district', 60),
    left(meta ->> 'taluk', 60),
    coalesce((meta ->> 'consent_data')::boolean, false),
    case when coalesce((meta ->> 'consent_data')::boolean, false) then now() end
  )
  on conflict (user_id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- logins that already exist get a pending profile too
insert into profiles (user_id, requested_role)
select id, 'team' from auth.users
on conflict (user_id) do nothing;

-- ---------- 3. helper checks (used inside the security rules) ----------
create or replace function my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from profiles where user_id = auth.uid() and status = 'approved'
$$;
create or replace function is_team() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(my_role() in ('team','admin'), false)
$$;
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(my_role() = 'admin', false)
$$;

-- ---------- 4. internal tables: approved team only ----------
do $$
declare t text;
begin
  foreach t in array array[
    'organisations','contacts','interactions','buyer_profiles','buyer_specs','farmers','farms',
    'farm_visits','sample_counts','batches','vehicles','drivers','trips','deliveries','payments',
    'photos','weather','tasks','expenses','daily_log'
  ] loop
    execute format('drop policy if exists %I on %I', t || '_team', t);
    execute format('create policy %I on %I for all to authenticated using (is_team()) with check (is_team())', t || '_team', t);
    execute format('revoke all on %I from anon', t);
  end loop;
end $$;

drop policy if exists event_log_read on event_log;
create policy event_log_read on event_log for select to authenticated using (is_team());
revoke all on event_log from anon;

-- ---------- 5. dropdown lists: anyone reads, admins change ----------
drop policy if exists lookups_team on lookups;
create policy lookups_read on lookups for select to anon, authenticated using (true);
create policy lookups_admin on lookups for all to authenticated using (is_admin()) with check (is_admin());
drop policy if exists waste_codes_team on waste_codes;
create policy waste_codes_read on waste_codes for select to anon, authenticated using (true);
create policy waste_codes_admin on waste_codes for all to authenticated using (is_admin()) with check (is_admin());
revoke all on lookups, waste_codes from anon;
grant select on lookups, waste_codes to anon;

-- ---------- profiles security ----------
alter table profiles enable row level security;
create policy profiles_read on profiles for select to authenticated
  using (user_id = auth.uid() or is_team());
create policy profiles_update_own on profiles for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
-- People may only edit their own contact details. Role, status and links are changed
-- only through the admin functions below. Profiles are created by the trigger, never directly.
revoke all on profiles from anon, authenticated;
grant select on profiles to authenticated;
grant update (display_name, phone, language, district, taluk) on profiles to authenticated;

-- ---------- 6. admin functions ----------
create or replace function approve_user(target uuid, new_role text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Only admins can approve users'; end if;
  if new_role not in ('farmer','processor','enterprise','team','admin') then
    raise exception 'Unknown role: %', new_role;
  end if;
  update profiles set role = new_role, status = 'approved', approved_by = auth.uid(), approved_at = now()
  where user_id = target;
  if not found then raise exception 'No such user'; end if;
end $$;

create or replace function set_user_status(target uuid, new_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Only admins can change user status'; end if;
  if new_status not in ('pending','approved','blocked') then
    raise exception 'Unknown status: %', new_status;
  end if;
  if target = auth.uid() then raise exception 'You cannot change your own status'; end if;
  if new_status = 'approved' and (select role from profiles where user_id = target) is null then
    raise exception 'Use approve_user to give a role first';
  end if;
  update profiles set status = new_status where user_id = target;
  if not found then raise exception 'No such user'; end if;
end $$;

create or replace function link_profile(target uuid, new_farmer_id text, new_org_id text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Only admins can link profiles'; end if;
  update profiles set farmer_id = new_farmer_id, org_id = new_org_id where user_id = target;
  if not found then raise exception 'No such user'; end if;
end $$;

revoke execute on function approve_user(uuid, text), set_user_status(uuid, text),
  link_profile(uuid, text, text), handle_new_user() from public, anon;
grant execute on function approve_user(uuid, text), set_user_status(uuid, text),
  link_profile(uuid, text, text) to authenticated;
grant execute on function my_role(), is_team(), is_admin() to anon, authenticated;

-- ---------- make yourself the first admin (run once, with your own email) ----------
-- 1. Authentication -> Users -> Add user -> Create new user (your email + a password you choose).
-- 2. Then run, replacing the email:
--    update profiles set role = 'admin', status = 'approved', approved_at = now()
--    where user_id = (select id from auth.users where email = 'you@example.com');
