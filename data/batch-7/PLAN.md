# Batch 7 plan (Nov 29, 2026): location coverage

Goal: at least 100 new ECs, so every state and DC has in-state programs a "Nearby" student is
shown. Measured before research in `coverage-before.md` (610 live ECs): 21 states have none,
14 have one, 10 have two or three.

Targets: **4 new rows** for each of the 21 empty states, **2** for each state with one,
**1** for each state with two or three. That is 84 + 28 + 10 = 122 rows asked for, so batch 7
clears 100 even with skips. Agents find the programs themselves (batch 6 showed self-found
replacements hold yield at 4-5 rows a group), across different fields within each state.
Research brief for every agent: `BRIEF.md`.

## Groups (about 5 rows each)

| Group | States and rows |
|---|---|
| g1 | AL 4, GA 1 |
| g2 | AR 4, MO 1 |
| g3 | CO 4, NM 1 |
| g4 | DE 4, MD 1 |
| g5 | HI 4, AK 1 |
| g6 | ID 4, NV 1 |
| g7 | IN 4, IL 1 |
| g8 | KS 4, OK 1 |
| g9 | LA 4, FL 1 |
| g10 | MS 4, KY 1 |
| g11 | MT 4, MN 1 |
| g12 | ND 4, IA 1 |
| g13 | NE 4, WI 1 |
| g14 | NH 4, ME 1 |
| g15 | OR 4, AZ 1 |
| g16 | SC 4, NC 1 |
| g17 | SD 4, NJ 1 |
| g18 | UT 4, DC 1 |
| g19 | VT 4, CT 1 |
| g20 | WV 4, VA 1 |
| g21 | WY 4, RI 1 |
| g22 | AK 1, AZ 1, CT 1, DC 1, FL 1 |
| g23 | IA 1, KY 1, ME 1, MO 1, NC 1 |
| g24 | NV 1, OK 1, VA 1, WI 1, OH 1 |
| g25 | TN 1, WA 1 |

g22-g24 give the one-EC states their second row; the group's row for a state must not be the
same program as the first group's (check the other `gN.json` before starting).
