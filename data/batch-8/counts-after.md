# Batch 8: counts before and after (imported Dec 2, 2026)

Imported **119 new ECs** on Dec 2, 2026, after the founder's approval. Live active ECs: 734
before, **853** after (counted from the live table). 86 of the 119 (72%) have a STEM field,
per the founder's Dec 1 request.

Before importing, 11 researched rows were removed under the founder's rule (Dec 2) that any EC
with a made-up value is deleted: a state, town, venue or travel the agent guessed from a
university's name or location, and two paid internships given an invented price band. They are
in `not-added.json` with the reason; `drop.json` lists them.

An EC with two fields or two types counts once in each.

| Field | Before | Batch 8 | After |
|---|---|---|---|
| sports_wellness | 34 | +10 | 44 |
| business_entrepreneurship | 55 | +7 | 62 |
| cs_data | 55 | +40 | 95 |
| media_communications | 61 | +9 | 70 |
| general_exploration | 61 | +6 | 67 |
| music_performing | 62 | +5 | 67 |
| medicine_health | 64 | +24 | 88 |
| arts_design | 68 | +2 | 70 |
| law_politics | 73 | +6 | 79 |
| engineering_tech | 96 | +21 | 117 |
| writing_humanities | 100 | +4 | 104 |
| community_impact | 180 | +2 | 182 |
| science_research | 198 | +37 | 235 |

| Type | Before | Batch 8 | After |
|---|---|---|---|
| publication | 32 | +7 | 39 |
| fellowship_scholarship | 36 | +8 | 44 |
| independent_project | 39 | +12 | 51 |
| internship | 44 | +25 | 69 |
| research | 89 | +36 | 125 |
| mentorship | 89 | +6 | 95 |
| volunteering | 95 | +0 | 95 |
| leadership_role | 97 | +5 | 102 |
| club | 115 | +1 | 116 |
| summer_program | 212 | +46 | 258 |
| competition | 263 | +30 | 293 |

New cs_data ECs by type: competition 15, summer program 11, research 9, independent project 9,
internship 8, mentorship 2, club 1 (cs_data had 2 internships and 4 research programs before).

Who can apply (from official pages): 11 new limits in `data/eligibility.json` (62 in all):
10 US citizens or permanent residents only, UCSF SSRP also lower income (Explore only), and
Kode With Klossy camp for young women and gender-expansive students.

Logos: all 119 have one from their own page. 71 came from `import:logos` with the agents' URLs;
40 more from URLs found in the browser pane (header logo, site icon or page picture); 9 were
saved from screenshots of the page (sites that block scripts, a broken image, or pages with no
image file); USAAIO's AVIF logo was converted to PNG; and 26 white logos were put on a dark
brand color. Hand-saved files are in `data/logos/`, sources in `logo-sources.json`.

## Still thin after batch 8 (for batch 9)
- Fields: sports_wellness 44, business 62, general 67, music 67, arts_design 70, media 70.
- Types: publication 39, fellowship_scholarship 44, independent_project 51, internship 69.
- Subfields under 10: fashion 1, sports_medicine 2, philosophy 4, social_content 4, selling 5,
  psych_social 5, coaching 5, astronomy 8, architecture 8, economics 9, music 9,
  sports_science 9.
- Sites that blocked or failed this round and could be retried: USA Brain Bee, iGEM, NIH SIP,
  City of Hope, Princeton LLP, NYO-USA, NAfME honor ensembles, JSA, NYT Learning Network, Dow
  Jones News Fund, Journal of Student Research, Young Scientists Journal.
