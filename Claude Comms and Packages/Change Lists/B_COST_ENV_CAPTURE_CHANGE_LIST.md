# B-COST-ENV-CAPTURE (KD-142) — STEP 4 CHANGE LIST (code review)

**Owner:** ANALYST Claude (CC-C) · **Code commit:** `fb3ec4554` (12 files, +952/−2) · **Graded ref:** the pushed head of
`origin/migration/aws-supabase` named in the Discord dispatch (this file and the memory mirror ride on top of the code
commit; neither changes code).

## DISPATCH HEADER

| # | field | value |
|---|---|---|
| **i** | **DECLARED CHANGE-CLASS** | `architecture` (scope header, verbatim) |
| **ii** | **DOC SET FOR `architecture`, ROW BY ROW** | see the table below |
| **iii** | **STEP-2 REFERENCE** | `Claude Comms and Packages/Scope Files/B_COST_ENV_CAPTURE_PRE_AUDIT.md` (round 3), Langston PROCEED recorded at `9ed99fd5d` — plan rows P1–P9, §7 |

| document | required for `architecture`? | state at this ref |
|---|---|---|
| batch `SCOPE` | REQUIRED | **present** — `Scope Files/B_COST_ENV_CAPTURE_SCOPE.md` |
| batch `PRE_AUDIT` | REQUIRED | **present** — `Scope Files/B_COST_ENV_CAPTURE_PRE_AUDIT.md` |
| `COMPLETION_REPORT` | REQUIRED | **absent — due Step 11** (a progress report first, because objective 5 is a ~31-day window) |
| `BATCH_CATALOG.md` | REQUIRED | **absent — due Step 10** |
| `PHASE_HISTORY.md` | REQUIRED | **absent — due Step 10** |
| `SYSTEM_MANUAL.md` | REQUIRED | **absent — due Step 10** (the cost-environment record and its honesty rules) |
| `SYSTEM_IMPACT_MAP.md` | REQUIRED | **absent — due Step 10** (new writer, new table, new B75 lane member, new alert key) |
| `CHANGES_AND_FIXES.md` | judged | judged at Step 10 |
| `RUNNING_ISSUES.md` | judged | judged at Step 10 (KD-142 entry update expected) |
| `POST_AUDIT_ROADMAP.md` | judged | judged at Step 10 — expected N/A |
| `DELETED_COMPONENTS_LOG.md` | judged | **N/A — nothing deleted** |
| `ADJUSTMENT_FRAMEWORK.md` | judged | judged at Step 10 (the record is the future calibration input, not a calibration) |
| `PHASE_19_PLAN.md` | not a `P19-*` batch | **N/A — no row there** |
| `SPRINT_TO_LIVE_PLAN.md` | REQUIRED if a row | **row exists** (`SPRINT_TO_LIVE_PLAN.md:51`, CC-C list item 2) — updated at close |
| `GOVERNANCE_EXCEPTIONS.md` | judged | **P7** — the declared-open row for the objective-5 window, at Step 10 |
| `DEPLOY_WINDOWS.jsonl` | (P8) | **present** — open row filed at `782c9fb72` (your round-2 blocker); closes after Step 7 |
| memory files · own task list | REQUIRED | at Step 10 |

## WHAT THE COMMIT CONTAINS, MAPPED TO THE PLAN

