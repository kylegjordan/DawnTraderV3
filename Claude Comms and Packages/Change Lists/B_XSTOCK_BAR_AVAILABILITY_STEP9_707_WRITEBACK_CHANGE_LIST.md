# B-XSTOCK-BAR-AVAILABILITY — Step 9 iterate, #707 snapshot write-back collision — CHANGE LIST (Step 4)

**Owner:** CC-C · **Ref:** topic `migration/topic/b-xstock-bar-availability-707` at `817b00f34` (code `7abffc546`, connection-register entries `817b00f34`), based on `ee72829f9`. **Not on the review branch** (PM instruction 2026-12-24 03:19Z: topic branch only, R2'' target, migration, runner and register untouched; no staging write, no deploy, no deploy-window row).
**CI:** run `51509041415`, 4/4 green at `817b00f34`. The 13 real-PostgreSQL cases ran (all ✓, none skipped) and so did the 4 builder checks. Earlier run `51504349218` at `7abffc546` stopped at the database-map step because the new test was not yet in the connection-marker register; vitest never started there.

## Header (three fields)
| # | field | value |
|---|---|---|
| i | **declared change-class** | `architecture` (scope header, `B_XSTOCK_BAR_AVAILABILITY_SCOPE.md:3`) |
| ii | **doc set** | SCOPE: present. PRE_AUDIT: present. COMPLETION_REPORT: absent (batch open; `B_XSTOCK_BAR_AVAILABILITY_PROGRESS_REPORT.md` carries it). BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP: owed at this batch's Step 10. This iterate adds one SIM line there (both legacy writers skip certified rows) and one System Manual line (the guard plus the skip). `RUNNING_ISSUES` #707: updated (`24b6eac1b`). |
| iii | **Step-2 reference** | `Claude Comms and Packages/Scope Files/B_XSTOCK_BAR_AVAILABILITY_PRE_AUDIT.md`. This item falls from `:229` ("Snapshot read and write-back preserve the aggregate revision"). |

## The defect (measured, corrected)
Both legacy writers upsert OHLCV without the availability columns. These are `writeBackSnapshot` (`server/services/xstock-ohlc-cache.ts`, one statement across every symbol, the last 24 buckets, fire-and-forget) and the prewarm's `upsertLegacySnapshot` (`scripts/b-new-34b-prewarm-snapshot.ts`, one statement per symbol and interval). The migrated `guard_xstock_snapshot_revision_link` (`drizzle/migrations/2026-10-14-b-xstock-bar-availability-aggregate.sql:496-570`) refuses three kinds of write:
1. an update that changes a certified row's evidence without rotating its revision;
2. an update that discards the revision;
3. an update whose revision row does not exist, which includes an identical rewrite once the revision has been archived.

So no certified row can come to hold new content. The hazard is **loss**: one refused row aborts its whole statement. Reach today is 0 (staging, `dt-sql`, 2026-12-24 ~02:20Z: 0 of 122,983 60m and 0 of 482,319 15m rows carry a revision; 0 revision rows). It goes live when P8 writes certified rows while a legacy writer still runs.

## The change
**NEW `server/services/xstock-snapshot-upsert.ts`** — the one home of all three statements.
```sql
-- buildLegacySnapshotUpsertSql(table, values, { writesSourceBarCount })
INSERT INTO <table> AS cur (symbol, bucket_ts, open, high, low, close, volume, source_bar_count)
VALUES <values>
ON CONFLICT (symbol, bucket_ts) DO UPDATE SET
  open = EXCLUDED.open, high = EXCLUDED.high, low = EXCLUDED.low, close = EXCLUDED.close,
  volume = EXCLUDED.volume,
  [source_bar_count = EXCLUDED.source_bar_count,]   -- prewarm only
  captured_at = NOW()
WHERE cur.aggregate_revision_id IS NULL
```
`buildCertifiedSnapshotUpsertSql` is the certified writer's statement moved **verbatim**. The only edit is the table-name qualifier inside the three `CASE` arms, which became the alias `cur`. Both builders refuse a table other than the two snapshot tables, and an empty VALUES list.

**MODIFIED `xstock-ohlc-cache.ts`**
```ts
// BEFORE (writeBackSnapshot)
await db.execute(sql`
  INSERT INTO ${sql.raw(tableName)} (symbol, bucket_ts, open, high, low, close, volume, source_bar_count)
  VALUES ${sql.raw(valuesLiteralParts.join(','))}
  ON CONFLICT (symbol, bucket_ts) DO UPDATE SET open = EXCLUDED.open, ... captured_at = NOW()
