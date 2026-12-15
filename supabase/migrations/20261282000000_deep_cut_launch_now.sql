-- Deep Cut is live and already being played, so send the launch
-- announcement now instead of waiting for the next result. Sent once: if the
-- trigger already sent it, this does nothing.
do $$
declare
  ids uuid[];
begin
  if not exists (select 1 from public.cut_results) then return; end if;
  insert into public.one_off_pushes (key) values ('deep-cut-launch')
  on conflict (key) do nothing;
  if not found then return; end if;
  select coalesce(array_agg(distinct u), '{}') into ids
    from (
      select user_id as u from public.push_subscriptions
      union
      select user_id from public.device_push_tokens
    ) x
   where u not in (select user_id from public.cut_results);
  perform public.push_to(
    ids,
    '💎 New game: Deep Cut',
    'A new daily game just dropped. Name the answer nobody else in your 25 thinks of. Be the first to try it now.',
    '/app/today/cut',
    'deep-cut-launch'
  );
end $$;
