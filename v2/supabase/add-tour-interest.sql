-- Run once in Supabase -> SQL Editor.
-- Counts "I'm interested" taps on trips and experiences (Things to do nearby / Add an experience),
-- so admin can see which tours people want before Viustay runs any.
create table if not exists public.tour_interest (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  experience text not null check (char_length(experience) <= 60),
  title text check (char_length(title) <= 120),
  area text check (char_length(area) <= 80),
  listing_id text check (char_length(listing_id) <= 60),
  booking_ref text check (char_length(booking_ref) <= 40),
  source text check (char_length(source) <= 40),
  page text check (char_length(page) <= 60)
);
alter table public.tour_interest enable row level security;

-- Anyone on the site can add a tap; nobody but admins can read them.
drop policy if exists "anyone can add tour interest" on public.tour_interest;
create policy "anyone can add tour interest" on public.tour_interest
  for insert to anon, authenticated with check (true);
drop policy if exists "admins read tour interest" on public.tour_interest;
create policy "admins read tour interest" on public.tour_interest
  for select to authenticated using (public.is_admin());
grant insert on public.tour_interest to anon, authenticated;
grant select on public.tour_interest to authenticated;
