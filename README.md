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
