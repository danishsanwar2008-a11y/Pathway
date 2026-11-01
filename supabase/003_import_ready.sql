-- Prepares the opportunities table for bulk import, and creates the logo bucket.
-- Paste into Supabase > SQL Editor and run. Safe to run more than once.

-- From 002, in case it hasn't been run yet.
alter table public.opportunities add column if not exists logo_url text;

alter table public.opportunities add column if not exists slug text;
alter table public.opportunities add column if not exists first_steps text[] not null default '{}';
-- Where each fact was verified. Null means none recorded yet.
alter table public.opportunities add column if not exists source_urls text[];
-- Where import-logos.mjs downloads the logo from.
alter table public.opportunities add column if not exists logo_source_url text;

-- Give existing rows a slug from their name. Rows with the same name get -2, -3, ...
update public.opportunities as o
set slug = numbered.slug
from (
  select
    id,
    base || case when rn > 1 then '-' || rn else '' end as slug
  from (
    select
      id,
      base,
      row_number() over (partition by base order by created_at, id) as rn
    from (
      select
        id,
        created_at,
        coalesce(
          nullif(trim(both '-' from regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')), ''),
          'ec'
        ) as base
      from public.opportunities
      where slug is null
    ) as named
  ) as ranked
) as numbered
where o.id = numbered.id;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'opportunities_slug_key'
      and conrelid = 'public.opportunities'::regclass
  ) then
    alter table public.opportunities add constraint opportunities_slug_key unique (slug);
  end if;
end;
$$;

-- Public logo bucket. Anyone can view a logo by its URL. Only the service role key
-- can upload, because no upload policy is added here.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ec-logos',
  'ec-logos',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do nothing;
