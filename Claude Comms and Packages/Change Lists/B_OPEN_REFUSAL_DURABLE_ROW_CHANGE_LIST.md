# B-OPEN-REFUSAL-DURABLE-ROW (row 8a, #1083) — Step 4 change list

**Owner:** CC-C (ANALYST Claude) · **Reviewer:** Langston · **Step:** 4 of 11 · **r2** (answers your CHANGES-NEEDED, msg 1581654798980096222, at ab3585c9a)

## r2 — what changed, finding by finding

| # | your finding | r2 |
|---|---|---|
| 1 | the lost-row count had no production reader, and "reset only by a restart" was wrong | **Fixed in code.** The count moved into `rtbMetricsService` beside `openFailedTotal`: `recordPromotionAuditLost`, zeroed in `reset()`, returned by `getSummary().promotionAuditLost`, so `GET /api/diagnostics/rtb-metrics` carries it. The module-level map and `getPromotionAuditLost` are deleted. The writer is now the exported `writePromotionAttemptRow`. |
| — | test gap: non-throwing property only source-fenced | **Three behavioural cases added** (§8 of the test file): a rejecting insert resolves and counts `REFUSED|true`; a throw-before-outcome row counts `REFUSED|null`; a good insert counts nothing and `reset()` zeroes the count. **Mutation-proved:** moving the await outside the try fails the first two. |
| 2 | §5 rollback line false | Corrected: the enum rollback DELETES REFUSED rows; export first. |
| 3 | §10 window description false | Corrected: the committed window is 09-14 → 09-28; the post-deploy start is a requirement row 156 sets, not a property of the file. |
| 4 | §12.7 under-lists the unruled set | Full list written; disposition: added to row 156 Step 2. |

## Header (the three Step-4 fields)

| # | field | value |
|---|---|---|
| i | **DECLARED CHANGE-CLASS** | `architecture` (scope header, verbatim) |
| ii | **DOC SET, ROW BY ROW** | see table below |
| iii | **STEP-2 REFERENCE** | `Claude Comms and Packages/Scope Files/B_OPEN_REFUSAL_DURABLE_ROW_PRE_AUDIT.md` (r3, `f41c278b0`; your PROCEED 1579425830961152013 at `23b639d1f18567a8d6bd117eb1b01ce171e231a2`; your six conditions are §18) |

| document (architecture set) | state now |
|---|---|
| SCOPE | present — `Scope Files/B_OPEN_REFUSAL_DURABLE_ROW_SCOPE.md` (r2 `b4fd89d3e`) |
| PRE_AUDIT | present — path above (r3 `f41c278b0`) |
| COMPLETION_REPORT | absent — Step 11 |
| BATCH_CATALOG | absent — Step 10 |
| PHASE_HISTORY | absent — Step 10 |
| SYSTEM_MANUAL | absent — Step 10 (P14: the 14-column statement at :11338 → 30; the attempt-audit paragraph at :11741) |
| SYSTEM_IMPACT_MAP | absent — Step 10 (new entry, J5 lineage) |
| DELETED_COMPONENTS_LOG | **present in this diff** — `logExecutionAttempt` + `auditSignalId` + the two inner writers, archived `.removed` |
| STORAGE_POLICY | **present in this diff** — the table's retention row (45 d hot, archived by B75) |
| RUNNING_ISSUES | present in this diff (one line on #1083); final entry at Step 10 |
| CHANGES_AND_FIXES, ADJUSTMENT_FRAMEWORK, POST_AUDIT_ROADMAP | judged at Step 10 |

## The graded ref and the commits

**Code ref: `1f3477a289b48ddc6ea2852d66400f3b046660ba`** (the merge holding all three code commits). This change list and the statement-8 re-ruling below land in one later commit on top; its sha is in the dispatch.

| commit | what |
|---|---|
| `5a345eb246f08fb9e6e3c94af78915ce9567639c` | P4 — typed refusal kinds: `BookStateResult.decisive`, `LivenessResult.kind` |
| `60a4db0d4f91d2e29551e35834fba1673c2cef1f` | P1-P3, P5-P13 — the one writer, the outcome payloads, schema, two migrations + rollbacks, retention, storage totals, the mode-keyed lookup, S5 statement 8, tests, fences (28 files) |
| `ee7e40e20ef55ae637289ad8eedef7d755371cf7` | the epoch-forward fence's rollback population 159 → 161 (this batch's two rollbacks) |

Whole-batch diff: 33 files, +1464 / −174 (`git diff --stat 5a345eb24^ 1f3477a28 -- <batch paths>`).

## CI

