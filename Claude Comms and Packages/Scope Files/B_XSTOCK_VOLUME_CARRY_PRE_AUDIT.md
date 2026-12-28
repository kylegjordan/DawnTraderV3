# B-XSTOCK-VOLUME-CARRY — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Step 2 checkpoint · 2026-12-18 · #1268 / KD-148 / row 19a.** Coltrane approved offline Step 2 at 14:19:34 UTC in response to Discord `1583488333789659293`. Approved scope `79c58c4c66f50c239ddf097dee92b4d979fd6d9a`, scope file SHA-256 `98af8a243d58449982c59ee538ab9e4bbec164c44862ddb3bd7b4623e112405a`. All five objectives and all seven edge-finding revision 4 items passed. Step rules: `.claude/skills/workflow-02-audit-and-plan/SKILL.md` and `WORKFLOW_SHARED_CONTRACT.md` §§1–2. Audit code base `e0bbf0d510596f6d956d200fa0668f35809f0485`.

## Previously stated vs now

**PREVIOUSLY STATED:** #1268 found volume fallback for 21 of 21 xStock opens in its December 2 read. **NOW:** that count still measures volume availability. Per-position mirror coverage and warmed settings remain unknown. The nine fixtures below test the current code branches and use the migration seed. If governed observation verifies an all-open mirror skip with positive controls and full reconciliation, Kyle decides whether to expand the scope.

**PREVIOUSLY STATED:** the scope put ATR transport and the post-close volume reader under audit. **NOW:** KD-165 already carries an available ATR to the seam. The seam converts a missing ATR to zero. The named historical closed-row reader retained a separate depth value and its archived cohort does not establish a durable underlying-dollar volume path. See A3–A5.

**PREVIOUSLY STATED:** the initial ceiling design required a 10% point gain and a lower bound above zero, and selected a quote after successful placement. **NOW:** amendment `VC-STEP2-20261218-A1` requires the lower bound itself to exceed the proposed 10% hurdle and selects only after the actual forecast issue. Coltrane's 15:37:11 UTC HOLD at `5cb9af24a` required both changes before labels open.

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

**PREVIOUSLY STATED:** both floor pins were reads through the serving app, gated by a one-send claim store, process binding, request-attributed pool cost and #1102 custody; INFRA found no qualifying installed candidate. **NOW (proposed, A4 D1):** one read-only `dt-sql` statement reconstructs the paper floor from `public.guardrails_v2` and its same-transaction `audit_log` rows, because the evaluator reads that row uncached at each open. Langston rules on it; nothing is withdrawn until he does.
**PREVIOUSLY STATED (A4):** a fixed ±5 min band around the cohort. **NOW (A4.1):** [earliest open − 5 min, readout start], because the Kraken balance read before the floor read has no application timeout. **REASON:** Langston D1 condition 2.
**PREVIOUSLY STATED (A4.1):** a band of [earliest open − 5 min, readout start], plus a retention guard on `audit_log`. **NOW (A4.2):** the gate is the paper row's `last_updated` earlier than the earliest cohort open, NULL = UNKNOWN, and the audit read is diagnostic only. **REASON:** Langston A4.1 condition 2 (`1586480387746562080`).

## Audit findings

1. **Paper open denominator.** `active-execution-engine.ts:8811–8867,8944–8977` persists the open row, stamps pending-maker placement details, emits `OPEN_POSITION_OK` and invokes the evaluator asynchronously without a position or trade ID in its input. Count successful paper open receipts once per position, grouped by the persisted asset class and immediate/pending-maker placement. The immediate receipt needs a join to an authoritative retained row or receipt. Preserve unresolved joins as unknown and distinguish a pending placement from a later fill.
2. **Mirror result.** `friction-divergence-evaluator.ts:95–137,151–201` admits pre-mirror exits, unavailable and zero-mirror exits, and a post-mirror invalid-input exit. The process counters at `:62–88` pool samples and skips. An independent one-pass read prompted re-checking the source for two ambiguities. `:117–122,198–201` use a single last-error slot, so a later evaluator error can erase the sole outage indication. At `:164–201` an invocation can count in both samples and errors, because the sample is recorded before subsequent policy work. The existing persisted re-anchor event is a positive control for a completed action. The console message at `:190–194` precedes the call, and a positive `mirrorBalanceUsd` at `:116` can be cached. A retained build-pinned per-open source would need to be identified and checked before any runtime count can be reported.
3. **Volume provenance.** `scanner.ts:683–705,927–949` calculates xStock underlying share volume times price and keeps a separate ask-side token-depth input. `paper-trade-adapter.ts:261–264` maps any positive persisted paper-open volume to `volume_qty`. The paper-open tab uses that adapter and the shared open table passes the kind to `formatEntryLiquidity` (`vts-open-trades-table.tsx:333–338`). The formatter renders that kind as `QTY` (`vts-shared.tsx:365–369`). A carried positive xStock underlying-dollar value therefore takes a quantity label on this path. Normal close deletes the open position after booking. The closed adapter already reads separate entry-liquidity metadata. A4 traces the retained record and calibration reader.

The three findings above are A1–A3 in order. A1–A2 also cover the fixture results. The following trace distinguishes the persisted at-open rows, the write that closes them, and the readers used for historical analysis.

**A4. Post-close reconstruction requires a durable at-creation stamp.** `active-execution-engine.ts:8682–8763` creates the eventual `closed_trades` row at entry, with signal metadata, before resolving `volume24h` for `active_open_positions` at `:8779–8828`. The standard close uses `updateClosedTrade` (`:6638`) and removes the position (`:6808–6812`). The guarded paper-xStock arm and the stop flow (`active-engine-service.ts:536–574`) use the locked transaction at `storage.ts:3620–3666`, which deletes the matching open row and updates the closed row. Existing metadata survives that JSON merge. The maker fill patch and never-filled booking update the already-created trade (`active-execution-engine.ts:2852,3201–3227`). The normal/guarded close's later best-effort `mergeAtOpenInputsIntoClosedTrade` is an explicit ATR/DI/VolNoise allowlist (`:339–343,6634,6646`, `input-provenance.ts:56–92`). It cannot recover typed position volume. The operator's record-restore API and script both enter `restoreOpenTradeRecord`; its builder copies position metadata (`trade-record-restore.ts:129–186`) and clears xStock fill proof. It cannot infer a missing historical volume, and restored records require their own provenance label.

Guarded xStock maker fill and cancel enter `transitionPaperXstockPendingMaker` from `active-execution-engine.ts:2802,3152`. `storage.ts:3417–3470` locks the trade, changes the position state or deletes it, and merges lifecycle metadata in the same transaction. The placement/refusal writers at `:3473–3538` also merge and check the pending identity. The generic `updateClosedTrade` instead sets a supplied metadata value verbatim (`:3404–3414`), so the generic never-filled writer's position-metadata spread (`active-execution-engine.ts:3218`) is a survival control for any new stamp. P2 carries the same validated provenance into position metadata as well as the initial closed-row metadata. Verify both transitions and that later fills keep the placement-time measurement. Stop/orphan cleanup (`active-engine-service.ts:1272–1338`) finishes a resolved trade before removal and leaves ambiguous records in place.

The database-map pages `public.active_open_positions` and `public.closed_trades` give positive controls for the typed `volume_24h`/`volume_bucket` on the former and JSON `metadata` on both. The historical research reader `R_SBT_XSTOCK_PUBLISHED_BASELINE_PRE_AUDIT.md:35–58` includes a registered first-20 closed-paper cohort with the closed-row metadata. Its practice follow-up at `:32–47,72` reports `depth_usd` in 20/20 of those closes, with exact RTB joins failing on that historic cohort and five recent joins as a separate positive control. A production `calibration_report_service.ts:55–59` uses VTS aggregates and the screener calibration has a legacy-paper input, so neither establishes an active-paper reader for this field. The independent bounded `scripts/analysis/paper_standard/trades_export.sql:11–21` exports closed paper outcomes and regime metadata without a volume column. Use a named KD-148 projection alongside the existing export rather than changing the Paper Standard dataset. Retained ticker records could support an external reconstruction where source time and identity match, but they do not prove which value the opening code used.

REVIEWER: claim-only · Which objects can recover the original underlying-dollar volume after close? · Historic research query is a concrete reader, typed-map absence alone is insufficient, metadata paths and outside joins can differ · re-derived y from the at-entry write, guarded-close merge, explicit input allowlist and historic depth-positive query.

**A5. The shared transport exists. The evaluator's input semantics need separation.** The scanner passes `volume24hUSD` and 20-minute median ask depth separately to `evaluateXstockPairForVTS` (`scanner.ts:695–705,927–952`). The strategy loop produces quant/pattern candidates and shares the successful dispatch at `eval-cycle.ts:569–606,1444–1466`. The active dispatch copies ask-depth metadata and passes the instance ATR through `marketContext` (`active-dispatch.ts:243–266,294–296`). `signal-orchestrator.ts:1590–1604,1754–1782` rebuilds display and strategy metadata, explicitly preserves ATR, and queues through `queueSQESignal`. The xStock RTB typed volume stays deliberately null (`server/core/rtb/ready_to_buy_service.ts:3006–3017`, B.1.5). The promoted `metadata` spread at `active-execution-engine.ts:7570–7590` carries the recorded ATR, which the at-open audit records only when positive and finite (`:8873–8889`, `atr-record.ts:42–54`). The later evaluator assembles `metadata.atr ?? 0` and uses `volume24h` for liquidity (`:8963–8973`), so it conflates missing ATR with zero volatility and conflates the two volume measures if transport alone changes. The crypto volume lookup's class guard rejects xStock (`market-volume-cache.ts:106–115`). There are two bucket schedules: the engine's first metadata rung calls $5m/$500k/$50k (`market-volume-cache.ts:44–55`); the pool uses >$50m, ≥$10m, ≥$1m (`active-filter-pool.ts:706–732`). These are different classifications. The named xStock at-entry metadata value will follow the existing first-rung dollar buckets as a reporting label. xStock admission and the RTB typed column retain the B.1.5 boundary. Validate the age of the **most recent contributing book** as well as the queued age when taking the existing median into the evaluator. `depth-source.ts:115–173` already distinguishes latest paper execution quote depth by class and records age and provenance; the scanner median is a distinct, pre-placement feature. The candidate must preserve that distinction and cannot extend the open gate's depth validity.

**A6. Quote-label and policy limits.** The map and `depth-source.ts:140–173` show one ask and one bid size for the xStock ticker snapshot. For a buy, two quantities fitting inside the same first ask often give a zero size-dependent gap. A quantity beyond shown depth has no finite execution-cost upper bound from that row. There is no decision-grade count of joined quotes, branches, sessions, or adequate sized labels in the approved offline inputs. Treat rows with unbounded cost as unresolved and never fit a ceiling on a convenient small-order subset alone. The fixture establishes the xStock-to-crypto pooled count effect. Accepting xStock into that process-wide split counter would change the crypto policy even with fixed anchor and cooldown. A class-specific split counter can preserve crypto's own calculation; shared anchor and cooldown still transmit actual paper balance events across classes and must be measured and reviewed.

## Six-source record and entry points

1. **Code at origin.** Scope base `e0bbf0d51`, fetched shared `7f76f97acfc09385a820591459dba31bd7d3df4d`. `git diff --name-status e0bbf0d51..7f76f97ac` lists eight PM records only. Source reads and exact line pointers above therefore apply to the pulled code too.
2. **Runtime logs/database/UI.** Approved offline evidence comprises the pinned December 2 log results in #1268, the catalog-generated table pages, historic study receipts and the isolated evaluator fixtures. There was no new PM2, database, or browser access under this offline ruling. The unknowns are the actual pinned runtime branch counts, warmed policy, and whether a quote archive manifest qualifies for the ceiling study. P1 specifies how to obtain separate authority and establish them. The adapter/formatter read establishes the source behavior, with staged presentation proof still owed.
3. **Impact map.** Read `SYSTEM_IMPACT_MAP.md:143–151` for the one anchor writer, state across both paper classes and cooldown, `:2382–2388` for display producer/consumers, `:2806–2816` for the centralClock scanner, and `:4018` for the separate friction sample store. Scanner reaches sizing and RTB, so add a data-only metadata stamp and compare unchanged admission. The evaluator can write to the anchor ledger, so replay uses a mock sink. Closed records are multi-reader with cleanup and retention; write atomically with initial row creation and use a read-only projection. The existing display column still means OB for xStock and QTY for crypto. The friction store still feeds market indicators and falls outside this patch.
4. **System Manual.** `SYSTEM_MANUAL.md:4404–4415` records the intended paper re-anchor and ratio/ledger behavior. Its at-every-open description omits early exits, class-pool semantics and the input units. Record the governed operator meaning upon adoption. B.1.5 and #561 document intentional token-depth semantics. Neither authorizes substituting underlying equity volume in the evaluator.
5. **Ledger and reports.** #1268, KD-148 and row 19a govern this item. Read `BATCH_CATALOG.md:313,316,461`, `B_SYMBOL_CLASS_IDENTITY_COMPLETION_REPORT.md:12–15`, `P19_B8_2_COMPLETION_REPORT.md:19,42`, `B_XSTOCK_ORDERBOOK_COL_COMPLETION_REPORT.md:8–14`, `B_XSTOCK_ATR_RECORD_PRE_AUDIT.md:199`, `B_OUTCOME_CORPUS_CAPTURE_PRE_AUDIT.md`, and `B_PAPER_STANDARD_REGISTRATION_COMPLETION_REPORT.md:48`. Prior choices are carrying honest class, intentional OB label, measured ATR only, and data-only export. #618 and #1171 concern balance truth and the independent effect of real re-anchors. They are inputs to the safeguard review and remain owned by their current tracks.
6. **Canonical provenance.** Searched `bridge/canonical/` architecture/execution flow, current-state reference, invariants, phase history and project history for `re.anchor`, `friction.divergence`, rolling/24-hour volume and volume bucket. No description of the xStock active calibrated seam was found in that historical corpus. `d37e9cc9e` introduced the xStock connector: “stamp-at-source connector, dormant until B7b.” `3ac778d0c` introduced “anchor-version ledger + auto friction-divergence re-anchor w/ cooldown, balance-ratio-at-open stamp (honest NULLs, VTS by-absence)”; its diff retires the old balance fallback and dead executor, not an xStock policy. `a8dc548de` introduced “paper tabs mount the shared VTS-mirror tables via the pure paper-trade-adapter” with a no-fabrication fence. Follow B.1.5's intentional RTB null and #561's intended label.

