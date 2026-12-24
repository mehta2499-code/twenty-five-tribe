-- "What would they do?": once a month (the poll week that starts on the last
-- Thursday of the month), Weekly Polls ask about your 25 instead. You guess
-- what 10 friends would do, and answer 5 questions about yourself. When a
-- friend answers, the people who guessed find out if they were right, and a
-- right guess wins 10 gems. Everything goes through the functions below;
-- nobody can read the tables directly. Questions are numbers: positions in
-- the list in src/lib/friendRound.ts.

-- Your own answers about yourself.
create table if not exists public.fr_answers (
  user_id uuid not null references public.profiles (id) on delete cascade,
  week date not null,
  q int not null check (q between 0 and 999),
  choice smallint not null check (choice between 0 and 3),
  created_at timestamptz not null default now(),
  primary key (user_id, week, q)
);
alter table public.fr_answers enable row level security;

-- Your guesses about friends: one per friend per round.
create table if not exists public.fr_guesses (
  guesser uuid not null references public.profiles (id) on delete cascade,
  subject uuid not null references public.profiles (id) on delete cascade,
  week date not null,
  q int not null check (q between 0 and 999),
  choice smallint not null check (choice between 0 and 3),
  created_at timestamptz not null default now(),
  primary key (guesser, subject, week)
);
create index if not exists fr_guesses_subject on public.fr_guesses (subject, week, q);
alter table public.fr_guesses enable row level security;

-- Gems for a right guess.
alter table public.gem_ledger drop constraint if exists gem_ledger_reason_check;
alter table public.gem_ledger add constraint gem_ledger_reason_check
  check (reason in ('play', 'reveal', 'ask', 'ask_refund', 'gift', 'guess'));

-- Is this poll week (the Thursday it began) a round? The last Thursday of a month.
create or replace function public.fr_round_week(w date) returns boolean
language sql immutable as $$
  select w >= date '2026-11-26' and extract(month from w + 7) <> extract(month from w)
$$;

-- Pay a right guess (once per friend per round).
create or replace function public.fr_pay(g uuid, s uuid, w date) returns void
language sql security definer set search_path = public as $$
  insert into public.gem_ledger (user_id, amount, reason, ref, note)
  values (g, 10, 'guess', 'fr:' || w || ':' || s,
          'Guessed what ' || public.first_name(s) || ' would do')
  on conflict do nothing
$$;
revoke all on function public.fr_pay(uuid, uuid, date) from public, anon, authenticated;

-- Answer a question about yourself. Pays everyone who already guessed right,
-- and tells everyone who guessed that you've answered.
create or replace function public.fr_answer(p_q int, p_choice int) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  w date := public.poll_week();
  r record;
  told uuid[];
begin
  if me is null then raise exception 'Sign in first'; end if;
  if not public.fr_round_week(w) then raise exception 'This round is over'; end if;
  insert into public.fr_answers (user_id, week, q, choice) values (me, w, p_q, p_choice)
  on conflict do nothing;
  if not found then return; end if;
  for r in select guesser, choice from public.fr_guesses
            where subject = me and week = w and q = p_q loop
    if r.choice = p_choice then perform public.fr_pay(r.guesser, me, w); end if;
  end loop;
  select coalesce(array_agg(guesser), '{}') into told
    from public.fr_guesses where subject = me and week = w and q = p_q;
  if cardinality(told) > 0 then
    begin
      perform public.push_to(told,
        '🎯 ' || public.first_name(me) || ' answered',
        'Did you really know them? See if your guess was right.',
        '/app/polls', 'fr-reveal');
    exception when others then null; -- a push must never stop the answer saving
    end;
  end if;
end $$;
revoke all on function public.fr_answer(int, int) from public, anon;
grant execute on function public.fr_answer(int, int) to authenticated;

-- Guess what a friend would do. Returns their answer if they've given it.
-- The first guess about someone each round nudges them to answer.
create or replace function public.fr_guess(p_subject uuid, p_q int, p_choice int) returns json
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  w date := public.poll_week();
  theirs smallint;
