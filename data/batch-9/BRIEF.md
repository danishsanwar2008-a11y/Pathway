# Research brief for batch 9 agents (thinnest fields, types, subfields and states)

You research extracurricular programs (ECs) for Pathway, a site that helps US middle and high
school students plan their activities. Batch 9 fills what is **still thin after batch 8** (see
`C:\Users\sanwa\Pathway\data\batch-9\gaps-before.md`): sports and wellness, business, music and
performing arts, arts and design, media, general exploration; the types publication,
fellowship/scholarship, independent project and internship; small subfields such as fashion,
sports medicine, philosophy, social media content, selling, psychology, coaching, astronomy,
architecture, economics and music; and in-state programs for the states with the fewest.

You get a **group number**, a **focus**, a number of rows to find, and some **ideas** (program
names not yet in Pathway, unverified). Ideas are a head start, not a list to fill: check each one
and find more yourself. Search for programs, then read their official pages and fill one row per
program.

## What to look for
Programs a US high school student (grades 9-12, ages about 14-18) can actually join: national or
online programs first, plus in-person programs at one place (a university, lab, hospital,
museum) when they fit your focus. Prefer variety within your focus: different organizations,
kinds of experience and price levels. Paid programs are fine (record the price as stated).

Most famous programs are **already in Pathway** (USACO, CyberPatriot, picoCTF, FIRST, VEX, RSI,
SSP, Stanford SIMR, HOSA, DECA, FBLA, YoungArts, Wharton programs, Interlochen, Brevard, Ailey,
GRAMMY Camp, Concord Review, Polyphony Lit, Teen Ink, Davidson Fellows, Coca-Cola Scholars,
HOBY, Boys/Girls State, NSLI-Y, Stock Market Game, Diamond Challenge, Conrad Challenge, and over
850 more). Dig past the first page of results: university programs, museum and company
internships, nonprofit challenges, online competitions, literary and student journals,
foundation fellowships, national sports and arts bodies' youth programs.

**State groups** (g13, g14) look for programs held in, or limited to, the states named. Any
field counts, but thin fields are better. A state goes in a row only when a fetched page
names the place (a city, a campus address, "open to [state] students").

Avoid: programs only for college students or only for middle schoolers, one-time events that
already happened with no next edition announced, programs that ended, and anything already in
Pathway or in another group's file.

## Hard rules
- **Every fact comes from the program's own official pages** (the organization running it).
  Never use Wikipedia, news, blogs, aggregators or list sites (ExtracurricularHub, CollegeVine,
  etc.) for facts. List sites and search results only help you find program names and the
  official URL.
