# Moving Pathway from Base44 to Claude Code

Goal: an exact replica of the current Pathway app, running on your own machine
and hosting, with no Base44 dependency. Read `CLAUDE.md` first — it holds every
product decision. This file only covers the move.

## What carries over unchanged (~95% of the app)

Standard React 18 + Vite + Tailwind + shadcn/ui + Framer Motion + Recharts +
jsPDF. Everything in `src/` except the files listed below works as-is:
quiz, adaptive branching, rules engine, profile, year roadmap (both layouts),
timeline, View drawer, Doing now, Remix, Explore ECs + filter bar + swap-back,
Progress, Guides, Course planner placeholder, PDF export. All student data
lives in localStorage (`src/lib/storage.js`), so nothing needs migrating for it.

## The only Base44-specific pieces (replace these)

| File | What it uses | Replace with |
|---|---|---|
| `vite.config.js` | `@base44/vite-plugin` | Plain `react()` plugin only |
| `package.json` | `@base44/sdk`, `@base44/vite-plugin` | Remove both |
| `src/api/base44Client.js` | SDK client | Delete; add `src/api/db.js` (see below) |
| `src/lib/app-params.js` | SDK access token | Delete |
| `src/lib/AuthContext.jsx`, `src/components/UserNotRegisteredError.jsx` | Base44 auth gate | Remove the `AuthProvider` wrapper in `App.jsx` (Phase 1 has no login) |
| `src/pages/Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx`, `OAuthConsent.jsx` | Base44 auth pages | Delete (accounts are a later phase) |
| `src/lib/PageNotFound.jsx` | SDK import | Remove the SDK import |
| `src/lib/analytics.js` | `window.base44.analytics.track` | Keep the local queue; optionally send to PostHog / Plausible / a `behavior_events` table |
| `src/components/landing/HeroSearch.jsx`, `CredibilityPanel.jsx`, `src/pages/SearchResults.jsx` | `base44.entities.Opportunity` | `db.searchOpportunities()`, `db.featured()`, `db.count()` |
| `src/components/ui/image.jsx`, `image-helpers.js` | Base44 image CDN mapping | Plain `<img>` |
| `AGENTS.md` | Base44 agent conventions | Delete, or fold anything useful into `CLAUDE.md` |
| `base44/` folder | Entity schemas | Keep as reference for the database tables, then delete |

## Database (the EC library)

`base44/entities/Opportunity.jsonc` is the full EC schema (fields, subfields,
experience types, cost, aid, season, …). It's currently empty.

Recommended: **Supabase** (Postgres, free tier, accounts later).
1. Create a table `opportunities` with the same columns as `Opportunity.jsonc`
   (arrays as `text[]`, booleans, numbers, dates).
2. Add `src/api/db.js` exposing `searchOpportunities(q)`, `featured(limit)`,
   `count()`, `listOpportunities(filters)` using `@supabase/supabase-js`.
3. Keep `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
   (anon key + row-level security: public read, no public write).

Simpler start: a static `src/data/opportunities.json` with the same fields,
behind the same `db.js` functions. Swap to Supabase later without touching UI.

## Steps in Claude Code

1. Clone the repo, open it in Claude Code, run `npm install`.
2. Prompt: *"Read CLAUDE.md and MIGRATION.md. Remove every Base44 dependency
   listed in MIGRATION.md, keep the UI and behavior exactly the same, then run
   `npm run build` and `npm run dev` and show me it works."*
3. Click through: landing → quiz (focused + explorer + under-13 paths) →
   profile → roadmap (both layouts, swap, move, add, remove, undo, PDF) →
   Explore ECs (filters, search, swap-back) → Progress → Guides.
4. Deploy to Vercel or Netlify (build: `npm run build`, output: `dist`).
   Add SPA rewrites so routes like `/roadmap` load `index.html`.
5. Update `CLAUDE.md` section 10 ("How to work on this app") for the new
   stack: git branches/worktrees instead of Base44 checkpoints, `npm run dev`
   for previews, Agentation for UI feedback.
6. Keep the Base44 app live until the new deployment is verified.
