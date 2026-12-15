-- Deep Cut, the fourth daily game: five open prompts a day ("Name a Shah Rukh
-- Khan movie"), 20 seconds each, the same for everyone. Rarer answers score
-- more: common 10, rare 40, epic 70. An answer nobody else in your mutual 25
-- gave for the same prompt adds 30 ("One of 25"), worked out here so it
-- can't be faked. It counts in the daily boards, gems and the season race.

-- picks: the matched answer's id for each prompt, '' when none.
-- base: the tier points the app worked out (at most 70 a prompt).
create table if not exists public.cut_results (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  picks text[] not null
    check (cardinality(picks) between 1 and 5 and char_length(array_to_string(picks, '|')) <= 400),
  base int not null check (base between 0 and 350),
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.cut_results enable row level security;
grant select on public.cut_results to authenticated;
drop policy if exists "cuts: you and your mutual 25" on public.cut_results;
create policy "cuts: you and your mutual 25" on public.cut_results
  for select to authenticated using (user_id = auth.uid() or public.is_friend(auth.uid(), user_id));

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'cut_results'
  ) then
    alter publication supabase_realtime add table public.cut_results;
  end if;
end $$;

-- Answers the game didn't recognise, so the answer lists can grow. Friends
-- never see yours; you get them in your data download.
create table if not exists public.cut_misses (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  idx int not null check (idx between 0 and 4),
  answer text not null check (char_length(answer) between 1 and 80),
  created_at timestamptz not null default now()
);
create index if not exists cut_misses_day on public.cut_misses (day, idx);
alter table public.cut_misses enable row level security;
revoke all on public.cut_misses from anon, authenticated;

-- Save today's (or yesterday's, just after the switch) result, once.
-- p_misses: unrecognised answers as "index|text".
create or replace function public.save_cut(p_day date, p_picks text[], p_base int, p_misses text[] default '{}')
returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  n int := 0;
  m text;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  if p_day not between public.game_day() - 1 and public.game_day() then
    raise exception 'That day is over.';
  end if;
  -- At most 70 points for each answer actually given.
  if p_base > 70 * (select count(*) from unnest(p_picks) x where x <> '') then
    raise exception 'That score doesn''t add up.';
  end if;
  insert into public.cut_results (user_id, day, picks, base)
  values (me, p_day, p_picks, p_base)
  on conflict (user_id, day) do nothing;
  if not found then return; end if;
  foreach m in array coalesce(p_misses, '{}') loop
    exit when n >= 25;
    if m ~ '^[0-4]\|.' and btrim(substr(m, 3)) <> '' then
      insert into public.cut_misses (user_id, day, idx, answer)
      values (me, p_day, substr(m, 1, 1)::int, left(btrim(substr(m, 3)), 80));
      n := n + 1;
    end if;
  end loop;
end $$;
revoke all on function public.save_cut(date, text[], int, text[]) from public, anon;
grant execute on function public.save_cut(date, text[], int, text[]) to authenticated;

-- ---------- Points ----------
-- One person's Deep Cut score for a day: base + 30 per answer none of their
-- mutual 25 gave for the same prompt.
create or replace function public.cut_score(p_user uuid, p_day date) returns int
language sql stable security definer set search_path = public as $$
  select r.base + 30 * (
    select count(*)::int
      from unnest(r.picks) with ordinality as p(k, i)
     where p.k <> ''
       and not exists (
         select 1 from public.cut_results o
          where o.day = r.day and o.user_id <> r.user_id
            and o.picks[p.i] = p.k
            and public.is_friend(r.user_id, o.user_id)
       )
  )
  from public.cut_results r
  where r.user_id = p_user and r.day = p_day
$$;
revoke all on function public.cut_score(uuid, date) from public, anon, authenticated;

