# Batch 9: counts before and after (imported Dec 8, 2026)

Imported **133 new ECs** on Dec 8, 2026. Live active ECs: 853 before, **986** after (counted
from the live table). 131 went in first; the two programs only for students with a disability
were added later the same day, after the founder approved a `disability` eligibility value. The founder asked for no separate spot-check this time: every row passed
the rule checks in `check.mjs` and the grounding pass (`node data/batch-9/check.mjs --fetch`
re-reads each row's own pages and confirms its state or town and its price or "free" wording)
before import. The dry run added 131, updated 0 and rejected 0.

Aimed at the thinnest fields, types and subfields in `gaps-before.md`, and at the 12 states with
only 3 in-state ECs for a Nearby student.

Not added: 142 programs, each with its reason in `not-added.json`. 139 were skipped by the
research agents (site blocked or unreadable, no application or dates on any official page, a
limit Pathway has no value for, already live, or looks discontinued). 3 researched rows were
removed after checking (`drop.json`): a gap semester taken after high
school, NYC Ladders for Leaders (cost set to free, but neither official page says taking part
is free), and SkyNet Junior Scholars (nothing on its site newer than 2019).

An EC with two fields or two types counts once in each.

| Field | Before | Batch 9 | After |
|---|---|---|---|
| sports_wellness | 44 | +19 | 63 |
| business_entrepreneurship | 62 | +27 | 89 |
| general_exploration | 67 | +12 | 79 |
| music_performing | 67 | +17 | 84 |
| arts_design | 70 | +21 | 91 |
| media_communications | 70 | +16 | 86 |
| law_politics | 79 | +10 | 89 |
| medicine_health | 88 | +5 | 93 |
| cs_data | 95 | +1 | 96 |
| writing_humanities | 104 | +21 | 125 |
| engineering_tech | 117 | +2 | 119 |
| community_impact | 182 | +14 | 196 |
| science_research | 235 | +16 | 251 |

| Type | Before | Batch 9 | After |
|---|---|---|---|
| publication | 39 | +10 | 49 |
| fellowship_scholarship | 44 | +12 | 56 |
| independent_project | 51 | +11 | 62 |
| internship | 69 | +13 | 82 |
| mentorship | 95 | +11 | 106 |
| volunteering | 95 | +5 | 100 |
| leadership_role | 102 | +18 | 120 |
| club | 116 | +9 | 125 |
| research | 125 | +9 | 134 |
| summer_program | 258 | +49 | 307 |
| competition | 293 | +32 | 325 |

| Subfield (under 10 before) | Before | After |
|---|---|---|
| fashion | 1 | 7 |
| sports_medicine | 2 | 5 |
| philosophy | 4 | 9 |
| social_content | 4 | 11 |
| selling | 5 | 8 |
| psych_social | 5 | 12 |
| coaching | 5 | 10 |
| astronomy | 8 | 15 |
| architecture | 8 | 13 |
| economics | 9 | 16 |
| music | 9 | 10 |
| sports_science | 9 | 14 |

States (`coverage-before.txt`, `coverage-after.txt`): no state got worse. In-state ECs shown to
a Nearby student rose in AK, AZ, IA, MO and WI (3 to 4), DC, KY, OK and VT (3 to 5) and NM
(3 to 6), plus 10 larger states. Maine and Montana each gained 3 in-state ECs (3 to 6 tied to
the state), but all are residential camps listed as regional travel, so a Nearby student still
sees 3 there.

Who can apply (from official pages): 7 new limits in `data/eligibility.json` (69 in all).
CAF Annual Grant Program and AAASP Interscholastic Adapted Sports: students with a disability
only (suggested only to students who choose to include those programs).
American Philosophy Olympiad and Coolidge Scholarship: US citizens and permanent residents only;
Elks Most Valuable Student: US citizens only (permanent residents do not qualify), stored as
us_citizen_or_pr with that exact wording; Boston Fed Today's Interns Tomorrow's Professionals:
income-eligible students (Explore only); Horatio Alger National Scholarship: US citizens with a
family income of $100,000 or less (Explore only).

Logos: all 131 have one from their own page, checked on white and grey contact sheets. 102 came
straight from `import:logos` with the agents' URLs. 29 were saved by hand in `data/logos/`:
16 white logos put on a dark brand colour, and 13 where the agent gave no logo, the download
failed (a site that blocks scripts, an AVIF file, an expired link; fetched without a changed
user agent or captured from the browser view), or the pick was a favicon, a sprite or the wrong
logo, replaced with the site's header logo. Sources are in `logo-sources.json`.

Price notes: several rows use 2026 prices or dates because 2027 ones are not posted yet (each is
noted in `review.json`). Two youth orchestras had fractional weekly hours, which the sheet does
not allow; the hours were left blank and the schedule stays in How to start.

## Still thin after batch 9 (for batch 10)
- Fields: sports_wellness 63, general 79, music 84, media 86, business 89, law 89.
- Types: publication 49, fellowship_scholarship 56, independent_project 62, internship 82.
- Thin field by type: sports internships 1, sports independent projects 2, business publications
  2, business volunteering 2, music leadership roles 2, music publications 1, arts volunteering
  1, general publications 2, general internships 3.
- Subfields under 10: theater_performance 1, sports_medicine 5, marketing_pr 6, fashion 7,
  selling 8, philosophy 9.
- States: Maine and Montana still show 3 in-state ECs on Nearby (look for day programs or clubs
  there); AK, AR, AZ, CO, DE and GA show 4.
- Sites that blocked or could not be read this round: Carnegie Hall (NYO-USA), Juilliard,
  Jacob's Pillow, NYT Learning Network, LA Times, PEN America, Penn State Bellisario, Youth
  Communication, Parsons (newschool.edu), the Met, Smithsonian, Art Institute of Chicago,
  Brooklyn Museum, Library of Congress, Scouting America, Prudential, AFS-USA, Johns Hopkins CTY,
  SYA, Rotary, AAVSO, Wake Forest, Susquehanna, PIAA, NAMT, Young Scientists Journal, Journal of
  Student Research, Move United and the Heisman. No PDF reader was available, so programs whose
  only details are in a PDF were skipped.
- No eligibility value exists for religion, medical condition or a parent's job, so programs
  limited that way were left out. Disability got a value on Dec 8 (founder).

The field and type tables above cover the first 131; the two added later are both
sports_wellness (one fellowship_scholarship, one club and competition).
