-- December's "What would they do?" round runs in the week from Thursday
-- 24 December instead of 31 December (one-off). From January it's the last
-- Thursday of the month again. Same rule in src/lib/friendRound.ts.
create or replace function public.fr_round_week(w date) returns boolean
language sql immutable as $$
  select case
    when w = date '2026-12-24' then true
    when w = date '2026-12-31' then false
    else w >= date '2026-11-26' and extract(month from w + 7) <> extract(month from w)
  end
$$;

-- No weekly votes in a round's week (an app left open from before the switch
-- could still send them).
create or replace function public.no_weekly_votes_in_round() returns trigger
language plpgsql set search_path = public as $$
begin
  if public.fr_round_week(new.day) then
    raise exception 'This week is the monthly round. Close and reopen the app to play.';
  end if;
  return new;
end $$;
drop trigger if exists poll_votes_not_in_round on public.poll_votes;
create trigger poll_votes_not_in_round before insert on public.poll_votes
  for each row execute function public.no_weekly_votes_in_round();

-- Take back the weekly votes made since 9 PM on the 24th, with everything
-- that came from them: "someone picked you" and paid reveals (gems returned).
do $$
declare
  n int;
begin
  delete from public.notifications x
   using public.poll_votes v
   where v.day = date '2026-12-24'
     and x.kind = 'poll' and x.ref = 'poll'
     and x.user_id = v.target and x.body = v.question
     and x.created_at >= timestamptz '2026-12-24 21:00+05:30';

  with gone as (
    delete from public.poll_reveals r
     using public.poll_votes v
     where v.day = date '2026-12-24'
       and r.user_id = v.target and r.question = v.question and r.voter = v.voter
    returning r.id, r.user_id
  )
  delete from public.gem_ledger g
   using gone
   where g.user_id = gone.user_id and g.reason = 'reveal' and g.ref = gone.id::text;

  delete from public.poll_votes where day = date '2026-12-24';
  get diagnostics n = row_count;
  raise notice 'weekly votes taken back: %', n;
end $$;
