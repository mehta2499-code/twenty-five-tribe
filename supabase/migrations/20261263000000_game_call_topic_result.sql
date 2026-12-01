-- =====================================================================
-- Game calls in Scenes: Trivia remembers the topic the poster picked, and
-- when the game ends the post records who won (it then reads as a roast).
-- =====================================================================
alter table public.post_game_calls add column if not exists pack text check (char_length(pack) <= 60);
alter table public.post_game_calls add column if not exists result jsonb;

-- Any player reports the result once the game is over (first report sticks).
-- Winner and losers must all be players of that game.
create or replace function public.report_game_call_result(p_game uuid, p_winner uuid, p_losers uuid[])
returns void
language plpgsql security definer set search_path = public as $$
declare
  g public.games;
begin
  select * into g from public.games where id = p_game;
  if g.id is null or not (auth.uid() = any (g.players)) then return; end if;
  if not (p_winner = any (g.players)) or p_winner = any (p_losers)
     or coalesce(cardinality(p_losers), 0) = 0
     or not (p_losers <@ g.players) then
    return;
  end if;
  update public.post_game_calls
     set result = jsonb_build_object('winner', p_winner, 'losers', to_jsonb(p_losers), 'at', now())
   where game_id = p_game and result is null;
end $$;
revoke all on function public.report_game_call_result(uuid, uuid, uuid[]) from public, anon;
grant execute on function public.report_game_call_result(uuid, uuid, uuid[]) to authenticated;
