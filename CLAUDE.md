# CLAUDE.md — Pathway

This file is the project brief: read it fully before any work on this app, and update it when a decision changes.

## 1. What Pathway is

An extracurricular strategy and roadmap platform for middle and high school students (parents later).
Tagline (founder, Nov 29, 2026; library first): "Explore the extracurricular library and build your roadmap." The old "Don't just build a résumé. Build your path." is retired.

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

Landing hero (built Oct 31): full-width search at the top with a "Take me to the Research Tool" button under it, then the headline, subhead and Build My Roadmap, then one slim row of trust points as stops along a dashed gold trail (`CredibilityPanel.jsx`). On wide screens (xl and up), two columns of real ECs from the database drift slowly in the side margins, left up and right down (`HeroExamples.jsx`); each card opens its EC page, they pause on hover and stay still for reduced motion. It must stay unique: no "Featured this week" card with stat tiles. The search reads the `opportunities` table: results open `/ecs/<slug>`, and Enter opens Explore with `?q=`. The placeholder examples (`SEARCH_EXAMPLES` in `HeroSearch.jsx`) must return results today.

Below the hero (founder, Nov 29, 2026; built from the approved mockups `public/mockups/scroll-story.html` and `public/mockups/landing-demo.html`; the page is light, and the story has its own Light/Dark switch, light by default):
- **Scroll story** (`ScrollStory.jsx`, engine in `landing/scrollStory/`, anchor `#how-it-works`): a full-screen pinned scene that replaced the old framer-motion story. A WebGL2 spacetime lattice bends around a black ball. The founder's lines play over it, EC cards scatter, snap into a grid, sort into lanes and line up as the right six. The quiz flies by at light speed, and each question holds long enough to read. Then come the four year slides and a curved library wall of real ECs, where "space" is typed, three books glow and one is added to 10th grade. It ends on the assembled roadmap and Build My Roadmap. The library's "N real programs" uses the live `count()`, with 610 as the fallback. It draws only while something moves, cleans up when the page is left, and shows a still frame under reduced motion. It is 50 screens tall (40 on phones), slowed twice by the founder on Nov 29, 2026.
- **Why Pathway** (`ComparisonSection.jsx`, mockup `public/mockups/why-pathway.html`): the student chooses and Pathway helps. A grey typical-directory panel beside a real EC card (ISSDC facts and first steps from `data/batch-5`), then four short points. Never say Pathway picks for the student.
- **Demo** (`DemoSection.jsx`, engine in `landing/demo/`): plays once when it comes into view, with no clicks while it plays (Pause and Skip under it). It covers a fast quiz pass, the roadmap, first steps ticked, and a swap through Explore ECs using the app's real ⋯ menu. Then it becomes a small playground with Replay. Under reduced motion it opens straight to the playground.
- Both use real ECs and facts from `data/batch-*`, written into their engines, and colours from `src/index.css` tokens. Change their copy or ECs in the engine files.

## 3. Non-negotiable product rules

- **Deterministic rules engine picks the roadmap** (`src/lib/recommendationEngine.js`), and every item comes from our data. Since Nov 20, 2026 every roadmap item is a real EC from the database, plus the student's goal; generic starter moves live only in Guides (section 6). The only AI is a small model running in the student's browser that turns text answers into tags the student confirms (section 5); it never picks items and never writes roadmap text. "Why you / Why now / What next / This week" text is template-based (`src/lib/explanationGenerator.js`), personalized with the confirmed tags. The site must work without AI: if the model isn't available, a silent keyword backup does the tagging.
- **Never fabricate** programs, organizations, costs, deadlines, requirements, selectivity, or acceptance rates. Unknown = "Not verified". Never assume an unverified cost is free.
- Named opportunities need: official URL, source, last verified date. Stale data is labeled.
- No admissions scores, no "colleges love this", no "MIT looks for X" unless an authoritative source says so.
- Never encourage EC collecting. "Go deeper", not "do more". Suggest 2–3 ECs per year, never more than 3 (12th lighter), so the total scales with how many years the student has left. Students can add or remove freely.
- Stages (in order): EXPLORE → FOUNDATION → DEVELOPMENT → REAL_WORLD → SELECTIVE → SIGNATURE. Not every student needs every stage. First step is accessible unless the student has real experience. No Selective step before a preparation step.
- Constraints (budget, hours/week, travel, online) are hard limits for everything the engine suggests, editable on the roadmap, and rebuild it. A rebuild changes only untouched items, so an item the student kept can sit outside a new limit; its card then shows a small note ("Over your budget", "More hours than you set", "Farther than you set") with "Find a swap", and is never blocked. Replacement at the same stage; never show "No recommendation available" when an alternative exists.
- **Limits for real ECs (founder, Nov 20, 2026; `src/lib/ecScoring.js`):** a verified price must fit the budget. An unknown price is allowed on every budget except "Free only" (the card says "Cost not verified"); a stored price band can only rule an EC out. A program priced over the budget that offers financial aid can appear, with the note "Over your budget · financial aid available" and a lower score, so a better-fitting EC within budget wins; the best one that just missed the cut is the last of the 3 swap options. Grade ranges are checked against the year an EC sits in. Local-only programs need the student's state (state answer, or ZIP through `src/data/zipStates.js`, on the device only); an in-person program in another state needs Anywhere travel unless it can be done online, whatever travel the program lists (enforced in `travelNeeded` since Nov 30, 2026). Unknown hours, grades or travel never block.
- **Who can apply (founder, Nov 20, 2026):** each EC's `eligibility` (girls, boys, us_citizen_or_pr, lower_income, nationality) and `who_can_apply` come from its official page, and only whole-program limits are flagged. Programs limited by income or nationality are never suggested on roadmaps or as swaps (Explore only), since we never ask about either. Girls-only and boys-only programs are suggested only when the student chose to include them (optional quiz question `programs_for`). Citizenship-limited programs stay, with the note "US citizens and permanent residents only". EC pages, Explore cards and the roadmap panel show "Who can apply".
- "I don't know" is always a valid answer.

