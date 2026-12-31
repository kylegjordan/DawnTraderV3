# B-VTS-REPLAY-GAPS — Step 4 change list (r2: answers the round-1 send-back in §13)

**Batch:** B-VTS-REPLAY-GAPS (`#1265`, `#1266`; MASTER_PLAN OLD item 5). Owner CC-A (OLD Claude). Change-class: architecture.
**Plan:** `Claude Comms and Packages/Scope Files/B_VTS_REPLAY_GAPS_PRE_AUDIT.md` §5, P-1 to P-7 (cleared round 3, Discord `1581609328815898697`).
### Dispatch header (workflow-04, three fields)

| # | field | value |
|---|---|---|
| i | **DECLARED CHANGE-CLASS** | `architecture` (scope header, `B_VTS_REPLAY_GAPS_SCOPE.md:3`) |
| ii | **DOC SET FOR `architecture`** | SCOPE — **present**, `Claude Comms and Packages/Scope Files/B_VTS_REPLAY_GAPS_SCOPE.md` · PRE_AUDIT — **present**, `…/Scope Files/B_VTS_REPLAY_GAPS_PRE_AUDIT.md` · COMPLETION_REPORT — **absent, due Step 11** · BATCH_CATALOG — **absent, due Step 10** · PHASE_HISTORY — **absent, due Step 10** · SYSTEM_MANUAL — **absent, due Step 10** (replay labels, stores, units; Factor Calibration population, pre-audit §8) · SYSTEM_IMPACT_MAP — **absent, due Step 10** (B67.0 block, `:2166` `pnl_usd` → `pnl_fraction`, new writers, lock, table, retention spec) · STORAGE_POLICY — **present** (new `correlation_skip_daily` row, commit 2) · DELETED_COMPONENTS_LOG — **present** (duplicate classifier row, commit 1) · CHANGES_AND_FIXES, RUNNING_ISSUES (`#1265`/`#1266`), ADJUSTMENT_FRAMEWORK, POST_AUDIT_ROADMAP — **judged at Step 10** · PHASE_19_PLAN — **N/A, no row there** · SPRINT_TO_LIVE_PLAN — **judged at Step 10** (MASTER_PLAN OLD item 5) · MEMORY files + task list — **due Step 10** |
| iii | **STEP-2 REFERENCE** | `Claude Comms and Packages/Scope Files/B_VTS_REPLAY_GAPS_PRE_AUDIT.md`, cleared round 3 (Discord `1581609328815898697`) |

**ONE GATE: the code-diff review.** No design ruling is bundled; the four questions in §12 are about the diff as written.

**Graded ref:** `origin/migration/aws-supabase` at or after `e81a1e94c` (this file). The batch is two commits plus one merge:

| commit | what |
|---|---|
| `6f8eeea5db70b7ef13606e70f5b109a470bc4091` | P-1, P-2, P-3, P-5, P-6 (part): identity match, real result, re-score, lock, no silent defaults. 17 files, +1912 / -791 |
| `ee641ca41432844156ff1dc55ef8d9380bb62f61` | P-4, plus the vts-runner and eval-cycle parts of P-1 and P-6. 14 files, +700 / -66 |
| `23b66e305060b0887fb7be8853c81ba7ca46b80b` | merge of origin into the two commits. Three both-sides-added conflicts kept both sides; one integration edit (below) |

Review the batch as `git diff 6f8eeea5d^1 ee641ca41` plus the merge's own resolution (`git show 23b66e305` — the conflict hunks and the two integration lines). Every `path:line` below is at `origin/migration/aws-supabase` after the merge.

Checks at the merge: vitest on the 7 affected files 183/183; `check-tsc-baseline` OK at 313 (the batch dropped one baseline error, `replay-ablation.ts` TS2345, and synced the baseline in commit 1, `#680`). Before the merge: vitest on 14 related files 274/274. CI: see the Step-5 report.

---

## 1. The label set (Langston asked to see it in the diff)

`server/services/factor-replay-core.ts:63-72`:

