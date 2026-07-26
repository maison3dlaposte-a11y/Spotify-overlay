create table if not exists public.spotify_users (
  id uuid primary key default gen_random_uuid(),
  display_name text,
  spotify_refresh_token text not null,
  created_at timestamptz default now()
);

alter table public.spotify_users enable row level security;

revoke all on table public.spotify_users from anon, authenticated;
