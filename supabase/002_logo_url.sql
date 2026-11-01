-- Adds the logo shown on Explore cards and EC pages. Run once in the Supabase SQL
-- editor. Until it has a value, an EC shows its organization's initials instead.
alter table public.opportunities add column if not exists logo_url text;