```ts
export const VTS_REPLAY_TERMINAL_LABELS = [
  'admitted_won',
  'admitted_lost',
  'admitted_breakeven',
  'unreplayable_no_trade',
  'unreplayable_never_filled',
  'unreplayable_closed_unpriced',
  'unreplayable_result_unavailable',
] as const;
```

Seven terminal labels. Three pending reasons, which write nothing and leave `replay_completed_at` NULL (`:348`): `trade_open`, `trade_open_past_bound` (alerts), `ambiguous` (alerts). `unreplayable_real_rejected` is no longer written for a `vts_trade` row; round 1's `unreplayable_trade_open_past_bound`, `unreplayable_ambiguous_trade` and `unreplayable_legacy_no_id` do not exist.

## 2. The identity match (P-1.2)

`factor-replay-core.ts:183-210`, `findTradeByIdentity` → `open | closed | none | ambiguous`:

```ts
  const vms = vsigMs(vid);
  if (vms !== null) {
    if (!row.strategy) return { state: 'none', matchKind: 'time_key', reason: 'record_has_no_strategy' };
    const list = index.byKey.get(tradeIndexKey(row.asset_class, row.pair_symbol, row.strategy)) ?? [];
    const hits = list.filter((t) => (t.idMs as number) >= vms - VSIG_TIME_KEY_WINDOW_MS && (t.idMs as number) <= vms);
    if (hits.length === 0) return { state: 'none', matchKind: 'time_key', reason: 'no_trade_in_time_key_window' };
    if (hits.length > 1) {
      return { state: 'ambiguous', matchKind: 'time_key', reason: 'several_trades_in_time_key_window', candidates: hits.map((t) => t.id) };
    }
    return { state: hits[0].closed ? 'closed' : 'open', trade: hits[0], matchKind: 'time_key' };
  }
  // Any other `vsig_` form has no time key and is not a trade id — never guess: hold it and alert.
  if (vid.startsWith('vsig_')) {
    return { state: 'ambiguous', matchKind: null, reason: 'unrecognised_vsig_form', candidates: [] };
  }
  const t = index.byId.get(vid);
  if (!t) return { state: 'none', matchKind: 'id', reason: 'no_trade_with_this_id' };
  if (t.assetClass !== row.asset_class || t.symbol !== row.pair_symbol) {
    return { state: 'ambiguous', matchKind: 'id', reason: 'trade_identity_disagrees_with_record', candidates: [t.id] };
  }
```

The window is the round-3 direction: the trade's stamp lies within 5,000 ms **before** the signal's (`VSIG_TIME_KEY_WINDOW_MS = 5000`, T2/T3 of the pre-audit §0.0). An id that names a trade of a different instrument holds rather than scores.

## 3. The result precedence (P-2.1) — no fall-through

`factor-replay-core.ts:398-434`, `decideReplayOutcome`. Each arm tests its own condition:

```ts
  if (f && f.kind === 'net_profit' && !f.conflict && f.netProfit !== null) {   // file: fraction
    ... outcome: classifyTradeOutcome(f.netProfit), pnl_fraction: f.netProfit, pnl_raw: f.netProfit, pnl_raw_unit: 'fraction', source: 'file'
  }
  if (h && h.rows === 1 && h.pnlPct !== null) {                                   // hot archive: percent
    const fraction = h.pnlPct / 100;
    ... outcome: classifyTradeOutcome(fraction), pnl_fraction: fraction, pnl_raw: h.pnlPct, pnl_raw_unit: 'percent', source: 'archive_hot'
  }
  if (h && h.rows === 1 && h.pnlPct === null) {                                   // closed, nobody could price it
    ... outcome: 'unreplayable_closed_unpriced', source: 'archive_hot', exit_reason: h.exitReason
  }
  if (f && f.kind === 'never_filled') { ... 'unreplayable_never_filled' ... }
  const why = h && h.rows > 1 ? `hot_archive_has_${h.rows}_rows` : f?.conflict ? 'trade_files_disagree' : 'absent_from_files_and_hot_archive';
  ... outcome: 'unreplayable_result_unavailable', unavailable_reason: why
```

