# B-XSTOCK-VOLUME-CARRY — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Step 2 checkpoint · 2026-12-18 · #1268 / KD-148 / row 19a.** Coltrane approved offline Step 2 at 14:19:34 UTC in response to Discord `1583488333789659293`. Approved scope `79c58c4c66f50c239ddf097dee92b4d979fd6d9a`, scope file SHA-256 `98af8a243d58449982c59ee538ab9e4bbec164c44862ddb3bd7b4623e112405a`. All five objectives and all seven edge-finding revision 4 items passed. Step rules: `.claude/skills/workflow-02-audit-and-plan/SKILL.md` and `WORKFLOW_SHARED_CONTRACT.md` §§1–2. Audit code base `e0bbf0d510596f6d956d200fa0668f35809f0485`.

## Previously stated and evidence now needed

#1268 records the December 2 xStock volume fallbacks (21 of 21 in that historical read). That cohort measures volume availability. `VC-MIRROR-v1` asks which successful paper opens reach the mirror and what happens there. The audit also needs to measure whether earlier xStock samples can change a later crypto decision with the anchor and cooldown held fixed, verify the reader label and the post-close calibration read, and freeze the ceiling study population, scoring, and decision criteria before opening held-out final outcomes. If governed observation verifies that every open in the registered cohort skips the mirror comparison, bring the result to Kyle for a decision.

## VC-MIRROR-v1 — offline protocol

Use the exact evaluator and arithmetic at the pinned code base. Mock module constants, paper anchor, mirror balance, guardrails, clock and re-anchor sink. Count anchor reads, mirror attempts, recorded samples, skips and errors per fixture. Run positive mirror, unavailable mirror, zero mirror, missing paper anchor, unusable liquidity after a positive mirror, and unavailable configuration before the anchor. Use a fresh evaluator module for each independent case. Record the migration seed as fixture provenance and leave the warmed runtime settings as an explicit evidence requirement.

Hold the crypto input, anchor, mirror and clock fixed. Compare one crypto minimum-notional split after three xStock skips with the same crypto split after three valid xStock minimum-notional splits. Use the actual seed threshold of three and the strict `>` comparison. Include a separate fixed anchor inside cooldown to exercise the other control. Require no call from any of the first three xStock samples, one mock re-anchor on the fourth pooled split outside cooldown, and a captured cooldown suppression on the matched inside-cooldown case.

### Offline results

All nine isolated fixtures passed against the pinned evaluator, transpiled with its production arithmetic and run with in-memory dependencies. The seed in `drizzle/migrations/2026-07-05-p19-b8-2-balance-policy.sql` supplied 25 bps, three splits, 86,400,000 ms and impact coefficient 1 for both classes. Synthetic inputs used a 1,000 paper balance, 500 mirror balance, 80 paper notional, 60 order floor, 100 entry price, ATR 1, and positive liquidity of 1,000,000 where applicable. These are fixture values. The warmed staging policy and actual paper-open coverage remain unmeasured.

| Isolated paper fixture | Anchor reads | Mirror attempts | Samples | Skips | Errors |
| --- | ---: | ---: | ---: | ---: | ---: |
| Positive mirror and usable liquidity | 1 | 1 | 1 | 0 | 0 |
| Mirror throws | 1 | 1 | 0 | 1 | 0 |
| Mirror returns zero | 1 | 1 | 0 | 1 | 0 |
| Paper anchor missing | 1 | 0 | 0 | 1 | 0 |
| Positive mirror followed by zero liquidity | 1 | 1 | 0 | 1 | 0 |
| Configuration unavailable | 0 | 0 | 0 | 0 | 1 |

Outside cooldown, the same crypto open called the mock re-anchor zero times after three xStock skips and once after three xStock splits. In those two four-open sequences the evaluator counted one and four splits respectively. Within cooldown the same four splits produced one suppression and zero calls. None of the three xStock opens preceding the fixed crypto open triggered a call. At this seed, xStock participation in the process-wide split counter can therefore change a crypto decision independently of the shared anchor and cooldown. This measures a policy mechanism and does not establish how often it occurs on staging.

