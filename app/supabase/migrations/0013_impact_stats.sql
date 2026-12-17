-- 0013: public impact numbers for the Impact page.
-- Returns only totals (no names, places or single deals), so anyone may read it.
-- Numbered 0013 because 0010–0012 are planned for transport, photo check and payments.
--
-- Only kg, quintals and tonnes are counted as weight. Pieces, bundles and bales have no fixed
-- weight, so those lots are counted separately and never guessed.
-- Money is shown only once at least 3 deals are delivered, so a single deal's price can't be read off.

create or replace function to_tonnes(q numeric, u text) returns numeric
language sql immutable as $$
  select case u when 'tonnes' then q when 'quintals' then q / 10 when 'kg' then q / 1000 end
$$;

create or replace function impact_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  with d as (
    select count(*) n, coalesce(sum(to_tonnes(quantity, unit)), 0) t, coalesce(sum(amount), 0) amt,
           count(*) filter (where to_tonnes(quantity, unit) is null) other
      from orders where status = 'delivered'
  ), p as (
    select count(*) n, coalesce(sum(to_tonnes(quantity, unit)), 0) t
      from orders where status in ('awaiting_payment', 'paid', 'dispatched')
  ), s as (
    select count(*) n, coalesce(sum(to_tonnes(quantity, unit)), 0) t,
           count(*) filter (where to_tonnes(quantity, unit) is null) other,
           count(distinct lower(trim(district))) districts
      from offers where status = 'open'
  ), b as (
    select count(*) n, coalesce(sum(to_tonnes(quantity, unit)), 0) t
      from requests where status = 'open'
  )
  select jsonb_build_object(
    'delivered_orders', d.n,
    'delivered_tonnes', round(d.t, 2),
    'delivered_other_units', d.other,
    'delivered_value', case when d.n >= 3 then round(d.amt) end,
    'in_progress_orders', p.n,
    'in_progress_tonnes', round(p.t, 2),
    'listed_lots', s.n,
    'listed_tonnes', round(s.t, 2),
    'listed_other_units', s.other,
    'listed_districts', s.districts,
    'wanted_lots', b.n,
    'wanted_tonnes', round(b.t, 2),
    'as_of', now()
  ) from d, p, s, b
$$;

revoke execute on function impact_stats() from public;
grant execute on function impact_stats() to anon, authenticated;
comment on function impact_stats() is 'Totals only, for the public Impact page. Money hidden until 3+ delivered deals.';