Repo-wide entry enumeration traced the scanner bootstrap at `server/index.ts:1043–1044`, one centralClock subscription at `scanner.ts:247–252` guarded by `:218–221`, and diagnostics readers at `routes.ts:7308,7343` plus the session-lifecycle controller's scanner pause/resume. One production `evaluateXstockPairForVTS` call and one production `dispatchXstockActiveSignal` call enter the RTB writer; shared execution has promotion entry sites and one post-create evaluator call. The open table is written via engine creation and restore, and deleted via regular close, guarded close, never-filled retirement or stop cleanup. The closed record is written at creation and updated by the guarded/ordinary/stop/maker paths above; metadata merges take place after close on the ordinary engine path. Reset/data retention remove closed rows; this batch uses the existing record and retention. The Paper Standard export is manually invoked and does not schedule or write. Report entry-count comparisons on the exact build and process; importing a file or seeing `TRADE_RECORD_OK` alone does not count a position creation.

## AUDIT AIDS RUN

`code-refs.mjs` v1.0, using TypeScript 5.6.3 and 1,459 program files at review `79c58c4c6` (target code identical to the pinned shared base), reported one declaration at evaluator `:94` and one reference at the engine's dynamic import `:8965`. Manual read confirmed the call after that import. The tool excludes raw SQL, string-keyed access, computed imports and non-program files. `history.mjs` at `e0bbf0d51` traced the evaluator file to P19-B8.2 `3ac778d0c` and identified issues #618, #1171 and #1268 and decision KD-148. Its file-name and subject search can miss prose-only citations and batch IDs in commit bodies. Both are leads backed by the pinned reads above.

`census.mjs --symbol evaluateDivergenceAtOpen --file server/services/friction-divergence-evaluator.ts` at `79c58c4c6 + uncommitted changes (working tree)` reached the engine and evaluator from `server/index.ts:615` via `active-engine-service.ts:9` in its 1,630-file import graph. The import graph does not establish placement coverage, and the census excluded raw SQL, host-only schedulers and entry patterns outside its recognizers.

For each table row below, run `node scripts/crew-tooling/code-refs.mjs <symbol> --file <file>` and `node scripts/crew-tooling/census.mjs --symbol <symbol> --file <file> --json` with the literal symbol and path in the first two columns. Code-refs output header is `tool: code-refs.mjs`, `tool_version: 1.0`, `ts_version: 5.6.3`, `program_files: 1459`; HEAD `d18871d8a8e1bf30cb406566e3a4e7583906bc27`. Census tool v1.1 uses 1,630 import-graph files, 706 files scanned for 184 entry lines, two PM2 entries and 55 unit files. The indicated working-tree marker reflects when the draft document was edited, with target code byte-identical throughout. Results are grouped by component below. Test references are coverage leads and excluded as production writers/readers.

| Symbol | File | Census header and use disposition |
| --- | --- | --- |
| `xstockSpotScanner` | `server/asset_classes/xstock_spot/scanner.ts` | `CENSUS xstockSpotScanner at d18871d8a (working tree)`. Nine references besides declaration across bootstrap, two diagnostic route sites, the session lifecycle controller and its reconciliation-ordering fixture. Startup and the guarded clock start are one path, with pause/resume state, not independent scanner writers. |
| `evaluateXstockPairForVTS` | `server/asset_classes/xstock_spot/eval-cycle.ts` | `CENSUS evaluateXstockPairForVTS at d18871d8a (working tree)`. One scanner import and its runtime call confirmed by file read, A5. The census misses the alias/dynamic reach to eval-cycle. |
| `dispatchXstockActiveSignal` | `server/asset_classes/xstock_spot/active-dispatch.ts` | `CENSUS dispatchXstockActiveSignal at d18871d8a (working tree)`. Twenty uses across the eval-cycle and three test files. One production invocation at `:1444` after the VTS outcome; C2 dispatch, C3 gate watchdog and per-class-active-gate tests exercise switch boundaries. |
| `SignalOrchestrator` | `server/services/signal-orchestrator.ts` | `CENSUS SignalOrchestrator at d18871d8a + uncommitted changes (working tree)`. Eight type-aware uses over four files. The evaluation and weight-refresh timers (`:494,499`) belong to the orchestrator and do not supply a second independent xStock dispatcher. Engine/portfolio construction and the active-birth test are state/coverage references. |
| `ActiveExecutionEngine` | `server/services/active-execution-engine.ts` | `CENSUS ActiveExecutionEngine at d18871d8a (working tree)`. Forty-four uses in 17 files including this class. Route/status, portfolio-manager, micro-execution and mode-registry references lead to shared engine state. Promotion/poll timers at `:1934,2192` are different from WS/TCL startup at `:2060,2127`. The integration maker deadline and unit probe references are fixtures. The per-method raw grep and write-site reads in A1/A4 establish the actual seam. |
| `adaptPaperOpenTrade` | `client/src/lib/paper-trade-adapter.ts` | `CENSUS adaptPaperOpenTrade at d18871d8a + uncommitted changes (working tree)`. Sixteen uses including the paper-tab import/call and adapter fixtures. No server-root reach is expected for a browser entry point. Follow the actual tab mapping at `:34,351` to the shared formatter in A3. |

`node scripts/crew-tooling/census.mjs --table closed_trades --json` at `CENSUS closed_trades at d18871d8a (working tree)` scanned 1,200 SQL/text files. It supplies matches by spelling rather than confirming ownership. A4 proves the relation from its schema and transaction, then reads the candidate post-close study and export directly. `node scripts/crew-tooling/census.mjs --path scripts/analysis/paper_standard/trades_export.sql` printed `CENSUS trades_export.sql at d18871d8a (working tree)`. The import graph had zero entry points for the manually invoked script; its header provides the positive manual entry control. Code-refs cannot index SQL, and P3 adds a sibling bounded KD-148 projection without altering that existing export. History for that future new projection and candidate seed is `not run — exact governed files do not exist yet`; redo affected file and migration inventory once a candidate diff is authorized.

History command for each mapped component is `node scripts/crew-tooling/history.mjs <file> --ref e0bbf0d51`, pinned to `e0bbf0d510596f6d956d200fa0668f35809f0485`. The output header `HISTORY <file> at e0bbf0d51 (e0bbf0d51059; no fetch performed)` recorded 53 scanner, 78 eval-cycle, 12 dispatch, 221 orchestrator, 410 engine, one evaluator, four adapter and one Paper Standard export file commits. Followed introducing and governing leads in sources 3–6. Unattributed histories are not evidence of an ungoverned design. The tool cannot cover “batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path”; basename matches can alias two files and multi-hop renames are untested. Ref-specific provenance and code reads above are the standing evidence.

**Blind spots and controls**

1. **Parallel value lists.** Compare schema/map types and the effective input representations: open `volume_24h`, typed RTB xStock NULL, closed JSON, observed unknown versus typed zero, and separate `depth_usd` display kinds. Warmed policy still requires a pinned read.
2. **Literal copies.** Compared the two bucket schedules and their inequality bounds in A5. The test matrix pins the chosen first-rung schedule and forbids using it as a new gate.
3. **Properties/fields.** Manually followed `metadata.atr`, `entryLiquidityValue`/`Kind`, and `volume24h` through the rebuild/RTB/promote/open and close paths. The analysis SQL and JSON merge were not discovered through a type-aware symbol query.
4. **Sibling producers.** Quant and pattern converge on the active dispatch. Compared VTS genesis and later paper rendering, and immediate/pending-maker and filled/never-filled records, before assigning a writer. The xStock market-indicator friction sample store is a separate summary consumer with no planned change.
5. **What a site counts.** `TRADE_RECORD_OK` can precede a failed position write. `OPEN_POSITION_OK` is the denominator receipt, but a missing evaluator outcome remains unknown. The console trigger text precedes the anchor call. Table text matches and missing joins do not establish row absence.
6. **Error paths.** Verified separate configuration/anchor/mirror/invalid-input and cooldown controls. The at-open input can be positive before a later failed policy call. The missed fill/failed guarded close leaves the trade incomplete and the position cannot be used to manufacture a historical observation.
7. **Library behavior.** TypeScript lookup and `toLocaleString` do not supply units. Checked the actual `QTY`/`OB` formatter and the Drizzle JSON merge in A3–A4. Policy mocks prove calls and suppression only.
8. **Files outside TypeScript programs.** Inspected retained SQL and study Markdown, migration seed, database maps and normal startup/clock paths by source. Schedulers on the host still require a separately authorized read if relied upon. Browser routes are reached by request, and the graph cannot prove their runtime reach.

Code-refs/census unresolved surfaces include “raw SQL strings (table and column names in sql`...` or text queries)”, “string-keyed access (obj[name], route strings, config keys, JSON)”, and “dynamic import() with a computed path, require() of a computed path”. JavaScript, shell, Python, systemd and TypeScript outside the included projects (especially scripts/) are excluded from symbol lookup. Entry-only census matches also miss arbitrary listener/consumer starts, routes reached by HTTP and host-only timers. A failed runtime read is still unknown.

Offline regression receipt: `vitest run` on `b-xstock-atr-record.test.ts`, `b-xstock-atr-record-tec.test.ts`, `p19-b8-2-friction-divergence.test.ts` and `paper-trade-adapter.test.ts`, all in `server/tests/unit/`, passed 66 of 66 across four files. The ATR suite emitted the existing mock's missing `registerArchiveOutcomeListener` diagnostic on its isolated archive-leg fixture. The suite passed; this run provides no evidence about live outcome-ledger wiring.

### A3 offline fixture

The new code is the standalone `Claude Comms and Packages/Change Lists/B_XSTOCK_VOLUME_CARRY_P1_OFFLINE.mjs` fixture. All working-tree runs below used tracked HEAD `a6a7a2a7ad54510aae7527541dac352171249574`. The fixture loads four exact source blobs at shared `9e85639f4b5b483add47c91fc458f8067d74ca38` for its mocked run.

| Aid and exact command | Run evidence and disposition |
| --- | --- |
| `node scripts/crew-tooling/code-refs.mjs exercise --file "Claude Comms and Packages/Change Lists/B_XSTOCK_VOLUME_CARRY_P1_OFFLINE.mjs"` | Header `tool: code-refs.mjs`, `tool_version: 1.0`, `ts_version: 5.6.3`, `program_files: 1459`. Exit 1, `no top-level declaration of "exercise" found` in the fixture. The printed exclusion is “JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files: none is in either TypeScript program.” Followed the actual declaration at fixture line 101, calls at 183–184 and 210, and all four pinned `load` callers at 43, 79, 87 and 110. |
| `node scripts/crew-tooling/code-refs.mjs buildGuardrailAuditEntries --file server/services/guardrail-audit.ts` | Same header and searched programs. The positive control recovered the declaration and 13 uses across `routes.ts` and the sizing integration and unit tests. Followed the route's actual audit transaction in the A3 receipt. The other references are imports and existing sizing test assertions, outside this offline test case's runtime path. The fixture's helper call is visible in its source at lines 79–82. |
| `node scripts/crew-tooling/census.mjs --path "Claude Comms and Packages/Change Lists/B_XSTOCK_VOLUME_CARRY_P1_OFFLINE.mjs"` | `CENSUS B_XSTOCK_VOLUME_CARRY_P1_OFFLINE at a6a7a2a7a (working tree)`. One unreached target in a 1,631-file import graph. Zero matching entry points across the scanned population of 184 entry lines in 706 files, two PM2 entries and 55 unit files. Exit 1 reports nonreach within that graph. Exact-tree filename search found the pre-audit's manual command and the command passed. |
| `node scripts/crew-tooling/census.mjs --path server/services/friction-divergence-evaluator.ts` | `CENSUS friction-divergence-evaluator at a6a7a2a7a (working tree)`. The positive control recovered the server-index → active-engine-service → active-execution-engine dynamic-import path to the evaluator. Followed into A1 and A3. The fixture's Git-blob loader is outside that graph. |
| `node scripts/crew-tooling/history.mjs "Claude Comms and Packages/Change Lists/B_XSTOCK_VOLUME_CARRY_P1_OFFLINE.mjs" --ref a6a7a2a7ad54510aae7527541dac352171249574` | `HISTORY Claude Comms and Packages/Change Lists/B_XSTOCK_VOLUME_CARRY_P1_OFFLINE.mjs at a6a7a2a7ad54510aae7527541dac352171249574 (a6a7a2a7ad54; no fetch performed)`. One introducing commit, `a6a7a2a7a`, attributed to this batch. Reviewed the commit and linked pre-audit and scope. No basename matches in the issue, decision or deleted-component ledgers. The tool excludes “batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path”. |

