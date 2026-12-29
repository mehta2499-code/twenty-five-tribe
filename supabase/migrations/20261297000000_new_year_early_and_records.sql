-- =====================================================================
-- 1. "Our 2027" opens on 29 December instead of 31 December (every year), so
--    there's time to write. Thank-yous still wait for midnight on New Year's
--    Eve. Your own resolution can be posted in Scenes; a promise between two
--    people still needs a yes from both.
--    Keep the dates in sync with src/lib/newYear.ts.
-- 2. All-time records for the daily arcade games.
-- =====================================================================

create or replace function public.ny_year(p_at timestamptz default now()) returns int
language sql stable as $$
  select case
    when to_char(p_at at time zone 'Asia/Kolkata', 'MMDD') >= '1229'
      then extract(year from p_at at time zone 'Asia/Kolkata')::int + 1
    when to_char(p_at at time zone 'Asia/Kolkata', 'MMDD') <= '0107'
      then extract(year from p_at at time zone 'Asia/Kolkata')::int
  end
$$;

-- How your own thing reads in Scenes.
create or replace function public.ny_self_caption(p_body text, p_year int) returns text
language sql immutable as $$ select '“' || p_body || '”' || E'\nMy ' || p_year $$;
revoke all on function public.ny_self_caption(text, int) from public, anon, authenticated;