| plan row | file | what |
|---|---|---|
| **P1** | `drizzle/migrations/2026-12-03-b-cost-env-capture.sql` (new, force-added) | table `cost_environment_snapshots`, 18 columns + `id`, **17** CHECK/UNIQUE constraints, guard block, `$check$` self-assertion, `lock_timeout 5s` |
| **P1** | `drizzle/migrations/2026-12-03-b-cost-env-capture-rollback.sql` (new, force-added, **not** in MANIFEST) | drop table, delete constant, delete `_migrations` row; header: deploy the previous sha first |
| **P1** | `drizzle/migrations/MANIFEST.txt` | +1 line (forward file only, CRLF) |
| **P1** | `shared/schema.ts:634-659` | `costEnvironmentSnapshots` pgTable + `CostEnvironmentSnapshot` / `InsertCostEnvironmentSnapshot` |
| **P2** | same migration | seeds `data_lifecycle … cost_environment_snapshots.hot_retention_days = '30'::jsonb` at scope `*`, `ON CONFLICT DO NOTHING`, then asserts exactly one row and a positive jsonb number |
| **P3 / P3b** | `server/services/cost-environment-writer.ts` (new, 291 lines) | the writer: mode, class-active, fees, spread, slippage, build identity, timer |
| **P3** | `server/index.ts` (+11, after the 8c funnel-writer block) | the ONE scheduler: boot-time dynamic import + `startCostEnvironmentWriter()` |
| **P3** | `server/services/system-alerts.ts` | machine actor `cost-env-capture` added to `ALERT_ACTORS` |
| **P4** | `server/scripts/b75-retention-sweep.ts:276` | plain-lane registration, `archive: true` |
| **P4** | `server/services/data-archive/archive-count-estimate.ts` + `server/tests/unit/b-db-size-relief-archive-count-estimate.test.ts:181` | header list of plain tables now names the new table; the test regex follows |
| **P5** | `server/tests/unit/b-cost-env-capture-writer.test.ts` (new, 36 tests) | writer logic + source-text structure tests |
| **P5** | `server/tests/integration/b-cost-env-capture-db.test.ts` (new) | every CHECK on real PostgreSQL 17, against the MIGRATED table |
| P6–P9 | — | **not in this commit**: P6 reader census and P7 governance at Step 10; P8 filed at Step 2, closes after Step 7; P9 objective-5 alert at deploy / Step 7 |

## LOAD-BEARING HUNKS (all NEW)

**1. The mode CHECK — the one with a NULL hole that was closed before commit** (`…-b-cost-env-capture.sql:70-72`):
```sql
CONSTRAINT cost_env_mode_chk         CHECK ((trading_mode IS NOT NULL AND trading_mode IN ('paper', 'live'))
                                             OR (trading_mode IS NULL AND mode_reason IS NOT NULL)),
CONSTRAINT cost_env_class_active_chk CHECK (trading_mode IS NOT NULL OR class_active IS NULL),
```
Without the `IS NOT NULL` arm, `{trading_mode NULL, mode_reason NULL}` evaluates the CHECK to NULL, which PASSES. The
integration test's `{NULL, NULL}` case (`b-cost-env-capture-db.test.ts:113`) is the mutation proof against the arm-less form.

**2. Finiteness + reason pairing** (`:76-86`):
```sql
CONSTRAINT cost_env_fee_taker_finite_chk  CHECK (fee_taker_frac  NOT IN ('NaN', 'Infinity', '-Infinity')),
… (same for fee_maker, spread_p50, spread_p95, slippage)
CONSTRAINT cost_env_fee_reason_chk        CHECK ((fee_taker_frac IS NOT NULL AND fee_maker_frac IS NOT NULL) OR fee_reason IS NOT NULL),
CONSTRAINT cost_env_spread_reason_chk     CHECK ((spread_p50_frac IS NOT NULL AND spread_p95_frac IS NOT NULL) OR spread_reason IS NOT NULL),
CONSTRAINT cost_env_slippage_reason_chk   CHECK (slippage_frac IS NOT NULL OR slippage_reason IS NOT NULL),
```

**3. `buildSnapshotRows`** (`cost-environment-writer.ts:149-201`, abridged):
```ts
const mode = await resolveMode(deps);              // exactly one engine active ⇒ that mode; else NULL + reason
for (const cls of COST_ENV_CLASSES) {
  let classActive: boolean | null = null;
  if (mode.mode !== null) { try { classActive = deps.isAssetClassActiveInContext(mode.context, cls); } catch { classActive = null; } }
  try {
    const f = deps.getFrictionForAssetClass(cls);
    feeTaker = finite(f.feeRateTaker); feeMaker = finite(f.feeRateMaker); slippage = finite(f.slippageRateDefault);
    if (feeTaker === null || feeMaker === null) feeReason = 'FEE_NOT_FINITE';
    if (slippage === null) slippageReason = 'SLIPPAGE_NOT_FINITE';
  } catch { feeReason = 'FEE_READ_FAILED'; slippageReason = 'FEE_READ_FAILED'; }
  const spread = cls === 'crypto_spot' ? readCryptoSpread(deps) : readXstockSpread(deps, capturedAt.getTime());
  rows.push({ …, feeProvenance: 'configured', spreadProvenance: spread.provenance, slippageProvenance: 'modeled_default', buildSha });
}
```