Run 49109404724 on `1f3477a28` was **cancelled by the next push** (the branch's concurrency group), not failed. The run that contains it is 49109629914 on `e79aafab5`, in progress at writing. Step 5 reads the 4/4 on the newest run containing this change list's commit.

## Local checks

- `tsc --noEmit`: 314 errors = the clean-tree baseline (no new error). **r2:** 313 on the r2 tree after pulling origin; no error in any batch file. NOT RE-READ against a fresh clean-tree count.
- **r2 vitest:** the batch test file plus the two partial `rtb-metrics-service` mockers (`b-entry-consumption-freshness-engine`, `b-xstock-paper-reset-routes`): 3 files, 61 pass, 5 skipped. The two full-replacement mockers (`b-engine-heartbeat-dead-paths`, `b-engine-stop-duration-column`) also run green, 2 files / 32 pass.
- vitest, the 12 directly relevant files: 289/289 pass, including the new `b-open-refusal-durable-row.test.ts` (23 cases) and `b-rollback-epoch-forward-fence.test.ts` 29/29.
- Full suite: clean tree 22 files / 21 tests failing; with this batch 28 / 30. The 9-test difference was 13 fence-wording failures (all fixed — table below) less the `b79-0n` flake (passes 4/4 alone). The clone-only failures come from the `.claude/worktrees` folder, which CI does not have.

---

## 1. The one writer (P2) — `server/services/active-execution-engine.ts`

**BEFORE:** three write sites — the guardrail `BLOCKED` write inside `processSignal`, the `OPENED` write after `openOrder`, both through the engine-gated `logExecutionAttempt` (skipped when the engine was not running) — and **no row at all** for any other refusal.

**AFTER — the choke point (`aee:7233-7258`):**
```ts
let outcome: OpenOutcome | null = null;
let verdict: PromotionVerdict = 'RESTORE_CHEAP';
let finalizeResult: string | null = null;
let openThrew: unknown = undefined;
try {
  outcome = await this.executePromotedSignal(signal, admittingRun);
  verdict = classifyOpenOutcome(outcome);
} catch (openErr) {
  openThrew = openErr;
  ...
} finally {
  try {
    const _fin = await readyToBuyService.finalizePromotion(signal.id, verdict);
    finalizeResult = String(_fin);
  } catch (finErr) { ... }
}
await this.recordPromotionAttemptRow(signal, outcome, verdict, finalizeResult, openThrew);
```
One row per committed promotion, after the claim is handed back, before the outcome branch, and nowhere else.

**The writer (`writePromotionAttemptRow`, module level, r2)** never throws: the build and the awaited insert sit in one try. A failed insert is counted by `rtbMetricsService.recordPromotionAuditLost(decision, attempted)` keyed `decision|attempted`, and logged `[B-OPEN-REFUSAL-DURABLE-ROW][AUDIT_ROW_LOST:<mode>]`. The count lives beside `openFailedTotal`, is zeroed by the same `reset()`, and leaves the process through `getSummary().promotionAuditLost` → `GET /api/diagnostics/rtb-metrics` (the route spreads `...summaryRest`). The engine method `recordPromotionAttemptRow` is now a one-line call into it. No not-running skip.

**The mapping (`buildPromotionAttemptRow`, `aee:440`):**
```ts
const decision = outcome === null ? 'REFUSED'
  : outcome.opened ? 'OPENED'
  : outcome.stage === 'GUARDRAIL_BLOCK' ? 'BLOCKED' : 'REFUSED';
...
if (outcome === null)        { openFailStage = 'OPEN_THREW'; stageKind = null; attempted = null; }
else if (outcome.opened)     { tradeId; openFailStage = null; attempted; errorText ??= postOpenError; }
else { openFailStage = outcome.stage; stageKind; attempted;
       if (decision === 'REFUSED') { blockReason = null; blockDetail = outcome.reason; } }
```

## 2. BLOCKED keeps its meaning (P3)

**BEFORE (deleted):**
```ts
this.logExecutionAttempt({ mode, symbol, strategy, decision: 'BLOCKED',
  signalId: this.auditSignalId(signal, 'BLOCKED'), blockReason: riskCheck.code as any,
  blockDetail: riskCheck.reason, entryPrice, stopPrice, targetPrice, confidence })
```
**AFTER:** the same columns ride on the outcome to the one writer:
```ts
return { opened: false, stage: 'GUARDRAIL_BLOCK', reason: ..., code: riskCheck.code,
  audit: { blockReason: riskCheck.code as InsertExecutionAttemptAudit['blockReason'],
           blockDetail: riskCheck.reason, entryPrice, stopPrice, targetPrice, confidence } };
```
`logExecutionAttempt` and `auditSignalId` are deleted (DELETED_COMPONENTS_LOG, archived `.removed`).

## 3. Typed kinds (P4, `5a345eb24`)

- `book-state.ts`: `BookStateResult = Base & ({state:'hollow'; decisive:string} | {state:Exclude<BookState,'hollow'>; decisive:null})`. Every hollow return names its deciding token (absent_bid, absent_ask, spread_blown, bid_collapsed, ask_spiked, feed_burst, mark_deviation). `reasons` can carry feed telemetry ahead of the deciding token, so the record reads `decisive`, never an array position. Records-only: no decision reads it.
- `price-liveness.ts`: `LIVENESS_REFUSAL_KINDS` = no_data, sparse_snapshots, flat_last, liveness_config_missing, liveness_timeout, liveness_query_error, liveness_error. `LivenessResult = {live, reason, kind}`. 7 declared, 7 reachable, 0 conditional (pre-audit §9).

## 4. Feed readings on the attach set (P5)

```ts
return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind,
  ...(_openClass === 'xstock_spot' && depthKindTakesFeedReadings(_gate.kind)
    ? { audit: readXstockFeedReadings(signal.symbol, _gate.kind.startsWith('hollow_book:')) } : {}) };
```
`FEED_READING_DEPTH_KINDS` (`aee:~382`) = stale_book, no_book, hollow_book:absent_bid / absent_ask / spread_blown. `readXstockFeedReadings` (`aee:399`) is called at the depth gate, the liveness gate, the consumption-freshness gate and one more site (`:7901`, `:7920`, `:8136`, `:8972`). Crypto and the out-set kinds carry none (NULL).
`equity-spot-archiver.ts` adds `getEquityTickerUpdateAtMs(symbol)` → `lastTickerUpdateAt.get(symbol.toUpperCase()) ?? null` — **null is "never seen", never "just now"**.

## 5. Schema + migrations (P6)

- `execution_decision` gains `REFUSED`, in its own file (`2026-12-07-b-open-refusal-enum.sql`) because a value added by `ALTER TYPE … ADD VALUE` cannot be used in the transaction that adds it. Ordered first in MANIFEST.
- `2026-12-07-b-open-refusal-durable-row.sql`: 13 nullable columns, **no defaults** (open_fail_stage, stage_kind, attempted, rtb_row_id, promotion_verdict, finalize_result, asset_class, error_text, frame_age_ms bigint, update_age_ms bigint, cohort_t integer, cohort_warm, feed_read_enabled) + the retention seed `data_lifecycle.execution_attempt_audit.hot_retention_days = 45` with an in-migration assertion (exactly one row, positive jsonb number). 17 + 13 = 30 columns.
- Both rollbacks are tracked in git. **The enum rollback is a full type rebuild** (Postgres cannot drop an enum value): it **DELETES every `REFUSED` row first** (they cannot be cast to the old type — `2026-12-07-b-open-refusal-enum-rollback.sql:22`), so export them before running it if they are wanted; it then rewrites the table under an ACCESS EXCLUSIVE lock, and runs after the durable-row rollback, on the previous sha. *(r2: this line wrongly said it "refuses if any REFUSED row exists" — FINDING-2.)*
- All `.sql` files are CRLF in the working copy (core.autocrlf); the repo blobs are LF.

## 6. Retention (P8) — `server/scripts/b75-retention-sweep.ts`

```ts
{ table: 'execution_attempt_audit', timestampColumn: 'created_at',
  retentionConstantName: 'execution_attempt_audit.hot_retention_days', archive: true },
```
45 d = three 14-day capture intervals. Write-rate basis (pre-audit §18.3): 8 · 21 · 327 · 1,640 · 4,372 · 661 · 2,845 · 2,735 per day, mean 1,576, max 4,372. **NOT RE-READ** at this ref.

## 7. Dashboard totals (P7) — `server/storage.ts`, `server/routes.ts`

`REFUSED` is counted **beside** the attempt totals (`refused`, `last24hRefused`), never inside. `totalAttempts = opened + blocked` keeps its pre-batch meaning, because `routes.ts` divides opened and blocked by it; counting REFUSED there would lower both rates with no change in behaviour. `routes.ts`'s decision cast now admits `'REFUSED'`.

## 8. The mode-keyed lookup (P12) — `server/services/active-engine-service.ts`

`getEngineByMode` / `getOrchestratorByMode` called the manager getter with **no mode** (default paper), so a live caller with no live manager got the paper engine. Now keyed by `mode`; the `global.globalPaperEngine` / `globalPaperOrchestrator` fallbacks are deleted (nothing writes them — `routes.ts` holds a module-local const of that name). No manager for the mode ⇒ null.

## 9. depth-source header (OBJ-6(a))

The header now says what the code does: it reads the **newest** snapshot row with a per-side verdict and a crossed flag; only `allowLastTwoSided` callers fall back to the last two-sided row.

## 10. S5 statement 8 — `scripts/analysis/paper_standard/s5_query.sql`

Statement 8 (`:193`) buckets the window's REFUSED rows into OUT / b / b2 / c / published / UNRULED. **Fixture-only until the deploy**: its window CTE is hard-coded to the r-series fixture window — **2026-09-14T21:46:59Z → 2026-09-28T21:46:59Z, about three months BEFORE this batch deploys** — and must be replaced at row 156's anchor. **The requirement:** the replacement window must start at or after this batch's deploy, so no pre-deploy row (which carries no REFUSED decision) can enter. Nothing in the file enforces that today; row 156 Step 2 sets it. *(r2: this line wrongly described the current file as already post-deploy — FINDING-3.)*

### 10a. Your condition 18.5 — CONSUMPTION_FRESHNESS: **no mode condition; re-ruled (b2) → (b)**

**The object:** the gate at `aee:8118-8137`:
```ts
const _consumption = assessConsumptionFreshness(_gate.snapshot, _gate.warmthMaxAgeMs);
if (!_consumption.fresh) {
  recordDepthGateBlock(_openClass, _consumption.reason);
  rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'CONSUMPTION_FRESHNESS', _consumption.reason);
  return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.kind, ... };
}
```
- `assessConsumptionFreshness(snapshot, limitMs, nowMonoMs = performance.now())` (`depth-source.ts:305`) takes **no mode**.
- The mode tests between the depth gate and `openOrder` are `aee:7763` (`_exploOpen`), `aee:7983` (`if (this.mode === 'paper')`, the validate block) and `aee:8072` (`_fillExplo`). **None encloses the consumption gate** — it runs in both modes, reusing the depth gate's snapshot and threshold.
- Its two kinds: `stale_at_consumption` (our gate-time snapshot aged past the warmth limit across our own elapsed time) and `consumption_clock_invalid` (our snapshot or clock read invalid).

**Ruling proposed: (b).** Not (b2) — it is not a paper-side execution model, since it has no mode branch. Not (c) — neither kind decides on the market; both decide on our own state. Same class as DEPTH_GATE `stale_book`, already (b). Fail-closed: zero, or each root-caused.

**AFTER:**
```sql
     when open_fail_stage = 'CONSUMPTION_FRESHNESS' then 'b'
     when open_fail_stage in ('FILL_REJECTED','MAKER_MARKETABLE_DROPPED','ENTRY_GEOMETRY','STOP_DISTANCE_AT_FILL') then 'b2'
```
**NOT RE-READ** by a fresh reader: the no-mode-branch claim. Its object is above (one call, one function signature, three mode tests).

---

## 11. Other batches' fences that changed, and why

| test file | change | why |
|---|---|---|
| `b-rollback-epoch-forward-fence` | rollback population 159 → 161 | this batch adds two tracked rollbacks |
| `b-balance-session-pairing-block-reason-enum` | 4 lines | the guardrail cast is now typed (`as InsertExecutionAttemptAudit['blockReason']`, no `as any`); still exactly one writer passing the guardrail code into the column |
| `b-balance-session-pairing` | 11 → 14 | its P11 null-contract fence counts every `portfolioValue` mention in the engine; the batch adds three (the audit-payload key list at `aee:342` among them) |
| `b-entry-consumption-freshness-engine` | 10 lines | a successful open now also carries the OPENED audit payload, so `toEqual` became `toMatchObject` plus a no-`postOpenError` check |
| `b-entry-consumption-freshness` | 3 lines | the refusal return is now multi-line (it carries the xStock feed readings) |
| `b-entry-gate` | 2 lines | the INVALID_TARGET return now carries `attempted: false` |
| `b-price-feed-coverage-inc0` | 8 lines | the cold-tick refusals now carry a typed `kind` (`cold_tick:absent` etc.) through to the depth result |
| `b-price-side-8a-p4b-paper-xstock` | 10 lines | its read-count fence now admits a third ticker read: the audit-only `readXstockFeedReadings` (decides nothing); the exit loop and entry gate still read once each |
| `b-rtb-promotion-retry-storm` | 5 lines | each global refusal now states `attempted: false`; SIZING_INVALID states `attempted: true` |
| `b-xstock-bid-trigger-reland-incc` | 2 lines | the venue-pause depth refusal now carries `kind: 'venue_transition_pause'` |
| `b1250-engine-wiring` | 3 lines | the OPENED audit write moved into the `_openedAudit` payload the one writer books |
| `b8c-switch-on-wiring` | 2 lines | the GUARDRAIL_BLOCK return is now multi-line (it carries `audit`) |

Each pinned text this batch changed. The only fences whose asserted shape grew are the read-count fence (p4b: one more ticker read, audit-only) and the null-contract count (three more mentions); neither changes what a decision reads.

---

## 12. Judgement calls to attack

1. **The feed-reading attach set** — stale_book, no_book, hollow absent_bid / absent_ask / spread_blown, all liveness kinds, CONSUMPTION_FRESHNESS. Too wide or too narrow?
2. **`block_detail` holds the reason on REFUSED rows** (`block_reason` NULL) — reuse of a column, or should REFUSED carry its own?
3. **The lost-row key includes `attempted`**, so the open-failed identity can add back exactly the lost refused-attempted rows.
4. **The open-failed identity uses the bound form `A ≤ openFailedTotal ≤ A + N`** with `sessionStart` read at both ends (§18.2).
5. **`postOpenError` → `error_text` on OPENED rows.**
6. **`promoted_signal_exception` with `attempted=false`** reads UNRULED in statement 8 — fail-closed, deliberately.
7. **Unruled kinds in statement 8 (r2 — the full set, FINDING-4):** the else branch reads UNRULED for `hollow_book:spread_blown`, xStock `insufficient_depth` / `thin_book`, **and also** `cold_tick:absent`, `cold_tick:observed_false`, `cold_tick:tick_age_invalid`, `depth_verdict`, `venue_transition_pause`, `implausible_spread_entry`, `hollow_book:bid_collapsed`, `hollow_book:ask_spiked`, `hollow_book:mark_deviation`, `hollow_book:feed_burst`. Any UNRULED row blocks the verdict, by design. DISPOSITION: added to row 156 Step 2 (each kind ruled into OUT/b/b2/c/published there) — no new slot.
8. **The LEVEL_REBASE and ENTRY_WINDOW settings arms** split (b) settings-unresolved from (b2) fill reasons.
9. **The CONSUMPTION_FRESHNESS re-ruling** (§10a).
10. **Storage totals exclude REFUSED** (§7).
11. **Not unit-tested:** the real-Postgres insert of a REFUSED row. The enum value and columns are proven only by the migration's own assertions at deploy.

## Dec 17 joint Step 6 readiness with row 8b

Shared `27835861797545b4b984aa7c897801c8a281b3b5` contains both Step 5 pins. The three reviewed forward migrations are byte-identical to the combined review base `39e08ee945587b4d6ad885bbcd1d9da86c5cfacd`. Of the 44 runtime, migration and analysis paths gathered from the two implementation series, the migration manifest, the retention sweep and the active execution engine differ from that base. Outcome Corpus Capture changes the shared engine file (`43135352f`). Verify the selected cutoff and every intervening owner change before the slot.

Staging last deployed `bf656884c9523498dafe1428f7a2ea5bf43d88ba`, restart 730. The Dec 17 read found 13 pending manifest entries for this shared head, including the two 8a migrations, the 8b extension and the expired Bar Availability R2'' start migration. The ledger returned 234 applied SQL names, including the serving NetEV refusal migration control. Both historical applied names outside this manifest appear in the checked-in `scripts/dt-deploy-allowed-orphans.txt`. At booking, repeat the complete pending and unmatched-migration census, reconcile the installed allowlist against the exact target and fallback, and confirm the installed deploy tool with INFRA.

Read-only schema baseline at 2026-12-17T14:18:02Z: `execution_attempt_audit` had 0 of the 13 row 8a columns and 0 of the 14 row 8b columns, with the existing `decision` column present as a control. Its enum contained `OPENED` and `BLOCKED`, and the 8a retention seed was absent. The constant read returned the existing Bar Availability start as a control. After the joint deploy, expect all 27 columns, the three enum labels including `REFUSED`, and a positive numeric retention seed at wildcard scope. The migration seeds 45 for a new entry and preserves any existing valid value.

Return after NEW row 9j and PM's joint slot, with exact reviewed green CI and an observation-window census. Re-register the stale row before the joint evidence read. The 8a rollback rebuilds the enum and deletes REFUSED rows. Export those rows before any approved schema rollback and account for the 8b epoch boundary under its reviewed rollback. Step 7 needs the attempted-refusal identity within one boot, a qualifying retention sweep, and row 8b's session NULL rates by class and migrate-to-restart epoch gap.
