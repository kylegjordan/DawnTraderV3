# B-SYMBOL-CLASS-IDENTITY — COMPLETION REPORT (CC-A / OLD Claude, 2026-12-07)

change-class: architecture · plan home: `SPRINT_TO_LIVE_PLAN.md` row 19 · issue `#1024` · closing objective KD-25 (Kyle 2026-11-04)

**Status: ✅ CLOSED 2026-12-07 — Langston Step-11 CONFIRMED, Discord 1579342217196077077, with two amendments landed in the close commit (item 6 ruling recorded; carry (b) quote restored in full).**

## ⚠️ LEFT OPEN — stated first

Nothing in the scope is left undone. These items were found along the way or sit next to the batch; each has an owner and a home.

1. **The last bare-ticker crypto cache read on the telemetry path (Step-4 G4 item 8).** Carried at close: not a collision today (the store it reads is written by crypto writers only), but it is the one remaining read that does not go through the instrument key. **Owner:** CC-A. **Home:** none agreed yet; it goes to Kyle's list through PM as a proposal, with `#1270` (item 3), since no new row may start without his agreement. **Closing condition:** the read goes through `assetSymbolKey` or is removed. **Failure condition:** an xStock writer lands on that store while the read is still bare.
2. **xStock opens record volume 0 / "Very Low" (`#1268`, Step-4 G4 item (a)).** The two volume-bucket tables disagree (`server/services/active-filter-pool.ts:723` against `server/services/market-volume-cache.ts:52`).
   `HOME: B-XSTOCK-VOLUME-CARRY, owner CC-A, placed in SPRINT_TO_LIVE_PLAN §4 at row 19a, after row 19, ahead of #441 (KD-148)`.
   **Closing condition:** an xStock open records its real volume bucket. **Failure condition:** row 19a closes with xStock opens still at 0.
3. **`#1270` — the price-tick health log never starts after a restart.** Observability only; it pre-dates this batch and is why T-8 and the tick_health half of D-7 rest on fences, not on the live log. **Owner:** proposed to Kyle's list through PM (no new row without his agreement). **Closing condition:** Kyle slots or declines it.
4. **The `telemetry_history` writer — Kyle's decision.** Follow-up 2 removed `successRate` from the live store; the history table's writer still exists. Option (a): remove the writer. Option (b): keep it, with `success_rate` written null. **Owner:** Kyle, through PM. **Closing condition:** his ruling, then the matching change in whichever batch he slots it to.
5. **`trades.asset_class` still has a database default of `'crypto_spot'` (`shared/schema.ts:794`).** There are no live-mode rows, so nothing is mis-stamped today. **Home:** Phase 21, with the trade-table default work. **Failure condition:** a live-mode row is written that relies on the default.
6. **`ClassedSymbol` keeps `unknown` in its type (`kraken-websocket-adapter.ts:44`).** Step 4 homed a tighter type with the P12 follow-up; that follow-up shipped as follow-up 1 without it. The Step-4 judgement itself (main change list, "Judgement calls, carried") argues the type should stay `unknown`, because the refusal must reach the runtime check and a tighter type would let the compiler hide the very input the door refuses. **RULED at Step 11 (Langston, Discord 1579342217196077077): NO WORK — bug-taxonomy outcome (2), §9.4 disposition (5), withdrawn citing this ruling.** Re-derived at the ref: the file is `server/exchanges/kraken/kraken-websocket-adapter.ts`; `carriesClass` (`:3591`) takes `unknown` and validates through `asValidAssetClass`; `FeedCarriedSymbol` has one cast site in `server/`+`shared/` (`:2778`), fenced at `b-symbol-class-identity-hand-key-fence.test.ts:97`. Tightening the type would move the refusal to a cast at the database-row call sites, which deletes the check rather than strengthening it. **The main change list's sentence "the tighter type is homed with the P12 follow-up" is SUPERSEDED by this ruling, not satisfied by follow-up 1** — that homing has no home and needs none.
7. **`pair_scan_archive` has a two-population boundary at the deploy** (before: one entry per ticker; after: one per instrument). Flagged to the row-119 owner; no work in this batch.

No scaffolding: every objective is live on staging.

## What the batch is for

A coin and an xStock can share a ticker (16 do today). Before this batch, many of the places the system keeps per-instrument state — prices, feed subscriptions, caches, alert keys, the open-position rule — were keyed by the ticker alone, so the two instruments could overwrite or be mistaken for each other. The batch gave every such place one key that names both the class and the ticker, removed the 30 places in the active pipeline that guessed the class from the ticker, and — as its closing objective (KD-25) — let a coin and an xStock with the same ticker be open at the same time in one mode. Follow-up 1 removed the last legacy price-skip key; follow-up 2 gave the VTS pair-telemetry store one entry per instrument, so xStocks no longer inflate the FX5 scanner's crypto count.

