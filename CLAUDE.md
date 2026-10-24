# CLAUDE.md — Pathway

Also follow `AGENTS.md` (Base44 repo conventions). This file is the project brief: read it fully before any work on this app, and update it when a decision changes.

## 1. What Pathway is

An extracurricular strategy and roadmap platform for middle and high school students (parents later).
Tagline: "Don't just build a résumé. Build your path."

**The roadmap is the product.** Not the quiz, not the database, not the AI. A student should leave knowing what to do first, why, what it costs, how much time it takes, and what comes next.

Positioning vs. ExtracurricularHub (competitor, ~1,600+ listings, 7-question quiz, flat list output): Pathway has a deeper adaptive quiz, never dumps a giant list on the student, turns results into a sequenced roadmap, and adds the founder's own guides. Same real-world programs can appear on both sites; the advantage is presentation and sequencing. Never copy their data or descriptions.

The founder (a Purdue engineering student) writes all Guides content himself. Do not generate guide content.

## 2. Site structure

Two sides:
- **Guides** (founder-written): getting-started guide; freshman / sophomore / junior / senior guides; college-specific guides (MIT, Georgia Tech, Purdue, UT Austin, more later); mentors section (e.g. essay reviewers, contact via form, listed only with their permission); generic advice (start a club, independent project, etc.); Meet the Founder (later).
- **Research Tool**: quiz → profile → post-quiz page with two tabs: **Roadmap** | **Explore ECs**.

Top nav (black bar, gold primary CTA "Build My Roadmap"):
- **Research Tool**: scrolls to the landing-page research tool section.
- **Guides**: hover dropdown (tap on mobile) listing the guides.
- **My Roadmap**: opens the roadmap only if the quiz is done; otherwise scrolls to the take-the-quiz CTA.
- **Progress**: feel-good stats page (ECs explored, ECs added, stages filled, days since starting). Every number must be real; empty state points to the quiz before the quiz is taken.

## 3. Non-negotiable product rules

- **Deterministic rules engine picks the roadmap** (`src/lib/recommendationEngine.js`). AI may only write "Why you / Why now / What next / This week" text, as validated JSON, with template fallbacks (`src/lib/explanationGenerator.js`). The site must work without AI.
- **Never fabricate** programs, organizations, costs, deadlines, requirements, selectivity, or acceptance rates. Unknown = "Not verified". Never assume an unverified cost is free.
- Named opportunities need: official URL, source, last verified date. Stale data is labeled.
- No admissions scores, no "colleges love this", no "MIT looks for X" unless an authoritative source says so.
- Never encourage EC collecting. "Go deeper", not "do more". About 5–6 core experiences per roadmap.
- Stages (in order): EXPLORE → FOUNDATION → DEVELOPMENT → REAL_WORLD → SELECTIVE → SIGNATURE. Not every student needs every stage. First step is accessible unless the student has real experience. No Selective step before a preparation step.
- Constraints (budget, hours/week, travel, online) are hard limits, editable on the roadmap, and rebuild it. Replacement at the same stage; never show "No recommendation available" when an alternative exists.
- "I don't know" is always a valid answer.

## 4. Privacy (students may be minors)

- No login required in Phase 1. Quiz answers, profile, roadmap, edits, constraints stay in localStorage (`src/lib/storage.js`). Keep data structures migration-ready for accounts later.
- Age gate before the quiz (`src/components/AgeGate.jsx`, stored as `pathway.ageGate = { is13 }`).
- **Under 13: guest mode** — state only (no ZIP), **no open-text questions anywhere**, open-text survey fields hidden.
- 13+: ZIP optional. Never collect name, email, or exact address.
- Free-text answers: optional, show "Don't include names or personal info", never shown in admin analytics.
- Feedback and analytics are anonymous and aggregate only (`src/lib/analytics.js`). "Clear my data" must erase everything local.

## 5. Quiz (current agreed design)

One question at a time, progress bar, Back + explicit Continue. Data in `src/lib/quizData.js`, session logic in `src/lib/quizSession.js`, UI in `src/components/quiz/QuizQuestion.jsx`, page `src/pages/Quiz.jsx`. Multiple choice drives all branching; free text never decides the path.

Flow:
1. Grade
2. Certainty
   - "Know exactly" / "General direction" → Field (up to 2) → subfield question for each chosen field. "Something else" → short text box.
   - "Several interests" / "Exploring" / "No idea" → "What would you try for one month?" (up to 2), mapped to fields.
3. What do you already do outside of class? (up to 5)
   - 0–2 or "Nothing yet" → "What's held you back so far?"
   - 3–5 → "What do you want to do with what you're already doing?" (deeper / related / different / not sure) + optional text "Tell us about the activity you care most about."
