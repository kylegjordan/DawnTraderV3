# B-OPEN-REFUSAL-DURABLE-ROW — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Batch:** row 8a, `B-OPEN-REFUSAL-DURABLE-ROW` (`#1083`) · owner CC-C (ANALYST Claude) · **STEP: 3 of 11** (Step 2 PROCEED `1579425830961152013` at `23b639d1f18567a8d6bd117eb1b01ce171e231a2`, six non-blocking conditions folded in r3 — §18)
**change-class: architecture** (unchanged from scope r2)
**Scope:** `Claude Comms and Packages/Scope Files/B_OPEN_REFUSAL_DURABLE_ROW_SCOPE.md` r2 at `b4fd89d3e`; Langston PROCEED to Step 2 in Discord `1579396355481403468` with three binding items; CC-A (row 152 owner) agreed in `1579394768159645707`.
**Audit ref (code):** `d9c81212dced8671dcbbe097847a544700f18403`. Re-checked at `c701a752ca1b6d1f99f1b603360d8db001d4783d` and at `42c6b42f4a58df3fd07daada408ae93cb71a20fa` (origin at writing): the only change in `server/`, `shared/`, `client/` since `d9c81212d` is `refusal-outcome-resolver.ts` and its test (row 152), which this batch does not touch. **Every `path:line` below resolves at all three refs.** Scope r2 cited an earlier ref; where its numbers moved, the delta is stated in §0.

**KD-207 r4 declaration — OUTCOME-NEUTRAL.** This batch RECORDS outcomes and changes no gate, threshold, ranking, sizing or admission decision. The only code moved on the trading path is *where* an audit row is written (from two inner sites to the one promotion choke point) and *what the returned outcome object carries*. Every return keeps its stage, reason, counter call and verdict. A mutation fence (P10) proves the counters are unchanged.

---

## 0. PREVIOUSLY STATED / NOW / REASON

> **PREVIOUSLY STATED (pre-audit r1, `5da632aca`):** the choke point is `aee:7255-7271`, lines moved +160 since scope r2. **NOW:** scope r2's address was right. The choke point is **`aee:7095-7109`** — `let outcome` `:7095`, `let verdict` `:7096`, `try` `:7097`, `executePromotedSignal` `:7098`, `classifyOpenOutcome` `:7099`, catch + `OPEN_THREW` log `:7100-7101`, `finally` + `finalizePromotion` `:7102-7108` (`const _fin` `:7104`) — and the outcome branch is **`:7111-7155`**. `aee:7255-7266` is the tail of `executePromotedSignal` (`return await this.processSignal` `:7259`, its catch `:7260-7264`, the `OTHER` return `:7263`). **REASON:** r1 applied the `+160` shift without re-reading; Langston caught it (SEND BACK `1579420923394658376`). Re-read at `a168ecbae` this revision; `aee` is byte-identical to `d9c81212d`.

> **PREVIOUSLY STATED (scope r2):** pre-attempt `OTHER` returns at `:8920`, `:8960`, `:8967`, AMR `:9069`; self-paired `:9024-9025`, `:9145-9146`; catch `:9186`; `OPENED` inner write `:8764`; `POST_OPEN_THROW` `:8795-8800`; `logExecutionAttempt` `:8884-8897`. **NOW:** `:8923`, `:8963`, `:8970`, AMR `:9072`; self-paired `:9027-9029`, `:9148-9149`; catch `:9189-9190`; `OPENED` inner write `:8767`; `POST_OPEN_THROW` `:8799-8802`; `logExecutionAttempt` `:8887-8900`. **REASON:** row 152 (`B-NETEV-REFUSAL-INSTRUMENT`) added the 3-line `auditSignalId` call/helper above `:8561`; every line at or below `:8561` shifts +3.

> **PREVIOUSLY STATED (scope r2):** `shared/schema.ts` `decision` notNull `:2518`, `block_reason` `:2520`; readers `server/storage.ts:4706-4721`, `:4753-4756`. **NOW:** table at `:2520`, `decision` `:2527`, `block_reason` `:2528`; readers `getExecutionAttemptAudits` `:4736`, `getExecutionAttemptMetrics` `:4762`. **REASON:** same ref drift; Langston's re-read at `5500c4dad` (`1579396355481403468`) used the r2 numbers, which held at that older ref.

> **PREVIOUSLY STATED (scope r2, OBJ-1):** "`recordOpenFailed` is written only by the active execution engine (31 call sites, all in `aee`)". **NOW:** **31 call statements, all in `aee`** — `grep "recordOpenFailed("` returns 33 lines in `aee`, of which 2 are comments (`:7286`, `:7482`); the other matches are the definition (`rtb-metrics-service.ts:237`), a comment in `price-liveness.ts:202`, and two comments in `aee` (`:7433`, `:8915`). Two of the 31 sit inside helpers reached from three returns (`_refuseLevelAtFill` `:2661` from `:8134`; `_refuseFillEconomics` `:2679` from `:7927` and `:8138`). **REASON:** an earlier working count of mine ("33 / 2 files", then "35 / 4") counted matches, not call statements, and mixed test files in; this is the call-statement count, which is the number the identity needs.

> **PREVIOUSLY STATED (scope r2, OBJ-2):** depth gate "19 reachable, 3 of them conditional". **NOW:** **4 conditional** — the three reference-relative hollow kinds plus `feed_burst`. **REASON:** Langston binding 2: `feed_burst` (`book-state.ts:320`) is reachable only when `feedReadEnabled` is on (`book-state.ts:313`), whose setting defaults to 0 (`book-state.ts:85`). It is reachable-in-a-stated-state, i.e. conditional.

> **PREVIOUSLY STATED (scope r2, OBJ-1):** the identity holds "per mode, over one counter lifetime". **NOW:** the counter is **one global object, not mode-keyed**; the identity is read **over one counter lifetime for the whole process, summing both modes**, and the row side is `rows(REFUSED ∧ attempted=true)` over the same instants with no mode filter. **REASON:** `rtbMetricsService` is a single module-level instance (`rtb-metrics-service.ts:667`) with no mode dimension in `recordOpenFailed` (`:237`); SIM S16 (`SYSTEM_IMPACT_MAP.md:168`) says the same. Obligation (i), §6.

> **PREVIOUSLY STATED (scope r2, OBJ-3):** "the frame-receipt age" (one clock). **NOW:** **three readings** on each attached xStock row: frame age (`raw.atMs`), update age (`lastTickerUpdateAt`), and the cohort count T. **REASON:** Langston binding 3; a single frame age cannot separate "our feed is impaired" from "the market is quiet", because in a quiet market both clocks go old together. §9.

> **PREVIOUSLY STATED (my working notes before this document):** the fill-time guards (`ENTRY_WINDOW`, `STOP_DISTANCE_AT_FILL`, the non-settings `FILL_ECONOMICS`) belong in S5 bucket (c). **NOW:** bucket **(b2)**. **REASON:** C5 of the paper standard requires a (c) ruling to show the site is mode-agnostic and faithful to live; these guards price against *our* paper fill model, so they are paper execution models. §11.

---

## 1. What this audit had to establish (from scope r2 and Langston's PROCEED)

1. Every return of `executePromotedSignal` / `processSignal` / `executeSimulatedTrade`, with its stage, `attempted` bit, counter call and verdict (OBJ-1 (ii)).
2. The counter's keying and reset instants (OBJ-1 (i)).
3. The `OPEN_THREW` throw points (OBJ-1 (iii)).
4. A census of every reader of `execution_attempt_audit` and what each loses at a 45-day retention (OBJ-4), **plus binding 1: the `rtb-summary` rate denominator.**
5. The depth and liveness kind counts by the scope's rule (OBJ-2), **plus binding 2: the `feed_burst` knob read.**
6. A read seam for the xStock clocks (OBJ-3), **plus binding 3: two clocks, `atMs` and `lastTickerUpdateAt`, and the cohort.**
7. A ruling for every outcome (OBJ-7) against the paper-standard S5 partition.
8. The migration shape (PG17), MANIFEST placement, CC-A's agreements, and the deploy-window row.