## 4. Privacy (students may be minors)

- No login required in Phase 1. Quiz answers, profile, roadmap, edits, constraints stay in localStorage (`src/lib/storage.js`). Keep data structures migration-ready for accounts later.
- Age gate before the quiz (`src/components/AgeGate.jsx`, stored as `pathway.ageGate = { is13 }`).
- **Under 13: guest mode** — state only (no ZIP), **no open-text questions anywhere**, open-text survey fields hidden.
- 13+: ZIP optional. Never collect name, email, or exact address.
- Free-text answers: optional, never shown in admin analytics. Every text box shows "Your written answers stay on your device and help personalize your roadmap. Don't include names or personal info."
- In-browser AI model: free to run, and nothing the student types leaves the device. The model files (about 48 MB, downloaded once and cached by the browser) are served from our own site, so no third party sees a request. The download starts only when a 13+ student first types in a text box, so students who never type never download it. Under-13 users have no text boxes, so the model never loads for them. Data Saver users skip the download and get the keyword backup. "Clear my data" also deletes the cached model files.
- The optional `programs_for` answer (include programs for girls / for boys / only open ones) only decides which programs are shown. It is not a gender field, never leaves the device, and is asked of under-13 students too (no text box).
- Feedback and analytics are anonymous and aggregate only (`src/lib/analytics.js`). "Clear my data" must erase everything local.

## 5. Quiz (BUILT Oct 24, 2026)

One question at a time, progress bar, Back + explicit Continue. Data in `src/lib/quizData.js`, session logic in `src/lib/quizSession.js`, UI in `src/components/quiz/QuizQuestion.jsx`, page `src/pages/Quiz.jsx`. Multiple choice drives all branching; free text never decides the path on its own and reaches the engine only as tags the student confirms (see "Decided Oct 31" below).

