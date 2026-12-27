create table public.reviews (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null,
  vocab_id text not null,
  direction text not null check (direction in ('recognise', 'produce')),
  rating text not null check (rating in ('again', 'hard', 'good', 'easy')),
  reviewed_at timestamptz not null check (isfinite(reviewed_at)),
  position bigint generated always as identity,
  primary key (user_id, id)
);

create table public.finished_lessons (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null,
  lesson_id text not null,
  finished_at timestamptz not null check (isfinite(finished_at)),
  position bigint generated always as identity,
  primary key (user_id, id)
);

create unique index reviews_by_position on public.reviews (user_id, position);
create unique index finished_lessons_by_position on public.finished_lessons (user_id, position);

alter table public.reviews enable row level security;
alter table public.finished_lessons enable row level security;

revoke all on public.reviews, public.finished_lessons from public, anon, authenticated;
grant select, insert on public.reviews, public.finished_lessons to authenticated;

create policy "Owners read their reviews" on public.reviews
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Owners add their reviews" on public.reviews
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "Owners read their finished lessons" on public.finished_lessons
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Owners add their finished lessons" on public.finished_lessons
  for insert to authenticated with check (user_id = (select auth.uid()));

create function public.add_progress_one_device_at_a_time() returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(auth.uid()::text, 0));
  return null;
end;
$$;

create trigger one_device_at_a_time before insert on public.reviews
  for each statement execute function public.add_progress_one_device_at_a_time();
create trigger one_device_at_a_time before insert on public.finished_lessons
  for each statement execute function public.add_progress_one_device_at_a_time();
