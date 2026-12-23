# B-MECHANICS-AUDIT — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**First pass, part 1 · 2026-12-23 · owner CC-A (OLD Claude) · reviewer Langston.**
**Pin:** `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (scope r2 §4). Every code citation below is at the pin unless stated. The working copy used for every read and tool run is a clean detached checkout of the pin (`git status --porcelain` empty apart from a `node_modules` junction, which is ignored).
**Scope:** `Scope Files/B_MECHANICS_AUDIT_SCOPE.md` at `379e129ba` (r2 plus Langston's added OBJ-2 condition).
**Evidence folder:** `Batch Completion/B_MECHANICS_AUDIT_EVIDENCE/` at `43e024042`.

> **What this document is and is not.** It is the first pass of the code-reading legs at the pin (OBJ-1, OBJ-2, OBJ-4, OBJ-5), under the r2 withheld set: **no "designed and working" or "dead" verdict, every hop verdict provisional, no OBJ-3, no firing counts, no AMR flag-state read, and no class-1-vs-class-3 split for OBJ-2.** The leg tables are helper output: **leads**. This document says what was re-derived by me, what was not, and what part 2 and the freeze pass still owe. It is sent to Langston now so the method can be corrected before part 2 builds on it.

## PREVIOUSLY STATED vs NOW
- **PREVIOUSLY STATED (scope §2 OBJ-4):** "no prior catch audit exists that the inventory could find." **NOW:** still true for an audit; the catch census tool now exists (`catch-census.mjs`), and the pin's population is 3,767 sites repo-wide, 2,148 on the hop map. **REASON:** first measurement.
- **PREVIOUSLY STATED (scope §8, Langston's seed rows):** `signal-orchestrator.ts:1720-1721` is the `#530` site. **NOW:** at the pin that line is unrelated code; the pattern-lane catch is at `signal-orchestrator.ts:2746`, and it counts and logs (below). **REASON:** the code moved; re-cited with quoted text per r2 condition 6.
- **PREVIOUSLY STATED (scope §2 OBJ-5):** `ACTIVE_PATH_FLOW.md` §5 as the hop spine. **NOW:** §5 line numbers have drifted, and the trailing-exit timer it names as the exit driver only logs; the exit driver is the engine's monitoring interval (hop map §2). **REASON:** first re-read at the pin; `ACTIVE_PATH_FLOW.md` update is owed under OBJ-5.

## 1. Audit — what was read, how, and what it found

### 1.1 Entry points first, then the hop map
`HOP_MAP_PIN_8c8b46bf6.md` (helper; lead). Repo-wide over `server/` and `shared/`, tests excluded:
- **264 entry-point rows.** These are rows, not distinct drivers, since a boot call and the loop it starts both appear.

  | kind | rows |
  |---|---|
  | boot starts | 45 |
  | `setInterval` on or feeding the path | 51 |
  | `setInterval`, all others | 70 |
  | subscriptions | 18 |
  | `setTimeout` drivers | 12 |
  | cron or schedule | 12 |
  | scheduler-registry tasks | 37 |
  | operator and code routes | 19 |

  The 70 "other" `setInterval` sites are **classified by file name only**. Their bodies and start callers are not checked: a gap for part 2.
- **250 files on the active path** (34 UNSURE), plus 40 imported-but-unclassified (hop map §3b). The file list is `hopmap-files.txt`.
- **Nine components driven by two or more entry points** (hop map §1h). Each owes a mutual-exclusion check:
  - RTB promotion: three triggers plus a self re-invoke at `active-execution-engine.ts:7497`;
  - TCL watchdog start;
  - paper engine start and stop;
  - crypto WebSocket start;
  - Central Clock start: five callers;
  - the crypto price cache slot;
  - `rtb_signals` writes and deletes;
  - position close;
  - the legacy `TradingEngine`. This is already `#578`, Kyle-ruled legacy with its own removal batch. Cross-reference only.

### 1.2 OBJ-1 — gate census (`OBJ1_GATE_CENSUS_PIN.md`, helper; lead)
- **287 gate rows:**
  - by hop: A→B 48, B→D 42, D→E 56, E→E 18, E→E2 3, E→F 82, G 26, F→closed 12;
  - by class: 166 both classes, 50 crypto-only, 71 xStock-only;
  - by record status: 248 recorded, 35 unrecorded, 4 undocumented.
