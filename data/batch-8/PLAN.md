# Batch 8 plan (Dec 1, 2026)

Goal: at least 100 new verified ECs (founder's minimum per batch), aimed at the thinnest fields
and types in `gaps-before.md`, toward the 1,600-EC goal. Mostly national or online programs,
plus in-person programs at one place where they fit.

**Founder update (Dec 1, 2026): more emphasis on STEM.** About 70% of the rows asked for are
STEM (g1-g9), cs_data first, then STEM internships, research, fellowships and publications. The
other thin fields keep fewer rows (g10-g13) than first planned.

## How it runs
1. `data/batch-8/BRIEF.md` is the shared brief. Each research agent gets it plus its group below.
2. Agents run in a rolling pool of about 5 at a time (7 at once hit the usage limit in batch 7):
   g1-g5 first, then the next group starts as each one finishes. Each agent finds its own
   replacements when a program is skipped.
3. `node data/batch-8/merge.mjs <live-names.json>` merges `gN.json` into `rows-gNN.json`,
   `review.json` and `not-added.json`, dropping duplicates of live ECs and across groups.
4. Check rows by hand (travel, free, deadlines, logos, eligibility); fixes go in `overrides.json`.
5. `node scripts/make-ec-sheet.mjs data/batch-8 data/ecs-batch-8.xlsx` builds the sheet.
6. **Stop.** The founder reviews the sheet, before/after counts and the not-added list.
7. After approval: import (dry run first), logos, logo pass, eligibility, checks, commit.

## Groups
Ideas are names not found in the live list on Dec 1; agents verify each and find more.

| Group | Focus | Rows | Ideas |
|---|---|---|---|
| g1 | cs_data: cybersecurity and programming contests (cybersecurity, coding) | 10 | GenCyber camps, National Cyber Scholarship Foundation competition, CSAW high school CTF, HSCTF, TJCTF, NSA Codebreaker Challenge, HP CodeWars, CALICO (Berkeley), Advent of Code, Project Euler, Canadian Computing Competition (if open to US students) |
| g2 | cs_data: AI, machine learning, data science, statistics | 10 | USA AI Olympiad (USAAIO), AI4ALL programs, Veritas AI, MathWorks Math Modeling Challenge (M3), COMAP HiMCM, ASA statistics poster/project competition, Day of AI (MIT RAISE), university AI or data science summer programs |
| g3 | cs_data: app and web development, game design, hackathons, self-paced projects | 10 | Games for Change Student Challenge, Global Game Jam Next, Coolest Projects, Microsoft Imagine Cup Junior, Code Nation, Kode With Klossy, MLH Global Hack Week, CS50x, Google Code Next |
| g4 | cs_data: internships, research, mentorship, fellowships | 10 | MIT PRIMES (CS research track), SMASH Academy, university CS research programs for high schoolers, company or lab CS internships open to high schoolers, AI research mentorship programs |
| g5 | engineering_tech: electronics, CAD and design, space, robotics, building | 10 | NASA App Development Challenge, MATE ROV Competition, STEM Racing (F1 in Schools USA), NASA Student Launch, Real World Design Challenge, ARRL amateur radio youth programs, SHPE Jr. chapters, Electrathon America, IEEE TryEngineering programs |
| g6 | STEM internships and fellowships at labs, universities and companies (engineering, science) | 10 | Princeton Laboratory Learning Program, Jackson Laboratory Summer Student Program, Jefferson Lab high school program, Argonne/Fermilab/NOAA/USGS/Smithsonian high school internships, Thiel Fellowship, Emergent Ventures, Breakthrough Junior Challenge |
| g7 | medicine_health: internships, research, hospital and clinic programs | 10 | City of Hope Summer Student Academy, NIH HiSTEP, NIH Summer Internship Program (high school), cancer center and children's hospital summer research programs, medical school pipeline programs open to high schoolers |
| g8 | medicine_health: fellowships, biotech, neuroscience, public health, sports medicine, independent projects | 10 | iGEM high school teams, ASHG DNA Day Essay Contest, BIO BioGENEius Challenge, Brain Bee (if not live), public health or epidemiology competitions, sports medicine or athletic training programs for teens, mental health youth programs |
| g9 | science_research: student journals, fellowships, chemistry, physics, astronomy, psychology | 10 | Journal of Student Research (high school), Young Scientists Journal, STEM Fellowship Journal, Frontiers for Young Minds young reviewers, International Journal of High School Research, AAPT Physics Bowl, USA Earth Science Olympiad, ACS Project SEED, psychology research or competition programs |
| g10 | sports_wellness: athletics, sports science, coaching | 10 | Special Olympics youth leadership programs, High School Esports League, US Rowing / USA Climbing youth programs, sports analytics competitions, youth coaching certifications, NFHS School Broadcast Program, sports science summer programs |
| g11 | business_entrepreneurship: selling, marketing, investing, economics, starting | 8 | International Economics Olympiad (US), TiE Young Entrepreneurs, Girls With Impact, Bank of America Student Leaders, university business summer programs, investing or marketing competitions |
| g12 | law_politics (5) and media_communications (6) | 11 | Junior State of America, NPR Student Podcast Challenge (if running), New York Times Learning Network contests, Dow Jones News Fund programs, mock trial or moot court programs not yet live, social media or marketing programs for teens |
| g13 | music_performing (5) and general_exploration (5) | 10 | NYO-USA (Carnegie Hall), NAfME All-National Honor Ensembles, American Dance Festival young dancers, August Wilson Monologue Competition, Monterey Next Generation Jazz Festival, Telluride TASP, Scouting America Venturing, Rotary Interact or RYLA |

STEM rows asked: 90 of 129 (70%).
