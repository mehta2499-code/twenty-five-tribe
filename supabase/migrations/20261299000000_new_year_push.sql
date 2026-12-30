-- "Happy New Year" push, every year at 12:00 AM India time on 1 January
-- (18:30 UTC on 31 December), to everyone with notifications on. The yearly
-- key in one_off_pushes stops a repeat; the two later runs only catch the case
-- where the first one didn't go through. push_to skips anyone who is in the
-- app at that moment (they see the fireworks there instead).
create or replace function public.new_year_push() returns void
language plpgsql security definer set search_path = public as $$
declare
  ist timestamp := now() at time zone 'Asia/Kolkata';
  ids uuid[];
begin
  -- Only on 1 January itself, India time.
  if extract(month from ist) <> 1 or extract(day from ist) <> 1 then return; end if;
  insert into public.one_off_pushes (key) values ('new-year-' || extract(year from ist)::int)
  on conflict (key) do nothing;
  if not found then return; end if;
  select coalesce(array_agg(distinct u), '{}') into ids
    from (
      select user_id as u from public.push_subscriptions
      union
      select user_id from public.device_push_tokens
    ) x;
  perform public.push_to(
    ids,
    '🎆 Happy New Year!',
    'Your 25 lit up the sky for you. Come see.',
    '/app/home',
    'new-year'
  );
end $$;
revoke all on function public.new_year_push() from public, anon, authenticated;

-- Not caught on purpose: if this can't be scheduled, the update should fail loudly.
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'cron') then
    perform cron.schedule('25-new-year-push', '30,35,40 18 31 12 *', 'select public.new_year_push()');
  else
    raise notice 'pg_cron not available; no New Year push';
  end if;
end $$;
