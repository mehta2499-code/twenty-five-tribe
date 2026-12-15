-- Read-only diagnostic: fails on purpose so its findings show in the
-- migration log. Changes nothing; removed again right after.
do $$
declare
  r record;
  n int;
  m int;
  out text := '';
begin
  select count(*), count(distinct user_id) into n, m from public.push_subscriptions;
  out := out || format('web subs %s/%s people; ', n, m);
  select count(*), count(distinct user_id) into n, m from public.device_push_tokens;
  out := out || format('phone tokens %s/%s people; ', n, m);
  select count(*) into n from public.push_config where url is not null;
  out := out || format('config with url %s; ', n);
  for r in select key, sent_at from public.one_off_pushes order by sent_at loop
    out := out || format('one-off %s at %s; ', r.key, r.sent_at);
  end loop;
  select count(*), count(distinct user_id) into n, m from public.cut_results;
  out := out || format('cut_results %s rows/%s people; ', n, m);
  begin
    for r in
      select id, status_code, left(coalesce(content, ''), 160) as content,
             left(coalesce(error_msg, ''), 160) as err, created
        from net._http_response
       where created > now() - interval '4 hours'
       order by created desc
       limit 12
    loop
      out := out || format(E'\n  http %s %s -> %s %s %s', r.id, r.created, r.status_code, r.content, r.err);
    end loop;
  exception when others then
    out := out || 'http log unreadable: ' || sqlerrm;
  end;
  raise exception 'DIAG: %', out;
end $$;
