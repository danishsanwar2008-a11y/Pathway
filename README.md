# Pathway

Extracurricular strategy and roadmap platform for middle and high school
students. "Don't just build a résumé. Build your path."

Product decisions and the code map live in `CLAUDE.md`.

## Run locally

Requires Node 20+.

```bash
npm install
npm run dev      # http://localhost:5173
```

## Build

```bash
npm run build    # outputs to dist/
npm run preview  # serve the built site locally
```

## Deploy

Any static host works (Vercel, Netlify). Build command `npm run build`,
output directory `dist`. Add an SPA rewrite so routes like `/roadmap` serve
`index.html`.

## Data

- Student data (quiz, profile, roadmap) stays in the browser's localStorage
  (`src/lib/storage.js`). There is no login or backend in Phase 1.
- The EC library is read through `src/api/db.js`, backed by the Supabase
  `opportunities` table (read-only for the public `anon` role). Table SQL:
  `supabase/001_opportunities.sql`. Field definitions: `docs/entities/`.
- Copy `.env.example` to `.env.local` and add `VITE_SUPABASE_ANON_KEY`. Set the
  same two `VITE_SUPABASE_*` variables in Vercel for deploys.

## Import ECs

One-time setup:

1. Run `supabase/003_import_ready.sql` in the Supabase SQL Editor. It adds the import
   columns and creates the public `ec-logos` bucket.
2. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`. The service
   role key can change anything in the database, so never commit it, never give it a
   `VITE_` prefix, and don't add it to Vercel. Check with `npm run check:secrets`.

To import:

1. Copy `data/ecs-template.csv` to `data/ecs.csv` and fill it in.
2. `npm run import:ecs -- --dry-run` checks every row and writes nothing.
3. `npm run import:ecs` adds and updates rows by `slug`, then prints what was added,
   updated, and rejected, with a reason for each rejected row.
4. `npm run import:logos` fetches a logo for rows with `logo_source_url` and no
   `logo_url`. Add `-- --dry-run` to list them first.

Excel batches:

- `npm run import:ecs -- --file data/ecs-batch-2.xlsx --dry-run` reads an `.xlsx` file
  (sheet `ECs`) with the same columns and rules as the CSV. Drop `--dry-run` to import.
- `npm run ec:sheet -- data/batch-2 data/ecs-batch-2.xlsx` builds a formatted sheet from
  research files (`rows-*.json`, optional `skip.json`, `review.json`, `last-verified.txt`),
  with dropdowns for allowed values, an Allowed values sheet, and a Spot-check sheet.

CSV rules:

- Leave a cell blank when you don't know the value. It's saved as NULL, never 0 or false.
- Blank overwrites: on an existing row, a blank cell clears that field. Leave a whole
  column out of the CSV to keep what's there.
- These columns can't be NULL, so a blank keeps the existing value (or the default on a
  new row): `fields`, `subfields`, `experience_types`, `skills`, `first_steps`,
  `cost_verified`, `active`, `featured`.
- Lists go in one cell, separated by semicolons: `research; competition`.
- `slug` is made from the name if blank. Don't change it later, or the import will add
  a new row instead of updating the old one.
- `logo_url` isn't a CSV column, because `import:logos` sets it.
- Named opportunities need `official_url`, `last_verified`, and `source` or
  `source_urls`.
- `prerequisites` is what the application needs, items separated by semicolons, starting
  with the essay line: `Essay: Required (a 300-word personal statement); Transcript; Two
  recommendation letters`. EC pages show it as "What you need to apply".
- Write dates as `YYYY-MM-DD`. Only set `deadline` when it's verified for the current
  cycle, because the site shows a countdown to it.
