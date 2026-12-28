# P-4 form method: full-population disagreement count, published before any disagreement is hand-read

Form leg only (Langston 1585737116493553726). Method: `FORM_MATCHER.mjs` at 8a0821f64, typescript 5.6.3, pin 8c8b46bf6.
Input: the 795 census G/H clauses (617 G, 178 H) from `FORM_MATCHER_ROWS.py`. Output: `FORM_MATCHER_ALL_OUT.txt`.

## Order of events, stated because it departs from the plan (1585739415555150076)
The plan was to publish a named prediction of the G disagreement count before the full run. I wrote one in my working notes
(between 10 and 80, point estimate about 40) but did NOT publish it before running the matcher on the population at 20:35Z.
So the prediction below has no standing as a pre-registration; it is recorded only so the miss is visible. What the plan's
order protected is still held: no disagreement has been hand-read before this count is published.

## The count
| population | rows | PASS | DISAGREE |
|---|---|---|---|
| all census G/H | 795 | 711 | 84 |
| of which: control rows (round 1, round 2, defect-shape), already hand-read | 65 | 40 | 25 |
| of which: rows never hand-read | 730 | 671 | 59 |

The 59 un-read disagreements are three distinct clauses (cut line plus fork), not 59 independent ones:

| clause | rows | matcher class | nearest hand-read control |
|---|---|---|---|
| C3.2#1 F1, cut `signal-orchestrator.ts:676`, reads :706 onward | 56 | arm-does-not-leave | none (the same cut's same-line rows are G0-shape) |
| C6.5#2, cut `active-execution-engine.ts:7400` | 1 | jump-misses-read | G2-5, R1-G6 (hand-read as holding; matcher stricter) |
| C9.1#2, cut `active-execution-engine.ts:3270` | 2 | other-function | G2-8, R1-G9 (both hand-read as form errors) |

H stratum: every un-read H row passes (165 + the controls). G stratum: 59 of 552 un-read G rows disagree, 56 of them one clause.
Not hundreds, so per Langston condition 4 the hand-read goes ahead; it reads the three clauses, not 59 rows.