- **`pnl_raw` note (P-2.6):** every written outcome carries `pnl_fraction`, the raw stored value `pnl_raw`, its unit and `source`, so a percent-vs-fraction slip shows in the row itself. The unit test pins +0.4 % in the archive (40 → 0.004 → breakeven) and +0.6 %.
- **No admitted won/lost rows exist yet.** The pre-audit's staging read found no `vts_trade` row labelled `admitted_won` or `admitted_lost` (every DB match was the zero-profit breakeven, F2). So the won/lost arms are proven by unit tests only until the Step-7 dry run counts them. `NOT RE-READ` at this ref: the count is the pre-audit's, not re-taken today.
- `?? 0` on profit and `'unknown'` on exit reason are gone (P-2.2).
- A file index conflict (two files disagree on one trade) falls to `result_unavailable` with its reason, never to a guess.

## 4. Persist precedes emit, and the drain (P-1.1, P-3.1)

- `vts-runner.ts:3134` passes the trade id it built (`vtsTradeId: tradeId`) to the ablation emit, so a new crypto record names its own trade. The order is unchanged and already right: `insertOpenTrade` is awaited at `:2705` and a failed insert returns `null` at `:2714`, before the emit at `:3133`, so a record is never emitted for a trade that was not persisted.
- `drainPendingVtsRows` (`factor-replay-core.ts:508-596`) is keyset over `(evaluated_at, id)` ascending, and every write is guarded `WHERE id = $1 AND replay_completed_at IS NULL`, so a row stamped by another writer is never overwritten (`writeMissed` counts it).

## 5. Scored versus excluded on the Factor Calibration panel (P-2.5)

`drift-dashboard-aggregator.ts:1413-1416`:

```ts
  const dataRows = replayedRows.filter(r => r.outcome.startsWith('admitted_'));
  const excludedNoResultRows = replayedRows.length - dataRows.length;
```