`);
// AFTER
await db.execute(sql.raw(buildLegacySnapshotUpsertSql(
  tableName, valuesLiteralParts.join(','), { writesSourceBarCount: false })));
// writeBackAvailabilitySnapshot: the 40-line template becomes
await db.execute(sql.raw(buildCertifiedSnapshotUpsertSql(tableName, values.join(','))));
```
**MODIFIED `scripts/b-new-34b-prewarm-snapshot.ts`** — `upsertLegacySnapshot` passes `buildLegacySnapshotUpsertSql(tableName, placeholders.join(','), { writesSourceBarCount: true })` with the same bound values.
**NEW tests:**
- `server/tests/unit/b-xstock-snapshot-upsert.test.ts`: statement shape.
- `server/tests/integration/b-xstock-snapshot-upsert-collision-db.test.ts`: real PostgreSQL, six cases per table. Every case runs in a transaction that is rolled back. Every statement is the builder's output.
  - **Control arms:** strip only the final `WHERE` line, which leaves the statement the writers ran before this change. The test asserts that the strip changed the text.
**MODIFIED** `scripts/db-helper-retire/surface-baseline.json` and `typed-exclusions.json`: register the collision test as a `test_fixture`, the same form as `7dc6e6ed3`.

## Proof (CI run 51509041415, each case on 15m and 60m)
1. **Certified row, then a live write-back with a changed close, plus a sibling row.** The certified row is unchanged and the sibling lands (rowCount 1). The control is refused (`without rotating aggregate revision`) and the sibling is lost.
2. **Certified row, then a prewarm that changes only the bar count.** Skipped (rowCount 0); the control is refused.
3. **Identical legacy rewrite after the revision is archived.** Skipped; the control is refused (`aggregate revision does not exist`).
4. **Legacy row first, then certified.** The certified writer takes the row with its full evidence.
5. **Certified twice under one revision.** The first read observation is kept; a new revision replaces it.

Local: tsc baseline 313 = 313. The changed-area unit files all passed (44). Validator exit 0, with 31 mutation checks. mutation-anchor-check 0 findings.

## Judgement calls — attack these
1. **Skip vs retire.** I skip certified rows rather than retire the legacy writers now, because the scanner and RTB read through the legacy path until P8. Retiring them belongs to P8's cutover. Is skip the right interim, or should the legacy writer stand down per row as soon as any certified row exists?
2. **`captured_at` is not refreshed on a skipped row.** Its only reader is the retention checksum (`xstock-snapshot-retention.ts:20`, `:152`), which reads the stored value as is. I see no consumer that needs a fresh `captured_at` on a certified row.
3. **Prewarm rowCount drops by the skipped rows.** It feeds the prewarm's own totals and log, the lifecycle log line `[B-NEW-36][PREWARM_<tag>] OK upserts=`, and `meta.prewarmTotalUpserts` in the session-lifecycle record (`session-lifecycle-controller.ts:151`, `:380`, `:433`). Nothing compares or gates on it (searched `server/` and `scripts/`, tests excluded). A skip now reads as "fewer rows written", not as an error.
4. **Moving the certified statement into the builder.** It is not needed for the fix. I moved it so the collision test runs the shipped text in both orders. The only textual change is the qualifier becoming the alias.
5. **Not covered:** the float round-trip (JS number to numeric) can make a "same" legacy value differ. That no longer matters for certified rows, since they are skipped whatever the value.

## Addendum — Langston's Step-4 finding folded in (PROCEED 1585524237597151293, disposition 1)
**Finding:** the live write-back counted rows ATTEMPTED (`snapshotWriteBackCount`, `rows=`), the prewarm counted rows WRITTEN, and nothing counted a skip.
**Change:**
- `xstock-ohlc-cache.ts` writeBackSnapshot reads the statement's `rowCount`. Log line: `rows_attempted= rows_written= rows_skipped_certified=`. `snapshotWriteBackCount` now counts rows written, and the new `snapshotWriteBackSkipped` (in `getStats()`) counts skips. A missing, null or out-of-range `rowCount` logs `unknown` and counts nothing; it is never guessed.
- `scripts/b-new-34b-prewarm-snapshot.ts`: `RunPrewarmResult.skippedCertified` = aggregated buckets minus rows written, live runs only (a dry run reports 0).
- `session-lifecycle-controller.ts`: the `[B-NEW-36][PREWARM_<tag>] OK` line adds `skipped_certified=`.
- Tests:
  - NEW `server/tests/unit/b-xstock-snapshot-writeback-telemetry.test.ts`: 1 of 3 written, so 2 skipped; the control (3 of 3, 0 skipped); and missing, null and over-range row counts, which log unknown.
  - `b-xstock-snapshot-retention.test.ts`: a prewarm run with one bucket skipped, a control run with zero skipped, and a dry run.
