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

- **PREVIOUSLY STATED (part 1, §1.4 seed 3):** no code reads `getQueueFailureStats`. **NOW:** no runtime code reads it; six lines in one unit test do. **REASON:** the part-1 grep excluded tests while claiming every tracked file (Langston r1, 3a).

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
     - **CORRECTED (Langston r1, 3a).** Part 1 said a `git grep` "over every tracked file" found no reader. That grep excluded `*.test.ts`, so the enumeration was wrong as written. **Re-derived at the pin, tests included:** the declaration (`:603`), the comment (`:581`), and **six reads in `server/tests/unit/b3b-landmine-rtb-drop-counter.test.ts` (`:14` comment, `:37`, `:39`, `:47`, `:53`, `:56`)**. **The honest claim: no RUNTIME reader; a unit-test fence does read it.** The fence Langston's B3b Q3 asked for exists. What is unwired is only the "exposed on health/diagnostics" half of the comment.
     - **Positive control (Langston's).** The sibling counter that B6.5c modelled on this pattern, `getPatternNoMatchDropStats` (`canonical-regime-strategy-map.ts:934`), returns production readers from the same instrument at the same pin: the import at `signal-orchestrator.ts:214` and the cycle summary line at `:2761`. So the instrument can see a runtime reader; for `getQueueFailureStats` there is none.
     - `git log -S` shows three commits touching the name: introduction `d9b312780`, governance `fd05fe7b7`, and a pre-audit `5170f9f84`. So no runtime reader was ever added and then removed.
     - **A second question for P-1.** `Change Lists/B_RTB_QUEUED_STATUS_SWEEP_STEP4_CHANGE_LIST.md:29` names *"`getQueueFailureStats()` count unchanged across the restart"* as that batch's **primary** Step-7 gate. With no runtime exposure, P-1 asks how that evidence was obtained before any disposition.
     - **P-1 read (history and intent, at the pin):**
       - **The design that was reviewed.** `Scope Files/P19_B3b_TRIAGE.md` §4 proposed making the catch *"LOUD (counter + distinct ERROR, not a quiet console.error that reads as normal)"*. §5 Q3 asked Langston to *"agree the `:678` catch becomes a loud surfaced failure?"*. His ruling, recorded at `PHASE_19_PLAN.md:395`, was *"Swallowing `.catch()` → **observable counter** (`recordQueueFailure`/`getQueueFailureStats`), not just a louder log (rules 10/11)."*
       - **The code states the intent twice.** `ready_to_buy_service.ts:581-582`: *"surfaced as a metric (read via getQueueFailureStats(), exposed on health/diagnostics)"*; and `:602`: *"Observable surface for health/diagnostics"*.
       - **What was built.** The counter, the loud `[RTB_QUEUE_DROP][CRITICAL] count=N` log line, and a unit-test fence. Nothing in the running system reads the count, so it is observable only through the log, which is exactly what the ruling said it must be more than.
       - **The sweep batch's gate.** `B-RTB-QUEUED-STATUS-SWEEP`'s Step-4 change list named the getter, *"count unchanged across the restart"*. That cannot be a before/after reading of one running total: the counter lives in memory (`:584`) and starts at 0 on every restart. Its Step-7 evidence (`STEP7_DEPLOY_162ae0537_2026-10-17.md:17,32`) and its completion report (`:19`) recorded `[RTB_QUEUE_DROP]` log lines instead, and the report stated that log silence *"carries little weight"*, resting on the insert control. **So that batch reported the instrument it actually used. Nothing there is owed.**
       - **What the count measures.** The catch wraps the whole `queueSQESignal` call, so a throw AFTER the upsert would also count. A signal the RTB refuses by returning `null` is not counted, since a refusal is not a drop. These are definitional notes for the OBJ-4 row, not findings.
     - **RULED (Langston r2, Discord `1585159708916846705`): RESTORE, folded in under C4.** His ruling named the getter, the code states the surface twice, and the getter already returns `{count, last}`, so only the call site is missing. **The carrier exists:** `apiRouter.get('/diagnostics/rtb-queue/stats', …)` at `routes.ts:9072` already imports `readyToBuyService` and returns a `stats` object (`:9078`). One additive field there. Not the main Dashboard or the AI pages. **The route-level fence is part of the restore:** a test asserts the field in that route's response. **EXTEND, which would go to PM then Kyle:** making the count act (an alert on non-zero, a threshold, a new endpoint, a panel). Not asked for, not proposed.
     - **Rule-24 outcome:** **outcome 1, designed behaviour never wired.** The reviewed design was an observable counter beyond the log, and its health/diagnostics surface was never built.
     - **Disposition, proposed:** **(1) fold into this batch as a numbered part**, under C4 *restore designed behaviour*: expose the count and the last failure on the existing health/diagnostics read. This is **subject to Langston ruling that it restores his Q3 design rather than extending it.** If it extends it, it goes to PM and then Kyle under C4. Built at the branch head per r2 condition 5, with the GOVERNANCE_EXCEPTIONS open row in the same push.
     - `REVIEWER: claim-only · "what other states of the world are consistent with the objects that settle this claim" · 10 alternatives; four moved the record (the TRIAGE intent, the second comment at :602, the in-memory reset, the counter's definition) · re-derived y (TRIAGE §4-§5, PHASE_19_PLAN:395, RTB :581/:584/:602 at the pin)`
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

  **One lead re-read by me, and left UNCLASSED (Langston r1, 3b).** `xstock_spot/active-dispatch.ts:135` `const STRATEGY_ALIAS: Record<string, string> = { range_trade: 'range_trading' };`, with a code comment at `:24` (*"alias the only mismatch … the type-union name"*). **HYPOTHESIS: a deliberate normalisation.** That rests on a code comment, which is not a decision record, so the row stays unclassed until the part-2 provenance read. *(Part 1 called it "a recorded normalisation, not a substitution". That was a classification the pass forbids, and it used "recorded" in a second sense. In this document "recorded" means only what §1.2 defines: an identifier appears in a governance document.)*
- **Two audit-record items from the OBJ-5 cache ruling** (Langston `1585678115433226324`; disposition 1, no new row). Both read at the pin `8c8b46bf6`:
  1. **The crypto DBS hard contract is enforced on MCE misses only.** The throw at `server/services/market-context-engine.ts:1299-1300` sits after the cache return at `:1270-1271`, and the cache key set at `:1266` (`assetSymbolKey(assetClass, symbol)`) omits the DBS. So a `crypto_spot` call with no DBS returns the cached context silently on a hit. Taxonomy outcome (2), as designed but unaddressed: no synthesized neutral reaches crypto, because a hit serves a real DBS from the fill. What is unaddressed is that a caller's contract violation goes undetected while the entry is unexpired. This is row 101m's swallowed-hard-contract leg; it is an audit record, not a fix here.
  2. **Some MCE writes happen on a miss only.** `directionalBiasStore.updatePair` (`:1524-1530`), the MCE telemetry and the pair-scan archive write (`:1534-1571`) run only on a miss. A hit therefore suppresses those writes, rather than changing a read. The path cards C2.8#2 and C2.8#3 now fork on the state of the fill and carry this in their R6.
  3. Two further notes on the same cache, from Langston `1585688034047696917` (disposition 1, no new row):
     - **The cache lifetime is a code constant, not a live setting.** It is 60 s (`server/types/market-context.ts:119`), set once at `market-context-engine.ts:296`. Neither construction site passes an override: `market-context-engine.ts:1912` through `initMarketContextEngine` (its only production caller, `autonomy-scheduler.ts:29`, passes no argument) and `:1921` through the lazy getter. The only production clear is `stop()` at `market-context-engine.ts:322`; the other, at `:1883`, throws outside tests. So a cache hit can carry a missing DBS forward for at most a minute after the fill. How often hits happen in production has not been measured.
     - **The VTS also fills this cache, and its miss lands in its own catch.** The VTS computeContext calls are `vts-runner.ts:1680` and `:5875` at the pin (`:1668`/`:5881` at `02e8ef7cf`). A crypto miss with no DBS throws at `market-context-engine.ts:1300` inside the `try` at `vts-runner.ts:5813`. The catch at `:6394-6396` logs one `console.warn` (`:6395`) and moves on to the next pair. This belongs to the untraced crypto per-symbol catch around the DBS throw (below).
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
- **Audit-aid limit (Langston `1585474454727819356`, relayed by PM, 2026-12-24).** `code-refs.mjs` and `census.mjs` list the destructure line of `const { fn } = await import(...)`, not the later call to `fn`, and their "cannot see" lists do not say so.
  - **Exposure here.**
    - `code-refs.mjs` was not run in this pass.
    - The `census.mjs --path` runs are entry-point leads only, and no claim here rests on one alone.
    - The OBJ-4 caller walk (`obj4_callwalk.mjs`) uses the same `findReferences`, but it follows a destructured binding to its calls (`followAlias`, header lines 13-22 and the alias branch near line 160). Its function-level control is exactly this shape: `restoreOpenTradeRecord` found `routes.ts:12481` through the destructure at `:12480`.
    - Under Langston's walk rules, a NO REFERENCES row also carries a textual sweep, and no UNREACHED claim rests on script silence.
  - **Owed in part 2.** A `git grep -n <symbol>` at the pin beside every symbol a finding rests on, with any call the tool missed listed.
- **`history.mjs`**: not run in this pass. It is owed per finding file before disposition.
- **The eight blind-spot lines:**
  1. Two value lists agreeing: the confidence floor default (0.45) against its fallback (0.4) is one compared pair (§1.3). The rest is owed in part 2.
  2. Literal copies of a list: `SQE_CANONICAL_GATES` against the gate census, owed in part 2.
  3. Properties and fields: the outcome-field substitutions (§1.5), owed in part 2.
  4. Sibling producers: the nine multi-driver components (§1.1), owed in part 2.
  5. What a site means: withheld (r2).
  6. Error paths: OBJ-4 is the error-path leg itself.
  7. A library's own behaviour: N/A this pass, no library claim made.
  8. Files outside the TypeScript programs: **`scripts/` is not scanned by any aid here** (stated, since the census output does not say it). **This is also a write-census gap under §9.5(a), not only a catch gap (Langston r1, 4).** OBJ-2 class A ("reads a database home", 292 rows) never says who writes that home. Langston measured at the pin: 19 `scripts/` files reference `module_constants`, and 8 of them on an INSERT, UPDATE, DELETE or ON CONFLICT line. They are one-shot seeds and rollbacks, not timers, so no entry point is missing. The write census is folded into P-2.

## 3. Implementation plan
Each item points back at the audit item it comes from.

| # | item | from |
|---|---|---|
| P-1 | **FIX, folded in (C4 restore, Langston r2):** add the queue-drop count and last failure (`getQueueFailureStats()`) as one additive field on `/diagnostics/rtb-queue/stats` (`routes.ts:9072`), plus a route-level test asserting the field. Read and built at the branch head (r2 condition 5), with the GOVERNANCE_EXCEPTIONS open row in the same push. The history read is done (§1.4 seed 3). | §1.4 seed 3 |
| P-2 | **Part 2 of the first pass — fill the declared gaps:**<br>• OBJ-1: detector, sizer, trailing and close internals; queue expiry and clear callers.<br>• OBJ-2: AMR feeds, guardrails and the other skipped files, plus **the `module_constants` write census over `scripts/` and the app**, so that each class-A row names who writes its home.<br>• OBJ-4: an end-to-end read of each of the 112 absorbed contract throws, plus the 107 unclassified sites.<br>• OBJ-5: the untraced paths and the `~` re-citations.<br>• The 70 name-classified `setInterval` sites. | §1.1–1.5 gaps, §2 line 8 |
| P-3 | **The nine mutual-exclusion checks.** Each of the nine gets a row stating, **before** any of them is deferred, one of two things:<br>• **code-sufficient** — the code alone settles the question (a lock, a single-flight guard, an in-flight flag, a mode gate, or the absence of any second start path); the verdict is given at the pin, provisionally;<br>• **waits for the freeze** — runtime overlap evidence is genuinely needed, with the reason the code cannot settle it.<br>No component defaults to "waits" (Langston r1, 1d). | §1.1 |
| P-4 | **A pre-registered re-derivation sample per leg, run before part 2 builds on the tables and before any part-1 count travels** (rules below). | §1.2–1.5 |
| P-5 | **Governance writes in the next governance commit:** `#522` body correction (C2); `ACTIVE_PATH_FLOW.md` drift noted under OBJ-5, including `:204`, which cites `ready_to_buy_service.ts:495` for both counter functions (at the pin they are `:588` and `:603`). | §1.2, §1.4, §1.5 |
| P-6 | **The freeze pass per scope §4 (a)–(e)**, then OBJ-3, firing counts, the AMR flag state, the class-1-vs-3 split and every verdict. **Carries (P-4 direction leg, Langston `1586342362248904725`):** X1.2#1 F5 and F6 at `scanner.ts:851`, both DOES-NOT-DECIDE at the pin and patched pin-scoped; at head the construct is gone (row 107) and the read sits in `pair-dbs.ts:30` before the sector check, so re-derive the fork premise, do not re-number it (`P4_DIRECTION_RESULT.md` §1, §10). **Carries (the deferred not-reached rewrites, Langston `1585708229558796392` Q2):** the 1,382 proof-form rewrites build to the sub-form rulings R1-R3 (`1585706258206433393`). **R1** (guard-arm terminates): the guard line stays the anchor, and the clause quotes the terminator's own text beside the guard loc. That reader-side half stands; the out-of-window half is discharged by construction (`1585716670234759249`). **R2** (throw stated on a call line): one callee-to-throw-site table at the freeze ref, with the callee key in each clause. A callee that does not resolve to a throw is a labelled HYPOTHESIS, not a cut. Every call site is checked for a `try`/`catch` between the call and the read. **R3** (same-line short-circuit, 10 at the pin): its own labelled sub-form, kept separate from head-contains. The trial output (`NR_MECH_TRIAL_OUT.txt`) orders the work and never supplies a verdict: every clause is re-read from the code (`1585707262045986928` condition (iii)). | scope §4 |

### 3.1 Conditions on the split (Langston r1, Discord `1585152991386931344`, PROCEED with four conditions)
- **(a) One pin.** Part 2 reads at the same pin, `8c8b46bf6`. If any part-2 read has to move, the commit delta is stated and the affected part-1 rows are re-run, so one table never holds two populations.
- **(b) No part-1 count travels** into a governance document or a message to Kyle until that leg's P-4 sample has run and passed. *(The Step-2 part-1 report to Kyle had already quoted several part-1 counts, labelled as leads, before this condition. None is repeated until P-4 clears it.)*
- **(c) P-1 waits** for the seed-3 correction, now made (§1.4).
- **(d) P-3** states sufficiency per component (row above).

### 3.2 P-4 — the sampling rule, pre-registered before any sample is drawn
**Why it was rewritten (Langston r1, 2):**
- Every stratum in the first version drew only from rows the helper had FLAGGED, so it could not find a false negative.
- It sampled OBJ-2 away from D→E, its densest hop.
- OBJ-5 had no rule at all.
- There was no acceptance threshold.
- Its OBJ-4 rule was the same work as P-2.

**Selection.** Within each stratum, rows are taken systematically in file order: every k-th row starting from the first, where k = floor(stratum size ÷ target). A stratum at or under its target is read in full.

| leg | stratum | target |
|---|---|---|
| OBJ-1 | **CLEARED: the 248 "recorded" rows** — re-read the cited governance text for MEANING: does it record THIS gate's decision, or only mention the identifier? | 15 |
| OBJ-1 | flagged: the 35 unrecorded + 4 undocumented | 10 |
| OBJ-1 | **false-negative probe:** one detector file and one close-path file, read by hand for any gate the census missed | 2 files |
| OBJ-2 | **D→E class C and D rows** (58) | 12 |
| OBJ-2 | **CLEARED: class A** (292) — confirm the site really reads a database home and does not fall back silently | 10 |
| OBJ-2 | class B (32) — confirm a decision is really cited | 5 |
| OBJ-2 | C and D on every other hop | 8 |
| OBJ-4 | **CLEARED: the 50 contract throws with no absorbing catch found** — walk the callers by hand | 10 |
| OBJ-4 | **UNREACHED: the ~177 `throw` statements the keyword filter did not select** — is each a contract throw the filter missed? | 10 |
| OBJ-4 | **the triage classes, independently of P-2:** LOUD, COUNTED, LOG-ONLY and SILENT re-classed by hand from the handler body, never from the file-level heuristic | 3 per class, 12 in all |
| OBJ-5 | **all hop rows, both classes,** systematic | 12 |
| OBJ-5 | every outcome-field substitution row (§1.5 table) | all |

**What counts as an error:** a row whose citation does not resolve at the pin; whose class, record status or absent-input behaviour is wrong on re-reading; or, in a cleared, unreached or false-negative stratum, any missed gate, throw, substitution or wrongly cleared row.

**Acceptance, per stratum, fixed now:**

| errors found | result |
|---|---|
| 0 | the stratum stands |
| 1 | the row is patched and the stratum is widened to twice its target. One further error at the widened size counts as "2 or more" below. |
| 2 or more at the original size, or any further error at the widened size | **that stratum is re-run in full, by a method other than the original helper's.** Its counts may not be quoted until then. |

**STANDING (Langston r4, Discord `1585169721752289314`):** a change to an error definition after a failing sample is admissible ONLY IF re-scoring that failing sample under the new definition leaves the failure standing. The thresholds (0 / 1-widen / 2+-re-run) do not move.

**Recording.** Each sample is recorded in the evidence folder as `P4_SAMPLE_<leg>.md`, listing every row drawn, its verdict, and the re-read citation. Any load-bearing claim inside it that I do not route to a fresh reader is labelled `NOT RE-READ`.

### 3.3 P-4 results — the rule as registered, applied (2026-12-23)
Every sample file names the acceptance row that fired for each stratum, zeros included (Langston r1 carry). Each was drawn by a reader other than the original helper. Files: `P4_SAMPLE_OBJ1.md`, `P4_SAMPLE_OBJ2.md`, `P4_SAMPLE_OBJ4.md`, `P4_SAMPLE_OBJ5.md`.

| leg | stratum | drawn | errors | row fired | result |
|---|---|---|---|---|---|
| OBJ-1 | cleared ("recorded", 248) | 15 | 9 | 2 or more | **re-run in full** |
| OBJ-1 | flagged (39) | 10 | 7 | 2 or more | **re-run in full** |
| OBJ-1 | false-negative probe (a tripwire, not a coverage measure — Langston r1) | 2 files | 8 missed gates | 2 or more | **re-run in full** |
| OBJ-2 | D→E C/D (58, size unverified) | 12 | 0 on citation, class, record status and absent-input, as rows; 5 of the 12 are not D→E | none: the draw did not sample its registered stratum | **nothing about D→E stands.** Re-drawn at a k computed from the corrected population after the hop re-run (Langston r2). `P4_SAMPLE_OBJ2.md:100`'s "5 errors → re-run in full" and this cell now agree that nothing stands. |
| OBJ-2 | class A (292) | 10 | 0 in sample; 12 found outside it | see note | **re-run in full** |
| OBJ-2 | class B (32) | 5 + 5 | 1 (B019) | 1, widened, no further error | stands, B019 patched |
| OBJ-2 | other-hop C/D | 8 + 8 | 1 (D033, hop) | 1, widened, no further error | stands, D033 patched |
| OBJ-4 | cleared (50 throws, no absorber found) | 10 | 2 | 2 or more | **re-run in full** |
| OBJ-4 | unreached (177 throws) | 10 | 6 | 2 or more | **re-run in full** |
| OBJ-4 | LOUD | 3 | 3 | 2 or more | **re-run in full** |
| OBJ-4 | COUNTED / LOG-ONLY / SILENT | 3 each | 0 | 0 | stand |
| OBJ-5 | hop rows (151) | 12 + 12 | 2 (X4.5 range; C9.1 omits the refusal arm when no earlier good list exists, `active-execution-engine.ts:3271-3273`, `:3330`) | 1, widened, then a further error | **re-run in full** |
| OBJ-5 | outcome substitutions (8) | 8, full | 1 (C10.9 also writes the TRADE_OUTCOME capture `:6330` and the paper-trade audit record `:6682`) | 1; widening impossible, read in full | patched |

**Two rulings made by me on the samples, recorded so they can be checked:**
- **C9.1 counts as an error (Langston agreed, r2 2(a)).** It is a three-arm absence: `:3270` rethrows a non-connection error; `:3271-3273` logs and returns `null` when no earlier good list exists, and `:3330` ends the cycle **with no held position checked**; only `:3275` substitutes. "SUBSTITUTES" says exits run against a stale list; the omitted arm says they do not run at all. Wrong, not incomplete. **Forward-binding on `OBJ5_RERUN_PIN.md`: each behaviour is a SET of arms, each with its predicate.** C5.8 is re-read to the same standard.
- **The OBJ-2 hop column.** The registered error definition lists citation, class, record status and absent-input behaviour, **not hop**, and it is not re-scored after the fact; hop is added to the definition forward-only. **But the stratum is DEFINED by hop:** 5 of 12 drawn rows (C013, C037, C041, C045, D013) are B→D, so its population of 58 and its k are unverified and the draw did not sample D→E at all. **Nothing about D→E stands, and the §1.3 density sentence ("most C and D sit in D→E") may not travel** (Langston r2, 2(b)). The stratum is re-drawn after the hop re-run.
- **Class A.** 0 errors in the sample, but the sampler found 12 rows outside it with a silent fallback (A199, A203, A224, A226, A227, A230, A234, A270–A274). A known error in the population is an error in the table whether or not the draw hit it, so class A is re-run in full.

**Re-runs in flight (each by a method other than the original helper's, all at the pin):** `OBJ1_RERUN_PIN.md` (file-by-file gate read; record status by meaning) · `OBJ2_RERUN_PIN.md` (class A per site, plus the hop column for every B/C/D row) · `OBJ4_RERUN_CLEARED_LOUD_PIN.md` (caller walk with the type-aware search; handler bodies) · `OBJ4_RERUN_UNREACHED_PIN.md` (every throw read) · `OBJ5_RERUN_PIN.md` (every row re-traced arm by arm).
**One hop derivation, consumed by all three legs (Langston r2 rider).** OBJ-1, OBJ-2 and OBJ-5 each carry a hop column, and the re-runs assign hops independently. Before any by-hop figure is used, the three columns are reconciled to ONE file-and-function → hop table, `HOP_ASSIGN_PIN.md`, derived once from the hop map and callers. A disagreement goes back to that table, not to whichever leg is being read.
**Caller reachability (rider).** The OBJ-2 re-run adds a reached / unreached cell per site. `getRegimeMinConfidence` has no non-test caller in `server/` (`P4_SAMPLE_OBJ2.md:17`), so C013's fallback is unreached: same class, different disposition.

**Re-runs landed (2026-12-23), all LEADS until each passes its own P-4 sample:** `OBJ1_RERUN_PIN.md` (469 gates; 99 of the original 287 unchanged, 186 corrected, 2 not found, 184 new; text search only, code screened by script, so not the file-by-file read briefed) · `OBJ2_RERUN_PIN.md` (class A: 223 confirmed, 51 re-classed C, plus 18 that neither substitute nor refuse; 68 of 150 hops corrected; 32 of 442 sites unreached) · `OBJ4_RERUN_CLEARED_LOUD_PIN.md` (47 of 91 rows changed; of the 41 LOUD, 33 are log-only) · `OBJ4_RERUN_UNREACHED_PIN.md` (177 throws: 96 contract, of which 26 not absorbed and 1 unsettled) · `OBJ5_RERUN_PIN.md` (54 of 151 corrected, 22 new).
**Langston r3 (Discord `1585168261136384172`), recorded:** (1) **the OBJ-1 re-run does NOT discharge its acceptance row** — §3.2 required a method other than the original's, and a script screen over text search is the original's. It cannot decide the cleared stratum (a MEANING read of the cited text), and the probe's 8 hand-found misses make its "184 new" a floor from the instrument that missed them. **No P-4 sample is drawn on it** (a pass would launder the method). It is redone file by file as briefed, AFTER the method ruling below (whose label clause reaches it). Its 469 / 186 / 184 stay unquotable. (2) **The OBJ-4 unreached re-run is a clean lead** (reading every throw is not the keyword filter): sampled on its 96 contract throws (`P4_SAMPLE_OBJ4_UNREACHED.md`); its **26 not absorbed travel with the 1 unsettled** (row 150) attached. Disposition: fold into the work in hand.
**The OBJ-4 unreached sample FAILED** (P4_SAMPLE_OBJ4_UNREACHED.md: contract 4 errors in 12, 2 or more; other 0 in 6, stands). The errors are caller-walk completeness (a missed server caller at routes.ts:12477; a cited catch on a chain with no caller; a cited entry point that is not one) and one catch described as alerting that only logs (vts-runner.ts:4238-4240). Row 150 stays unsettled. Its 26 not absorbed are unquotable; it joins the method ruling below rather than a third run.
**The OBJ-5 re-run FAILED its own sample** (`P4_SAMPLE_OBJ5_RERUN.md`: all-rows 8 errors in 13, NEW rows 2 in 6; hop counted). Four of the eight are incomplete sink lists, two are missing arms, three are SAME/CORRECTED labels. **No third whole-table run is launched:** the sink definition has no stopping depth, so the same method measures the same base rate. A bounded sink definition, a chunked double-read method, and the label's removal from the error definition are put to Langston for a ruling BEFORE any further run, and would apply to all four legs.

**Langston r4 — the method ruling (Discord `1585169721752289314`), recorded in full; it governs every further run.**
- **(a) OBJ-5 ONLY: bounded sinks, APPROVED with an amendment.** A sink is (i) a durable write (database record, file, emitted event) or (ii) a decision input (a value reaching a gate, sizing, ranking or exit comparison). Each path is traced to its FIRST sink and stops there, but **every path is enumerated**. **"Contained" is an asserted absence:** it needs the value traced to termination on every path (dropped, overwritten, out of scope), with the terminating site cited; a two-level search cannot assert it. Admissibility test passed: Langston re-scored X2.8 (`eval-cycle.ts:714-717`, written at `:1270` and `:1355`) and C2.6 (`market-context-engine.ts:1524-1529`, DBS weight; `:1582` durable) under the bound, and both still fail. **(a) is not ported to OBJ-1, OBJ-2 or OBJ-4**, whose error axes are record status, DB home and class, and handler class.
- **(b) All four legs: SAME/CORRECTED leaves the error definition; NEW-vs-not and DUPLICATE stay graded.** NEW defines a stratum and is the coverage measure (it is the audit's deliverable); a duplicate inflates the population, k and every rate. **Consequence: every delta count is UNGRADEABLE and travels nowhere** (not to a governance document, not to Kyle): `54 of 151 corrected` (OBJ-5), `186 corrected` (OBJ-1), `47 of 91 changed` (OBJ-4), `68 of 150 hops corrected` (OBJ-2). Each re-run's product is its TABLE; the only delta figures that survive are NEW and NOT FOUND. Forward-only, not re-scored.
- **(c) All four legs: chunked double-read, APPROVED with three conditions.** Chunks of about 20 rows. (1) The second reader works from the SITE, not the row: given path:line and the expression, it enumerates independently, THEN diffs against the first reader's row (reading the row and asking whether it looks right is the gloss failure, #452). (2) Neither reader of a chunk draws or scores its P-4 sample; the assembled table is sampled by a third reader under §3.2, thresholds unchanged. (3) I settle every disagreement at the code and record it with the losing reading kept VERBATIM. Why this differs from "re-run harder": the two OBJ-5 readers missed DIFFERENT downstream writes, so their errors are not fully correlated. If this materially moves row 101m against the pre-restart sequence, that is a timing call for Kyle through PM, not a second approval of the method.
- **(d) OBJ-1 re-enters under (c).** `OBJ1_RERUN_PIN.md` states its own method as text search only, not a line-by-line read, with one reader on truncated excerpts; it is not a satisfying re-run, and no sample is drawn on it.
- **P-1 Step 4: PROCEED** at `205697399` with one required change (the payload carries the count's process-wide, all-modes scope; `last.at` as ISO) and one recommended (fence the write-side caller, `signal-orchestrator.ts:1795`), both done in the follow-up commit. The dual-instance concern is discharged and recorded so it is not re-opened: `scripts/build-server.mjs:13` bundles with no splitting, so the route's dynamic import and the orchestrator's static import resolve to one `ReadyToBuyService` instance.
**Langston r5 (Discord `1585170799621570571`) on the OBJ-4 unreached sample, recorded.** He re-derived three of the four errors (row 168: `routes.ts:12477` to `storage.ts:4198`, ABSORBED holds; row 160: log-only at `vts-runner.ts:4238-4240`; row 150's three separate `TelemetryAggregatorService` constructions, `asset-class-instances.ts:143-186`). (c) extends to OBJ-4. **The caller walk gets its own terminator, not a depth:** walk UP until (a) an entry point, or (b) no reference anywhere in the repo, tests included. Case (b) is recorded `UNREACHED-ASSERTED`, with the search string and corpus named, never as a verdict: this sample measured the caller search missing a caller (row 168), so "no caller found" is uncontrolled. Rows 10 and 52 are not scoreable until that control exists; row 52 scores as a citation error, ABSORBED standing. **Dependency I own:** a walk may not terminate on any of the 70 entry-point rows §1.1 classes by file name only; those bodies and start-callers are read first. Row 160 is read, not sampled (the alert-action population is rows 38 and 160). Row 150 is the terminator's first instance.
**The hop table (r2 rider) failed its own sample, and its method narrows (2026-12-23).** `HOP_ASSIGN_PIN.md` (2,017 rows over 290 files, every active-path file; callers matched by name and mostly not opened) was sampled in `P4_SAMPLE_HOP_ASSIGN.md`: assigned stratum 3 errors in 13 (one wrong hop, one cited caller absent, one citing only an import), 2 or more; UNSURE stratum 0 in 13, stands. It is a LEAD and assigns nothing. **Method from here:** the table is rebuilt over only the FUNCTIONS the four legs' sites sit in (each chunk reader records the enclosing function), each function's hop traced by caller and double-read under (c), then sampled. A leg's hop column is filled from that table alone. Population: the distinct functions cited, not every file; files no leg cites need no hop.

**OBJ-5 under (c) — assembled, sampled, and the RULED stratum fails (2026-12-23).** Nine chunks, two readers each, every disagreement settled at the code with the losing reading kept verbatim (`OBJ5_CHUNKS/OBJ5_C01..C09_SETTLED.md`); `OBJ5_ASSEMBLED_INDEX.md` holds 173 sites, AGREE 50 · RULED 123 · UNSETTLED 0. A third reader sampled the assembled table under §3.2 (`P4_SAMPLE_OBJ5_DOUBLE_READ.md`): **AGREE stratum 0 errors in 10, stands. RULED stratum 1 error in 12 (X1.5), patched and widened by 10; the widening found 2 more (C4.8, C9.1), so RULED is re-run in full by a different method** (§3.2 row 3). All three re-derived by me at the pin and patched into the record. They share one shape: an effect carried past the first place BOTH readers looked (a throw from an upstream read abandoning the whole cycle; later throwers in the same unguarded stretch; later reads of the same flag). A double-read whose disagreements are settled cannot catch what both readers miss, so a third free reading measures the same blind spot. **A method for the RULED re-run is put to Langston before it starts** (`Langston Design Asks/B_MECHANICS_AUDIT_OBJ5_METHOD_r1.md`). OBJ-5 counts stay unquotable until it lands and passes its own sample. `HOP_FUNCTIONS_OBJ5.md` (75 distinct enclosing functions, each located by a definition read at the pin) is the hop table's OBJ-5 input; a re-run that moves a site rebuilds it.

**OBJ-4 r5 prerequisite done: the 70 name-only entry rows are read** (`OBJ4_NAME_ONLY_ROWS_READ.md`, `_READ_B.md`, settled in `OBJ4_NAME_ONLY_ROWS_SETTLED.md`): started 60, UNREACHED-ASSERTED 10, each with its search string and corpus. These feed the OBJ-4 caller walks' terminator.

**Langston on the compiler-built caller walk (Discord `1585194203175190552`), recorded; it binds every OBJ-4 walk.** The list `obj4_callwalk.mjs` produces (TypeScript `LanguageService.findReferences`, the same file set as `code-refs.mjs`) is admitted as a UNION input supplied SECOND. (1) Each reader enumerates callers independently first, then diffs both ways against the script; the reader-only tally is reported as the script's reach. (2) A positive control is required before any use. (3) UNREACHED-ASSERTED never rests on script silence alone. (4) The third reader does not get the script list. (5) The script's reach is stated as a named, falsifiable limit. (6) LOUD rows whose class rests on a rethrow walk are labelled "walked by reader search alone" and re-walked once the control passes. **Control PASSED at function level (2026-12-23):** on `restoreOpenTradeRecord` the walk returns `routes.ts:12481` through the destructured import at `:12480`, inside the handler registered at `:12477` — the caller the failed unreached sample had missed — plus `scripts/restore-trade-record.ts:38`. Limits and stop labels: posted to Langston `1585201059532640277`, held in the script header. **OBJ-4 LOUD under (c), settled:** `OBJ4_CHUNKS/OBJ4_L1_SETTLED.md` and `OBJ4_L2_SETTLED.md`, 41 rows, AGREE 40, RULED 1 (L29, on brief rule (b): the walk stops at a handler that does not rethrow, so a return value's consequence is an other effect); moved by a later Langston ruling 4 (L33, L34 and L36 by `1585231530907799643`, L10 by `1585304501135483021`). The verdict counts record the two blind readers only; a ruling that moves a row's class is carried in its class cell and counted separately (rule stated in both SETTLED files). 23 rows are labelled "walked by reader search alone"; their re-walk against the script is running.

**Langston on the caller-walk control (Discord, 07:47Z, reply to `1585201059532640277`), recorded.** Control ACCEPTED for the mechanism it exercises only. Before CLEARED / UNREACHED CONTRACT run under (c): (1) two more controls, a method reached through a typed receiver (expect found) and one reached only through an interface or `any` receiver (expect NOT found, a negative control), and each limit class is a hypothesis until shown; (2) the file set is published as a measured list with the Program's file count; repo-root `scripts/` is outside it (`server/scripts/` is inside); (3) every `NO REFERENCES` row carries an automatic textual sweep of the excluded set for the function's name, emitted per row. Also publish the `FINDREFS-ERROR` and `ANONYMOUS` counts, and note that a `SEEN` pointer means the path was expanded under another parent. The 23-row re-walk is the verdict-level control: report it blind, disagreements enumerated, against the readers' pre-script enumerations (the reader A/B files, written before any script list existed).

**Langston on the OBJ-5 checklist method r1 (Discord `1585202838101819475`), recorded.** He re-derived C4.8, C9.1 and X1.5 at `cdd9cc45fe` (X1.5's deciding line is `scanner.ts:636`, the awaited `db.execute`, not `:643`). **Q1 ADMISSIBLE**, four conditions: (1) a positive control on the three sites before the run, all four items listing their known line (R1 `scanner.ts:636`; R2 `ready_to_buy_service.ts:3106` and `:3112`; R3 `signal-orchestrator.ts:1793`; R4 the `:4434`/`:4504` reads of `outage`), plus a negative control that tells "enumerated: none to function boundary" from "could not enumerate"; (2) no item takes N/A; (3) R4 splits into R4a (intra-function) and R4b (find-all-references on the assigned `this.` property), or the count of RULED sites assigning a `this.` field is reported; (4) the §3.2 sample's error definition covers a wrong or shallow answer to a listed item. **One sha**, asserted by the script and stamped on every checklist. **Q2:** one reader plus a second-reader subset drawn over ITEMS, not sites; a breaching item class re-runs alone; the second reader re-derives from the site. **Q3:** add **R5** (every `return`/`throw`/`continue`/`break` reachable from the site, plus fallthrough; one arm per exit) and **R6** (per arm, is the sink observable: row / counter / log / nothing). The OBJ-5 re-run starts once the script's control output is in the evidence folder.

**Langston on the log-only counter (Discord `1585231530907799643`), recorded.** COUNTED requires a reader that consumes the counter's VALUE as data (a response payload, a decision, a persisted row, an alert threshold); a console or log line is not a reader. Grounds: the brief's LOG-ONLY already classes by terminus; L29 follows a return value to its consequence; this batch's own P-1 remedy gave a counter a route reader. Applied: L33, L34 → COUNTED-NO-READER; L36 → LOG-ONLY (a pure rethrow takes the downstream terminus, all logs; its terminus is a structured JSON evidence stream on stdout); L08, L31 stand. The rule does not cascade: L10, L11 (`getSummary`, `routes.ts:8683`/`:12134`, `i1-rtb-diagnostics-service.ts:155`), L12 (`routes.ts:18002` response body) and L24 keep COUNTED. **(L10 withdrawn from this list by Langston's condition-4 ruling `1585304501135483021`: L10 is COUNTED-NO-READER; see the condition-4 record below and row L10 in `OBJ4_L1_SETTLED.md`.)** Not a post-sample redefinition (reader A named both readings first, `OBJ4_L2_READER_A.md:32`). Folded as disposition 1: every COUNTED row in a stratum carries a named value-reader with `path:line` or is re-classed (`OBJ4_L2_SETTLED.md`, last paragraph). The third-reader sample on the LOUD leg (`OBJ4_THIRD_READER_SAMPLE.md` + `_WIDEN.md`): record errors 0 in 20 AGREE rows plus L29; it stands.

**Langston on condition 4 (Discord `1585304501135483021`), recorded.** He re-derived the enumeration (`OBJ4_CHUNKS/OBJ4_L_COUNTER_ENUMERATION.md`, all 41 L rows, set check A 7 + B 2 + C 8 + D 7 + E 17 = 41) at the pin and discharged condition 4. Three rulings: (1) **L10 → COUNTED-NO-READER; nothing else moves.** The L10 exception in `1585231530907799643` is withdrawn: L10's counted path is a return-value consequence (`venue-validate.ts:152-156` returns, `active-execution-engine.ts:8203-8206` counts), L38's shape, and following return values forward would reopen L29, L38, L35, L40 and L32, which brief rule (b) exists to stop. (2) **COUNTED-NO-READER and LOG-ONLY do not rank:** the first is a subtype of the no-value-reader grade; the sub-label describes the row's own handler body; a pure rethrow takes its termini's grade. L36 stays LOG-ONLY, L33 and L34 stay COUNTED-NO-READER. Sentence added to the LOUD definitions (`OBJ4_RERUN_CLEARED_LOUD_PIN.md:9`). (3) **Group D does not move:** a value-reader takes the value out of the mechanism that maintains it; `job.retryCount` (`operation-queue.ts:100`, `:164-165`) is also bounded at 1, a latch. The alert-threshold item stays (L21, L23). "Reader" has two tests in this record, reach (`:93`) and class (`:272`); the clarifying sentence is in the same definitions line.

**Finding P-1b, recorded beside P-1 (Langston `1585304501135483021`, folded into the work in hand).** `getDivergenceStats` (`friction-divergence-evaluator.ts:66`, documented at `:65` as observability for diagnostics and the B8.3 dashboard row) has no caller: its only reference in the repo at the pin is its declaration. Rule-24 outcome 1, designed and never wired, the same shape as P-1's `getQueueFailureStats` but without a test fence. ⛔ **Recorded, not proposed:** wiring a dashboard row is dashboard-only work, off-limits under Kyle's 2026-10-19 item 1.

**Until each re-run lands, the part-1 counts for those strata are unquotable** (§3.1(b)). Each re-run is itself sampled under §3.2 before its counts travel.

**No observation window is read by this pass,** so no `DEPLOY_WINDOWS.jsonl` row is filed. The OBJ-3 frame and its window are written at the freeze.
**No code has changed in this batch yet.** The first code-bearing push (likely P-1) carries the GOVERNANCE_EXCEPTIONS open row covering the gap to the freeze (scope §8 C3, r2 condition 7).

### 3.4 Step 2 first pass — CLOSED (Langston `1586383549391708293`, 2026-12-26)
Ruled at `b6cd568eb` (record) and `8c8b46bf6` (code), against the close criterion in `1585708229558796392`: the ~84 read plus the Q-C, Q-X and Q-L passes landed.
- **The ~84, re-derived by Langston at the pin.** 49 hand-read (`OBJ5_CHECKLIST/ruled/rerun/HAND_READ_49.md`: 38 head-outside + 11 other, 49 of 49 hold; census 57, 8 re-anchored at `75b5dda5e`, the N2#1 rows to `fx5-scanner.ts:782`). The 16 mixed-form rows by path_check membership (hole 87, raw 135, substituted 146, typed negative 89). **RULED ON REPORTED FACT, no PROCEED on that leg:** X2.3#1's clearance via `f<T>(` acceptance, which he did not exercise.
- **The path-check figure is pc86, not pc73** (`PATH_CHECK_PIN.txt`; pc73 is a history line in its header): `cards 218 · exits 1666 · failures 0`. **The failure count is of the checked sets and the membership checks, not of a full pass.** Denominators: cell-level not-reached clauses 1,649, of which 1,472 checked lexically; listed and NOT checked 177 = other-function 23 (12 state a throw a caller catch could take) + off-path 50 + call-throw whose callee does not resolve 104; interposition not checked cross-file 6. Control (e)/(e2) fires on both arms (`if (a) { if (b) return; log(); }` gives no arm terminator and FAILs through `nr_mech`); his open condition, discharged on measurement.
- **The Q legs** (Q-C, Q-X, Q-L) PROCEED, `1586379978906402951`; its three conditions met at `b6cd568eb`. He retracted his U146/U157 coverage claim in `1586383549391708293`; reach 85 of 86 stands (U62 covered by `OBJ4_T13_GUARDPASS.md:107`).
- **The form matcher's never-read DISAGREE rows from `1585746828257657084` (his close condition): READ, and their corrections CARRIED.** The never-read 59 (56 + 1 + 2, holding 3 errors; not the holding 59 at `P4_FORM_MATCHER_DISAGREEMENTS_READ.md`:52, which holds 0) were hand-read at `4116a49be` (`P4_FORM_MATCHER_DISAGREEMENTS_READ.md`) and ruled in `1585754425438380144`: the 56 at `signal-orchestrator.ts:676` (C3.2#1 F1) hold, matcher wrong; C6.5#2 A8 F2 at `active-execution-engine.ts:7400` is a form error, right class not-entered at the catch `:7488`; C9.1#2 A1 and A3 F1 at `active-execution-engine.ts:3270` are form errors, right class call-throw. **The corrected classes are recorded in that file and are NOT yet on the cards:** `PATH_CARDS_C04_FILLED.md` C6.5#2 A8 still reads F2 "not reached: active-execution-engine.ts:7400"; `PATH_CARDS_C05_FILLED.md` C9.1#2 A1/A3 still read F1 "not reached: active-execution-engine.ts:3270". **The 25 is a discovery count, not an outstanding count** (Langston `1586394319273730169`): **25 errors found · 3 cells checked against the cards, 3 not applied · 22 application-state UNKNOWN** (the 8 G-same-line and 12 H one-line-guard verdicts are round-1, and the 4 `:3270` cells were corrected in round 1 and re-read in round 2; whether each reached its card was not checked). **The `:7400` cell is partly corrected already:** `PATH_CARDS_C04_FILLED.md`:236 carries `[card corrected per SHAPE_ANCHOR_RESULT H026 G2]` and the right mechanism (the catch at `:7488` runs only on a throw escaping the try); only its class token and anchor are stale. **The freeze check keys on the class token, never on whether `:7488` appears in the cell.**
- **Carried to the freeze pass, so the close is not read as a clean sweep:** the direction blind spot in `not-entered` (238 cell clauses: 237 checked lexically at `HAND_READ_49.md:41`, plus one moved in by the form-leg application, below); the 177 listed-unchecked cell clauses above; X2.3#1. ~~Checking all 25 form-leg errors against the cards (3 known not applied, 22 unknown) and applying what is missing, keyed on the class token.~~ **Done at the pin** (`OBJ5_CHECKLIST/ruled/rerun/FORM_LEG_CARD_APPLY.md`, pc87).
  - All 25 were unapplied.
  - 16 needed no card change: the checker already classed them right, and the error was the census's alone.
  - 4 needed one checker rule (a one-line try/catch at `signal-orchestrator.ts:676`).
  - 5 needed a card anchor moved (`:3270` to `:3329`, call-throw; `:7400` to `:7488`, not-entered).
  - Failures stay 0. The 4 call-throw cells stay HYPOTHESIS, so coverage is unchanged. The not-entered blind spot is now 238.
  - The freeze pass re-checks all of this at the freeze ref.
  - Accepted by Langston (`1586464113998041223`). **One read-level residual is carried beside the 238:** C6.5#2 A8's read-level cut `:7400` is classed guard-arm off a `continue` that does not select its read. HYPOTHESIS until the freeze pass prints it.
- ~~**Still open at Step 2, outside this close:** the OBJ-2 class-A settle (method r1 at `d950b62fb`, `Langston Design Asks/B_MECHANICS_AUDIT_OBJ2_METHOD_r1.md`, awaiting his ruling).~~ Settled, see 3.5.

### 3.5 OBJ-2 class-A settle — DONE (method r4 + amendments 1-5; `OBJ2_CHUNKS/OBJ2_CLASS_A_RESULT.md`)
- 323 rows in 20 chunks. The lead denominator is 292: 146 agree, 6 marker-differs, 23 wildcard-only, 108 scored, 0 unreadable, 9 dominated. **5 for A : 102 for B : 1 neither.** The 102 rest on **25 distinct handlers, 53 on the MCE per-group refresh catch** (PREVIOUSLY STATED 55, NOW 53: the settle files over-added by 2). The no-lead strata are 31/31 agree.
- Third reader (pre-registered, drawn before it ran): 15/15 on disagreements, 8/10 on agreements. One miss was kept under Langston's boundary ruling; the other exposed six dominated rows.
- Findings, carried to the audit report (each a proposal for Kyle's list, none acted on here):
  - three false fail-closed assurances (A067; `server/core/governance/amr-gates.ts:164`, which allows an absent confidence under enforce, contradicting `:174-175`, and RTB promotion (`server/services/active-execution-engine.ts:7258-7262`) passes none, so the floor is skipped on every promotion call; `server/services/exit-strategy-replay-service.ts:95`);
  - a DB setting shadowed by a coded 30000 (A212);
  - the substitute-then-refused shape (A319, A320, A322);
  - the perp-universe recompute's three write boundaries;
  - two comment or log defects;
  - five configuration lines (rule 15).
- **Carried for the OBJ-5 write-up (Langston `1586342362248904725`):** the direction leg's re-read selector is tell-based, not shape-based. One bounded number settles it: how many sheet-judged units have a fork with two or more members.

## 4. Not re-read (load-bearing claims I did not route to a fresh reader)
- **NOT RE-READ:** every count in §1.1–1.5 that is not marked "re-derived by me". They are helper outputs and are re-derived in P-4 before they carry anything.
- **NOT RE-READ:** the 112-of-162 absorbed-throw figure. It is heuristic; P-2 reads each one.

## 5. Plain-language summary
The first pass mapped the trading path at one fixed version of the code: 250 files, and every timer or trigger that starts work on them. Four checks ran over those files: every gate that can stop or change a trade, every fixed or fallback number, every place an error can be caught, and the step-by-step chain. They produced long tables that are leads, not verdicts. The few rows I checked myself held up. One spot, where the SQE passes a signal but saving it to the ready-to-buy queue fails, has a counter that only a test reads; nothing in the running system shows it, though a code comment says it is shown on the health pages. I am investigating it before calling it a fault. Next is part 2, which fills the gaps the first tables declared and spot-checks each table. Every "it works" or "it is dead" call waits until the other pre-restart work is live.