## Numeric deltas

The Step-2 deltas are in the pre-audit §0 (`Scope Files/B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md`). No number stated after Step 2 changed.

## Objectives

| # | objective | result | evidence |
|---|---|---|---|
| OBJ-1 | census of every access site, control drawn from outside the matched set | **YES** | pre-audit §4 (entry points), §5 (41 resolver call sites), §6 (store and key census with verdicts), §7 (deletion-time state-write census); Step 2 PROCEED `1577448966398943294` |
| OBJ-2 | one key module, `assetSymbolKey` / `parseAssetSymbolKey` | **YES** | `server/markets/asset-symbol-key.ts`; `server/tests/unit/asset-symbol-key.test.ts`; hand-built keys fenced by `b-symbol-class-identity-hand-key-fence.test.ts` (a cast still compiles at one fenced site — honest limits below) |
| OBJ-2b | the 30 Group A ticker-derived class fallbacks removed | **YES** | `b-symbol-class-identity-resolver-fence.test.ts`; Step 7 T-1..T-7 all 0 or as expected (T-1 fence-proven only) |
| OBJ-3 | every colliding store re-keyed, writers and readers together | **YES** | Step 4 PROCEED on the re-cut `1577945991326335079`; Step 7 C-6 one KEY_MIGRATION line "dropped 642"; follow-up 1 (legacy price-skip key) and follow-up 2 (telemetry store) completed the set |
| OBJ-4 | feed subscribe and release per instrument, no withdrawal exit | **YES** — the feed **intent API** is class-safe | `b-symbol-class-identity-p13-feed-intent.test.ts`; FINDING-1 fold: the coverage doors carry a brand plus a split at 9 `routes.ts` and 2 `index.ts` sites; D-5: no shared-ticker pair occurred live, so this rests on the unit test |
| OBJ-5 | close side confirmed unchanged | **YES** | `server/storage.ts:4176` (`findOpenTradeRecord` `:4170-4180`) read at the ref, unchanged |
| OBJ-6 | KD-25: `active_open_positions` unique on (symbol, asset class, mode) | **YES** | Step 7 C-2: constraint `unique_symbol_class_mode UNIQUE (symbol, asset_class, mode)` present, `unique_symbol_mode` gone; integration test `b-symbol-class-identity-open-key-db.test.ts` D-2/D-3 on real Postgres in CI |
| OBJ-7 | staging, UI-navigated | **YES**, with the narrowings below | Claude-in-Chrome: Open Trades 16 rows; Closed Trades 2,292 rows rendered (no position opened and closed after the restart); Ready to Buy 134 signals. No shared-ticker pair was open, so OBJ-4 and OBJ-6 are carried by the tests named above |
| OBJ-8 | System Manual identity section extended | **YES** | System Manual "One instrument key" (nine rules, main body) and "One instrument per entry" (rules 1-5, follow-up 2) |
| fu1 | drop the legacy price-skip key arm | **YES** | `354129d1794e6825a1addfe3c0f2dbde88a49b5e`, deployed 2026-12-04 02:48:40Z; Langston Step 8 PROCEED 02:55Z; review sheet `Change Lists/B_SYMBOL_CLASS_IDENTITY_FU1_RECUT_REVIEW.md` |
| fu2 | telemetry store keyed `class\|ticker` | **YES**, with Langston's carry (b) below | re-cut `27e33d6c9c9f1c5ed567911b62b1c840979c6f07` deployed 2026-12-05 03:19:30Z; read 3 retake PASS 2026-12-07 02:41:36Z |

### Langston's Step 8 narrowings on the main body (`1577967455026942045`, committed `10e6f0916`)

- D-1, the price check, passed for **paper mode only**.
- Coin-versus-xStock separation is **test-proven only** (D-2 amended: the 14/14 "—" reading does not test P9).
- D-4, the cache check, had **nothing to catch in its window**; it is carried by code and tests (`b79-0n-mce-cache-isolation.test.ts:48-53`).
- The six-ticker friction-sample residual was **withdrawn**, with its citation, in `RUNNING_ISSUES` `#1024`.

## Follow-up 2 — the pre-registered C-3 criterion and its result

**The criterion as pre-registered** (follow-up 2 change list §6), quoted unchanged:

