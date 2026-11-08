-- AgriLoop migration 0003: organisation name on profiles.
-- Phase B step 2. Run once in the Supabase SQL editor after 0002.
-- The sign-up form asks factories and companies for their organisation name;
-- 0002 had nowhere to keep it. Nothing else changes.

alter table profiles add column if not exists org_name text;
comment on column profiles.org_name is 'Factory / company name typed at sign-up (not yet checked)';

-- same as 0002, plus org_name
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
  insert into profiles (user_id, requested_role, display_name, org_name, phone, language, district, taluk, consent_data, consent_at)
  values (
    new.id, req,
    left(coalesce(meta ->> 'display_name', ''), 120),
    left(meta ->> 'org_name', 120),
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

grant update (org_name) on profiles to authenticated;
revoke execute on function handle_new_user() from public, anon;