4. What sounds most satisfying? (up to 3) — asked exactly once.
5. Where would you most enjoy spending your time? (up to 2)
6. Competition
7. Join or create
8. What do you most want to develop? (up to 2)
9. What kind of experience sounds most exciting? (up to 2)
10. Hours per week
11. Budget
12. Travel + location (ZIP optional for 13+, state only for under 13)
13. Optional final free response: "If high school went perfectly, what would you have built, done, or become known for?"

Cut on purpose: "How do you prefer to learn", "What should we prioritize", multiple-choice "What do you hope high school gives you".

Every answer value is a tag. Quiz values, Explore filters, and database fields must use the same vocabulary.

## 6. Roadmap + Explore ECs (agreed, not all built yet)

- Roadmap becomes a horizontal map (subway-map feel): columns = stages left→right in strict stage order, rows = lanes/paths, ECs = stations, lines converge. Fits one screen on desktop; vertical on mobile.
- Click a station → menu: View details · Swap this EC (3 same-stage, same-lane alternatives) · Pick something else (goes to Explore ECs) · Not for me (asks why, replaces) · Rate fit (thumbs up/down) · Mark started/done (feeds Progress) · Remove.
- Swap flow: Pick something else → Explore ECs shows "Replacing: <EC> · Cancel" → student filters, opens an EC → "Swap into my roadmap" replaces the station. If the new EC is a different stage: small note ("This is a Selective-level EC. It'll go in your Selective column."), Continue / Pick another; it moves to its own stage column and the vacated spot becomes an empty dotted "+ Add an EC" box (no auto-fill). Undo toast for a few seconds after any change. Already-added ECs show "Already on your roadmap". Keep editing simple.
- Opening Explore ECs from the tab (not a station) = "Add this to my roadmap" (adds, doesn't replace).
- Remix my roadmap stays (whole-roadmap regenerate: more hands-on, more research, etc.).
- Roadmap shows only real ECs once the database exists. Generic activity types move to the Advice content in Guides, with a small "New to this? Start here" link from the roadmap for unsure students.

## 7. Database plan (next major build)

- Order: lock the shared tag list (fields, subfields, experience types, other filters) → build ~1,000 real ECs in the `Opportunity` entity (`base44/entities/Opportunity.jsonc`) in batches from official sources → overhaul Explore filters → enable the landing-page search bar.
- Each EC needs at least: name, organization, official_url, application_url, field + subfields, experience type, stage, selectivity, grade range, format, location/state, cost + financial aid + stipend, timing/season, hours/week, application required, prerequisites, leads_to, own-words description, last_verified, active, featured.
- When the database goes live, explicitly override the old Phase 1 rules "use experience types only" and "no searchable database".

## 8. Design system

- Gold, black, white. Light-first (warm off-white background); black for dramatic sections and primary buttons; gold as accent only, never as body text on white.
- Tokens live in `src/index.css` (`--background`, `--primary`, `--accent`, `--gold`, `--gold-deep`, `--champagne`, `--line`, …) and `tailwind.config.js`. Never hard-code colors.
- Fonts: Instrument Serif (display) + Inter (body).
- Feel: premium startup, restrained motion, respects `prefers-reduced-motion`, mobile-first.

## 9. Code map

- Pages: `src/pages/` — Landing, Quiz, Profile, Roadmap, Explore, Feedback, SearchResults.
- Engine: `src/lib/recommendationEngine.js` (`answersToTags`, constraints, scoring, `generateRoadmap`, `remixRoadmap`, `findAlternatives`).
- Experience library (generic Type A experiences, temporary): `src/lib/experienceLibrary.js`.
- Profile traits with evidence: `src/lib/profileBuilder.js`.
- Roadmap UI: `src/components/roadmap/` (MindMapView, MobileBranchFlow, NodeDetailPanel, RoadmapNode, branchMeta).
- Explore UI: `src/components/explore/`.
- Landing: `src/components/landing/`.
- Entities: `base44/entities/`.

## 10. How to work on this app (for Claude)

1. Read this file, then orient with list_directory / read_file / grep before changing anything.
2. Show the founder the plan for any non-trivial change before editing.
3. Checkpoint before a set of changes and after finishing it (`create_checkpoint` with a clear name). Auto-commits are not restore points.
4. Pick one path per change: direct code edits, or a Base44 builder turn (uses credits). Never both for the same change, and never edit files while the app status is `processing`.
5. Writing a file is the deploy. Do not run `base44 deploy` / push commands.
6. Verify with `npm run build` (and a preview check) before reporting done.
7. Keep changes focused; when changing an answer's shape (single → multi), update every consumer: `recommendationEngine.js`, `profileBuilder.js`, `explanationGenerator.js`, remix logic.
8. Explain changes to the founder in plain language.
