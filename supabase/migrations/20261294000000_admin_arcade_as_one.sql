-- Admin panel, "What people use": the daily arcade game counts as one feature,
-- not one per game (which game it is changes every day). Merged here and not in
-- the app, so someone who played three of them is still one person.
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
  -- Games: with friends (online), one row per player
  union all
  select 'online:' || g.kind, 'Games with friends', pl, (g.created_at at time zone 'Asia/Kolkata')::date
    from games g cross join lateral unnest(g.players) pl, t where g.created_at >= t.ts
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
