-- =====================================================================
-- Fair daily-game points (same for everyone, whatever the table size).
--
-- Before: points came from your place among the people at YOUR table
-- (10, 8, 6, 5, 4, then 2). So two people saw different points for the same
-- friend, and a full table of 25 earned less than a table of 2.
--
-- Now: each day, each game, you're compared with EVERYONE on 25 who played
-- it: points = 2 + 8 x (share of the other players you beat; a tie counts
-- half). From 10 (beat everyone) down to 2 (just for playing). If you're
-- the only one who played, 10. Didn't solve Word Up / didn't name the tune:
-- 2. The same number shows wherever you appear, and the season title uses it.
-- =====================================================================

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
  scored as (
    select user_id, day, 'daily'::text as kind, s, false as miss from g2
    union all select user_id, day, 'word', s, miss from w
    union all select user_id, day, 'tune', s, miss from t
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

-- Your points and your mutual 25's, for the leaderboards in the app.
create or replace function public.my_points(p_from date, p_to date)
returns table (user_id uuid, day date, kind text, points int)
language sql stable security definer set search_path = public as $$
  select gp.user_id, gp.day, gp.kind, gp.points
    from public.game_points(p_from, p_to) gp
   where gp.user_id = auth.uid() or public.is_friend(auth.uid(), gp.user_id)
$$;
revoke all on function public.my_points(date, date) from public, anon;
grant execute on function public.my_points(date, date) to authenticated;

-- Season titles: the same fair points, summed for one person's circle.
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
   group by gp.user_id
$$;
revoke all on function public.circle_points(uuid, date, date) from public, anon, authenticated;