- **xStock is enumerated by path** (Langston's Step-1 addition). The xStock active signal is dispatched after the VTS-lane gates, so those gates sit upstream of every active xStock trade (`xstock_spot/active-dispatch.ts`).
- **The AMR `execution_entry` confidence leg (C2), re-derived by me at the pin.** All three lines Langston's July ruling rests on are present:
  - `amr-gates.ts:45` — `export type AmrGateSite = 'sqe_admission' | 'rtb_promotion' | 'execution_entry';`
  - `:129` — the FAVORABLE resume hazard comment;
  - `:164` — `if (input.confidence !== undefined && !meetsConfidenceFloorForClass(input.confidence, mode, input.assetClass)) {`

  So the July premise holds. `#522`'s "left open" clause is stale, and OBJ-1 corrects `#522`'s body (that edit is a governance write, done with the batch's next governance commit).
- **Limits stated by the helper, carried as part-2 gaps:**
  - "recorded" means only that an identifier appears in a governance document. It was not read for meaning.
  - Decision attributions are mechanical and were not followed to source.
  - Not enumerated: strategy and pattern detector conditions, sizer internals, trailing-controller internals, parts of the close path, and queue expiry, re-evaluation and clear callers.

### 1.3 OBJ-2 — hardcoded-value sweep (`OBJ2_HARDCODE_SWEEP_PIN.md`, helper; lead)
- **Counts:** class A (reads a database home; code property only, row existence withheld) 292 · class B (constant with a cited decision) 32 · class C (silent substitution) 75 · class D (unrecorded hardcode) 43. Most C and D sites sit in D→E (35 C, 23 D).
- **Re-derived by me at the pin:**
  - **Missing asset class read as crypto.** `active-execution-engine.ts:2698` has `(position.assetClass ?? 'crypto_spot') === 'crypto_spot'`, which chooses the pending-fill touch rule, and `:3374` uses the same default to filter the open-trade price-cache membership. Whether a position can reach either line with no class is a live question, withheld.
  - **Confidence floor fallback disagrees with its own default.** `signal-orchestrator.ts:2133` has `const orchFloor = fullRegimeConfig?.b67_5PostCompositionFloor ?? 0.4;`, while the regime config's own default is `b67_5PostCompositionFloor: 0.45` (`server/core/metrics/market-regime.ts:92`, comment at `:90`: *"raised from 0.4 to 0.45"*). Whether the `?? 0.4` ever fires is the class-1-vs-3 live read, withheld.
  - **AMR confidence `|| 0.5`.** `active-execution-engine.ts:9390` is still present. It is the known row named in scope OBJ-1.
- **Coverage gaps the helper declared (part 2):** routes, storage, schema, Kraken adapters, telemetry, archives, autonomy, the AMR and macro feeds, guardrails. **The AMR feeds and guardrails are decision-bearing, so part 2 must cover them.**

### 1.4 OBJ-4 — catch census and triage (`catch-census.mjs`, `catch-census-pin-hopmap.json`, `OBJ4_CATCH_TRIAGE_PIN.md`)
- **Instrument, proved before use:**
  - A fixture held one known case of each of the twelve site kinds plus one case that must not count. The tool found and classed 12 of 12 and correctly skipped the awaited stored promise.
  - **At the pin:** 3,767 sites repo-wide over 910 files; **2,148 on the 250 hop-map files.**
  - **134 hop-map files carry no site.** Five spot-checked (`tcl_watchdog.ts`, `central-clock.ts`, `tec-evaluator.ts`, `db.ts`, `exit-trigger.ts`): "catch" appears there only in comments, and their async functions carry no try.
- **Shapes on the hop map** (tool output; shapes, not verdicts):
  - try-catch: other 689 · log-only 336 · returns 142 · rethrows 74 · empty 56 · continues 14;
  - async callbacks: guarded 564 · unguarded 53;
  - void-call 75 · floating 32;
  - dot-catch: log-only 69 · empty 12 · returns 8 · other 8.
- **Triage (helper; heuristic, lead):**
  - 162 contract-throw candidates, chosen by keyword from 339 `throw` statements. 112 have an absorbing catch on at least one traced path; 50 have none found.
  - Decision-path catches: LOUD 41 · COUNTED 41 · LOG-ONLY 402 · SILENT 128. The classes come from a file-level text heuristic.
  - 107 void, floating, unguarded-async and allSettled sites remain unclassified.
  - **These counts are not yet findings.** Part 2 reads each absorbed contract throw end to end.
- **The four seed rows, re-cited at the pin with text (r2 condition 6):**
  1. **The `#530` pattern lane.** `signal-orchestrator.ts:2746` `} catch (err) {`. The handler marks every pattern evaluation `pattern_error` / `upstream_error` through `observeEntryGateEvaluation`, increments `patternEvalErrors`, and logs `[PATTERN_EVAL_ERROR]` at `:2755`. **Re-derived by me.** The count is printed in the cycle summary line at `:2761`; whether anything reads that line is a part-2 question.
  2. **The I8C resubscribe.** `kraken-websocket-adapter.ts:863` `void this.i8cResubscribeAllOpenPositions(work).then(() => {`; its catch logs at `:3496`. Helper; not re-derived.
  3. **The B3b queue drop.** `signal-orchestrator.ts:1793` `.catch(err => {` calls `recordQueueFailure` (`ready_to_buy_service.ts:588`), which increments `queueFailureCount` and logs `[RTB_QUEUE_DROP][CRITICAL]`.
     - The design comment at `:581` says the count is *"read via getQueueFailureStats(), exposed on health/diagnostics"*.
     - **Re-derived by me:** `git grep` over every tracked file at the pin finds `getQueueFailureStats` only at its declaration (`:603`), that comment, and documents. No code reads it.
     - `git log -S` shows three commits touching the name: introduction `d9b312780`, governance `fd05fe7b7`, and a pre-audit `5170f9f84`. So no reader was ever added and then removed.
     - **Status: candidate, under investigation, not a finding.** The `bug-investigation` read is owed before any disposition (§3, item P-1).
  4. **The open-position count.** `active-execution-engine.ts:9379-9382` eats the count fetch and runs the gate without a count, log-only. This is the B1 isolation condition: a row in the table, not a defect by default. Helper; not re-derived.

### 1.5 OBJ-5 — chain trace (`OBJ5_CHAIN_TRACE_PIN.md`, helper; lead; every hop PROVISIONAL)
- **Coverage:** crypto has 10 hop groups. xStock has its own front end (3 groups) plus its differences at the shared points.
- **Absent-input rows** (not exhaustive): crypto and shared code — 7 throw, 18 pass the absence on, 48 substitute, 39 refuse; xStock — 4 throw, 9 pass, 9 substitute, 17 refuse.
- **Substitutions on outcome-bearing fields** (row 100's test). Leads, each to be read in part 2 against its history:

  | field | substitution |
  |---|---|
  | entry price | maker limit `?? signal.entryPrice` |
  | exit price | a missing stop or target becomes ±`Infinity`; a flatten or outage booking with no bids books a reference price; short depth is extrapolated |
  | quantity | a partial book shrinks the position to the fill |
  | cost | entry fee and slippage fall back to the trade record |
  | labels | `signalType \|\| 'QUANT'`, and `strategyName \|\| 'unknown'` (event only) |

  **One lead re-derived and narrowed by me.** The xStock strategy alias is deliberate and documented in code: `xstock_spot/active-dispatch.ts:135` `const STRATEGY_ALIAS: Record<string, string> = { range_trade: 'range_trading' };`, explained at `:24` (*"alias the only mismatch … the type-union name"*). It is a recorded normalisation, not a substitution. The provenance read in part 2 confirms its decision before it is classed.
- **The xStock active dispatch carries no DI or `patternType`** (helper). This is a lead for the OBJ-3 frame and part 2.
- **P19-B6.5 H1–H18 at the pin:** 0 confirmed, 8 moved, 10 changed, 0 retired. Every hop of the June trace has moved or changed, which is why the June trace cannot be relied on.
- **Untraced (part 2):**
  - the crypto per-symbol catch around the DBS throw;
  - detector, filter and AMR internals;
  - the maker-pending paths;
  - live mode;
  - line numbers the helper marked `~`, which must be re-cited.

### 1.6 Six sources — which were read
| # | source | read in this pass |
|---|---|---|
| 1 | code at the pin | yes, by four helpers plus my re-derivations above |
| 2 | runtime logs and database | **no — withheld by r2 until the freeze** |
| 3 | System Impact Map | Step-1 read of the relevant layers (scope §3). The per-component deep read is owed in part 2 for each finding before disposition. |
| 4 | System Manual | the authority table and Part I–II chapters (scope §3). Same deep read owed. |
| 5 | batch reports and ledger | helpers followed comments to batch ids. Per-finding ledger search (§9.5(b-ii)) is owed before any finding is filed. |
| 6 | `bridge/canonical/` | not yet. Owed per finding older than the 2026-01/02 governance change. |

## 2. AUDIT AIDS RUN (KD-118)
- **`catch-census.mjs`** (new, this batch) at `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`: `node catch-census.mjs --root <pin checkout> --json catch-census-pin-all.json`, then filtered to `hopmap-files.txt`.
  - Printed header: `CATCH-CENSUS at 8c8b46bf6ca88ab29d0cc719d508b5a646192ded (910 files scanned): 3767 sites`.
  - Its "cannot see" lines are in the JSON (`cannot_see`) and quoted here:
    - JavaScript files and `scripts/` outside the TypeScript programs; tests excluded on purpose;
    - what a handler MEANS;
    - floating promises typed `any`;
    - promises stored and never observed;
    - library-internal swallows and EventEmitter `error` events with no listener.
- **`census.mjs --path <file>`**: run by the hop-map helper per file as an entry-point lead. Header lines are not captured in the hop map. **Re-run by me with recorded headers is owed in part 2** for every file a finding touches.
- **`code-refs.mjs`**: not run in this pass. Its role is per-symbol, at finding time.
- **`history.mjs`**: not run in this pass. It is owed per finding file before disposition.
- **The eight blind-spot lines:**
  1. Two value lists agreeing: the confidence floor default (0.45) against its fallback (0.4) is one compared pair (§1.3). The rest is owed in part 2.
  2. Literal copies of a list: `SQE_CANONICAL_GATES` against the gate census, owed in part 2.
  3. Properties and fields: the outcome-field substitutions (§1.5), owed in part 2.
  4. Sibling producers: the nine multi-driver components (§1.1), owed in part 2.
  5. What a site means: withheld (r2).
  6. Error paths: OBJ-4 is the error-path leg itself.
  7. A library's own behaviour: N/A this pass, no library claim made.
  8. Files outside the TypeScript programs: **`scripts/` is not scanned by any aid here** (stated, since the census output does not say it).

## 3. Implementation plan
Each item points back at the audit item it comes from.

| # | item | from |
|---|---|---|
| P-1 | **`bug-investigation` read of the B3b queue-drop counter with no reader**, before any disposition. If it is designed but never wired, the disposition is fold-in (C4 restore-design) as a numbered part. The fix is read at the branch head (r2 condition 5), with the GOVERNANCE_EXCEPTIONS open row in the same push. | §1.4 seed 3 |
| P-2 | **Part 2 of the first pass — fill the declared gaps:** OBJ-1 detector, sizer, trailing and close internals, queue expiry and clear callers; OBJ-2 AMR feeds, guardrails and the other skipped files; OBJ-4 an end-to-end read of each of the 112 absorbed contract throws, plus the 107 unclassified sites; OBJ-5 the untraced paths and `~` re-citations; the 70 name-classified `setInterval` sites. | §1.1–1.5 gaps |
| P-3 | **The nine mutual-exclusion checks.** Read in part 2; each gets a code-property row. Whether two drivers actually overlap at runtime waits for the freeze. | §1.1 |
| P-4 | **A re-derivation sample per leg table** before part 2 builds on it: at least ten rows per leg, chosen by a stated rule (every class-C and class-D row on hops E→F, G and F→closed; every UNRECORDED and UNDOCUMENTED gate; every absorbed contract throw on an outcome-bearing path). Corrections go back into the tables. | §1.2–1.5 |
| P-5 | **Governance writes in the next governance commit:** `#522` body correction (C2); `ACTIVE_PATH_FLOW.md` drift noted under OBJ-5. | §1.2, §1.5 |
| P-6 | **The freeze pass per scope §4 (a)–(e)**, then OBJ-3, firing counts, the AMR flag state, the class-1-vs-3 split and every verdict. | scope §4 |

**No observation window is read by this pass,** so no `DEPLOY_WINDOWS.jsonl` row is filed. The OBJ-3 frame and its window are written at the freeze.
**No code has changed in this batch yet.** The first code-bearing push (likely P-1) carries the GOVERNANCE_EXCEPTIONS open row covering the gap to the freeze (scope §8 C3, r2 condition 7).

## 4. Not re-read (load-bearing claims I did not route to a fresh reader)
- **NOT RE-READ:** every count in §1.1–1.5 that is not marked "re-derived by me". They are helper outputs and are re-derived in P-4 before they carry anything.
- **NOT RE-READ:** the 112-of-162 absorbed-throw figure. It is heuristic; P-2 reads each one.

## 5. Plain-language summary
The first pass mapped the trading path at one fixed version of the code: 250 files, and every timer or trigger that starts work on them. Four checks ran over those files: every gate that can stop or change a trade, every fixed or fallback number, every place an error can be caught, and the step-by-step chain. They produced long tables that are leads, not verdicts. The few rows I checked myself held up. One spot, where the SQE passes a signal but saving it to the ready-to-buy queue fails, has a counter that nothing ever reads; I am investigating it before calling it a fault. Next is part 2, which fills the gaps the first tables declared and spot-checks each table. Every "it works" or "it is dead" call waits until the other pre-restart work is live.
