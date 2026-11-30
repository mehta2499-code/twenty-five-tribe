-- =====================================================================
-- Game calls in Scenes: "Who's up for Ludo? 2 spots". Anyone who can see the
-- scene taps Join; once people are in, the poster starts the game with them.
-- =====================================================================

create table if not exists public.post_game_calls (
  post_id uuid primary key references public.posts (id) on delete cascade,
  kind text not null check (kind in ('trivia', 'ludo', 'connect4', 'chess', 'penfight')),
  spots int not null check (spots between 1 and 5),
  game_id uuid,
  created_at timestamptz not null default now()
);
alter table public.post_game_calls enable row level security;
grant select, insert on public.post_game_calls to authenticated;

drop policy if exists "game calls: see on scenes you can see" on public.post_game_calls;
create policy "game calls: see on scenes you can see" on public.post_game_calls
  for select to authenticated using (public.can_see_post(post_id));
drop policy if exists "game calls: on your own scene" on public.post_game_calls;
create policy "game calls: on your own scene" on public.post_game_calls
  for insert to authenticated with check (
    game_id is null
    and exists (select 1 from public.posts p where p.id = post_id and p.author = auth.uid())
  );

create table if not exists public.post_game_joins (
  post_id uuid not null references public.post_game_calls (post_id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
alter table public.post_game_joins enable row level security;
grant select, insert, delete on public.post_game_joins to authenticated;

drop policy if exists "game joins: see on scenes you can see" on public.post_game_joins;
create policy "game joins: see on scenes you can see" on public.post_game_joins
  for select to authenticated using (public.can_see_post(post_id));
drop policy if exists "game joins: join" on public.post_game_joins;
create policy "game joins: join" on public.post_game_joins
  for insert to authenticated with check (user_id = auth.uid() and public.can_see_post(post_id));
drop policy if exists "game joins: leave before it starts" on public.post_game_joins;
create policy "game joins: leave before it starts" on public.post_game_joins
  for delete to authenticated using (
    user_id = auth.uid()
    and exists (select 1 from public.post_game_calls c where c.post_id = post_game_joins.post_id and c.game_id is null)
  );

-- Joining: not your own call, not after it started, not when full, not after
-- 12 hours. The poster gets a push.
create or replace function public.game_join_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  c public.post_game_calls;
  author uuid;
  n int;
  game text;
begin
  select * into c from public.post_game_calls where post_id = new.post_id for update;
  select p.author into author from public.posts p where p.id = new.post_id;
  if c.post_id is null then raise exception 'That game call is gone.'; end if;
  if author = new.user_id then raise exception 'It''s your own game.'; end if;
  if c.game_id is not null then raise exception 'That game already started.'; end if;
  if c.created_at < now() - interval '12 hours' then raise exception 'That game call has ended.'; end if;
  if public.is_blocked(author, new.user_id) then raise exception 'You can''t join this game.'; end if;
  select count(*) into n from public.post_game_joins where post_id = new.post_id;
  if n >= c.spots then raise exception 'It''s full. Catch the next one!'; end if;
  game := case c.kind when 'trivia' then 'Trivia' when 'ludo' then 'Ludo'
            when 'connect4' then 'Connect 4' when 'chess' then 'Chess' else 'Pen fight' end;
  begin
    perform public.push_to(array[author],
      case when n + 1 >= c.spots
        then '🎮 Your ' || game || ' is full. Start it!'
        else '🎮 ' || public.first_name(new.user_id) || ' is in for ' || game end,
      public.first_name(new.user_id) || ' joined. ' || (n + 1) || ' of ' || c.spots
        || ' spot' || case when c.spots = 1 then '' else 's' end || ' filled.',
      '/app/feed', 'call-' || new.post_id);
  exception when others then null;
  end;
  return new;
end $$;
drop trigger if exists game_join_guard on public.post_game_joins;
create trigger game_join_guard before insert on public.post_game_joins
  for each row execute function public.game_join_guard();

-- The poster started the game: remember it, so the people who joined can open it.
create or replace function public.start_game_call(p_post uuid, p_game uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.posts where id = p_post and author = auth.uid()) then
    raise exception 'Only the person who posted it can start it.';
  end if;
  if not exists (select 1 from public.games where id = p_game and host = auth.uid()) then
    raise exception 'That game doesn''t exist.';
  end if;
  update public.post_game_calls set game_id = p_game where post_id = p_post and game_id is null;
end $$;
revoke all on function public.start_game_call(uuid, uuid) from public, anon;
grant execute on function public.start_game_call(uuid, uuid) to authenticated;

do $$
declare t text;
begin
  foreach t in array array['post_game_calls', 'post_game_joins']
  loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
exception when others then
  raise notice 'realtime publication not available: %', sqlerrm;
end $$;
