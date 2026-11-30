-- =====================================================================
-- The Drop stays up until the next one: a "Drop day" now runs from one
-- day's Drop time to the next day's. Until today's Drop happens you still
-- see (and can still post late to) yesterday's.
-- =====================================================================

-- The Drop that's up right now: today's once it has happened, else yesterday's.
create or replace function public.drop_day() returns date
language sql stable as $$
  select case when now() >= public.drop_at(public.today_ist())
              then public.today_ist() else public.today_ist() - 1 end
$$;

create or replace function public.drop_round()
returns table (day date, at timestamptz)
language sql stable as $$
  select public.drop_day(), public.drop_at(public.drop_day())
$$;
grant execute on function public.drop_round() to authenticated;

alter table public.drops alter column day set default public.drop_day();

drop policy if exists "drops: post today's" on public.drops;
create policy "drops: post today's" on public.drops
  for insert to authenticated
  with check (user_id = auth.uid() and day = public.drop_day() and now() >= public.drop_at(day));

drop policy if exists "drops: add a second photo today" on public.drops;
create policy "drops: add a second photo today" on public.drops
  for update to authenticated
  using (user_id = auth.uid() and day = public.drop_day())
  with check (user_id = auth.uid() and day = public.drop_day());

create or replace function public.drop_teasers()
returns table (user_id uuid, blur text, blur_2 text, two boolean, late_minutes int, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select d.user_id, d.blur, d.blur_2, d.image_path_2 is not null, d.late_minutes, d.created_at
    from public.drops d
   where d.day = public.drop_day()
     and d.user_id <> auth.uid()
     and public.is_friend(auth.uid(), d.user_id)
   order by d.created_at
$$;

create or replace function public.drop_streaks(p_users uuid[])
returns table (user_id uuid, streak int, today boolean)
language sql stable security definer set search_path = public as $$
  with u as (
    select x as id from unnest(p_users) x
     where x = auth.uid() or public.is_friend(auth.uid(), x)
  ), last as (
    select u.id,
           exists (select 1 from public.drops d where d.user_id = u.id and d.day = public.drop_day()) as posted
      from u
  )
  select l.id,
         (select count(*)::int from (
            select d.day, row_number() over (order by d.day desc) as rn
              from public.drops d
             where d.user_id = l.id
               and d.day <= public.drop_day() - (case when l.posted then 0 else 1 end)
          ) t
          where t.day = public.drop_day() - (case when l.posted then 0 else 1 end) - (t.rn - 1)::int),
         l.posted
    from last l
$$;
