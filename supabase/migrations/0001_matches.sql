create table if not exists public.matches (
  id bigint generated always as identity primary key,
  nickname text not null check (char_length(nickname) between 1 and 24),
  character text not null,
  drama text not null,
  emoji text not null,
  tagline text not null,
  created_at timestamptz not null default now()
);

alter table public.matches enable row level security;

create policy "anon can insert matches"
  on public.matches for insert to anon with check (true);

create policy "anon can read matches"
  on public.matches for select to anon using (true);

alter publication supabase_realtime add table public.matches;

-- Seed 3 example rows so the wall is never empty during the demo
insert into public.matches (nickname, character, drama, emoji, tagline) values
  ('Demo', 'Ri Jeong-hyeok', 'Crash Landing on You', '🪖', 'I''ll protect you. Quietly. Forever.'),
  ('Demo', 'Yoon Se-ri', 'Crash Landing on You', '👠', 'I built this empire. I''ll decide who joins me.'),
  ('Demo', 'Sung Deok-sun', 'Reply 1988', '🎮', 'Life''s a mess. Let''s dance through it.');