**4. `readXstockSpread`** (`:123-143`):
```ts
if (st.kind === 'OK') {
  const p50 = finite(read.p50SpreadPct); const p95 = finite(read.p95SpreadPct); const count = finite(st.sampleCount);
  if (p50 === null || p95 === null) return { p50: null, p95: null, count, provenance: 'measured', reason: 'SPREAD_NOT_FINITE' };
  return { p50: p50 / 100, p95: p95 / 100, count, provenance: 'measured', reason: null };   // store keeps PERCENT; table keeps FRACTION
}
if (st.kind === 'LOW_VOLUME_THIN') return { p50: null, p95: null, count: finite(st.sampleCount), provenance: 'measured', reason: 'LOW_VOLUME_THIN' };
return { p50: null, p95: null, count: null, provenance: 'measured', reason: st.kind };       // MARKET_CLOSED / NO_SOURCE / WARMING verbatim
```
Crypto (`:104-121`): every `crypto_spot` cache entry's `getCostMetrics(...).spread`, finite and ≥0, nearest-rank p50/p95
(`sortedAsc[min(n-1, floor(p·n))]`); none ⇒ `count 0, NO_SAMPLES`; a throw ⇒ `SPREAD_READ_FAILED`.

**5. Start-up and build identity** (`:205-217`, `:267-290`): `readBuildSha()` reads `path.resolve('dist/BUILD_SHA')`
(the same CWD-relative file `server/routes/health.ts` reads); anything not `/^[0-9a-f]{40}$/` ⇒ log, raise the
`cost-env-capture-build-sha` alert (warning, `health_check`, body says do NOT ack), return `'refused'`. A good start
binds the deps, `setInterval(5 min).unref()`, then `resolveAlertsByDedupeKey(key, 'cost-env-capture', sha, 'engine')`.

**6. The one scheduler** (`server/index.ts`, after the 8c block): try/catch dynamic import, logs
`[COST_ENV_CAPTURE] startup: <outcome>`.

**7. B75 registration** (`b75-retention-sweep.ts:276`):
```ts
{ table: 'cost_environment_snapshots', timestampColumn: 'captured_at', retentionConstantName: 'cost_environment_snapshots.hot_retention_days', archive: true },
```

## JUDGEMENT CALLS — PLEASE ATTACK THESE

Labels: **NOT RE-READ** = a load-bearing claim no fresh reader checked; it rests on my own read at the ref.

1. **Expired-entry eviction on read — the header line "READ-ONLY OVER WHAT IT MEASURES" is slightly too strong.**
   `getCostMetrics` (`server/core/cache/cost-cache.ts:115-126`) deletes an expired entry when it reads it, and
   `getAllCachedEntries` (`:220-223`) calls `pruneExpiredEntries()`. So the writer's reads evict EXPIRED entries — the
   same lazy eviction any reader causes — but it never INSERTS a value (it never calls `getOrSetCostMetrics`).
   My claim: eviction of an already-expired entry cannot change any later reader's answer, because every reader treats
   an expired entry as a miss anyway. **NOT RE-READ.** If you want the header wording tightened, I will do it in the
   Step-4 fold.
2. **Read-only enforced by STRUCTURE, not a spy:** `CostEnvDeps` has no cache-writing member, and a source-text test
   asserts the writer file contains neither `getOrSetCostMetrics` nor `getDefaultCostComponentsForAssetClass` (with a
   positive control that `getCostMetrics` IS matched, so the regex can fire).
3. **Reason vocabulary beyond the pre-audit:** `SPREAD_READ_FAILED`, `SPREAD_NOT_FINITE`, `FEE_NOT_FINITE`,
   `SLIPPAGE_NOT_FINITE` are new; and non-OK xStock statuses (`MARKET_CLOSED`, `NO_SOURCE`, `WARMING`) pass through
   VERBATIM as the reason. Free text, no enum CHECK — deliberate, so a new store status does not break the insert.
4. **A separate `slippage_reason` column** (the pre-audit had one fee reason) so a NULL slippage carries its own reason.
5. **Pairing CHECKs require BOTH taker+maker and BOTH p50+p95** — a half-populated pair needs a reason.
6. **`spread_sample_count >= 0` CHECK**, and `LOW_VOLUME_THIN` keeps its count while nulling the spread.
7. **`archive: true`** — the table is the only record of the past fee/spread environment, so it is archived then
   removed, never bare-deleted.