## Retained-evidence trace

1. **Paper open denominator.** `active-execution-engine.ts:8811–8867,8944–8977` persists the open row, stamps pending-maker placement details, emits `OPEN_POSITION_OK` and invokes the evaluator asynchronously without a position or trade ID in its input. Count successful paper open receipts once per position, grouped by the persisted asset class and immediate/pending-maker placement. The immediate receipt needs a join to an authoritative retained row or receipt. Preserve unresolved joins as unknown and distinguish a pending placement from a later fill.
2. **Mirror result.** `friction-divergence-evaluator.ts:95–137,151–201` admits pre-mirror exits, unavailable and zero-mirror exits, and a post-mirror invalid-input exit. The process counters at `:62–88` pool samples and skips. An independent one-pass read prompted re-checking the source for two ambiguities. `:117–122,198–201` use a single last-error slot, so a later evaluator error can erase the sole outage indication. At `:164–201` an invocation can count in both samples and errors, because the sample is recorded before subsequent policy work. The existing persisted re-anchor event is a positive control for a completed action. The console message at `:190–194` precedes the call, and a positive `mirrorBalanceUsd` at `:116` can be cached. A retained build-pinned per-open source would need to be identified and checked before any runtime count can be reported.
3. **Volume provenance.** `scanner.ts:683–705,927–949` calculates xStock underlying share volume times price and keeps a separate ask-side token-depth input. `paper-trade-adapter.ts:261–264` maps any positive persisted paper-open volume to `volume_qty`. The paper-open tab uses that adapter and the shared open table passes the kind to `formatEntryLiquidity` (`vts-open-trades-table.tsx:333–338`). The formatter renders that kind as `QTY` (`vts-shared.tsx:365–369`). A carried positive xStock underlying-dollar value therefore takes a quantity label on this path. `active-execution-engine.ts:6808–6812` deletes the open row after a normal close. The visible closed adapter reads entry liquidity separately. The complete writer and calibration-reader trace remains open before choosing a durable carrier.

### Audit aids started

`code-refs.mjs` v1.0, using TypeScript 5.6.3 and 1,459 program files at review `79c58c4c6` (target code identical to the pinned shared base), reported one declaration at evaluator `:94` and one reference at the engine's dynamic import `:8965`. Manual read confirmed the call after that import. The tool excludes raw SQL, string-keyed access, computed imports and non-program files. `history.mjs` at `e0bbf0d51` traced the evaluator file to P19-B8.2 `3ac778d0c` and identified issues #618, #1171 and #1268 and decision KD-148. Its file-name and subject search can miss prose-only citations and batch IDs in commit bodies. Both are leads backed by the pinned reads above.

`census.mjs --symbol evaluateDivergenceAtOpen --file server/services/friction-divergence-evaluator.ts` at `79c58c4c6 + uncommitted changes (working tree)` reached the engine and evaluator from `server/index.ts:615` via `active-engine-service.ts:9` in its 1,630-file import graph. The import graph does not establish placement coverage, and the census excluded raw SQL, host-only schedulers and entry patterns outside its recognizers.

## Separate evidence gate

If the remaining retained-evidence audit cannot establish outcomes by open, bring Coltrane a proposed observation method before seeking a staging window. The proposed cohort is one pinned build and process over a registered window. Match each successful paper open to at most one evaluator result, with class and placement type sourced from the open. Record configuration/anchor exits, mirror unavailable/nonpositive/positive outcomes, post-mirror invalid inputs and recorded samples. Keep unknown correlation gaps in the denominator and test with a known matching receipt and a known unmatched receipt. Record only outcome codes and correlation identifiers. Any observation, instrumentation or staging action needs its own review and authority.

## Open Step 2 work

Complete the audit corpora and code-reference coverage, trace the post-close evidence path, and register the ceiling study before reading held-out outcomes. Then prepare the merged implementation and verification plan for Coltrane. Replay Step 6 and the dated DB Size Relief returns remain in `MEMORY_CC_A.md`.
