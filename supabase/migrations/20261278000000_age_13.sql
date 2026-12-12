-- =====================================================================
-- 25 — Minimum age 13 (was 18).
--
-- People 13 and older can join. Under India's DPDP Act anyone under 18 is a
-- child, so accounts aged 13-17 are marked as minors:
--   * my_privacy_status() reports `minor`, so the app can treat them
--     differently;
--   * no usage analytics is recorded for them (the Act bars behavioural
--     tracking of children).
-- Verified parental consent for 13-17 year olds (DPDP Rule 10, in force from
-- 13 May 2027) is NOT built yet.
-- Safe to re-run.
-- =====================================================================

create or replace function public.is_old_enough(d date) returns boolean
language sql immutable as $$
  select d is not null and d > date '1900-01-01' and d <= (current_date - interval '13 years')::date
$$;

create or replace function public.is_minor(d date) returns boolean
language sql immutable as $$
  select d is not null and d > (current_date - interval '18 years')::date
$$;

-- ---------- Sign-up ----------
create or replace function public.signup_age_check() returns trigger
language plpgsql security definer set search_path = public as $$
declare b text := new.raw_user_meta_data ->> 'birthday';
begin
  if b is not null and b <> '' then
    if b !~ '^\d{4}-\d{2}-\d{2}$' or not public.is_old_enough(b::date) then
      raise exception 'You need to be 13 or older to join 25.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;

-- ---------- Vibe-check birthday ----------
create or replace function public.vibe_age_check() returns trigger
language plpgsql as $$
begin
  if not public.is_old_enough(new.birthday) then
    raise exception 'You need to be 13 or older to use 25.' using errcode = 'P0001';
  end if;
  return new;
end $$;

-- ---------- Consent records ----------
alter table public.privacy_consents drop constraint if exists privacy_consents_birthday_check;
alter table public.privacy_consents add constraint privacy_consents_birthday_check
  check (birthday is null or public.is_old_enough(birthday));

-- `adult` keeps its name for apps already installed: it means "old enough to use 25".
create or replace function public.my_privacy_status() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid(); b date;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  b := public.known_birthday(me);
  return jsonb_build_object(
    'versions', coalesce((select jsonb_agg(version) from public.privacy_consents where user_id = me), '[]'::jsonb),
    'birthday_known', b is not null,
    'adult', case when b is null then null else public.is_old_enough(b) end,
    'minor', case when b is null then null else public.is_minor(b) end
  );
end $$;

create or replace function public.agree_privacy(p_version text, p_birthday date default null)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); b date;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  b := coalesce(p_birthday, public.known_birthday(me));
  if b is null then raise exception 'Tell us your birthday first.'; end if;
  if not public.is_old_enough(b) then raise exception 'You need to be 13 or older to use 25.'; end if;
  insert into public.privacy_consents (user_id, version, birthday)
  values (me, left(p_version, 40), p_birthday)
  on conflict (user_id, version) do nothing;
end $$;

-- ---------- No usage analytics for under-18s ----------
create or replace function public.events_skip_minors() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.user_id is not null and public.is_minor(public.known_birthday(new.user_id)) then
    return null;
  end if;
  return new;
end $$;
drop trigger if exists events_skip_minors on public.events;
create trigger events_skip_minors before insert on public.events
  for each row execute function public.events_skip_minors();
-- And forget what was already recorded about them.
delete from public.events e
 where e.user_id is not null and public.is_minor(public.known_birthday(e.user_id));
