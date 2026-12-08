-- =====================================================================
-- Ask a friend, part 2:
-- 1. Reply in words: with their pick, the friend can add a short reply
--    (up to 120 characters) that only the asker sees.
-- 2. Share to Scenes: the friend can post their answer as a card
--    ("Someone asked me: … → Riya"). The asker stays anonymous.
-- =====================================================================

alter table public.poll_asks add column if not exists reply text
  check (reply is null or char_length(reply) between 1 and 120);
alter table public.poll_asks add column if not exists shared_post uuid;

-- The card on a shared answer: {question, pick, pick_name, reply}.
alter table public.posts add column if not exists ask_card jsonb;
alter table public.posts add column if not exists ask_id uuid;
create unique index if not exists posts_one_share_per_ask on public.posts (ask_id) where ask_id is not null;

-- Only share_poll_answer() can make an answer card (so nobody fakes one).
create or replace function public.posts_ask_guard() returns trigger
language plpgsql as $$
begin
  if (new.ask_card is not null or new.ask_id is not null)
     and coalesce(current_setting('app.share_ask', true), '') <> '1' then
    raise exception 'Share answers from Weekly Polls.';
  end if;
  return new;
end $$;
drop trigger if exists posts_ask_guard on public.posts;
create trigger posts_ask_guard before insert on public.posts
  for each row execute function public.posts_ask_guard();

-- Editing a scene never changes what it is (poll, roast, answer card…).
create or replace function public.posts_edit_guard() returns trigger
language plpgsql as $$
begin
  new.id := old.id; new.author := old.author; new.kind := old.kind;
  new.media_path := old.media_path; new.media_type := old.media_type; new.created_at := old.created_at;
  new.poll_options := old.poll_options; new.poll_multi := old.poll_multi;
  new.roast := old.roast; new.roast_game := old.roast_game;
  new.ask_card := old.ask_card; new.ask_id := old.ask_id;
  new.caption := btrim(new.caption);
  if new.caption is distinct from old.caption then new.edited_at := now(); else new.edited_at := old.edited_at; end if;
  return new;
end $$;

-- Answer, now with an optional reply.
drop function if exists public.answer_poll_ask(uuid, uuid);
create or replace function public.answer_poll_ask(p_id uuid, p_pick uuid, p_reply text default null)
returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  a public.poll_asks;
  r text := nullif(regexp_replace(btrim(coalesce(p_reply, '')), '\s+', ' ', 'g'), '');
begin
  select * into a from public.poll_asks where id = p_id and target = me for update;
  if a.id is null or a.status <> 'pending' or a.week <> public.poll_week() then
    raise exception 'That question is gone.';
  end if;
  if not (p_pick = any (a.options)) or not public.is_friend(me, p_pick) then
    raise exception 'Pick one of the 4 options.';
  end if;
  if r is not null and char_length(r) > 120 then
    raise exception 'Keep your reply under 120 characters.';
  end if;
  if r is not null and not public.poll_text_ok(r) then
    raise exception 'Keep it fun, not mean. Try different words.';
  end if;
  update public.poll_asks
     set status = 'answered', answer = p_pick, reply = r, answered_at = now()
   where id = p_id;
  -- Counts like any poll pick: they see "someone picked you for …".
  insert into public.poll_votes (voter, target, question, day)
  values (me, p_pick, a.question, public.poll_week())
  on conflict do nothing;
  begin
    perform public.push_to(array[a.asker],
      '💎 ' || public.first_name(me) || ' answered your question',
      case when r is null then 'See who they picked.' else 'They picked someone and said something too.' end,
      '/app/polls?tab=asked', 'asked-' || p_id);
  exception when others then null;
  end;
end $$;
revoke all on function public.answer_poll_ask(uuid, uuid, text) from public, anon;
grant execute on function public.answer_poll_ask(uuid, uuid, text) to authenticated;

-- Questions friends asked you this week (never who asked), with your answer.
drop function if exists public.asked_for_me();
create or replace function public.asked_for_me()
returns table (id uuid, question text, options uuid[], status text, answer uuid,
               reply text, shared boolean)
language sql stable security definer set search_path = public as $$
  select a.id, a.question, a.options, a.status, a.answer, a.reply, a.shared_post is not null
    from public.poll_asks a
   where a.target = auth.uid() and a.week = public.poll_week()
     and a.status in ('pending', 'answered')
   order by a.created_at
$$;
revoke all on function public.asked_for_me() from public, anon;
grant execute on function public.asked_for_me() to authenticated;

-- Questions you asked, who they picked, and what they said.
drop function if exists public.my_asks();
create or replace function public.my_asks()
returns table (id uuid, target uuid, target_name text, question text, options uuid[],
               status text, answer uuid, answer_name text, reply text, shared boolean,
               created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select a.id, a.target, t.display_name, a.question, a.options, a.status, a.answer,
         p.display_name, a.reply, a.shared_post is not null, a.created_at
    from public.poll_asks a
    join public.profiles t on t.id = a.target
    left join public.profiles p on p.id = a.answer
   where a.asker = auth.uid()
   order by a.created_at desc
   limit 50
$$;
revoke all on function public.my_asks() from public, anon;
grant execute on function public.my_asks() to authenticated;

-- Post your answer to Scenes. Once per question; deleting the scene doesn't
-- bring the button back.
create or replace function public.share_poll_answer(p_id uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  a public.poll_asks;
  pid uuid := gen_random_uuid();
begin
  select * into a from public.poll_asks where id = p_id and target = me for update;
  if a.id is null or a.status <> 'answered' or a.answer is null then
    raise exception 'Answer the question first.';
  end if;
  if a.shared_post is not null then
    raise exception 'You already shared this one.';
  end if;
  perform set_config('app.share_ask', '1', true);
  insert into public.posts (id, author, kind, media_type, caption, ask_card, ask_id)
  values (pid, me, 'post', 'text', a.question,
          jsonb_build_object('question', a.question, 'pick', a.answer,
                             'pick_name', (select display_name from public.profiles where id = a.answer),
                             'reply', a.reply),
          a.id);
  perform set_config('app.share_ask', '', true);
  update public.poll_asks set shared_post = pid where id = p_id;
  return pid;
end $$;
revoke all on function public.share_poll_answer(uuid) from public, anon;
grant execute on function public.share_poll_answer(uuid) to authenticated;