- **Search-result snippets are not sources.** A fact that appears only in a snippet (because the
  page 404s, blocks you, or wasn't fetched) is left out. Programs whose official site you cannot
  read at all are skipped.
- **Never get around a site block.** If a site returns 403, 429, a bot check or a Cloudflare
  challenge, treat it as unreadable. Do not retry with a different user agent, curl/wget
  pretending to be a browser, proxies, caches, archive copies or any other workaround. Try other
  official pages of the same organization (subpages, PDFs on its domain); if those fail too,
  skip the program and find another.
- **Never guess.** If a fetched page doesn't say it, leave the field out. Set `selectivity`,
  deadlines (with the year) and "free" (cost 0) only when a fetched official page states them.
  Never assume a program is free when no price is shown.
- Set travel `local` with a `state` only when a fetched official page states a state, county or
  district limit (see travel below).
- **A made-up value deletes the whole row** (founder's rule, Dec 2, 2026). Never infer a state,
  town, venue or travel value from a university's or company's name or address; set them only
  when a fetched page says where the program happens. Never set `cost_type` (a price band)
  without a price stated on the page; with no price, leave `cost`, `cost_type` and
  `cost_verified` out. "No housing mentioned" does not make a program a day program. The last
  batch lost 11 rows to exactly these guesses.
- `logo_source_url` must be an **absolute** image URL you saw on a fetched official page. Never
  build one from a relative path you guessed, and never take one from another site. If a fetch
  tool hands you a URL it built from a relative path, confirm it loads before using it.
- Write the description, first steps and how_to_start **in your own words**. Never copy
  sentences from the site.
- **Skip** a program (put it in `skip` with a one-line reason) when no official page has the
  facts, it isn't open to high school students, it has ended, or it is already in Pathway.
  Also skip it when the whole program is limited in a way the five eligibility values below
  can't record (religion, disability, a medical condition, a parent's job): Pathway can't
  hide it from students it doesn't fit.
- **Write files with the Write tool**, not shell heredocs, echo or `node -e "..."` strings: the
  shell eats every `$` amount in them ("$1,795" became ",795" in one group's file). Other
  groups run at the same time and share the scratchpad: name any temp file `gN-...` (your
  group number), never a common name like `add.json`. There is no python on this
  machine; if you need a script, use node.

## Make sure each program is new
Before researching a program, check it is not already in Pathway or in this batch:
- not in the live list `C:\Users\sanwa\AppData\Local\Temp\claude\e0cbb8444165eff7\034e17de-a58c-454d-8ac4-5dd5624b2d3e\scratchpad\live-names.json`
  (an array of `[slug, name, organization, state, official_url, active]`). Search it for the key
  words of the name, for the organization and for the official site's domain, ignoring a
  leading "The" and punctuation. Use the Grep tool on that file, or node.
- not in any other `gN.json` already in `C:\Users\sanwa\Pathway\data\batch-9\`. Groups have
  different focuses, but a program can fit two; prefer programs that sit squarely in yours.

## Output
Write ONE file: `C:\Users\sanwa\Pathway\data\batch-9\gN.json` (N = your group number), in this shape:

```json
{
  "rows": [ { ...one row per program you could verify... } ],
  "skip": [ { "name": "...", "reason": "..." } ],
  "review": [ { "slug": "...", "reason": "anything the founder should double-check" } ]
}
```

Save the file after every 2 rows you finish (overwrite it with everything so far), so work
survives if you are stopped. Every value in a row is a **string** (numbers and true/false written
as strings, like `"250"` or `"true"`). Lists are one string with items separated by `"; "`.

## Row fields (leave out any you can't verify)
- `slug`: lowercase-hyphenated name, e.g. `"nasa-app-development-challenge"`.
- `name`: the program's name. `organization`: who runs it.
- `description`: 2-3 sentences, plain words, what a student actually does, in your own words.
- `official_url`: the program's main page. `application_url`: the direct apply/register page if one exists (else leave out).
- `source_urls`: every official page you used, `"; "`-separated.
- `logo_source_url`: an absolute image URL of the program or organization logo **from the
  program's own landing page** (header logo img src, SVG, or apple-touch-icon). Never a
  sponsor's logo. A photo from the official page only if there is no logo, and never a photo
  of a named student.
- `fields`: 1-2 of: engineering_tech, cs_data, medicine_health, business_entrepreneurship, law_politics, science_research, arts_design, music_performing, media_communications, writing_humanities, community_impact, sports_wellness, general_exploration
- `subfields` (only ones that belong to the chosen fields):
  engineering_tech: coding, physical_building, design_cad, robotics, space_aerospace, electronics, eng_research ·
  cs_data: ai_ml, cybersecurity, data_science, app_web_dev, game_design ·
  medicine_health: patient_care, medical_research, public_health, neuro_psych, biotech_genetics, sports_medicine ·
  business_entrepreneurship: starting, selling, marketing, investing_finance, leading_team, economics ·
  law_politics: debate_speech, mock_trial_law, government_politics, model_un, advocacy ·
  science_research: biology, chemistry, physics, earth_environment, astronomy, math, psych_social ·
  arts_design: visual_art, graphic_digital, music, theater_performance, film_photo, architecture, fashion ·
  music_performing: music_perf, theater, dance ·
  media_communications: journalism_writing, film_video, podcasting, social_content, public_speaking, marketing_pr ·
  writing_humanities: creative_writing, history, philosophy, languages ·
  community_impact: volunteering_sub, tutoring_teaching, environment_sustainability, civic_engagement ·
  sports_wellness: athletics, sports_science, coaching ·
  general_exploration: (no subfields; use another field's subfield only if that field is also listed)
- `experience_types`: 1-2 of: competition, research, internship, summer_program, mentorship, club, independent_project, volunteering, leadership_role, publication, fellowship_scholarship
- `skills`: 2-4 short skills, `"; "`-separated.
- `stage`: EXPLORE (try it out, no experience needed), FOUNDATION (open, builds basics), DEVELOPMENT (some experience helps), REAL_WORLD (real job/internship-like work), SELECTIVE (competitive application or qualifying), SIGNATURE (top national level).
- `selectivity`: open, moderate, selective, very_selective (only if the site states an acceptance rate, number of spots vs applicants, or clearly says it is competitive; otherwise leave out).
- `application_required`: "true" / "false".
- `minimum_grade`, `maximum_grade` (1-12) and/or `minimum_age`, only as stated.
- `format`: in_person, online, hybrid. `online_available`: "true" if any part can be done online.
- `location`: where it happens, plain words ("Online", "Bethesda, Maryland", "Chapters nationwide").
- `state`: two-letter code **only** when the program happens in person in one state, or is
  limited to one state's students. Leave it out for online and nationwide programs.
- `travel_required` (this decides who sees the program, so pick carefully):
  - `none`: done entirely online or at home, open to anyone.
  - `local`: done at the student's own school or town (a club or chapter that exists in many
    places), with no `state`; OR limited by a fetched official page to one state's, county's or
    district's students, with that `state`.
  - `nearby`: in person at one place with no overnight stay (a day program, weekly sessions),
    open to anyone who can get there; set `state`.
  - `regional`: a residential or multi-day stay; set `state` when it is in one state.
  - `travel`: the main event needs a long trip (national finals in one city, a far residential
    program) and there is no online way to take part.
- `cost`: a plain number in US dollars only if the official page states it (0 if it says free). `cost_type`: free, low (under ~$100), moderate (~$100-500), high (over ~$500), variable (depends on chapter/location/options). `cost_verified`: "true" only if the price (or free) is stated on an official page.
- `financial_aid`, `stipend`: "true" only if stated ("false" only if the site says there is none).
- `weekly_hours_min`, `weekly_hours_max`: only if stated or directly computable from a stated schedule.
- `season`: summer, school_year, year_round. `usual_deadline_month`: month name if stated. `deadline`: YYYY-MM-DD only if a fetched official page shows this cycle's date (2026-27 cycle or summer 2027; today is 2026-12-06). Never a past date.
- `team_or_individual`: team, individual, either.
- `first_steps`: 2-3 concrete first actions a student takes, `"; "`-separated, each starting with a capital letter.
- `prerequisites`: what the application needs, `"; "`-separated, ALWAYS starting with an essay line: `"Essay: Required (what it is)"`, `"Essay: None"`, `"Essay: Not listed on the official site"`, or `"Essay: Not verified (why)"`. Then items such as transcript, recommendation letters, interview, fee, portfolio, parent consent, as stated.
- `leads_to`: what this can lead to, only as the site states.
- `how_to_start`: 1-3 sentences of practical facts: dates, schedule, ages, where it runs, cost details.
- `eligibility`: only whole-program limits stated on the site, from: girls, boys, us_citizen_or_pr, lower_income, nationality (= limited to one non-US country's citizens). **Living in the US, a state, a county or a district is NOT eligibility**: that is `travel_required: "local"` with a `state`; leave eligibility out. `who_can_apply`: one short plain sentence matching the eligibility (e.g. "US citizens and permanent residents only"); leave out when open to all.
- `last_verified`: "2026-12-06".

## Replacements
If a program you try is skipped, find another in your focus, until you have the number of rows
you were given or have tried 3 times that number.

## Review list
Add a `review` entry for anything uncertain: renamed programs, prices that depend on options,
sites that only partly loaded, a program mostly for college students that admits some high
schoolers, a limit you weren't sure was whole-program, a travel value you weren't sure of, a
logo you could only find as a small icon, etc.

Finish with a 2-line report: rows written, how many skipped and why.
