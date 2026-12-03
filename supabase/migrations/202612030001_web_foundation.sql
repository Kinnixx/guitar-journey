-- Development only until the two-account acceptance check is complete.
create table public.songs (
  id integer generated always as identity primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  artist text not null check (char_length(btrim(artist)) between 1 and 200),
  progress smallint not null check (progress between 0 and 100),
  bpm smallint not null check (bpm between 20 and 400),
  goal smallint not null check (goal between 20 and 400),
  color text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  unique (owner_id, id)
);
create table public.practice_sessions (
  id integer generated always as identity primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  song_id integer not null,
  practice_date date not null check (practice_date between date '1900-01-01' and (statement_timestamp() at time zone 'Pacific/Kiritimati')::date),
  duration smallint not null check (duration between 1 and 1440),
  bpm smallint not null check (bpm between 20 and 400),
  progress smallint not null check (progress between 0 and 100),
  motivation smallint not null check (motivation between 1 and 10),
  notes text not null default '' check (char_length(notes) <= 4000),
  foreign key (owner_id, song_id) references public.songs(owner_id, id) on delete cascade
);
create index practice_sessions_owner_date_idx on public.practice_sessions(owner_id, practice_date desc, id desc);
create index practice_sessions_owner_song_idx on public.practice_sessions(owner_id, song_id);
alter table public.songs enable row level security;
alter table public.practice_sessions enable row level security;
revoke all on public.songs, public.practice_sessions from public, anon, authenticated;
grant select, delete on public.songs, public.practice_sessions to authenticated;
grant insert (title, artist, progress, bpm, goal, color) on public.songs to authenticated;
grant update (title, artist, progress, bpm, goal, color) on public.songs to authenticated;
grant insert (song_id, practice_date, duration, bpm, progress, motivation, notes) on public.practice_sessions to authenticated;
grant update (practice_date, duration, bpm, progress, motivation, notes) on public.practice_sessions to authenticated;
grant usage on sequence public.songs_id_seq, public.practice_sessions_id_seq to authenticated;
create policy own_songs on public.songs for all to authenticated
using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy own_sessions on public.practice_sessions for all to authenticated
using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
