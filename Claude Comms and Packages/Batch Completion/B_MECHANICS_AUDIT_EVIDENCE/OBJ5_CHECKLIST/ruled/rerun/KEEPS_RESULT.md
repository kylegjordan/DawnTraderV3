# OBJ-5 step 4 · the 61 kept S exits re-checked under Langston 1585591094224355410 (R1-R3 and the R3 counterfactual)

Every path:line at the pin `8c8b46bf6`. Input `KEEPS_INPUT.md` (the 30 KEEP-S + 31 KEEP-S-COMPUTED rows of
`R3_LOG.tsv`) → one fresh reader at the pin, given the brief's exit-letter rule → `KEEPS_ANSWERS.md`.
`REVIEWER: object handed (exit + fork + re-pass evidence + pin) · letter under R1-R3 with counterfactual · see table · re-derived y (K021)`

| verdict | n | items |
|---|---|---|
| S | 22 | K001 K006 K009-K013 K015 K016 K018 K020 K023-K026 K032 K034 K035 K040 K044 K058 K061 |
| S-computed | 6 | K027-K031 K060 |
| conditional | 29 | K002-K004 K014 K017 K019 K021 K022 K033 K037-K039 K041-K043 K045-K057 K059 |
| P | 2 | K005 K007 |
| unaffected | 2 | K008 K036 |

## Applied
- **K021 = C6.7#1 E2, re-derived at the pin and against live settings before recording.** The MAX_POSITION route
  cannot fire on the substitute: `positionSizeVerdict` gets the same `portfolioValue` the substitute was sized from
  (trade-safety.ts:460), so it blocks only if maxTotalExposurePct × buffer > 100 (strict `>`, :374). Live at
  2026-12-24 via `dt-sql`: guardrails_v2 paper 100.00 / live 25.00, `active_sizing.max_position_buffer_factor` 0.97.
  The substitute leaves instead through MAX_TOTAL_EXPOSURE (:810 → :813 → reason :820). `R3_LOG.tsv` row rewritten;
  this supersedes the MAX_POSITION qualifier recorded from 1585592088857411717.

## Ruled by Langston 1585600374897909880 and applied (cards, `R3_LOG.tsv`; path_check 218 cards, 0 failures)
- **K005 (C2.7#1 E1) P.** Card letter S → P, with a SINK note: on a cache hit an absent crypto DBS never reaches the
  B63 hard contract (market-context-engine.ts:1299-1300 throw).
- **K007 (C2.8#3 E3) S, on a new citation.** Written token `metadata.pairDirectionalBias = 'NEUTRAL'`: :1793
  `queueSQESignal` → ready_to_buy_service.ts:2951-2952 → :3017, upserted into `rtb_signals`, same fork before the exit.
  My returned-array P was right and the re-pass evidence citing `_dc` on the returned signals was wrong (`R3_LOG` row
  rewritten). R1 is extended in the brief to a value-carrying return whose value carries nothing of the substitute.
- **K021 (C6.7#1 E2) P.** Card letter S → P: the substitute leaves only in a reason string (trade-safety.ts:811 →
  :820, a sum). The bound goes on the card: MAX_POSITION stays unreachable while exposure% × 0.97 ≤ 100 (103.093;
  paper 100.00 is 3.09 % below it). The assignment line is :811; :810 is a closing brace.
- **K036 (X2.3#1 E5) unaffected at 1.0, live-read 2026-12-24** (Langston's read: one `module_constants` row
  `mce_config|*|xstock_spot|*|*` = 1.0). Card letter S → P with that stamp; S-computed the day the row leaves 1.0.
- **K040, K044 (X2.5#1 E21, X2.5#2 E13) plain S.** The stored value is the substitute itself (vts-runner.ts:5322
  `kernelDiInputAtOpen`); "computed" stays only on netEvAtOpen / predictedPwinAtOpen.
- **Pin drift:** one line in `PATH_CARD_METHOD.md` and on `PATH_DIFF_ALL.md` (18 of 73 resolvable cited files differ
  at the graded ref; cards not re-pointed).

## Live reads Langston's generalisation requires (configured values, read 2026-12-24)
- **K008 (C2.10#2 E3): the configured value is not in the database at all.** `settings` at signal-orchestrator.ts:2889
  is the parameter of `evaluateSymbol`, whose sole caller (:2445-2446) passes the literal at :2390-2397
  (`{ smaLength: 20, … } as any`). So `settings.smaLength || 20` cannot substitute: the absent input cannot arrive.
  Provenance: commit 375716773 (2025-11-20) replaced `storage.getTradingSettings(systemContext.lastStartedBy)` with the
  literal under the user-coupling purge; `trading_settings.sma_length` is no longer read on this path. Ruling asked.
- **K045-K057 (X2.7#1): read `module_constants` (`module_name='strategy_gates'`, `constant_name='enabled'`; there is no `strategy_gates` relation) for xStock** (`dt-sql`, rows returned, so the read speaks):
  inside_bar_reversal **true**; reverse_impulse **false**; defensive_hedge **false** (all `b79.0m.a`, 2026-05-11;
  gate at eval-cycle.ts:529, `isStrategyEnabledForAssetClass`). The S-computed fork is live for inside_bar_reversal
  only; the other two never reach these exits. Ruling asked.

## Held for a ruling (written before 1585600374897909880; K005, K007, K036, K040, K044 now ruled above)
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

## Ruled by Langston 1585606958377861151 and applied
- **K008 (C2.10#2 E3) = unaffected, card letter S → P.** Present = the literal 20 (signal-orchestrator.ts:2390-2397, sole
  caller :2445, sole call site confirmed by enumeration); absent = `|| 20` at :2889 = 20. Identical, so the brief's R3
  clause gives unaffected. Not "unreachable": no cut lies off the PATH; the exit is taken every run, and what cannot
  arrive is the absence. **Condition, as he wrote it:** strategy-engine.ts:508 resolves the same field as
  `settings.smaLength || c['sma_length_default']`, and that constant reads 20 live for sma_trend_ride and mean_reversion
  (2026-12-24). If either row leaves 20 the exit becomes a DEFECT, not S-computed: the truthy literal short-circuits the
  `||`. **§13 disposition 2:** an item on `#1106` / B-SETTINGS-REAL-TYPE (CC-C, sprint row 9b), naming
  signal-orchestrator.ts:2417 (at the ref) as a second producer beside `buildSettingsFromGuardrails`; recorded on #1106.
  Provenance note: commit 375716773's diff does add the literal (`+ smaLength: 20`) but its 2025-11-20 author date
  disagrees with the 41F-L comment on the line it removes (2026-05-22); the date is not relied on.
- **K045-K057 (X2.7#1): letters unchanged; one reach note at the anchor**, with the key, the values, the read date and the
  default-open semantics. A gate that changes only which strategy instantiates a path that stays instantiable is reach,
  not form. **Method generalisation (his):** a live config read may touch a letter only when it changes what reaches
  the consumer; otherwise it is a dated reach note at the anchor, and any letter stamped off a mutable row carries its
  own expiry clause.