> "PASS needs all of: no non-crypto key in the reconstructed crypto ideal set; the log's `Available=` equals the crypto-only count; distinct instrument keys ≥ distinct tickers. Positive control, same instant: xStock keys in the ranked list must be non-zero, and for every ticker that appears under both classes both keys must be present. If the xStock count is zero, the read is unreadable — not a pass — and is retaken later."

**What came in.** Read 3's first take (2026-12-05) was UNREADABLE: 0 xStock keys in a weekend window, so the criterion's own positive control failed and the read was retaken. The retake at 2026-12-07 02:41:36Z read 76 rows (66 crypto, 10 xStock); `Available=65` equals the crypto reconstruction (BCH/USD at 0.5003 is excluded by the gate at `telemetry-aggregator.ts:745`); 75 without the class filter. File sha256 `a7fdb4fd…`. Before the fix, read 2 gave `Available=26` against the same definition. Record: `Scope Files/B_SYMBOL_CLASS_IDENTITY_FOLLOWUP2_STEP7_VERIFICATION.md` (at `add2f3ca5`; window closed in `9d897d2a9`).

**Langston's ruling on criterion 2, recorded beside the text above, not in place of it** (`1579329867961344051`):
- Applying the `:745` gate is the correct reconstruction. `Available=` has exactly one definition, `getAvailableIdealPoolCount` (`telemetry-aggregator.ts:731-751`), and read 2 had already used the same gate (`B_SYMBOL_CLASS_IDENTITY_FOLLOWUP2_READ2_PREFIX.md:12`). The result is not decided by the gate: it sits 10-11 away from broken and 0-1 away from working.
- The store was ramping during the read — 64, then 65 (02:40:10-02:41:40), then 66 from 02:42:11 — so a raw-count comparison would have turned a ramp into a level.
- The §13 disposition is fold-into-work-in-hand: no new row, no Kyle slot.
- Nothing in the PASS was ruled on reported fact.

**Decision taken, and by whom:** Langston passed Step 8 on this result (`1579329867961344051`) and directed Steps 10 and 11.

**Langston's carry (b), verbatim:**

> "What it does not show: two instruments with one ticker side by side in the live store; that case rests on read 1 (offline, real staging opens) alone, as §4 said it might."

That case rests on read 1 (offline) and the unit case `b-symbol-class-identity-fu2.test.ts`; **read 3 may never be cited for it.** The collision leg being empty is not a failure, but it is the sharpest case the follow-up exists for.

## Refs, CI and reviews

- **Main body:** deployed `a885776ab70e071a0a35eaae00fe4f5d01f1190e` 2026-12-03 07:39:28Z (rollback `0c090c5cf`), placed on the review branch by the `-s ours` merge `b5ac12100`. Langston: Step 2 PROCEED `1577448966398943294` · G5c PROCEED `1577783140842475755` · Step 4 PROCEED on the re-cut `1577945991326335079` · Step 8 PROCEED `1577967455026942045`.
- **Follow-up 1:** `354129d17`, deployed 2026-12-04 02:48:40Z; Langston Step 8 PROCEED 02:55Z.
- **Follow-up 2:** code `4df40d4ec`, `a9ea042a2`; addendum r2 PROCEED `1578239493226504275`; Step 4 PROCEED `1578323447115948066`; re-cut `27e33d6c9` PROCEED `1578339577658085449`, `-s ours` merge `bcfe5c8fd` (patch-id check: 19 of 21 files byte-identical); deployed 2026-12-05 03:19:30Z (rollback `789108a17`; running build `864127d7c`); Step 8 PASS `1579329867961344051`.
- **CI, per job (TypeScript Check / Test Suite / Build / Docker Build), each run 4 of 4 success:**
  - `47051630135` — main body
  - `47237111543` — follow-up 1
  - `47296321437` — follow-up 2 on the shared head `0b7b9935…`
  - `47301372346` — follow-up 2 re-cut `27e33d6c9`
- **Step 7, main body** (`Scope Files/B_SYMBOL_CLASS_IDENTITY_STEP7_VERIFICATION.md`): C-1 ENGINE RESUMED (`out.log:637082`) · C-2 PASS · C-3 one forward ledger row · C-4(a) 0 cross-class pairs, so C-4(b)/(c) empty by construction · C-5 2 crypto + 14 xStock · C-6 "dropped 642" · T-1..T-7 0 or as expected (T-1 fence-proven) · T-8 rests on the fence and `b-symbol-class-identity-feed-carried-brand.test.ts` because of `#1270` · D-1 PASS (paper) · D-2 amended · D-3 PASS · D-4 code and tests · D-5 no pair, unit test · D-6 PASS, n = 0 · D-7 start-up half PASS (`out.log:639979`, "other class not checked: 14"), tick_health half on the fence · §8 cutover read PASS (flagged 0, 803 resolved unchanged, universe 474).
- **Step 7, follow-up 2:** read 1 offline PASS; UI PASS; read 3 as above.
- **REVIEWER:** no fresh reader was spawned in Steps 10-11; every load-bearing number above is an instrument output Langston re-derived at Step 8.

