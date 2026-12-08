# Batch 9 plan (Dec 6, 2026)

Goal: at least 100 new verified ECs (founder's minimum per batch), aimed at what is still thin
after batch 8 (`gaps-before.md`). The founder said to start the batch, apply every check from
earlier batches, and import without a separate spot-check: only rows that pass the checks are
imported.

## How it runs
1. `data/batch-9/BRIEF.md` is the shared brief. Each research agent gets it plus its group below.
2. Agents run in a rolling pool of about 5 at a time (7 at once hit the usage limit in batch 7).
   Each agent finds its own replacements when a program is skipped.
3. `node data/batch-9/merge.mjs <live-names.json>` merges `gN.json` into `rows-gNN.json`,
   `review.json` and `not-added.json`, dropping duplicates of live ECs and across groups, and
   prints rows whose official URL matches a live EC.
4. Checks on every row: state, town, venue and travel stated on a source page; prices and
   "free" stated; deadlines in this cycle; requirements start with an essay line; allowed
   values; who can apply. Rows with a made-up value are deleted (`drop.json`), not fixed.
5. `node scripts/make-ec-sheet.mjs data/batch-9 data/ecs-batch-9.xlsx` builds the sheet.
6. Import (dry run first), logos with a contact-sheet check on white and grey, eligibility
   (dry run first), then `check:roadmaps`, `check:secrets`, `coverage-by-state`, `build`.

## Groups
Ideas were checked against the live list on Dec 6; agents verify each and find more.

| Group | Focus | Rows | Ideas |
|---|---|---|---|
| g1 | sports_wellness: coaching, officiating, sports science, sports medicine and athletic training | 10 | Up2Us Sports, US Soccer grassroots referee course, USA Hockey or US Lacrosse officiating for teens, university sports medicine or athletic training summer programs, sports analytics competitions or courses for high schoolers |
| g2 | sports_wellness: athletics, adaptive sports, outdoor leadership, internships, fellowships, independent projects | 10 | national governing bodies' youth programs not yet live (rowing, squash, sailing, track, wrestling, disc golf, triathlon), adaptive and Paralympic youth programs, youth sports scholarships, sports business or sports media internships |
| g3 | business_entrepreneurship: selling, marketing, economics, investing and finance | 10 | economics essay or research contests, investing challenges, personal finance competitions, marketing or sales competitions, university economics summer programs |
| g4 | business_entrepreneurship: internships, fellowships, mentorship, publications, research | 10 | Bank of America Student Leaders, LEAD Summer Business Institute, company or bank high school internships, teen entrepreneurship fellowships and accelerators, student business journals |
| g5 | arts_design: fashion, architecture, graphic and digital design, internships, independent projects | 10 | Parsons pre-college, FIT Precollege, Otis pre-college, architecture summer programs at universities, museum teen internships, design competitions for teens |
| g6 | music_performing: music, composition, dance and theater; internships, fellowships, publications | 10 | NYO-USA (Carnegie Hall), Walden School, youth orchestras with national reach, dance and theater intensives not yet live, music composition contests, arts administration internships |
| g7 | media_communications: social media content, podcasting, marketing and PR, research, internships | 10 | NYT Learning Network contests, Dow Jones News Fund programs, podcast and video contests for teens, social media or digital storytelling programs, media literacy or communications research programs |
| g8 | publication: literary magazines and student journals (writing, humanities, social science, arts) | 10 | Rattle Young Poets Anthology, Young Historians Conference, Young Scientists Journal, teen literary journals not yet live, humanities or economics research journals for high schoolers |
| g9 | writing_humanities and science_research: philosophy, psychology and social science, history, languages | 10 | US Philosophy Olympiad, Philosophy Slam, philosophy summer programs, psychology research or essay competitions, history and language contests not yet live |
| g10 | general_exploration: fellowships, scholarships, leadership, exchanges, gap and enrichment programs | 10 | foundation fellowships and leadership scholarships for high schoolers, study-abroad and exchange programs not yet live, broad pre-college leadership programs |
| g11 | independent_project and internship across thin fields (arts, media, business, community, sports) | 10 | Lexus Eco Challenge, Student Conservation Association, national independent project challenges, museum, library or government internships open to high schoolers |
| g12 | science_research: astronomy and psych_social; citizen science and independent projects | 10 | astronomy camps, Astronomical League youth awards, Globe at Night, observatory programs for teens, psychology summer research programs, iGEM high school teams |
| g13 | States: AK, AZ, IA, KY, ME, MO (in-state programs, any field, thin fields first) | 8 | state university programs, state arts, sports, business or civic programs for teens |
| g14 | States: MT, NM, OK, VT, WI, DC (in-state programs, any field, thin fields first) | 8 | as g13 |

Rows asked: 136.
