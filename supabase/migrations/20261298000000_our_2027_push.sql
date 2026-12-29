-- One-off, 29 December 2026: tell everyone with notifications on that
-- "Our 2027" is open. The key means it can only go out once, and it never
-- goes out after the page has closed.
do $$
declare
  everyone uuid[];
begin
  if public.ny_year() is distinct from 2027 then return; end if;
  insert into public.one_off_pushes (key) values ('our-year:2027') on conflict (key) do nothing;
  if not found then
    raise notice 'our 2027 push: already sent';
    return;
  end if;
  select coalesce(array_agg(distinct u), '{}') into everyone
    from (select user_id as u from public.push_subscriptions
          union select user_id from public.device_push_tokens) x;
  perform public.push_to(everyone,
    '🥂 Our 2027 is open',
    'Thank someone. Promise someone something. Pick one thing for yourself.',
    '/app/new-year', 'our-year');
  raise notice 'our 2027 push: sent to % people', cardinality(everyone);
end $$;
