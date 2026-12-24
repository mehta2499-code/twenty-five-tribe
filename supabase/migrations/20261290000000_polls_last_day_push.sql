-- Last call for Weekly Polls: every Thursday at 6 PM India time (polls switch
-- at 9 PM), a reminder to everyone with notifications on who hasn't finished
-- this week's polls and has at least 2 mutual seats (so polls work for them).
-- On a "What would they do?" week it counts that round's 15 questions instead.
-- Once per Thursday (push_sent), so a re-run never sends it twice.
create or replace function public.polls_last_call() returns void
language plpgsql security definer set search_path = public as $$
declare
  d date := public.today_ist();
  t time := (now() at time zone 'Asia/Kolkata')::time;
  w date := public.poll_week();
  is_round boolean := public.fr_round_week(public.poll_week());
  total int;
  r record;
  left_n int;
begin
  if extract(isodow from d) <> 4 or t < '17:55' or t >= '21:00' then return; end if;
  insert into public.push_sent values ('polls_last', d) on conflict do nothing;
  if not found then return; end if;
  total := case when is_round then 15 else 10 end;
  for r in
    select u from (
      select user_id as u from public.push_subscriptions
      union select user_id from public.device_push_tokens
    ) x
    where (select count(*) from public.seats s
            where s.owner = x.u and public.is_friend(x.u, s.guest)) >= 2
  loop
    if is_round then
      select (select count(*) from public.fr_answers where user_id = r.u and week = w)
           + (select count(*) from public.fr_guesses where guesser = r.u and week = w)
        into left_n;
    else
      select count(*) into left_n from public.poll_votes where voter = r.u and day = w;
    end if;
    left_n := total - least(total, left_n);
    if left_n = 0 then continue; end if;
    begin
      if is_round then
        perform public.push_to(array[r.u],
          '⏳ Last day to guess your 25',
          case when left_n = total
            then 'What would your friends do? Guess before 9 PM tonight. Right guesses win gems 💎'
            else left_n || ' left in this month''s round. Finish before 9 PM tonight 💎' end,
          '/app/polls', 'polls-last');
      else
        perform public.push_to(array[r.u],
          '⏳ Polls end tonight at 9',
          case when left_n = total
            then 'You haven''t voted this week. 10 quick questions about your 25 before new ones drop.'
            when left_n = 1 then '1 poll left. Someone in your 25 is waiting to be picked 👀'
            else left_n || ' polls left. Someone in your 25 is waiting to be picked 👀' end,
          '/app/polls', 'polls-last');
      end if;
    exception when others then null; -- one bad push never stops the rest
    end;
  end loop;
end $$;
revoke all on function public.polls_last_call() from public, anon, authenticated;

do $$
begin
  -- 18:00 IST, with two retries in case a run is missed.
  perform cron.schedule('25-polls-last', '30,35,40 12 * * 4', 'select public.polls_last_call()');
exception when others then
  raise notice 'pg_cron not available; no polls last call';
end $$;
