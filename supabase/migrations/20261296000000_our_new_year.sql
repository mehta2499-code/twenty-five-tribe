-- =====================================================================
-- "Our 2027": New Year, for the people in your 25. No points, no gems.
--
-- From 31 December to 7 January (India time, every year) you can:
--  * thank someone for the year that's ending (they get it at midnight on
--    1 January, or right away after that),
--  * make a promise to one person (only the two of you see it; they can
--    promise something back or send a heart; it goes to Scenes only if both
--    of you say yes),
--  * write one thing for yourself, which your 25 can see and offer to keep
--    you to.
-- Writing closes after 7 January; reading and answering don't.
-- Keep the dates in sync with src/lib/newYear.ts.
-- =====================================================================

create table if not exists public.ny_notes (
  id uuid primary key default gen_random_uuid(),
  year int not null,
  kind text not null check (kind in ('thanks', 'promise', 'self')),
  author uuid not null references public.profiles (id) on delete cascade,
  recipient uuid references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 200),
  created_at timestamptz not null default now(),
  deliver_at timestamptz not null default now(),
  delivered boolean not null default false,
  reply text check (char_length(reply) between 1 and 110),
  reply_at timestamptz,
  hearted boolean not null default false,
  share_author boolean not null default false,
  share_recipient boolean not null default false,
  shared_post uuid references public.posts (id) on delete set null,
  shared_at timestamptz,
  check ((kind = 'self') = (recipient is null)),
  check (recipient is distinct from author)
);
create unique index if not exists ny_notes_one_each on public.ny_notes 
  (year, author, kind, coalesce(recipient, author));
create index if not exists ny_notes_recipient on public.ny_notes (recipient, year);
create index if not exists ny_notes_due on public.ny_notes (deliver_at) where not delivered;

create table if not exists public.ny_keepers (
  note uuid not null references public.ny_notes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (note, user_id)
);
create index if not exists ny_keepers_user on public.ny_keepers (user_id);

-- No direct access: a thank-you waiting for midnight must stay a surprise.
-- Everything goes through the functions below.
alter table public.ny_notes enable row level security;
alter table public.ny_keepers enable row level security;
revoke all on public.ny_notes, public.ny_keepers from public, anon, authenticated;

-- The new year being written about right now, or null when writing is closed.
create or replace function public.ny_year(p_at timestamptz default now()) returns int
language sql stable as $$
  select case
    when to_char(p_at at time zone 'Asia/Kolkata', 'MMDD') = '1231'
      then extract(year from p_at at time zone 'Asia/Kolkata')::int + 1
    when to_char(p_at at time zone 'Asia/Kolkata', 'MMDD') <= '0107'
      then extract(year from p_at at time zone 'Asia/Kolkata')::int
  end
$$;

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
  if y is null then raise exception 'This is only open from 31 December to 7 January.'; end if;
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

-- Thank-yous waiting for midnight. Runs every minute.
create or replace function public.ny_deliver() returns void
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  for r in
    with due as (
      update public.ny_notes set delivered = true
       where not delivered and deliver_at <= now()
      returning id, kind, author, recipient
    ) select * from due
  loop
    begin
      perform public.notify(r.recipient, 'ny_' || r.kind, r.author, 'ny:' || r.id, '');
    exception when others then null; -- one bad row never stops the rest
    end;
  end loop;
end $$;

-- A note someone wrote to you, that you're allowed to answer.
create or replace function public.ny_to_me(p_id uuid) returns public.ny_notes
language plpgsql security definer set search_path = public as $$
declare n public.ny_notes;
begin
  select * into n from public.ny_notes
   where id = p_id and recipient = auth.uid() and deliver_at <= now()
     and not public.is_blocked(author, recipient)
   for update;
  if n.id is null then raise exception 'That note is gone.'; end if;
  return n;
end $$;

create or replace function public.ny_reply(p_id uuid, p_body text) returns void
language plpgsql security definer set search_path = public as $$
declare
  n public.ny_notes := public.ny_to_me(p_id);
  t text := regexp_replace(btrim(coalesce(p_body, '')), '\s+', ' ', 'g');
begin
  if n.kind <> 'promise' then raise exception 'You can only promise back to a promise.'; end if;
  if n.reply is not null then raise exception 'You''ve already promised something back.'; end if;
  if t = '' then raise exception 'Write something first.'; end if;
  if char_length(t) > 110 then raise exception 'That''s a bit long. Make it shorter.'; end if;
  update public.ny_notes set reply = t, reply_at = now() where id = n.id;
  perform public.notify(n.author, 'ny_back', n.recipient, 'ny:' || n.id, '');
end $$;