-- Same as before, plus the new dates and keeping a shared scene up to date.
create or replace function public.ny_send(p_kind text, p_to uuid, p_body text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  y int := public.ny_year();
  t text := regexp_replace(btrim(coalesce(p_body, '')), '\s+', ' ', 'g');
  old public.ny_notes;
  nid uuid;
  due timestamptz := now();
begin
  if me is null then raise exception 'Sign in first.'; end if;
  if y is null then raise exception 'This is only open from 29 December to 7 January.'; end if;
  if p_kind is null or p_kind not in ('thanks', 'promise', 'self') then raise exception 'Something went wrong.'; end if;
  if p_kind = 'self' then p_to := null;
  elsif p_to is null or p_to = me or not public.is_friend(me, p_to) or public.is_blocked(me, p_to) then
    raise exception 'You can only write to people you''re in each other''s 25 with.';
  end if;
  if t = '' then raise exception 'Write something first.'; end if;
  if char_length(t) > (case when p_kind = 'thanks' then 200 else 110 end) then
    raise exception 'That''s a bit long. Make it shorter.';
  end if;
  if p_kind = 'thanks' then
    due := greatest(now(), make_timestamptz(y, 1, 1, 0, 0, 0, 'Asia/Kolkata'));
  end if;

  select * into old from public.ny_notes
   where year = y and kind = p_kind and author = me and recipient is not distinct from p_to
   for update;
  if old.id is not null then
    -- A thank-you that hasn't gone yet, or your own resolution, can be rewritten.
    if p_kind = 'promise' then raise exception 'You''ve already promised them something.'; end if;
    if p_kind = 'thanks' and old.delivered then raise exception 'You''ve already thanked them.'; end if;
    if old.body <> t then
      update public.ny_notes set body = t where id = old.id;
      delete from public.ny_keepers where note = old.id; -- they offered for the old words
      -- Already in Scenes: the scene says the new words too.
      update public.posts set caption = public.ny_self_caption(t, y) where id = old.shared_post and p_kind = 'self';
    end if;
    return old.id;
  end if;

  insert into public.ny_notes (year, kind, author, recipient, body, deliver_at, delivered)
  values (y, p_kind, me, p_to, t, due, due <= now())
  on conflict do nothing
  returning id into nid;
  if nid is null then raise exception 'Already sent.'; end if;
  if p_to is not null and due <= now() then
    perform public.notify(p_to, 'ny_' || p_kind, me, 'ny:' || nid, '');
  end if;
  return nid;
end $$;

-- Same as before, plus your own thing.
create or replace function public.ny_share(p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  n public.ny_notes;
  other uuid;
  pid uuid := gen_random_uuid();
begin
  -- Your own thing: only your say, so it's posted right away. (Deleted the
  -- scene since? You can post it again.)
  select * into n from public.ny_notes where id = p_id and kind = 'self' and author = me for update;
  if n.id is not null then
    if n.shared_post is not null then return true; end if;
    insert into public.posts (id, author, kind, media_type, caption)
    values (pid, me, 'post', 'text', public.ny_self_caption(n.body, n.year));
    update public.ny_notes set shared_post = pid, shared_at = now() where id = n.id;
    return true;
  end if;

  select * into n from public.ny_notes
   where id = p_id and kind = 'promise' and me in (author, recipient) for update;
  if n.id is null or public.is_blocked(n.author, n.recipient) then raise exception 'That note is gone.'; end if;
  if n.reply is null then raise exception 'You can share it once you''ve both promised.'; end if;
  if n.shared_at is not null then return true; end if;
  if (me = n.author and n.share_author) or (me = n.recipient and n.share_recipient) then return false; end if;
  other := case when me = n.author then n.recipient else n.author end;
  update public.ny_notes
     set share_author = share_author or me = n.author,
         share_recipient = share_recipient or me = n.recipient
   where id = n.id returning * into n;
  if not (n.share_author and n.share_recipient) then
    perform public.notify(other, 'ny_share', me, 'ny:' || n.id, '');
    return false;
  end if;
  insert into public.posts (id, author, kind, media_type, caption)
  values (pid, n.author, 'post', 'text', left(
    '“' || n.body || '”' || E'\nto ' || left(coalesce(public.first_name(n.recipient), ''), 20)
    || E'\n\n“' || n.reply || '”' || E'\n' || left(coalesce(public.first_name(n.recipient), ''), 20) || ', back', 280));
  update public.ny_notes set shared_post = pid, shared_at = now() where id = n.id;
  return true;
end $$;

create or replace function public.ny_state() returns json
language sql stable security definer set search_path = public as $$
  with y as (
    select coalesce(public.ny_year(), extract(year from now() at time zone 'Asia/Kolkata')::int) as year
  )
  select json_build_object(
    'year', (select year from y),
    'notes', (select coalesce(json_agg(json_build_object(
        'id', n.id, 'kind', n.kind, 'mine', n.author = auth.uid(), 'body', n.body,
        'other', p.id, 'other_name', p.display_name,
        'delivered', n.deliver_at <= now(), 'reply', n.reply, 'hearted', n.hearted,
        'my_yes', case when n.author = auth.uid() then n.share_author else n.share_recipient end,
        'their_yes', case when n.author = auth.uid() then n.share_recipient else n.share_author end,
        'shared', case when n.kind = 'self' then n.shared_post is not null else n.shared_at is not null end,
        'keepers', (select coalesce(json_agg(kp.display_name order by k.created_at), '[]')
                      from public.ny_keepers k join public.profiles kp on kp.id = k.user_id
                     where k.note = n.id and not public.is_blocked(n.author, k.user_id)),
        'at', n.created_at) order by n.created_at desc), '[]')
      from public.ny_notes n
      left join public.profiles p
        on p.id = case when n.author = auth.uid() then n.recipient else n.author end
     where n.year = (select year from y)
       and (n.author = auth.uid() or (n.recipient = auth.uid() and n.deliver_at <= now()))
       and (n.recipient is null or not public.is_blocked(n.author, n.recipient))),
    'circle', (select coalesce(json_agg(json_build_object(
        'id', n.id, 'who', n.author, 'name', p.display_name, 'body', n.body,
        'keepers', (select count(*) from public.ny_keepers k where k.note = n.id),
        'keeping', exists (select 1 from public.ny_keepers k where k.note = n.id and k.user_id = auth.uid())
        ) order by n.created_at desc), '[]')
      from public.ny_notes n join public.profiles p on p.id = n.author
     where n.year = (select year from y) and n.kind = 'self'
       and n.author in (select guest from public.seats where owner = auth.uid())
       and public.is_friend(auth.uid(), n.author) and not public.is_blocked(auth.uid(), n.author))
  )
$$;

-- ---------- Daily arcade records ----------
-- For one game: your own best ever, and the best ever among you and the people
-- in each other's 25 with you. Runs as you, so it only sees the scores you're
-- allowed to see. First to reach a score holds the record; a tie doesn't take it.
create or replace function public.arcade_records(p_game text) returns json
language sql stable security invoker set search_path = public as $$
  with s as (
    select d.user_id, d.day, d.updated_at, (select max(x) from unnest(d.tries) x) as score
      from public.daily_scores d
     where d.game = p_game
  ), ok as (select * from s where score > 0)
  select json_build_object(
    'mine', (select max(score) from ok where user_id = auth.uid()),
    'record', (select json_build_object('user_id', o.user_id, 'name', p.display_name, 'score', o.score, 'day', o.day)
                 from ok o join public.profiles p on p.id = o.user_id
                order by o.score desc, o.day, o.updated_at limit 1))
$$;
revoke all on function public.arcade_records(text) from public, anon;
grant execute on function public.arcade_records(text) to authenticated;
create index if not exists daily_scores_game on public.daily_scores (game, user_id);
