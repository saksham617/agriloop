-- AgriLoop migration 0007: a few short questions for every account.
-- Run once in the Supabase SQL editor after 0006.
--
-- What it changes, in plain words:
--  1. profiles.answers and farmers.answers: a few tap-to-choose answers
--     (which crops, how much land, what happens to the waste today...).
--     null = never asked, {} = the person chose "skip".
--  2. Only known questions and known choices can be saved (checked inside the database),
--     so nobody can store free text or personal data here.
--  3. The sign-up form can send the answers along; people can also answer or change them later.
--  4. Team members fill farmers.answers for farmers they add by hand.

create or replace function valid_answers(a jsonb) returns boolean
language plpgsql immutable set search_path = public as $$
declare
  allowed constant jsonb := '{
    "crops":     ["ARECA","COCONUT","PADDY","SUGARCANE","WHEAT","MAIZE","OTHER"],
    "land":      ["lt2","2to5","5to10","gt10"],
    "waste_now": ["burn","leave","own_use","give","sell"],
    "contact":   ["call","whatsapp","village"],
    "buy_crops": ["ARECA","COCONUT","PADDY","SUGARCANE","WHEAT","MAIZE","OTHER"],
    "monthly":   ["lt1","1to10","10to50","gt50"],
    "problem":   ["unsteady","quality","transport","price"],
    "products":  ["plates","fodder","cocopeat","pellets","other"],
    "priority":  ["price","steady","origin","eco"]
  }';
  multi constant text[] := array['crops','waste_now','buy_crops','problem','products'];
  k text;
  v jsonb;
begin
  if a is null then return true; end if;
  if jsonb_typeof(a) <> 'object' then return false; end if;
  for k, v in select * from jsonb_each(a) loop
    if not (allowed ? k) then return false; end if;
    if k = any(multi) then
      if jsonb_typeof(v) <> 'array' or jsonb_array_length(v) > 10 then return false; end if;
      if exists (select 1 from jsonb_array_elements(v) e
                 where jsonb_typeof(e) <> 'string' or not ((allowed -> k) ? (e #>> '{}'))) then
        return false;
      end if;
    elsif jsonb_typeof(v) <> 'string' or not ((allowed -> k) ? (v #>> '{}')) then
      return false;
    end if;
  end loop;
  return true;
end $$;

alter table profiles add column if not exists answers jsonb;
alter table profiles drop constraint if exists profiles_answers_valid;
alter table profiles add constraint profiles_answers_valid check (valid_answers(answers));
comment on column profiles.answers is 'Short tap-to-choose answers; null = never asked, {} = skipped';

alter table farmers add column if not exists answers jsonb;
alter table farmers drop constraint if exists farmers_answers_valid;
alter table farmers add constraint farmers_answers_valid check (valid_answers(answers));
comment on column farmers.answers is 'Short answers filled by the team with the farmer; null = not asked';

-- People may answer or change their own answers later (the profiles_update_own rule applies).
grant update (answers) on profiles to authenticated;

-- same as 0003, plus answers (bad answers from the sign-up form are dropped, not stored)
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  req text := meta ->> 'requested_role';
  lang text := meta ->> 'language';
  ans jsonb := meta -> 'answers';
begin
  if req is null or req not in ('farmer','processor','enterprise','team') then
    req := 'team';  -- users added by hand in the dashboard have no metadata
  end if;
  if lang is null or lang not in ('en','kn','hi') then lang := 'en'; end if;
  if not valid_answers(ans) then ans := null; end if;
  insert into profiles (user_id, requested_role, display_name, org_name, phone, language, district, taluk, consent_data, consent_at, answers)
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
    ans
  )
  on conflict (user_id) do nothing;
  return new;
end $$;

revoke execute on function handle_new_user() from public, anon;
grant execute on function valid_answers(jsonb) to anon, authenticated;
