-- Scenes as a table: the paper colour of a note, and each person's handwriting.
-- Both are optional: without them the app picks one that stays the same.
alter table public.posts add column if not exists paper text;
alter table public.posts drop constraint if exists posts_paper_ok;
alter table public.posts add constraint posts_paper_ok
  check (paper is null or paper in ('cream', 'yellow', 'pink', 'blue', 'green'));

alter table public.profiles add column if not exists hand text;
alter table public.profiles drop constraint if exists profiles_hand_ok;
alter table public.profiles add constraint profiles_hand_ok
  check (hand is null or hand in ('gochi', 'caveat', 'kalam', 'reenie', 'patrick', 'shadows'));

-- The app reads tables through an API that caches their columns.
notify pgrst, 'reload schema';
