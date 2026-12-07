# B-EPOCH-PARITY-FENCE (row 99) — STEP 4 CHANGE LIST, DEPLOY A

**Graded ref:** `d9c81212d` on `origin/migration/aws-supabase` (contains the code commit `ecd3f720c`, 37 files, +2383/−73).
**Owner:** CC-B (NEW Claude). **Gate:** one gate — the deploy A code diff. File B is NOT in this diff; it is written only after deploy A serves and meets its exit criterion.

## DISPATCH HEADER (Step 4, three fields)

**(i) Declared change-class:** `architecture` (scope line 3).

**(ii) The class's document set, row by row:**

| document | state at `d9c81212d` |
|---|---|
| SCOPE — `Scope Files/B_EPOCH_PARITY_FENCE_SCOPE.md` | present |
| PRE_AUDIT — `Scope Files/B_EPOCH_PARITY_FENCE_PRE_AUDIT.md` | present (r4, carries your Step-2 PROCEED `1579348450070368339` folds, plus the P9.3 withdrawal amendment) |
| COMPLETION_REPORT | absent — owed at Step 11 |
| BATCH_CATALOG | absent — owed at Step 10 |
| PHASE_HISTORY | absent — owed at Step 10 |
| SYSTEM_MANUAL | absent — owed at Step 10 (the stamp policy, the ledger and the parity rule are architecture) |
| SYSTEM_IMPACT_MAP | absent — owed at Step 10 (three tables gain a column, one new table, one column dropped, one new boot check) |
| PHASE_19_PLAN · shared MEMORY + MEMORY_CC_B · your MEMORY | owed at Step 10 |
| DELETED_COMPONENTS_LOG | present — P9.4 entry for `calibration_state` landed in `ecd3f720c` |
| RUNNING_ISSUES | present — P9.3 annotation landed in `ecd3f720c` |

**(iii) Step 2 reference:** `Claude Comms and Packages/Scope Files/B_EPOCH_PARITY_FENCE_PRE_AUDIT.md`.

---

## JUDGEMENT CALLS I WANT CHALLENGED

