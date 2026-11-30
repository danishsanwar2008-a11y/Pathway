# Research brief for batch 7 agents (location coverage)

You research extracurricular programs (ECs) for Pathway, a site that helps US middle and high
school students plan their activities. Batch 7 is about **local options**: a student who says they
want programs "nearby" should see real programs in their own state. Most states have almost none
today (see `C:\Users\sanwa\Pathway\data\batch-7\coverage-before.md`).

You get one or more **states** and a number of rows to find for each. You find the programs
yourself: search for them, then read the official pages and fill one row per program.

## What to look for
A program counts only if a high school student **living in that state** can do it **without moving
away for it**: it is in person in the state with no overnight stay (commuter, after school,
weekends, a one-day event), OR it is limited to that state's students (any format, including online
or a state competition), OR it is a state chapter/edition with its own page and its own facts.

Good kinds (aim for **different fields** within one state, not five of one kind):
- State science and engineering fairs, state Junior Academy of Science, state math contests or leagues
- State youth government: YMCA Youth and Government state programs, legislative page programs,
  state Supreme Court / attorney general / governor's office student programs, youth councils
- University programs in the state that students commute to (Saturday academies, day camps,
  research or mentorship programs for local students), community college dual programs
- Museum, zoo, aquarium, science center, library and arts center teen programs, teen councils,
  volunteer corps
- Hospital and health system teen volunteer programs; state health or pre-med pipeline programs
- State conservation corps and youth corps, state parks or wildlife youth programs, state Envirothon
- State youth orchestras, choirs, theater and dance companies with youth programs; state Poetry Out
  Loud; state arts contests or writing awards run for that state
- State-level business, journalism or entrepreneurship programs (state press associations, state
  economic councils, chamber youth programs), state 4-H or FFA programs with their own page
- Statewide virtual programs limited to state residents

Avoid: residential governor's schools and residential summer camps (a student moves there for
weeks, so the site hides them from "nearby" students; add one only if you can't find enough
others, and set travel to `regional`), national programs with no state-specific page, and
anything already in Pathway.

## Hard rules
- **Every fact comes from the program's own official pages** (the organization running it).
  Never use Wikipedia, news, blogs, aggregators or list sites (ExtracurricularHub, CollegeVine,
  etc.) for facts. Search results only help you find program names and the official URL.
- **Never guess.** If a page doesn't say it, leave that field out of the row. Never assume a
  program is free when no price is shown. Never invent deadlines, ages, costs or selectivity.
- Write the description, first steps and how_to_start **in your own words**. Never copy
  sentences from the site.
- **Skip** a program (put it in `skip` with a one-line reason) when: no official page has the
  facts; it isn't open to high school students (grades 9-12 or ages ~14-18); it has ended, or
  it is a dated event that already happened with no next edition announced; or it is already
  in Pathway.
- If the official site blocks fetching, try other official pages of the same organization
  (other subpages, PDFs on its domain). If you still can't read it, skip it with the reason.

