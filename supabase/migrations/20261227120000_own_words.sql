create table public.own_words (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null,
  vocab_id text not null check (starts_with(vocab_id, 'own:')),
  word jsonb check (jsonb_typeof(word) = 'object'),
  changed_at timestamptz not null check (isfinite(changed_at)),
  position bigint generated always as identity,
  primary key (user_id, id)
);

create unique index own_words_by_position on public.own_words (user_id, position);

alter table public.own_words enable row level security;

revoke all on public.own_words from public, anon, authenticated;
grant select, insert on public.own_words to authenticated;

create policy "Owners read their own words" on public.own_words
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Owners add their own words" on public.own_words
  for insert to authenticated with check (user_id = (select auth.uid()));

create trigger one_device_at_a_time before insert on public.own_words
  for each statement execute function public.add_progress_one_device_at_a_time();
