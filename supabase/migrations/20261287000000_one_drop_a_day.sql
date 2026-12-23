-- The Drop is one photo a day now: no second Drop. Older phone app builds
-- still offer "Add a second Drop", so the database refuses it. Drops that
-- already have a second photo keep it.
create or replace function public.drops_second_guard() returns trigger
language plpgsql as $$
begin
  if auth.uid() is not null and new.image_path_2 is distinct from old.image_path_2 then
    raise exception 'One Drop a day. See you tomorrow!';
  end if;
  if auth.uid() is not null then
    if new.user_id is distinct from old.user_id or new.day is distinct from old.day
      or new.image_path is distinct from old.image_path or new.caption is distinct from old.caption
      or new.late_minutes is distinct from old.late_minutes or new.created_at is distinct from old.created_at
      or new.blur is distinct from old.blur or new.caption_2 is distinct from old.caption_2
      or new.blur_2 is distinct from old.blur_2 then
      raise exception 'One Drop a day. See you tomorrow!';
    end if;
  end if;
  return new;
end $$;