begin
  if me is null then raise exception 'Sign in first'; end if;
  if not public.fr_round_week(w) then raise exception 'This round is over'; end if;
  if p_subject = me or not public.is_friend(me, p_subject) then
    raise exception 'You can only guess about your 25';
  end if;
  insert into public.fr_guesses (guesser, subject, week, q, choice)
  values (me, p_subject, w, p_q, p_choice)
  on conflict do nothing;
  select choice into theirs from public.fr_answers
   where user_id = p_subject and week = w and q = p_q;
  if theirs is not null then
    if theirs = p_choice then perform public.fr_pay(me, p_subject, w); end if;
  else
    insert into public.one_off_pushes (key) values ('fr-nudge:' || w || ':' || p_subject)
    on conflict do nothing;
    if found then
      begin
        perform public.push_to(array[p_subject],
          '👀 Your 25 are guessing what you''d do',
          'Answer for yourself before they decide for you.', '/app/polls', 'fr-nudge');
      exception when others then null;
      end;
    end if;
  end if;
  return json_build_object('answer', theirs);
end $$;
revoke all on function public.fr_guess(uuid, int, int) from public, anon;
grant execute on function public.fr_guess(uuid, int, int) to authenticated;

-- Your round: your answers, your guesses (with their answers once given) and,
-- anonymously, how many people picked each answer about you.
create or replace function public.fr_state(p_week date) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'mine', (select coalesce(json_agg(json_build_object('q', q, 'choice', choice)), '[]')
               from public.fr_answers where user_id = auth.uid() and week = p_week),
    'guesses', (select coalesce(json_agg(json_build_object(
                  'subject', g.subject, 'q', g.q, 'choice', g.choice, 'answer', a.choice)), '[]')
                  from public.fr_guesses g
                  left join public.fr_answers a
                    on a.user_id = g.subject and a.week = g.week and a.q = g.q
                 where g.guesser = auth.uid() and g.week = p_week),
    'about', (select coalesce(json_agg(json_build_object('q', q, 'counts', counts)), '[]')
                from (select q, array[
                        count(*) filter (where choice = 0), count(*) filter (where choice = 1),
                        count(*) filter (where choice = 2), count(*) filter (where choice = 3)
                      ]::int[] as counts
                        from public.fr_guesses
                       where subject = auth.uid() and week = p_week
                       group by q) x)
  )
$$;
revoke all on function public.fr_state(date) from public, anon;
grant execute on function public.fr_state(date) to authenticated;

-- The Thursday 9 PM push. On a round's Thursday, mark the normal "new spicy
-- polls" push as sent before 9 PM (so it doesn't go out), then at 9 PM send
-- this one instead.
create or replace function public.fr_week_push() returns void
language plpgsql security definer set search_path = public as $$
declare
  d date := public.today_ist();
  t time := (now() at time zone 'Asia/Kolkata')::time;
  everyone uuid[];
begin
  if extract(isodow from d) <> 4 or not public.fr_round_week(d) then return; end if;
  if t < '21:00' then
    insert into public.push_sent values ('polls_week', d) on conflict do nothing;
    return;
  end if;
  insert into public.one_off_pushes (key) values ('fr-week:' || d) on conflict do nothing;
  if not found then return; end if;
  select coalesce(array_agg(distinct u), '{}') into everyone
    from (select user_id as u from public.push_subscriptions
          union select user_id from public.device_push_tokens) x;
  perform public.push_to(everyone,
    '🎯 What would your 25 do?',
    'Once a month: guess what your friends would do, and answer for yourself. Right guesses win gems 💎',
    '/app/polls', 'polls-week');
end $$;
revoke all on function public.fr_week_push() from public, anon, authenticated;

do $$
begin
  -- 20:00 and 20:45 IST (to switch off the normal push), then 21:00-21:10 IST.
  perform cron.schedule('25-fr-week', '30 14 * * 4', 'select public.fr_week_push()');
  perform cron.schedule('25-fr-week-b', '15 15 * * 4', 'select public.fr_week_push()');
  perform cron.schedule('25-fr-week-c', '30,35,40 15 * * 4', 'select public.fr_week_push()');
exception when others then
  raise notice 'pg_cron not available; no round push';
end $$;
