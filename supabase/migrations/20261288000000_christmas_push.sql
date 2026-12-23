-- Christmas Day push: "Ho ho ho! Merry Christmas", every year at 12:00 AM
-- India time on 25 December (18:30 UTC on the 24th), to everyone with
-- notifications on (web or phone). Sent once a year: the yearly key in
-- one_off_pushes stops a repeat, and the two later runs only catch the case
-- where the first one didn't go through. push_to skips anyone who is in the
-- app at that moment (they see the Christmas greeting in the app instead).
create or replace function public.christmas_push() returns void
language plpgsql security definer set search_path = public as $$
declare
  ist timestamp := now() at time zone 'Asia/Kolkata';
  ids uuid[];
begin
  -- Only on Christmas Day itself, India time.
  if extract(month from ist) <> 12 or extract(day from ist) <> 25 then return; end if;
  insert into public.one_off_pushes (key) values ('christmas-' || extract(year from ist)::int)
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
    '🎅 Ho ho ho! Merry Christmas',
    'Your 25 are hanging on the Christmas tree today. Come see who''s next to you 🎄',
    '/app/home',
    'christmas'
  );
end $$;
revoke all on function public.christmas_push() from public, anon, authenticated;

do $$
begin
  perform cron.schedule('25-christmas', '30,35,40 18 24 12 *', 'select public.christmas_push()');
exception when others then
  raise notice 'pg_cron not available; no Christmas push';
end $$;
