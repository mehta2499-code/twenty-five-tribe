-- =====================================================================
-- "Bow to the champion": when a season ends, everyone sees who won it in
-- their 25 and can bow. The champion gets a push and sees how many bowed.
-- =====================================================================
create table if not exists public.season_bows (
  season int not null,
  champion uuid not null references public.profiles (id) on delete cascade,
  fan uuid not null references public.profiles (id) on delete cascade,
  at timestamptz not null default now(),
  primary key (season, champion, fan)
);
create index if not exists season_bows_champion_idx on public.season_bows (champion, season);
alter table public.season_bows enable row level security;
grant select, insert on public.season_bows to authenticated;

-- See bows you gave, and bows to you.
drop policy if exists "season bows: yours" on public.season_bows;
create policy "season bows: yours" on public.season_bows
  for select to authenticated using (fan = auth.uid() or champion = auth.uid());

-- Bow only to a real champion of that season who's in your 25 (not yourself).
drop policy if exists "season bows: bow to your 25's champion" on public.season_bows;
create policy "season bows: bow to your 25's champion" on public.season_bows
  for insert to authenticated with check (
    fan = auth.uid()
    and champion <> auth.uid()
    and exists (select 1 from public.season_winners w where w.season = season_bows.season and w.user_id = champion)
    and public.is_friend(auth.uid(), champion)
  );

-- Tell the champion (one notification per season that updates, not a pile).
create or replace function public.season_bow_push() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  who text;
  n int;
begin
  select display_name into who from public.profiles where id = new.fan;
  select count(*) into n from public.season_bows where season = new.season and champion = new.champion;
  perform public.push_to(
    array[new.champion],
    '🙇 ' || coalesce(split_part(who, ' ', 1), 'Someone') || ' bowed to you',
    case when n > 1 then n || ' of your 25 have bowed to the Season ' || new.season || ' champion.'
         else 'Season ' || new.season || ' champion. Your 25 knows it.' end,
    '/app/games',
    'bows-' || new.season);
  return new;
exception when others then
  return new;
end $$;
revoke all on function public.season_bow_push() from public, anon, authenticated;

drop trigger if exists season_bow_push on public.season_bows;
create trigger season_bow_push after insert on public.season_bows
  for each row execute function public.season_bow_push();
