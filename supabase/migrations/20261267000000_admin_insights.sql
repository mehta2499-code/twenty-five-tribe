-- =====================================================================
-- Admin insights: which features, games and screens people actually use,
-- whether they come back to them, and what they pick.
--
-- Built from what people do (Drops, scenes, chats, games…), so history goes
-- back to day one. Screens come from a new "screen" analytics event (screen
-- name and time spent only, never content).
-- =====================================================================

-- Analytics: allow the new events (and the game-call ones the app already
-- sends but were being dropped).
create or replace function public.track_event(p_anon text, p_name text, p_props jsonb default '{}'::jsonb)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_name not in (
    'app_open', 'pwa_installed', 'signup_completed', 'seat_added', 'quiz_started',
    'quiz_completed', 'mutual_seat', 'blink_sent', 'post_created', 'game_started',
    'leaderboard_viewed', 'game_call_posted', 'game_call_joined', 'screen'
  ) then
    return;
  end if;
  if p_anon is null or char_length(p_anon) not between 8 and 64 then return; end if;
  -- Light flood guard: at most 120 events a minute from one browser.
  if (select count(*) from public.events
       where anon_id = p_anon and created_at > now() - interval '1 minute') >= 120 then
    return;
  end if;
  insert into public.events (user_id, anon_id, event_name, properties)
  values (auth.uid(), p_anon, p_name,
          case when jsonb_typeof(p_props) = 'object' and pg_column_size(p_props) < 1024
               then p_props else '{}'::jsonb end);
exception when others then
  return; -- analytics must never break the app
end $$;
revoke all on function public.track_event(text, text, jsonb) from public;
grant execute on function public.track_event(text, text, jsonb) to anon, authenticated;

create index if not exists events_name_time on public.events (event_name, created_at);

-- Every use of every feature since p_from: (feature, group, person, India day).
create or replace function public.admin_feature_log(p_from date)
returns table (feature text, grp text, user_id uuid, day date)
language sql stable security definer set search_path = public as $$
  with t as (select (p_from::timestamp at time zone 'Asia/Kolkata') as ts)
  -- Drops
  select 'drop', 'Drops', x.user_id, x.day from drops x where x.day >= p_from
  union all
  select 'drop_second', 'Drops', x.user_id, (x.at_2 at time zone 'Asia/Kolkata')::date
    from drops x where x.at_2 is not null and x.day >= p_from
  union all
  select 'drop_like', 'Drops', x.user_id, (x.created_at at time zone 'Asia/Kolkata')::date
    from drop_likes x, t where x.created_at >= t.ts
  union all
  select 'drop_comment', 'Drops', x.author, (x.created_at at time zone 'Asia/Kolkata')::date
    from drop_comments x, t where x.created_at >= t.ts
  -- Scenes
  union all
  select case
           when p.roast then 'scene_roast'
           when exists (select 1 from post_game_calls c where c.post_id = p.id) then 'scene_game_call'
           when p.poll_options is not null then 'scene_poll'
           when p.media_type = 'video' or p.kind = 'reel' then 'scene_video'
           when p.media_type = 'text' then 'scene_text'
           else 'scene_photo'
         end,
         'Scenes', p.author, (p.created_at at time zone 'Asia/Kolkata')::date
    from posts p, t where p.created_at >= t.ts
  union all
  select 'scene_like', 'Scenes', x.user_id, (x.created_at at time zone 'Asia/Kolkata')::date
    from post_likes x, t where x.created_at >= t.ts
  union all
  select 'scene_comment', 'Scenes', x.author, (x.created_at at time zone 'Asia/Kolkata')::date
    from post_comments x, t where x.created_at >= t.ts
  union all
  select 'scene_poll_vote', 'Scenes', x.user_id, (x.created_at at time zone 'Asia/Kolkata')::date
    from post_poll_votes x, t where x.created_at >= t.ts
  union all
  select 'game_call_join', 'Scenes', x.user_id, (x.created_at at time zone 'Asia/Kolkata')::date
    from post_game_joins x, t where x.created_at >= t.ts
  -- Chats
  union all
  select case when m.snap_id is not null then 'blink_reply'
              when m.shared_ref is not null then 'chat_share'
              else 'chat_message' end,
         'Chats', m.sender, (m.created_at at time zone 'Asia/Kolkata')::date
    from messages m, t where m.created_at >= t.ts
  union all
  select case when g.poll_options is not null then 'group_poll' else 'group_message' end,
         'Chats', g.sender, (g.created_at at time zone 'Asia/Kolkata')::date
    from group_messages g, t where g.created_at >= t.ts
  union all
  select 'group_poll_vote', 'Chats', x.user_id, (x.created_at at time zone 'Asia/Kolkata')::date
    from group_poll_votes x, t where x.created_at >= t.ts
  union all
  select 'reaction', 'Chats', x.user_id, (x.created_at at time zone 'Asia/Kolkata')::date
    from reactions x, t where x.created_at >= t.ts
  union all
  select 'blink', 'Chats', x.sender, (x.created_at at time zone 'Asia/Kolkata')::date
    from snaps x, t where x.created_at >= t.ts
  -- Circle
  union all
  select 'seat', 'Circle', x.owner, (x.created_at at time zone 'Asia/Kolkata')::date
    from seats x, t where x.created_at >= t.ts
  union all
  select 'vibe_quiz', 'Circle', x.guesser, (x.created_at at time zone 'Asia/Kolkata')::date
    from quiz_attempts x, t where x.created_at >= t.ts
  union all
  select 'weekly_poll', 'Circle', x.voter, (x.created_at at time zone 'Asia/Kolkata')::date
    from poll_votes x, t where x.created_at >= t.ts
  union all
  select 'birthday_card', 'Circle', x.author, (x.created_at at time zone 'Asia/Kolkata')::date
    from birthday_cards x, t where x.created_at >= t.ts
  union all
  select 'profile_song', 'Circle', x.id, (x.np_at at time zone 'Asia/Kolkata')::date
    from profiles x, t where x.np_at >= t.ts
  -- Games: daily
  union all
  select 'daily:' || x.game, 'Daily games', x.user_id, x.day
    from daily_scores x where x.day >= p_from
  union all
  select 'daily:word', 'Daily games', x.user_id, x.day from word_results x where x.day >= p_from
  union all
  select 'daily:earworm', 'Daily games', x.user_id, x.day from tune_results x where x.day >= p_from
  -- Games: with friends (online), one row per player
  union all
  select 'online:' || g.kind, 'Games with friends', pl, (g.created_at at time zone 'Asia/Kolkata')::date
    from games g cross join lateral unnest(g.players) pl, t where g.created_at >= t.ts
  -- Games: arcade high scores (one row per person per game per week)
  union all
  select 'arcade:' || x.game, 'Solo games', x.user_id, (x.updated_at at time zone 'Asia/Kolkata')::date
    from game_scores x, t where x.updated_at >= t.ts
  -- Games: solo (from analytics, since it went live)
  union all
  select 'solo:' || coalesce(e.properties->>'game', 'other'), 'Solo games', e.user_id,
         (e.created_at at time zone 'Asia/Kolkata')::date
    from events e, t
   where e.event_name = 'game_started' and e.user_id is not null and e.created_at >= t.ts
     and (e.properties->>'solo')::boolean is true