## Notes the record must carry

- **Series break.** Behaviour changes #3 and #5 change what the side-age liveness counts measure. Boundary: deploy `a885776ab`, 2026-12-03 07:39:28Z. Bound: the 16 `XSTOCK_SPOT_KRAKEN_COLLISIONS` tickers (`shared/asset-classes.ts:533`). The counts flow in from the RTB refresh, the signal orchestrator (`:2926`) and the VTS runner (`:1764`). The `unknown` bucket now has two causes; only the log line tells them apart. Do not pool across the boundary.
- **The single cache-write site:** every cache write goes through `this.cache.set` in `storeRow` (`price-cache.ts:1009` after this push; `:999` at `c754efa3b`), called from `:477`, `:906` and `:973`, plus `clear()` at `:1046`.
- **Unfenced labels.** `load-key-refused` and `load-corrupt` have no test, and neither `loadFromDisk` catch is tested. The labels are right because they were re-read at the ref; **no silence may be cited for them.**
- **Fence-proven only:** the `unclassed` key, the REFUSED warn and KEY_UNMATCHED.
- **Refusal counters, decided** (`RUNNING_ISSUES.md` `#1024`): `getRefusalCount`, `getInstrumentAlertKeyRefusalCount`, `getIntentClassRefusalCount` and `getMceVoteFailureCount` stay with no production reader; per process, since boot.
- **Step-4 G4 (6)/(7):** (6) is D-6 PASS, n = 0. In (7), the crypto branch of `getCachedCostMetrics` stamps defaults on every miss — pre-existing, not introduced here.
- **Step-4 G4 (b)/(c):** the deleted `imf-metrics.ts.patch` is logged in `DELETED_COMPONENTS_LOG`; the family pools' bare key went to `#1052`.
- **G5a/G5b folds:** the `closeStaleRecordAtReference` cast removed; `reconcileIncompleteTrades` keyed by `assetSymbolKey`; FINDING-1 as in OBJ-4.
- **Folded follow-ups (B):** `active-execution-engine.ts:4265` and `live-pricing-adapter.ts:604`.
- **Withdrawn, with citation:** A12 (xStock VTS opens write no telemetry) — the margin is 133 xStock close tickers against a floor of 5; and the six-ticker friction residual (Step 8 narrowing).
- **Correction to the main-body Step 10 ledger:** it marked `PHASE_19_PLAN.md` "N/A — no row there". Row 3b.h-4 exists; its in-flight status was finished at follow-up 2's Step 10 (`f1dfa390e`).

## Governance files changed (copied from the Step 10 ledgers: main body `9964fa748`, follow-ups `f1dfa390e`; the follow-up ledger is transcribed whole, with this report's row now ✅)

CHANGE-CLASS: architecture

