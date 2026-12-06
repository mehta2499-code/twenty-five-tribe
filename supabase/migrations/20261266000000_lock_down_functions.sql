-- =====================================================================
-- Security audit fixes.
-- 1. Database functions were callable by anyone with the public app key,
--    even signed out. Most check who's asking, but notify() didn't: anyone
--    could send a fake "Abhijeet commented…" notification and push to any
--    user. Now: signed-out visitors can call only the 3 functions they need,
--    and internal helpers (notify, push_to, cron jobs…) only run from
--    inside the database.
-- 2. Any group member could make themselves the group's creator, then
--    remove everyone or delete the group. The creator can't change now.
-- =====================================================================

-- ---------- 1. Who can call database functions ----------
do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p
     where p.pronamespace = 'public'::regnamespace
       and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $$;

-- Signed out: someone's invite card, analytics, and the push server
-- forgetting dead devices (checked with its secret).
grant execute on function public.public_card(text) to anon;
grant execute on function public.track_event(text, text, jsonb) to anon;
grant execute on function public.remove_dead_push(text, text[]) to anon;

-- Only used inside the database (triggers, cron, other functions).
do $$
declare
  n text;
  f regprocedure;
begin
  foreach n in array array[
    'notify', 'notify_beaten', 'notify_mutuals', 'push_to', 'push_daily', 'push_drop_streaks',
    'set_push_config', 'award_seasons', 'cleanup_roasts', 'note_active_day', 'post_tagged',
    'top_friends', 'first_name', 'is_blocked', 'is_admin', 'seats_taken', 'share_targets',
    'signed_card', 'has_passed_quiz', 'game_winner', 'circle_points', 'game_points',
    'word_points', 'week_extra', 'lifetime_scores', 'trivia_board', 'trivia_winners',
    'trivia_week_topics', 'season_start', 'msg_preview', 'daily_label', 'daily_game_name',
    'daily_score_text', 'admin_retention_flags', 'start_sec25_try', 'finish_sec25_try'
  ]
  loop
    for f in select p.oid::regprocedure from pg_proc p
              where p.pronamespace = 'public'::regnamespace and p.proname = n
    loop
      execute format('revoke execute on function %s from authenticated', f);
    end loop;
  end loop;
end $$;

-- New functions start locked to signed-in users too.
do $$
begin
  alter default privileges in schema public revoke execute on functions from public, anon;
exception when others then
  raise notice 'could not change default privileges: %', sqlerrm;
end $$;

-- ---------- 2. Groups: the creator never changes ----------
create or replace function public.groups_edit_guard() returns trigger
language plpgsql as $$
begin
  new.id := old.id;
  new.created_by := old.created_by;
  new.created_at := old.created_at;
  return new;
end $$;
drop trigger if exists groups_edit_guard on public.groups;
create trigger groups_edit_guard before update on public.groups
  for each row execute function public.groups_edit_guard();
