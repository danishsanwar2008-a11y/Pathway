# Research brief for batch 6 agents

You research extracurricular programs (ECs) for Pathway, a site that helps US middle and high
school students plan their activities. You get 5 program names. For each, find its **official
website** (use WebSearch to find it, then WebFetch the official pages) and fill one row.

## Hard rules
- **Every fact comes from the program's own official pages** (the organization running it).
  Never use Wikipedia, news, blogs, aggregators or list sites (ExtracurricularHub, CollegeVine,
  etc.) for facts. Search results only help you find the official URL.
- **Never guess.** If a page doesn't say it, leave that field out of the row. Never assume a
  program is free when no price is shown. Never invent deadlines, ages, costs or selectivity.
- Write the description, first steps and how_to_start **in your own words**. Never copy
  sentences from the site.
- **Skip** a program (put it in `skip` with a one-line reason) when: no official page has the
  facts; it isn't open to high school students (grades 9-12 or ages ~14-18); it has ended, or
  it is a dated event that already happened with no next edition announced; or it is the same
  program as one already in Pathway (you'll be told if you're unsure, so just note it).
- If the official site blocks fetching, try other official pages of the same organization
  (other subpages, PDFs on its domain). If you still can't read it, skip it with the reason.

## Output
Write ONE file: `C:\Users\sanwa\Pathway\data\batch-6\gN.json` (N = your group number), in this shape:

```json
{
  "rows": [ { ...one row per program you could verify... } ],
  "skip": [ { "name": "...", "reason": "..." } ],
  "review": [ { "slug": "...", "reason": "anything the founder should double-check" } ]
}
```

Write the file as soon as you finish, even if some programs failed. Every value in a row is a
**string** (numbers and true/false written as strings, like `"250"` or `"true"`). Lists are one
string with items separated by `"; "`.

## Row fields (leave out any you can't verify)
- `slug`: lowercase-hyphenated name, e.g. `"youth-assembly-at-the-united-nations"`.
- `name`: the program's name. `organization`: who runs it.
- `description`: 2-3 sentences, plain words, what a student actually does, in your own words.
- `official_url`: the program's main page. `application_url`: the direct apply/register page if one exists (else leave out).
- `source_urls`: every official page you used, `"; "`-separated.
- `logo_source_url`: a direct image URL of the program or organization logo from its own site
  (header logo img src, SVG, or apple-touch-icon). Never a sponsor's logo or a photo of people
  unless there is no logo at all.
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
- `location`: where it happens, plain words. `state`: two-letter code ONLY if the program is in one state only (local-only). Leave out for national/online.
- `travel_required`: none (online/at home), local (own town/school), nearby (within ~1-2 hours), regional, travel (fly/long trip).
- `cost`: a plain number in US dollars only if the official page states it (0 if it says free). `cost_type`: free, low (under ~$100), moderate (~$100-500), high (over ~$500), variable (depends on chapter/location). `cost_verified`: "true" only if the price (or free) is stated on an official page.
- `financial_aid`, `stipend`: "true" only if stated ("false" only if the site says there is none).
- `weekly_hours_min`, `weekly_hours_max`: only if stated or directly computable from a stated schedule.
- `season`: summer, school_year, year_round. `usual_deadline_month`: month name if stated. `deadline`: YYYY-MM-DD only if the official page shows this cycle's date (2026-27 cycle; today is 2026-11-27). Never a past date.
- `team_or_individual`: team, individual, either.
- `first_steps`: 2-3 concrete first actions a student takes, `"; "`-separated, each starting with a capital letter.
- `prerequisites`: what the application needs, `"; "`-separated, ALWAYS starting with an essay line: `"Essay: Required (what it is)"`, `"Essay: None"`, `"Essay: Not listed on the official site"`, or `"Essay: Not verified (why)"`. Then items such as transcript, recommendation letters, interview, fee, portfolio, parent consent, as stated.
- `leads_to`: what this can lead to, only as the site states.
- `how_to_start`: 1-3 sentences of practical facts: dates, schedule, ages, where it runs, cost details.
- `eligibility`: only whole-program limits stated on the site, from: girls, boys, us_citizen_or_pr, lower_income, nationality (= limited to one non-US country's citizens). Living in the US or a state is NOT eligibility; leave it out. `who_can_apply`: one short plain sentence matching the eligibility (e.g. "US citizens and permanent residents only"); leave out when open to all.
- `last_verified`: "2026-11-27".

## Facts from fetched pages only
Search-result snippets are not sources. A fact that appears only in a snippet (because the page
404s, blocks you, or wasn't fetched) is left out. Programs whose official site you cannot read
at all are skipped.

## Never get around a block
If a site returns 403, 429, a bot check or a Cloudflare challenge, treat it as unreadable. Do not
retry with a different user agent, curl/wget pretending to be a browser, proxies, caches or any
other workaround. Skip or replace that program.

## Replacements (aim for 5 rows)
When one of your programs is skipped, replace it with a **similar program you find yourself**
(same field or type, open to US high schoolers, with a readable official site), until you have
5 rows or have tried 10 programs in total. Before researching a replacement, make sure it is new:
- not in the live list `C:\Users\sanwa\AppData\Local\Temp\claude\e0cbb8444165eff7\7a811829-f652-4a5a-bfe2-edc6f8d1018e\scratchpad\live-names.json` (an array of `[slug, name]`; search it for the key words of the name),
- not in `C:\Users\sanwa\Pathway\data\batch-6\PLAN.md` or any other `gN.json` in that folder.
Good replacement sources: university pre-college programs, national nonprofits with their own
sites, student publications, named tournaments and conferences with their own pages. Avoid
sites known to block reading: nami.org, aausports.org, oas.org, redcross.org class pages,
nih.gov, princeton.edu, scouting.org. Mark each replacement in `review` as
"replacement for <skipped name>".

## Review list
Add a `review` entry for anything uncertain: renamed programs, prices that depend on options,
sites that only partly loaded, a program that is mostly for college students but admits some
high schoolers, a limit you weren't sure was whole-program, etc.

Finish with a 2-line report: how many rows written, how many skipped and why.