Both path censuses report “--path and --table run no language-server search”, “import() with a computed path, and require() of a computed path (no edge in the reach graph)”, and “shell, Python and systemd files are read for entry-point lines only, never as importers”. Their reach also excludes string-keyed/HTTP routes, host-only schedulers and unrecognized starts. Code-refs reports exclusions for raw SQL, string-keyed access and computed imports. The fixture census measures repository reach. The manually verified command and exact output establish the offline entry point. Table census is not run because the fixture substitutes in-memory rows for both data dependencies. Closeout is for Step 10. The search index is unavailable.

1. **Parallel value lists.** Compared the four fixture knob names at lines 33–40 with evaluator reads at lines 100–103. The pair keys are synthetic and provide no live schema coverage.
2. **Literal copies.** Compared the synthetic thresholds and floor values with the fixture assertions and isolated source inputs. They drive positive, equal-pin and restore controls.
3. **Properties/fields.** Followed the paper floor field, four knob reads and sample/error counters from the mocks through the evaluator and fixture comparisons.
4. **Sibling producers.** Followed the explicit cache prefetch and lazy reload through both install paths and the separate caller entry through the positive census.
5. **What a site counts.** Read the mock action trace and cutoff map at lines 183–227. A pending or removed outcome yields unknown. Action counts measure mock calls.
6. **Error paths.** Reran failed refresh, mirror and floor cases and the post-sample policy error. Verified the retained sample and unresolved cutoff separately.
7. **Library behavior.** Executed the actual CommonJS-transpiled functions with the fixture's allowlisted imports and compared complete traces using structured clones.
8. **Files outside TypeScript programs.** Read the tracked `.mjs` directly and ran `node "Claude Comms and Packages/Change Lists/B_XSTOCK_VOLUME_CARRY_P1_OFFLINE.mjs"`. It returned `PASS: 10 paired evaluator cases at 9e85639f4b5b483add47c91fc458f8067d74ca38` with the ancillary cache, cutoff, floor and receipt controls.

### Claim uncertainty reference control

The new control is a JavaScript fence in the Markdown read sheet, run locally with `node --input-type=module` on standard input while the tracked base was `6b06182e8d398576870f3d0b3efcaa2a8674abf7`. Symbol search and census were not run on the fence: it declares no tracked application module, imports only Node's assertion module, and the Markdown contents are outside the TypeScript and tracked-source import graphs. History was not run for a changed source file because the control is a new documentation fence. No database or production config is involved. The read sheet reference control carries the positive and the missing-ack mutation. The existing app-source and offline evaluator fixture aid records still apply.

**Disposable SQLite follow-through.** Tracked base `f123bc203107b5a7f049a94bb4508ee3e08073ac`. Run the [local Python fixture](../Change%20Lists/B_XSTOCK_VOLUME_CARRY_P1_SQLITE_OFFLINE.py) by its reviewed path. Code-refs and the TypeScript census were not run for this new Python fixture because the fixture has no tracked application importer, opens only disposable stores and is invoked directly by the documented command. A table census would search the app schema, outside the synthetic store's population. History on the exact base returned NO COMMITS for that path. The current review delta introduces the fixture; the replay and its negative controls supply the evidence. The [bounded read sheet](../Change%20Lists/B_XSTOCK_VOLUME_CARRY_P1_READ_SHEET.md#disposable-sqlite-claim-test) records the cases, output and applicability limit. The earlier product code and evaluator audit aid entries cover the unchanged application and its evidence paths.

## Implementation and verification plan for Coltrane

| Item | Audit | Action and acceptance |
| --- | --- | --- |
| P1 · Mirror measurement gate | A1, A2, A6 | Use the amended `VC-MIRROR-v1` contract below. Reconcile retained creation receipts and rows on one pinned boot. If the numerator is missing, return with a separate paper-only diagnostic plan and the join failures. Continue only after a reviewed disposition. |
| P2 · Carry scanner volume | A3, A4, A5 | Validate one `underlyingEquityVolume24hUsd` stamp before both inserts and carry its share-volume and OHLC provenance. Keep persisted volume and the incumbent evaluator input independent. Prove capture-only decision parity and survival through every listed path. |
| P3 · Reader and retained result | A3, A4 | Keep xStock OB on ask depth and crypto display semantics intact. The bounded KD-148 projection reads the validated at-creation stamp, its provenance and eligibility separately from depth. Legacy and missing stamps remain absent. Never-filled placements are ineligible for realized calibration. |
| P4 · Depth, ATR and isolated policy | A2, A5, A6 | Use measured ATR and the carried ask-side USD median under the approved scan and newest-book freshness limits. Require fixed-anchor crypto decision parity, then stateful replay of both classes through the common anchor. Prove the automatic cooldown at the committed-write boundary and review the cross-class effects before activation. |
| P5 · Ceiling disposition | A5, A6 | Follow the amended forecast and stateful policy study below. Require a reviewed admissible manifest, the frozen worthwhile-gain and downside rules, and exact seed approval. If evidence fails, file a reviewed `NO RESULT` and retain the incumbent. A verified all-open mirror skip comes back for a KD-148 scope ruling. |

The ruling classifies P2/P3 as **outcome-neutral** only with paired decision parity. Active P4/P5 are **epoch-resetting for ACTIVE paper xStock spot and crypto spot**. The approved activation and rollback must name exact build, settings and effective UTC decision boundary and carry the `calibration_epoch_boundaries` companion where KD-207 rows 99/121 apply. Apply the reviewed rollback-forward policy to those same cells. VTS and live stay outside the active changes. Preserve Replay Step 6 and the dated DB Size Relief returns.

## Study records — registered before opening outcomes

Owner OLD Codex. Reviewer Coltrane. Initial design v1, 2026-12-18 15:14 UTC. Loaded `edge-finding-method/SKILL.md`, `EDGE_FINDING_METHOD.md` r4 (`5d11caf57`), and `STUDY_FRAMEWORK.md` §§1–4. The retained December 2 21-open reading, historical 20 filled closes and nine synthetic fixtures were visible before registration. They are provenance/controls and are excluded from final scoring. No new archive labels were opened while writing this design.

### VC-MIRROR-v1

Decision: whether current paper opens can establish an evaluable cohort for each class. Population: every fresh `OPEN_POSITION_OK` on one exact staging deploy and process across the first separately cleared complete xStock regular session, with both classes censused over the same UTC interval and grouped by immediate/pending-maker. Before opening rows, pin UTC start/end, deploy, process, application revision and resolved policy hash. The existing logs and position/trade IDs can support a denominator where covered. The actual evaluator result is required for the numerator. Each positive, unavailable and nonpositive mirror outcome must be distinguishable from configuration/anchor exits and from later invalid input or recorded samples. Also distinguish cached success from a qualifying rejected private call if existing authorized evidence exposes it. Carry at most one outcome per position ID, retain unmatched/duplicate rows as unknown, and verify one matching positive receipt and one known missing receipt. Missing events count against full reconciliation. Stop on restart, build/policy change, retention gap, missing positive control, or failed join; retain partial records and seek a new authorized interval. An all-open skip requires a nonempty eligible population, a passing positive control and full outcome reconciliation. A zero denominator or unknowns produces an inconclusive result.

If the existing evidence cannot distinguish the branches per position, propose one structured outcome at the existing evaluator seam using the open ID, UTC timestamp, mode, class, placement, process/build and reason codes. No balance amounts, raw credentials, new venue requests, side effects or re-anchor in a diagnostic replay. Deadlines, `review_by` and the `DEPLOY_WINDOWS.jsonl` open row follow only once PM and affected owners clear the exact observation time. No slot currently exists. A `NO RESULT` here holds study execution and any change to the active policy.

### VC-CEILING-v1 · Edge-Finding Method r4

1. **Decision and loss.** Determine whether a distinct xStock threshold can improve detection of a material friction gap at paper position creation. A missed material gap leaves a calibration mismatch; an unnecessary re-anchor changes the common ledger/anchor and can occupy the cooldown for a subsequent crypto opportunity. Grade the decision with the incumbent on the same fixed-input sequence. Never execute the action during calibration. Quote loss is a bounded friction proxy. It cannot establish net strategy performance or the financial value of executing an anchor event.
2. **Eligible cases and sources.** Use the exact-build cohort contract from `VC-MIRROR-v1`, then forward-only eligible regular sessions on the authorized staging paper build/config. Unit is one successful xStock spot position creation plus a later independently retained quote source, with linked crypto opens for policy replay. Count placements, evaluable cases, labeled cases, incomplete matches, excluded cases, product-sessions and shared session/date groups. Manifest fields: approved archive digest, venue/class/symbol, capture and availability UTC, field coverage, both quote sizes, quote age/interval and fees for the actual product/date. Source candidate is `xstock_spot_ticker_snap` from the existing equity archiver, plus any independently approved sized-depth archive if its provenance is established. Preserve current paper position/capacity inputs, book size checks and common cooldown. Identical fees for both sizes cancel only where the actual schedules match; use observed fees otherwise. The pinned project records provide **21 historical volume fallbacks, 20 historic closed depth-positive reads, and nine controlled offline cases**. The confirmatory row count, date range and independent group count are unknown until a separately approved manifest census is pinned. These three diagnostic populations contribute no final outcomes.
3. **Comparators and controls.** Use the incumbent's exact decision (including skips and its configured threshold) and a simple forecast equal to the median bounded bps gap on training cases. Candidate uses the existing square-root law with measured class-matched ATR and the reviewed depth carrier. Hold order sizes, cooldown clock and anchor fixed to diagnose the split effect. Controls: known positive mirror/ATR/depth, mirror failure, zero and missing ATR, aged book despite positive volume, same ticker in crypto, maker never filled, and capped top-of-book depth that binds only one size. Require an admissible positive cost-gap control as well as a mechanically zero-gap control before grading.
4. **Prediction, horizon, chronology.** At successful placement, record the absolute bps gap forecast for the two pinned risk-equivalent buy quantities and the decision inputs. Outcome is the first subsequent independently retained usable sided book within 60 seconds. Use a valid quote to walk both hypothetical marketable sizes. Preserve unfilled-maker status separately and never treat the book as a historical maker fill. If either size exceeds recorded depth, compare defensible finite bounds if present, else mark unresolved. Order eligible sessions chronologically: ten training, ten validation and ten untouched final, with a 24-hour boundary embargo to account for shared cooldown/split history. The held-out labels remain sealed until date groups, coverage, archive digest, actual incumbent settings, threshold and the reviewed rules are committed. Allow one prospective extension of ten additional final sessions only if the pre-score coverage floor is missed, including the original final period in the eventual one-time read. Cutoffs follow the first authorized full session through the final admitted session in the preregistered manifest. If restart, source/fee policy or build changes invalidate parity, stop and register a new version instead of pooling the two environments.
5. **Scoring and worthwhile gain.** Primary forecast score is mean absolute bps error on paired defensible labels, with best/worst sensitivity for finite interval labels and the calendar session as the resampling cluster. Compare against the simple forecast on every paired scorable case. Report incumbent forecast error separately where it produces a forecast. An observed incumbent skip counts as abstention in coverage and as no action in the decision comparison. An unknown incumbent outcome remains unknown. Report regime, immediate/pending, depth/age and both class coverage. A material benchmark gap is above 25 bps, the pinned incumbent migration seed; if warmed settings differ, record the incumbent exactly and get an explicit pre-result amendment for any change of the benchmark. On validation only, compare proposed xStock ceiling grid 15/20/25/30/40/50 bps. A reference outcome whose bound crosses the benchmark is unresolved; missing labels do not become zero. Compare missed and false actions on the same placements with loss weights 1 and 2 respectively, to account for occupying common cooldown. Report equal-weight sensitivity and both error counts. Choose minimum validation loss, ties choose the higher ceiling. Propose adoption only when at least 80% of eligible xStock placements are labelable overall and at least 70% in each observed placement type, with ten final sessions and at least five distinct sessions containing material labels and five containing nonmaterial labels. Require ≥2 bps improvement in MAE against the simple forecast on paired scorable cases, ≥10% less decision loss than incumbent, and a session-clustered 95% lower bound above zero on decision-loss improvement. Require zero introduced changes to crypto trigger decisions when anchor/cooldown are held fixed and zero additional blocked crypto triggers in the integrated shared-cooldown replay. These are prospective engineering acceptance bars submitted for reviewer approval, with a no-result fallback where data or economics are insufficient.
6. **Later evidence and rival tests.** Preserve every variant and look. Train the simple forecast only on earlier sessions; select the candidate solely on validation. Compare absent/stale depth, ATR held fixed, placement ages, regime and pooled-split explanations on development data. On the final pass publish paired forecast score, misses, false triggers, intervening anchor/cooldown effects, complete missingness denominator and coverage-adjusted worst cases. A discovery from the final period becomes a new version and needs fresh cases.
7. **Adopt, retain or park.** Adoption needs passing controls, plausible costs, all coverage/decision bars and exact Coltrane approval. Finite labels covering only micro-orders, all-zero labels from shallow common best ask, or missing economic bounds are a `NO RESULT`; retain the incumbent gate and identify the specific archive/observability gap. OLD owns the return when the evidence manifest or method is approved. If the calibration window is separately cleared, use the protected register and approved archive storage for raw records. In Git record sanitized counts, digests, code/config, UTC times, outcomes and deviations. Amend by dated IDs with old/new versions, proposer, reviewer, evidence already visible, decision and effective time. A change after seeing results is exploratory on those data.

