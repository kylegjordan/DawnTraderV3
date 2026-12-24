# OBJ-5 step 4 · the 61 kept S exits re-checked under Langston 1585591094224355410 (R1-R3 and the R3 counterfactual)

Every path:line at the pin `8c8b46bf6`. Input `KEEPS_INPUT.md` (the 30 KEEP-S + 31 KEEP-S-COMPUTED rows of
`R3_LOG.tsv`) → one fresh reader at the pin, given the brief's exit-letter rule → `KEEPS_ANSWERS.md`.
`REVIEWER: object handed (exit + fork + re-pass evidence + pin) · letter under R1-R3 with counterfactual · see table · re-derived y (K021)`

| verdict | n | items |
|---|---|---|
| S | 22 | K001 K006 K009-K013 K015 K016 K018 K020 K023-K026 K032 K034 K035 K040 K044 K058 K061 |
| S-computed | 7 | K008 K027-K031 K060 |
| conditional | 29 | K002-K004 K014 K017 K019 K021 K022 K033 K037-K039 K041-K043 K045-K057 K059 |
| P | 2 | K005 K007 |
| unaffected | 1 | K036 |

## Applied
- **K021 = C6.7#1 E2, re-derived at the pin and against live settings before recording.** The MAX_POSITION route
  cannot fire on the substitute: `positionSizeVerdict` gets the same `portfolioValue` the substitute was sized from
  (trade-safety.ts:460), so it blocks only if maxTotalExposurePct × buffer > 100 (strict `>`, :374). Live at
  2026-12-24 via `dt-sql`: guardrails_v2 paper 100.00 / live 25.00, `active_sizing.max_position_buffer_factor` 0.97.
  The substitute leaves instead through MAX_TOTAL_EXPOSURE (:810 → :813 → reason :820). `R3_LOG.tsv` row rewritten;
  this supersedes the MAX_POSITION qualifier recorded from 1585592088857411717.

## Held for a ruling (card letters not changed yet)
- **K005 (C2.7#1 E1) P:** the cache return at market-context-engine.ts:1271 comes before the DBS argument is read.
- **K007 (C2.8#3 E3) P:** the returned signals carry no category (signal-orchestrator.ts:2252-2253); the NEUTRAL
  substitute goes into the queued RTB input (:1781) and onto the caller's sizingContext (:3129). S if the RTB enqueue
  counts as an R1 write in this branch.
- **K036 (X2.3#1 E5) unaffected:** the 1.0 substitute is a multiplicative identity and the configured xStock value is
  seeded 1.0; S-computed if the live configured value is not 1.0 (live not read).
- **K020:** S only on "passed into processSignal in the exit expression"; nothing reads it.
- **K040, K044:** labelled computed, but the default DI of 50 is itself stored (vts-runner.ts:5322): plain S.
- **Conditionals:** K045-K057 are S-computed only for inside_bar_reversal / reverse_impulse / defensive_hedge and P
  for every other strategy; K037-K039, K041-K043 differ only when the real DI is below 40; K008 only if the configured
  length is not 20. Seeded values were read from migrations, not live.
