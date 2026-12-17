-- Photos in comments (Scenes and the Drop). A photo comment's body is
-- "photo:<path in the commenter's media folder>", like GIFs are "gif:<url>".

-- Anyone who can see the comment can see its photo, even if they aren't in
-- the commenter's 25 (the comments' own rules decide who sees them).
create index if not exists post_comments_photo on public.post_comments (body)
  where left(body, 6) = 'photo:';
create index if not exists drop_comments_photo on public.drop_comments (body)
  where left(body, 6) = 'photo:';

drop policy if exists "storage: comment photos for whoever sees the comment" on storage.objects;
create policy "storage: comment photos for whoever sees the comment" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'media'
    and (
      exists (
        select 1 from public.post_comments c
         where left(c.body, 6) = 'photo:' and c.body = 'photo:' || name
      )
      or exists (
        select 1 from public.drop_comments c
         where left(c.body, 6) = 'photo:' and c.body = 'photo:' || name
      )
    )
  );

-- A photo comment must point into your own folder.
create or replace function public.comment_photo_guard() returns trigger
language plpgsql as $$
begin
  if left(new.body, 6) = 'photo:'
     and split_part(substr(new.body, 7), '/', 1) <> new.author::text then
    raise exception 'That photo isn''t yours.';
  end if;
  return new;
end $$;
drop trigger if exists post_comments_photo_guard on public.post_comments;
create trigger post_comments_photo_guard before insert or update on public.post_comments
  for each row execute function public.comment_photo_guard();
drop trigger if exists drop_comments_photo_guard on public.drop_comments;
create trigger drop_comments_photo_guard before insert or update on public.drop_comments
  for each row execute function public.comment_photo_guard();

-- Notifications say "sent a photo" instead of showing the stored path.
create or replace function public.on_comment_notify() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  p record;
  r record;
  v_text text := case
    when new.body like 'gif:%' then 'sent a GIF'
    when new.body like 'sticker:%' then 'sent a sticker'
    when new.body like 'photo:%' then 'sent a photo'
    else new.body end;
begin
  select author, kind, media_type into p from public.posts where id = new.post_id;
  perform public.notify(p.author, case when p.media_type = 'text' then 'reply' else 'comment' end,
                        new.author, p.kind || ':' || new.post_id, v_text);
  for r in select * from public.post_tagged(p.author, new.body) loop
    if r.user_id <> new.author and r.user_id <> p.author then
      perform public.notify(r.user_id, case when p.media_type = 'text' then 'reply_tag' else 'comment_tag' end,
                            new.author, p.kind || ':' || new.post_id, v_text);
    end if;
  end loop;
  return new;
end $$;

create or replace function public.on_drop_comment_notify() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.notify(new.owner, 'drop_comment', new.author, 'drop',
    case when new.body like 'photo:%' then 'sent a photo' else new.body end);
  return new;
end $$;
