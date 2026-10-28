-- Pathway EC database: opportunities table.
-- Mirrors docs/entities/Opportunity.jsonc. Paste into Supabase > SQL Editor and run once.
-- The site only reads; rows are added from the Supabase dashboard (which bypasses RLS).

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),

  name text not null,
  organization text,
  description text,
  official_url text,
  application_url text,
  source text,

  category text,
  sub_category text,
  fields text[] not null default '{}',
  subfields text[] not null default '{}',
  experience_types text[] not null default '{}',
  skills text[] not null default '{}',

  stage text check (stage in ('EXPLORE', 'FOUNDATION', 'DEVELOPMENT', 'REAL_WORLD', 'SELECTIVE', 'SIGNATURE')),
  opportunity_type text not null check (opportunity_type in ('experience_type', 'named_opportunity')),
  selectivity text check (selectivity in ('open', 'moderate', 'selective', 'very_selective')),
  application_required boolean,

  minimum_grade integer,
  maximum_grade integer,
  minimum_age integer,
  check (minimum_grade is null or maximum_grade is null or minimum_grade <= maximum_grade),

  format text check (format in ('in_person', 'online', 'hybrid')),
  online_available boolean,
  location text,
  state text,
  travel_required text,

  -- Unknown cost stays null ("Not verified"); never default to 0.
  cost numeric(10, 2) check (cost is null or cost >= 0),
  cost_type text check (cost_type in ('free', 'low', 'moderate', 'high', 'variable')),
  cost_verified boolean not null default false,
  financial_aid boolean,
  stipend boolean,

  weekly_hours_min integer,
  weekly_hours_max integer,
  check (weekly_hours_min is null or weekly_hours_max is null or weekly_hours_min <= weekly_hours_max),

  season text check (season in ('summer', 'school_year', 'year_round')),
  usual_deadline_month text,
  deadline date,

  team_or_individual text check (team_or_individual in ('team', 'individual', 'either')),
  prerequisites text,
  leads_to text,
  how_to_start text,

  last_verified date,
  active boolean not null default true,
  featured boolean not null default false,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Explore filters match inside these array columns.
create index opportunities_fields_idx on public.opportunities using gin (fields);
create index opportunities_subfields_idx on public.opportunities using gin (subfields);
create index opportunities_experience_types_idx on public.opportunities using gin (experience_types);
create index opportunities_active_featured_idx on public.opportunities (active, featured);

-- Keep updated_at current on every edit.
create function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger opportunities_set_updated_at
  before update on public.opportunities
  for each row execute function public.set_updated_at();

-- Read-only public access: anon can SELECT active rows, nothing else.
alter table public.opportunities enable row level security;

create policy "Public can read active opportunities"
  on public.opportunities
  for select
  to anon
  using (active = true);

-- Automatic table exposure is off, so grant explicitly (SELECT only).
grant usage on schema public to anon;
grant select on public.opportunities to anon;
