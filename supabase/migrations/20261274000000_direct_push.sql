-- =====================================================================
-- Phone push, sent straight to Apple (APNs) and Google (FCM) by our own
-- server, instead of through Expo's push service. The phone registers its
-- own device token; push_to() hands those tokens to /api/push together with
-- the browser subscriptions, and the server signs with our Apple key and
-- Firebase account. Nobody is pushed while they're in the app (same rule).
-- =====================================================================

-- The Expo relay is gone (no phone app has shipped with it yet).
drop function if exists public.register_expo_token(text, text);
drop function if exists public.unregister_expo_token(text);
drop table if exists public.expo_push_tokens;

create table if not exists public.device_push_tokens (
  token text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null check (platform in ('ios', 'android')),
  created_at timestamptz not null default now()
);
create index if not exists device_push_tokens_user_idx on public.device_push_tokens (user_id);
alter table public.device_push_tokens enable row level security;
drop policy if exists "device push: your own devices" on public.device_push_tokens;
create policy "device push: your own devices" on public.device_push_tokens
  for select to authenticated using (user_id = auth.uid());

-- A phone can change hands between accounts, so the token moves to whoever
-- is signed in now.
create or replace function public.register_device_token(p_token text, p_platform text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if p_platform not in ('ios', 'android') then raise exception 'Unknown phone.'; end if;
  if p_token is null
     or (p_platform = 'ios' and p_token !~ '^[0-9a-fA-F]{64,200}$')
     or (p_platform = 'android' and p_token !~ '^[A-Za-z0-9_:.-]{20,4096}$') then
    raise exception 'That is not a push token.';
  end if;
  insert into public.device_push_tokens (token, user_id, platform)
  values (p_token, auth.uid(), p_platform)
  on conflict (token) do update
    set user_id = excluded.user_id, platform = excluded.platform, created_at = now();
end $$;
revoke all on function public.register_device_token(text, text) from public, anon;
grant execute on function public.register_device_token(text, text) to authenticated;

create or replace function public.unregister_device_token(p_token text)
returns void
language sql security definer set search_path = public as $$
  delete from public.device_push_tokens where token = p_token and user_id = auth.uid();
$$;
revoke all on function public.unregister_device_token(text) from public, anon;
grant execute on function public.unregister_device_token(text) to authenticated;

-- The push server reports phones that were uninstalled or signed out.
create or replace function public.remove_dead_devices(p_secret text, p_tokens text[]) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not exists (select 1 from public.push_config where secret = p_secret) then
    raise exception 'not allowed';
  end if;
  delete from public.device_push_tokens where token = any (p_tokens);
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.remove_dead_devices(text, text[]) from public;
grant execute on function public.remove_dead_devices(text, text[]) to anon;

-- Browser subscriptions and phones, in one request to our push server.
create or replace function public.push_to(p_users uuid[], p_title text, p_body text, p_url text, p_tag text)
returns void
language plpgsql security definer set search_path = public, extensions as $$
declare
  cfg public.push_config;
  subs jsonb;
  devices jsonb;
begin
  select * into cfg from public.push_config where id = 1;
  if cfg.url is null then return; end if;
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)), '[]'::jsonb)
    into subs
    from public.push_subscriptions s
   where s.user_id = any (p_users)
     and not exists (
       select 1 from public.presence pr
        where pr.user_id = s.user_id and pr.active_at > now() - interval '45 seconds'
     );
  select coalesce(jsonb_agg(jsonb_build_object('token', d.token, 'platform', d.platform)), '[]'::jsonb)
    into devices
    from public.device_push_tokens d
   where d.user_id = any (p_users)
     and not exists (
       select 1 from public.presence pr
        where pr.user_id = d.user_id and pr.active_at > now() - interval '45 seconds'
     );
  if jsonb_array_length(subs) = 0 and jsonb_array_length(devices) = 0 then return; end if;
  perform net.http_post(
    url := cfg.url,
    body := jsonb_build_object('subs', subs, 'devices', devices, 'title', p_title,
                               'body', left(coalesce(p_body, ''), 180), 'url', p_url, 'tag', p_tag),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', cfg.secret)
  );
exception when others then
  null;
end $$;
revoke all on function public.push_to(uuid[], text, text, text, text) from public, anon, authenticated;
