-- One-off announcement for Deep Cut, sent to everyone with notifications on
-- (on the web or the phone). It goes out the first time anyone saves a Deep
-- Cut result, which can only happen once the new site is live, so nobody is
-- sent to a game that isn't there yet. push_to skips people who are in the
-- app right now, and the person who played first.
create or replace function public.deep_cut_launch_push() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  ids uuid[];
begin
  insert into public.one_off_pushes (key) values ('deep-cut-launch')
  on conflict (key) do nothing;
  if not found then return null; end if;
  select coalesce(array_agg(distinct u), '{}') into ids
    from (
      select user_id as u from public.push_subscriptions
      union
      select user_id from public.device_push_tokens
    ) x
   where u <> new.user_id;
  perform public.push_to(
    ids,
    '💎 New game: Deep Cut',
    'A new daily game just dropped. Name the answer nobody else in your 25 thinks of. Be the first to try it now.',
    '/app/today/cut',
    'deep-cut-launch'
  );
  return null;
exception
  -- An announcement must never stop someone's result from saving.
  when others then return null;
end $$;
revoke all on function public.deep_cut_launch_push() from public, anon, authenticated;

drop trigger if exists cut_results_launch_push on public.cut_results;
create trigger cut_results_launch_push
  after insert on public.cut_results
  for each row execute function public.deep_cut_launch_push();