---

## 2. The six sources

### 2.1 Code at the ref
Read directly at `d9c81212d`: `server/services/active-execution-engine.ts` (the choke point, every return, the two inner writes, the writer), `shared/schema.ts`, `server/storage.ts`, `server/routes.ts` (five routes), `server/services/rtb-metrics-service.ts`, `server/services/promotion-outcome-class.ts`, `server/services/passive-archive/equity-spot-archiver.ts`, `server/asset_classes/xstock_spot/book-state.ts`, `.../price-liveness.ts`, `server/services/active-engine-service.ts`, `server/services/active-session-reset.ts`, `server/scripts/b75-retention-sweep.ts`. Findings in §3-§12.

### 2.2 Logs and database
Not used for a load-bearing claim in this audit: every claim here is a code-path claim. The two live readings this batch will need (the identity over a counter lifetime; the table's current row count and age span for the retention blast radius) are **post-deploy Step-7 measurements**, written into P11 below. ⛔ **No absence in this document rests on an empty log or an empty query.**

### 2.3 System Impact Map
- **S16, `SYSTEM_IMPACT_MAP.md:168`** — the `RtbMetricsService` counters: one global, not mode-keyed, telemetry-only; invariant `attemptsTotal === openedTotal + blockedTotal + openFailedTotal`. Consistent with the code (§6).
- **`:873`** — `B-GUARDRAIL-FAIL-CLOSED` (the guardrail path that produces `GUARDRAIL_BLOCK`). Consistent.
- **Gap (governance):** the SIM has **no entry for `execution_attempt_audit` as a component** — no writers, readers or retention listed. This batch adds one at Step 10 (writer = the choke point; readers = the five routes and three storage functions in §8; retention lane; row 152's join).

### 2.4 System Manual
- `:11338` lists the table ("14 columns, 5 indexes"); `:11488` gives `executionDecisionEnum` as `OPENED, BLOCKED`; `:11489` lists the block-reason enum; `:11823` covers partitioning of append-only tables.
- ⛔ **CONTRADICTION — `SYSTEM_MANUAL.md:11741` says "every execution decision logged".** At the ref only two decisions are logged: a guardrail block (`aee:7418`) and an open (`aee:8767`). Every post-guardrail refusal (25 stages) and every pre-attempt return is unlogged. **The manual is wrong today; this batch makes it right** and corrects the line at Step 10 to say what is logged, from where, and what is deliberately out (`CLAIM_REFUSED`). Recorded here per CLAUDE.md §9 rule 1.

### 2.5 The ledger (§9.5(b-ii))
- `RUNNING_ISSUES` `#1083` (this batch's issue): am.1 ruled five stages IN; am.4/am.5/am.6 superseded or corrected by scope r2 OBJ-6; am.7 owed (OBJ-6(b)).
- Row 152 `B-NETEV-REFUSAL-INSTRUMENT` (CC-A) changed only the two inner writes' `signal_id` source (`auditSignalId`, `aee:8880-8885`) and added no migration on this table (CC-A `1579394768159645707`, point 1). Its join filters `trade_id IS NOT NULL` (agreement (c), §13).
- `BATCH_CATALOG` / completion reports: no prior batch registered this table in a retention lane, and `STORAGE_POLICY.md:35` claims the §2.5 review is "FULLY COMPLETE: zero open items" while this table was never in it (C-1, corrected in P8).
- **No Kyle-approved, Langston-reviewed decision reports the missing refusal rows as intended.** The opposite: the original spec (2.6) intended data-missing refusals to be captured. Nothing here dissolves under disposition 5.

### 2.6 Provenance — original intent (`bridge/canonical/` + the spec)
- **The spec:** `attached_assets/Pasted--Phase-8-8-3-J-Execution-Attempt-Metrics-RTB-Execution-Diagnostics-...txt`, committed `57594b3c2`, 2025-12-02. Its P3 decision point reads *"Execution Attempt → Opened / Blocked … BLOCKED (and why: guardrail violation, LPCP, data missing, etc.)"*. **Original intent covered data-missing refusals; the table never captured them.** This batch is therefore a completion of the original design, not a new purpose.
- Same spec: the table *"is strictly diagnostic. No code is allowed to read from it to make trading decisions"* — this batch keeps that (no reader added on the trading path; §8 confirms none exists).
- Same spec: *"If the insert fails (DB down, etc.), do not change the trading decision. Log a warning with [8.8.3-J][EXEC_METRICS_WRITE_FAILED] and continue."* — kept: the new writer never throws into the promotion; it adds a **lost-row counter** so a failed insert is counted, not only logged (scope OBJ-1, CC-A pattern).
- J3-J7 follow-on specs in `attached_assets/`: J7.5 introduced the "skip if engine not running" gate (`aee:8888-8892`). That gate is **not inherited** (C-3): a promotion already in flight when `stop()` runs is a real outcome and is recorded.
- `bridge/canonical/DawnTrader_Complete_Project_History.md:346` ("Execution Attempt Audit: Complete RTB logging"), `DawnTrader_System_Architecture_Execution_Flow.md:885` ("RTB attempt logs"), `Phase_8_Implementation_History.md:487` — all describe the table as the complete record of RTB execution attempts. Same intent; same gap.

---

## 3. Entry points (enumerated first)

| entry point | how it reaches this batch's code | evidence |
|---|---|---|
| Engine promotion loop, `setInterval` | `aee:1621` / `:1879` → promotion cycle → the choke point `aee:7095-7109` | census |
| Kraken WS handler | `aee:1747` → cycle | census |
| TCL watchdog | `aee:1814` → cycle | census |
| `rtbMetricsService` own timer | `rtb-metrics-service.ts:614` (`setInterval`) — reads counters, never writes the table | census |
| HTTP routes (read only) | `routes.ts:16432`, `:16456`, `:16484`, `:16520`, `:16587` → `storage.ts:4736` / `:4762` | grep `apiRouter` |
| Session reset | `routes.ts:11117` / `:11412` → **dynamic import** of `active-session-reset.ts` → `:166-168` `manager.stop()` → `:176` `resetSessionState`; manager-less fallback `:183-188` → `getEngineByMode` | read; **census blind spot**, §15 |
| Diagnostics routes | `routes.ts:10385`/`:10415`, `:10448`/`:10452` → `getEngineByMode('paper')` (dynamic import) | grep |
| Retention sweep | `server/scripts/b75-retention-sweep.ts` — **standalone script**, run by the nightly scheduler, not imported by the app | census (NOT REACHED is correct) |

---

## 4. Census per hop (§9.5(a)) — who writes, reads, mutates, deletes, schedules

| hop | writes | reads | mutates | deletes | schedules |
|---|---|---|---|---|---|
| **Choke point** `aee:7095-7109` | today: nothing durable (logs only); `finalizePromotion` writes the RTB row's verdict | `outcome` | `verdict` (`classifyOpenOutcome`, `promotion-outcome-class.ts:152`) | — | promotion cycle timers above |
| **`processSignal` / `executeSimulatedTrade`** | `closed_trades`, `active_open_positions` on open; the two inner audit writes `:7418`, `:8767`; counters | signal, settings, book, fees | `i3.attempted` (`:7357`), `_openedTradeId` (`:8221` → set `:8731`) | — | — |
| **`execution_attempt_audit`** | `createExecutionAttemptAudit` `storage.ts:4731` (only caller `logExecutionAttempt` `aee:8895`) | `storage.ts:4736`, `:4762` | none | **none today** (no lane) | — |
| **`rtbMetricsService`** | in-memory counters; `recordOpenFailed` `:237` | its own timer, routes | reset (§6) | — | `:614` |
| **Retention sweep** | warm export objects | `module_constants` key per table (`reqNum`, `:364-371`) | — | hot rows older than cutoff | nightly scheduler |
| **Session reset** | — | manager / `getEngineByMode` | engine session state, counters | — | route-triggered |

Raw SQL on the table outside `storage.ts`: **four comment lines only** in `aee` (`:7275`, `:8757`, `:8872`, `:8877`); no live raw SQL. No other file writes the table (census: 13 uses in 2 files, `schema.ts` and `storage.ts`, plus `aee` via the storage call).

---

## 5. The return table — every outcome of a committed promotion

Columns: **attempted** = value of `i3.attempted` at the return; **counter** = what the return calls on `rtbMetricsService`; **verdict** = `classifyOpenOutcome` result family; **decision** = this batch's row decision; **S5** = §11 ruling; **mode-agnostic** = does the outcome arise identically in live mode (for C5).

| # | outcome (stage) | line(s) at ref | attempted | counter | decision | S5 | mode-agnostic |
|---|---|---|---|---|---|---|---|
| 1 | `INVALID_TARGET` | `7189` | false | none | REFUSED | OUT | yes |
| 2 | `executePromotedSignal` catch → `OTHER` | `7263` | **`false` if the throw came before `processSignal` was entered (`:7182-7258`); `null` once entered** (see (iii)) | none at this site | REFUSED | (b) | yes |
| 3 | `DRY_RUN` | `7329` | false | none | REFUSED | OUT | n/a |
| 4 | `GUARDRAIL_BLOCK` | `7434` (inner write `7418`) | true | `recordBlock` inside `checkGuardrailRisk` | BLOCKED (block_reason as today) | OUT | yes |
| 5 | `SETTINGS_STALE` | `7444/7445` | true | `recordOpenFailed` | REFUSED | (b) | yes |
| 6 | `STAMP_MISSING` (pre-EV) | `7455/7456` | true | `recordOpenFailed` | REFUSED | (b) | yes |
| 7 | `LEVEL_GEOMETRY_NOT_SIDED` | `7470/7471` | true | `recordOpenFailed` | REFUSED | (b) | yes |
| 8 | `POLICY_SNAPSHOT_MISSING` | `7558/7559` | true | `recordOpenFailed` | REFUSED | (b) | yes |
| 9 | `EV_REJECT` | `7650/7651` | true | `recordOpenFailed` | REFUSED | OUT (gate) | yes |
| 10 | `SIZING_INVALID` | `7693/7694` | true | `recordOpenFailed` | REFUSED | (b) | yes |
| 11 | `STAMP_MISSING` (at open) | `7705/7706` | true | `recordOpenFailed` | REFUSED | (b) | yes |
| 12 | `DEPTH_GATE` | `7720/7721` | true | `recordOpenFailed` | REFUSED | per kind, §11 | yes (no mode conditional) |
| 13 | `LIVENESS_GATE` | `7737/7738` | true | `recordOpenFailed` | REFUSED | per token, §11 | yes (no mode conditional) |
| 14 | `MAKER_MARKETABLE_DROPPED` | `7774/7775` | true | `recordOpenFailed` | REFUSED | (b2) | paper fill model |
| 15 | `VALIDATE_REJECTED` (VPG below minimum) | `7837/7839` | true | `recordOpenFailed` | REFUSED | (b2) | paper-only (`aee:7801`) |
| 16 | `VALIDATE_REJECTED` (venue) | `7857/7858` | true | `recordOpenFailed` | REFUSED | **judgement**: (c) or (b2) | paper-only (`aee:7801`) |
| 17 | `FILL_ECONOMICS` (settings unresolved) | `7906/7907` | true | `recordOpenFailed` | REFUSED | (b) | yes |
| 18 | `ENTRY_GEOMETRY` (maker) | `7919/7920` | true | `recordOpenFailed` | REFUSED | (b2) | paper fill model |
| 19 | `_refuseFillEconomics` (maker) | `7927` → `2679` | true | `recordOpenFailed` in helper | REFUSED | (b2) | paper fill model |
| 20 | `CONSUMPTION_FRESHNESS` | `7946/7952` | true | `recordOpenFailed` | REFUSED | **judgement**: (b2) | yes (no mode conditional) |
| 21 | `FEE_UNPRICED` | `7977/7978` | true | `recordOpenFailed` | REFUSED | (b) | yes |
| 22 | `FILL_REJECTED` ×3 | `7982/7983`, `7988/7989`, `8002/8003` | true | `recordOpenFailed` | REFUSED | (b2) | paper fill model |
| 23 | `ENTRY_GEOMETRY` (taker) | `8092/8105` | true | `recordOpenFailed` | REFUSED | (b2) | paper fill model |
| 24 | `ENTRY_WINDOW` | `8113/8125` | true | `recordOpenFailed` | REFUSED | (b2) worse-side; (b) `settings_unresolved` string | paper fill model |
| 25 | `_refuseLevelAtFill` (`LEVEL_REBASE_INVALID` / `STOP_DISTANCE_AT_FILL`) | `8134` → `2661` | true | `recordOpenFailed` in helper | REFUSED | (b) row arm; (b2) otherwise | paper fill model |
| 26 | `_refuseFillEconomics` (taker) | `8138` → `2679` | true | `recordOpenFailed` in helper | REFUSED | (b2) | paper fill model |
| 27 | `DUP_POSITION` | `8209/8210` | true | `recordOpenFailed` | REFUSED | published, not gated | yes |
| 28 | `STAMP_MISSING` | `8275/8276` | true | `recordOpenFailed` | REFUSED | (b) | yes |
| 29 | `ENGINE_STOPPING` | `8322/8323` | true | `recordOpenFailed` | REFUSED | published, not gated | yes |
| 30 | `DUP_POSITION` (race) | `8579/8580` | true | `recordOpenFailed` | REFUSED | published, not gated | yes |
| 31 | **OPENED** | `8797` (inner write `8767`) | true | `recordOpen` | OPENED | — | — |
| 32 | `POST_OPEN_THROW` | `8799-8802` | true | none (open already counted) | **OPENED** + diagnostic | — | — |
| 33 | `TRADE_INSERT_ERROR` | `8809/8810` | true | `recordOpenFailed` | REFUSED | (b) | yes |
| 34-37 | `OTHER` pre-attempt: not running `8923`, no context/user `8963`, kill switch `8970`, AMR gate `9072` | as listed | false | none | REFUSED | OUT | yes |
| 38 | `STAMP_MISSING` self-paired | `9027-9029` | true (via `recordAttempt`) | `recordAttempt` + `recordOpenFailed` | REFUSED | (b) | yes |
| 39 | `SIZING_INVALID` self-paired | `9148/9149`, `9163` | true | `recordAttempt` + `recordOpenFailed` | REFUSED | (b) | yes |
| 40 | `executeSimulatedTrade` (delegates) | `9182` | — | — | as its return | — | — |
| 41 | `processSignal` catch → `OTHER` | `9189/9190` | **true or false** | `recordOpenFailed('OTHER')` **only if** `i3.attempted` | REFUSED | attempted: (b); else OUT | yes |

**Completeness check.** The 31 `recordOpenFailed` call statements map one-to-one onto rows 5-30 (including the three helper calls), 33, 38, 39 and 41: **23 direct calls in rows 5-30** (26 rows, of which three — 19, 25, 26 — are helper-reached and hold no direct call) **+ 2 extra `FILL_REJECTED` sites** (row 22 has three call sites, one already counted) **+ 2 helper bodies** (`:2661`, `:2679`) **+ `TRADE_INSERT_ERROR` + 2 self-paired + the catch = 23 + 2 + 2 + 1 + 2 + 1 = 31.** *(r2 wrote "26 direct + 2 + 1 + 2 + 1 = 31", which sums to 32 and mixed rows with call statements — Langston condition 6.)* **No `recordOpenFailed` call is outside the table and no `attempted=true` non-opened non-guardrail return lacks one** (obligation (ii), §6). Route-to-reader for this claim: §16 `REVIEWER`.

---

## 6. Obligations (i)-(iii) and the identity

**(i) Counter keying and reset.**
- **Keying:** one global `rtbMetricsService` (`rtb-metrics-service.ts:667`), no mode dimension; `OPEN_FAIL_STAGES` (`:49-75`, 25 stages) seeded at init (`:177-182`).
- **Reset instants:** process start (module construction); two routes reset it — `POST /diagnostics/rtb-metrics/reset` (`routes.ts:8875-8878`, calls `rtbMetricsService.reset()` directly) and `POST /diagnostics/rtb-blocks/reset` (`routes.ts:8803-8807` → `i1RtbDiagnostics.clear()`, `i1-rtb-diagnostics-service.ts:206-215`, which calls `rtbMetricsService.reset()`); no other production caller of `reset()`. ⛔ **Not reset by the session reset** — the session-reset path resets engine session state, not this service (read at `active-session-reset.ts:160-192`; route-to-reader, §16).
- ⇒ **The identity is read over one counter lifetime, process-wide, summing both modes:**
  > **A** = `rows(decision='REFUSED' AND attempted=true AND created_at ∈ [reset, now])` + `lost(REFUSED, true)`; **N** = `rows(attempted IS NULL)` + `lost(·, NULL)` over the same span.
  > **`A ≤ openFailedTotal ≤ A + N`**, read at `now`. **Equality is expected and N is expected to be 0** (both NULL paths are defensive). A NULL row can carry a count (a throw out of `processSignal`'s catch after its `recordOpenFailed`, `aee:9189` — `if (i3.attempted) rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'OTHER', reason);`; `:9190` is the return) or not (a throw before it), so it is a bound term, never added to either side.
  The row side carries `mode`, so a per-mode split is reported as a diagnostic, never as the reconciliation (the counter cannot be split).

**(ii) Every attempted, non-opened, non-guardrail outcome calls `recordOpenFailed` exactly once.** The §5 table. One subtlety, stated: rows 38-39 call `recordAttempt` themselves; they are inside `processSignal` and reached only when `i3.attempted` was false before (`:9027` and `:9148` sit before the guardrail call path), so they are not a double attempt.

**(iii) `OPEN_THREW` and the `:7263` carve-out.** `executePromotedSignal` (`aee:7180-7265`) wraps everything in its own `try/catch` that returns `{opened:false, stage:'OTHER', reason:'promoted_signal_exception: …'}` (`:7263`) with no counter call. `i3` is local to `processSignal` (`:8918`) and is not in scope there. `:7263` is reached two ways: **(a)** a throw in `executePromotedSignal`'s own body (`:7182-7258`), where no attempt can have been counted; **(b)** a throw that escapes `processSignal` — from its pre-`try` code (`:8919-8958`, attempted false) or out of its own catch (`:9184-9191`, attempted unknowable: the throw can fall before or after `recordOpenFailed` at `:9189` — `if (i3.attempted) rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'OTHER', reason);` — with the return at `:9190`). **Chosen treatment (P1/P2):** a local `let enteredProcessSignal = false`, set `true` immediately before `:7259`; the `:7263` literal returns `attempted: enteredProcessSignal ? null : false`. Path (a) is exact (`false`, pre-attempt, outside the identity); path (b) is `NULL` and is the identity's bound term (§6(i)). **Not chosen: hoisting `i3` out of `processSignal`** — it would make `attempted` exact on path (b) but still could not say whether the counter was charged, so the row would still need a bound term, and it changes `processSignal`'s signature for a defensive path. `OpenOutcome.attempted` is typed `boolean | null`; the row writes it as given, no parsing of the reason prefix. The choke point's catch (`:7100-7101`, `OPEN_THREW` log) is reached **only if that inner catch itself throws** (e.g. a throw while formatting the message) or if code outside the inner `try` throws (the target check at `:7189` is a return, not a throw). It is defensive. **Can an `OPEN_THREW` follow a `recordOpenFailed`?** Only if `processSignal` called `recordOpenFailed` and then threw out of its own catch — `processSignal`'s catch (`:9189-9190`) returns, so no. ⇒ the writer keys `OPEN_THREW` on **`outcome === null`** — the choke point's own expression, `outcome && !outcome.opened ? outcome.stage : 'OPEN_THREW'`. Those rows carry `attempted=NULL`, `stage_kind=NULL`, and sit in the identity's bound term **N** with the `:7263` path-(b) rows; the identity reports both on their own line. **A second path logs the `OPEN_THREW` tag with a non-null `outcome`:** `classifyOpenOutcome(outcome)` throwing after `executePromotedSignal` returned. That row is written from `outcome`, with its real `attempted` and `stage`, and `promotion_verdict = RESTORE_CHEAP` — the value `finalizePromotion` was handed. So on that path the log tag and the row differ; the identity follows the row.

**Lost writes.** The new writer counts a failed insert in a `lost` counter keyed by decision and `attempted` (so the identity can add back exactly the refused-attempted losses). It has **no not-running skip**: the old skip (`aee:8888-8892`) would drop a promotion that completed after `stop()` began. `stop()` closes paper admission first, then sets `isRunning=false` (`aee:1906-1907`); a promotion in flight at that moment returns `ENGINE_STOPPING` (row 29) or opens, and both are real outcomes.

---

## 7. Deletion-time state-write census (§9.5(a-ii)) — the two retired inner writes

| retired write | state it writes today | who else writes or reads that state | after retirement |
|---|---|---|---|
| `aee:7418` guardrail `BLOCKED` via `logExecutionAttempt` | one `execution_attempt_audit` row (`decision=BLOCKED`, `block_reason=riskCheck.code`, `block_detail`, entry/stop/target, confidence, `signal_id` via `auditSignalId`); log lines `[8.8.3-J][AUDIT]` / `[AUDIT_ERROR]` / `[AUDIT_SKIP]` | readers §8 (`decision='BLOCKED'` routes); row 152 join (filters `trade_id IS NOT NULL`, so never reads BLOCKED rows) | the same row, same columns and values, written at the choke point from fields carried on the `GUARDRAIL_BLOCK` outcome. **`BLOCKED` means exactly what it meant.** The guardrail's *other* log write (`:7413-7415`, `[GUARDRAIL_BLOCK][LOG_WRITE_FAILED]`) is a different table and is untouched. |
| `aee:8767` `OPENED` via `logExecutionAttempt` | one row (`decision=OPENED`, entry = `actualEntryPrice`, stop/target = carried levels, confidence, `portfolioValue` from `getMoneyHeld` (`:8757-8764`, NULL + warn on `MoneyHeldUnavailable`), `riskAmount`, `positionSize`, `tradeId`, `signal_id`) | row 152's join (`signal_id`, `trade_id`); `rtb-opened-summary` route | same row, same values, from fields carried on the `OPENED` outcome. The `getMoneyHeld` read **moves with the fields** (it exists only for this row), set on the outcome holder before the success return, so `POST_OPEN_THROW` also carries it if the throw comes later. |
| `logExecutionAttempt` (`aee:8887-8900`) and `auditSignalId` (`aee:8880-8885`) | — | callers: only the two writes above (grep: `:7418`, `:8767`; `auditSignalId` only `:7423`, `:8785`) | **deleted** (rule 18). Their two behaviours move into the single writer: `signal_id = signal.signalId`, NULL + `[AUDIT_SIGNAL_ID_ABSENT]` warn when absent (CC-A agreement (b)); the J7.5 not-running skip is **not** carried (C-3). Logged in `DELETED_COMPONENTS_LOG.md` with archive copy. |

No other state (counters, `closed_trades`, `active_open_positions`, RTB rows) is written by either retired site. The `riskCheck` values and the sizing values are already computed at those sites for other uses, except `getMoneyHeld`, which moves as above.

---

## 8. Readers of the table — census, blast radius, and binding 1

**Storage functions (`server/storage.ts`):**
- `createExecutionAttemptAudit` `:4731` — the insert.
- `getExecutionAttemptAudits(mode, {limit=100, decision?, symbol, strategy})` `:4736` — ordered `createdAt desc`.
- `getExecutionAttemptMetrics(mode, sessionStart?)` `:4762` — zeros if no `sessionStart`; else all rows with `mode` and `createdAt ≥ sessionStart`; `totalAttempts = allAudits.length`; `opened`/`blocked` by decision; `blockedByReason` from BLOCKED rows; last-24h capped at `sessionStart`.

**Routes (`server/routes.ts`), all `apiRouter.get`:** `/metrics/execution-attempts` `:16432` (list; `decision` typed `'BLOCKED'|'OPENED'|undefined`); `/metrics/execution-attempts/stats` `:16456`; `/metrics/rtb-summary` `:16484`; `/metrics/rtb-blocked-summary` `:16520` (reads `decision='BLOCKED'`, limit 10000, `:16554`); `/metrics/rtb-opened-summary` `:16587` (reads `decision='OPENED'`, `:16611`).

**Callers of those routes:** none in `client/src`, `server` or `scripts` (grep for each path). **Positive control:** the same grep finds `trades/analytics` in `client/src` (`mode-dashboard-tab.tsx`, `trade-history-tab.tsx`), so the instrument can find a route caller when one exists. Mentions exist only in `attached_assets/` and `bridge/reference/` (history). One test references the enum (`b-balance-session-pairing-block-reason-enum.test.ts`). **No trading-path code reads the table** (spec 2.6 kept).

**⛔ BINDING 1 — the `rtb-summary` rate denominator.** `routes.ts:16484` computes `openedRate = opened / totalAttempts` and `blockedRate = blocked / totalAttempts`, and `totalAttempts = allAudits.length` (`storage.ts:4762`). Adding `REFUSED` rows would silently inflate the denominator and **lower both rates with no behaviour change** — a wrong number on a working route. **Fix, folded in (disposition 1):** in `getExecutionAttemptMetrics`, `totalAttempts` and `last24hAttempts` count **only** `OPENED`+`BLOCKED` rows (their meaning today); a new `refused` / `last24hRefused` field is added beside them. The list route with no `decision` filter **will** return `REFUSED` rows — that is the point of the batch and the type gains `'REFUSED'`. `rtb-blocked-summary` and `rtb-opened-summary` filter by decision and are unaffected. PROOF: a unit test seeds OPENED/BLOCKED/REFUSED rows and asserts the two rates equal their pre-batch values.

**Retention blast radius (OBJ-4, 45 days).** The first sweep after registration exports then deletes hot rows older than 45 days — roughly eleven months of history, most of the table (the exact count and age span are a Step-7 read, not stated here). What each reader loses: `getExecutionAttemptMetrics` — **nothing** unless a session is older than 45 days (it reads from `sessionStart`); `getExecutionAttemptAudits` / the list and summary routes — rows older than 45 days (they have no caller); row 152's join — only pre-cutoff rows, and its window is shorter; `s5_query.sql` — nothing inside its window. The warm export keeps the history recoverable.

---

## 9. OBJ-2 counts and OBJ-3 readings (bindings 2 and 3)

**Depth gate** (`_evaluateOpenDepthGate`, `aee:870-1003`): **9 sites / 21 declared / 19 reachable / 4 conditional.** The scope's table holds at the ref; the change is `feed_burst` moving to conditional:
- **Binding 2 — the `feed_burst` knob read.** `feed_burst` is set at `book-state.ts:320`, inside the branch gated by `feedReadEnabled` (`book-state.ts:314`; `:313` is its comment), whose setting defaults to **0** (`book-state.ts:85`). With the knob off the token cannot arise. It is therefore **conditional**, and **OBJ-3 does not attach the readings on `feed_burst` alone**: a row with `stage_kind=hollow_book:feed_burst` can only exist when the knob is on, and the knob's state is itself recorded (P5 carries `feedReadEnabled` on hollow-book rows). **Live value, measured 2026-12-07 via `dt-sql`:** `module_constants` `book_state`/`feed_read_enabled`/`xstock_spot` = **0** (row present, `updated_at` 2026-09-03 18:17:59Z) ⇒ `feed_burst` is unreachable on staging today; the count of 4 conditional is the code's, the live reach of `feed_burst` is 0 until the knob is switched on.
- Conditional set: `bid_collapsed`, `ask_spiked`, `mark_deviation` (reference-relative, `book-state.ts:158-162`) + `feed_burst`.

**Liveness gate** (`price-liveness.ts`): tokens at `:187`, `:190`, `:194`, `:217`, `:226` ×2, `:231` — **7 declared / 7 reachable / 0 conditional** (each sits behind its own check with no prior check excluding it; route-to-reader, §16).

**Binding 3 — three readings on each attached xStock row**, with `OPENED` xStock rows carrying the same three as the control:
1. **Frame age** = `now − raw.atMs` (`equity-spot-archiver.ts:184`, `:324`): when a frame last arrived.
2. **Update age** = `now − lastTickerUpdateAt`: when the quote last *changed* (the archiver writes the mark from the last changed quote, `:340`). Read by a **new read-only accessor `getEquityTickerUpdateAtMs(symbol)`** beside `getEquityTickerUpdateAges` (`:265`), which exposes ages for the census but not the raw instant per symbol.
3. **Cohort T** = `countEquitySymbolsUpdatedSince(now − 60000)` (`:253`), recorded only when `isEquityTickingCountWarm()` (`:232`) is true; otherwise NULL with the warm flag false.
- **Absent input ⇒ NULL, never `now − 0` (`#546`).** `lastTickerUpdateAt` (`equity-spot-archiver.ts:222`) is a module `Map`, cleared on restart (`:273`) and empty until frames arrive (header `:261-264`). The new accessor returns `number | null`; a missing entry writes `update_age_ms = NULL`. Same for `frame_age_ms` when no `raw.atMs` is held. Tested (P10).
- **Why three:** in a quiet market the frame clock stays fresh only if frames keep coming; if frames stop *and* quotes stop, both clocks go old together and one symbol's clocks cannot say whether the feed is down or the market is quiet. **T** is the feed-wide reading — a distinct-symbol count, not a recency, so one chatty name cannot hold it up (the `#994` discriminator). Route-to-reader: "both clocks go old in a quiet market".
- **Attach set:** `DEPTH_GATE` kind `stale_book` (asks); `LIVENESS_GATE` (all 7 tokens); `CONSUMPTION_FRESHNESS`. `no_book` — **in** (Langston J1: no book at all is the same feed-or-market question as an absent side; it is bucket (b) until `#1085` settles it, and the readings are what will settle it). Hollow-book kinds: `absent_bid`, `absent_ask` — **in** (absence of a side is a feed-or-market question); `spread_blown` — **in** (a blown spread on a stale side is the same question); the three reference-relative kinds — **out** (they compare to a reference, not a clock); `feed_burst` — **out on its own** (binding 2). **The attach set is a judgement call named for Langston.**
- **`stage_kind` on a hollow row is the DECIDING token.** Measured at the ref: `book-state.ts` returns `hollow` at `:233`, `:239`, `:254`, `:306`, `:310`, `:321`, `:338`, each right after pushing its deciding token; earlier entries in `reasons` can be `feed_read_unavailable`, `feed_read_inert` or `feed_quiet` (`:316-323`) ahead of `mark_deviation` (`:337`). (`no_comparator`, `:260`, returns `unknown` at `:261`, never `hollow`.) ⇒ P4 adds an explicit `decisive` field to each hollow return; the kind is read from it, never from `reasons[0]` or array position. Fence (P10): a `['feed_quiet','mark_deviation']` case yields `hollow_book:mark_deviation`, and every hollow return's `decisive` equals the token pushed immediately before it. Records-only: no gate reads `decisive`.
- Read seam: all three readings are module-level reads in `equity-spot-archiver.ts`; reading them at the refusal site changes no gate input. Crypto rows carry NULLs.

---

## 10. OBJ-4 retention

- **Basis for 45 days — corrected (Langston condition 2).** r1 read row 156's windows as `30 + 14 = 44 → 45`. That is wrong: each window is **`max(time-to-N-closes, D days)`** (crypto ≥150 closes and ≥21 d; xStock ≥100 closes and ≥30 d), and for xStock the close term binds — `#1079` (`RUNNING_ISSUES:10438`) puts xStock at about one open a day, and that term is **unpriced, not refuted** (`:10443`). So no fixed hot retention covers a window. **What covers it is the capture mechanism `s5_query.sql` already uses** (`:27-29`): run at least every 14 days, commit each output, take the window's cell as the union de-duplicated on the row key; a gap shows as missing rows, never as a smaller n. **45 days is therefore sized to the capture cadence, not the window:** ≥3 capture intervals of margin, so two missed captures in a row lose nothing; the warm export (`archive:true`) keeps the rest recoverable.
- **Order (abort-safe):** seed `data_lifecycle.execution_attempt_audit.hot_retention_days = 45` in the migration; read back by the full six-column key (`moduleName`, `exchange`, `assetClass`, `strategy`, `regime`, `constantName`); only then register in `PLAIN_RETENTION_TABLES` (`b75-retention-sweep.ts:266`) with `archive: true`. A registered table with no key aborts the **whole** sweep (`reqNum`, `:364-371`), so registration and seed ship in one deploy with the seed applied first by `db:migrate` (which `dt-deploy` runs before restart).
- `STORAGE_POLICY.md` §3 gains the row as an exception above the 30-day default naming its reader `scripts/analysis/paper_standard/s5_query.sql`; `:35` is corrected (C-1).

---

## 11. OBJ-7 — every outcome ruled against the S5 partition

S5 partition (`PAPER_STANDARD_PROPOSAL.md:108`, r16): **(b)** internal faults, gated at 0; **(b2)** paper execution models, gated at ≤5%; **(c)** shared and faithful to live, published. C5: a (c) ruling cites its line and shows the site is mode-agnostic, else (b2). Denominator: opens that passed every guardrail and the EV gate.

- **OUT (not a lost open):** `DRY_RUN`, `INVALID_TARGET`, the four pre-attempt `OTHER`s (incl. AMR), `GUARDRAIL_BLOCK`, `EV_REJECT` (the gate deciding; pre-denominator).
- **(b) internal faults:** `SETTINGS_STALE`, `STAMP_MISSING` (all four sites), `POLICY_SNAPSHOT_MISSING`, `FEE_UNPRICED`, `SIZING_INVALID` (both), `TRADE_INSERT_ERROR`, `LEVEL_GEOMETRY_NOT_SIDED`, attempted `OTHER`, `FILL_ECONOMICS` settings-unresolved, `ENTRY_WINDOW` `settings_unresolved` string, `LEVEL_REBASE_INVALID` row arm, `OPEN_THREW` (own line, attempt unknown); depth `one_sided_book` and `depth_gate_config_missing`; the six liveness fault tokens; `stale_book` and `no_book` **until `#1085` (row 8b) settles which part is market and which is ours**.
- **(b2) paper execution models:** `FILL_REJECTED`, `MAKER_MARKETABLE_DROPPED`, `VALIDATE_REJECTED` VPG-below-minimum, `ENTRY_GEOMETRY` both arms, maker deadline drops (read from `closed_trades never_filled`), `ENTRY_WINDOW` worse-side, `STOP_DISTANCE_AT_FILL`, `FILL_ECONOMICS` non-settings, `LEVEL_REBASE_INVALID` non-row; **`CONSUMPTION_FRESHNESS` (judgement call)**.
- **(c) shared, faithful to live, published:** `flat_last`; crypto `insufficient_depth` and `thin_book`; hollow `absent_bid` / `absent_ask`. Each cites its depth/liveness line (§9) and has no mode conditional (`_evaluateOpenDepthGate` and `price-liveness.ts` take no mode branch; one `PaperOrderPlacer` per engine, `aee:1523`, and `active-portfolio-manager.ts:95` builds `new ActiveExecutionEngine(mode)` per manager — so “one placer” holds per engine, and “paper only” holds while no live manager exists).
- **Judgement:** `VALIDATE_REJECTED` venue (`:7857`) — (c) if the venue rule is the exchange's published rule, (b2) because the check runs only in paper (`aee:7801`). **I propose (b2) under C5's fail-to-(b2) rule.**
- **Published, not gated:** `DUP_POSITION` (both), `ENGINE_STOPPING`. **`POST_OPEN_THROW` counts as OPENED** with a diagnostic line.
- **Unruled → own line:** any stage or kind not in this list at query time (the S5 query has no default branch).

---

## 12. C-3 fold-in — `getEngineByMode` (disposition 1)

`getEngineByMode(mode)` (`active-engine-service.ts:374-384`) calls `getGlobalActiveEngineManager()` **with no mode**, which defaults to `'paper'` (`:344`). Its second branch reads `(global as any).globalPaperEngine`, which **nothing writes** — `routes.ts:114` declares a module-local `const globalPaperEngine`, not a global property (grep: reads only).
- **Paper:** the session-reset fallback (`active-session-reset.ts:183-188`) is reached only when the paper manager is absent; `getEngineByMode('paper')` then finds no paper manager and no global → returns null. **Inert.**
- **Live:** with no live manager, `getEngineByMode('live')` returns the **paper** manager's engine — the live reset fallback would reset paper session state, and `checkPostResetState('live')` (`:66`) would audit the paper engine. **A defect for live**, latent until Phase 21.
- **Fix:** pass `mode` to `getGlobalActiveEngineManager(mode)` and delete the dead `globalPaperEngine` branch (rule 18; `DELETED_COMPONENTS_LOG`). Callers: `active-session-reset.ts:66`, `:186`; `routes.ts:10415`, `:10452` (both pass `'paper'` — unchanged behaviour). Outcome-neutral for paper.
- Why it is in this batch: the C-3 ruling on the not-running skip rests on what `stop()` and the reset do; reading that path surfaced this, and the batch in hand depends on the reset path being correct for the identity's reset instant. Disposition 1 per scope r2 Judgement 3.

---

## 13. Migration, rollback, MANIFEST, CC-A agreements

- **Two migrations, the enum FIRST (Langston condition 1).** The restriction is on the *transaction*, not the statement: an enum value cannot be used in the transaction that adds it, so it gets its own migration file, ordered first in MANIFEST — `ASSET_CLASS_ONBOARDING_WORKFLOW.md:180` and `:499`, ABCD precedent `CHANGES_AND_FIXES.md:228`.
  - **(1)** `drizzle/migrations/2026-12-07-b-open-refusal-enum.sql` — the single statement `ALTER TYPE execution_decision ADD VALUE IF NOT EXISTS 'REFUSED'`. `shared/schema.ts:219` `executionDecisionEnum` gains `"REFUSED"`.
  - **(2)** `drizzle/migrations/2026-12-07-b-open-refusal-durable-row.sql` — `ALTER TABLE execution_attempt_audit ADD COLUMN` × `open_fail_stage text`, `stage_kind text`, `attempted boolean`, `rtb_row_id text`, `promotion_verdict text`, `finalize_result text`, `asset_class text`, `error_text text`, `frame_age_ms bigint`, `update_age_ms bigint`, `cohort_t integer`, `cohort_warm boolean`, `feed_read_enabled boolean` — all nullable, no default, no backfill; then the `module_constants` seed (§10).
  - Both `git add -f`, registered in `MANIFEST.txt` in that order, after `2026-12-07-b-epoch-parity-fence-a.sql` / `-a2-shadow-source.sql`.
- **Rollback**, one per migration, **in git** (shared MEMORY correction 2026-09-21), applied in reverse order: `…-durable-row-rollback.sql` drops the new columns and deletes the seed row; `…-enum-rollback.sql` deletes `REFUSED` rows and rebuilds the enum without `REFUSED` (rename-create-cast-drop). Neither in MANIFEST.
- **CC-A agreements:** (a) `signal_id` = `signal.signalId`; (b) one writer, NULL + warn on absence, helper deleted; (c) row 152's join filters `trade_id IS NOT NULL`, so REFUSED rows never enter it; (d) the migration name and MANIFEST position above.
- **Deploy:** after row 9j (`e940b958592b34233b4952ea4b67835b76dd956c`), agreed with CC-A. DEPLOY_WINDOWS `open` row in this commit (P0).

---

## 14. Implementation plan (each item back-references its finding)

| # | item | finding |
|---|---|---|
| **P0** | DEPLOY_WINDOWS `open` row (this commit). | §13 |
| **P1** | `OpenOutcome` gains `attempted: boolean \| null`, `stageKind`, and an optional `audit` payload (guardrail fields; sizing fields incl. `portfolioValue` via the moved `getMoneyHeld`; xStock readings). Every `processSignal` return sets `attempted` from `i3.attempted`; pre-attempt returns `false`; the `:7263` return sets `enteredProcessSignal ? null : false` (§6(iii)). | §5, §6(ii)-(iii), §7 |
| **P2** | The single writer at the choke point (`aee:7095-7109`), after the `finally` and before the outcome branch (`:7111`): decision map (OPENED / BLOCKED / REFUSED), `rtb_row_id=signal.id`, `promotion_verdict`, `finalize_result` (from a `let finalizeResult: string \| null = null` hoisted above `:7097` and set from `_fin`; `const _fin` is block-scoped at `:7104` and absent when finalize throws, `:7106-7107` ⇒ NULL), `asset_class`, `error_text` (from `openErr`), `attempted=NULL` on `OPEN_THREW` keyed on `outcome === null` (a `classifyOpenOutcome` throw writes from the real `outcome`, §6(iii)); non-throwing; `lost` counter by (decision, attempted); no not-running skip; `signal_id` NULL + warn. | §6, §7, §13 |
| **P3** | Retire `aee:7418`, `aee:8767`, `logExecutionAttempt`, `auditSignalId`; archive + `DELETED_COMPONENTS_LOG`. `POST_OPEN_THROW` returns the carried sizing. | §7 |
| **P4** | `stage_kind` maps for depth (21) and liveness (7), typed constants; producers return the kind beside the reason (no parsing). Hollow-book kind from the explicit `decisive` field added to each `hollow` return in `book-state.ts`, never from `reasons` order. | §9, OBJ-2 |
| **P5** | `getEquityTickerUpdateAtMs(symbol): number \| null` (read-only) and the three readings + `feed_read_enabled` on the attach set (now incl. `no_book`); absent input ⇒ NULL, never `now − 0`; crypto NULL. | §9, bindings 2-3 |
| **P6** | Schema (`schema.ts:219` enum + the 13 typed columns) + the two migrations (enum first) + two rollbacks + MANIFEST. | §13 |
| **P7** | `getExecutionAttemptMetrics`: `totalAttempts`/`last24hAttempts` over OPENED+BLOCKED only; add `refused`/`last24hRefused`; list route type gains `'REFUSED'`. | §8, binding 1 |
| **P8** | Retention: seed (migration), six-column read-back, `PLAIN_RETENTION_TABLES` `archive:true`; `STORAGE_POLICY` §3 row + `:35` correction. **Pre-deploy write-rate estimate (Langston condition 3, §18.3)** written into the `STORAGE_POLICY` row. | §10, §18.3 |
| **P9** | `s5_query.sql`: distinct lost opens per `rtb_row_id`, retries diagnostic, `attempted=NULL` line, pre-EV labelled, buckets per §11, no default branch. The new statements carry the **REACH note** (`execution_attempt_audit` keeps 45 days hot) and the **cadence-and-union instruction** (run at least every 14 days, commit each output, window cell = union de-duplicated on `rtb_row_id`; `#1074`). | §10, §11 |
| **P10** | Tests: one row per return (all 41 rows of §5) with decision/stage/kind/attempted/verdict; OPENED and POST_OPEN_THROW sizing non-null; identity mutation (drop one `recordOpenFailed` → identity fails); kind fence (dummy token → fails); binding-1 rate test; readings test (fresh frame + old mark; old frame; **no map entry ⇒ NULL**); **`decisive` fence** (§9); **`:7263` both arms** (`false` before entry, `null` after); **finalize throw ⇒ `finalize_result` NULL**; `getEngineByMode('live')` returns null with only a paper manager. | §5-§9, §12 |
| **P11** | Step-7 reads (owed, not claimed here): the table's row count and age span before the first sweep; the identity over one counter lifetime, **as the bound `A ≤ openFailedTotal ≤ A + N`**; **no counter reset inside the read span — `sessionStart` from `GET /diagnostics/rtb-metrics` (`rtb-metrics-service.ts:552`) read at the span's start and end and EQUAL** (it is set at construction `:151` and by `reset()` `:593`, the only two writers, so equality excludes a restart and both diagnostics reset routes); `lost=0` or listed; attached xStock rows carrying all three readings; **the MEASURED rows/day against the §18.3 estimate**. | §2.2, §6(i), §8, §18.2-3 |
| **P12** | `getEngineByMode` mode fix + dead-branch deletion. | §12 |
| **P13** | OBJ-6 corrections: `depth-source.ts:8-12` header; am.7 on `#1083`; am.4(4) withdrawn; `ENTRY_GEOMETRY` in the row (P1). | scope OBJ-6 |
| **P14** | Step 10: System Manual `:11741` correction and table/enum text, **including `:11338`'s column count: it says 14, the table holds 17 at the ref (`schema.ts:2520-2544`) and 30 after this batch** (Langston condition 4); SIM component entry for the table, **with the line (J5): the identity is read process-wide because the counter has no mode key, so it becomes unreadable as a reconciliation once a live engine runs — a mode-keyed counter would be a proposal for Kyle's list**; `STORAGE_POLICY`; `ADJUSTMENT_FRAMEWORK` not touched (no setting changes value). **If the batch enters observation on a progress report, it owes a declared-open row in `GOVERNANCE_EXCEPTIONS`.** | §2.3, §2.4, §6(i) |

`UNAUDITED`: none — every plan item has a section above.

---

## 15. AUDIT AIDS RUN

Run at `c701a752ca1b6d1f99f1b603360d8db001d4783d` (equal to `d9c81212d` on every audited file).
- **code-refs** for `getEngineByMode`, `executionAttemptAudit`, `executionDecisionEnum`, `classifyOpenOutcome`, `STAGE_VERDICT`, `PLAIN_RETENTION_TABLES`, `rtbMetricsService`, `getLatestEquityTick`, `countEquitySymbolsUpdatedSince`, `isEquityTickingCountWarm`, `getEquityTickerUpdateAges`, `OPEN_FAIL_STAGES` — counts in the batch notes (e.g. `executionAttemptAudit` 14 refs: storage 11, schema 3; `rtbMetricsService` 128).
  - *Cannot see:* method names (`recordOpenFailed`, `getExecutionAttemptMetrics`, route handlers) — **grep used instead**; routes register on `apiRouter`, so an `app.get` search finds nothing.
- **census** per table/component: `execution_attempt_audit` 13 uses in 2 files, 0 entry points; `rtb-metrics` entry `setInterval :614`; `aee` entries `:1621`, `:1879`, `:1747`, `:1814`; `b75-retention-sweep` NOT REACHED (standalone script — correct); `active-session-reset` NOT REACHED **by import — but reached by dynamic import at `routes.ts:11117`/`:11412`: a census blind spot, followed by hand (§3).**
- **history** (commits / attributed): aee 404/250, schema 298/87, storage 208/69, rtb-metrics 35/31, equity-spot-archiver 26/24, active-session-reset 12/3, b75 46/44.
- `scripts/` is excluded from the aids' index; `scripts/analysis/paper_standard/s5_query.sql` and the governance checker were read by hand.
- **The eight blind spots:** (1) dynamic imports; (2) method/property names; (3) string-built SQL; (4) `global as any` properties; (5) route registration through a router variable; (6) standalone scripts and schedulers; (7) tests as callers; (8) `attached_assets` / `bridge` history. Each was covered by hand where it bore on a claim (1, 2, 4, 5, 6 above; 3: the four comment-only SQL lines; 7: the enum test; 8: the provenance read).

---

## 16. Self-review, REVIEWER and NOT RE-READ

**Re-checked against the object:** every line number in §5 was re-read at the ref this session; the `recordOpenFailed` count was re-derived (§0); `getEngineByMode`'s default and the non-existence of a `global.globalPaperEngine` writer were read, not recalled. **Between each `recordOpenFailed` call and its `return`** (§6(ii)) the code read at the ref holds only logs or try-wrapped archive/alert calls (`aee:7947`, whose snapshot is non-null on a pass by the return type at `aee:356-357`; `:7982`, `:7988`, `:8113`, `:9149`, `:9189`), and `processSignal`'s catch calls `recordOpenFailed(… 'OTHER' …)` only `if (i3.attempted)` — so no double count at the sites read.

**Fresh reader (mode B, claim-only), one pass:**
`REVIEWER: claim-only · "what other states of the world are consistent with the objects that would settle each of: counter global and not reset by session reset; getEngineByMode fallback inert for paper; comparator single call site; §5 return table complete; OPEN_THREW reachable only via inner-catch throw; no client/script caller of the five routes; both clocks go old in a quiet market; depth/liveness/PaperOrderPlacer mode-agnostic" · 3 hits, each re-derived at `184aadaa52e66f48e9c91983805c65416dc68c64` and corrected in place — C1 (the second reset route, via `i1RtbDiagnostics.clear()`), C4 (`OPEN_THREW` row keyed on `outcome === null`; the `classifyOpenOutcome`-throw path), C8 (placer per engine; `feed_burst` live value, now measured) · re-derived y`

**`NOT RE-READ` (load-bearing, not routed to the reader):** the 21/19 depth counts are carried from scope r2 (Langston re-read them at `5500c4dad`) except the `feed_burst` change, which is read here and its live knob value measured (§9); the 45-day basis is now the capture cadence (§10), read at `s5_query.sql:27-29` this revision. **r2 additions not routed to a reader** (Langston asked for the revision without an audit re-run): the `:7263` reach paths and the identity bound (§6(i), (iii)) — read at `a168ecbae` (`aee:7178-7265`, `:8916-8959`, `:9184-9191`); the `decisive` token positions (§9) — read at the ref.

---

## 17. Plain summary

Today the system writes a lasting record only when a trade opens or the safety rules block it. Every other reason a promoted signal fails to open — a stale price, a thin order book, a fill our paper model rejects — leaves only a counter that resets on restart. This batch writes one record per promoted signal, whatever happened, from one place, with the reason as a named type rather than text, and keeps those records 45 days so the paper-run grading can count every lost open. Nothing about whether a trade opens changes.

---

## 18. r3 — Langston's Step-2 conditions, folded in (PROCEED `1579425830961152013` at `23b639d1f18567a8d6bd117eb1b01ce171e231a2`)

**Drift check before folding (origin `e57e50549`):** commits since audit ref `d9c81212d` on every audited file — `active-execution-engine.ts`, `schema.ts`, `routes.ts`, `rtb-metrics-service.ts`, `book-state.ts`, `price-liveness.ts`, `b75-retention-sweep.ts`, `promotion-outcome-class.ts`, `active-session-reset.ts`: **0**. `storage.ts`: **1** (`0bb452b37`, B-EPOCH-PARITY-FENCE — drops `firstTradeAt` from `getLifetimeScoreboard`; touches no execution-attempt function). It shifts the execution-attempt functions **+6 lines**: create `:4731`→`:4737`, `getExecutionAttemptAudits` `:4736`→`:4742`, `getExecutionAttemptMetrics` `:4762`→`:4768`. Every `aee` cite in this document holds unchanged.

**18.1 — condition 1 (`:9189` not `:9190`).** Applied in §6(i) and §6(iii), line text quoted. At origin `aee:9189` is `if (i3.attempted) rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'OTHER', reason);` and `:9190` is `return { opened: false, stage: 'OTHER', reason };`.

**18.2 — condition 2 (bound form; no reset inside the read span).** §6(i) already states the identity as `A ≤ openFailedTotal ≤ A + N`; the `DEPLOY_WINDOWS` row stated it as an equality and is amended to the bound form (amend record appended, census re-run). `disturbs` named restarts only; the two diagnostics routes reset the counter too (`routes.ts:8875-8878` direct, `:8803-8807` via `i1RtbDiagnostics.clear()`). **Instrument:** `rtbMetricsService.stats.sessionStart` is written only at construction (`rtb-metrics-service.ts:151`) and in `reset()` (`:593`), and is exposed as `sessionStart` by `getSummary()` (`:552`) on `GET /diagnostics/rtb-metrics` (`routes.ts:8817-8821`). P11 reads it at the span's start and end; **equal ⇒ no restart and no reset in between; unequal ⇒ the span is void and restarts from the later value.** Not chosen: the `[8.8.3-I2][RTB_METRICS_RESET]` line (`:599`) — `console.log`, so it lands in `out.log`, the short-reach stream; absence there would carry no information past its reach.

**18.3 — condition 3 (pre-deploy write-rate estimate).** Object: `rtb_shadow_pool_members` rows with `promoted=true`, by UTC day, both classes, read via `dt-sql` 2026-12-13. Complete days 12-05 → 12-12 (8 days), crypto + xStock combined: **8 · 21 · 327 · 1,640 · 4,372 · 661 · 2,845 · 2,735** — mean **1,576/day**, max **4,372/day** (12-09, 4,324 of them xStock on 48 symbols). Crypto runs on few names (12-12: 2,735 promoted rows on 14 symbols).
- **Proxy, stated as an assumption:** each promoted row yields at most one attempt row, so promoted rows/day bounds new rows/day. ⚠️ **NOT RE-READ:** whether every retry Langston names ("retries re-mint per `rtb_row_id`") appears as its own promoted row in that table. If a retry can mint an attempt row without a promoted row, the proxy under-counts. P11's measured rate is the check.
- **Today's table (same read):** 492,975 rows, oldest 2025-12-02, 212,197,376 B total (heap 109,428,736 B) ⇒ ~430 B per row with indexes. Recent writes: 30-174 rows/day (OPENED + BLOCKED only).
- **Steady state after:** at the max rate, 4,372 × 45 days ≈ 196,740 rows; taking 30 columns as at most double today's per-row size (~860 B) gives **~169 MB** — below today's 212 MB. The first sweep exports then deletes **486,253** rows older than 45 days (98.6% of the table; 6,722 are newer). Deleted space is reused by later inserts; it is not returned to the disk without a full rewrite, which this batch does not do.
- **Folded into P8** (the `STORAGE_POLICY` row carries the estimate) **and P11** (the Step-7 read names the measured rows/day and sets it against this estimate). B-DB-SIZE-RELIEF's observation is not disturbed: the table shrinks at the first sweep and stays under today's size at the measured maximum.

**18.4 — condition 4 (column count).** `schema.ts:2520-2544` `executionAttemptAudit` holds **17 columns** (id, createdAt, mode, symbol, strategy, signalId, decision, blockReason, blockDetail, entryPrice, stopPrice, targetPrice, confidence, portfolioValue, riskAmount, positionSize, tradeId) and 5 indexes; this batch adds 13 ⇒ **30**. System Manual `:11338` says 14. Added to P14 beside the `:11741` correction.

**18.5 — condition 5 (outcome mapping).** Accepted as ruled: `VALIDATE_REJECTED` venue as (b2); attach set as listed. `CONSUMPTION_FRESHNESS` is (b2) **provisionally**: the Step-4 dispatch must name the mode condition that makes it mode-specific, or state that there is none — in which case it is not (b2) and is re-ruled there.

**18.6 — condition 6 (§5 arithmetic).** Rewritten in §5: 23 direct calls in rows 5-30 + 2 extra `FILL_REJECTED` sites + 2 helper bodies + `TRADE_INSERT_ERROR` + 2 self-paired + the catch = 31.