## Amendment VC-STEP2-20261218-A1 — effective after exact review

Author OLD Codex · reviewer Coltrane · drafted 2026-12-18 16:07 UTC · `VC-MIRROR-v1` and `VC-CEILING-v1` to revision 2 under the same study IDs. The original registration above is retained for audit. This amendment supersedes conflicting definitions there on approval. Basis: Coltrane's 15:37:11 UTC reply to `1583507038468833351` at exact `5cb9af24ae1d10314dae81ab49d7d231e6daabec`. He reproduced all nine evaluator controls and ruled HOLD on full Step 2. At amendment, the same historic open/close reads, nine offline controls and six-source trace described above were visible. No candidate archive labels, runtime cohort outcomes or confirmatory metrics were opened. This revision proposes exact design decisions and a slot for review.

### P1 · Successful creation and mirror attribution

- Admit one position per successful ACTIVE paper creation on the named staging build and boot, including pending-maker placements whether or not they later fill. Freeze an inclusive opening and exclusive closing UTC boundary. Join `OPEN_POSITION_OK` and retained position/trade or placement records by position ID, verify original trade ID, paper mode and exact class, and classify immediate or pending-maker using evidence from creation. A later fill state cannot classify a placement. Count and exclude duplicate-insert losers and restores. Report duplicates or conflicts and unresolved outcome joins as unknown. Report counts for both classes and each observed placement type, with rejected joins and all coverage gaps.
- The receipt has both identifiers; the asynchronous import and evaluator receive neither (A1 and `active-execution-engine.ts:8932,8950,8966`). Retained records can establish a denominator where coverage and controls hold. A branch numerator requires a per-position join. If unavailable, return with a separately reviewed paper-only diagnostic proposal correlated on position ID, original trade ID, mode/class and build/boot, with a creation-time placement flag. Preserve the incumbent decisions. Expose import/seam failure, config/anchor exits before mirror, the actual mirror result, input eligibility, the sample-recorded flag and the terminal policy result including a post-sample error. Record these as distinct fields. No balance amounts, raw credentials or incremental Kraken calls are required.
- Report fresh-cache, stale-cache and successful private fetch separately only when provenance is visible at the originating Kraken path (`kraken.ts:442`). Otherwise record source unknown. The mirror helper sets `fetchedAt` after processing its response even on a cached return (`kraken-mirror-balance.ts:120`), so that stamp cannot classify a fetch.
- Require one known successful creation followed through to a real calculation by the same instrument and a deliberately omitted outcome receipt in a copy used for the instrument control. The omission must stay unknown. Run controls for conflicting receipts and duplicate insert/restore exclusion. A verified all-open mirror skip requires a nonempty cohort in each class, full reconciliation, every row reaching the mirror, and every row skipping at that mirror. Pre-mirror exits, absent/skipped capture, zero cohort, and any unknown prevent that conclusion. If proven, return for a KD-148 scope ruling before changes.

### P2/P3 · Provenance, lifecycle and capture-only parity

- The stamp binds venue, class, exact symbol and placement vintage to the Kraken rolling 24-hour share volume from `xstock_spot_ticker_snap` and its source capture UTC, plus the OHLC close used for conversion, its bar UTC (with interval/time semantics) and its source identity. Record the source units and product in USD. Validate matching instrument, ordered available timestamps and finite positive operands/result. Carry through the existing scanner/dispatch/orchestrator path. Build and validate the stamp once before the closed-row and position inserts, and persist the same validated value/provenance on both paths. Keep the existing typed position dollar-bucket helper and B.1.5 RTB boundary. Omit an invalid or unavailable stamp.
- Preserve the placement vintage after maker fill. Follow the exact stamp through guarded and ordinary maker cancellation, ordinary close, guarded close, stop close and restore. A restore may copy a validated stamp with a restored-record flag. Keep the original creation out of any new denominator generated by that restore. Historical or missing stamps remain absent, including in the bounded KD-148 projection. Keep never-filled maker placements in the audit denominator and out of realized calibration. Verify xStock OB uses only the existing ask-depth semantics. Preserve crypto QTY, xStock closed OB and the current Paper Standard dataset. The projection deliberately adds neither backfill nor schema growth.
- Keep the persisted volume/bucket and the incumbent evaluator liquidity input explicitly separate. At the current seam the same local `volume24h` feeds the typed write and the evaluator (A5). The capture-only change must leave every evaluator input, skip, sample, trigger, cooldown outcome and committed-anchor decision identical for the same ordered calls; compare paired baseline/capture traces with one changed positive xStock stamp as positive control for the record. Include missing/invalid stamp, colliding symbol across asset classes, both strategy families and both placement types. Reproduce the previously implicit input coupling with a failing control before calling P2/P3 outcome-neutral. Measure readback after open-row removal.

### P4 · Class-local split, common anchor and committed writes

- Require a positive measured ATR through KD-165 and the carried ask-side USD median. At placement, the proposed scan-age ceiling is 60 seconds (two 30-second scanner ticks). The proposed ceiling for the newest usable contributing book is the smaller of 60 seconds and the warmed xStock execution quote age limit. The 20-minute scanner median window stays unchanged. Stamp the newest time from the same usable contributing rows as the median. Match both ages on the same UTC clock, pin the resolved limits with Coltrane before observation, and reject future, missing, expired or nonpositive inputs. If the incumbent age limit cannot be pinned, hold P4. Bring any minimum-notional-only path with absent measured ATR to Coltrane before arming.
- First change only split counting, hold anchor and cooldown inputs fixed, and prove zero changed crypto decisions over matched branch fixtures and the pinned available replay population. Then replay one chronological shared anchor per policy with both classes and crypto outside core xStock hours. Preserve ordered anchor-affecting events and evolving balances, split eligibility and cooldown. Count every added, removed and delayed crypto trigger, including breaches that disappear after an anchor update, and identify excluded or unknown episodes. Coltrane's changed-anchor fixture removed a crypto breach after cooldown expiry, so a fixed-anchor parity pass only discharges the first comparison.
- Prove the paper automatic cooldown across classes at the committed-write boundary in an isolated runtime with independent database sessions. Race two eligible requests that observed the same old anchor, test both completion orders and a failed writer, and require the committed reader to see at most one eligible automatic anchor event inside the cooldown after a successful write. Confirm a subsequent request after cooldown expiry remains eligible, and verify rolling state and retry behavior. Coltrane's overlapping mock calls reached the current writer twice where serial replay reached it once. The approved mechanism must reconcile eligibility against committed state before writing. Review the shared-anchor effect bound with Coltrane before activation. Proposal is zero added, removed or delayed crypto trigger decisions in the integrated study; any effect requires an explicit reviewed bound and a pre-result amendment. A concurrent-write mock alone cannot establish the stored boundary.

### VC-CEILING-v1 · Amended prospective scoring and archive admission

1. **Forecast clock and label.** Record creation UTC and the actual issue UTC at the asynchronous evaluator seam, when the frozen input snapshot, risk-equivalent quantities and forecast are durably available. Require a provable ordering of creation, issue and later quote. Choose the first canonically complete, class/symbol/venue-matched sided snapshot in capture/event order after issue, with capture and availability inside the registered 60 s horizon, using stable source sequence as tie-breaker. Freeze the ordering rule and reject indeterminate clocks. Quote selection never depends on which size fits or the size of the gap. Replay the book on a common basis with the same fee schedule, order direction and cost convention for both sizes. One ask proves a zero size-dependent gap when both sizes fit and the cost basis agrees. Require an admissible bounded nonzero-gap control and a zero-gap control. If depth is insufficient, score an explicitly defensible finite interval or retain unresolved. Keep placement/forecast and quote receipt UTCs, source availability clocks, archive digest and custody, fees, size/session coverage and retention through the single final read.
2. **Two scores on the same placement ledger.** Score bps error against the sized-quote reference and training median on paired labels. For policy loss, independently establish each quantity's warmed minimum-notional floor comparison from pinned guardrails and observed orders; an unreadable floor is unknown. Use separate synthetic split/no-split controls. Construct the reference policy's chronological forecast/benchmark, floor, anchor and cooldown decisions, then replay incumbent and candidate with state evolving independently from the same start. Match actions by placement, report reasons and track missed, added or delayed actions. Missing quote labels constrain the price leg and never certify a minimum-notional outcome, a no-trigger or a cooldown suppression. Use retained state changes or explicit uncertainty throughout every linked episode. Replay is paper-only and uses a nonmutating sink.
3. **Proposed economics, independent of the seed.** A 25 bps size-dependent friction difference represents a $2.50 difference per $1,000 of comparable order notional. Submit this as a proposed materiality budget for the friction proxy, not a result or a confirmed trading cost. The 1:2 missed/false-action loss treats a miss as one material calibration mismatch and an unnecessary action as one wrong anchor change plus one potential subsequent opportunity displaced by the shared cooldown. Publish the equal-weight sensitivity and direct counts including observed displacement. Require Coltrane to accept the budget and loss assumptions against the economic and cooldown consequences before final labels open. If they cannot be justified, stop and amend before unsealing. Keep the warmed policy and floor as the incumbent even when they differ from the benchmark.
4. **Chronology, precision and missingness.** Retain 10 train, 10 validation and at least 10 final regular sessions, the reviewable 24-hour boundary embargo, the training median comparator and one sealed final read. If a linked episode spans a cutoff, hold it together or purge it from paired scoring while retaining its eligible placements in coverage. Require sized-label coverage over all eligible placements of at least 80% overall and 70% in each observed placement type, and at least five distinct final sessions on each material-label side. Require at least 2 bps paired MAE improvement over the training median. For policy, freeze a minimum 10% relative loss reduction as a proposed material hurdle to avoid an anchor-changing rollout for a marginal proxy gain. Define reduction as `(incumbent loss - candidate loss) / incumbent loss` over the same cohort. An incumbent loss of zero cannot establish that improvement. Require the **one-sided 95% lower confidence bound itself to exceed 10%**. Use 10,000 paired block-bootstrap resamples (fixed seed 1268) over consecutive two-session time blocks, attaching intervening out-of-hours crypto and merging blocks bridged by a linked anchor/cooldown episode. Resample whole scored blocks from the frozen replay, retaining within-block order and cross-class relationships. Require at least five effective unlinked blocks and a defined loss ratio; otherwise report inconclusive. Keep dependence stronger than the registered grouping as a precision failure pending an approved revision with fresh data.
5. **Unresolved cases and final gate.** Include every eligible placement in coverage and enumerate unresolved labels, policy inputs and joins by reason. Carry finite-label score intervals and conservative paired action-loss envelopes across linked episodes, taking unfavorable candidate/favorable incumbent values where unresolved bounds permit. An unbounded quote error cannot support full-cohort MAE; keep the paired MAE claim on scorable cases, disclose the uncovered population and require representative support by order size and placement type. If the policy envelope can cross the adoption threshold or crypto-effect bound, or if coverage omits representative sizes, return `NO RESULT` with the incumbent retained. Allow the single ten-session extension only on predeclared label-blind structural coverage (pre-outcome counts of joinable clocks, sizes, retained quote fields and session/placement coverage). Freeze any extension before unsealing labels. Low observed gain, label imbalance or poor precision cannot trigger it.
6. **Manifest and freeze.** Before the final read, pin the authorized source population, chronological cutoffs, admissible books, exact source and effective retention, known controls, warmed settings, policy/floor, score code, approved decision economics and the exposure boundary. Archive inventory returns coverage metadata only at the P1 slot. A deficient manifest goes to Coltrane as a reviewed `NO RESULT` option. P2/P3 decisions, P4/P5 activation and any ceiling seed retain their respective review and execution gates. If approved later, the xStock-only seed/migration must pin the previous resolved value and preserve operator customizations unless expressly reviewed. Verify applicability, fallback, idempotency and exact CI at the normal later gates.

### Proposed registered read-only evidence window · coordination only