**Note for the record:** `scanner.ts:725` reads `getStats()` but prints only the hit rate and size, so the write-back counters reach no scanner log line. The `[SNAPSHOT_WRITEBACK]` line above is where the skip shows up.
**Call 2, for Step 10:** the SIM line will carry your stronger reason. Refreshing `captured_at` on a certified row is impossible once its revision is archived. It is also unwanted, because the retention proof hashes `captured_at` and the locked delete needs `full_row_sha256` to match.

## Addendum 2 — Langston's carry items (a)-(c) folded (delta PROCEED 1585542211334840434)
- **(a)** `getStats()` adds `snapshotWriteBackUnknown`, counted in statements. The write-back increments it when the driver gives no usable row count. The three unknown test cases now assert it is 1, and the skip and control cases assert 0. So `skipped=0, unknown=0` now means nothing was skipped, rather than nothing was measured.
- **(b)** `runPrewarmWithCircuitBreaker` returns `skippedCertified`. Both lifecycle hooks persist it as `meta.prewarmSkippedCertified` in the audit row, alongside `prewarmTotalUpserts`. The lifecycle test's prewarm mock returns 7, and the audit-meta assertion reads `"prewarmSkippedCertified":7`.
- **(c)** `upsertLegacySnapshot`: a comment says why `rowCount ?? 0` is safe on that `pool.query` leg (the real-PostgreSQL collision test asserts 1 and 0 on that statement), and why it must not be copied to the drizzle write-back.
- **Step 10 note taken:** the System Impact Map line saying stats reach the `[B-NEW-34][AGGREGATOR]` line will be corrected; only hit rate and size are printed there.

## Dec 29 production recut preparation — rebuild roster counts

Master Plan NEW item 5h assigns the offline recut to NEW. ANALYST's exact owner receipt `1587504414883848193` confirms both counts and the interval-specific epoch carrier belong in that recut. This checkpoint changes the audit receipt and its test on base `21fc56c5f01a3e2ee7ccbacf6053bbf0c724ed81`.

- Both poll-driven weekend hooks persist the returned `symbolsProcessed` and `symbolsEmpty` as `prewarmSymbolsProcessed` and `prewarmSymbolsEmpty`. They are aggregate counts for the run. A symbol with data on either interval is outside the empty count. Older rows, boot reconciliation and failed prewarm retain absent counts rather than representing them with zero.
- The database insert and audit status are unchanged. A returned payload can still carry individual symbol errors or certified skips. The eventual epoch consumer must require the existing success and absence-of-error/skip predicates and independent Check A coverage across both intervals.
- Before the code change, both successful poll fixtures reached the audit insert and failed on the two missing values, with the known skip count of 7 present. After the change, the shutdown and restart receipts both carry 265 processed and 5 empty from the mock. Failure and boot cases retain no roster counts. The lifecycle controller and poll reconciliation suites passed 20 tests across two files on Dec 29.

### Bar-window replay on the new base

The three production changes and five-case PostgreSQL fixture were carried from `68c429975..ffb166372ff012062f3428c6472a900f419a637a`. The test's typed exclusion was placed among the current registry entries. Its reason now describes session-local temporary tables, and the serving-path comment limits its claim to the oldest bucket's available minutes. The SQL and fixture logic match the historical changes. The source fixture opens a single isolated test connection and checks the legacy cutoff as a thinning control for the same bucket in each case. At the historical no-fix control `de6e5e5dfb9e05f0e5bed835c913b72353a06904`, all five cases reached their intended assertion and failed in CI 52281661280. At the historical fix `ffb166372`, the same five cases passed in CI 52281655232. The rebased candidate needs its own PostgreSQL result and current CI. Local port 5432 refused the connection, so the local run cannot replace that proof.

The per-interval Check A roster and depths, and separately fail-visible epoch carrier remain owed in the isolated recut. ANALYST reviews the exact package before Coltrane. This is offline preparation. The Jan 7 binding replay, staged rebuild and production release have their own gates.