$$;
revoke all on function public.admin_feature_log(date) from public, anon, authenticated;

-- The admin panel's "What people use" section.
-- p_days: 7 or 28. "This period" = the last p_days full days (India time),
-- compared with the p_days before.
create or replace function public.admin_insights(p_days int default 7) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  d date := public.today_ist();
  n int := case when p_days in (7, 14, 28) then p_days else 7 end;
  c0 date; c1 date; p0 date; p1 date;
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'not found' using errcode = 'P0002';
  end if;
  c1 := d - 1; c0 := d - n;          -- this period
  p1 := c0 - 1; p0 := c0 - n;        -- the period before

  with
  log as (select * from public.admin_feature_log(least(p0, d - 28))),
  act as (select ud.user_id, ud.day from public.user_days ud where ud.day >= p0),
  cur_active as (select distinct a.user_id from act a where a.day between c0 and c1),
  prev_active as (select distinct a.user_id from act a where a.day between p0 and p1),
  f as (
    select l.feature, min(l.grp) as grp,
      count(distinct l.user_id) filter (where l.day between c0 and c1) as users,
      count(distinct l.user_id) filter (where l.day between p0 and p1) as users_prev,
      count(*) filter (where l.day between c0 and c1) as actions,
      count(*) filter (where l.day between p0 and p1) as actions_prev,
      count(distinct (l.user_id, l.day)) filter (where l.day between c0 and c1) as person_days,
      count(distinct l.user_id) filter (where l.day >= d - 28) as users_28,
      max(l.day) as last_day
    from log l group by l.feature
  ),
  -- Of last period's users of a feature: used it again / came back at all.
  rep as (
    select x.feature,
      count(*) filter (where exists (select 1 from log l2 where l2.feature = x.feature
                        and l2.user_id = x.user_id and l2.day between c0 and c1)) as again,
      count(*) filter (where x.user_id in (select user_id from cur_active)) as returned
    from (select distinct l.feature, l.user_id from log l where l.day between p0 and p1) x
    group by x.feature
  ),
  scr as (
    select coalesce(e.properties->>'screen', '?') as screen,
      count(distinct coalesce(e.user_id::text, e.anon_id))
        filter (where (e.created_at at time zone 'Asia/Kolkata')::date between c0 and c1) as users,
      count(distinct coalesce(e.user_id::text, e.anon_id))
        filter (where (e.created_at at time zone 'Asia/Kolkata')::date between p0 and p1) as users_prev,
      count(*) filter (where (e.created_at at time zone 'Asia/Kolkata')::date between c0 and c1) as views,
      coalesce(sum(least(greatest((e.properties->>'ms')::numeric, 0), 1800000))
        filter (where (e.created_at at time zone 'Asia/Kolkata')::date between c0 and c1), 0) as ms
    from public.events e
    where e.event_name = 'screen' and e.created_at >= (p0::timestamp at time zone 'Asia/Kolkata')
    group by 1
  )
  select jsonb_build_object(
    'generated_at', now(),
    'days', n,
    'period', jsonb_build_object('from', c0, 'to', c1, 'prev_from', p0, 'prev_to', p1),
    'active', (select count(*) from cur_active),
    'active_prev', (select count(*) from prev_active),
    -- Baseline: of everyone active last period, how many came back this one.
    'baseline_return', (select count(*) from prev_active pa where pa.user_id in (select user_id from cur_active)),
    'features', coalesce((
      select jsonb_agg(jsonb_build_object(
          'key', f.feature, 'group', f.grp,
          'users', f.users, 'users_prev', f.users_prev,
          'actions', f.actions, 'actions_prev', f.actions_prev,
          'person_days', f.person_days, 'users_28', f.users_28, 'last_day', f.last_day,
          'again', coalesce(r.again, 0), 'returned', coalesce(r.returned, 0))
        order by f.users desc, f.actions desc)
      from f left join rep r on r.feature = f.feature), '[]'::jsonb),
    'screens', coalesce((
      select jsonb_agg(jsonb_build_object(
          'screen', s.screen, 'users', s.users, 'users_prev', s.users_prev,
          'views', s.views, 'minutes', round(s.ms / 60000.0, 1),
          'avg_sec', case when s.views > 0 then round(s.ms / 1000.0 / s.views) end)
        order by s.users desc, s.views desc)
      from scr s where s.users + s.users_prev > 0), '[]'::jsonb),
    -- What people pick
    'picks', jsonb_build_object(
      'trivia_packs', coalesce((
        select jsonb_agg(jsonb_build_object('name', k, 'n', c) order by c desc) from (
          select coalesce(nullif(x.pack, ''), '?') as k, count(*) as c from (
            select g.state->>'pack' as pack from games g
             where g.kind = 'trivia' and (g.created_at at time zone 'Asia/Kolkata')::date between d - 28 and d
            union all
            select pc.pack from post_game_calls pc
             where pc.kind = 'trivia' and pc.game_id is null
               and (pc.created_at at time zone 'Asia/Kolkata')::date between d - 28 and d
          ) x group by 1 order by 2 desc limit 12) y), '[]'::jsonb),
      'scene_calls', coalesce((
        select jsonb_agg(jsonb_build_object('name', k, 'posted', c, 'started', s) order by c desc) from (
          select pc.kind as k, count(*) as c, count(pc.game_id) as s from post_game_calls pc
           where (pc.created_at at time zone 'Asia/Kolkata')::date between d - 28 and d group by 1) y),
        '[]'::jsonb),
      'poll_questions', coalesce((
        select jsonb_agg(jsonb_build_object('name', k, 'n', c) order by c desc) from (
          select pv.question as k, count(*) as c from poll_votes pv
           where (pv.created_at at time zone 'Asia/Kolkata')::date between d - 28 and d
           group by 1 order by 2 desc limit 10) y), '[]'::jsonb),
      -- Daily games: the day's game rotates, so compare players per day it ran.
      'daily_games', coalesce((
        select jsonb_agg(jsonb_build_object('name', k, 'days', dd, 'players', pl,
                 'per_day', round(pl::numeric / greatest(dd, 1), 1), 'tries', tr) order by pl::numeric / greatest(dd, 1) desc) from (
          select ds.game as k, count(distinct ds.day) as dd, count(*) as pl,
                 round(avg(cardinality(ds.tries)), 1) as tr
            from daily_scores ds where ds.day between d - 28 and d - 1 group by 1) y), '[]'::jsonb)
    )
  ) into result;
  return result;
end $$;
revoke all on function public.admin_insights(int) from public, anon;
grant execute on function public.admin_insights(int) to authenticated;
