# Plan: EC batch 4 (about 100 ECs, aimed at the thin fields)

## Skills I'll use

| Skill | Step | Why |
|---|---|---|
| task-observer | whole session | standing rule; open note 0002 (EC batch workflow: about 1.7x over-sampling, logo check with sharp, matching each logo to its organization) applies |
| xlsx | sheet | same formatted sheet as batches 2–3 |
| built-in-browser | after import | check Explore, an EC page and a roadmap |
| self-check | before the spot-check | counts, no invented facts, who-can-apply set |
| obsidian-brain | after import | vault Pathway pages |

## Context

You asked for the next batch. 224 ECs are live. Thinnest fields:

| Field | Live ECs |
|---|---|
| Sports and wellness | 2 |
| Media | 11 |
| Medicine | 16 |
| Business | 19 |
| Arts | 19 |
| Music and performing arts | 19 |
| Law | 20 |
| Community | 20 |

Within those fields, Model UN, mock trial, tutoring and economics have 1–3 each, and
beginner (Explore) and signature-level ECs are scarce. Science (73) and engineering (52)
are already strong, so they get only a few big gaps.

Rules from batches 2–3 still apply:

- Official pages only; anything unknown is left blank.
- Every row has requirements, with the essay line first, and a direct Apply link where the site has one.
- Logos checked before upload, and you spot-check before import.
- New this time: every row records **who can apply** (girls / boys / US citizens or permanent residents / lower-income / one country), so roadmaps stay correct from the start.

## Candidates (about 170 for about 100 rows; blocked sites from `data/batch-3/PLAN.md` avoided)

- **Sports and wellness:** Wendy's High School Heisman, Positive Coaching Alliance scholarship, US Youth Soccer ODP, USATF Junior Olympics, NFHS student leadership, sports-medicine summer programs, USA Brain Bee (health).
- **Medicine:** Mayo Clinic, JAX Summer Student Program, MD Anderson, Baylor, Emory, CHLA, Boston Children's, Penn Medicine, Duke, Medical Exploring, AHEC health careers, BioGENEius (if a current cycle is posted).
- **Media:** Poetry Out Loud, NYT Learning Network contests, JEA Journalist of the Year, Youth Journalism International, YR Media, All American High School Film Festival, Sundance Ignite, Doodle for Google, Emerson pre-college.
- **Business:** National Economics Challenge, NFTE World Series of Innovation, SIFMA Stock Market Game, Babson summer, Knowledge@Wharton programs, Startup Weekend Youth, Bentley and Kellogg pre-college.
- **Arts, music and performing arts:**
  - Music: Interlochen, Tanglewood (BU), Berklee summer, GRAMMY Camp, NAfME All-National, Essentially Ellington.
  - Theater: the Shakespeare Competition (ESU) and the August Wilson Monologue Competition.
  - Dance: Ailey and Joffrey intensives.
  - Visual art: National Art Honor Society.
- **Law and civics:** Harvard Model Congress, We the People, Junior State of America (retry), HOBY, TOC Kentucky, Marshall-Brennan moot court, iCivics youth, more Model UN conferences.
- **Community and tutoring:** Schoolhouse.world, Best Buddies, Keystone Club, Gloria Barron Prize, Diana Award, President's Volunteer Service Award, Peace First, EPA environmental youth award, National FFA, FCCLA.
- **Languages and exchange (beginner and signature level):** NSLI-Y, YES Abroad, CBYX, AFS, Experiment in International Living, National Latin Exam / Junior Classical League, Scripps Spelling Bee.
- **Big science and CS gaps:** MIT THINK Scholars, ARML, NCWIT Aspirations in Computing, Bezos Scholars, Coca-Cola Scholars, Governor's Schools (only where a state page is readable).

## Steps

1. **Research:** save `data/batch-4/PLAN.md`, then research in waves with web-fetch agents (5 programs each, official pages only, NOT STATED when missing, plus who can apply). Save rows after each wave (`rows-part1..n.json`) so nothing is lost.
2. **Who can apply:** add the limited rows to `data/eligibility.json`.
3. **Logos:**
   - Find candidates on each official page.
   - Measure how visible each one is on white, and render PNG contact sheets with `sharp`.
   - Reject white logos, sponsor logos and photos, and check each pick matches the row's organization.
4. **Sheet and dry run:**
   - `npm run ec:sheet -- data/batch-4 data/ecs-batch-4.xlsx`, then `npm run import:ecs -- --file … --dry-run` (expect 0 rejected and no duplicate slugs) and `npm run set:eligibility -- --dry-run`.
   - Send you the sheet with a Spot-check tab, and stop for your spot-check.
5. **After your approval:**
   - Import, then `import:logos`, then `set:eligibility`.
   - Run `npm run check:roadmaps`.
   - Check Explore, an EC page and a roadmap on localhost and live.
   - Update CLAUDE.md counts and the vault, and commit. Push only on your go-ahead (data only, so the live site picks it up without a deploy).

## Verification

- The sheet builds with 0 problems and every row has requirements.
- The dry run would add about 100 rows with 0 rejected.
- After import: the public count is 224 plus the batch size, the logo check flags nothing, and `check:roadmaps` passes.
