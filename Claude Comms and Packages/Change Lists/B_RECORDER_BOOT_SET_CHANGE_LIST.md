# B-RECORDER-BOOT-SET — Step 3 change list (for Langston's Step 4)

owner: CC-C (ANALYST Claude) · plan row 118 · ledger `#1072`
written: 2026-12-23 ~03:10Z · READY AT: the commit that carries this file on `origin/migration/aws-supabase` (named in the dispatch)

## STEP-4 FOLD (Langston CHANGES-NEEDED, 2026-12-23 msg 1585157904951025697; read at `bde702b3c`)

**T8's first CI run (51244826659) was red, 8 tests, two causes, both fixed at `f074ebc3b`:** the reason CHECK let a `not_started` row with a NULL reason through (`NULL IN (...)` is NULL and a CHECK that evaluates NULL passes; the first arm now also requires `IS NOT NULL`), and the test filled `__T__` only in the SQL's usage comment (`replace` → `replaceAll`). Six knock-ons were 25P02 from the shared transaction; `population()` now runs under its own savepoint.

- **F1 (blocking) — folded.** `verdict` now has three values. `UNKNOWN` (no list shown) adds a fourth trigger: any walked run whose `chain_ok` is false or NULL, with `reason` naming that run, its `count_before` and the rebuilt count. `PROVISIONAL` (list shown) replaces `OK` when the last walked run's adds are past their reply window and unreported; `reason` names the run. Zero walked runs: `chain_all_ok` stays NULL and is not read as a pass; the boot list stands. **Sharpening found while folding:** `withdrawals_known` went false for ANY run past its window with no later run, including a run that added nothing; it now requires adds (`jsonb_array_length(added) = 0` short-circuits), or every present-time read after a no-add run would have been `PROVISIONAL` for nothing. New T8 case: a same-process run reporting 5 where the rebuild has 1 → `UNKNOWN` naming it.
- **§5.2 residuals — the two sharpenings and the third residual are in the SQL header:** (a) the false-`OK` window is up to ~24 h (cron `0 3 * * *`), the UTC day from the deploy to the next 03:00; (b) the later-process check is not guaranteed after the first refresh — a run's implied start reads early by its own fetch-and-read time, so a crash-loop restart inside ~120 s plus that time escapes it, leaving the chain as the only signal (now an `UNKNOWN`); (c) the apply-then-insert with no spanning transaction: an apply whose run-row insert throws changes the population with no record, and the next run's `chain_ok` is its only tell.
- **F2 (ask) — done.** A write that lands after the ceiling resolves its own timeout alert via `resolveAlertsByDedupeKey`, attached only after the raise has settled (so it can never look for the alert before it exists). Evidence is the boot id (a uuid the evidence gate accepts). New machine actor `crypto-recorder-boot-record` in `ALERT_ACTORS` (transport `engine`; machine, so outside the deploy set). A `failed` alert has no closer by design. Three new unit tests: lands → raise then resolve, in that order; resolve throws → logged; fast failure → nothing resolved.

## STEP-4 FOLD 2 (Langston PROCEED on the fold, 2026-12-23, read at `0012776b5`; one text finding)

- **The alert body now matches the query's own residual.** `crypto-recorder-boot-record.ts` said the population query reads UNKNOWN until the boot's row exists; the query's header says it reads the PREVIOUS boot's list, possibly as OK, until that process's first daily refresh (up to ~24 h). The body now says that and tells the reader to trust the alert's list over the verdict for that window. The closing line now splits by reason: a timeout row resolves itself if the write lands; a failed row is resolved by hand once the gap is recorded.
- **Pinned:** the failed-write test asserts the new wording, the absence of "reads UNKNOWN", and no "resolves itself"; the timeout test asserts "this alert resolves itself".
- **Step 5:** no completed CI run carries the fold yet (concurrency cancelled 51262658460 and 51262719808); grade on the first green head that contains this commit.

## 0. DISPATCH HEADER (`workflow-04-code-review`, three fields)

**(i) DECLARED CHANGE-CLASS:** `non_architecture` (scope header; Langston confirmed at Step 1, `1585100224924356661`, unchanged at Step 2).

**(ii) THAT CLASS'S DOC SET, ROW BY ROW**

| document | status |
|---|---|
| batch SCOPE | present — `Claude Comms and Packages/Scope Files/B_RECORDER_BOOT_SET_SCOPE.md` r1 (221d23ef1) |
| batch PRE_AUDIT | present — `Claude Comms and Packages/Scope Files/B_RECORDER_BOOT_SET_PRE_AUDIT.md` (62fef99ea, Step-2 conditions folded) |
| COMPLETION_REPORT | absent — Step 11 (a progress report first, at the Step-7 window) |
| `BATCH_CATALOG.md` | absent — Step 10 |
| `PHASE_HISTORY.md` | absent — Step 10 |
| `SYSTEM_MANUAL.md` | judged — applies (universe refresh §4 Boot + the reconstruction rule); Step 10 |
| `SYSTEM_IMPACT_MAP.md` | judged — applies (row 13c new, row 13 line); Step 10 |
| `CHANGES_AND_FIXES.md` | judged — applies; Step 10 |
| `RUNNING_ISSUES.md` | judged — `#1072` at close; Step 10 |
| `DELETED_COMPONENTS_LOG.md` | judged N/A — nothing removed |
| `SPRINT_TO_LIVE_PLAN.md` row 118 | required (the batch has a row); Step 10 |
| `PHASE_19_PLAN.md` | N/A — no row there |
| MEMORY files | Step 10 |