8. **The seed uses `ON CONFLICT DO NOTHING`** (keeps a hand-set value) and then REFUSES the migration unless exactly one
   row exists and its scope-`*` value is a positive jsonb number — the narrow-scope row would otherwise mint the
   sweep's narrow-scope alert.
9. **The first row lands ~5 minutes after start** (no write at boot), so a crash-loop does not write a burst.
10. **Errors log at most once an hour** — a database outage must not write the same line every 5 minutes. The rows
    simply do not exist for that period; there is no alert on a missed write (objective 5's cadence read at Step 7 and
    the P9 alert are what see a gap). **NOT RE-READ.**
11. **⚠️ The B75 harness gap, stated plainly.** P5 asked for a table-specific case: *an out-of-window row exported then
    deleted while an in-window row survives.* I did **not** write one. What exists: the generic plain-lane chain in
    `server/tests/unit/b-b75-script-test-harness.test.ts:435` (archive → proof gate → delete → active → vacuum → resolve,
    on a stand-in `plain_archive` table with `captured_at` and `archive: true` — the same shape as this registration),
    plus a source-text test that this registration carries `captured_at`, the constant and `archive: true`. My reading
    is that the generic case covers the mechanism and the registration test covers the binding, but the case P5 named
    is absent. **Rule whether it is owed before Step 6;** I will add it in the fold if so.
12. **Build sha from `path.resolve('dist/BUILD_SHA')` (CWD-relative)**, matching `health.ts`; the path is logged on
    both outcomes so a wrong CWD is visible.

## TESTS AND CHECKS AT THIS COMMIT

- `tsc`: 314 errors = the baseline (no new errors).
- Unit: 36 tests in `b-cost-env-capture-writer.test.ts`, passing locally.
- Integration: `b-cost-env-capture-db.test.ts` skips locally (no database) and **throws if CI is set and the database is
  unreachable**, so in CI it either runs or fails. CI runs `db:migrate` against Postgres 17 before the suite, so the
  test exercises the migrated table, including the migration's own `$check$`. **The Step-5 report will cite the CI log
  line showing it RAN, not skipped.**

### CI EVIDENCE (added 2026-12-04, after the push)

- **CI fix commit `3d27c31c1`** — the first CI run failed the KD-100 direct-connection ledger check, because the new
  integration test opens its own database connection. Fix: `scripts/db-helper-retire/surface-baseline.json` +7 and
  `typed-exclusions.json` +1, registering the test as a typed test-only surface. No product code changed.
- **CI run `47262034363` — success, all 4 jobs green, head `5fb55834e4251fa7f8b3ae892c5484219d40cf42`** (contains
  `fb3ec4554` and `3d27c31c1`). Job ids: `144804505816`, `144804506169`, `144804506178`, `144804824155`.
- **Suite summary (Test Suite → Run tests):** `Test Files 499 passed (499)` · `Tests 6750 passed | 3 skipped (6753)`.
- **The integration test RAN — it was not skipped.** Ten `✓ server/tests/integration/b-cost-env-capture-db.test.ts >
  B-COST-ENV-CAPTURE cost_environment_snapshots CHECKs on real PostgreSQL > …` lines, including "refuses NaN in every
  numeric value column", "refuses Infinity …", "refuses -Infinity …", "refuses a second row for the same class at the
  same moment", "carries exactly the 17 named CHECK/UNIQUE constraints", and "seeds the retention constant the B75
  sweep reads: one row, scope *, the jsonb number 30". (PREVIOUSLY STATED: 9 tests. NOW: 10. REASON: recount from the
  CI log.)
- **Unit:** all `b-cost-env-capture-writer.test.ts` cases pass in the same run.
- The one `Test Files 1 failed (1)` line in that log belongs to the step **"Enum parity (advisory, not required)"**,
  which is not part of this batch and does not gate the job.

### STEP-4 VERDICT AND FOLD (added 2026-12-04)

**Langston: PROCEED WITH CONDITIONS** (Discord, on the dispatch staged at
`/home/langston/inbox/B-COST-ENV-CAPTURE/step4_dispatch.md`). Nothing blocks the Step-6 deploy. Folded in one commit:

