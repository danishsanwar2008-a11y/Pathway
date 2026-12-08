-- Who can apply to each EC. Paste into Supabase > SQL Editor and run. Safe to run more than once.
--   eligibility: whole-program limits only, from the official page. Allowed values:
--     girls, boys, us_citizen_or_pr, lower_income, nationality, disability. Empty = open to anyone.
--   who_can_apply: one short line in our own words, shown on EC pages and cards.
-- The roadmap uses these (src/lib/ecScoring.js): income and nationality limits are never
-- suggested, girls/boys and disability-only programs only when the student chose to include them, and citizenship
-- limits get a note.
alter table public.opportunities add column if not exists eligibility text[] not null default '{}';
alter table public.opportunities add column if not exists who_can_apply text;
