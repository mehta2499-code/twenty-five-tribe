-- Admin panel, fairer numbers:
--  * the monthly poll round counts as polls;
--  * games with friends count the people who took part, not all invited;
--  * a funnel that follows one group: people who were new in the last 28 days.

-- Who really took part in a game with friends, not everyone who was invited.
-- Each game leaves its own trace: joined the table, made a move, or has a
-- result. Whoever set the game up counts too. Older games without a trace
-- count everyone, as before.
create or replace function public.admin_game_players(g public.games) returns setof uuid
language sql stable security definer set search_path = public as $$
  with s as (select coalesce(g.state, '{}'::jsonb) as st),
  ids as (
    -- Joined (Ludo, Poker, Connect 4, Pen Fight, Name That Tune); acted (Judgement).
    select x.id from s, jsonb_array_elements_text(
      case when jsonb_typeof(st->'joined') = 'array' then st->'joined' else '[]'::jsonb end) x(id)
    union
    select x.id from s, jsonb_array_elements_text(
      case when jsonb_typeof(st->'acted') = 'array' then st->'acted' else '[]'::jsonb end) x(id)
    union
    -- Finished with a score (Trivia, Name That Tune).
    select x.id from s, jsonb_object_keys(
      case when jsonb_typeof(st->'results') = 'object' then st->'results' else '{}'::jsonb end) x(id)
    union
    -- Word Up: the setter, and the guesser once they've guessed.
    select st->>'setter' from s where g.kind = 'word'
    union
    select st->>'guesser' from s
     where g.kind = 'word' and coalesce(st->'guesses', '[]'::jsonb) <> '[]'::jsonb
    union
    -- Chess: white has moved after one move, black after two.
    select st->>'white' from s where g.kind = 'chess' and st->'moves'->>0 is not null
    union
    select st->>'black' from s where g.kind = 'chess' and st->'moves'->>1 is not null
    union
    -- The one who set it up. (Leaving a two-person game passes "host" to the other.)
    select g.host::text where g.kind in ('chess', 'trivia', 'kachuful') and cardinality(g.players) > 1
    union
    -- Imposter only lists people who joined; the rest are games from before traces.
    select p::text from s, unnest(g.players) p
     where g.kind = 'imposter'
        or (g.kind in ('ludo', 'poker', 'connect4', 'penfight') and not st ? 'joined')
        or (g.kind = 'kachuful' and not st ? 'acted')
        or (g.kind = 'chess' and not st ? 'moves')
  )
  select id::uuid from ids where id ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
$$;
revoke all on function public.admin_game_players(public.games) from public, anon, authenticated;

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
  -- The monthly round takes the weekly polls' place that week: same feature.
  union all
  select 'weekly_poll', 'Circle', x.user_id, (x.created_at at time zone 'Asia/Kolkata')::date
    from fr_answers x, t where x.created_at >= t.ts
  union all
  select 'weekly_poll', 'Circle', x.guesser, (x.created_at at time zone 'Asia/Kolkata')::date
    from fr_guesses x, t where x.created_at >= t.ts
  union all
  select 'birthday_card', 'Circle', x.author, (x.created_at at time zone 'Asia/Kolkata')::date
    from birthday_cards x, t where x.created_at >= t.ts
  union all
  select 'profile_song', 'Circle', x.id, (x.np_at at time zone 'Asia/Kolkata')::date
    from profiles x, t where x.np_at >= t.ts
  -- Games: daily. The arcade game changes every day, so all of them are one feature.
  union all
  select 'daily:arcade', 'Daily games', x.user_id, x.day
    from daily_scores x where x.day >= p_from
  union all
  select 'daily:word', 'Daily games', x.user_id, x.day from word_results x where x.day >= p_from
  union all
  select 'daily:earworm', 'Daily games', x.user_id, x.day from tune_results x where x.day >= p_from
  union all
  select 'daily:deepcut', 'Daily games', x.user_id, x.day from cut_results x where x.day >= p_from
  -- Games: with friends (online), one row per person who took part
  union all
  select 'online:' || g.kind, 'Games with friends', pl, (g.created_at at time zone 'Asia/Kolkata')::date
    from games g cross join lateral public.admin_game_players(g) pl, t where g.created_at >= t.ts
  -- Games: arcade high scores, all games together
  union all
  select 'arcade:all', 'Solo games', x.user_id, (x.updated_at at time zone 'Asia/Kolkata')::date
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

