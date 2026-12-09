-- =====================================================================
-- Push notifications for the iOS and Android app.
-- The phone app registers an Expo push token here (one row per device).
-- push_to() now sends to those too, through Expo's push service (free, no
-- key needed), alongside the existing Web Push for the browser app.
-- The same rule applies: nobody is pushed while they're in the app.
-- =====================================================================

create table if not exists public.expo_push_tokens (
  token text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null default 'ios' check (platform in ('ios', 'android')),
  created_at timestamptz not null default now()
);
create index if not exists expo_push_tokens_user_idx on public.expo_push_tokens (user_id);
alter table public.expo_push_tokens enable row level security;
drop policy if exists "expo push: your own devices" on public.expo_push_tokens;
create policy "expo push: your own devices" on public.expo_push_tokens
  for select to authenticated using (user_id = auth.uid());
-- Adding and removing goes through the functions below (a phone can change
-- hands between accounts, so the token moves to whoever is signed in now).

create or replace function public.register_expo_token(p_token text, p_platform text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if p_token is null or p_token !~ '^(Expo|Exponent)PushToken\[[A-Za-z0-9_-]{10,}\]$' then
    raise exception 'That is not a push token.';
  end if;
  insert into public.expo_push_tokens (token, user_id, platform)
  values (p_token, auth.uid(), case when p_platform = 'android' then 'android' else 'ios' end)
  on conflict (token) do update
    set user_id = excluded.user_id, platform = excluded.platform, created_at = now();
end $$;
revoke all on function public.register_expo_token(text, text) from public, anon;
grant execute on function public.register_expo_token(text, text) to authenticated;

create or replace function public.unregister_expo_token(p_token text)
returns void
language sql security definer set search_path = public as $$
  delete from public.expo_push_tokens where token = p_token and user_id = auth.uid();
$$;
revoke all on function public.unregister_expo_token(text) from public, anon;
grant execute on function public.unregister_expo_token(text) to authenticated;

-- Same as before for Web Push, plus the phone app's tokens.
create or replace function public.push_to(p_users uuid[], p_title text, p_body text, p_url text, p_tag text)
returns void
language plpgsql security definer set search_path = public, extensions as $$
declare
  cfg public.push_config;
  subs jsonb;
  msgs jsonb;
  n int;
  i int;
begin
  -- Browser (Web Push), through our server.
  begin
    select * into cfg from public.push_config where id = 1;
    if cfg.url is not null then
      select coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)), '[]'::jsonb)
        into subs
        from public.push_subscriptions s
       where s.user_id = any (p_users)
         and not exists (
           select 1 from public.presence pr
            where pr.user_id = s.user_id and pr.active_at > now() - interval '45 seconds'
         );
      if jsonb_array_length(subs) > 0 then
        perform net.http_post(
          url := cfg.url,
          body := jsonb_build_object('subs', subs, 'title', p_title, 'body', left(coalesce(p_body, ''), 180),
                                     'url', p_url, 'tag', p_tag),
          headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', cfg.secret)
        );
      end if;
    end if;
  exception when others then
    null;
  end;

  -- Phone app (Expo push service), up to 100 messages per request.
  begin
    select coalesce(jsonb_agg(jsonb_build_object(
             'to', t.token,
             'title', p_title,
             'body', left(coalesce(p_body, ''), 180),
             'sound', 'default',
             'channelId', 'default',
             'data', jsonb_build_object('url', p_url, 'tag', p_tag)
           )), '[]'::jsonb)
      into msgs
      from public.expo_push_tokens t
     where t.user_id = any (p_users)
       and not exists (
         select 1 from public.presence pr
          where pr.user_id = t.user_id and pr.active_at > now() - interval '45 seconds'
       );
    n := jsonb_array_length(msgs);
    i := 0;
    while i < n loop
      perform net.http_post(
        url := 'https://exp.host/--/api/v2/push/send',
        body := (select coalesce(jsonb_agg(e), '[]'::jsonb)
                   from jsonb_array_elements(msgs) with ordinality as x(e, k)
                  where k > i and k <= i + 100),
        headers := jsonb_build_object('Content-Type', 'application/json', 'Accept', 'application/json')
      );
      i := i + 100;
    end loop;
  exception when others then
    null;
  end;
end $$;
revoke all on function public.push_to(uuid[], text, text, text, text) from public, anon, authenticated;
