-- =====================================================================
-- Gems 💎: the currency of 25.
--
-- Earning: every point from the daily games (arcade, Word Up, Name That
-- Tune) is a gem. A day's points land in the wallet once the day is over
-- (they can still change while friends play). Season 1's points count too.
--
-- Spending (50 💎 each):
--  * See one random person who picked you for a weekly poll question.
--  * Ask a friend a question: it takes one of their weekly poll slots,
--    anonymously, with 4 options you choose (you can be one of them). You
--    see who they pick. Skipped or not answered that week: gems back.
--
-- Season race: from Season 2, only the arcade game counts. Word Up and
-- Name That Tune still earn gems.
-- =====================================================================

-- ---------- Season race: arcade only from Season 2 ----------
create or replace function public.circle_points(p_user uuid, p_from date, p_to date)
returns table (user_id uuid, points int)
language sql stable security definer set search_path = public as $$
  with circle as (
    select p_user as id
    union
    select s.guest from public.seats s
     where s.owner = p_user and public.is_friend(p_user, s.guest)
  )
  select gp.user_id, sum(gp.points)::int
    from public.game_points(p_from, p_to) gp
   where gp.user_id in (select id from circle)
     and (gp.kind = 'daily' or public.season_of(gp.day) < 2)
   group by gp.user_id
$$;
revoke all on function public.circle_points(uuid, date, date) from public, anon, authenticated;

-- ---------- The wallet ----------
create table if not exists public.gem_ledger (
  id bigserial primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount int not null check (amount <> 0),
  reason text not null check (reason in ('play', 'reveal', 'ask', 'ask_refund', 'gift')),
  ref text not null,
  note text check (char_length(note) <= 120),
  created_at timestamptz not null default now(),
  unique (user_id, reason, ref)
);
create index if not exists gem_ledger_user on public.gem_ledger (user_id, created_at desc);
alter table public.gem_ledger enable row level security;
grant select on public.gem_ledger to authenticated;
drop policy if exists "gems: your own" on public.gem_ledger;
create policy "gems: your own" on public.gem_ledger
  for select to authenticated using (user_id = auth.uid());

create table if not exists public.gem_days (
  day date primary key,
  at timestamptz not null default now()
);
alter table public.gem_days enable row level security;

create or replace function public.gem_balance(u uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(amount), 0)::int from public.gem_ledger where user_id = u
$$;
revoke all on function public.gem_balance(uuid) from public, anon, authenticated;

-- Take gems, or refuse if there aren't enough. One spend at a time per person.
create or replace function public.spend_gems(u uuid, amt int, why text, r text, n text)
returns void
language plpgsql security definer set search_path = public as $$
declare have int;
begin
  perform pg_advisory_xact_lock(hashtext('gems:' || u));
  have := public.gem_balance(u);
  if have < amt then
    raise exception 'Not enough gems. You have % 💎, this needs % 💎. Play the daily games to earn more.', have, amt;
  end if;
  insert into public.gem_ledger (user_id, amount, reason, ref, note) values (u, -amt, why, r, n);
end $$;
revoke all on function public.spend_gems(uuid, int, text, text, text) from public, anon, authenticated;

-- Pay out every finished game day not paid yet (from Season 1's start).
create or replace function public.credit_gems() returns void
language plpgsql security definer set search_path = public as $$
declare d date;
begin
  for d in
    select x::date from generate_series(date '2026-11-16', public.game_day() - 1, interval '1 day') x
     where not exists (select 1 from public.gem_days g where g.day = x::date)
     order by 1
  loop
    insert into public.gem_ledger (user_id, amount, reason, ref, note)
    select gp.user_id, sum(gp.points)::int, 'play', d::text, 'Daily games'
      from public.game_points(d, d) gp
     group by gp.user_id
    having sum(gp.points) > 0
    on conflict do nothing;
    insert into public.gem_days (day) values (d) on conflict do nothing;
  end loop;
end $$;
revoke all on function public.credit_gems() from public, anon, authenticated;

-- Your wallet: balance, what today's games will add tonight, recent history.
create or replace function public.my_gems() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'balance', public.gem_balance(auth.uid()),
    'today', coalesce((select sum(points) from public.game_points(public.game_day(), public.game_day())
                        where user_id = auth.uid()), 0),
    'history', coalesce((
      select jsonb_agg(jsonb_build_object('amount', amount, 'reason', reason, 'ref', ref,
                                          'note', note, 'at', created_at) order by created_at desc, id desc)
        from (select * from public.gem_ledger where user_id = auth.uid()
               order by created_at desc, id desc limit 40) h), '[]'::jsonb)
  )
