-- Read-only check: did the Deep Cut announcement go out, and what did the push
-- server say? Prints to the migration log. Changes nothing.
do $$
declare
  r record;
  n int;
  m int;
begin
  select count(*), count(distinct user_id) into n, m from public.push_subscriptions;
  raise warning 'cut check: browser subs % for % people', n, m;
  select count(*), count(distinct user_id) into n, m from public.device_push_tokens;
  raise warning 'cut check: phone tokens % for % people', n, m;
  select count(*) into n from public.push_config where url is not null;
  raise warning 'cut check: push_config with url: %', n;
  for r in select key, sent_at from public.one_off_pushes order by sent_at loop
    raise warning 'cut check: one-off % at %', r.key, r.sent_at;
  end loop;
  select count(*), count(distinct user_id) into n, m from public.cut_results;
  raise warning 'cut check: cut_results % rows, % people', n, m;
  select count(*) into n from public.presence where active_at > now() - interval '1 day';
  raise warning 'cut check: presence active last day: %', n;
  for r in
    select id, status_code, left(coalesce(content, ''), 200) as content,
           left(coalesce(error_msg, ''), 200) as err, created
      from net._http_response
     where created > now() - interval '3 hours'
     order by created desc
     limit 25
  loop
    raise warning 'cut check: % at % -> % % %', r.id, r.created, r.status_code, r.content, r.err;
  end loop;
exception when others then
  raise warning 'cut check failed: %', sqlerrm;
end $$;