**(iii) STEP-2 REFERENCE:** `Claude Comms and Packages/Scope Files/B_RECORDER_BOOT_SET_PRE_AUDIT.md` at `62fef99ea`; your PROCEED `1585109157839896607` (five conditions, §3 below).

## 1. FILES

| file | change |
|---|---|
| `drizzle/migrations/2026-12-23-b-recorder-boot-set.sql` | NEW (force-added). Guard refuses if the table exists; CREATE TABLE `crypto_recorder_boots`, five constraints; a DO-check that exactly those five exist; `lock_timeout 5s`. |
| `drizzle/migrations/2026-12-23-b-recorder-boot-set-rollback.sql` | NEW (force-added, in git). DROP TABLE, delete the `_migrations` row, check. Deploy the previous sha first. |
| `drizzle/migrations/MANIFEST.txt` | +1 line (forward file only). |
| `shared/schema.ts` | `cryptoRecorderBoots` beside `cryptoUniverseRefreshRuns`. |
| `server/services/passive-archive/crypto-recorder-boot-record.ts` | NEW. Boot id, process start, the row builder, the bounded fail-open write. |
| `server/services/passive-archive/crypto-spot-archiver.ts` | `startCryptoSpotArchiver` writes the record at every exit. |
| `server/startup/passive-archive-bootstrap.ts` | capture-disabled branch writes `not_started`/`capture_disabled`. |
| `scripts/crypto-recorder-population.sql` | NEW (force-added). OBJ-5 reconstruction, run through `dt-sql`. |
| `server/tests/unit/b-recorder-boot-set.test.ts` | NEW. Row builder, T5, T6 fail-open, condition 1, per-boot dedupe. |
| `server/tests/unit/b-universe-refresh-acts-recorder.test.ts` | the REAL archiver start: T1, T2, T3a/b/c, T6, T7; harness gains a socket-construct throw and a loader throw; the boot-record deps are injected for every test in the file. |
| `server/tests/unit/b-recorder-boot-set-bootstrap.test.ts` | NEW. T4 through the real bootstrap. |
| `server/tests/integration/b-recorder-boot-set-db.test.ts` | NEW. T8 on CI's real Postgres: the CHECKs, and the shipped SQL on a 2099 fixture. |
| `scripts/db-helper-retire/typed-exclusions.json` · `surface-baseline.json` | the new integration test registered in Infra's KD-100 connection-surface ledger exactly as its sibling `b-rollback-epoch-forward-db.test.ts` is: `test_fixture` (writes inside one rolled-back transaction), markers `database_url` 2, `node_postgres_constructor` 2. Without it the CI database-map step goes red on "classified connection-marker path set differs" (measured locally: validator rc 0 with the rows, 113 classified paths). |

## 2. LOAD-BEARING HUNKS

**2a. The archiver start — one try, three exits (P2, condition 3).** `crypto-spot-archiver.ts`, `startCryptoSpotArchiver`:
```ts
    if (symbols.length === 0) {
      console.warn('[B74][crypto-spot] universe is empty; archiver not started (the first refresh starts it)');
      await recordCryptoRecorderBoot({ outcome: 'empty', symbols: [], ...context() });
      return;
    }
    shardSize = await readShardSize();
    ...
    bootedAt = new Date(); // before the first launchShard (pre-audit P1)
    state.shards = buckets.map(symbols => newShard(symbols));
    assigned = true;
    ...
    for (const s of state.shards) launchShard(s);
    startRecorderWatch();
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    await recordCryptoRecorderBoot(assigned
      ? { outcome: 'started', symbols, error, bootedAt: bootedAt ?? undefined, ...context() }
      : { outcome: 'not_started', notStartedReason: 'start_threw', symbols: [], error, ...context() });
    throw err; // the bootstrap's own .catch still logs it
  }
  await recordCryptoRecorderBoot({ outcome: 'started', symbols, bootedAt: bootedAt ?? undefined, ...context() });
```
The bootstrap's `.then(() => registerCryptoUniverseRefreshCron())` (`passive-archive-bootstrap.ts`, the crypto block) follows this promise, so no refresh row can precede its boot's record (P3, T7).

**2b. The bounded write and its own `.catch` (P3, condition 1).** `crypto-recorder-boot-record.ts`:
```ts
    const write = Promise.resolve()
      .then(() => deps.insert(row))
      .then(() => 'written' as const);
    // Langston Step-2 condition 1: a rejection after the ceiling lands here, not on the unhandled-rejection backstop.
    write.catch((e) => {
      if (settled) {
        deps.error(`${TAG} boot record write rejected after the ${deps.ceilingMs} ms ceiling: ...`);
      }
    });
```
raced against `BOOT_RECORD_WRITE_CEILING_MS = 15_000`. `recordCryptoRecorderBoot` returns `'written' | 'failed' | 'timeout'` and never throws. On `failed`/`timeout`: one `console.error` line (count, sha256, list truncated at 2 000 chars), one `addAlert` — category `health_check` (condition 2), severity warning, `dedupe_key: crypto-recorder-boot-record-failed:<boot_id>`, `metadata.symbols` the full sorted list. A timeout alert says the row "may still land — check the table", not "failed".