Flow:
1. Grade
2. Certainty
   - "Know exactly" / "General direction" → Field (up to 2) → subfield question for each chosen field. "Something else" → short text box.
   - "Several interests" / "Exploring" / "No idea" → "What would you try for one month?" (up to 2), mapped to fields.
   - Optional text box under the options: "Anything to add? What have you tried, and what do you like so far?" (max 600, hidden for under-13, never affects branching).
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
12b. Optional (added Nov 20, 2026): "Some programs are only for girls or only for boys. Should your roadmap include them?" (`programs_for`: girls / boys / open). Skipping means open only.
13. "What's a goal you're working toward in high school?" (up to 2 chips chosen by the student's fields, plus "Not sure yet"; optional "Or describe your own goal", max 200, which counts as an answer on its own for 13+). Under 13: chips only.
14. Optional final free response: "If high school went perfectly, what would you have built, done, or become known for?"

Cut on purpose: "How do you prefer to learn", "What should we prioritize", multiple-choice "What do you hope high school gives you".

Implementation notes:
- Subfield options live in `FIELD_SUBFIELDS` in `quizData.js` (each has "Not sure yet"); branch questions are `adp_sub_<field>`.
- Branch questions are inserted right after the question that triggers them (`advanceSession` in `quizSession.js`). Only answers to questions already reached can trigger a branch. The session stores question IDs only (`SESSION_VERSION` 4).
- Multi-select answers are arrays; `answersToTags` accepts both strings (old saved data) and arrays.
- Learning style and priority are no longer asked: learning style is derived internally for scoring only (never shown as a trait); priority comes from Remix or the "held you back" answer.
- Text answers: `adp_direction_other`, `adp_deepen_text`, `certainty_text`, `goal_text`, `hs_vision`; location: `zip` (13+) or `state` (under 13). All stripped for under-13 on completion (`UNDER13_REMOVED_ANSWERS` in `quizData.js`).
- Goals live in `src/data/goals.js` (`{ id, label, fields[], relatedTags[], typicalYear, earliestYear }`; empty `fields` = every field; the two years are soft internal hints, never shown as fact). The answer is `hs_goal`. A question with `optionsFor(answers)` shows options based on earlier answers; `options` stays the full list for label lookups, and saved choices that no longer apply are dropped when the question appears.

Every answer value is a tag. Quiz values, Explore filters, and database fields must use the same vocabulary.

**Built Oct 31, 2026:**
- **Edit my answers:** a button on the Profile and Roadmap pages opens `/quiz?from=profile|roadmap`. Once a finished quiz exists, every link to `/quiz` opens this edit mode instead of a blank quiz (`src/pages/Quiz.jsx`), so the dialog always appears. The "Start over with a blank quiz" link at the top of edit mode confirms first, then opens a blank quiz (`createRestartSession`, `restarting: true`); like an edit, it holds its answers apart from the saved ones until submitted, because the saved roadmap depends on them, and it ends with the same dialog. `createEditSession` (`quizSession.js`) rebuilds the question order from saved answers with everything prefilled. Saved answers are not touched until the student submits, so leaving an edit (the X) changes nothing. Changing an answer recalculates only later branch questions; in an edit, branch questions that still apply come back prefilled. Saved on the device for now; database saving comes later with accounts.
- **Resubmitting keeps the student's edits:** the confirm dialog offers "Keep my edits (recommended)" and "Start fresh", and the profile is rebuilt either way. Keep my edits (`rebuildKeepingEdits` in `src/lib/roadmapMerge.js`) keeps everything they touched (added, swapped, moved, or removed items, started/done status, ticked prerequisites, ratings) and rebuilds only untouched items. The engine records hand edits in `roadmap.edits { touched, removed }` because `placements` locks every item on any edit; all roadmap edits must go through the engine functions so they get recorded. Ticked first steps are kept too (`roadmap.prereqDone`). It also keeps the "What you're already doing" organizer, and roadmap constraint overrides unless the student changed that quiz answer. If only text answers changed, the roadmap stays exactly as it was.
- **Constraints and Remix use the same merge:** changing a constraint on the roadmap rebuilds only untouched items, with no prompt. Remix asks first: "Remix rebuilds your roadmap" with "Keep my edits" (`remixKeepingEdits`) or "Remix everything" (the old full rebuild). Both Remix choices can be undone.
- **On-device AI layer:** `interpret(answers)` in `src/lib/interpret.js` is the single swap point (it can later call a server AI without changing the rest of the app). It reads `certainty_text`, `adp_deepen_text`, `activity_names`, `adp_direction_other`, `goal_text` and `hs_vision`. The model (Transformers.js, `Xenova/all-MiniLM-L6-v2`, quantized) runs in `src/workers/interpretWorker.js` and starts loading quietly on the student's first typed character (13+), showing nothing, and failing silently, with no retry that visit. Model files are in `public/models/` (Apache-2.0); the runtime is built from `onnxruntime-web`, with a second plain build only for Safari below 26 without WebGPU. Text is compared by meaning against `src/data/interpretVocabulary.js` (bump `VOCABULARY_VERSION` when it changes); thresholds are 0.4, or 0.5 for goals, which are read only from `goal_text` and `hs_vision`. Keywords in `src/data/keywordMap.js` always run and are merged in; if the model isn't ready about 5 seconds after the last question, keywords are used alone.
- **"Here's what we heard" screen (`src/components/quiz/HeardScreen.jsx`):** after the last question, 13+ only, and only if tags were found. Summary, removable chips (Interests / Focus / Goal), an Add option, and "Looks right — build my roadmap" / "Skip". Confirming saves `answers.ai_tags` (`interests`, `subfields`, `experience_types`, `goal`, `highlights`, `quotes`, `dismissed`). Skip saves none. On Edit my answers it reappears with confirmed tags preselected, and removed tags aren't offered again.
- **Confirmed tags are extra signals only:** `answersToTags` exposes them as `aiInterests`, `aiSubfields`, `aiExperienceTypes` and `aiGoal`, which add a smaller score boost than button answers. Direction and tracks still come from the buttons, and the goal isn't used by the engine yet. "Why you / Why now / What next" stay template-based and mention confirmed tags and the student's own words, only on items related to those tags.

**Decided Oct 31, 2026 (not built yet):**
- **The goal shapes the roadmap:** the goal question is built and saved, but the engine doesn't use it yet. It becomes the end node of the roadmap, and the engine plans backward from it. An achievement such as "Qualify for Regeneron ISEF" or "Write a research paper", not a career. With "Not sure yet", the end node is "Your signature project", chosen from their interests, and the student can edit it later.
- **Goal years are soft hints only:** default placement uses `typicalYear` (the grade most students reach the goal), "Get me ahead" moves toward `earliestYear` (the earliest a strong, ambitious student could realistically reach it), and nothing ever blocks earlier or later placement.

## 6. Roadmap + Explore ECs

**Built Nov 20, 2026 (real ECs on the roadmap; overrides every older mention of path steps or the generic library below):**
- **Only real ECs and the goal.** The builder (`src/lib/roadmapBuilder.js`) picks from the EC catalog (`src/lib/ecCatalog.js`: all active ECs loaded once per visit through `listForRoadmap()` in `src/api/db.js`, slim columns, paged past 1,000 rows; nothing about the student is sent). `src/lib/ecSignals.js` turns each row into an engine item; its derived interests, lane and builds are for scoring only, never shown. Scoring and limits are in `src/lib/ecScoring.js`.
- **Picking:** at most 3 a year (12th: 2), the goal counts in its year, 9th always has one. Planning runs backward from the goal using each EC's stored subfields and experience types against the goal's `relatedTags`. Students who chose a field ("Know exactly" / "General direction") only get ECs in it or sharing a topic they picked, with at most one general program (like a university summer course) on the map. Explorers get a spread of fields. A year can have fewer items when few ECs fit; no placeholders.
- **Unsure mode (`isUnsure`):** "I honestly have no idea", no goal, and "Not sure" on every other question that offers it. Every EC is open to everyone and Explore or Foundation (Development allowed in 11th–12th), ECs with no application come first, and no two in a year share a field.
- **Goals that are real programs** have an `ecSlug` in `src/data/goals.js` (ISEF, American Rocketry Challenge): that EC is never also an item, and the goal card's menu links to its page.
- **Pages:** the quiz loads the catalog while it runs and builds once it's there, with a Try again screen if ECs can't load. The roadmap page loads it too and blocks rebuilds, Remix and goal changes until it has. Old saved roadmaps lose generic items (and their ticks, status and ratings) right away (`stripGeneric`) and fill those spots with real ECs once the catalog loads (`fillWithEcs`), keeping ECs the student added.
- **Cards and panel:** cards show the logo or initials, organization, cost and any limit note. Clicking an EC card opens its own page (`/ecs/<slug>`), and its menu sits on a separate ⋯ button; "View details" in that menu opens the page too (founder, Nov 29, 2026). The goal card still opens its menu. The panel (Why you / Why now / This week) opens from "See full details" and "What's upcoming". Roadmap nodes keep a short copy of the EC (`databaseFields` in `nodeFields`); the detail panel loads the full EC by slug when opened (description, what you need to apply, Apply, Official site, full page). Why you / Why now / What next / This week use only the student's answers and stored EC facts.
- **Starting moves:** the 36 generic ECs and 73 path steps became 109 starting moves in `src/data/startingMoves.js`, listed in Guides by field (the student's fields first) and 6 at a time in the View drawer. The founder can edit or cut them.
- **Remix (rebuilt Nov 29, 2026):** a remix never changes the student's answers or limits. It leans the picks toward the choice using stored EC facts (`remixFit` in `src/lib/ecScoring.js`: price, experience type, stage, travel, hours, open/no application, creative fields), strongly enough to outrank goal and subfield fit, while limits, field, eligibility, the per-year stage window and varied years still apply. "More exploratory" also opens other fields; "Get me ahead" moves harder work a year earlier, except a first year without real experience. The choice is saved as `roadmap.plan.remix` and later rebuilds keep it. When nothing changes, the page says so instead of doing nothing.
- **Check:** `npm run check:roadmaps` builds 11 sample students' roadmaps against the live database with the real engine and fails if a rule breaks.

**Built Oct 31, 2026 (roadmap rebuild; visual reference: `docs/mockups/roadmap-mockup.html`, look only):**
- Builder: `src/lib/roadmapBuilder.js`. `buildPlan` makes `{ pace, laneWeights, goal, preferTypes, avoid }` from answers and confirmed tags with rules; `buildRoadmap` turns a plan into items, so a bigger AI can later produce the plan without changing the builder. It plans backward from the goal (`hs_goal`, `goal_text`, `ai_tags.goal`). The first chip is the final node, a second chip (or a goal confirmed on "Here's what we heard") is a side goal, typed words become the title, and "Not sure yet" becomes "Your signature project". Years after the goal get a lighter 1-2 items. If typicalYear is the first visible year, the goal moves to the next year so there's room to prepare. Get me ahead moves it halfway to earliestYear.
- Path steps follow the goal first: in the years before it, steps are ranked by the goal's `relatedTags` (specific tags count more than broad ones), then the student's interests. A path step with `overlaps` never appears beside the EC it duplicates. Signature projects use the same wording as the header direction (`directionFocus`), and the Profile page shows the roadmap's own direction.
- Vertical (year columns) is the primary layout and the default: columns share the full width. The gap is 80px from 1440px up and 56px below, with tighter card padding. Four years fit from about 1100px up; below that, columns stop at 210px and the map scrolls sideways instead of squishing. It is the only layout: the founder removed Horizontal (years as long rows) and the layout toggle on Nov 29, 2026.
- Content: `src/data/pathSteps.js` (generic path steps) and first steps on every library item (`prerequisites` is now text; the old id list is `buildsOn`). Links between items are `roadmap.edges`, recomputed in `src/lib/roadmapEdges.js` after every edit; they feed the "What next" text only, since the founder removed the drawn arrows (Nov 27, 2026). Ticks are `roadmap.prereqDone { itemId: [stepIndex] }` and count as touched.
- UI: `YearRoadmap.jsx` (year columns, cards, checklists, goal menu), slim `DoingNowPanel.jsx`, Expand on the Roadmap page. On phones the years stack, with the trail down the left.
- **Look (founder, Nov 29, 2026; ported Nov 30 from `public/mockups/roadmap-calm.html`):** "Your direction" and a serif title, then Explore ECs (the one black button), Edit my answers, Remix, PDF and More (See what's upcoming, Full screen, Guides to get started; the right-edge View tab is gone), then one "Already doing" line. A thin gold line with each year's title centred over its column and "You are here" under the current year. White cards that lift on hover: logo, ⋯, name, organization, one fit line from stored facts (cost, where, hours when known; never "Free" unless verified), and the stage tag. "Completion items · N of M" under every item, open by default, closable. The goal card says "Your goal" with "Change goal". "+ Add an EC" ends each year. Card menus use plain labels and show each similar EC's logo and fit line. Older saved roadmaps upgrade through `upgradeRoadmap`.

**Decided Oct 31, 2026 (not built yet; overrides anything older in this section):**
- **Path steps + ECs:** the roadmap covers all of high school and mixes PATH STEPS (generic starters such as "Join a robotics club", "Start a rocketry club", "Email two teachers") with ECs.
- **Prerequisites on every item:** every roadmap item has PREREQUISITES (first steps) shown under it as a checklist. For named ECs, the no-fabrication rule in section 3 applies.
- **The mix adapts to the certainty answer:**
  - "Know exactly" / "General direction": fewer path steps, more ECs from 9th grade.
  - "Several interests" / "Exploring" / "No idea": mostly path steps early, ECs from late 10th/11th.
  - 9th grade always has at least one EC.
- **Goal end node:** the student's goal (section 5) ends the roadmap, and the engine plans backward from it.
- **Full-screen roadmap:** the roadmap gets the whole screen on the Roadmap tab, plus an Expand (full-screen) button. Other roadmap-page sections move below the map.
- **Explore EC cards:** 2 per row with a logo. Clicking a card opens that EC's own detail page with the application link. No quick-view sidebar.

**Built Oct 24, 2026 (roadmap page):** `src/pages/Roadmap.jsx`, `src/components/roadmap/YearRoadmap.jsx` (year columns, card dropdown, add per year), `DoingNowPanel.jsx` (organizer seeded from quiz `current_activities` + `activity_names`, stored in `pathway.activities`), `ViewDrawer.jsx` ("Guides to get started" + Go to Guides button + starting moves), `src/lib/roadmapYears.js` (visible years, default year spread, `freezePlacements` before edits, timeline "You are here", upcoming items + date-free reminders). Roadmap state adds `placements {ecId: grade}`, `status {ecId: started|done}`, `getAhead`. Old MindMapView/MobileBranchFlow files are no longer used by the page.

Decisions from the founder (Oct 24): the side drawer (opened from More → Guides to get started since Nov 30, 2026) says "Guides to get started" with a button to the Guides section; no "summer"/"essays" words between columns — instead a timeline dot ("You are here") plus a **See what's upcoming** button; "What you're already doing" loads from the quiz; "Get me ahead" lives in the Remix menu.

**Built Oct 24, 2026 (batch 2):**
- Nav (`src/components/Navbar.jsx`): Research Tool (scrolls to `#research`), Guides hover/tap dropdown (list in `src/lib/guides.js` — every guide is `ready: false` / "Soon" until the founder writes it; flip `ready` + set `href`), My Roadmap (roadmap if quiz done, else `#take-the-quiz`), Progress (`/progress`), mobile menu. Landing scrolls to `location.hash` on arrival.
- Progress page (`src/pages/Progress.jsx`): stat cards, completion ring, ECs by year (planned/started/done), ECs explored over 14 days, stage mix — all from this device's data (`progressStats()` in `analytics.js`, events `ec_viewed`, `ec_added`, `ec_swapped`, `roadmap_node_opened` carry `ec_id`).
- Roadmap | Explore ECs tabs (`src/components/ResearchTabs.jsx`) on both pages.
- Explore ECs (`src/pages/Explore.jsx`): search bar, nested dropdown filters (`ExploreFilters.jsx`: Categories → each field opens its types; Budget, Time per week, Level, Format, Location dropdowns), active filter chips, mobile filter sheet. Add flow asks which year (suggested year preselected). Swap-back: `/explore?replace=<ecId>` shows "Replacing: … · Cancel", buttons read "Swap into my roadmap", swap keeps that year (`replaceNodeWithExperience`), then returns to the roadmap with Undo.
- Categories in Explore currently come from the generic experience library; they'll expand to the full field/subfield taxonomy with the EC database.

**Built Oct 24, 2026 (batch 3 — "everything in place, placeholders where data isn't ready"):**
- Founder rule: every agreed feature must exist in the UI now; anything waiting on the database or the founder's writing is a clearly labeled placeholder ("Soon", "Coming soon", "being written") that gets filled in later.
- Guides: `/guides` (`src/pages/Guides.jsx`) with By year + By college guide cards, Starting moves (general advice), Mentors placeholders (contact via form only, never public email/phone); `/guides/:slug` (`GuideDetail.jsx`) shows "This guide is being written" until the founder writes it. Guide list lives in `src/lib/guides.js`.
- Meet the Founder section on the landing page (`FounderSection.jsx`) — set `FOUNDER.photoUrl` and `FOUNDER.bio` to fill it.
- Course planner tab + `/course-planner` placeholder page (second roadmap type, later round).
- Roadmap: Download PDF (`src/lib/roadmapPdf.js`, jsPDF) and Rate fit (thumbs up/down in the EC card menu, saved as `roadmap.ratings`).
- `Opportunity` entity extended with the full EC field set (organization, application_url, fields[], subfields[], experience_types[], skills[], format, state, cost_verified, season, usual_deadline_month, team_or_individual, prerequisites, leads_to, how_to_start, featured, …). Still empty. Landing hero search, the credibility panel, and /search already query it through `src/api/db.js`, so they fill in automatically once ECs are loaded.
- Explore ECs filters (Oct 24, founder feedback): a **horizontal row of dropdown buttons above the EC list** (no sidebar), so students see more ECs: Field and interest (wide panel, each field expands into its subfields), Experience type, Budget (+ financial aid, stipend), Time per week, Grade, When, Format, Location, Application, Team or solo, Level. Taxonomy in `src/lib/taxonomy.js`. Options with no ECs yet show "Soon" and fill in automatically from the database. Results grid: 2 per row (changed Oct 31, was up to 3 columns).
- Founder tweaks (Oct 24): "What do you most want to develop?" allows up to 4. The roadmap shows years as side-by-side columns (the Horizontal rows layout was removed Nov 29, 2026). Nav "Research Tool" goes straight to `/explore`.

**Decided Nov 2, 2026:** Explore ECs shows only real ECs from the `opportunities` table, never the generic library. Since Nov 20, 2026 the roadmap reads the database too, and the generic library is gone (its items are starting moves in Guides). Filters use stored columns only (`src/lib/ecFilters.js`), and an unknown value never matches a filter. Blank fields are left out of cards and EC pages. No advice section, panel, or arrow in Explore or on EC pages: advice lives only in Guides.

**Built Oct 31, 2026 (Explore cards + EC pages):** 2 cards per row (`ExploreCard.jsx`) with organization, logo or initials (`EcLogo.jsx`), save heart, description, detail grid, and tags. Clicking a card opens `/ecs/:slug` (`src/pages/EcDetail.jsx`); the quick-view sidebar is gone. Both read `src/lib/ecDetails.js`, which leaves unknown fields out and never guesses. Database ECs map through `opportunityToExperience`, so `logo_url` (add it with `supabase/002_logo_url.sql`), `application_url`, `deadline` and `last_verified` fill in automatically. A countdown shows only when `deadline` is set, which the schema reserves for dates verified this cycle. Saved ECs are in `pathway.savedEcs`, with a Saved chip in Explore and a count on Progress. Add and swap are shared through `useAddToRoadmap`, and database ECs can now go on the roadmap. Back to Explore restores filters and scroll from `sessionStorage`.

**Still to build:** the Oct 31 decisions (sections 2, 3, 5, 6); filter dropdown redesign (after mockup approval); Guides content (founder-written). Later, with the database: load ~1,000 real ECs (734 live as of Nov 30, 2026; TASS is inactive), recording who can apply for each new batch.

Original agreed spec:

The founder's notebook sketch replaced the stage-column map. Agreed:
- **Top:** "Your Direction" — their theme (e.g. "Engineering & Technology · Space / aerospace").
- **Columns are grades (9th–12th)** and adapt to the student's grade: 9th sees 9–12, 10th sees 10–12, 11th sees 11–12, 12th sees 12. 8th or younger sees all four years.
- **Each year mixes path steps and ECs** (changed Oct 31, see the top of this section). This replaces the original "ECs only" rule, which kept generic activities in an Advice panel.
- **Stage stays as a small label on each EC.** The engine places beginner ECs in earlier years and Selective/Signature ECs in 11th–12th, but students can place any EC in any year. If an EC is unusually early, show a short note ("Most students do this in 11th–12th"). Students are ambitious: never block early placement. A "Get me ahead" option is wanted only if it doesn't clutter the roadmap.
- **Items per year: the student decides.** Pathway suggests a starting set of 2–3 items per year, never more than 3 (lighter 12th grade); students add/remove freely. Editing is the core feature.
- **Click an EC → dropdown** with similar ECs to swap in, plus the actions (details, swap, pick something else via Explore ECs, not for me, rate fit, mark started/done, remove). Swap flow via Explore ECs: "Replacing: <EC> · Cancel" → "Swap into my roadmap". Undo toast after any change. Already-added ECs show "Already on your roadmap".
- **Between the year columns (the summers):** what's coming up — summer programs and general reminders (e.g. "Summer before senior year: start college essays"). Never invent specific deadlines; only verified dates from the database.
- **"What you're already doing" section (below the map since Oct 31):** shows quiz activity categories, and an organizer where 13+ students can add their real activities ("Add an activity"). Under-13: pick from preset categories only, no free text.
- **Export:** download the roadmap as a PDF (Word later, maybe).
- Remix my roadmap stays (whole-roadmap regenerate).
- Founder wants the look to combine the linear year plan with a more engaging, aesthetic map/flowchart feel in ONE view, while staying simple and easy to read.
- **Later (not this round):** extra roadmap types such as a course planner page.

Explore ECs (tab next to Roadmap):
- Search bar by EC name.
- Nested dropdowns instead of a wall of chips: pick a category (business, engineering, research, medical, …) → dropdown with more specific filters (type, budget, …) → deeper dropdowns.
- Opening Explore ECs from the tab (not from an EC) = "Add this to my roadmap" (adds, doesn't replace).

## 7. Database plan (later)

- The Supabase database work comes after the Oct 31 build (section 6), and real named ECs arrive with it. The existing table and `src/api/db.js` (section 9) stay as they are.
- Order: lock the shared tag list (fields, subfields, experience types, other filters) → build ~1,000 real ECs in the Supabase `opportunities` table (schema: `docs/entities/Opportunity.jsonc`; served through `src/api/db.js`) in batches from official sources → overhaul Explore filters → enable the landing-page search bar.
- Each EC needs at least: name, organization, official_url, application_url, field + subfields, experience type, stage, selectivity, grade range, format, location/state, cost + financial aid + stipend, timing/season, hours/week, application required, prerequisites, leads_to, own-words description, last_verified, active, featured.
- When the database goes live, explicitly override the old Phase 1 rules "use experience types only" and "no searchable database".

## 8. Design system

- Gold, black, white. Light-first (warm off-white background); black for dramatic sections and primary buttons; gold as accent only, never as body text on white.
- Tokens live in `src/index.css` (`--background`, `--primary`, `--accent`, `--gold`, `--gold-deep`, `--champagne`, `--line`, …) and `tailwind.config.js`. Never hard-code colors.
- Fonts: Instrument Serif (display) + Inter (body).
- Feel: premium startup, restrained motion, respects `prefers-reduced-motion`, mobile-first.

## 9. Code map

- Pages: `src/pages/` — Landing, Quiz, Profile, Roadmap, Explore, EcDetail, Feedback.
- Engine: `src/lib/recommendationEngine.js` (`answersToTags`, constraints, `findAlternatives`, `suggestForYear`, edits). Roadmap builder: `src/lib/roadmapBuilder.js` (`buildPlan`, `buildRoadmap`, `generateRoadmap`, `remixRoadmap`, `isUnsure`). EC catalog: `src/lib/ecCatalog.js`; adapter: `src/lib/ecSignals.js`; limits and scoring: `src/lib/ecScoring.js`; check: `npm run check:roadmaps` (`scripts/check-roadmaps.mjs`).
- Shared stage and budget labels: `src/lib/experienceLibrary.js` (its generic EC list is gone). Starting moves for Guides: `src/data/startingMoves.js`.
- Goal chips: `src/data/goals.js`. Keep-my-edits rebuild: `src/lib/roadmapMerge.js`.
- On-device AI: `src/lib/interpret.js` (entry point), `src/workers/interpretWorker.js`, `src/data/interpretVocabulary.js`, `src/data/keywordMap.js`.
- Profile traits with evidence: `src/lib/profileBuilder.js`.
- Roadmap UI: `src/components/roadmap/` (MindMapView, MobileBranchFlow, NodeDetailPanel, RoadmapNode, branchMeta).
- Explore UI: `src/components/explore/`.
- Landing: `src/components/landing/` (order: Hero → ScrollStory → DemoSection → QuizSection → Comparison → DeepDive → Founder → FinalCta → footer; the story and demo engines are plain JS in `landing/scrollStory/` and `landing/demo/`, mounted by their React shells).
- EC data access: `src/api/db.js` (`searchOpportunities`, `featured`, `count`, `listOpportunities`), backed by the Supabase `opportunities` table (SQL in `supabase/001_opportunities.sql`; env `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` in `.env.local`, never committed). The anon role can only SELECT active rows (RLS). These functions never throw; they return empty results if Supabase is down. Change the source inside `db.js` only.
- Bulk EC import: `scripts/import-ecs.mjs` and `scripts/import-logos.mjs`, with rules in the README. The import reads `data/ecs.csv` or any `.xlsx` with `--file` (`scripts/lib/ec-xlsx.mjs`); `scripts/make-ec-sheet.mjs` builds a formatted batch sheet from research files in `data/batch-N/`. Batch 2 (102 ECs, researched from official pages Nov 19, 2026, imported the same day) is `data/ecs-batch-2.xlsx`, built from `data/batch-2/` (`overrides.json` holds the founder's review fixes and every row's requirements). Batch 3 (90 ECs, researched Nov 20, 2026, imported the same day after the founder's spot-check) is `data/ecs-batch-3.xlsx`, built from `data/batch-3/`; it includes paid research companies with their price and local-only programs (founder, Nov 20). Batch 4 (168 ECs, researched and imported Nov 20, 2026, aimed at thin fields: medicine, community, writing, music, law, business) is `data/ecs-batch-4.xlsx`, built from `data/batch-4/`. Batch 5 (116 ECs, researched Nov 24–25, 2026, imported Nov 25 after the founder dropped one, aimed at sports, media, CS and arts) is `data/ecs-batch-5.xlsx`, built from `data/batch-5/`. Batch 6 (102 ECs, researched Nov 27-29, 2026 and imported Nov 29 after the founder dropped rows with no reachable application that looked discontinued, aimed at sports, law, media, business, internships, publications and volunteering) is `data/ecs-batch-6.xlsx`, built from `data/batch-6/` (`BRIEF.md` is the research brief; `not-added.json` lists every program left out and why). Batch 7 (124 ECs, researched Nov 29-30, 2026 and imported Nov 30, aimed at location coverage: in-state programs in every state and DC, so a student who picks Nearby sees local options) is `data/ecs-batch-7.xlsx`, built from `data/batch-7/` (`merge.mjs` turns the agents' `gN.json` files into the sheet's inputs; `coverage-before.md` and `coverage-after.md` are the per-state tables). `node scripts/coverage-by-state.mjs` counts, per state, the ECs a Nearby student is shown under the engine's own limits; `--add <sheet.xlsx>` also counts a sheet before import. After batch 7 every state has at least 3 in-state ECs on Nearby except Kentucky (2). Research agents must never get around a site block (no changed user agents); a program whose site cannot be read is skipped or replaced. Logos come from the EC's own landing page (founder, Nov 29): a logo or a picture in its banner, sidebar or description, never one found elsewhere; logos saved by hand are in `data/logos/<slug>.png|svg` and uploaded with `node scripts/upload-local-logos.mjs <slug> ...`. `import:logos` downloads with a browser user agent, and the founder chose to keep that (Nov 29, 2026): fetching public logo images that way is fine; research agents still never get around a block when reading pages. Every EC must have a logo or picture (founder, Nov 25): use the program or organization logo when one shows on white, otherwise a photo from the official site; white logos go on a dark brand color, and sites that block scripted downloads are downloaded by hand and uploaded directly. Fixes made after import are in `data/logos/`. Every batch adds at least 100 new ECs (founder, Nov 20): check candidates against live ECs first, and program names may be found through public lists such as ExtracurricularHub, but every fact comes from the program's own site. ECs with no application belong in the database like any other; leave out only programs with no information on an official page (founder, Nov 20). Batch 1 lives in `data/ecs.csv`; its requirements and direct Apply links came from `data/batch-1-overrides.json`. Allowed values live in `scripts/lib/ec-rows.mjs` and must match the SQL and `src/lib/taxonomy.js`. Scripts use `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from `.env.local`; that key is never committed, never gets a `VITE_` prefix, and is never used by site code. `npm run check:secrets` confirms it. Database ECs use `first_steps` for their checklist. The `prerequisites` column holds what the application needs, as semicolon-separated items that always start with an essay line ("Essay: Required (…)", "Essay: None", "Essay: Not listed on the official site", or "Essay: Not verified (…)" when the site couldn't be read); EC pages and the roadmap panel show it as "What you need to apply" (`src/components/ApplicationRequirements.jsx`). The founder wants it on every EC (Nov 19, 2026); all 734 live ECs have it. Apply links go straight to the application page when the official site has one, and Official site links to the main page.
- Who can apply: `supabase/005_eligibility.sql` adds `eligibility` and `who_can_apply`. Values live in `data/eligibility.json` (51 limited ECs as of Nov 30, 2026; anything not listed is open to anyone) and are written with `npm run set:eligibility` (`--dry-run` first). Re-importing a sheet without these columns leaves them alone. New batches record who can apply from the official page.
- Data schemas (reference for future database tables): `docs/entities/`.

## 10. How to work on this app (for Claude)

Stack: plain React 18 + Vite + Tailwind + shadcn/ui. No Base44 (removed Oct 26, 2026); no login or backend in Phase 1.

1. Read this file, then orient with the file/search tools before changing anything.
2. Show the founder the plan for any non-trivial change before editing.
3. Use git instead of checkpoints: work on `main` (founder, Nov 1, 2026; `roadmap-rebuild` is merged), with no new branches unless the founder asks. Commit after each step with a clear message. Commits are the restore points. `main` is what gets deployed.
4. Preview locally with `npm run dev` (http://localhost:5173; Vite moves to 5174 if that port is taken). Run it in the founder's Terminal panel so he can watch it, and open the local URL in the browser pane.
5. UI feedback comes through Agentation: the toolbar shows in dev only (`src/App.jsx`, server at http://localhost:4747). When the founder says **"watch mode"**, check pending annotations, then watch for new ones (`agentation_watch_annotations`), fix each, reply, and resolve only after the founder accepts the change. Stop when the founder says to cancel watch mode.
6. Do not push or deploy without the founder's go-ahead. Hosting is Vercel: project `pathway` (team `dbc14`), live at https://pathway-danish.vercel.app, built from GitHub `main` on every push (`vercel.json` rewrites every route to `index.html`). `VITE_*` variables are baked in at build time, so after changing one in Vercel, redeploy (`vercel redeploy <latest production URL>`). Supabase's free tier pauses a project after about a week with no activity; when that happens its address stops resolving and every page shows "We couldn't load ECs". Restore it from the Supabase dashboard.
7. Verify with `npm run build` (and a preview check) before reporting done.
8. Keep changes focused; when changing an answer's shape (single → multi), update every consumer: `recommendationEngine.js`, `profileBuilder.js`, `explanationGenerator.js`, remix logic.
9. Explain changes to the founder in plain language.
