-- Voice scenes: a Scenes post can be a voice note, with optional words.
-- It is a text scene (media_type 'text') with voice_ref = "voice:<path>|<seconds>",
-- the recording sitting in the author's media folder (the same people who can
-- see the scene can play it, like photos and videos).
alter table public.posts add column if not exists voice_ref text;
alter table public.posts drop constraint if exists posts_voice_ref_shape;
alter table public.posts add constraint posts_voice_ref_shape
  check (voice_ref is null or (media_type = 'text' and voice_ref ~ '^voice:[^|]+\|[0-9]+$'));

-- A voice scene doesn't need words.
alter table public.posts drop constraint if exists posts_text_has_words;
alter table public.posts add constraint posts_text_has_words
  check (media_type <> 'text' or voice_ref is not null or char_length(btrim(caption)) > 0);

-- The recording must be yours, and stays the same once posted.
create or replace function public.post_voice_guard() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.voice_ref is distinct from old.voice_ref then
    raise exception 'A voice note can''t be swapped after posting.';
  end if;
  if new.voice_ref is not null
     and split_part(substr(new.voice_ref, 7), '/', 1) <> new.author::text then
    raise exception 'That voice note isn''t yours.';
  end if;
  return new;
end $$;
drop trigger if exists posts_voice_guard on public.posts;
create trigger posts_voice_guard before insert or update on public.posts
  for each row execute function public.post_voice_guard();

-- "Shared a new scene" says "Voice note" when there are no words.
create or replace function public.on_post_circle() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_body text := coalesce(nullif(new.caption, ''),
                  case when new.voice_ref is not null then '🎤 Voice note'
                       when new.media_type = 'video' then 'New video'
                       else 'New photo' end);
  v_tagged uuid[] := '{}';
  r record;
begin
  for r in select * from public.post_tagged(new.author, new.caption) loop
    perform public.notify(r.user_id, case when r.via_all then 'post_tag_all' else 'post_tag' end,
                          new.author, new.kind || ':' || new.id, v_body);
    v_tagged := v_tagged || r.user_id;
  end loop;
  perform public.notify_mutuals(new.author, 'post', new.kind || ':' || new.id, v_body, v_tagged);
  return new;
end $$;