| # | condition | where it landed |
|---|---|---|
| 1 | name the `MAX_COST_BOUND` (0.02) censoring of the crypto spread | writer header: the crypto p50/p95 are percentiles over an upper-tail-truncated population; a p95 of exactly 0.02 means "at or above the ceiling" |
| 2 | positive control on the never-defaults-to-zero test | unit test: both regexes are shown firing on `y ?? 0` / `y \|\| 0` |
| 3 | assert the constraint SET, not only the count | integration test: the 17 names, `ORDER BY conname COLLATE "C"`, `toEqual` |
| 4 | tighten "read-only" | writer header: never INSERTS into the cache; causes the same lazy eviction of an expired entry as any reader |
| 6 | slippage reason on a failed friction read | `slippage_reason = 'FRICTION_READ_FAILED'` (fees keep `FEE_READ_FAILED`); the migration's reason CHECK constrains presence only, not the value |
| obs. | "a failed read never blocks the other class's row" | writer header: reads are isolated, but ONE insert carries both rows |

**Carried forward, not code now:**
- **#11 — Step-11 close condition (named):** a real-PostgreSQL case with two rows straddling the floored retention
  cutoff, asserting the survivor. The unit harness (`:435`) is fully mocked and does not exercise the DELETE predicate.
  Step 6 is safe without it: the table is empty, nothing is age-eligible for 30 days, and the cutoff is day-floored.
- **Condition 5 — Step-10 fold:** the P9 body also asserts the newest `captured_at` is recent.
- **Condition 1 — Step-10 item:** the same censoring note in the System Manual.

---

## Step 7 — first-pass verification (CC-C, 2026-12-04 07:36Z)

**Deploy:** `789108a17f8193be1bfe11a124bc4845ee74e28e` by `dt-deploy --by cc-c`, record `deployed_at=2026-12-04T06:26:02Z`, `migrate_ran_at=06:25:48Z`, `restart_time=726`.
**No restart inside the read:** pm2 `dawntrader` online, `restart_time` 726 (equal to the record), up since 06:25:52.071Z — read 07:34Z.

**Q3 (cadence, pre-audit §9), window = first 60 min after boot, `captured_at < 2026-12-04 07:26:02Z`:**

| asset_class | rows total | first hour | first | last |
|---|---|---|---|---|
| xstock_spot | 13 | **12** | 06:31:00.396 | 07:31:00.474 |
| crypto_spot | 13 | **12** | 06:31:00.396 | 07:31:00.474 |

PASS against P8's ≥12 per class. Control on the count: first capture is one 5-minute tick after boot (06:31:00), and 06:31→07:26 holds exactly 12 ticks, so 12 is the full count with no gap, not a floor that happens to clear.

**Q2 (objectives 1/3/4/7), newest four rows:**

| asset_class | trading_mode | mode_reason | fee_maker_frac | spread_provenance | spread_sample_count | slippage_provenance | build_sha |
|---|---|---|---|---|---|---|---|
| xstock_spot | paper | NULL | -0.0002 | measured | 358 | modeled_default | 789108a17… (40 hex) |
| crypto_spot | paper | NULL | 0.004 | cache_unmarked | 1435 | modeled_default | 789108a17… |
| crypto_spot | paper | NULL | 0.004 | cache_unmarked | 1435 | modeled_default | 789108a17… |
| xstock_spot | paper | NULL | -0.0002 | measured | 359 | modeled_default | 789108a17… |

- obj 1: mode is the two-value contract with no reason while an engine is in it; build sha full 40 hex.
- obj 3: slippage `modeled_default` both classes; xStock `measured` with a sample count; crypto `cache_unmarked` with count > 0 (crypto engine active in paper).
- obj 4/7: the xStock maker REBATE is kept negative (`-0.0002`), not clamped to zero.
- obj 5 (retention) is the ~31-day Observation: no row is age-eligible until about 2027-01-03; carried by the P7 exceptions row and the P9 alert, both written at Step 10.

**UI (§9.3): no surface — stated, not skipped.** Scope §1: "Nothing reads it to make a trading decision." The diff `b80e5d7e7..789108a17` touches no file under `client/`, and no route reads `cost_environment_snapshots` (zero routes, Langston Q-L4). There is no page on which this batch can render or fail to render.

**DEPLOY_WINDOWS:** `close` row (`completed`) added in the same commit.
