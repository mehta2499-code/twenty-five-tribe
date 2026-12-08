-- Temporary read-only check (fails on purpose to print results; removed right after).
do $$
declare
  msg text := '';
  r record;
begin
  select msg || format('devices=%s people=%s; ', count(*), count(distinct user_id)) into msg from public.push_subscriptions;
  select msg || format('config_url=%s; ', count(*) filter (where url is not null)) into msg from public.push_config;
  select msg || format('active_now=%s; ', count(*)) into msg from public.presence where active_at > now() - interval '45 seconds';
  select msg || format('sent_flag=%s; ', coalesce(max(sent_at)::text, 'none')) into msg from public.one_off_pushes;
  for r in
    select id, status_code, left(coalesce(content, ''), 160) c, left(coalesce(error_msg, ''), 160) e, created
      from net._http_response
     where created > now() - interval '3 hours'
     order by created desc limit 12
  loop
    msg := msg || format(' | %s %s %s %s %s', r.id, to_char(r.created at time zone 'UTC', 'HH24:MI:SS'), r.status_code, r.c, r.e);
  end loop;
  raise exception 'PUSHCHECK %', msg;
end $$;
