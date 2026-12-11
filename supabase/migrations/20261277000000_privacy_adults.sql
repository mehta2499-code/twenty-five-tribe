-- =====================================================================
-- 25 — Privacy (India's DPDP Rules 2025): 18+ only, consent records,
-- a nominee, and "download my data".
--
-- * 25 is for adults. A birthday under 18 is refused at sign-up (when the
--   app sends one), when someone agrees to the privacy notice, and when a
--   vibe-check birthday is saved. The app also blocks anyone whose known
--   birthday is under 18.
-- * privacy_consents: who agreed to which version of the notice, and when.
-- * nominees: someone who can act for you if you can't (DPDP section 14).
-- * export_my_data(): everything you've put into 25, as one JSON file.
-- Safe to re-run.
-- =====================================================================

create or replace function public.is_adult(d date) returns boolean
language sql immutable as $$
  select d is not null and d > date '1900-01-01' and d <= (current_date - interval '18 years')::date
$$;

-- ---------- Sign-up: refuse a birthday under 18 ----------
create or replace function public.signup_age_check() returns trigger
language plpgsql security definer set search_path = public as $$
declare b text := new.raw_user_meta_data ->> 'birthday';
begin
  if b is not null and b <> '' then
    if b !~ '^\d{4}-\d{2}-\d{2}$' or not public.is_adult(b::date) then
      raise exception 'You need to be 18 or older to join 25.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists signup_age_check on auth.users;
create trigger signup_age_check before insert on auth.users
  for each row execute function public.signup_age_check();

-- ---------- Vibe-check birthday: 18+ too ----------
create or replace function public.vibe_age_check() returns trigger
language plpgsql as $$
begin
  if not public.is_adult(new.birthday) then
    raise exception 'You need to be 18 or older to use 25.' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists vibe_age_check on public.vibe_answers;
create trigger vibe_age_check before insert or update of birthday on public.vibe_answers
  for each row execute function public.vibe_age_check();

-- ---------- Consent records ----------
create table if not exists public.privacy_consents (
  user_id uuid not null references auth.users (id) on delete cascade,
  version text not null check (length(version) between 1 and 40),
  birthday date check (birthday is null or public.is_adult(birthday)),
  agreed_at timestamptz not null default now(),
  primary key (user_id, version)
);
alter table public.privacy_consents enable row level security;
drop policy if exists "consents: read your own" on public.privacy_consents;
create policy "consents: read your own" on public.privacy_consents
  for select to authenticated using (user_id = auth.uid());
-- Written only through agree_privacy(), which checks the age.

/** Your birthday as 25 knows it: what you agreed with, your vibe check, or sign-up. */
create or replace function public.known_birthday(p_user uuid) returns date
language sql stable security definer set search_path = public, auth as $$
  select coalesce(
    (select c.birthday from public.privacy_consents c
      where c.user_id = p_user and c.birthday is not null order by c.agreed_at desc limit 1),
    (select v.birthday from public.vibe_answers v where v.user_id = p_user),
    (select case when u.raw_user_meta_data ->> 'birthday' ~ '^\d{4}-\d{2}-\d{2}$'
                 then (u.raw_user_meta_data ->> 'birthday')::date end
       from auth.users u where u.id = p_user)
  )
$$;
revoke all on function public.known_birthday(uuid) from public, anon, authenticated;

/** What the app needs to decide whether to ask for consent or block an under-18. */
create or replace function public.my_privacy_status() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid(); b date;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  b := public.known_birthday(me);
  return jsonb_build_object(
    'versions', coalesce((select jsonb_agg(version) from public.privacy_consents where user_id = me), '[]'::jsonb),
    'birthday_known', b is not null,
    'adult', case when b is null then null else public.is_adult(b) end
  );
end $$;
revoke all on function public.my_privacy_status() from public, anon;
grant execute on function public.my_privacy_status() to authenticated;

/** Agree to a version of the privacy notice (with your birthday, if 25 doesn't know it). */
create or replace function public.agree_privacy(p_version text, p_birthday date default null)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); b date;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  b := coalesce(p_birthday, public.known_birthday(me));
  if b is null then raise exception 'Tell us your birthday first.'; end if;
  if not public.is_adult(b) then raise exception 'You need to be 18 or older to use 25.'; end if;
  insert into public.privacy_consents (user_id, version, birthday)
  values (me, left(p_version, 40), p_birthday)
  on conflict (user_id, version) do nothing;