**2c. The reconstruction (P5).** `scripts/crypto-recorder-population.sql`, run as `sed 's/__T__/<instant>/' … | dt-sql --csv` (dt-sql refuses backslashes, so no psql variables). Boot = latest `booted_at ≤ t`. UNKNOWN when there is none, or when a refresh row's implied process start (`started_at − running_set_age_hours`, taken only when it is after the previous clean run's `finished_at`) falls after `boot.process_started_at + 120 s` and at or before `t`. Then a recursive walk: `pop = (pop − dropped) ∪ added`, minus the next run's `rejected ∪ unconfirmed` once `finished_at + 15 s ≤ t`. Output: verdict, reason, boot id/outcome, sorted symbols, count, `withdrawals_pending`, `chain_all_ok`, the per-run chain. The 120 s tolerance: both clocks use `Date.now() − process.uptime()*1000` (`crypto-recorder-boot-record.ts:27`, `crypto-universe-refresh.ts:260`), and the implied start trails the true one only by the run's own read time.

## 3. YOUR FIVE STEP-2 CONDITIONS

| # | condition | where met | test |
|---|---|---|---|
| 1 | raced promise gets its own `.catch` | 2b | "a write that REJECTS after the ceiling … reaches no unhandled-rejection handler"; mutant "no late-rejection catch" KILLED |
| 2 | alert category named | `health_check` in the alert builder | T6 asserts `category === 'health_check'` |
| 3 | launch loop inside the try; throw after assignment ⇒ `started` + error | 2a | T3c (socket construct throws on the 2nd of 3 shards); mutants "catch ignores assignment" and "launch loop outside the try" KILLED |
| 4 | row 19 attribution `crypto-universe-refresh.ts:104` | pre-audit §0 (62fef99ea) | — |
| 5 | B70 coupling stated | pre-audit §8 | — |

## 4. RESULTS (local, at the working tree that is this commit)

- `npx vitest run` of the three unit files: **38 passed, 0 failed**, twice in a row.
- Every unit test file that reads `MANIFEST.txt`, the run table, the archiver or the bootstrap (44 files): all pass; two code-scan tests timed out under load in the batch run and pass alone (33/33) — neither reads a file this batch changed.
- `node scripts/check-tsc-baseline.mjs`: **313 = baseline 313**, no regression.
- **Mutation proof, 8 of 8 KILLED:** T1 no started record · T2 empty path writes nothing · T3c catch ignores assignment · condition 3 launch loop outside the try · T4 disabled boot writes nothing · T5 boot row into the run table · T6 constant dedupe key · condition 1 no late-rejection catch. Each anchor verified to occur exactly once; the working tree was restored after each.
- ⚠️ **T8 (the integration test) has NOT run anywhere yet.** No Postgres on this laptop; Helsinki has docker but no image, and a pull is a download I was not cleared for. **It runs first in this push's CI Test Suite**, which provides a migrated pg17; I report its result in the dispatch, and a red there is an iterate, not a pass.

## 5. JUDGEMENT CALLS TO ATTACK

1. **T5 as tested.** The plan's T5 reads "refresh invariants identical with and without a boot record." I test it as: the real insert goes to `crypto_recorder_boots` and never to `crypto_universe_refresh_runs` (mocked `db.insert`, table identity), plus `crypto-universe-refresh.ts` is unchanged (empty diff). Since the refresh's four previous-row consumers read only the run table (pre-audit §3.3), that is the same claim. Attack if you want a behavioural run with and without the boot row.
2. **NEW RESIDUAL, not in pre-audit §8 — a failed boot write reads the PREVIOUS boot's list as OK until that process's first refresh.** The query cannot see a process that has neither a boot row nor a refresh row. That boot's alert carries its list; the SQL header tells the reader to check the alert queue before trusting an OK across a deploy. I propose stating it (it is the fail-open choice's direct cost, bounded by the next 03:00Z run) rather than adding a second record path. Attack it.
3. **`started` + `error` after a part-way launch** (condition 3's consequence): the row's list is the assigned set even though some shards never opened, because that set is what `state.shards` holds and what the next refresh reads as `count_before`.
4. **`symbols_chk` forbids a `started` row with zero coins** — the empty path returns before assignment, so the writer cannot produce one; the CHECK makes it impossible rather than merely absent.

## 6. LIMITS

- T8 unrun (above). The reconstruction's withdrawal arm is tested only on fixtures: 0 rejected and 0 unconfirmed adds in all 27 staging runs (pre-audit §3.5).
- Nothing deployed. Step 7 witnesses W1–W5 (pre-audit §6) follow the deploy, outside the KD-183 drill window (no deploys 14:30–15:30Z today).
