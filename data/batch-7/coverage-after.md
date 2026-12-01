# Batch 7: location coverage after research (Nov 30, 2026; imported the same day)

Measured with `node scripts/coverage-by-state.mjs --add data/ecs-batch-7.xlsx`, which counts the
124 batch 7 rows with the import's own rules on top of the 610 live ECs, using the same engine
check as `coverage-before.md`.

- **States with no in-state EC on Nearby:** 21 before, **0 after**.
- **Every state and DC has at least 3**, except Kentucky (2): its new Kentucky Youth Assembly row
  is a hotel stay, so Nearby hides it.
- Total ECs: 610 → 734.

| State | In-state shown with Nearby: before | After | Fields in-state: before | After |
|---|---|---|---|---|
| KY | 1 | 2 | 2 | 4 |
| AK | 1 | 3 | 2 | 4 |
| AZ | 1 | 3 | 1 | 3 |
| CT | 1 | 3 | 1 | 4 |
| DC | 1 | 3 | 2 | 5 |
| FL | 1 | 3 | 1 | 3 |
| IA | 1 | 3 | 1 | 4 |
| IL | 2 | 3 | 3 | 3 |
| MD | 2 | 3 | 3 | 4 |
| ME | 1 | 3 | 1 | 4 |
| MO | 1 | 3 | 1 | 5 |
| MT | 0 | 3 | 0 | 5 |
| NC | 1 | 3 | 1 | 4 |
| NJ | 2 | 3 | 2 | 3 |
| NM | 2 | 3 | 3 | 3 |
| NV | 1 | 3 | 1 | 4 |
| OK | 1 | 3 | 2 | 5 |
| RI | 2 | 3 | 1 | 2 |
| VA | 1 | 3 | 1 | 4 |
| VT | 0 | 3 | 0 | 3 |
| WI | 1 | 3 | 1 | 4 |
| AL | 0 | 4 | 0 | 5 |
| AR | 0 | 4 | 0 | 4 |
| CO | 0 | 4 | 0 | 3 |
| DE | 0 | 4 | 0 | 3 |
| GA | 3 | 4 | 5 | 5 |
| HI | 0 | 4 | 0 | 5 |
| ID | 0 | 4 | 0 | 5 |
| IN | 0 | 4 | 0 | 4 |
| KS | 0 | 4 | 0 | 5 |
| LA | 0 | 4 | 0 | 4 |
| MI | 4 | 4 | 6 | 6 |
| MN | 3 | 4 | 3 | 4 |
| MS | 0 | 4 | 0 | 6 |
| ND | 0 | 4 | 0 | 4 |
| NE | 0 | 4 | 0 | 3 |
| NH | 0 | 4 | 0 | 4 |
| OH | 3 | 4 | 4 | 5 |
| OR | 0 | 4 | 0 | 3 |
| PA | 4 | 4 | 2 | 2 |
| SC | 0 | 4 | 0 | 4 |
| SD | 0 | 4 | 0 | 5 |
| UT | 0 | 4 | 0 | 4 |
| WV | 0 | 4 | 0 | 4 |
| WY | 0 | 4 | 0 | 5 |
| TN | 3 | 5 | 5 | 6 |
| TX | 5 | 5 | 4 | 4 |
| WA | 3 | 5 | 6 | 7 |
| MA | 9 | 9 | 7 | 7 |
| NY | 16 | 16 | 7 | 7 |
| CA | 17 | 17 | 10 | 10 |

## Engine note: fixed before import (Nov 30, 2026)

`travelNeeded` in `src/lib/ecScoring.js` used to read an EC's stored travel before its state, so an
in-person program in one state marked "nearby" was shown to Nearby students in every state (43 live
ECs, about 110 with batch 7). The founder chose to fix it first: an in-person EC in another state now
needs Anywhere travel. After the fix, the only other-state ECs a Nearby student sees (22-27) can be
done online. In-state counts above are unchanged by the fix.
