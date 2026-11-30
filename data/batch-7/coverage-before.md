# Batch 7: location coverage before research (Nov 29, 2026)

Measured with `node scripts/coverage-by-state.mjs` against the live `opportunities` table and the
engine's own limit check (`checkLimits` in `src/lib/ecScoring.js`), with the most open budget,
hours and eligibility, so only location decides what a student sees.

**Columns**
- *Tied to state*: active ECs whose `state` is this state (any travel).
- *In-state shown with Nearby*: of those, the ones a student here who chose "Nearby" is shown.
  Residential or "travel" programs in the state don't count, because the engine hides them on Nearby.
  **This is the number batch 7 raises.**
- *Fields in-state*: how many different fields those in-state ECs cover.
- *Local-only*: in-state ECs open only to residents of the area.
- *Shown with Nearby / Local*: everything this student sees (mostly online and nationwide programs).
- *Other-state ECs shown with Nearby*: ECs tied to another state that still show (online ones, plus
  21 in-person ones; see "Engine note").

610 active ECs. 209 are tied to one state; 180 can be done online with no state limit; 321 with no state are shown to a "nearby" student anywhere.

| State | Tied to state | In-state shown with Nearby | Fields in-state | Local-only | Shown with Nearby | Shown with Local | Other-state ECs shown with Nearby |
|---|---|---|---|---|---|---|---|
| AL | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| AR | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| CO | 3 | 0 | 0 | 0 | 364 | 327 | 43 |
| DE | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| HI | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| ID | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| IN | 3 | 0 | 0 | 0 | 364 | 327 | 43 |
| KS | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| LA | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| MS | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| MT | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| ND | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| NE | 1 | 0 | 0 | 0 | 364 | 327 | 43 |
| NH | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| OR | 1 | 0 | 0 | 0 | 364 | 327 | 43 |
| SC | 1 | 0 | 0 | 0 | 364 | 327 | 43 |
| SD | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| UT | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| VT | 1 | 0 | 0 | 0 | 364 | 327 | 43 |
| WV | 1 | 0 | 0 | 0 | 364 | 327 | 43 |
| WY | 0 | 0 | 0 | 0 | 364 | 327 | 43 |
| AK | 2 | 1 | 2 | 1 | 365 | 327 | 43 |
| AZ | 3 | 1 | 1 | 1 | 365 | 327 | 43 |
| CT | 2 | 1 | 1 | 0 | 364 | 327 | 42 |
| DC | 9 | 1 | 2 | 1 | 365 | 327 | 43 |
| FL | 3 | 1 | 1 | 1 | 365 | 327 | 43 |
| IA | 1 | 1 | 1 | 0 | 364 | 327 | 42 |
| KY | 2 | 1 | 2 | 0 | 364 | 327 | 42 |
| ME | 1 | 1 | 1 | 1 | 365 | 328 | 43 |
| MO | 1 | 1 | 1 | 0 | 364 | 327 | 42 |
| NC | 5 | 1 | 1 | 0 | 364 | 327 | 42 |
| NV | 1 | 1 | 1 | 0 | 364 | 327 | 42 |
| OK | 2 | 1 | 2 | 1 | 365 | 327 | 43 |
| VA | 3 | 1 | 1 | 1 | 365 | 327 | 43 |
| WI | 2 | 1 | 1 | 1 | 365 | 327 | 43 |
| IL | 4 | 2 | 3 | 1 | 365 | 327 | 42 |
| MD | 4 | 2 | 3 | 1 | 365 | 327 | 42 |
| NJ | 4 | 2 | 2 | 0 | 364 | 327 | 41 |
| NM | 3 | 2 | 3 | 2 | 366 | 327 | 43 |
| RI | 3 | 2 | 1 | 0 | 364 | 327 | 41 |
| GA | 6 | 3 | 5 | 1 | 365 | 327 | 41 |
| MN | 4 | 3 | 3 | 0 | 364 | 327 | 40 |
| OH | 5 | 3 | 4 | 1 | 365 | 327 | 41 |
| TN | 4 | 3 | 5 | 2 | 366 | 327 | 42 |
| WA | 3 | 3 | 6 | 2 | 366 | 327 | 42 |
| MI | 9 | 4 | 6 | 1 | 365 | 327 | 40 |
| PA | 20 | 4 | 2 | 3 | 367 | 327 | 42 |
| TX | 9 | 5 | 4 | 3 | 367 | 327 | 41 |
| MA | 21 | 9 | 7 | 5 | 369 | 327 | 39 |
| NY | 33 | 16 | 7 | 11 | 375 | 327 | 38 |
| CA | 29 | 17 | 10 | 10 | 374 | 330 | 36 |

## Thinnest states

- **No in-state EC at all on Nearby (21):** AL, AR, DE, HI, ID, KS, LA, MS, MT, ND, NH, SD, UT, WY
  (nothing tied to the state), plus CO, IN, NE, OR, SC, VT, WV, whose only in-state ECs are
  residential or travel programs.
- **One (14):** AK, AZ, CT, DC, FL, IA, KY, ME, MO, NC, NV, OK, VA, WI.
- **Two or three (10):** IL, MD, NJ, NM, RI, GA, MN, OH, TN, WA.
- Only CA (17), NY (16) and MA (9) have real local choice today; PA and TX have 4-5.

Every student still sees about 364 ECs on Nearby, because 180 can be done online and 321 have no
state at all. The gap is local, in-person and state-run options, not the total.

## Engine note (not changed in this batch)

`travelNeeded` in `src/lib/ecScoring.js` uses the stored `travel_required` before it looks at
`state`. So an in-person program tied to one state with `travel_required: "nearby"` (or blank) is shown
to "Nearby" students in **every** state. 21 live ECs do this today, for example
`hearst-high-school-media-internship-at-paley` (NY), `dapcep` (MI), `walker-art-center-teen-arts-council`
(MN), `uthealth-houston-high-school-summer-research-program` (TX). CLAUDE.md section 3 says an
in-person program in another state needs Anywhere travel. Batch 7 adds many in-state programs, so this
will matter more; it is a small engine fix, proposed separately.
