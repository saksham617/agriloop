-- AgriLoop migration 0004: admin user list + hand-picked news.
-- Phase B step 3. Run once in the Supabase SQL editor after 0003.
--
--  1. admin_list_users(): admins see every account with its email and sign-up date.
--     Emails live in Supabase's private auth table, so a safe admin-only function reads them.
--  2. news_items: news the team adds by hand. Everyone can read visible items;
--     only admins can add, hide or delete them.

-- ---------- 1. admin user list ----------
create or replace function admin_list_users()
returns table (
  user_id uuid, email text, email_confirmed boolean, signed_up_at timestamptz, last_sign_in_at timestamptz,
  requested_role text, role text, status text, display_name text, org_name text,
  phone text, language text, district text, taluk text, consent_data boolean, approved_at timestamptz
)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Only admins can list users'; end if;
  return query
    select p.user_id, u.email::text, u.email_confirmed_at is not null, u.created_at, u.last_sign_in_at,
           p.requested_role, p.role, p.status, p.display_name, p.org_name,
           p.phone, p.language, p.district, p.taluk, p.consent_data, p.approved_at
    from profiles p join auth.users u on u.id = p.user_id
    order by (p.status = 'pending') desc, u.created_at desc;
end $$;
revoke execute on function admin_list_users() from public, anon;
grant execute on function admin_list_users() to authenticated;

-- ---------- 2. hand-picked news ----------
create table if not exists news_items (
  id bigint generated always as identity primary key,
  title text not null check (length(title) between 5 and 300),
  link text not null check (link ~ '^https?://'),
  source text not null check (length(source) between 2 and 100),
  published_on date,
  topics text[] not null default '{}',
  why text check (why is null or length(why) <= 500),
  local boolean not null default false,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
comment on table news_items is 'News added by the team on the admin page; shown on Home and News next to the automatic feed';
comment on column news_items.why is 'Our own one-line note on why it matters (never copied article text)';

create trigger news_items_log after insert or update or delete on news_items
  for each row execute function log_event('id');

alter table news_items enable row level security;
create policy news_items_read on news_items for select to anon, authenticated using (visible or is_admin());
create policy news_items_admin on news_items for all to authenticated using (is_admin()) with check (is_admin());
revoke all on news_items from anon, authenticated;
grant select on news_items to anon, authenticated;
grant insert, update, delete on news_items to authenticated;