The response gains `scoredRows` and `excludedNoResultRows` (`:697-703`, set at `:1479-1480`); `analytics.tsx` shows both beside the tertiles. `pnlUsd` → `pnlFraction` end to end (the reader's `COALESCE(..., 0)` removed). **This changes what the panel shows**, as the plan said.

## 6. The GLOBAL_KEY fix (found while wiring P-1.4)

`replay-ablation.ts` read `b67_0_alternates_retention_days` with scope `{}`; it now passes `GLOBAL_KEY`, as the new `b67_0_open_trade_wait_days` read does (`:279`, `:325`). Both rows are seeded at scope `*`.

## 7. Re-score (P-3.1, P-3.3) — reset to pending, and the off-hot refusal

`server/scripts/replay-rescore.ts`. `--dry-run` is the default; `--apply` must be given. Pass 1 decides and counts every selected row; `--apply` then runs pass 2, which re-reads and re-decides each batch before writing (`:160-207`).

- **Reset to pending:** a row whose trade is still open is put back to pending (`planWrite`, `:133-136`: outcome NULL, `replay_completed_at` NULL), so the nightly drain scores it when the trade closes. Expected on staging: about 391 rows reset.
- **Off-hot exit 2:** a closed trade whose result is unavailable and whose close falls inside a B75 warm-archive interval (or cannot be placed) counts as off-hot risk (`isOffHotRisk`, `:123-130`). `--apply` with any off-hot risk writes nothing and exits 2 (`:202-205`, `rescoreExitCode`). Expected: 0.
- Writes go in chunks; a chunk that updates fewer rows than it holds rolls back and stops.
- `import 'dotenv/config'` (`:38`) so the script runs from a shell on staging like the other `server/scripts`.

## 8. The replay lock (P-3.2)

`server/services/replay-lock.ts`: `pg_try_advisory_lock(hashtextextended('b_vts_replay_gaps.replay', 0))` on one connection checked out of the process's own shared pool (`server/db.ts`) and held for the run, released by `pg_advisory_unlock`; a failed lock or unlock statement destroys the connection instead of returning it (amended at `7d1a6fe7d`, see the lock row in §13). Taken by the nightly replay (`replay-ablation.ts:190`), the re-score (`replay-rescore.ts:313`) and the backtest (`scripts/b-new-33-factor-backtest.ts:90`). A second holder is refused and exits non-zero. Unit tests drive both paths with a fake client, plus three connection-handling cases (clean run returns it, refusal returns it, a false unlock destroys it and throws).
**Deviation:** the plan put the two-process proof at Step 3. It needs a real Postgres, which this clone does not have, so it runs at Step 7 on staging: two re-score dry runs started together, one holds, one refuses.

## 9. Correlation skips (P-4)

- `server/services/correlation-skip-recorder.ts` (new): `recordCorrelationSkip` is fire-and-forget, never throws; upserts one row per (UTC day, site, asset class, symbol, reason) with count + 1 on `correlation_skip_daily_uniq`.
- **The ten (site, reason) pairs**, pinned by CHECK constraints in the migration and by a test that compares the code's pairs to the CHECK's:
  vts_runner: config_null, interval_unsupported, series_short · signal_orchestrator: config_null, interval_unsupported, series_short, symbol_ctx_null · xstock_eval_cycle: compute_disabled, config_null, interval_unsupported.
- **S7 split** into `config_null` and `compute_disabled` (`eval-cycle.ts`, see the diff); **S8 `symbol_ctx_null` is new** (it was silent).
- **S5 and S6b no longer throw** on an unsupported interval; they count and skip, so the catch now holds only real compute failures. S2 stays an error.
- `resolveCorrelationInputs` returns `intervalMinutes: number | null` with the skip (`pair-correlation.ts:157-180`); null means the interval was unreadable.
- The duplicate cold-start warn in `vts-runner.ts` is removed; the `config_null` count replaces it.
- **Factor-path fence:** the cases in which a factor reaches `modulatedConfChain` are unchanged; the test drives each site and asserts the factor path is identical.
- **Alerts:** one info alert per process per (site, reason), dedupe `correlation-skip-first:<site>:<reason>`; one warning per process on a failed write, `correlation-skip-sink-failed`. Never per symbol.
- **Retention:** B75 plain lane, `archive: true` (archive, then remove), on `day_start`.
  **Naming deviation:** the key is `correlation_skip_daily.hot_retention_days` (90), not the plan's `correlation_skip.retention_days`, to follow the `<table>.hot_retention_days` pattern every other B75 key uses.

## 10. No silent defaults (P-5) and cleanup (P-6)

- P-5.1 / P-5.2 landed earlier at `d2c0ab8d9` (already shown to you at Step 2): a missing retention constant alerts and skips the delete; a missing emit flag alerts once and keeps emitting.
- P-1.4: `b67_0_open_trade_wait_days` = 10, migration `2026-12-13-b-vts-replay-gaps-open-trade-wait.sql` + rollback (both in git; MANIFEST lists the forward file); a missing row refuses with an alert.
- P-6: the duplicate `classifyTradeOutcome` in `replay-ablation.ts` is deleted (`DELETED_COMPONENTS_LOG.md`, archived `.removed`); the stale headers and the "active trading is OFF" comment are corrected in `replay-ablation.ts`, `factor-replay-core.ts`, `vts-runner.ts`, `eval-cycle.ts` and `analytics.tsx`.

## 11. The merge's integration edit

Origin's row-8a batch (B-OPEN-REFUSAL-DURABLE-ROW) added `execution_attempt_audit` to the same B75 list. Both entries are kept. `archive-count-estimate.ts`'s header enumerates the plain-lane tables and its test pins that text, so `execution_attempt_audit` was added to both (`archive-count-estimate.ts:25-26`, test `:181`).

## 12. What I want ruled

1. The label set and precedence as written (§1, §3).
2. Reset-to-pending for an open trade in the re-score, rather than leaving its old label (§7).
3. The retention-key naming deviation (§9).
4. Moving the two-process lock proof to Step 7 (§8).
5. Anything in the diff that does not match the plan.

Not yet done, and not part of this review: the Step-7 dry run (Langston reads its counts before `--apply`, outside 02:00-04:30Z); deploy waits for B-ENTRY-GATE to close; `SYSTEM_IMPACT_MAP.md:2166` at Step 10.

## 13. Round 2 — the round-1 send-back (Discord `1581660699443073207`, at `9c12e6af1`)

One commit on top of the three above (sha in the round-2 dispatch). Every item below is in that commit unless it says Step 7.

| item | disposition | where |
|---|---|---|
| **F1** the retention sweep deletes rows still pending | **Folded, counted, alerted — not excluded.** The delete now returns `(id, source_type, replay_completed_at)`; rows deleted with `replay_completed_at IS NULL` are counted in total and by source, logged as `deleted_while_pending=… by_source=…`, and raise one `breakage`/`warning` alert (dedupe `ablation-retention-deleted-pending`, metadata carries the count, by-source split and retention days). Pending rows are still deleted: retention is the storage contract, and a pending row past it is the defect the alert names. | `server/scripts/replay-ablation.ts` (ReplayStats fields + retention block); test `b-vts-replay-gaps-retention.test.ts` "rows deleted while pending…" (4 rows, 3 pending, split `vts_trade:2 active_signal:1`, one alert; completed-only deletes raise none) |
| **F2** "Real Reject / Alt Admit" no longer means anything, and `bothAdmitCount` counts unscorable rows | **Fixed.** `realRejectAltAdmitCount` is retired from the SQL, the interface, the row type and the mapping, and from the Analytics ablation table, which now shows the existing `unreplayable` count as **Unscorable**. `bothAdmitCount` gains `replay_outcome->>'outcome' LIKE 'admitted_%'`, because every VTS write (unreplayable ones included) carries `notes='pre_b67_5_both_admit'`. The `unreplayable` comment lists the current labels; `unreplayable_real_rejected` survives only on rows the re-score has not yet reached. Readers grepped: the only UI reader was `analytics.tsx`; no test read the retired field. | `server/services/drift-dashboard-aggregator.ts`; `client/src/pages/analytics.tsx` (interface, header, cell, legend) |
| **F3** the keyset cursor drops microseconds, so the boundary row re-enters the next batch | **Fixed in both drains.** Each SELECT also returns `evaluated_at::text AS cursor_at` — Postgres's own text, microseconds and offset kept — and the cursor carries it verbatim into `(evaluated_at, id) > (${at}::timestamptz, ${id})`. No JS `Date` touches the cursor. | `server/services/factor-replay-core.ts` `drainPendingVtsRows`; `server/scripts/replay-rescore.ts` (`RescoreRow.cursor_at`, `selectBatch`, the pass loop); test "keyset cursor keeps microseconds": 5,003 rows sharing one millisecond, distinct microseconds — 5,003 selected, none twice, and the second batch's cursor is row 5,000's text exactly |
| **F4** skip writes are one UPSERT per skip, inside the per-signal loop | **Measured at Step 7 against a threshold registered here, before the data.** Sites: `signal-orchestrator.ts:1997/2027/2034/2039` (inside the per-rawSignal loop from `:1868`) and `xstock_spot/eval-cycle.ts:1406/1408/1413`. Instrument: the table's own counter — over one full staging hour after deploy, ΔΣ`count` in `correlation_skip_daily` is the UPSERT count for that hour; denominator, the same hour's Δ(`n_tup_ins`+`n_tup_upd`) summed over every app table in `pg_stat_user_tables`, and the cycle count from the orchestrator log. **MATERIAL if either:** skip UPSERTs ≥ 10% of the app's row writes in that hour, **or** ≥ 5 per second averaged over the hour. **If material:** latch per `(day, site, class, symbol, reason)` in memory and flush the counts on a timer and at shutdown, as a Step-9 iteration. **If not:** recorded as measured and closed. Positive control: the hour must show ΔΣ`count` > 0, or the hour is not a reading. | Step 7 |
| **Lock client deviation** | **Changed at `7d1a6fe7d`.** Neither the plan's `createSnapshotSweepClient()` (pre-audit P-3.2) nor the dedicated `createReplayLockClient()` this table first recorded. The dedicated client opened a new direct database login, which the B-DB-HELPER-RETIRE default-deny register does not admit: `validate.mjs` refused `server/services/replay-lock.ts` and turned the branch's Test Suite red (run 49111261741, `validator.test.mjs:65`). The lock now takes its connection the way `cron-occurrence-runner.ts` `withJobLock` does: `pool.connect()` on the process's own shared pool. No new login, no register entry. Each replay writer runs as its own process (npm `b67:replay-ablation`, `vts:replay-rescore`, the backtest script), so the lock holds one of that process's ten slots, never the app's; the pool's 25 s statement bound applies only to the lock and unlock statements. Lost against the first version: the `application_name` label, so a held lock is found in `pg_locks` by its advisory key, not by connection name. The sweep's factory was still not used: it would tie the lock to a B75 module. | `server/services/replay-lock.ts`; `b-vts-replay-gaps-rescore.test.ts` "withReplayLock connection handling" |
| **Breakeven rows the re-score does not touch** | **Added to the dry-run report.** A new line beside BEFORE prints `admitted_breakeven` rows whose source is not `db` (left as written), by source and asset class, so the untouched remainder is visible next to the selected set. | `server/scripts/replay-rescore.ts` (`countBreakevenKept`, `formatRescoreReport`); test asserts the line, its total and its position before AFTER |

Checks on this commit: vitest on the three replay test files 50/50; `check-tsc-baseline` OK at 313 (no change, no sync needed).

## 14. Round 2 folds (Langston PROCEED, Discord, 2026-12-13T13:49Z)

Two folds he made conditions of the Step-5 push; both in the commit named in the fold notice.

| fold | disposition | where |
|---|---|---|
| **1** the amber Pre-B67.5 note still said Both Admit equals Replayed | **Rewritten.** After F2, Both Admit counts only scored rows (the admitted_* predicate at the aggregator), so the note now says the replayed rows with no result to score are counted under Unscorable instead. | `client/src/pages/analytics.tsx` (the Pre-B67.5 note) |
| **2** F3 fenced only on the re-score drain | **Mirrored onto `drainPendingVtsRows`, the 04:00 path.** The test drives the real function against a fake database that compares timestamps at microsecond precision: 5,003 rows, batch boundary inside one millisecond. It asserts the second select carries the boundary row text verbatim and every row is selected and written once. Two controls: the fixture boundary shares a millisecond, and the fake re-reads rows for a millisecond cursor. Hand mutation proof: a Date-ISO cursor fails the test. Listed on the mutation-anchor `not_harnesses` (its replace calls reshape fixture strings). | `server/tests/unit/b-vts-replay-gaps-drain-keyset.test.ts`; `scripts/crew-tooling/mutation-anchor-manifest.json` |

Checks: vitest on the six replay test files 90/90; `validate.mjs` clean; `mutation-anchor-check --ci` 0 findings; `check-tsc-baseline` OK at 313.

## 15. Open disposition at Step 6 — 2026-12-17

Alert `8eeae64e-7e60-4020-bf62-bc123210f0d8` fired at 15:33:25 UTC. The checker replay over its 300-commit window at `ada8a1d84` reproduced the 98-hour deadline warning. It classifies `1f9c6b2af` (the mutation-anchor registry update at 2026-12-13 13:58:10 UTC) as the latest code-bearing commit in that window. Coltrane confirmed the OPEN disposition at 16:52:11 UTC and identified `79e7fa128` at 09:41:58 UTC that day as the first of eight shared commits the checker classifies as code. It added the pre-audit measurement scripts. The first runtime change followed at `d2c0ab8d9` at 10:40:46 UTC. The declaration uses the earlier checker-classified commit to preserve the open age.

Declare the batch open in `GOVERNANCE_EXCEPTIONS.md`. Step 6 awaits Entry Gate parent close after D P6/P8, the INFRA deploy-tool release, and PM clearance for the exact aggregate and staging slot. Entry Gate P7 is filed at `80bbcd963`. Deploy Windows row 138 still ties the first 04:00 UTC replay and the first week of evidence to the qualifying deploy. The declaration supplies the overdue governance record. The open-age backstop, staging conditions, Step 7 evidence and final governance remain due.

Keep the deadline alert active and unacknowledged through reviewed shared placement. Read the exact row after the natural governance tick. If it remains active after the checker has successfully read the published declaration, use the shared commit as evidence for the owner disposition.


## 16. KD-284(1) offline Step 6 preflight, 2026-12-31

**Author re-read.** Used the Step 6 deploy skill, the S11 OLD handover §2, MASTER_PLAN OLD item 5, and the reviewed checklist in §§7–15 above. Re-read the Replay writer, re-score, shared lock, dashboard aggregator and both migration pairs at reviewed `06bc3c5e5575c50b852929e56d24b715d73719ed` (Langston `1581672385520730164`, exact CI `49132534311`, 4/4). Compared those paths with fetched shared `7b5c3284c4278ca5493a966318f4993abac28858` (exact CI `52905597395`, 7/7).

- The re-score defaults to dry run and requires explicit `--apply`. It refuses when the wait constant is missing, refuses the apply when the first pass finds an off-hot risk, and stops if a risk is found during apply. Completed chunks stay written. Each chunk rolls back on a row-count mismatch. Both outcome and completion time reset to NULL when a row returns to pending. The lock uses one connection from the process pool and the tests drive refusal and release paths with a fake client.
- Shared's `4c316c10e` replaces the inline predicate with the constant shared by the disk-retention floor. The cohort remains `admitted_breakeven` with source `db`, plus `unreplayable_real_rejected`. The current dashboard keeps the reviewed `admitted_%` condition on Both Admit. Its later aggregator edit adds archive operational counters.
- The manifest lists the two forward migrations. Both rollback scripts call for the previous executable to be restored first. The correlation rollback drops the hot tally, then removes the retention constant and migration ledger entry. Include that data disposition and B75 scope in the exact rollback rehearsal before changing those objects.
- **Rollback reader check.** The last recorded serving build `cb572666b8526b8cb81b48d6fb9374c825a29246` counts Both Admit solely by `notes` (aggregator lines 548–556). The reviewed writer sets `notes='pre_b67_5_both_admit'` even for `unreplayable_no_trade` (core lines 359–365 and 398–405). That concrete row would count under both Unscorable and Both Admit on the older reader. The reviewed reader adds the admitted-outcome predicate. This is a source comparison against the retained serving build, which is not the nominated Replay rollback. Require a compatible previous build or a separately reviewed recovery disposition if the same reader is in the nominated pair. Prove the exact prior reader against the candidate's scored, unscorable and pending rows before deployment.

**Offline tests.** On the reviewed snapshot, the six existing factor replay and Replay Gaps suites passed 90/90. On fetched shared, those six plus Outcome Corpus Capture P2 passed 111/111. The initial local export missed `drizzle/migrations`, so six fixture reads failed. Restored that directory from the same commit and reran all six suites. Both completed runs used Vitest 3.2.4 and Node 22.18.0, with a localhost-only test connection string. Local transcripts are under `out/vts-replay-gaps/2026-12-31-kd284/`.

**Step 6 return.** Entry Gate parent close after D P6/P8 comes first. PM then names the exact aggregate, incumbent and rollback SHA and the staging slot, with the Jan 6 21:17 UTC lower bound and all protected windows. Recheck exact review and seven CI jobs, installed deploy-tool pair and the window register. On the exact pair, rehearse migration and rollback order and prove old readers can handle the candidate's persisted rows. Keep any new trading behavior in the aggregate switched off where supported. The Replay re-score retains its independent Step 7 dry-run review before `--apply`.

**Step 7 gates carried.** Protect 03:55 UTC through the end of the first natural 04:00 replay and the first-week observation. Run the two-process lock proof and the one-hour correlation-write measurement in their approved windows. Review the dry-run counts, archive coverage and off-hot guard before a separate `--apply` outside 02:00–04:30 UTC. OBJ-5(c) remains held. NEW row 103 waits for the reviewed Step 7 apply evidence. This offline check completes no staging gate. The active Database Size Relief Step 10 return is Jan 4 at 06:00 UTC, or an earlier due item.
