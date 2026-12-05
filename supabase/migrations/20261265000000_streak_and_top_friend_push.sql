-- =====================================================================
-- 1. Drop streak reminder: on a 3+ day streak and not posted today's Drop?
--    One push in the evening (9 PM India time, or 2 hours after a late Drop).
-- 2. Top friends: the first time today one of your top 3 friends finishes
--    today's daily game, you get "Abhijeet scored 42 taps in Tap Rush".
--    Top friends = who you message and play games with most (last 30 days).
-- =====================================================================

-- ---------- 1. Drop streak reminder ----------
create table if not exists public.drop_streak_nudge (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  primary key (user_id, day)
);
alter table public.drop_streak_nudge enable row level security;

create or replace function public.push_drop_streaks() returns void
language plpgsql security definer set search_path = public as $$
declare
  d date := public.drop_day();
  r record;
begin
  -- Only once today's Drop has happened, from 9 PM (or 2 hours after it).
  if d <> public.today_ist() then return; end if;
  if now() < greatest(public.drop_at(d) + interval '2 hours',
                      (d::timestamp + interval '21 hours') at time zone 'Asia/Kolkata') then
    return;
  end if;
  for r in
    with u as (
      select distinct x.user_id from public.drops x where x.day = d - 1
       except
      select x.user_id from public.drops x where x.day = d
    )
    select u.user_id,
           (select count(*)::int from (
              select x.day, row_number() over (order by x.day desc) as rn
                from public.drops x where x.user_id = u.user_id and x.day <= d - 1
            ) t where t.day = d - t.rn::int) as streak
      from u
     where not exists (select 1 from public.drop_streak_nudge z where z.user_id = u.user_id and z.day = d)
  loop
    if r.streak >= 3 then
      insert into public.drop_streak_nudge values (r.user_id, d) on conflict do nothing;
      perform public.push_to(array[r.user_id],
        '🔥 Your ' || r.streak || '-day Drop streak is about to end',
        'You haven''t dropped today. Drop now to keep it going!', '/app/drop', 'drop-streak');
    end if;
  end loop;
end $$;
revoke all on function public.push_drop_streaks() from public, anon, authenticated;

do $$
begin
  perform cron.schedule('25-drop-streak', '*/5 * * * *', 'select public.push_drop_streaks()');
exception when others then
  raise notice 'pg_cron not available; no Drop streak reminders';
end $$;

-- ---------- 2. Top friends ----------
-- Your top 3: mutual friends you messaged with and played games with most
-- in the last 30 days (a game together counts as 3 messages).
create or replace function public.top_friends(u uuid, n int default 3) returns uuid[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(id order by score desc), '{}') from (
    select f.id, (
             (select count(*) from public.messages m
               where ((m.sender = u and m.recipient = f.id) or (m.sender = f.id and m.recipient = u))
                 and m.created_at > now() - interval '30 days')
             + 3 * (select count(*) from public.games g
                     where u = any (g.players) and f.id = any (g.players)
                       and g.created_at > now() - interval '30 days')
           ) as score
      from (select s.guest as id from public.seats s
             where s.owner = u and public.is_friend(u, s.guest)) f
     order by score desc
     limit n
  ) t where score > 0
$$;
revoke all on function public.top_friends(uuid, int) from public, anon, authenticated;

-- How a daily score reads in a push ("scored 42 taps", "was 0.347s off").
create or replace function public.daily_score_text(game text, score int) returns text
language sql immutable as $$
  select case game
    when 'sec25' then 'was ' || to_char(greatest(0, 25000 - score) / 1000.0, 'FM990.000') || 's off 25 seconds'
    when 'one-to-25' then 'tapped 1 to 25 in ' || to_char((1000 - score) / 10.0, 'FM990.0') || 's'
    when 'pitch' then 'got a ' || to_char(score / 10.0, 'FM990.0') || '% match'
    else 'scored ' || score || coalesce(' ' || nullif(case game
      when 'tap-rush' then 'taps' when 'quick-math' then 'correct' when 'colour-clash' then 'correct'
      when 'pair-up' then 'points' when 'odd-one-out' then 'found' when 'pattern' then 'long'
      when 'reflex' then 'points' when 'tile-dash' then 'tiles' when 'stack-up' then 'high'
      when 'arrow-swipe' then 'right' when 'rickshaw' then 'dodged' when 'chai-catch' then 'points'
      when 'hot-cold' then 'right' else '' end, ''), '')
  end
$$;

create or replace function public.daily_game_name(game text) returns text
language sql immutable as $$
  select case game
    when 'tap-rush' then 'Tap Rush' when 'quick-math' then 'Quick Maths'
    when 'colour-clash' then 'Colour Clash' when 'pair-up' then 'Pair Up'
    when 'odd-one-out' then 'Odd One Out' when 'pattern' then 'Pattern Recall'
    when 'reflex' then 'Reflex' when 'sec25' then '25 Sec' when 'tile-dash' then 'Tile Dash'
    when 'stack-up' then 'Stack Up' when 'arrow-swipe' then 'Arrow Swipe'
    when 'one-to-25' then '1 to 25' when 'rickshaw' then 'Rickshaw Run'
    when 'chai-catch' then 'Chai Catch' when 'hot-cold' then 'Hot or Cold'
    when 'pitch' then 'Perfect Pitch' else 'today''s game' end
$$;

create table if not exists public.top_friend_nudge (
  user_id uuid not null references public.profiles (id) on delete cascade,
  friend uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  primary key (user_id, friend, day)
);
alter table public.top_friend_nudge enable row level security;

create or replace function public.on_daily_top_friend() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  d date := public.game_day();
  t time := (now() at time zone 'Asia/Kolkata')::time;
  best int;
  f record;
  game text;
begin
  -- Only today's game, only their first finished try, only waking hours.
  if new.day <> d
     or not exists (select 1 from unnest(new.tries) x where x >= 0)
     or exists (select 1 from unnest(coalesce(old.tries, '{}')) x where x >= 0)
     or t < '08:00' or t >= '23:00' then
    return new;
  end if;
  select max(x) into best from unnest(new.tries) x where x >= 0;
  game := public.daily_game(d);
  for f in
    select s.guest as id
      from public.seats s
     where s.owner = new.user_id
       and public.is_friend(new.user_id, s.guest)
       -- they haven't played today, and haven't heard about this friend today
       and not exists (select 1 from public.daily_scores ds where ds.user_id = s.guest and ds.day = d)
       and not exists (select 1 from public.top_friend_nudge z
                        where z.user_id = s.guest and z.friend = new.user_id and z.day = d)
  loop
    if new.user_id = any (public.top_friends(f.id, 3)) then
      insert into public.top_friend_nudge values (f.id, new.user_id, d) on conflict do nothing;
      perform public.push_to(array[f.id],
        '🎮 ' || public.first_name(new.user_id) || ' ' || public.daily_score_text(game, best),
        'in ' || public.daily_game_name(game) || ' today. Your turn. Can you beat that?',
        '/app/home', 'top-friend-' || new.user_id);
    end if;
  end loop;
  return new;
exception when others then
  return new; -- a push problem never stops a score from saving
end $$;
revoke all on function public.on_daily_top_friend() from public, anon, authenticated;

drop trigger if exists daily_top_friend on public.daily_scores;
create trigger daily_top_friend after insert or update of tries on public.daily_scores
  for each row execute function public.on_daily_top_friend();