-- Scores for you and your 25 (the bonus depends on who's in whose 25).
create or replace function public.my_cut_scores(p_day date)
returns table (user_id uuid, score int)
language sql stable security definer set search_path = public as $$
  select r.user_id, public.cut_score(r.user_id, r.day)
    from public.cut_results r
   where r.day = p_day
     and (r.user_id = auth.uid() or public.is_friend(auth.uid(), r.user_id))
$$;
revoke all on function public.my_cut_scores(date) from public, anon;
grant execute on function public.my_cut_scores(date) to authenticated;

-- The same fair points as before (each day and game ranked across everyone),
-- now with Deep Cut: a higher score is better; no answers at all is a miss.
create or replace function public.game_points(p_from date, p_to date)
returns table (user_id uuid, day date, kind text, points int)
language sql stable security definer set search_path = public as $$
  -- Today's game: higher best try is better.
  with g as (
    select d.user_id, d.day, (select max(t) from unnest(d.tries) t where t >= 0) as s
      from public.daily_scores d
     where d.day between p_from and p_to
  ),
  g2 as (select * from g where s is not null),
  -- Word Up: fewer guesses is better; 7 = didn't solve it.
  w as (
    select x.user_id, x.day, -x.guesses as s, x.guesses > 6 as miss
      from public.word_results x where x.day between p_from and p_to
  ),
  -- Name That Tune: fewer skips is better; no answer = didn't name it.
  t as (
    select x.user_id, x.day, -coalesce(x.stage, 0) as s, x.ms is null as miss
      from public.tune_results x where x.day between p_from and p_to
  ),
  -- Deep Cut.
  c as (
    select x.user_id, x.day, public.cut_score(x.user_id, x.day) as s,
           not exists (select 1 from unnest(x.picks) p where p <> '') as miss
      from public.cut_results x where x.day between p_from and p_to
  ),
  scored as (
    select user_id, day, 'daily'::text as kind, s, false as miss from g2
    union all select user_id, day, 'word', s, miss from w
    union all select user_id, day, 'tune', s, miss from t
    union all select user_id, day, 'cut', s, miss from c
  ),
  ranked as (
    select user_id, day, kind, miss,
           count(*) over (partition by day, kind) as n,
           -- players strictly below you
           (rank() over (partition by day, kind order by s)) - 1 as below,
           -- others tied with you
           (count(*) over (partition by day, kind, s)) - 1 as tied
      from scored
  )
  select user_id, day, kind,
         case
           when miss then 2
           when n <= 1 then 10
           else 2 + round(8 * (below + tied / 2.0) / (n - 1))::int
         end
    from ranked
$$;
revoke all on function public.game_points(date, date) from public, anon, authenticated;

-- Season race: since Season 2 only the daily games count, and Deep Cut is one.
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
     and (gp.kind in ('daily', 'cut') or public.season_of(gp.day) < 2)
   group by gp.user_id
$$;
revoke all on function public.circle_points(uuid, date, date) from public, anon, authenticated;

-- ---------- Admin "What people use" ----------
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
  union all
  select 'daily:deepcut', 'Daily games', x.user_id, x.day from cut_results x where x.day >= p_from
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

-- ---------- Download my data ----------
create or replace function public.export_my_data() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  out jsonb := jsonb_build_object('exported_at', now(), 'user_id', me);
  part jsonb;
  src record;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  for src in
    select * from (values
      ('profile', 'profiles', 'id', null),
      ('vibe_check', 'vibe_answers', 'user_id', null),
      ('privacy_consents', 'privacy_consents', 'user_id', null),
      ('nominee', 'nominees', 'user_id', null),
      ('friendships_sent', 'friendships', 'requester', null),
      ('friendships_received', 'friendships', 'addressee', null),
      ('seats_you_gave', 'seats', 'owner', null),
      ('seats_you_have', 'seats', 'guest', null),
      ('messages_sent', 'messages', 'sender', null),
      ('group_messages_sent', 'group_messages', 'sender', null),
      ('groups_created', 'groups', 'created_by', null),
      ('group_memberships', 'group_members', 'user_id', null),
      ('reactions', 'reactions', 'user_id', null),
      ('snaps_sent', 'snaps', 'sender', null),
      ('posts', 'posts', 'author', null),
      ('post_comments', 'post_comments', 'author', null),
      ('post_likes', 'post_likes', 'user_id', null),
      ('post_poll_votes', 'post_poll_votes', 'user_id', null),
      ('group_poll_votes', 'group_poll_votes', 'user_id', null),
      ('drops', 'drops', 'user_id', null),
      ('drop_comments', 'drop_comments', 'author', null),
      ('drop_likes', 'drop_likes', 'user_id', null),
      ('daily_thoughts', 'daily_thoughts', 'user_id', null),
      ('birthday_cards_written', 'birthday_cards', 'author', null),
      ('weekly_poll_votes', 'poll_votes', 'voter', null),
      ('poll_questions_asked', 'poll_asks', 'asker', 'answer'),
      ('poll_reveals_bought', 'poll_reveals', 'user_id', null),
      ('games_hosted', 'games', 'host', null),
      ('game_scores', 'game_scores', 'user_id', null),
      ('daily_scores', 'daily_scores', 'user_id', null),
      ('word_results', 'word_results', 'user_id', null),
      ('tune_results', 'tune_results', 'user_id', null),
      ('deep_cut_results', 'cut_results', 'user_id', null),
      ('deep_cut_unmatched', 'cut_misses', 'user_id', null),
      ('sec25_scores', 'sec25_scores', 'user_id', null),
      ('songs_heard', 'ear_heard', 'user_id', null),
      ('quizzes_taken', 'quiz_attempts', 'guesser', null),
      ('season_wins', 'season_winners', 'user_id', null),
      ('bows_given', 'season_bows', 'fan', null),
      ('gems', 'gem_ledger', 'user_id', null),
      ('blocked', 'blocks', 'blocker', null),
      ('reports_made', 'reports', 'reporter', null),
      ('notifications', 'notifications', 'user_id', null),
      ('app_usage_events', 'events', 'user_id', null),
      ('active_days', 'user_days', 'user_id', null),
      ('devices', 'device_push_tokens', 'user_id', 'token')
    ) as t(label, tbl, col, hide)
  loop
    if to_regclass('public.' || src.tbl) is null then continue; end if;
    execute format(
      'select coalesce(jsonb_agg(to_jsonb(t) - coalesce(%L, '''')), ''[]''::jsonb) from public.%I t where t.%I = $1',
      src.hide, src.tbl, src.col)
      into part using me;
    out := out || jsonb_build_object(src.label, part);
  end loop;
  return out;
end $$;
revoke all on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
