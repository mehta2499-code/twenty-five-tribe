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
  for r in select created_at from public.cut_results order by created_at loop
    out := out || format('cut at %s; ', r.created_at);
  end loop;
  select count(*) into n from public.presence where active_at > timestamptz '2026-12-15 16:41:45+00' and active_at < timestamptz '2026-12-15 16:44:00+00';
  out := out || format('present around then %s; ', n);
  begin
    for r in
      select id, status_code, left(coalesce(content, ''), 300) as content,
             left(coalesce(error_msg, ''), 160) as err, created
        from net._http_response
       where created between timestamptz '2026-12-15 16:40:00+00' and timestamptz '2026-12-15 16:47:00+00'
       order by created
       limit 20
    loop
      out := out || format(E'\n  http %s %s -> %s %s %s', r.id, r.created, r.status_code, r.content, r.err);
    end loop;
  exception when others then
    out := out || 'http log unreadable: ' || sqlerrm;
  end;
  raise exception 'DIAG: %', out;
end $$;