- **VC-MIRROR-v1 / Dec 21 candidate.** Monday 2026-12-21 **14:30–21:00 UTC** (09:30–16:00 New York core session), preflight and boundary pin 14:25–14:30, end pin 21:00–21:05, readout 21:15–21:30, proposed `expected_by` 21:30 UTC and `review_by` 2026-12-22 12:00 UTC. Source for core session and holiday check: [NYSE Holidays & Trading Hours](https://www.nyse.com/trade/hours-calendars). Confirm the application instrument/session rules and record the venue session flag separately. Use the same opening/closing UTC boundaries for both ACTIVE paper spot classes. This single slot is a P1 reconciliation and an archive coverage/retention inventory. It is not the final ceiling evaluation or a request to add a collector.
- **Owner checks.** PM coordinates KD-185 and the exact slot. NEW checks Entry Gate, approved staging transitions and build continuity. ANALYST checks the concurrent protected `B-XSTOCK-BAR-AVAILABILITY` graded window and any study or data contention. INFRA confirms bounded permitted log, database and archive metadata access, source retention and competing operations. OLD checks Replay and DB Size Relief. Give PM affirmative checks and exact Coltrane method clearance before a dated register entry or any access. If staging priority or source access conflicts, retain the first compatible full core session as the return point and file a replacement candidate. Never delay Entry Gate or Replay by treating the proposal as reserved.
- **Evidence boundaries.** Use already-emitted receipts, retained trade/placement rows and allowlisted archive metadata under bounded read-only access. No new venue calls or app writes. At both ends pin effective staging build/deploy, boot/restart identity, mode and warmed policy/config/floor digests, source range/checkpoints and the reconciliation tail through the boundary. Name access path and explicit query/read bounds before execution. Preserve sanitized receipts and unresolved counts. A restart, config/build change, lost or ambiguous receipt span, control failure or archive evidence gap voids the affected read under its registered rule. Preserve partial evidence and close or replace the window with the actual reason. A missing numerator routes the diagnostic proposal back to Coltrane.
- **Full Step 2 acceptance.** Return the exact reviewed amended ref with four green CI jobs, P1 reconciliation and positive/missing control receipts, and either an admissible sized-quote manifest with the amended registration or a reviewed `NO RESULT` disposition. File the actual `DEPLOY_WINDOWS.jsonl` open row in the Step 2 acceptance commit with `owner=codex-a`, the approved timestamps, `until_event` plus `expected_by` or `end`, `review_by`, and the invalidators and return procedure above. This review topic carries the proposed window. The live register can open once the exact session and readout are cleared. Do not start runtime collection, implementation or seed work on the strength of the HOLD.

## Amendment VC-STEP2-20261218-A2 — Coltrane's A1 conditions

OLD Codex · Coltrane review at 16:20:56 UTC · exact A1 `05dd95008d956833bc6c56bf785334200a6f792c`, reply to `1583518362539917433`. P1 method cleared for coordination and the P2/P3 design accepted subject to proof. Full Step 2 remains HOLD. These pre-result additions tighten the same `VC-MIRROR-v1` and `VC-CEILING-v1` registration. Only prior offline controls and the reviewer's examples were visible. No candidate archive labels or cohort outcomes were inspected.

- **P1 controls.** Use the same evidence instrument for a known calculation outside the counted cohort when testing whether every counted open skipped at the mirror. Let a deliberately removed receipt remain unknown. If retained receipts cannot establish the numerator, report the reconciled denominator and the exact missing joins, then submit the separate paper-only diagnostic. Keep placement-time evidence for never-filled makers.
- **P2/P3 parity.** Hold the evaluator inputs and decisions fixed in paired capture-only traces. In a separate negative control deliberately recouple a positive persisted xStock volume to the incumbent evaluator input. This control must break parity. The versioned stamp and after-removal readback remain required on both write paths and all listed transitions.
- **P4 age at consumption and incumbent.** Use Coltrane's approved scan age limit of 60 seconds and book limit of `min(60 seconds, warmed xStock quote limit)`. Check freshness at evaluator use after asynchronous work and require observed venue evidence tied to the newest included usable median contributor. Use the more conservative age of the row and its corresponding observed update. A recently archived replay of an old book does not establish freshness (`depth-source.ts:65`). Cover matching recent capture with an observed update, matching capture with a replay-only update, and a book that expires between placement and use. Preserve the exact pooled incumbent in the fixed-anchor comparison. The four-pooled-versus-one-class-local split that changes a crypto result fails parity when present on an admitted replay case. Keep the integrated zero-change gate across both classes and out-of-hours crypto. The committed-write test covers both race orders, rollback, retry and a later valid write. If warmed intervals differ, propose the larger of the two as the common committed cooldown so neither class's requested interval is shortened. Pin both warmed intervals and the resolved common value before replay. Any deviation from the incumbent remains subject to the same zero-change crypto test and explicit review before activation.
- **Ceiling quote availability and stateful quantities.** `captured_at` is insufficient to prove archive availability because the writer buffers receipts (`ticker-batch-writer.ts:113`). The manifest must bind the availability clock to an independent durable publish/write witness at the appropriate grain, including any clock uncertainty, plus coverage through final read. If unavailable, reject the archive for this study. At each event recompute the risk-equivalent quantities, floor comparisons and sized-book costs for each policy from its own evolving anchor. Use the same quote selected by the registered clock and common cost basis. The fixed-quantities comparison is diagnostic only. Include a same-book anchor change that alters the quote-gap and floor split as an instrument control, matching the reviewer example. Unsupported quantities remain unresolved for that policy.
- **Ceiling decision uncertainty and economics.** Retain all 10,000 bootstrap draws. Set a draw's gain to negative infinity for a zero incumbent denominator, even when both losses are zero, because that draw cannot prove a positive relative gain. At each draw take the most unfavorable relative gain permitted by the linked unresolved-case envelope. Use the non-interpolated fifth percentile (500th lowest of 10,000 draws) as the one-sided 95% lower bound and require it to exceed 10%. An indeterminate bound returns `NO RESULT`. Before labels open, verify the proposed 25 bps and 1:2 weights against independently supported pre-result costs: tolerated divergence dollars at representative paper notionals, cost of an unnecessary anchor change, and the expected value of a valid action displaced during the warmed shared cooldown. Compare the tolerated dollars divided by comparable notional to the proposed bps budget, and compare the estimated cost of an unnecessary anchor plus displaced opportunity to the cost of leaving a material mismatch. Use separately approved cost/coverage evidence, preserve sensitivity to equal weights and zero displacement, and seek explicit review of the rationale. If the costs do not support either proposed value or cannot be bounded credibly before labels, hold the final read and submit a pre-result revision or reviewed `NO RESULT`.
- **Dec 21 timing.** PM kept the candidate open for coordination only in reply to `1583517593212428479`. Bar Availability's graded window and Replay's return remain open. Obtain affirmative PM, NEW, ANALYST and INFRA receipts for the exact session/readout and bounded access. Recheck current protections and build, boot and warmed settings. Land the approved Step 2 `until_event` registration before the 14:25 UTC preflight, through the 21:30 readout with review by Dec 22 at 12:00 UTC. An end at 21:00 would leave the readout stale. If the slot would displace authorized Replay or Entry Gate staging, choose another compatible full core session. Step 2 still requires the exact green candidate, P1 controls and reconciliation, and an admissible archive manifest or reviewed `NO RESULT`.

## Amendment VC-STEP2-20261218-A3 — bounded paper diagnostic proposal

OLD Codex · Coltrane method review pending · 2026-12-18 18:25 UTC INFRA ruling `1583550730143273091` on exact read sheet `6d35c0417ba0c3a62cf1db38d0f29e87cb70459e`. A2's cohort, scoring and acceptance criteria remain in force. This pre-result amendment proposes a way to test evidence quality. The audited source, retained controls and owner rulings were visible. No candidate cohort outcomes or archive labels were opened.

### Existing evidence and exact limits

Source pinned at shared `4540feee906a8946a1ed8e043c71e30493a8a73e`. The P19-B8.1 cache change (`d64cca40d`) retained the previous entry on refresh failure. P19-B8.2 (`3ac778d0c`) introduced the asynchronous paper-open divergence path and shared paper anchor.

| What must be established | Source and control |
| --- | --- |
| Four resolved friction values used by each class | The evaluator reads `max_divergence_bps`, `min_notional_delta_max`, `min_reanchor_interval_ms` and `impact_k` synchronously before its first await with Kraken, exact class and wildcard strategy/regime. `module-constants-service.ts` installs entries through `loadModule` and `prefetchModule`. Startup, periodic refresh and the admin setter can reach prefetch. Invalidation expires the entry and the sync path can still serve it. A failed refresh preserves the last successful entry. `[B72][INIT_OK]` establishes startup warmup; expiry/stale/failure logs establish particular events. Identical endpoint values allow an intervening install with different values followed by a restore. |
| Actual paper floor used by an open | `friction-divergence-evaluator.ts` reads `storage.getGuardrailsV2({ mode: 'paper' })` only after a positive anchor, mirror and eligible inputs. The getter selects the paper row and returns a row or null (`storage.ts:1031`). The evaluator parses the floor and only compares notionals if it is finite and positive. The resulting internal false split can also follow an unreadable or invalid floor. The guardrail route and S0 can show stored settings at their own read times. A skipped open yields no floor observation. |
| Per-open evaluator attribution | The successful creation receipt carries both IDs. The subsequent asynchronous evaluator call receives neither. Aggregate skip/sample counters and existing cooldown or re-anchor logs can arise from another open in the same interval. A calculation receipt joined to both IDs under the same evidence instrument is the positive control. |

INFRA found the retained method lacks approved same-process settings evidence across both pins and the interval. Keep S0 excluded. Use a later separately reviewed stored projection only as corroboration after a positive runtime witness. A repeated DB read or a warmup marker cannot substitute for what the evaluator used.

**Existing floor pin candidate.** The authenticated `GET /api/guardrails?mode=paper` calls the same storage getter and returns the actual row or a missing-row error (`routes.ts:1333–1358`). If INFRA and Coltrane separately accept the access, exact process binding and projection, the existing route could witness the floor at each pin. The audited Core Four save builds its field receipts from the row returned inside the write transaction (`routes.ts:1723–1748`, `storage.ts:1098–1109`). Treat that history as corroboration until independently complete for every relevant writer. Matching pins allow intervening changes and per-open read failures. The route and its audit are outside the current execution sheet.

REVIEWER: claim-only · what other states could produce these retained observations? · existing same-reader floor pin and scoped write audit found · re-derived y.

### Method to review before any implementation

1. **Purpose and boundaries.** Validate whether a small, prospective, paper-only diagnostic can distinguish effective settings and per-open outcomes. Begin with offline paired traces using the real entry point and controlled dependencies. If approved separately for staging, propose one 15-minute method-validation interval with one pinned serving build, host boot, app process instance, paper mode and UTC boundaries. Set the diagnostic to expire automatically. Schedule it separately from Dec 21. Observe naturally occurring opens only. Keep the existing evaluator calls, order of reads, exception handling, samples and writer decisions. The diagnostic introduces no DB query, Kraken request, forced open, writer call, schema change, endpoint or live-mode event. The normal workflow retains the later implementation, exact code review, CI, staging and evidence permissions.
2. **Process and cache witness.** Bind both pins and an ordered sequence to the serving SHA and the same app instance under the verified deploy/boot witness. Emit or attest the exact resolved four values for each spot class and cache generation at both pins and observe each effective installation from both cache writers, including same-value installs, invalidation and refresh failures. Increment generation at the actual successful replacement, in completion order even if reads overlap. Record last successful install and distinguish stale use and missing/invalid resolution. Attach the generation and four actual synchronous reads to each open before any await. The diagnostic may observe existing in-memory state at the pins. It cannot warm, refresh or change it. Missing generations or a mid-run value change invalidate a stable-settings claim.
3. **Per-open evidence.** Link the receipt at creation to its asynchronous evaluation using position ID, original trade ID, paper mode, class, creation-time maker flag, process instance and ordered receipt identity. Report the import or pre-mirror exit, actual mirror result, input eligibility, whether a sample was appended, and the terminal existing policy/action outcome. Retain the sample flag on a later error. Record mirror cache/fetch provenance only when positively witnessed on the original call. Read and record only the floor the existing evaluator actually consumed, with split/no-split after a valid positive floor, and distinct states for not reached, absent, invalid or failed floor read. Leave floor continuity and both boundary values unproven where the existing path provides no approved witness. Ask Coltrane whether this narrower result is admissible for method validation and what independent same-process evidence would still be needed for decision-grade P1. A floor value observed on an open is evidence for that open's read time.
4. **Capture envelope.** Proposed ceilings are 64 successful paper-open pairs and 256 diagnostic records of at most 2 KiB each, including start/end and loss markers, for at most 512 KiB emitted in one interval. Reserve terminal-marker allowance within the cap. No unbounded queue, no wait on an evidence sink, and no retry on the trading path. Observer failure, drops, process or mode change, output cap, missing pin, stale settings or competing work end the diagnostic claim. A missing terminal marker or ambiguous rotation leaves the evidence incomplete. Set the exact off switch and observation/custody window during review. Use the existing restricted log route only if INFRA confirms access, complete coverage and capacity. Private projection keeps only necessary IDs and values. Publish sanitized counts, gaps, controls and digests. Exclude balances, raw Kraken payloads and market labels.
5. **Discriminating checks.** Compare diagnostic disabled/enabled under the same ordered calls and confirm unchanged trade/evaluator decisions and dependency-call traces. Challenge equal endpoint digests with a mid-run value change and restore, same-value reinstall, failed refresh with old generation still in use, and same SHA on a different process. Compare valid no-split against missing, invalid and failed floor reads and an open stopped before the floor. Exercise import failure, genuine mirror skip, calculation followed by policy error, and conflicting IDs or lost outcome receipt. Confirm live mode emits no diagnostic in a positive paper/live pair. Require an independently known calculation outside any later counted cohort on the same instrument. Missing, conflicting or incomplete evidence stays unknown. No sample or an idle interval fails the method-validation claim if the required runtime positive is absent.

**Review return.** Coltrane rules on the limited method and what still owes a positive witness. INFRA rechecks exact footprint, authorized custody and compatibility with #707, P10, rows 19b and 19c, and any approved Entry Gate or Replay staging. PM and owners must give fresh clearance before any registration or activity. Dec 21 remains a candidate and the existing retained-log and S1–S3 caps still apply to that separate read sheet. Full Step 2 remains HOLD on P1 and the existing archive/acceptance conditions.

## A3 review and offline validation receipt — 2026-12-18

Coltrane 18:49:36 UTC, reply to Discord `1583556150044000269`, approved exact `9b53f188f6ddd9629ac23870625350fae0412650` for offline validation and planning one separate 15-minute paper observation. Exact CI `50361663044` subsequently passed all four jobs. He accepted the existing guardrails GET in principle subject to INFRA access, app-pool cost, custody and same-process response binding. An evaluation still pending at cutoff stays unresolved. Full Step 2, production implementation, staging execution and P1 booking remain HOLD. No candidate cohort outcomes or archive labels were inspected.

Run `node "Claude Comms and Packages/Change Lists/B_XSTOCK_VOLUME_CARRY_P1_OFFLINE.mjs"` from the clone root. The fixture transpiles the exact `9e85639f4b5b483add47c91fc458f8067d74ca38` evaluator, math, cache and audit helper and uses only in-memory substitutes for the external dependencies. Source comparison to `4540feee9` showed the same server tree. The fixture is a test instrument around the real functions, with no app changes. Results:

| Offline population | Evidence |
| --- | --- |
| Ten paired paper/live evaluator cases | 10/10 matched dependency, calculation, policy, action and final evaluator traces with the fixture observer enabled and disabled. A synthetic valid paper open from outside the mock cohort produced a sample. Wrong trade, different instance and removed receipt were unknown. The paper action control reached the mock writer exactly once in each arm. The live-mode control reached no dependencies and emitted no observation. |
| Cache install and cutoff controls | The real reload and prefetch paths completed out of start order (25 → 40 → 25). Both pins remained 25. Same-value prefetch completed, expiry continued serving the current sync value, and a failed refresh left it in place. An evaluator held at its first async dependency consumed the old threshold even after the cache moved to 40. Its cutoff snapshot remained unresolved and the later mock action used the original threshold. |
| Paper floor and audit controls | Valid split and no-split were distinguishable from absent, invalid, failed and unreached floors in the fixture. The real evaluator appended a sample before an injected later policy error. With two saves pre-reading 60, the exact audit helper returned one row for 60 → 80 and zero for restoring 60. The restore emitted a row when given the actual preceding 80. The route takes its pre-read before starting the save transaction, so floor continuity needs more than equal pins and this audit. |

This receipt verifies the evidence distinctions with injected inputs and an external fixture observer. End-to-end creation-seam correlation, real log coverage, runtime calculation positive and neutrality of a future app observer still require their separately approved proof. The two floor pins and every relevant committed floor write remain necessary before decision-grade P1. The [INFRA planning packet](../Change%20Lists/B_XSTOCK_VOLUME_CARRY_P1_READ_SHEET.md#6-separate-15-minute-paper-diagnostic--infra-planning) carries the proposed access, load and custody review.

**INFRA 19:35:10 UTC disposition.** Discord `1583568323059253423` accepted planning compatibility at exact `a6a7a2a7ad54510aae7527541dac352171249574` §6 and holds both floor pins and execution. INFRA confirmed the two direct SELECTs per successful guardrails GET as source scope and wants whole-pool capacity checked separately. Return for review with an authorized fail-closed one-send path and per-response instance proof, exact stdout slice/byte/time limits for the five-minute readout, plus a named authorized operator and independent restricted reader with retention and disposition. The pinned `dt-api` argument parser exposes no one-send or no-login mode and its request path can fall back to login, probe or retry. The normal floor response does not carry its serving identity. The next decision is whether INFRA can nominate an existing approved route and witness or needs Coltrane to review a narrower design. Both candidates remain unreserved and S0 stays excluded.

**INFRA 20:02:33 UTC disposition.** Discord `1583575218121736233` accepted the exact `f6d3c56bf645d50a1283cc9342fc7adf4da2179d` §6 log ceilings for planning, subject to decoded-byte and elapsed-time accounting, a negative control for cap exhaustion and one for rotation loss. The [bounded read sheet](../Change%20Lists/B_XSTOCK_VOLUME_CARRY_P1_READ_SHEET.md#log-accounting-and-controls-for-exact-method-review) now specifies what to count and the three acceptance examples. It also names what INFRA and Coltrane need to establish one-send access, actual-response build/boot/process attribution with stale-instance rejection, whole-pool cost and restricted custody. These are review conditions. Both floor pins, execution and Dec 21 booking stay HOLD. If the floor conditions cannot be met, seek a separate ruling on narrower offline-to-runtime method validation with floor continuity unresolved. #707, P10, 19b, 19c and authorized Entry Gate/Replay keep precedence.

**Coltrane 21:33:15 UTC ruling.** Reply to `1583597559488978995` accepted exact `2672433183082f8769855fa59aef0edc538d7342` for offline method review. CI `50382458547` passed four jobs. He requires a one-send limit across duplicate invocations and ambiguous timeout, a bind to the actual floor response with a valid control and same-build/same-boot successor rejection, and INFRA's request-attributed pool and custody conditions before either pin. The [offline floor-pin control sheet](../Change%20Lists/B_XSTOCK_VOLUME_CARRY_P1_READ_SHEET.md#offline-floor-pin-control-sheet) now defines those discriminating cases. The narrower [per-open fallback](../Change%20Lists/B_XSTOCK_VOLUME_CARRY_P1_READ_SHEET.md#separately-gated-per-open-fallback) can validate the instrument with both boundary floors and continuity unknown, after separate exact implementation and staging approval. The existing fixture was rerun on this review base: 10/10 paired evaluator cases passed, including the synthetic outside-cohort calculation, split/no-split only after a valid floor, and the removed-receipt control. The required runtime positive remains outstanding. Full Step 2, both floor pins, P1 and execution remain HOLD. Dec 21 stays unreserved, S0 stays excluded and P10 retains priority.

**Coltrane 22:38:07 UTC ruling.** Reply to `1583613744573841560` accepted claim-before-send for offline design at `6b06182e8d398576870f3d0b3efcaa2a8674abf7`, CI `50393706411` four green. Implementation selection remains held. The [claim reference control](../Change%20Lists/B_XSTOCK_VOLUME_CARRY_P1_READ_SHEET.md#claim-commit-uncertainty-reference-control) exercises durable-but-unacknowledged claim, confirmed pre-send exit, post-handoff timeout, a healthy two-client race plus a second-slot positive, and expiry. The result is a synthetic acceptance check. INFRA still owns the actual atomic/durable store, attribution across auth and handler, and restricted custody. Both floor pins, P1 execution, staging and Dec 21 booking stay held. The separate per-open diagnostic keeps boundary floors and floor continuity unknown under its existing implementation, natural positive and staging gates.

**INFRA 22:39:55 UTC feasibility.** Discord `1583614817179271270` proposes a pre-provisioned, private host-local SQLite store with atomic durable commit; request-bound pool attribution through auth and handler; and INFRA operator plus ANALYST independent reader nominations. The [feasibility return](../Change%20Lists/B_XSTOCK_VOLUME_CARRY_P1_READ_SHEET.md#infra-223955-utc-feasibility-return) keeps implementation held for installed store and rights evidence and exact attribution/custody review. The synthetic reference test grants no production eligibility.

## Amendment VC-STEP2-20261226-A4 — offline design for Langston: floor pins, ATR, depth and leg (c)

**OLD Claude · 2026-12-26 · PM instruction `1586465077014569177`.** Offline only: no code, no staging read, no deploy. Both floor pins, P1 execution, INFRA's custody conditions and any booking stay held. The reviewer on this crew is Langston; Coltrane reviewed A1–A3 on the Codex shift, and his rulings above stand unless this amendment says otherwise. All code is cited at `origin/migration/aws-supabase` `44fae70e3`. `EV` = `server/services/friction-divergence-evaluator.ts`, `AEE` = `server/services/active-execution-engine.ts`, `ST` = `server/storage.ts`, `RT` = `server/routes.ts`. Line numbers in A1–A6 are at the older audit base and are not re-derived here, except where this section cites them afresh.

### D1 · Floor pins by a governed database read, replacing the claim store

**Why the claim store was needed.** The floor pins were to be two reads of `GET /api/guardrails?mode=paper` through the serving app. Reading through the app brought four conditions (table "Floor-pin review conditions still open"): one send per pin, the response bound to the serving process, request-attributed pool cost, and restricted custody under #1102. INFRA found no installed candidate that meets them (`1584128001099169893`).

**What the evaluator actually reads.** The split leg takes its floor from `storage.getGuardrailsV2({ mode: 'paper' })` (`EV:154-158`). `storage` is `new DatabaseStorage()` (`ST:5309`), and `getGuardrailsV2` is a plain select of the paper row with no cache (`ST:1013-1019`). The serving process keeps no copy of the floor: at each open the evaluator receives the committed row value at the moment it reads. So the floor history can be read from the database itself, without going through the process.

**The read.** One `dt-sql --csv` statement in the existing 21:15–21:30 readout. It needs no preflight pin, because the audit history covers the window after the fact.
- `public.guardrails_v2`, paper row: `id`, `low_price_min_position_notional`, `last_updated`, `last_updated_by`.
- `public.audit_log` rows with `entity_type = 'guardrails'`, `field = 'lowPriceMinPositionNotional'` and `trading_mode = 'paper'`, from boot minus 5 minutes to now, ordered by `timestamp`, `id`.
- Name the schema explicitly. The legacy `dawntrader_v2.guardrails_v2` has no floor column (`docs/database-map/tbls/dawntrader_v2.guardrails_v2.md`), so the app's select of that column can only resolve to `public`.
- Both public tables show `rls_enabled: false` in `docs/database-map/catalog.json`. That is the weekly map snapshot. At the read, the paper row coming back is the positive control.

**How each condition changes.**

| Condition | With the database read |
| --- | --- |
| One send per pin | `dt-sql` makes one verified-TLS attempt and locks after a refused or unclear login (its header). The `dt_reader` session is read-only. One call per statement; any exit other than 0 makes the floor UNKNOWN, and there is no second call. A lock goes to INFRA as `dt-sql` already prescribes. |
| Response bound to the serving process | Not needed for the floor value: the process holds no floor of its own (above). The same-boot pin still matters for the deploy residual in control 3 below. |
| Request-attributed pool cost | `dt-sql` opens its own connection as `dt_reader`, outside the app pool `dawntrader_main`. The statement reads one row and an indexed slice of `audit_log` (`audit_log_timestamp_idx`). It is a fourth statement against the read sheet's three-statement budget, so INFRA approves the count. The pool witness stays as written. |
| Restricted custody | The output is a guardrail setting: no credential and no user data. No new `dt-api` mode means no new shared elevation for #1102 to review. The independent reader re-runs the same read-only statement and compares. |

**Ambiguity controls.** A fresh reader's leads were each re-derived at the ref:
1. **Constant-floor band.** Assign split or no-split only when no floor audit row falls inside [cohort start − 5 min, cohort end + 5 min]. Two reasons. The evaluator reads the floor after several awaits that follow the open (`AEE:8965-8975` fires and forgets; `EV:104-128` awaits the anchor and the mirror first), and that read time is logged nowhere. The audit `timestamp` defaults to `now()`, which is transaction start, not commit. Any floor change inside the band makes the floor UNKNOWN for the whole cohort, and the "Separately gated per-open fallback" rules apply.
2. **Lost update.** A settings save reads the row without a lock (`RT:1597`, `ST:1024`), then writes every field as `data.x ?? existing.x` (`ST:1043`). A concurrent save that omits the floor can write an old floor back without leaving a floor audit row. Control: the current row value must equal the newest floor audit row's `new_value`, or, if there is none since boot, stand unchanged. A mismatch makes the floor UNKNOWN. **Residual:** a revert and restore that leaves the chain consistent cannot be seen.
3. **Writers outside the app.** `dt-deploy` runs `db:migrate` before the restart, so the same-boot pin excludes a migration write inside the cohort. A manual SQL write with the app's write login leaves no audit row and cannot be detected; this residual is stated. Deletes of audit rows: grants, triggers and retention are **NOT RE-READ**.
4. **No usable floor.** A missing paper row, or a floor of 0 or less, means the evaluator evaluated no split (`EV:156-162`), whatever the audit history shows. The insert path writes no audit row (`server/services/guardrail-audit.ts:32`); it runs only when the paper row is missing, and the read shows the row is present.

**Offline fixture, to write after the method clears.** Five synthetic cases, each run through the reconstruction rule:
- a constant floor is admitted;
- an audit row inside the band gives UNKNOWN;
- a current value that disagrees with the audit chain gives UNKNOWN;
- a missing row gives UNKNOWN;
- a non-zero `dt-sql` exit gives UNKNOWN with no second call.

These replace the eight SQLite handoff vectors. If Langston accepts D1, the SQLite store, the one-send transport mode and the request-attribution design are withdrawn.

### D2 · Item 2: does an xStock open carry its ATR to the check?

**Carry.** The xStock dispatch builds `marketContext = { atr: input.atr, … }` (`server/asset_classes/xstock_spot/active-dispatch.ts:300`). The orchestrator stamps `atr: marketContext?.atr ?? sizingContext.atr` (`server/services/signal-orchestrator.ts:1797`, KD-165). So an ATR that is available reaches the signal metadata. How often it is present on xStock opens is **not measured**.

**The defect sits at the seam.** `AEE:8973` passes `Number(metadata?.atr ?? 0)`.
- A missing ATR becomes 0. The guard at `EV:134` accepts 0, so the open counts as a zero-divergence sample: missing is treated as zero volatility.
- A non-numeric ATR becomes NaN and skips the whole evaluation, split leg included.

**Design.** Pass a missing ATR as missing. In the evaluator:
- Keep today's arithmetic exactly. Use sigma 0 in `computeDivergence`, so knob validation still throws where it throws today (`server/core/math/friction-divergence.ts:91-97`). Pass the trigger a divergence of 0, as today.
- Mark the sample `impactMeasured: false`, drop it from the median and max, and count reason `atr_missing` per class.
- A present but invalid ATR keeps today's full skip, under reason `atr_invalid`.

Every open's trigger decision is therefore unchanged by construction; only the telemetry changes. **Needs no measurement.**

### D3 · Item 3: ask-side depth input and the reseeded ceiling

**Input.** For xStock, the liquidity input is the carried 20-minute median ask-side depth in USD (`entryLiquidityValue` with kind `depth_usd`, `server/services/signal-orchestrator.ts:1619-1624`). Crypto keeps `volume24h`.
- The underlying equity dollar volume is rejected: it measures a different venue and would understate impact on the token's own thin book.
- The seam selects by class and hands the evaluator `{ value, kind, scanAt, newestBookAt }`.

**Freshness.** Use A2's limits: scan age at most 60 s, and newest contributing book at most `min(60 s, warmed xStock quote limit)`. Check both at evaluator use.
- Today only the median value is carried; `scanAt` and `newestBookAt` are not. That needs a new stamp at the scanner, under P4.
- The warmed quote limit must be pinned from the running settings, which is a staging read. **Waits.**

**Ceiling.** The xStock knob rows were seeded 25 / 3 / 86,400,000 / 1, the same as crypto (`drizzle/migrations/2026-07-05-p19-b8-2-balance-policy.sql:131-136`): copied, not derived.
- Impact scales as `sqrt(Q / L)`. A depth denominator is far smaller than a day's volume, so the same 25 bps means something different for xStock.
- The xStock `max_divergence_bps` and `impact_k` are reseeded from VC-CEILING-v1 before activation. The live values were not read. **Waits on measurement.**

### D4 · Item 5, leg (c): carry the figure, and make every skip visible first

**Recommendation: carry the figure, in two stages.**

**Stage 1. Needs no measurement and changes no decision. Leg (c)'s observability half is met whichever way stage 2 goes.**
1. **A class-local rolling split counter.** Crypto parity today rests on xStock adding no sample, and that is a **HYPOTHESIS until P1 measures it**. A positive `signal.metadata.volume24h` on an xStock signal would pass the guard (`AEE:8787-8788`). A line grep found no writer of it, and the queue's typed column is nulled for xStock (`server/core/rtb/ready_to_buy_service.ts:3122`). A2's fixed-anchor parity test still runs.
2. **Skip counters per class and per reason, with a runtime reader.** One log line per skip, `[B8.2][divergence][SKIP] class=… reason=…`; opens are infrequent enough for that. Also a per-class `getDivergenceStats`, read by an existing diagnostics route. Today `getDivergenceStats` has no caller: grep at the head finds only its definition (`EV:66`). Which route reads it is **NOT RE-READ**. Reasons, taken from the early returns at `EV:104-136` and the silent catch at `EV:156-162`:
   - `anchor_unavailable`, `mirror_unavailable`, `live_balance_zero`
   - `entry_price_invalid`, `liquidity_absent`
   - `atr_missing`, `atr_invalid`
   - `floor_unreadable` (silent today)
   - `knob_missing` (an error)
3. **A last-error slot per class.** Today a later error can erase the only outage indication (A2).

**Stage 2. Waits on P1, VC-CEILING-v1 and the integrated replay.** Carry depth with the freshness gates and the reseeded xStock ceiling, and close P4's shared-anchor bound and the committed-write cooldown test. This stage is epoch-resetting for both classes, as the plan already states.

**Why carry, rather than declare the exclusion.**
- The live/anchor ratio is the same for both classes, so crypto opens already catch drift in the shared anchor.
- What the exclusion leaves unchecked is the class-specific part: impact at paper size against live size on the thinner xStock book, and the floor split at xStock notionals. That is where paper and live sizing part most for xStock, so excluding it leaves paper xStock sizing unchecked going into live mode.
- If Langston or Kyle prefer the exclusion, stage 1 alone already makes it declared and visible, and stage 2 becomes a KD-148 scope call for Kyle.

### What waits on measurement, and what does not

| Waits | Owner of the read |
| --- | --- |
| P1 mirror-skip count, and with it the stage-1 crypto parity premise | P1, held |
| How often an ATR is present on xStock opens | runtime read, held |
| The warmed xStock quote-age limit | staging settings read, held |
| VC-CEILING-v1 xStock ceiling and `impact_k` | the study, held |
| Shared-anchor integrated replay and the committed-write cooldown | P4, held |
| One more `dt-sql` statement in the read budget, and the window | INFRA, PM |

**Not waiting:** the D1 method, D2, and the D4 stage-1 design.

REVIEWER: claim-only · three mechanism claims (floor reconstruction from the database, ATR-missing decision parity, class-local counter parity) · leads: lost update, transaction-start timestamps, floor read after awaits, NaN versus missing, knob-validation throw, an `xstock` `metadata.volume24h` bypass, insert without audit · re-derived y (`ST:1024,1043`, `RT:1597`, `EV:104-136,154-162`, `AEE:8787-8788`), each folded above.

## Amendment VC-STEP2-20261226-A4.1 — answers to Langston's A4 ruling

**OLD Claude · 2026-12-26 · Langston `1586475361493975252`.** He accepted the D1 method with two conditions and sent back D2, D3 and D4 stage 1, one named item each. Each point below is answered at `origin/migration/aws-supabase` `acd4044bb`, offline. Where this section and A4 differ, this section governs.

### D1 condition 1 · compare the floor as a number, at the column's scale
The read also returns `numeric_scale` for `public.guardrails_v2.low_price_min_position_notional` from `information_schema.columns`. The column is `decimal(12,2)` (`shared/schema.ts:440`), but the comparison uses the scale the database reports, not the scale written here.
- An audit `new_value` is text (`shared/schema.ts:4936`). It is cast to `numeric`, rounded to that scale, and compared with the column value as a number.
- A `new_value` that does not cast makes the floor UNKNOWN.
- The lost-update control cites the mechanism Langston named: `server/services/guardrail-audit.ts:34` diffs only `Object.keys(updatePayload)` (`server/routes.ts:1603`), so a field absent from the payload is never diffed. That sits beside `ST:1043`.

### D1 condition 2 · the band, derived, and why it now runs to the readout
**The lag has no application bound.**
- The longest await before the floor read is the Kraken balance read (`EV:116`).
- That read goes through `kraken.getAccountBalance` (`server/exchanges/kraken/kraken.ts:442-470`). It serves a 60 s cache (`:82`, `:446`) and, on a miss, calls `makePrivateRequest` (`:198-240`). That is a bare `fetch` with no timeout or abort signal (`:218`).
- So the only bound is the HTTP client's own defaults, which are **NOT RE-READ**, and no fixed band can be derived from a timeout.

**New band.** Admit a cohort only when no floor audit row falls in [earliest cohort open − 5 min, the readout's own start time].
- The upper bound is the readout because a floor read can finish any time before it.
- An evaluation still in flight at the readout has pushed no sample, so it is outside the cohort P1 counts.

**Lower margin.** The audit `timestamp` is transaction start (`shared/schema.ts:4939`). A save that started before an open and committed after it is stamped before the open.
- The save transaction holds one select, one update or insert, and one audit insert, with no outside awaits inside it (`ST:1023-1066`, `ST:1080-1091`).
- The 5 minutes is a generous margin over that, **asserted, not measured**.

**What retires the band.** Stage 1 (D4) adds the floor value actually used, and its read time, to each open's log line. Once that ships, a cohort after the deploy needs no band, because each open carries its own floor.

### D1 retention · a truncated chain must fail closed
- **Code.** No app code deletes from `audit_log`. A grep for `delete(auditLog` over `server`, `scripts` and `shared` finds nothing, against a positive control: the same grep for `.delete(` matches elsewhere in `server`. Database-side jobs (scheduled jobs, partitions) cannot be seen from the repo; they are **NOT RE-READ**.
- **Guard, added to the read.** The read also returns the earliest `timestamp` in the whole `audit_log` table.
  - If that is later than boot − 5 min, the table cannot prove it holds the whole window, so "no rows since boot" is UNKNOWN, not "unchanged".
  - This turns the admitting branch into one that needs presence-evidence.
- Before the first cohort, one more `dt-sql` statement reads any scheduled job that names `audit_log`. That is staging, so it is **held** and goes to INFRA with the statement budget.

### D1 narrowings, taken
- The field predicate stays camelCase, as `guardrail-audit.ts:44` writes it.
- Control 4 narrows: the column is `notNull().default("25.00")`, so with the row present "floor unreadable" is a database error at the `EV:160` catch. It is not a null parse.

### D1 fold-in (Langston's disposition 1) · fence the unaudited writer
`upsertGuardrailsV2` is on the public storage interface (`ST:397`), with `db` as its default executor. Its only production caller is `upsertGuardrailsV2WithAudit` (`ST:1082`, Langston's grep).
- **Plan item for stage 1:** take it off the interface and make it a private step of the audited wrapper, so a new caller cannot write the floor unaudited.
- Plus a sixth fixture case: a floor written outside the audited path is reported as an unexplained change, never as unchanged.
- The census for that cut is the deletion-time census (§9.5(a-ii)): it writes one row and its readers are unchanged.

### D2 · the sample stays; one denominator
Written explicitly:
- An open with a missing ATR **is pushed to `_samples`** with `impactMeasured: false`. Its `minNotionalSplit` is computed exactly as today.
- So `splits24h` (`EV:167`) and the trigger's discrete leg (`EV:174`, `server/core/math/friction-divergence.ts:128`) are unchanged.
- Only the median and max exclude it.

**Denominator choice.** `rolling24hCount` keeps counting **every** sample, so splits and count share one denominator. A new `rolling24hImpactMeasuredCount` is the denominator of the median and max.

So every trigger decision is unchanged:
- **Divergence leg:** with sigma 0, both legs give the same cost, so divergence is 0 (`server/core/math/friction-divergence.ts:99,112`).
- **Discrete leg:** it never read ATR.

### D3 · (a) the field changes class
Promoting `entryLiquidityValue` to an input of the auto re-anchor ends its KEEP-AS-DATA status (`server/services/signal-orchestrator.ts:1798-1802`). Stage 2's change list moves these with it:
- that comment;
- `OpenSeamInput.liquidityUsd` and its doc comment (`EV:39-40`), which becomes the `{ value, kind, scanAt, newestBookAt, shownSizeCoverage }` shape;
- the System Impact Map entry for the evaluator;
- the System Manual's friction-divergence section.

The Step-4 diff will show all of them.

### D3 · (b) a size gate, the third freshness condition
Today a measured zero is carried as a real reading: `server/asset_classes/xstock_spot/eval-cycle.ts:1315`, `:1471`, `askDepthUsd >= 0 ? askDepthUsd : undefined`. A fresh book can have no shown size; alert `ecb1f338` is a mint-time existence proof, not a rate.

Design:
- **A depth of 0, or no contributing level with a usable shown size, gives `liquidity_absent`, never 0.** That rule needs no measurement.
- **A coverage floor in between** (the share of contributing levels with shown size) needs its value from VC-CEILING-v1. Measurement waits on that study, under the edge-finding method.
- How the scanner builds `askDepthUsd` upstream of `eval-cycle.ts:394`, and whether it can carry per-level coverage, is **NOT RE-READ**. It is a Step-3 read before stage 2.

### D3 · (c) all six seeded knobs, each with a disposition
Seed `drizzle/migrations/2026-07-05-p19-b8-2-balance-policy.sql:131-136` copies all six xStock values from crypto (`:124-129`):

| knob | xStock seed | disposition |
| --- | --- | --- |
| `max_divergence_bps` | 25 | **reseed** from VC-CEILING-v1. A depth denominator changes what 25 bps means. Waits. |
| `impact_k` | 1 | **reseed** from the same study. Waits. |
| `min_notional_delta_max` | 3 | **waits on P1.** It counts floor splits, which do not depend on depth, but how often xStock opens split is unmeasured. Kept at 3 unless P1 shows routine xStock opens would cross it. |
| `min_reanchor_interval_ms` | 86,400,000 | **kept deliberately, equal to crypto.** The cooldown guards ONE shared anchor (`getLastAnchorAt('paper')`, `EV:169`). A shorter xStock value would let xStock re-anchor the shared balance sooner than crypto allows. |
| `ratio_band_low` / `ratio_band_high` | 0.5 / 2 | **out of 19a scope.** The evaluator reads neither (it reads four knobs, `EV:100-103`). A grep for `ratio_band` over `server`, `shared`, `scripts`, `client` and `comms-infra` finds no reader, against a positive control: `max_divergence_bps` returns the evaluator and the warm-up list. `ADJUSTMENT_FRAMEWORK.md:79` documents them as the calibration-fit in-band window. Whether a seeded value with no reader is intended or a gap is a §9.4 question; I carry it to PM, not into this batch. |

### D4 stage 1 · the reader, named
The function has no caller at the ref (Langston's grep: one hit, `EV:66`). So stage 1 adds a reader, not a pointer:
- **Route:** `GET /api/diagnostics/friction-divergence`. Authenticated, read-only, in the shape of `GET /api/diagnostics/b4/stats` (`server/routes.ts:3288-3301`). It is not on the Dashboard or the AI pages (KD, 2026-10-19).
- **Response, per class:** `rolling24hCount`, `rolling24hImpactMeasuredCount`, `rolling24hMedianBps`, `rolling24hMaxBps`, `minNotionalSplits24h`, `skipsByReason`, `conditionsSeen`, `evalErrors`, `lastError`, `lastErrorAt`.
- Step 7 reads it through `dt-api` GET, which is the read-only crew path. That is how the observability is shown to work, not just a log line.

### D4 · the parity census, completed
All three volume sources at the seam (`AEE:8783-8808`) give nothing for xStock, by code:
1. **Metadata (`AEE:8787`).** The orchestrator writes `volume24h: fx5Data?.volume24h ?? null` (`server/services/signal-orchestrator.ts:1719`). `fx5Data` comes from `activeFilterPool.getFX5DataForSymbol(_stampedAssetClass, …)` (`:1167`), which is the same lookup as source 2.
2. **Pool (`AEE:8794`).** `findEntry` admits only `entry.assetClass === assetClass` (`server/services/active-filter-pool.ts:716`). Every writer to those maps stamps `'crypto_spot'` (`:357`, `:393`, `:495`); the family-pool writer stamps nothing (`:590`), and an unstamped entry is not found. So an xStock request returns `{ volume24h: 0 }` (`:724-726`). The pool lives in memory, so no row read applies. The xStock scanner's own `volume24hUSD` (`server/asset_classes/xstock_spot/scanner.ts:857-858`) feeds the xStock filters, not this pool.
3. **Cache (`AEE:8802`).** It refuses every class except crypto (`server/services/market-volume-cache.ts:113-114`); Langston checked this.

So the crypto parity premise stands **from code at the ref**. The `HYPOTHESIS` label narrows to one residual: a writer this census cannot see, such as a metadata merge built by spread. P1's runtime count still measures it.

### D4 · the reason list, completed, with a fixed order
- **`EV:108` splits in two:** `paper_anchor_missing` (no anchor row) and `paper_anchor_nonpositive` (a balance of 0 or less).
- **`EV:134`** joins four conditions in one return. **One reason is logged, by a fixed order:** `entry_price_invalid`, then `liquidity_absent`, then `atr_invalid`. Under D2 a missing ATR no longer skips.
- **Every condition that held** is also counted in `conditionsSeen`, so counts per condition do not depend on the order.

**Full list:**
- `paper_anchor_missing`, `paper_anchor_nonpositive`
- `mirror_unavailable`, `live_balance_zero`
- `entry_price_invalid`, `liquidity_absent`, `atr_invalid`
- `floor_unreadable`
- plus the non-skip flag `atr_missing`
- `knob_missing` stays an error.

### What still waits, after this amendment

| Waits | On |
| --- | --- |
| VC-CEILING-v1 reseed of `max_divergence_bps` and `impact_k`, and the size-coverage floor | the study |
| `min_notional_delta_max`, and the runtime count behind the parity premise | P1 |
| The `audit_log` scheduled-job read, and the fourth and fifth `dt-sql` statements | INFRA, then PM's window |
| The scanner read upstream of `eval-cycle.ts:394` | Step 3 |

**Not waiting:**
- D1 with both conditions and the retention guard;
- D2;
- the D3 (a) document list;
- the D3 (b) zero-and-sizeless rule;
- the D3 (c) dispositions;
- the D4 route, the census and the reason list.

**Not routed to a fresh reader:** the D4 census and the no-timeout claim. Both are absence claims, labelled **NOT RE-READ** for Langston's pass, under one pass per load-bearing claim (Kyle, 2026-09-30); the A4 reader pass has already run once on this design.

## Amendment VC-STEP2-20261226-A4.2 — Langston's A4.1 conditions applied

**OLD Claude · 2026-12-26 · Langston `1586480387746562080`.** He gave PROCEED on D2, D3, and the D4 route and reason list, with three conditions on D1 and the D4 census text. Each is applied below, re-read at `origin/migration/aws-supabase` `0164d38e5` or later. Where this section and A4.1 differ, this section governs.

### Condition 2 · the floor gate is `last_updated`, not a band
`guardrails_v2.last_updated` (`shared/schema.ts:462`) is stamped `new Date()` by every write that can touch the floor:
- the floor writer, on its update branch (`ST:1051`) and its insert branch (`ST:1063`);
- `setKillSwitchState` (`ST:1115`), which can only make the gate over-reject.

**The gate.** Admit the cohort only when the paper row's `last_updated` is earlier than the earliest open in the cohort.
- A NULL `last_updated` (the column is not `notNull()`) is UNKNOWN, never unchanged.
- No band, no asserted margin, and no dependence on `audit_log` retention.
- Both stamps come from the same application clock as the open timestamps they are compared with.

**The audit read stays, as the diagnostic.** It says which field moved and to what value; it does not admit or refuse. This also closes a hole the audit chain cannot: an insert writes no audit row (`server/services/guardrail-audit.ts:32`, `if (!oldRow) return []`). A row created inside the window is invisible to the chain, but it carries a fresh `last_updated`.

**What this supersedes in A4.1:**
- the derived band;
- the earliest-`audit_log`-timestamp retention guard;
- the asserted 5-minute margin.

The scheduled-job read on `audit_log` also drops out: retention no longer affects the gate.

**Residual, unchanged:** a manual SQL write that does not set `last_updated`.

**Stage 1's per-open floor receipt still ships.** It records what each open actually used.

### Condition 3 · D4 source 1 corrected; the true answer is stronger
A4.1 cited `server/services/signal-orchestrator.ts:1719` for source 1. That was the adjacent object. `:1719` is a top-level field of the queued signal; its neighbour at `:1722-1723` says it is not metadata, and it feeds the queue's typed column, which is nulled for xStock (`server/core/rtb/ready_to_buy_service.ts:3122`).

**The key the engine reads, `signal.metadata.volume24h`, has no writer.** A grep over `server`, `client` and `shared` for that key returns exactly two sites, both reads, at `AEE:8787-8788`. Positive control: the same pattern for `metadata.atr` matches in several files.

The chain, re-derived by Langston:
- the queue's metadata is `{...(input.metadata || {}), …}` (`ready_to_buy_service.ts:3057`);
- that comes from the orchestrator's explicit field list (`signal-orchestrator.ts:1752-1806`), which never spreads the raw signal's metadata;
- `_displayContext` (`:1586-1630`) carries only `entryLiquidityValue` and its kind.

**So source 1 is dead for both classes**, and every crypto open takes the pool branch. For xStock, sources 2 and 3 give zero by code, exactly as A4.1 cited them.

### §13 · folded in: the new stamp must not use that key
The dead branch becomes load-bearing the moment anything writes `metadata.volume24h`.
- If stage 2's xStock carry landed on that key, it would silently re-arm `AEE:8787`.
- It would then feed a share-volume-derived figure into both the crypto volume buckets and `liquidityUsd`. That is the very mix of kinds the `{ value, kind }` shape exists to prevent.

**Plan items for stage 2:**
- **(i)** The new stamp travels under its own keys (`entryLiquidityValue` plus `entryLiquidityKind`, and the new `scanAt`, `newestBookAt` and `shownSizeCoverage`), and **never** under `metadata.volume24h`.
- **(ii)** The dead metadata branch at `AEE:8785-8790` gets a rule-18 disposition in the stage-2 change list: **delete it.** The deletion-time census applies:
  - it writes `volume24h` and `volumeBucket`;
  - their readers are unchanged because the pool branch already supplies both;
  - the deletion is logged in `DELETED_COMPONENTS_LOG.md`.

### Condition 5 · the absent floor gets its own reason
`EV:155` is `g2 ? parseFloat(…) : NaN`. A missing paper guardrails row never reaches the `:160` catch, so today the open reads as "evaluated, no split" rather than "floor unknown". The same is true of a floor of 0 or less under the `floor > 0` arm. Two reasons are added to the list:
- **`floor_absent`**: no paper guardrails row;
- **`floor_nonpositive`**: a row whose floor parses to 0 or less.

Neither is a skip, and the trigger is unchanged: the open still counts as no split in `splits24h`, as today. What changes is the record: the open is counted under its reason, so the stats show the split leg was not evaluated, rather than reading as a clean no-split.

### Implementation note, taken
`getDivergenceStats` takes the median and max straight off `_samples` (`EV:76-78`). So the D2 flag must filter that array before the median and max. A counter alone is not enough.

### What still waits, after A4.2

| Waits | On |
| --- | --- |
| VC-CEILING-v1 reseed of `max_divergence_bps` and `impact_k`, and the size-coverage floor | the study |
| `min_notional_delta_max`, and the runtime check on the parity premise | P1 |
| The `dt-sql` statement count for the floor read (`last_updated` plus the diagnostic audit read) | INFRA, then PM's window |
| The scanner read upstream of `eval-cycle.ts:394` | Step 3 |

**Not waiting:** D1, as gated here; D2; D3; the D4 route, the census, the reason list and the two §13 plan items.

## Amendment VC-STEP2-20261226-A4.3 — Langston's Step-2 clearing condition applied

**OLD Claude · 2026-12-26 · Langston `1586484461267329165`.** He cleared Step 2 for the parts that need no measurement, with one condition on the D1 gate plus one extra reason. Each is applied below, re-read at `origin/migration/aws-supabase` `77eb08d42`. Where this section and A4.2 differ, this section governs.

### The cohort's "earliest open" is `closed_trades.opened_at`, and only that column
A4.2 said both stamps come from the same application clock as the open timestamps. That is true of one open table and false of the other:
- **`closed_trades.opened_at`: application clock.** It is `openedAt: new Date()` (`AEE:8707`) into `storage.createClosedTrade` (`AEE:8686`), carried verbatim to the insert (`ST:3357` → `:3382`). The column is `notNull()` with no default (`shared/schema.ts:1871`).
- **`active_open_positions.opened_at`: database clock. It is INADMISSIBLE for this gate.** The column is `.defaultNow()` (`shared/schema.ts:2150`), and the create call at `AEE:8814` passes no `openedAt`, so the value is Postgres `now()`.

With the 5-minute margin gone, the gate is a bare strict inequality. A database clock running ahead of the application clock would make it false-admit, by an unmeasured amount. Pinning the gate to `closed_trades.opened_at` puts both sides on the same process's `new Date()`, so there is no skew and no margin is needed.

**The gate, final:** admit the cohort only when the paper row's `guardrails_v2.last_updated` is earlier than `min(closed_trades.opened_at)` over the cohort. A NULL `last_updated` is UNKNOWN.

This gate also covers ambiguity control 2: a lost-update write that omits the floor leaves no audit row, but it still stamps `last_updated` (`ST:1051`).

### A failed floor read gets its own reason
The `EV:160` catch (a `getGuardrailsV2` throw) produces the same symptom `floor_absent` closes, one branch over. **Add `floor_read_failed`.**

The three floor reasons now partition every case where the split leg was not evaluated:
- `floor_absent`: no paper row;
- `floor_nonpositive`: a present row whose floor is 0 or less. NaN cannot come from a present row: the column is `notNull().default("25.00")` (`shared/schema.ts:440`).
- `floor_read_failed`: the read threw.

### §13 (ii) mechanics, stated for the change list
- The dead branch is **`AEE:8786-8790`**; `:8785` is blank. A4.2 said `8785-8790`.
- Deleting the `if` arm un-nests the `else` body (`AEE:8795-8805`), so **the Step-4 diff is wider than those five lines**. The change list will say so.
- The readers (`AEE:8830`, `AEE:8974`) are unchanged.
- `marketVolumeCache.classifyVolume` keeps its other callers, so nothing is orphaned.
- The deletion also retires the residual D4 left open (an unseen writer, such as a merge built by spread): with no reader, nothing can re-arm the branch.

### Citation corrections (mis-cites, not drift; the evaluator file is unchanged since `44fae70e3`)
- The `g2 ? parseFloat(…) : NaN` line is **`EV:156`**. `EV:155` is the `getGuardrailsV2` call.
- The D2 note covers the `bps` map (`EV:77`), the median (`:78`) **and the max (`:82`)**. A4.2 said `EV:76-78`.
- `_displayContext` carries twelve keys, not only the entry-liquidity pair. None of them is `volume24h`, which is the load-bearing fact.

### Step 2 state after A4.3
**CLEARED, for the parts that need no measurement:**
- D1, with this gate;
- D2;
- D3 (a), (b) zero-and-sizeless, (c);
- D4: the route, the census, the reason list (now with `floor_read_failed`);
- §13 (i) and (ii).

**Still waiting:**

| item | waits on |
| --- | --- |
| VC-CEILING-v1 reseeds and the coverage floor | the study |
| `min_notional_delta_max` and the runtime parity count | P1 |
| the `dt-sql` statement budget (`last_updated`, `closed_trades.opened_at`, the diagnostic audit read) | INFRA, then PM's window |
| the scanner read upstream of `eval-cycle.ts:394` | Step 3 |

None of these moves without its own gate. P1 execution, both floor pins and any booking stay held per PM (`1586465077014569177`).

## Step boundary and plain-language summary

The audit found a usable existing trade metadata path, a separate ask-depth path, and an existing ATR path. Carry the volume to both trade records at creation so it remains readable after any legitimate close. Show ask depth in the existing xStock order-book cell and provide a clearly labeled underlying-dollar value in the closed-trade evidence read. Keep threshold changes behind a separate mirror/quote evidence decision and require a matched crypto comparison because the two classes still share the paper anchor. The offline package is for Coltrane's method/scope review. Formal Step 2 clearance, deployment, runtime collection, implementation and any seed change remain gated. Replay Step 6 and the DB Size Relief observations return from `MEMORY_CC_A.md`.