create or replace function public.ny_heart(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare n public.ny_notes := public.ny_to_me(p_id);
begin
  if n.hearted then return; end if;
  update public.ny_notes set hearted = true where id = n.id;
  perform public.notify(n.author, 'ny_heart', n.recipient, 'ny:' || n.id, '');
end $$;

-- Say yes to sharing a promise. It's posted only when both have.
create or replace function public.ny_share(p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  n public.ny_notes;
  other uuid;
  pid uuid := gen_random_uuid();
begin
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

-- Take back something you wrote (and its scene, if you two shared it).
create or replace function public.ny_delete(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  delete from public.ny_notes where id = p_id and author = auth.uid() returning shared_post into pid;
  if not found then return; end if;
  delete from public.notifications where ref = 'ny:' || p_id;
  delete from public.posts where id = pid;
end $$;

-- "I'll keep you to it", on a friend's own resolution.
create or replace function public.ny_keep(p_id uuid, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  n public.ny_notes;
begin
  select * into n from public.ny_notes where id = p_id and kind = 'self';
  if me is null or n.id is null or n.author = me or not public.is_friend(me, n.author)
     or public.is_blocked(me, n.author) then
    raise exception 'That one is gone.';
  end if;
  if not p_on then
    delete from public.ny_keepers where note = n.id and user_id = me;
    return;
  end if;
  insert into public.ny_keepers (note, user_id) values (n.id, me) on conflict do nothing;
  -- Tell them once, even if you tap it on and off.
  if found and not exists (select 1 from public.notifications
                            where user_id = n.author and actor = me and kind = 'ny_keep' and ref = 'ny:' || n.id) then
    perform public.notify(n.author, 'ny_keep', me, 'ny:' || n.id, n.body);
  end if;
end $$;

-- Everything the page shows: what you wrote, what you got, your 25's own ones.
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
        'shared', n.shared_at is not null,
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

-- Who can call what.
revoke all on function public.ny_year(timestamptz), public.ny_deliver(), public.ny_to_me(uuid)
  from public, anon, authenticated;
revoke all on function public.ny_send(text, uuid, text), public.ny_reply(uuid, text), public.ny_heart(uuid),
  public.ny_share(uuid), public.ny_delete(uuid), public.ny_keep(uuid, boolean), public.ny_state()
  from public, anon;
grant execute on function public.ny_send(text, uuid, text), public.ny_reply(uuid, text), public.ny_heart(uuid),
  public.ny_share(uuid), public.ny_delete(uuid), public.ny_keep(uuid, boolean), public.ny_state()
  to authenticated;

do $$
begin
  perform cron.schedule('25-new-year', '* * * * *', 'select public.ny_deliver()');
exception when others then
  raise notice 'pg_cron not available; thank-yous won''t be announced';
end $$;

-- ---------- Phone notifications: same as before, plus the New Year ones ----------
create or replace function public.on_notification_push() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  who text := coalesce(public.first_name(new.actor), 'Someone');
  t text;
  b text;
  u text := '/app/activity';
begin
  case new.kind
    when 'seated' then t := '👀 ' || who || ' put you in their 25'; b := 'Seat them back?'; u := '/app/seat/' || new.actor;
    when 'unseated' then t := '🚪 ' || who || ' removed themselves from your 25'; b := 'They can''t be re-added unless they add you.'; u := '/app/people';
    when 'seated_back' then t := '🤝 ' || who || ' seated you back'; b := 'Chats unlocked.'; u := '/app/seat/' || new.actor;
    when 'like' then t := '❤️ ' || who || ' liked your post'; b := ''; u := '/app/feed?post=' || split_part(new.ref, ':', 2);
    when 'reply' then t := '💬 ' || who || ' replied'; b := new.body; u := '/app/feed?post=' || split_part(new.ref, ':', 2);
    when 'reply_tag' then t := '🏷️ ' || who || ' tagged you in a reply'; b := new.body; u := '/app/feed?post=' || split_part(new.ref, ':', 2);
    when 'comment_tag' then t := '🏷️ ' || who || ' tagged you in a comment'; b := new.body; u := '/app/feed?post=' || split_part(new.ref, ':', 2);
    when 'post_tag' then t := '🏷️ ' || who || ' tagged you in a scene'; b := new.body; u := '/app/feed?post=' || split_part(new.ref, ':', 2);
    when 'post_tag_all' then t := '📣 ' || who || ' tagged everyone in a scene'; b := new.body; u := '/app/feed?post=' || split_part(new.ref, ':', 2);
    when 'comment' then t := '💬 ' || who || ' commented'; b := new.body; u := '/app/feed?post=' || split_part(new.ref, ':', 2);
    when 'word_done' then t := '🔤 ' || who || ' ' || new.body; b := 'Word Up'; u := case when new.ref like 'game:%' then '/app/play/' || substr(new.ref, 6) else '/app/games' end;
    when 'poll' then t := '🗳️ Someone in your 25 picked you'; b := new.body; u := '/app/polls';
    when 'card_ready' then t := '🎂 Happy birthday, ' || coalesce(public.first_name(new.user_id), 'you') || '!'; b := new.body; u := '/app/card/me';
    when 'card' then t := '🎂 ' || who || ' signed your birthday card'; b := ''; u := '/app/card/me';
    when 'drop_like' then t := '❤️ ' || who || ' liked your Drop'; b := ''; u := '/app/drop';
    when 'drop_comment' then t := '💬 ' || who || ' commented on your Drop'; b := new.body; u := '/app/drop';
    when 'quiz_ace' then
      t := (case when split_part(new.body, '/', 1) = split_part(new.body, '/', 2) then '💯 ' else '🔥 ' end)
           || who || ' got ' || new.body || ' on you';
      b := 'They really know you.'; u := '/app/seat/' || new.actor;
    when 'quiz_try' then
      t := '👀 ' || who || ' tried to add you';
      b := 'Got ' || new.body || ' on your quiz. Not quite.'; u := '/app/people';
    when 'post' then t := '✨ ' || who || ' shared a new scene'; b := new.body; u := '/app/feed?post=' || split_part(new.ref, ':', 2);
    when 'drop' then t := '⚡ ' || who || ' dropped'; b := coalesce(new.body, 'Post yours to see it.'); u := '/app/drop';
    when 'game_win' then t := '🏆 ' || who || ' won ' || new.body; b := 'Think you can beat them?'; u := '/app/games';
    when 'mention_all' then t := '📣 ' || who || ' mentioned everyone'; b := new.body; u := '/app/group/' || substr(new.ref, 7);
    when 'daily_score' then t := '🎮 ' || who || ' scored ' || new.body; b := 'Your turn. 3 tries.'; u := '/app/games';
    when 'word_daily' then t := '🔤 ' || who || ' ' || new.body; b := 'Can you beat that?'; u := '/app/games';
    when 'beat' then t := '⚔️ ' || who || ' just beat you in ' || new.body; b := 'You still have a try left. Hit back!'; u := '/app/games';
    when 'daily_top' then t := '👑 ' || who || ' is #1 in today''s game'; b := 'Score: ' || new.body || '. Beat that.'; u := '/app/games';
    when 'ny_thanks' then t := '💛 ' || who || ' wanted to thank you'; b := 'Open it to read what they wrote.'; u := '/app/new-year?note=' || substr(new.ref, 4);
    when 'ny_promise' then t := '🤝 ' || who || ' made you a promise'; b := 'Open it to read what they wrote.'; u := '/app/new-year?note=' || substr(new.ref, 4);
    when 'ny_back' then t := '🤝 ' || who || ' promised you something back'; b := 'Now you''ve both said it.'; u := '/app/new-year?note=' || substr(new.ref, 4);
    when 'ny_heart' then t := '❤️ ' || who || ' loved what you wrote'; b := ''; u := '/app/new-year?note=' || substr(new.ref, 4);
    when 'ny_share' then t := '🤝 ' || who || ' wants to share your promise'; b := 'It only goes to Scenes if you say yes too.'; u := '/app/new-year?note=' || substr(new.ref, 4);
    when 'ny_keep' then t := '💪 ' || who || ' will keep you to it'; b := new.body; u := '/app/new-year';
    else t := '25'; b := new.body;
  end case;
  -- One notification per person and kind on the phone (two friends posting don't overwrite).
  perform public.push_to(array[new.user_id], t, coalesce(b, ''), u, new.kind || coalesce(':' || new.actor, ''));
  return new;
end $$;

-- ---------- Your data: same as before, plus the New Year notes ----------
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
      ('deep_cut_results', 'cut_results', 'user_id', null),
      ('deep_cut_unmatched', 'cut_misses', 'user_id', null),
      ('sec25_scores', 'sec25_scores', 'user_id', null),
      ('songs_heard', 'ear_heard', 'user_id', null),
      ('quizzes_taken', 'quiz_attempts', 'guesser', null),
      ('season_wins', 'season_winners', 'user_id', null),
      ('bows_given', 'season_bows', 'fan', null),
      ('gems', 'gem_ledger', 'user_id', null),
      ('blocked', 'blocks', 'blocker', null),
      ('reports_made', 'reports', 'reporter', null),
      ('new_year_notes', 'ny_notes', 'author', 'reply'),
      ('new_year_keeping', 'ny_keepers', 'user_id', null),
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
  -- What you promised back is on the other person's note.
  out := out || jsonb_build_object('new_year_replies', coalesce((
    select jsonb_agg(jsonb_build_object('to', n.author, 'reply', n.reply, 'at', n.reply_at))
      from public.ny_notes n where n.recipient = me and n.reply is not null), '[]'::jsonb));
  return out;
end $$;
revoke all on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
