-- One-off announcement: gems, see who picked you, ask a friend anonymously.
-- Sent once to everyone with notifications on (push_to skips people who are
-- in the app right now; they get the in-app "What's new" instead).
create table if not exists public.one_off_pushes (
  key text primary key,
  sent_at timestamptz not null default now()
);
alter table public.one_off_pushes enable row level security;
revoke all on public.one_off_pushes from public, anon, authenticated;

do $$
declare
  ids uuid[];
begin
  insert into public.one_off_pushes (key) values ('gems-launch')
  on conflict (key) do nothing;
  if not found then return; end if;
  select coalesce(array_agg(distinct user_id), '{}') into ids from public.push_subscriptions;
  perform public.push_to(
    ids,
    '💎 Gems are here',
    'Your daily games earned you gems. Spend them to see who picked you in polls, or ask a friend anything anonymously.',
    '/app/polls?tab=asked',
    'gems-launch'
  );
end $$;