$$;
revoke all on function public.my_gems() from public, anon;
grant execute on function public.my_gems() to authenticated;

-- ---------- See who picked you ----------
create table if not exists public.poll_reveals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  question text not null,
  voter uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, question, voter)
);
alter table public.poll_reveals enable row level security;
grant select on public.poll_reveals to authenticated;
drop policy if exists "reveals: your own" on public.poll_reveals;
create policy "reveals: your own" on public.poll_reveals
  for select to authenticated using (user_id = auth.uid());

create or replace function public.reveal_poll_voter(p_question text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  v uuid;
  rid uuid := gen_random_uuid();
begin
  if me is null then raise exception 'Sign in first.'; end if;
  select pv.voter into v
    from public.poll_votes pv
   where pv.target = me and pv.question = p_question
     and not public.is_blocked(me, pv.voter)
     and not exists (select 1 from public.poll_reveals r
                      where r.user_id = me and r.question = p_question and r.voter = pv.voter)
   group by pv.voter
   order by random()
   limit 1;
  if v is null then
    raise exception 'You''ve already seen everyone who picked you for this.';
  end if;
  perform public.spend_gems(me, 50, 'reveal', rid::text, left('Saw who picked you: ' || p_question, 120));
  insert into public.poll_reveals (id, user_id, question, voter) values (rid, me, p_question, v);
  return jsonb_build_object('voter', v, 'name', (select display_name from public.profiles where id = v));
end $$;
revoke all on function public.reveal_poll_voter(text) from public, anon;
grant execute on function public.reveal_poll_voter(text) to authenticated;

-- Names for the people you revealed (they may have left your 25 since).
create or replace function public.my_poll_reveals()
returns table (question text, voter uuid, name text, at timestamptz)
language sql stable security definer set search_path = public as $$
  select r.question, r.voter, p.display_name, r.created_at
    from public.poll_reveals r join public.profiles p on p.id = r.voter
   where r.user_id = auth.uid()
   order by r.created_at
$$;
revoke all on function public.my_poll_reveals() from public, anon;
grant execute on function public.my_poll_reveals() to authenticated;

-- ---------- Ask a friend a question ----------
create table if not exists public.poll_asks (
  id uuid primary key default gen_random_uuid(),
  asker uuid not null references public.profiles (id) on delete cascade,
  target uuid not null references public.profiles (id) on delete cascade,
  question text not null check (char_length(question) between 5 and 80),
  options uuid[] not null check (cardinality(options) = 4),
  week date not null,
  status text not null default 'pending'
    check (status in ('pending', 'answered', 'skipped', 'expired', 'reported')),
  answer uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  answered_at timestamptz
);
create index if not exists poll_asks_target on public.poll_asks (target, week);
create index if not exists poll_asks_asker on public.poll_asks (asker, created_at desc);
alter table public.poll_asks enable row level security;
-- No direct access: the person asked must never see who asked. Everything
-- goes through the functions below.

-- A light filter for insults and slurs (English and Hindi, common spellings).
create or replace function public.poll_text_ok(t text) returns boolean
language sql immutable as $$
  select lower(t) !~ ('(^|[^a-z])(' || array_to_string(array[
    'fuck\w*', 'f+u+c+k+', 'shit\w*', 'bitch\w*', 'bastard\w*', 'asshole\w*', 'cunt\w*',
    'whore\w*', 'slut\w*', 'retard\w*', 'faggot\w*', 'nigg\w*', 'rape\w*', 'rapist\w*',
    'kill yourself', 'kys',
    'chutiy\w*', 'chutia\w*', 'madarchod\w*', 'behenchod\w*', 'bhenchod\w*', 'bsdk\w*',
    'bhosd\w*', 'gandu\w*', 'gaandu\w*', 'randi\w*', 'lund\w*', 'lauda\w*', 'lawda\w*',
    'chakka', 'hijra\w*'
  ], '|') || ')([^a-z]|$)')
$$;

-- People you and they both have, mutually (you included). The 4 options come from here.
create or replace function public.shared_poll_people(p_target uuid) returns setof uuid
language sql stable security definer set search_path = public as $$
  select auth.uid() where public.is_friend(auth.uid(), p_target)
  union
  select s.guest from public.seats s
   where s.owner = p_target and s.guest <> p_target and s.guest <> auth.uid()
     and public.is_friend(p_target, s.guest)
     and public.is_friend(auth.uid(), s.guest)
     and public.is_friend(auth.uid(), p_target)
$$;
revoke all on function public.shared_poll_people(uuid) from public, anon;
grant execute on function public.shared_poll_people(uuid) to authenticated;

create or replace function public.ask_poll_question(p_target uuid, p_question text, p_options uuid[])
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  q text := regexp_replace(btrim(coalesce(p_question, '')), '\s+', ' ', 'g');
  w date := public.poll_week();
  o uuid;
  aid uuid := gen_random_uuid();
begin
  if me is null then raise exception 'Sign in first.'; end if;
  if p_target = me or not public.is_friend(me, p_target) or public.is_blocked(me, p_target) then
    raise exception 'You can only ask people you''re in each other''s 25 with.';
  end if;
  if char_length(q) < 5 or char_length(q) > 80 then
    raise exception 'Questions are 5 to 80 characters.';
  end if;
  if not public.poll_text_ok(q) then
    raise exception 'Keep it fun, not mean. Try different words.';
  end if;
  if cardinality(p_options) <> 4 or (select count(distinct x) from unnest(p_options) x) <> 4 then
    raise exception 'Pick exactly 4 different people as options.';
  end if;
  foreach o in array p_options loop
    if o = p_target or o not in (select public.shared_poll_people(p_target)) then
      raise exception 'Options must be people you and they both have in your 25.';
    end if;
  end loop;
  if (select count(*) from public.poll_asks a where a.asker = me and a.status = 'reported') >= 2 then
    raise exception 'You can''t ask questions any more.';
  end if;
  if exists (select 1 from public.poll_asks a
              where a.asker = me and a.target = p_target and a.week = w
                and a.status in ('pending', 'answered', 'reported')) then
    raise exception 'You already asked them a question this week.';
  end if;
  if (select count(*) from public.poll_asks a
       where a.asker = me and a.week = w and a.status in ('pending', 'answered', 'reported')) >= 3 then
    raise exception 'That''s 3 questions this week. More next week.';
  end if;
  if (select count(*) from public.poll_asks a
       where a.target = p_target and a.week = w and a.status in ('pending', 'answered')) >= 3 then
    raise exception 'They already have 3 questions from friends this week. Try next week.';
  end if;
  perform pg_advisory_xact_lock(hashtext('ask:' || p_target));
  perform public.spend_gems(me, 50, 'ask', aid::text, left('Asked a friend: ' || q, 120));
  insert into public.poll_asks (id, asker, target, question, options, week)
  values (aid, me, p_target, q, p_options, w);
  begin
    perform public.push_to(array[p_target],
      '💎 Someone in your 25 asked you a question',
      'It''s in your weekly polls. Who will you pick?', '/app/polls', 'ask-' || aid);
  exception when others then null;
  end;
  return aid;
end $$;
revoke all on function public.ask_poll_question(uuid, text, uuid[]) from public, anon;
grant execute on function public.ask_poll_question(uuid, text, uuid[]) to authenticated;

-- Questions friends asked you this week (never who asked).
create or replace function public.asked_for_me()
returns table (id uuid, question text, options uuid[], status text, answer uuid)
language sql stable security definer set search_path = public as $$
  select a.id, a.question, a.options, a.status, a.answer
    from public.poll_asks a
   where a.target = auth.uid() and a.week = public.poll_week()
     and a.status in ('pending', 'answered')
   order by a.created_at
$$;
revoke all on function public.asked_for_me() from public, anon;
grant execute on function public.asked_for_me() to authenticated;

-- Questions you asked, and who they picked.
create or replace function public.my_asks()
returns table (id uuid, target uuid, target_name text, question text, options uuid[],
               status text, answer uuid, answer_name text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select a.id, a.target, t.display_name, a.question, a.options, a.status, a.answer,
         p.display_name, a.created_at
    from public.poll_asks a
    join public.profiles t on t.id = a.target
    left join public.profiles p on p.id = a.answer
   where a.asker = auth.uid()
   order by a.created_at desc
   limit 50
$$;
revoke all on function public.my_asks() from public, anon;
grant execute on function public.my_asks() to authenticated;

create or replace function public.answer_poll_ask(p_id uuid, p_pick uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  a public.poll_asks;
begin
  select * into a from public.poll_asks where id = p_id and target = me for update;
  if a.id is null or a.status <> 'pending' or a.week <> public.poll_week() then
    raise exception 'That question is gone.';
  end if;
  if not (p_pick = any (a.options)) or not public.is_friend(me, p_pick) then
    raise exception 'Pick one of the 4 options.';
  end if;
  update public.poll_asks set status = 'answered', answer = p_pick, answered_at = now() where id = p_id;
  -- Counts like any poll pick: they see "someone picked you for …".
  insert into public.poll_votes (voter, target, question, day)
  values (me, p_pick, a.question, public.poll_week())
  on conflict do nothing;
  begin
    perform public.push_to(array[a.asker],
      '💎 ' || public.first_name(me) || ' answered your question',
      'See who they picked.', '/app/polls?tab=asked', 'asked-' || p_id);
  exception when others then null;
  end;
end $$;
revoke all on function public.answer_poll_ask(uuid, uuid) from public, anon;
grant execute on function public.answer_poll_ask(uuid, uuid) to authenticated;

-- Skip: the asker gets the gems back. Report: they don't, and you hear from us.
create or replace function public.skip_poll_ask(p_id uuid, p_report boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  a public.poll_asks;
begin
  select * into a from public.poll_asks where id = p_id and target = me for update;
  if a.id is null or a.status <> 'pending' then raise exception 'That question is gone.'; end if;
  if p_report then
    update public.poll_asks set status = 'reported', answered_at = now() where id = p_id;
    insert into public.reports (reporter, reported, reason, details)
    values (me, a.asker, 'poll question', left(a.question, 1000));
  else
    update public.poll_asks set status = 'skipped', answered_at = now() where id = p_id;
    insert into public.gem_ledger (user_id, amount, reason, ref, note)
    values (a.asker, 50, 'ask_refund', p_id::text, 'Your question was skipped')
    on conflict do nothing;
  end if;
end $$;
revoke all on function public.skip_poll_ask(uuid, boolean) from public, anon;
grant execute on function public.skip_poll_ask(uuid, boolean) to authenticated;

-- Questions not answered by the end of their week: gems back.
create or replace function public.expire_poll_asks() returns void
language plpgsql security definer set search_path = public as $$
declare a record;
begin
  for a in
    update public.poll_asks set status = 'expired'
     where status = 'pending' and week < public.poll_week()
    returning id, asker
  loop
    insert into public.gem_ledger (user_id, amount, reason, ref, note)
    values (a.asker, 50, 'ask_refund', a.id::text, 'Your question wasn''t answered in time')
    on conflict do nothing;
  end loop;
end $$;
revoke all on function public.expire_poll_asks() from public, anon, authenticated;

create or replace function public.gems_tick() returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.credit_gems();
  perform public.expire_poll_asks();
end $$;
revoke all on function public.gems_tick() from public, anon, authenticated;

-- Pay out Season 1 so far, then keep paying every 10 minutes.
select public.credit_gems();
do $$
begin
  perform cron.schedule('25-gems', '*/10 * * * *', 'select public.gems_tick()');
exception when others then
  raise notice 'pg_cron not available; gems are paid out when the app asks';
end $$;