| tier | document | verdict | one line |
|---|---|---|---|
| T1 | BATCH_CATALOG.md | ✅ | Row-19 header moved to Step 10 (all parts); follow-ups 1 and 2 recorded with deploys, reviews, the 65-vs-75 result and the not-shown-live caveat. |
| T1 | PHASE_HISTORY.md | ✅ | New 2026-12-07 entry for follow-ups 1 and 2 in plain language. |
| T1 | SPRINT_TO_LIVE_PLAN.md (row 19) | ✅ | Status now "Step 10 done 2026-12-07, Step 11 next" with both follow-up deploys and Langston's Step 8 PASS; set to CLOSED with this report linked in the Step 11 commit. |
| T1 | PHASE_19_PLAN.md (row 3b.h-4) | ✅ | The in-flight row's stale "at Step 4" now reads Step 10 done, Step 11 next; set to CLOSED in the Step 11 commit. |
| T1 | shared MEMORY.md | ✅ | **Post-close record correction, 2026-12-07 (revised judgement, PM and Langston catch).** The close marked this N/A. The `workflow-10-governance` ledger lists it REQUIRED in every class; the governance checker does not grade it (`config.mjs:41`), so the N/A was a judgement, and it was the wrong one: a cross-crew truth did change. Added one line: one instrument is (symbol, asset class); a classless VTS pair-telemetry write is refused and counted; the open-side guard keys (symbol, class, mode), KD-25. Paid for by cutting item 4.8 (it restated 4.6) and the stale "Telegram rollback-only per 4.6/4.8" clause in item 5. |
| T1 | MEMORY_CC_A.md (truth + mirror) | ✅ | Row-19 position now STEP 10 of 11, NEXT 11, with the Step 11 carries; 23,409 B. |
| T1 | the batch SCOPE | ✅ | Unchanged at Step 10; follow-up 2's scope lives in its Step-2 addendum r2 (PROCEED 1578239493226504275). |
| T1 | the batch PRE_AUDIT | ✅ | Unchanged at Step 10; follow-up 2 addendum r2 is the audit of record. |
| T1 | COMPLETION_REPORT | ✅ | This file. |
| T1 | the Observation column | N/A | The only window (the read-3 retake) closed in 9d897d2a9; nothing is left to observe. |
| T1 | CC_A_SESSION_TASK_LIST.md (the other three: N/A, not mine) | ✅ | Rows 1, 10 and the batch row now read Step 10 done, Step 11 next. |
| T1 | Langston's MEMORY.md | ✅ | His row-19 line swapped for a shorter one (190 to 176 B); loaded set 143,815 to 143,801 B, under the 143,856 B ceiling. |
| T2 | SYSTEM_MANUAL.md | ✅ | New "One instrument per entry" subsection (rules 1-5), and the telemetry text, interface block and §10 list now per-instrument with successRate removed. (Main body: "One instrument key", nine rules.) |
| T2 | SYSTEM_IMPACT_MAP.md | ✅ | Telemetry store added to the store table, §7.6 writers cite the class, the deleted rehydrate recorded, and a follow-up 2 bullet. (Main body: "One instrument key" entry — the 12 stores, feed intent, alert keys, refusal counters, series break.) |
| T2 | RUNNING_ISSUES.md (#1024) | ✅ | 2026-12-07 line: both follow-ups deployed and verified, entry stays open to Step 11, the writer decision still Kyle's; closed with a cited closure in the Step 11 commit. |
| T2 | CHANGES_AND_FIXES.md | ✅ | FIX-2026-12-03-B gains a follow-ups paragraph closing its "not covered" telemetry line. |
| T2 | POST_AUDIT_ROADMAP.md | N/A | No phase-level change; the batch has no row there. |
| T2 | ADJUSTMENT_FRAMEWORK.md | N/A | No parameter or threshold changed in follow-up 2's diff (nor the main body's). |
| T2 | AUTHORITY_BASELINE.md | N/A | No constitutional change. |
| T2 | STORAGE_POLICY.md | N/A | No retention change; telemetry_history keeps its writer pending Kyle's decision. |
| T2 | MULTI_ASSET_VTS_EXPANSION_PLAN.md | N/A | No B78-B81 work touched. |
| T2 | ASSET_CLASS_ONBOARDING_WORKFLOW.md | N/A | No onboarding learning beyond the one-instrument-key rule already in the System Manual. |
| T2 | BUILD_METHOD_PLAYBOOK.md | N/A | The method did not change. |
| T2 | LANGSTON_ARCHITECTURE.md | N/A | The reviewer's build did not change. |
| T2 | CLAUDE.md / CONDUCT.md | N/A | No stable rule changed. |
| T2 | _archive/CLAUDE_MD_RULE_HISTORY.md | N/A | No CLAUDE.md rule changed. |
| T2 | DELETED_COMPONENTS_LOG.md | ✅ | Follow-up 2 removals already logged at Step 3 (entry 2026-12-04), left-intentionally items named; main-body removals logged at Steps 3/4. |
| T2 | MISTAKE_PATTERNS.md | N/A | No MISTAKE trailer in follow-up 2's commits. |
| T2 | GOVERNANCE_EXCEPTIONS.md | ✅ | Its `open` row for this batch is retired by an `open-retired` row in the Step 11 commit. |
| T2 | ALERT_HANDLING_PROTOCOL.md | N/A | The alert process did not change. |
| T2 | DELIVERY_BOARD_PROTOCOL.md | N/A | The board did not change. |
| T2 | CLAUDE_CODE_FEATURE_WATCH.md | N/A | Not the daily check. |

## Honest residual

- **Two instruments with one ticker, side by side, live, was never observed** — not in the stores (Langston's carry (b)), not on Open Trades (no shared-ticker pair was open), and not on the feed (D-5). That case rests on read 1 (offline, real staging opens) and the unit and integration tests named above.
- **Paper mode only.** D-1 passed in paper mode; live mode is Phase 21.
- **A cast and an `any[]` argument still compile past the key type.** The cast is fenced to one site; the `any[]` case is not fenced.
- **Unfenced:** the two `loadFromDisk` labels (notes above).
- **The `trades.asset_class` default** (open item 5).