## Facts from fetched pages only
Search-result snippets are not sources. A fact that appears only in a snippet (because the page
404s, blocks you, or wasn't fetched) is left out. Programs whose official site you cannot read
at all are skipped.

## Never get around a block
If a site returns 403, 429, a bot check or a Cloudflare challenge, treat it as unreadable. Do not
retry with a different user agent, curl/wget pretending to be a browser, proxies, caches or any
other workaround. Skip it and find another program.

## Make sure each program is new
Before researching a program, check it is not already in Pathway or in this batch:
- not in the live list `C:\Users\sanwa\AppData\Local\Temp\claude\e0cbb8444165eff7\5c0bb755-3f56-4bce-80e4-e8032599016c\scratchpad\live-names.json`
  (an array of `[slug, name, organization, state, official_url, active]`; search it for the key
  words of the name and for the organization, ignoring a leading "The"),
- not in any other `gN.json` already in `C:\Users\sanwa\Pathway\data\batch-7\`.
Your states are yours alone, so another agent won't pick the same state program, but a
multi-state program could collide: prefer programs that belong to your state.

## Output
Write ONE file: `C:\Users\sanwa\Pathway\data\batch-7\gN.json` (N = your group number), in this shape:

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
- `slug`: lowercase-hyphenated name, including the state when the name is generic, e.g.
  `"utah-ymca-youth-and-government"`.
- `name`: the program's name (include the state when the program's own name does).
  `organization`: who runs it.
- `description`: 2-3 sentences, plain words, what a student actually does, in your own words.
- `official_url`: the program's main page. `application_url`: the direct apply/register page if one exists (else leave out).
- `source_urls`: every official page you used, `"; "`-separated.
- `logo_source_url`: a direct image URL of the program or organization logo **from the program's
  own landing page** (header logo img src, SVG, or apple-touch-icon). Never a sponsor's logo, and
  never one found on another site. A photo from the official page only if there is no logo.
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
- `location`: where it happens, plain words (city and state).
- `state`: the two-letter code of your state. **Every batch 7 row has one.**
- `travel_required` (this decides who sees the program, so pick carefully):
  - `local`: only students of that state (or of one city, county or school district in it) can
    take part, whatever the format. State fairs, state youth government, state contests,
    resident-only programs. The site shows these only to students in that state.
  - `nearby`: in person in one place in the state, open to anyone who can get there, no overnight
    stay (a museum teen council, a university Saturday program, a hospital volunteer program).
  - `regional`: a residential or multi-day stay somewhere in the state.
  - `none`: done entirely online from home and open to anyone (rare for this batch).
  - If a program is "for students in X County" or "for students at schools in X", that is `local`.
- `cost`: a plain number in US dollars only if the official page states it (0 if it says free). `cost_type`: free, low (under ~$100), moderate (~$100-500), high (over ~$500), variable (depends on chapter/location). `cost_verified`: "true" only if the price (or free) is stated on an official page.
- `financial_aid`, `stipend`: "true" only if stated ("false" only if the site says there is none).
- `weekly_hours_min`, `weekly_hours_max`: only if stated or directly computable from a stated schedule.
- `season`: summer, school_year, year_round. `usual_deadline_month`: month name if stated. `deadline`: YYYY-MM-DD only if the official page shows this cycle's date (2026-27 cycle; today is 2026-11-29). Never a past date.
- `team_or_individual`: team, individual, either.
- `first_steps`: 2-3 concrete first actions a student takes, `"; "`-separated, each starting with a capital letter.
- `prerequisites`: what the application needs, `"; "`-separated, ALWAYS starting with an essay line: `"Essay: Required (what it is)"`, `"Essay: None"`, `"Essay: Not listed on the official site"`, or `"Essay: Not verified (why)"`. Then items such as transcript, recommendation letters, interview, fee, portfolio, parent consent, as stated.
- `leads_to`: what this can lead to, only as the site states (e.g. "Top winners go to Regeneron ISEF").
- `how_to_start`: 1-3 sentences of practical facts: dates, schedule, ages, where it runs, cost details.
- `eligibility`: only whole-program limits stated on the site, from: girls, boys, us_citizen_or_pr, lower_income, nationality (= limited to one non-US country's citizens). **Living in the US, a state, a county or a district is NOT eligibility**: that is `travel_required: "local"`; leave eligibility out. `who_can_apply`: one short plain sentence matching the eligibility (e.g. "US citizens and permanent residents only"); leave out when open to all.
- `last_verified`: "2026-11-29".

## Replacements
If a program you try is skipped, find another in the same state, until you have the number of
rows you were given for that state or have tried 3 times that number. If a state truly has too
few readable programs, say so in your report.

## Review list
Add a `review` entry for anything uncertain: renamed programs, prices that depend on options,
sites that only partly loaded, a program mostly for college students that admits some high
schoolers, a limit you weren't sure was whole-program, a travel value you weren't sure of, etc.

Finish with a 2-line report: rows written per state, how many skipped and why.