1. **P7.5 is alert-only; the boot check never writes a ledger row.** The pre-audit says a break "becomes a writer-unrecovered row". I read that as: the crew writes that row through a reviewed migration; boot only raises the alert. Boot writing a governance record would make the app an author of its own audit trail. If you meant boot to write it, say so and I fold it.
2. **The fractional-epoch rule is stricter at boot than in the migration.** The migration casts `::numeric::int` when it reads live values for the back-fill linkage; the boot check and the resolver (P5.2) refuse a fractional value outright. Live has none (the migration's final assert proves every row is a whole number ≥ 1), so the two cannot disagree on today's data — but they are not the same rule.
3. **`closed_at IS NOT NULL` is pinned as REDUNDANT in the parity fence, not as load-bearing.** Removing it does not change the counted set, because for a NULL `closed_at` the floor COMPARISON `closed_at >= COALESCE(...)` is NULL, and a NULL comparison excludes the row. The floor itself is never NULL: it is the epoch, or `-infinity` when there is none (gloss corrected at Step 4 Part 2, Langston). The fence asserts that redundancy instead of pretending the leg bites.
4. **The boot ledger check alerts to the operational queue only, never the website banner.** The fix is crew work, and the main Dashboard is off-limits (Kyle 2026-10-19).
5. **Bootstrap carry defaults: `epoch ?? 0`, `source ?? 'vts'`.** A record with no stamp is honestly unstamped (0), never stamped with today's epoch. The `'vts'` default source applies only to a record that has no stamp at all, which today means a pre-deploy in-memory VTS record.

---

## FOR A RULING — straddling closes (§9.4: review scheduled at this Step 4)

A trade opened under epoch N and closed after a bump to N+1 feeds the N+1 Welford stream, because the close-time feed resolves the epoch at close (engine ~:6445, `vts-service.ts:1127`). Neither `#1145` nor ADJUSTMENT_FRAMEWORK rule 4 covers it. **Deploy A makes the straddler identifiable** (the OPEN epoch is now stamped, write-once, on the row) but changes nothing in the feed. **Ruling asked:** drop straddlers from the close-time feed, or re-key them to their open epoch. No code in deploy A either way.

---

## STEP 4 PART 1 FOLDS (Langston `1579413777915580458`: PROCEED five of six, REVISE R-1 to R-4)

Fold commit on top of `3e49a1eb1`. Unit tests: the six `b-epoch-parity-fence-*` files, 79 pass; mutation-anchor check 0 findings; tsc 314 = baseline.

| item | what changed | where |
|---|---|---|
| **R-1** live rows off the `(*,*,*)` scope, duplicate live cells, duplicate ledger rows | The live read now computes `in_scope` (exchange, strategy and regime all `'*'`, NULL-safe) and returns the scope text. An off-scope row is its own break and never takes the cell; a second in-scope row for one cell is a break (the cell compares on its first row, not the last written); a second ledger row with the same cell and `to_epoch` is a break. Before: a `Map.set` per row, so the last row read silently won. | `calibration-epoch-ledger-check.ts` `findLedgerBreaks` section 0, `defaultReadLive`; tests R-1 x3 |
| **R-2** a connection-class read failure | Rethrown, so `withBootRetry` (`server/index.ts:307`) re-runs the warm-up, using the same predicate it retries on (`isDbConnectionClassError`, `server/db-outage.ts:58`). Any other read failure stays BLIND and alerted. Before: every read failure became BLIND, so a transient outage at boot raised a false blind alert and was never retried. | `checkCalibrationEpochLedger` catch, `defaultIsRetryable`; tests R-2 x2 |
| **R-3** the clearing edge | Both alert bodies end with `LEDGER_ALERT_CLEARING`: resolve on the first boot that logs "calibration-epoch ledger reconciles to live"; never ack (an ack keeps the dedupe key blocked). | `LEDGER_ALERT_CLEARING`; drift and blind tests assert it |
| **R-4** the CHECK on `vts_open_trades` (291,338 rows / 336 MB) | Taken as your option (b). File A adds the column bare and the CHECK `NOT VALID` (no scan under the ACCESS EXCLUSIVE transaction; enforced on every write from A's COMMIT). File A2 runs `VALIDATE CONSTRAINT` in its own transaction, FIRST, before either UPDATE takes a row lock, so no row lock is held across the scan; A2's post-check asserts `pg_constraint.convalidated`. The P7.6 source-list test still finds the CHECK (it matches `name CHECK (col IN (...))`, which the new statement keeps). Rollbacks unchanged: A's rollback drops the column, which drops the constraint. | migration A §2, A2 header + VALIDATE + `$check$` |
| **N-3** | Header now states P7.6 cannot see a rollback file that reverts `module_constants` (the fence reads forward migrations only). | `calibration-epoch-ledger-check.ts` header |
| **`:366-371` nit** | The P7.4(1) whole-number test is a `CASE WHEN jsonb_typeof(value) = 'number' THEN … ELSE true END`, so the numeric cast can never run on a non-number (SQL does not promise OR order). | migration A P7.4(1) |
| **N-4 comment** | "rows = creations + sum(...)" removed; the comment now says what the assert checks: one creation row per live cell. | migration A, final DO block |
| **N-1, N-2** | Carried to Step 6, unchanged: N-2 = state the retention sweep's actual daily schedule and the window chosen, not "check the crontab". | Step 6 |

**Straddling closes:** your third option, quarantine and label, goes to Kyle as a PROPOSAL for his agreed list (owner CC-B), not a slot; no code in deploy A. The straddler rate (closes whose open epoch differs from the epoch at close) is added to deploy A's observation read.

---

## STEP 4 PART 2 FOLDS (Langston `1579434984194703371`)

| item | what changed | where | test |
|---|---|---|---|
| **S-1** | `firstTradeAt` DROPPED from the interface, the return and the SQL. Census: no route, client or service read it (routes read only `epochStartedAt`; the one route that serializes the whole object has no client reading the field). | `server/storage.ts` `getLifetimeScoreboard` + `IStorage` | `b-epoch-parity-fence-folds.test.ts` S-1 x4: no row → null and not explicit with trades present; row → its ISO value; no `firstTradeAt` key; the SQL floors on the epoch row only |
| **S-2** | No code change. A test pins that the one inline mode mapping in `createClosedTrade` equals `tradingModeToRunMode` for `paper` and `live`, with a derived census of exactly one inline copy, and that `storage.ts` does not import `run-mode-controller`. | test only | S-2 x4 |
| **S-3** | `createActiveOpenPosition` refuses a carried epoch that is not a whole number ≥ 0, before any insert — the same check `resolveVtsEpochStamp` applies. | `server/storage.ts` `createActiveOpenPosition` | S-3: −1, 1.5, NaN, Infinity throw with nothing inserted; 0 and 6 reach the insert |
| **gloss** | Judgement call 3 now says the COMPARISON is NULL for a NULL `closed_at`; the floor is `-infinity`, never NULL. | this file | — |

Mutation check, run by hand before the commit: disabling the S-3 check failed all four S-3 refusal tests; changing the inline mapping to `'paper'` failed the S-2 census. Both restored; 13/13 pass.

## WHAT CHANGED, BY PLAN ITEM

### P1 — one filter value for the scoreboard epoch (`server/storage.ts`)
`epochStartedAt` is now the explicit row or null, nothing else. It used to fall back to the first trade, and the two routes that clamp their windows with it clamped at a date the SQL never filters on. The first trade briefly survived as `firstTradeAt`; at Step 4 Part 2 it was DROPPED (Langston S-1): no route, client or service read it, and a returned field with no reader is the BLOCKER-10 shape. A future display batch re-adds it with its reader (the main Dashboard is off-limits under Kyle's 2026-10-19 rule).
```ts
// BEFORE
      epochStartedAt: explicit ? new Date(explicit).toISOString()
                     : (row.first_trade ? new Date(row.first_trade).toISOString() : null),
      epochIsExplicit: !!explicit,
// AFTER
      epochStartedAt: explicit ? new Date(explicit).toISOString() : null,
      epochIsExplicit: !!explicit,
```
Step 4 Part 2 removed the `firstTradeAt` line and the SQL's `(SELECT min(closed_at) FROM q) AS first_trade`.

### P2 — the parity fence (`server/tests/integration/b-epoch-parity-fence.test.ts`)
Reads `getLifetimeScoreboard`'s q-CTE WHERE out of `storage.ts` at test time (CRLF normalised, comments stripped, three interpolations replaced exactly once each, asserted), runs it in Postgres over a VALUES CTE named `closed_trades` that shadows the real table (no write, no real read), and compares the id set to the routes' TS rule (mode filter → `countedTrades` → `isInObservationEpoch`), with epoch 2026-11-01 and without.
- Six SQL legs, each pinned once. Mutation in-test: removing each leg must change the set — except `closed_at IS NOT NULL`, pinned as redundant (judgement call 3).
- Six TS variants, each must differ. The closed-at TS leg needed an inconsistent fixture (closed before epoch, opened after); no consistent row separates it from the opened-at leg.
- **Dry run 2026-12-07 through staging `dt-sql`** (pure VALUES queries, no table read; scratch harness deleted after): 4/4 pass, **9 = 9 with epoch and 14 = 14 without, of 26 fixtures**.
- **A9 drift:** the q-CTE now spans `storage.ts` ~:4011-:4036; the pre-audit cited earlier lines. P2.3 is a source pin, not a line pin, so the drift does not weaken the fence.
- **Residual, NaN `exit_price`:** Postgres orders NaN above every number, so `exit_price > 0` is TRUE for it; the TS `num()` maps NaN to 0 and excludes it. `numeric(20,8)` can store NaN. **Staging, 2026-12-07: 0 NaN of 2,395 `closed_trades` rows.** Not fixtured; stated in the test header. Also not modelled: `asOf` (one extra bound applied on both sides).
- Locally there is no Postgres, so the DB legs SKIP; on CI an unreachable database HARD-FAILS.

### P5.2 — one resolver refuses a fractional epoch (`server/core/metrics/calibration-epoch.ts`)
```ts
// BEFORE
  if (!Number.isFinite(epoch) || epoch < 1) {
// AFTER
  if (!Number.isFinite(epoch) || !Number.isInteger(epoch) || epoch < 1) {
```

### P6 — the stamp: closed_trades, active_open_positions, vts_open_trades

**P6.4 — `createClosedTrade` stamps after the spread, so no caller can supply or override it; a cold cache throws (P6.6, no fallback).**
```ts
// BEFORE
    const normalizedTrade = { ...trade, symbol: canonicalSymbol, mode };
// AFTER
    const calibrationEpoch = getCalibrationEpoch(mode === 'paper' ? 'paper_sim' : 'live', trade.assetClass);
    const normalizedTrade = { ...trade, symbol: canonicalSymbol, mode, calibrationEpoch };
```
The `paper → paper_sim, live → live` mapping is inlined because `run-mode-controller` imports `storage`.

**P6.7 — the position CARRIES its record's stamp (ruled (b) carry).** `createActiveOpenPosition` gains a required `epoch: PositionEpochPolicy`; the engine passes the record it already holds.
```ts
// storage.ts AFTER
    const normalizedPosition = { ...position, symbol: canonicalSymbol, mode, calibrationEpoch: epoch.carry.epoch };
// active-execution-engine.ts AFTER
      }, { carry: { epoch: trade.calibrationEpoch } });
```
On the `created=false` dedup-return the winner's row comes back untouched and our record is deleted — nothing is carried onto it.

**P6.5 — the restore writer carries the POSITION's stamp.** Resolving a fresh one would stamp a restart-time epoch on a trade opened under the previous one.
```ts
// BEFORE
        .values({ ...record, symbol: canonicalSymbol, assetClass, mode })
// AFTER
        .values({ ...record, symbol: canonicalSymbol, assetClass, mode, calibrationEpoch: current.calibrationEpoch })
```

**P6.9 — the stamp is write-once.** By type: `ClosedTradeUpdate = ClosedTradeWrite<Partial<Omit<ClosedTrade, 'calibrationEpoch'>>>` and `ActiveOpenPositionUpdate = Partial<Omit<ActiveOpenPosition, 'calibrationEpoch'>>`. At run time: `stripCalibrationEpoch` drops the field if an `as any` spread smuggles it in, and warns. Applied at `updateClosedTrade` `.set`, both pending-maker transitions (paper xStock and crypto), `closePaperXstockTrade`, and `updateActiveOpenPosition`.
```ts
// BEFORE
      .set(updates)
// AFTER
      .set(stripCalibrationEpoch(updates))
```

**P6.4 — VTS stamp policy (`server/services/vts-trade-persistence.ts`).** `insertOpenTrade(trade, policy: VtsEpochPolicy)` — the policy is a required, separate argument: `{ resolve: LearningSource }` for a new open, `{ carry: { epoch, source } }` for a row re-written from an existing record (the boot bootstrap; `0` is allowed here and only here). The stamp is resolved or validated BEFORE the write and returned; callers set it on the in-memory record. The stamp is destructured out of the record by name so it can never land in the context JSON.
```ts
// BEFORE
export async function insertOpenTrade(trade: OpenVirtualTradeRecord): Promise<void> {
  const { core, context } = splitTradeForPersist(trade);
  await db.execute(sql`
// AFTER
export async function insertOpenTrade(trade: OpenVirtualTradeRecord, policy: VtsEpochPolicy): Promise<VtsEpochStamp> {
  const { core, context } = splitTradeForPersist(trade);
  const stamp = resolveVtsEpochStamp(trade, policy);
  await db.execute(sql`
  ...
      calibration_epoch, calibration_source,
  ...
      ${stamp.calibrationEpoch}, ${stamp.calibrationSource},
```
Call sites (`vts-runner.ts`, four; the bootstrap, one):
- normal open and pending open: `{ resolve: 'vts' }`;
- the twin: `{ resolve: 'vts' }` — it spreads the chosen trade, stamp included, and the returned stamp replaces the inherited one;
- the reorg-B4 shadow open (your Ask 1, ruled (a)): `{ resolve: tradingModeToRunMode(input.mode) }`, and a mode other than paper/live is refused, never cast;
- the bootstrap: `{ carry: { epoch: trade.calibrationEpoch ?? 0, source: trade.calibrationSource ?? 'vts' } }` (judgement call 5).

Stated limit: on an id conflict (`ON CONFLICT DO NOTHING`) the existing row keeps its own stamp and the return describes the row we tried to write. Every caller opens with a fresh id, so normal flow does not reach it.

**Rehydrate refuses, never defaults.** The typed columns are read AFTER the context spread, so the column always wins:
```ts
    calibrationEpoch: requireStampEpoch(r.calibration_epoch, r.id),
    calibrationSource: requireStampSource(r.calibration_source, r.id),
```
`requireStampEpoch` throws on null, fractional, negative or non-numeric; `requireStampSource` throws on anything outside the three learning sources.

### P7 — the epoch boundary ledger

**Migration A (`drizzle/migrations/2026-12-07-b-epoch-parity-fence-a.sql`, 420 lines, one transaction):**
- Guards refuse: ledger table already exists; `module_constants` missing; a stamp column already exists; `calibration_state` not on both trade tables; any epoch migration not applied.
- Adds `calibration_epoch integer NOT NULL DEFAULT 0` to `closed_trades`, `active_open_positions`, `vts_open_trades` (the DEFAULT is for the deploy window only; file B drops it).
- Adds `vts_open_trades.calibration_source` with `CHECK (calibration_source IN ('vts', 'paper_sim', 'live'))`.
- Creates `calibration_epoch_boundaries` with kind `creation | bump | writer-unrecovered`, a source CHECK on the same three, and the shape CHECKs (bump is `from + 1`; creation has no `from`; a wildcard cell is `all-cell`; a deploy sha is 40-hex and present exactly when the basis is `runner`).
- Back-fills the ledger from the ordered epoch events, refusing a bump before its cell exists, a double creation, or a migration with no `applied_at`. Per your Step-2 F-1, pre-ledger rows carry provenance-unknown rather than an invented date.
- Drops `calibration_state` from `closed_trades` and `active_open_positions` (P9.4; logged in DELETED_COMPONENTS_LOG).
- Final asserts: exactly three NOT NULL integer stamp columns; `calibration_state` left on `vts_open_trades` only; every live epoch row is on the `(*,*,*)` scope and a whole number ≥ 1; the chain reconciles to the live values (P7.4).

**Migration A2 (`…-a2-shadow-source.sql`):** relabels existing shadow rows' `calibration_source` from `context.mode`, outside A's table locks; refuses (does not guess) any shadow row whose mode does not map to a learning source. File B mops up rows written during the deploy window.

**Migration runner session (`scripts/db-migrate.ts` + new `scripts/db-migrate-session.ts`, P6.2 cond 4 + P7.2):** sets session settings a migration may read — the deploy sha (from `dist/BUILD_SHA`, for the ledger) and the run start, taken from the DATABASE clock (`clock_timestamp()`) so it compares against `_migrations.applied_at` without skew.

**P7.4/P7.5 boot check (`server/startup/calibration-epoch-ledger-check.ts`, new, 204 lines; called from `server/startup/b72-warmup.ts:257-258`, after `assertCalibrationEpochRows`):**
- `findLedgerBreaks` checks cells, chain and end = live.
- A break raises ONE operational alert, dedupe `calibration-epoch-ledger-drift` (judgement calls 1 and 4).
- A read that cannot run raises a separate `calibration-epoch-ledger-check-blind` alert — never read as clean.
- Never throws: it sits inside `withBootRetry`, where a throw would retry boot. Every path returns an outcome; a failed alert write is logged.
- A fractional live value is reported as its own break (judgement call 2).

### P8.1 — skill line (`.claude/skills/workflow-02-audit-and-plan/SKILL.md`)
Landed; channel call `1579394693400104992`.

### P9 — legacy
- **P9.2:** the dropped column removed from `scripts/codex-export/export-data.sql:28`.
- **P9.4:** `calibration_state` drop recorded in `DELETED_COMPONENTS_LOG.md`.
- **P9.3 — WITHDRAWN (§9.4 disposition 5).** `items_v3.json` is GENERATED (`bucket_rules.py:38`), and `#173`'s subject is the alternates fail-open lookup, which this batch does not touch. Annotated on `#173`; pre-audit amended.

### shared/schema.ts
The two trade tables gain `calibrationEpoch`; `vts_open_trades` stays raw-SQL (no Drizzle model change for it).

---

## FENCES AND THEIR MUTATION PROOFS

Every mutation below was applied to the real file, the suite run, and the file restored from a scratch backup (`cmp` confirmed RESTORED).

**P6.6 / P6.9 writers fence — `server/tests/unit/b-epoch-parity-fence-writers.test.ts` (11 tests, 11 pass).**

| # | mutation | tests failed |
|---|---|---|
| M1 | `:3463` spread `...update,` unstripped | 1 (source fence) |
| M2 | `:3409` `.set(updates)` unstripped | 2 |
| M3 | `:3389` try/catch fallback to epoch 1 | 1 (cold cache) |
| M4 | `:3390` `...trade` moved last (caller stamp wins) | 1 (override) |
| M5 | `:4485` `...updates` unstripped | 2 |
| M6 | `stripCalibrationEpoch` made a no-op | 3 |

Compile-time leg: a temporary probe got TS2353 on `updateClosedTrade(…{calibrationEpoch:2})` and `updateActiveOpenPosition(…{calibrationEpoch:2})`. Probe deleted. **Reach:** the source fence reads `.set(` bodies in `storage.ts` only; a raw SQL UPDATE naming `calibration_epoch` is caught by a separate leg; a hand UPDATE on the database is invisible to every leg.

**P6.8 VTS policy fence — `server/tests/unit/b-epoch-parity-fence-vts-policy.test.ts` (23 tests, 23 pass).** (a) every non-test `insertOpenTrade(` call names a `resolve`/`carry` policy, positive control = the five known sites; (b) `VTS_STAMP_SOURCES` and `requireStampSource` equal `LearningSource`; (c) rehydrate refuses bad stamps, a carried policy out of bounds throws before any write. Mutations MA (twin call policy stripped), MA2 (shadow call), MB–MI: **all bit**. **Reach:** a call through an alias is invisible to (a); a source list built at run time is invisible to (b).

**P7.6 migration fence — `server/tests/unit/b-epoch-parity-fence-migrations.test.ts` (10 tests, green).** Frozen pre-ledger list = 13 writers + 3 non-writers, compared against the derived set. Reviewed non-writer mentions = the two netev files and the ledger file itself (it only SELECTs the epoch rows for the P7.4 linkage; the first run flagged it and I read lines 266-412: reads only).

| # | mutation | result |
|---|---|---|
| MA | new 2099 file, epoch UPDATE, no ledger INSERT | 1 failed |
| MB | same + ledger INSERT (control) | 10 passed |
| MC | EXECUTE format with the epoch literal in the same statement | 1 failed |
| MC2 | module name via a variable in a separate statement | 1 failed (suspect leg) |
| MF | new pre-ledger file mentioning `calibration_epoch` | 1 failed |
| MD1 | ledger source CHECK drops `'live'` | 1 failed |
| MD2 | VTS `calibration_source` CHECK drops `'live'` | 1 failed |
| ME | `LearningSource` gains `'backtest'` | 3 failed |
| MG | frozen list loses the 11-08 writer | 2 failed |

**Reach:** files only; a hand UPDATE is invisible here (the P7.5 boot check covers it); a dynamic write that never names both `module_constants` and the literal anywhere in the file is invisible to both legs; the fence checks a ledger INSERT is present, not that it is correct (P7.4 covers correctness).

Also in the commit: `b-epoch-parity-fence-{ledger-check, migrate-session, resolver}.test.ts`, the shared fixture `tests/helpers/calibration-epoch-fixture.ts`, and nine existing tests updated for the new required argument and the stamp (listed in the commit stat).

**Whole-diff gates on the merged tree:** tsc baseline 314 = 314; the six fence files 74/74. CI: **no green run yet on a tree containing the Part 1 fold `3f6c7a67f`.** Run 47783208656 (green, created 08:44:45Z) is at `a168ecbae`, which predates the fold (committed 08:56:36Z) and differs from the graded ref in both migrations, the ledger check and its test, so it cannot cover R-1..R-4. MISTAKE: wrong-object [B-EPOCH-PARITY-FENCE] — the fold dispatch cited that run as covering the fold; Langston caught it (`1579430103966814303`). Step 5 owns a 4/4 run whose head contains `3f6c7a67f`.

---

## CARRIED TO FILE B (not in this diff)

File B drops the DEFAULT 0. These fixtures rely on it today and are fixed in file B:
- `balance-truth-mode-partition-fence` :119
- `sizing-inc2b-cooldown-db` :37, :64
- `loss-window-operator-closes-db` :115
- `xstock-paper-trade-transition-db` ~:35/:40
- `symbol-class-identity-open-key-db` :99 (D-3 23505 stray)

**Deploy A exit criterion (unchanged from Step 2):** a real paper open whose `closed_trades` and `active_open_positions` rows carry the same non-zero stamp; the restore carry either exercised or stated not exercised.

**Deploy A observation also reads the straddler rate (Langston, Part 1 reply `1579413777915580458`):** count closes whose open-time stamp differs from the epoch live at close, per source and asset class, over the observation window. It is the number Kyle's quarantine-or-re-key decision turns on (proposal posted `1579429996638896171`, owner CC-B, not placed). Pre-deploy rows carry stamp 0 and are excluded and counted separately, never classified.

**Carried to Steps 6-7 (Langston):** N-1 quote the `[db-migrate] deploy_sha=<40 hex>` line (the runner basis is unexercised until then); N-2 state the retention sweep's real daily schedule and the window chosen; **positive control for the ledger check:** the first boot must log `calibration-epoch ledger reconciles to live: N cells, M ledger rows` with N equal to the live `calibration_epoch` row count read through `dt-sql`. The absence of a drift alert is NOT this control (`in_scope` is compared `!== true`, which fails safe toward paging, so silence alone cannot discriminate).

## LOCAL-ONLY TEST NOTES (not this batch)
`formula-health-audit-freshness` and `watchdog-alert-queue` time out at 5 s locally and pass at 30 s; `b-disk-file-tiering-amendment1` and `b-tsc-baseline-fix` fail on Windows only. Untouched by this batch; CI on Linux is authoritative.