end $$;
revoke all on function public.agree_privacy(text, date) from public, anon;
grant execute on function public.agree_privacy(text, date) to authenticated;

-- ---------- Nominee ----------
create table if not exists public.nominees (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 80),
  contact text not null check (length(btrim(contact)) between 3 and 120),
  relation text check (relation is null or length(relation) <= 40),
  updated_at timestamptz not null default now()
);
alter table public.nominees enable row level security;
drop policy if exists "nominee: yours" on public.nominees;
create policy "nominee: yours" on public.nominees
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- Download my data ----------
-- Only rows you made (your messages, posts, votes...), never who picked you
-- in a poll or anything else that would reveal someone else.
create or replace function public.export_my_data() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  out jsonb := jsonb_build_object('exported_at', now(), 'user_id', me);
  part jsonb;
  src record;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  for src in
    select * from (values
      ('profile', 'profiles', 'id', null),
      ('vibe_check', 'vibe_answers', 'user_id', null),
      ('privacy_consents', 'privacy_consents', 'user_id', null),
      ('nominee', 'nominees', 'user_id', null),
      ('friendships_sent', 'friendships', 'requester', null),
      ('friendships_received', 'friendships', 'addressee', null),
      ('seats_you_gave', 'seats', 'owner', null),
      ('seats_you_have', 'seats', 'guest', null),
      ('messages_sent', 'messages', 'sender', null),
      ('group_messages_sent', 'group_messages', 'sender', null),
      ('groups_created', 'groups', 'created_by', null),
      ('group_memberships', 'group_members', 'user_id', null),
      ('reactions', 'reactions', 'user_id', null),
      ('snaps_sent', 'snaps', 'sender', null),
      ('posts', 'posts', 'author', null),
      ('post_comments', 'post_comments', 'author', null),
      ('post_likes', 'post_likes', 'user_id', null),
      ('post_poll_votes', 'post_poll_votes', 'user_id', null),
      ('group_poll_votes', 'group_poll_votes', 'user_id', null),
      ('drops', 'drops', 'user_id', null),
      ('drop_comments', 'drop_comments', 'author', null),
      ('drop_likes', 'drop_likes', 'user_id', null),
      ('daily_thoughts', 'daily_thoughts', 'user_id', null),
      ('birthday_cards_written', 'birthday_cards', 'author', null),
      ('weekly_poll_votes', 'poll_votes', 'voter', null),
      ('poll_questions_asked', 'poll_asks', 'asker', 'answer'),
      ('poll_reveals_bought', 'poll_reveals', 'user_id', null),
      ('games_hosted', 'games', 'host', null),
      ('game_scores', 'game_scores', 'user_id', null),
      ('daily_scores', 'daily_scores', 'user_id', null),
      ('word_results', 'word_results', 'user_id', null),
      ('tune_results', 'tune_results', 'user_id', null),
      ('sec25_scores', 'sec25_scores', 'user_id', null),
      ('songs_heard', 'ear_heard', 'user_id', null),
      ('quizzes_taken', 'quiz_attempts', 'guesser', null),
      ('season_wins', 'season_winners', 'user_id', null),
      ('bows_given', 'season_bows', 'fan', null),
      ('gems', 'gem_ledger', 'user_id', null),
      ('blocked', 'blocks', 'blocker', null),
      ('reports_made', 'reports', 'reporter', null),
      ('notifications', 'notifications', 'user_id', null),
      ('app_usage_events', 'events', 'user_id', null),
      ('active_days', 'user_days', 'user_id', null),
      ('devices', 'device_push_tokens', 'user_id', 'token')
    ) as t(label, tbl, col, hide)
  loop
    if to_regclass('public.' || src.tbl) is null then continue; end if;
    execute format(
      'select coalesce(jsonb_agg(to_jsonb(t) - coalesce(%L, '''')), ''[]''::jsonb) from public.%I t where t.%I = $1',
      src.hide, src.tbl, src.col)
      into part using me;
    out := out || jsonb_build_object(src.label, part);
  end loop;
  return out;
end $$;
revoke all on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