create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  d date := public.today_ist();
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'not found' using errcode = 'P0002';
  end if;

  with
  -- Each browser that has ever been signed in belongs to that person, so a
  -- phone's Safari and its home-screen app (separate storage on iPhone)
  -- count as one visitor once they've signed in on both.
  owner as (
    select anon_id, (array_agg(user_id order by created_at desc))[1] as user_id
      from public.events where user_id is not null group by anon_id
  ),
  ev as (
    select e.*, (e.created_at at time zone 'Asia/Kolkata')::date as day,
           coalesce(e.user_id, o.user_id)::text as person,
           coalesce(e.user_id::text, o.user_id::text, e.anon_id) as who
      from public.events e
      left join owner o on o.anon_id = e.anon_id
  ),
  people as (
    select p.id, p.display_name, p.username, p.created_at,
           (p.created_at at time zone 'Asia/Kolkata')::date as signup_day
      from public.profiles p
  ),
  standalone_users as (
    select distinct person::uuid as user_id from ev
     where event_name = 'app_open' and (properties->>'standalone')::boolean and person is not null
  ),
  seaters as (select distinct owner as id from public.seats),
  mutuals as (
    select distinct s.owner as id
      from public.seats s
      join public.seats r on r.owner = s.guest and r.guest = s.owner
  ),
  active as (
    select day, user_id from public.user_days
  ),
  cohorts as (
    select p.signup_day as day, count(*) as signed_up,
           count(*) filter (where exists (select 1 from active a where a.user_id = p.id and a.day = p.signup_day + 1)) as d1,
           count(*) filter (where exists (select 1 from active a where a.user_id = p.id and a.day = p.signup_day + 7)) as d7,
           count(*) filter (where exists (select 1 from active a where a.user_id = p.id and a.day = p.signup_day + 14)) as d14
      from people p
     where p.signup_day >= d - 30
     group by p.signup_day
  ),
  days as (select generate_series(d - 29, d, interval '1 day')::date as day),
  -- Everyone by the day they first turned up: the first visit or the sign-up,
  -- whichever came first (so people who had joined before tracking aren't new).
  tracked as (select min(day) as since from ev),
  firsts as (select who, min(day) as day, max(person)::uuid as uid from ev group by who),
  arrived as (
    select least(f.day, p.signup_day) as day, p.id as uid
      from firsts f left join people p on p.id = f.uid
    union all
    select p.signup_day, p.id from people p
     where not exists (select 1 from firsts f where f.uid = p.id)
  ),
  steps as (
    select x.k, x.a, x.b,
           count(ar.day) as arrived,
           count(ar.uid) as signed_up,
           count(ar.uid) filter (where ar.uid in (select id from seaters)) as seated,
           count(ar.uid) filter (where ar.uid in (select id from mutuals)) as mutual,
           count(ar.uid) filter (where ar.uid in (select user_id from standalone_users)) as home_screen
      from (select 'now' as k, greatest(d - 28, t.since) as a, d - 1 as b from tracked t
            union all
            -- Only when the whole earlier period was tracked.
            select 'prev', d - 56, d - 29 from tracked t where t.since <= d - 56) x
      left join arrived ar on ar.day between x.a and x.b
     group by x.k, x.a, x.b
  )
  select jsonb_build_object(
    'generated_at', now(),
    'cards', jsonb_build_object(
      'visitors', (select count(distinct who) from ev),
      'signups', (select count(*) from people),
      'home_screen_users', (select count(distinct who) from ev
                             where event_name = 'app_open' and (properties->>'standalone')::boolean),
      'mutual_users', (select count(*) from mutuals),
      'active_today', (select count(distinct user_id) from active where day = d),
      'active_7d', (select count(distinct user_id) from active where day > d - 7)
    ),
    'funnel', jsonb_build_array(
      jsonb_build_object('step', 'Visited', 'n', (select count(distinct who) from ev)),
      jsonb_build_object('step', 'Signed up', 'n', (select count(*) from people)),
      jsonb_build_object('step', 'Seated ≥1 person', 'n', (select count(*) from seaters s join people p on p.id = s.id)),
      jsonb_build_object('step', 'Got ≥1 mutual seat', 'n', (select count(*) from mutuals m join people p on p.id = m.id)),
      jsonb_build_object('step', 'Opened from home screen', 'n', (select count(*) from standalone_users u join people p on p.id = u.user_id))
    ),
    -- The same steps for one group of people: whoever was new in the last 28 days.
    'funnel_new', (select jsonb_object_agg(k, jsonb_build_object(
        'from', a, 'to', b, 'arrived', arrived, 'signed_up', signed_up,
        'seated', seated, 'mutual', mutual, 'home_screen', home_screen)) from steps),
    'retention', coalesce((
      select jsonb_agg(jsonb_build_object(
               'day', c.day, 'signed_up', c.signed_up,
               'd1', case when c.day + 1 <= d then c.d1 end,
               'd7', case when c.day + 7 <= d then c.d7 end,
               'd14', case when c.day + 14 <= d then c.d14 end)
             order by c.day desc)
        from cohorts c), '[]'::jsonb),
    'features_7d', jsonb_build_object(
      'quizzes', (select count(*) from ev where event_name = 'quiz_completed' and day > d - 7),
      'quizzes_started', (select count(*) from ev where event_name = 'quiz_started' and day > d - 7),
      'blinks', (select count(*) from ev where event_name = 'blink_sent' and day > d - 7),
      'posts', (select count(*) from ev where event_name = 'post_created' and day > d - 7),
      'games', (select count(*) from ev where event_name = 'game_started' and day > d - 7),
      'leaderboard_views', (select count(*) from ev where event_name = 'leaderboard_viewed' and day > d - 7),
      'seats', (select count(*) from ev where event_name = 'seat_added' and day > d - 7),
      'mutual_seats', (select count(*) from ev where event_name = 'mutual_seat' and day > d - 7),
      'installs', (select count(*) from ev where event_name = 'pwa_installed' and day > d - 7),
      'drops', (select count(*) from public.drops where day > d - 7),
      'messages', (select count(*) from public.messages
                    where (created_at at time zone 'Asia/Kolkata')::date > d - 7)
                + (select count(*) from public.group_messages
                    where (created_at at time zone 'Asia/Kolkata')::date > d - 7)
    ),
    -- The three numbers to watch each week (this week vs the week before).
    'health', jsonb_build_object(
      'wau', (select count(distinct user_id) from active where day between d - 7 and d - 1),
      'wau_prev', (select count(distinct user_id) from active where day between d - 14 and d - 8),
      -- Average people active a day ÷ people active that week (complete days only).
      'stickiness', (select round(avg(n)::numeric / nullif(max(w), 0), 3) from (
          select (select count(*) from active a where a.day = x.day) as n,
                 (select count(distinct user_id) from active where day between d - 7 and d - 1) as w
            from generate_series(d - 7, d - 1, interval '1 day') as x(day)) s),
      'stickiness_prev', (select round(avg(n)::numeric / nullif(max(w), 0), 3) from (
          select (select count(*) from active a where a.day = x.day) as n,
                 (select count(distinct user_id) from active where day between d - 14 and d - 8) as w
            from generate_series(d - 14, d - 8, interval '1 day') as x(day)) s),
      -- Week-1 retention: signed up 8-14 days ago, active at least once on days 1-7.
      'week1', (select jsonb_build_object('of', count(*),
                  'returned', count(*) filter (where exists (
                     select 1 from active a where a.user_id = p.id
                        and a.day between p.signup_day + 1 and p.signup_day + 7)))
                  from people p where p.signup_day between d - 14 and d - 8),
      'week1_prev', (select jsonb_build_object('of', count(*),
                  'returned', count(*) filter (where exists (
                     select 1 from active a where a.user_id = p.id
                        and a.day between p.signup_day + 1 and p.signup_day + 7)))
                  from people p where p.signup_day between d - 21 and d - 15)
    ),
    'games_7d', coalesce((
      select jsonb_object_agg(g, n) from (
        select coalesce(properties->>'game', 'other') as g, count(*) as n
          from ev where event_name = 'game_started' and day > d - 7 group by 1
      ) x), '{}'::jsonb),
    'daily', (
      select jsonb_agg(jsonb_build_object(
               'day', ds.day,
               'signups', (select count(*) from people p where p.signup_day = ds.day),
               'active', (select count(*) from active a where a.day = ds.day),
               'visitors', (select count(distinct who) from ev where ev.day = ds.day))
             order by ds.day)
        from days ds),
    'recent', coalesce((
      select jsonb_agg(x order by x.created_at desc) from (
        select p.display_name as name, p.username, p.created_at,
               (select count(*) from public.seats s where s.owner = p.id) as seats,
               exists (select 1 from standalone_users u where u.user_id = p.id) as home_screen
          from people p
         order by p.created_at desc
         limit 20
      ) x), '[]'::jsonb)
  ) into result;
  return result;
end $$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
