-- =====================================================================
-- Roasts:
-- 1. One roast per person per online game, only by someone who played it,
--    and only while the game is fresh (2 hours). Reopening an old game from
--    a chat link can't roast again.
-- 2. Roasts (and Scenes game posts that turned into roasts) go away after
--    15 days.
-- =====================================================================

alter table public.posts add column if not exists roast boolean not null default false;
alter table public.posts add column if not exists roast_game uuid;
create unique index if not exists posts_one_roast_per_game
  on public.posts (author, roast_game) where roast_game is not null;

-- Can I still roast this game? (The app hides the button when not.)
create or replace function public.can_roast(p_game uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
           select 1 from public.games g
            where g.id = p_game
              and auth.uid() = any (g.players)
              and g.updated_at > now() - interval '2 hours'
         )
     and not exists (
           select 1 from public.posts p where p.author = auth.uid() and p.roast_game = p_game
         )
$$;
revoke all on function public.can_roast(uuid) from public, anon;
grant execute on function public.can_roast(uuid) to authenticated;

create or replace function public.roast_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.roast_game is null then return new; end if;
  new.roast := true;
  if not exists (select 1 from public.games g
                  where g.id = new.roast_game and new.author = any (g.players)) then
    raise exception 'You can only roast a game you played.';
  end if;
  if exists (select 1 from public.posts p
              where p.author = new.author and p.roast_game = new.roast_game) then
    raise exception 'You already roasted this game.';
  end if;
  if not exists (select 1 from public.games g
                  where g.id = new.roast_game and g.updated_at > now() - interval '2 hours') then
    raise exception 'That game ended a while ago. Roasts are for fresh wins.';
  end if;
  return new;
end $$;
drop trigger if exists posts_roast_guard on public.posts;
create trigger posts_roast_guard before insert on public.posts
  for each row execute function public.roast_guard();

-- Editing a scene never changes what it is (poll, roast…).
create or replace function public.posts_edit_guard() returns trigger
language plpgsql as $$
begin
  new.id := old.id; new.author := old.author; new.kind := old.kind;
  new.media_path := old.media_path; new.media_type := old.media_type; new.created_at := old.created_at;
  new.poll_options := old.poll_options; new.poll_multi := old.poll_multi;
  new.roast := old.roast; new.roast_game := old.roast_game;
  new.caption := btrim(new.caption);
  if new.caption is distinct from old.caption then new.edited_at := now(); else new.edited_at := old.edited_at; end if;
  return new;
end $$;

-- Every day: roasts older than 15 days, and Scenes game calls whose game
-- ended (and turned into a roast) more than 15 days ago.
create or replace function public.cleanup_roasts() returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from public.posts where roast and created_at < now() - interval '15 days';
  delete from public.posts p
   using public.post_game_calls c
   where c.post_id = p.id
     and c.result is not null
     and coalesce((c.result->>'at')::timestamptz, p.created_at) < now() - interval '15 days';
end $$;
revoke all on function public.cleanup_roasts() from public, anon, authenticated;

do $$
begin
  perform cron.schedule('25-roast-cleanup', '17 21 * * *', 'select public.cleanup_roasts()');
exception when others then
  raise notice 'pg_cron not available; old roasts stay up';
end $$;
