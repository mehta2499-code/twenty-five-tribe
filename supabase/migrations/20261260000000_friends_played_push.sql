-- =====================================================================
-- 1. "3 of your 25 played today's game": the moment a third mutual friend
--    finishes a try of today's daily game, anyone who hasn't played it yet
--    gets one push (at most one a day, 8 AM to 11 PM India time).
-- 2. Weekly polls "Picked you": most votes first.
-- =====================================================================

create table if not exists public.daily_friend_nudge (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.daily_friend_nudge enable row level security;
-- No policies: only the trigger below reads or writes it.

create or replace function public.on_daily_friends_played() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  d date := public.game_day();
  t time := (now() at time zone 'Asia/Kolkata')::time;
  f record;
  names text[];
  n int;
  body text;
begin
  -- Only today's game, only the first finished try, only waking hours.
  if new.day <> d
     or not exists (select 1 from unnest(new.tries) x where x >= 0)
     or exists (select 1 from unnest(coalesce(old.tries, '{}')) x where x >= 0)
     or t < '08:00' or t >= '23:00' then
    return new;
  end if;

  -- Each mutual friend of the player who hasn't played today, not nudged yet.
  for f in
    select s.guest as id
      from public.seats s
     where s.owner = new.user_id
       and public.is_friend(new.user_id, s.guest)
       and not exists (select 1 from public.daily_scores ds where ds.user_id = s.guest and ds.day = d)
       and not exists (select 1 from public.daily_friend_nudge z where z.user_id = s.guest and z.day = d)
  loop
    -- Their mutual friends who have finished a try today, latest first.
    select array_agg(public.first_name(x.user_id) order by x.updated_at desc), count(*)
      into names, n
      from (
        select ds.user_id, ds.updated_at
          from public.daily_scores ds
          join public.seats s2 on s2.owner = f.id and s2.guest = ds.user_id
         where ds.day = d
           and exists (select 1 from unnest(ds.tries) x where x >= 0)
           and public.is_friend(f.id, ds.user_id)
      ) x;
    if coalesce(n, 0) >= 3 then
      insert into public.daily_friend_nudge (user_id, day) values (f.id, d)
        on conflict do nothing;
      body := case when n = 3
        then names[1] || ', ' || names[2] || ' and ' || names[3] || ' played today''s game.'
        else names[1] || ', ' || names[2] || ' and ' || (n - 2) || ' others played today''s game.'
      end;
      perform public.push_to(array[f.id],
        '🎮 ' || n || ' of your 25 are playing today',
        body || ' Your turn. Can you beat them?', '/app/home', 'friends-played');
    end if;
  end loop;
  return new;
exception when others then
  -- A push problem must never stop a score from saving.
  return new;
end $$;

revoke all on function public.on_daily_friends_played() from public, anon, authenticated;

drop trigger if exists daily_friends_played on public.daily_scores;
create trigger daily_friends_played after insert or update of tries on public.daily_scores
  for each row execute function public.on_daily_friends_played();

-- Weekly polls: what you were picked for, most votes first.
create or replace function public.my_poll_picks()
returns table (question text, picks int, last_at timestamptz)
language sql stable security definer set search_path = public as $$
  select question, count(*)::int, max(created_at)
    from public.poll_votes
   where target = auth.uid()
   group by question
   order by count(*) desc, max(created_at) desc
   limit 100
$$;
