-- "Someone picked you" no longer arrives the moment someone votes. People
-- were checking who was online right then to work out who picked them. Now
-- each pick shows up 15-20 minutes later (a random extra 0-5 minutes, so you
-- can't just count back 15): the notification, the push, the "Picked you"
-- list and gem reveals all wait for it.
--
-- The same goes for the "Your 25 are guessing what you'd do" nudge in the
-- monthly "What would they do?" round.

-- When each pick may be shown. Votes from before this change: right away,
-- and they've already been notified.
alter table public.poll_votes add column if not exists notify_at timestamptz not null default now();
alter table public.poll_votes add column if not exists notified boolean not null default true;
alter table public.poll_votes
  alter column notify_at set default now() + interval '15 minutes' + random() * interval '5 minutes',
  alter column notified set default false;
create index if not exists poll_votes_due on public.poll_votes (notify_at) where not notified;

-- No more instant notification on vote.
drop trigger if exists polls_notify on public.poll_votes;

-- What you've been picked for (never who): only picks that are due.
create or replace function public.my_poll_picks()
returns table (question text, picks int, last_at timestamptz)
language sql stable security definer set search_path = public as $$
  select question, count(*)::int, max(notify_at)
    from public.poll_votes
   where target = auth.uid() and notify_at <= now()
   group by question
   order by count(*) desc, max(notify_at) desc
   limit 100
$$;

-- See one random person who picked you (gems): only from picks that are due.
create or replace function public.reveal_poll_voter(p_question text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  v uuid;
  rid uuid := gen_random_uuid();
begin
  if me is null then raise exception 'Sign in first.'; end if;
  select pv.voter into v
    from public.poll_votes pv
   where pv.target = me and pv.question = p_question
     and pv.notify_at <= now()
     and not public.is_blocked(me, pv.voter)
     and not exists (select 1 from public.poll_reveals r
                      where r.user_id = me and r.question = p_question and r.voter = pv.voter)
   group by pv.voter
   order by random()
   limit 1;
  if v is null then
    raise exception 'You''ve already seen everyone who picked you for this.';
  end if;
  perform public.spend_gems(me, 50, 'reveal', rid::text, left('Saw who picked you: ' || p_question, 120));
  insert into public.poll_reveals (id, user_id, question, voter) values (rid, me, p_question, v);
  return jsonb_build_object('voter', v, 'name', (select display_name from public.profiles where id = v));
end $$;
revoke all on function public.reveal_poll_voter(text) from public, anon;
grant execute on function public.reveal_poll_voter(text) to authenticated;

-- "What would they do?" nudges, waiting to go out.
create table if not exists public.fr_nudges (
  subject uuid not null references public.profiles (id) on delete cascade,
  week date not null,
  due_at timestamptz not null default now() + interval '15 minutes' + random() * interval '5 minutes',
  sent boolean not null default false,
  primary key (subject, week)
);
alter table public.fr_nudges enable row level security;

-- Same as before, except the nudge is queued instead of sent.
create or replace function public.fr_guess(p_subject uuid, p_q int, p_choice int) returns json
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  w date := public.poll_week();
  theirs smallint;
begin
  if me is null then raise exception 'Sign in first'; end if;
  if not public.fr_round_week(w) then raise exception 'This round is over'; end if;
  if p_subject = me or not public.is_friend(me, p_subject) then
    raise exception 'You can only guess about your 25';
  end if;
  insert into public.fr_guesses (guesser, subject, week, q, choice)
  values (me, p_subject, w, p_q, p_choice)
  on conflict do nothing;
  select choice into theirs from public.fr_answers
   where user_id = p_subject and week = w and q = p_q;
  if theirs is not null then
    if theirs = p_choice then perform public.fr_pay(me, p_subject, w); end if;
  else
    insert into public.fr_nudges (subject, week) values (p_subject, w) on conflict do nothing;
  end if;
  return json_build_object('answer', theirs);
end $$;
revoke all on function public.fr_guess(uuid, int, int) from public, anon;
grant execute on function public.fr_guess(uuid, int, int) to authenticated;

-- Every minute: send the picks and nudges that are due.
create or replace function public.delayed_poll_notifications() returns void
language plpgsql security definer set search_path = public as $$
declare
  r record;
begin
  for r in
    with due as (
      update public.poll_votes set notified = true
       where not notified and notify_at <= now()
      returning target, question
    )
    select target, question from due
  loop
    begin
      perform public.notify(r.target, 'poll', null, 'poll', r.question);
    exception when others then null; -- one bad row never stops the rest
    end;
  end loop;

  for r in
    with due as (
      update public.fr_nudges set sent = true
       where not sent and due_at <= now()
      returning subject, week
    )
    select subject, week from due
  loop
    -- Not if they've already answered all their questions by now.
    if (select count(*) from public.fr_answers where user_id = r.subject and week = r.week) >= 5 then
      continue;
    end if;
    begin
      perform public.push_to(array[r.subject],
        '👀 Your 25 are guessing what you''d do',
        'Answer for yourself before they decide for you.', '/app/polls', 'fr-nudge');
    exception when others then null;
    end;
  end loop;
end $$;
revoke all on function public.delayed_poll_notifications() from public, anon, authenticated;

do $$
begin
  perform cron.schedule('25-poll-picks', '* * * * *', 'select public.delayed_poll_notifications()');
exception when others then
  raise notice 'pg_cron not available; poll picks will not be notified';
end $$;
