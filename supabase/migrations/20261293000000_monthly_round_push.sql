-- One-off, 24 December 2026: tell everyone with notifications on that the
-- monthly round has replaced tonight's weekly polls. Same yearly-safe key as
-- fr_week_push, so it can only go out once.
do $$
declare
  everyone uuid[];
begin
  if public.poll_week() <> date '2026-12-24' then return; end if;
  insert into public.one_off_pushes (key) values ('fr-week:2026-12-24') on conflict (key) do nothing;
  if not found then
    raise notice 'monthly round push: already sent';
    return;
  end if;
  select coalesce(array_agg(distinct u), '{}') into everyone
    from (select user_id as u from public.push_subscriptions
          union select user_id from public.device_push_tokens) x;
  perform public.push_to(everyone,
    '🎯 Monthly polls are here: what would your 25 do?',
    'They replace this week''s polls. Guess what your friends would do, and answer for yourself. Right guesses win gems 💎',
    '/app/polls', 'polls-month');
  raise notice 'monthly round push: sent to % people', cardinality(everyone);
end $$;
