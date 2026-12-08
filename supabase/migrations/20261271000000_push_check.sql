-- Read-only check: did the gems announcement reach the push server?
-- Prints counts and the push server's reply to the migration log. Changes nothing.
do $$
declare
  r record;
  n_subs int;
  n_users int;
begin
  select count(*), count(distinct user_id) into n_subs, n_users from public.push_subscriptions;
  raise warning 'push check: % devices for % people', n_subs, n_users;
  select count(*) into n_subs from public.push_config where url is not null;
  raise warning 'push check: push_config rows with url: %', n_subs;
  for r in
    select id, status_code, left(coalesce(content, ''), 200) as content, left(coalesce(error_msg, ''), 200) as err, created
      from net._http_response
     where created > timestamptz '2026-12-08 06:30:00+00' and created < timestamptz '2026-12-08 06:50:00+00'
     order by created
  loop
    raise warning 'push check: % at % -> % % %', r.id, r.created, r.status_code, r.content, r.err;
  end loop;
exception when others then
  raise warning 'push check failed: %', sqlerrm;
end $$;
