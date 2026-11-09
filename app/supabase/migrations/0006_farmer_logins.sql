-- AgriLoop migration 0006: farmer logins with phone number + 6-digit PIN.
-- Phase B step 7. Run once in the Supabase SQL editor after 0005.
--
-- In plain words:
--   * Farmers do not sign up themselves and need no email. The field team adds the farmer
--     (with consent) on the admin page, then creates a login and gives the farmer a 6-digit PIN.
--   * The farmer logs in with phone number + PIN. Behind the scenes the phone number becomes an
--     internal address like p919876543210@farmer.agriloop.invalid (".invalid" can never receive mail),
--     so no SMS service and no email sending is needed.
--   * The PIN is stored only as a bcrypt hash, the same way Supabase stores passwords.
--   * Only admins can create logins or reset PINs. The new login is approved as role 'farmer'
--     and linked to the farmer record, so the farmer sees offers the team entered for them.

-- ---------- phone -> internal login address ----------
create or replace function farmer_login_email(phone text) returns text
language plpgsql immutable set search_path = public as $$
declare d text := regexp_replace(coalesce(phone, ''), '[^0-9]', '', 'g');
begin
  if length(d) = 12 and left(d, 2) = '91' then d := right(d, 10); end if;
  if length(d) = 11 and left(d, 1) = '0' then d := right(d, 10); end if;
  if d !~ '^[6-9][0-9]{9}$' then
    raise exception 'Phone must be a 10-digit Indian mobile number';
  end if;
  return 'p91' || d || '@farmer.agriloop.invalid';
end $$;

create or replace function check_pin(pin text) returns void
language plpgsql immutable as $$
begin
  if pin is null or pin !~ '^[0-9]{6}$' then raise exception 'PIN must be exactly 6 digits'; end if;
  if pin ~ '^(.)\1{5}$' or pin in ('123456','654321','012345','543210','123123','121212','112233','000111') then
    raise exception 'This PIN is too easy to guess. Choose another one.';
  end if;
end $$;

-- ---------- create a login for a farmer ----------
create or replace function admin_create_farmer_login(p_farmer_id text, p_pin text) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare
  f farmers%rowtype;
  login text;
  uid uuid := gen_random_uuid();
  lang text;
begin
  if not is_admin() then raise exception 'Only admins can create farmer logins'; end if;
  perform check_pin(p_pin);
  select * into f from farmers where farmer_id = p_farmer_id;
  if not found then raise exception 'No such farmer'; end if;
  if coalesce(f.consent_data, '') <> 'Yes' then raise exception 'The farmer has not agreed to store their data'; end if;
  if exists (select 1 from profiles where farmer_id = p_farmer_id) then
    raise exception 'This farmer already has a login. Reset the PIN instead.';
  end if;
  login := farmer_login_email(f.phone);
  if exists (select 1 from auth.users where email = login) then
    raise exception 'A login with this phone number already exists';
  end if;
  lang := case lower(coalesce(f.language, '')) when 'kannada' then 'kn' when 'kn' then 'kn'
            when 'hindi' then 'hi' when 'hi' then 'hi' when 'english' then 'en' when 'en' then 'en' else 'kn' end;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    email_change_token_current, phone_change, phone_change_token, reauthentication_token
  ) values (
    '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', login,
    crypt(p_pin, gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('requested_role', 'farmer', 'display_name', f.name, 'phone', f.phone,
                       'language', lang, 'consent_data', true),
    now(), now(), '', '', '', '', '', '', '', ''
  );
  insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (uid::text, uid, jsonb_build_object('sub', uid::text, 'email', login, 'email_verified', true),
          'email', null, now(), now());

  -- handle_new_user() has just made a pending profile; approve and link it.
  update profiles set role = 'farmer', status = 'approved', approved_by = auth.uid(), approved_at = now(),
         farmer_id = p_farmer_id
  where user_id = uid;
  return uid;
end $$;

-- ---------- reset a farmer's PIN ----------
create or replace function admin_set_farmer_pin(p_farmer_id text, p_pin text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare uid uuid;
begin
  if not is_admin() then raise exception 'Only admins can reset PINs'; end if;
  perform check_pin(p_pin);
  select user_id into uid from profiles where farmer_id = p_farmer_id and role = 'farmer';
  if uid is null then raise exception 'This farmer has no login yet'; end if;
  update auth.users set encrypted_password = crypt(p_pin, gen_salt('bf')), updated_at = now() where id = uid;
end $$;

revoke execute on function admin_create_farmer_login(text, text), admin_set_farmer_pin(text, text) from public, anon;
grant execute on function admin_create_farmer_login(text, text), admin_set_farmer_pin(text, text) to authenticated;
revoke execute on function farmer_login_email(text), check_pin(text) from public, anon;
grant execute on function farmer_login_email(text), check_pin(text) to authenticated;
