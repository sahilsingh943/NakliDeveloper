-- One row per person and video: whether it is on My List, how far they watched, and their notes.
-- Names and emails live in auth.users, which Supabase Auth manages.
create table public.saved (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  video_id text not null check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  listed_at timestamptz,
  progress jsonb check (jsonb_typeof(progress) = 'object' and octet_length(progress::text) < 500),
  notes jsonb not null default '[]' check (jsonb_typeof(notes) = 'array' and octet_length(notes::text) < 200000),
  primary key (user_id, video_id)
);

alter table public.saved enable row level security;

create policy "People reach only their own rows" on public.saved
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.saved from anon, authenticated;
grant select, insert, update on public.saved to authenticated;
