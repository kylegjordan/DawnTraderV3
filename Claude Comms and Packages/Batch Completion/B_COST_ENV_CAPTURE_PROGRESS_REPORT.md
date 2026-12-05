# B-COST-ENV-CAPTURE — PROGRESS REPORT

# OPEN — retention proof at the first 02:15Z sweep after the oldest row ages past 30 days (2027-01-04), plus the weekend market-closed read (2026-12-05) and the Step-11 straddle test

owner: CC-C (ANALYST Claude) · Kyle directive KD-142 (CC-C list 2; `SPRINT_TO_LIVE_PLAN.md:51`) · change-class: **architecture**
scope: `Claude Comms and Packages/Scope Files/B_COST_ENV_CAPTURE_SCOPE.md` · pre-audit: `…/Scope Files/B_COST_ENV_CAPTURE_PRE_AUDIT.md` · change list: `…/Change Lists/B_COST_ENV_CAPTURE_CHANGE_LIST.md`
live: `789108a17f8193be1bfe11a124bc4845ee74e28e`, deployed 2026-12-04 06:26:02Z by `dt-deploy --by cc-c` (migrate 06:25:48Z, restart 726)
window shape: **set events** — (1) the first B75 retention sweep after the oldest row (2026-12-04 06:31Z) is older than 30 days, i.e. the 2027-01-04 02:15Z sweep; (2) the first weekend capture, 2026-12-05 after 01:00Z.

---

## 1. What the batch is for, and what shipped

The system knew what trading costs right now (the fee schedule, each book's spread, the slippage it assumes) but kept no history of it, so each day's record was lost. KD-142 placed this first for that reason (KD-119: avoid lost data at all costs).

Shipped at `789108a17`:
- a typed table `cost_environment_snapshots` (migration + rollback, both in git), one row per capture instant per asset class: fee taker/maker, spread p50/p95 and sample count, slippage — each with a unit-bearing name, a per-field provenance (`measured` / `configured` / `modeled_default` / `cache_unmarked`), a per-field reason code, the trading mode (paper/live, or NULL with a reason), and the build sha;
- a writer, `server/services/cost-environment-writer.ts`, every 5 minutes, both classes in one insert, started at `server/index.ts`; it reads only the existing sources (the one fee merge site, the crypto cost cache through a non-seeding read, the xStock friction-sample store);
- retention through the one existing owner: the table is registered in the B75 retention sweep (`server/scripts/b75-retention-sweep.ts:276`), archive lane, 30 hot days read from the database (fail-hard if absent).

Nothing reads the table to make a trading decision. The old `mode='system'` writer stays unstarted; its deletion is `B-JANUARY-LIMB-CLEANUP` (after live).

## 2. Steps completed, with evidence

| step | evidence |
|---|---|
| 1 Scope | scope file, change-class architecture; Langston's Step-1 amends (a)–(f) applied in the Step-2 commit |
| 2 Audit + plan | sent back twice (Discord `1577900883398754335`, `1577909808357580931`); PROCEED recorded at `9ed99fd5d` |
| 3 Implementation | code + tests on the recut branch; folded at `789108a17` |
| 4 Code review | PROCEED WITH CONDITIONS; conditions 1–6 folded at `789108a17` (change list §STEP-4 VERDICT AND FOLD) |
| 5 CI | run `47276814290` success (4/4); earlier head run `47262034363` 4/4 |
| 6 Deploy | `dt-deploy` record above; engine resumed; `DEPLOY_WINDOWS` row 93 open → row 103 close/completed |
| 7 First pass | `84cbe1543`: 12 captures per class in the first hour (13 inter-tick gaps, 299.999–300.074 s per Langston's re-derivation, so the full tick set); no restart in the read; paper mode, no reason; fee provenance `configured`; xStock maker kept at **−0.0002** (rebate, not clamped); slippage 0.0005 `modeled_default` both classes; xStock `measured` (sample counts 358–359); crypto `cache_unmarked` (1,435); full 40-hex build sha. No UI surface: nothing under `client/`, zero routes |
| 8 Langston | **PROCEED**, Discord `1578315586566492262` — every load-bearing item re-derived by him at the ref or on the box; nothing ruled on reported fact. He also proved the retention constant reads back as one numeric row, value 30, and that a bad constant on the first sweep (2026-12-05 02:15Z) pages through the existing `B75 retention sweep CRASHED` alert |
| 10 Governance | this commit (ledger §6) |

## 3. PRE-REGISTERED CLOSE CRITERIA — written before the data arrives; do not reinterpret

### 3a. Objective 5, retention — alert `4a698c60-…` (scheduled, triggers 2027-01-04T03:00:00Z, key `cost-env-obj5-retention-20270104`)
Quoted from the alert body:
- **Cutoff** = 2026-12-05T00:00Z. The oldest row is 2026-12-04T06:31Z.
- **READ:** (1) per class: count, min, max, and the count before 12-05; (2) the sweep log lines (the archive file dated 2027-01-05 holds 2027-01-04 content); (3) the archive object and its row count.
- **PASS** = zero rows before 12-05, AND an archive object whose row count matches, AND in-window rows intact, AND the newest `captured_at` within 10 minutes of the read.
- **FAIL** = reopen at Step 9.
- **SWEEP DID NOT RUN** = add a +24h alert under key `cost-env-obj5-retention-YYYYMMDD` FIRST, confirm it reads back `scheduled`, then resolve this one.
- **ON PASS:** if 3b has also passed, flip the `GOVERNANCE_EXCEPTIONS` row to open-retired FIRST, then resolve the alert, then convert this report at Step 11. The row retires only after BOTH scheduled reads (3a and 3b) have passed (Langston, Step 10).

### 3b. Objective 7, the weekend market-closed row — alert `f60f165a-d5ad-4827-b9e6-5eb5c1e096a8` (scheduled, triggers 2026-12-05T03:00:00Z, key `cost-env-obj7-weekend-20261205`)
The deploy landed on a Friday, before the xStock weekend close (Saturday 01:00Z), so no weekend row could exist at Step 8.

**AMENDED 2026-12-04, before any weekend row exists (Langston, Step 10, Discord `1578324440419401830`). This text supersedes the alert body where they differ.**

**What this read tests, stated plainly: the outcome is a NAMED PREDICTION, entailed by the code.** The xStock spread source checks market-open first (`friction-sample-store.ts:147`), and the market-hours predicate makes Friday 20:00 ET the weekend close (`market-hours.ts:79-85`). 2026-12-05 01:30–03:00Z is Friday 20:30–22:00 ET, so `MARKET_CLOSED` is the only reachable status and both spread values are null at source. What the read genuinely buys: (1) the predicate agrees about Saturday 02:00Z on the live box; (2) the status survives the trip into `spread_reason`; (3) PostgreSQL accepts the row shape (the spread-reason check and a NULL sample count). That last point matters because the writer swallows an insert error with at most one log line an hour (`cost-environment-writer.ts:263-269`).

- **READ:** rows with `captured_at` from 2026-12-05 01:30Z to 03:00Z, per class: `spread_provenance`, p50, p95, `spread_reason`, sample count, `build_sha`, and the row count.
- **PASS** = all three hold:
  1. every xStock row has `spread_reason` exactly `MARKET_CLOSED` and both spread values NULL, never 0 (any of `OK` / `NO_SOURCE` / `WARMING` / `LOW_VOLUME_THIN` is a FAIL, not a pass because a reason is present);
  2. every row's `build_sha` = `789108a17f8193be1bfe11a124bc4845ee74e28e`;
  3. at least 17 of the expected 18 xStock rows at 5-minute cadence (stops a writer that dies at 02:00Z reading PASS on seven rows).
- **FAIL** = any xStock row with a 0 spread, or a `spread_reason` other than `MARKET_CLOSED` ⇒ reopen at Step 9. Fewer than 17 rows ⇒ a writer failure, investigated first. No rows at all ⇒ a writer failure, investigated first.
- **A DIFFERENT BUILD** (a redeploy before 01:30Z) ⇒ not a PASS and not a FAIL: re-run the same read the next Saturday, adding a +7d alert FIRST and confirming it reads back `scheduled`.
- **NOT a discriminator:** `spread_provenance` is the literal `measured` on every xStock return path, including a correct market-closed row, so it is not read as pass/fail (the original "a `measured` label ⇒ FAIL" arm was wrong and is struck).
- **The crypto rows are writer-liveness, not a control:** both classes go in ONE insert (`cost-environment-writer.ts:255-262`), so their populations are identical and no xStock-only skip path exists. The original "no xStock rows while crypto rows exist" arm is unreachable and is struck.

**RESULT 2026-12-05 03:02Z — PASS (CC-C, read at or after 03:00Z per the amended criterion).** One `dt-sql` read of `cost_environment_snapshots`, `captured_at` between 2026-12-05 01:30Z and 03:00Z, grouped by class:

| class | rows | `MARKET_CLOSED` | both spreads NULL | a 0 spread | `spread_reason` values | `build_sha` | first / last |
|---|---|---|---|---|---|---|---|
| xStock | 18 | 18 | 18 | 0 | `MARKET_CLOSED` only | `789108a17f8193be1bfe11a124bc4845ee74e28e` only | 01:31:01Z / 02:56:01Z |
| crypto (writer liveness) | 18 | 0 | 0 | 0 | NULL only | `789108a17f8193be1bfe11a124bc4845ee74e28e` only | 01:31:01Z / 02:56:01Z |

- Condition 1 holds: 18 of 18 xStock rows carry exactly `MARKET_CLOSED`, both spread values NULL, never 0. Condition 2 holds: one build, `789108a17…`, on every row. Condition 3 holds: 18 of the expected 18 rows (at least 17 required).
- The NULL count can come out differently: the crypto rows in the same insert read 0 NULL spreads, so the instrument is not one that can only report NULL.
- Decision (CC-C, as pre-registered): objective 7 PASS; alert `f60f165a` resolved with this commit as evidence; the `DEPLOY_WINDOWS` row 104 is closed. The `GOVERNANCE_EXCEPTIONS` row does NOT retire yet: it needs 3a (alert `4a698c60`, 2027-01-04T03:00Z) too, and 3c is still owed.

### 3c. Step 11 close condition (Langston, Step 4 #11 / Step 8)
A real-PostgreSQL test of two rows straddling the retention cutoff (one exported and deleted, one kept), in addition to the existing harness test.

The batch closes only when all three are in AND what was decided on them is recorded here at conversion.

## 4. What is unproven, stated as unproven

- **Retention has never run on this table.** The first sweep with it registered is 2026-12-05 02:15Z, but no row is age-eligible until 2027-01-04. Falsified by 3a's FAIL.
- ~~**The weekend no-spread path has not been seen live** (3b).~~ **Seen live 2026-12-05: 3b PASS, 18 of 18 rows** (see 3b RESULT).
- **The crypto spread p95 is censored:** it reads exactly 0.02 (`MAX_COST_BOUND`) on every crypto row so far (16 of 16 in the first hour; 14 of 14 at Langston's read), while p50 reads about 0.36–0.41%. It is the cost ceiling, not a book observation, and `cache_unmarked` says the cache cannot tell a seeded default from a measurement. Recorded in the System Manual; the fix to the cache's missing mark stays at sprint row 123 `B-PROVENANCE-LOSS-CENSUS` (`#976`). Not a defect of this batch.
- **No-trading-consumer is a census at a ref, not a guarantee.** Langston's census at `a8be4a03b` found zero routes and zero `client/` members; a later batch could add a reader.

## 5. Not part of this batch
Phase-25 calibration use of this history; the old writer's deletion (`B-JANUARY-LIMB-CLEANUP`, after live).

## 6. Governance files changed so far — Step 10 tier ledger

CHANGE-CLASS: architecture — the seven rows marked **REQUIRED** are the class set (`scripts/governance-checker/config.mjs:137`); every other row is judged.

| document | class | verdict |
|---|---|---|
| the batch scope | **REQUIRED** | ✅ present since Step 1 (amends applied at Step 2); no change at Step 10 |
| the batch pre-audit | **REQUIRED** | ✅ present, PROCEED recorded at `9ed99fd5d`; no change at Step 10 |
| completion report | **REQUIRED** | ⏳ OPEN, not satisfied yet: this progress report stands in until Step 11 converts it; the requirement is suspended by the declared-open `GOVERNANCE_EXCEPTIONS` row, not met |
| `BATCH_CATALOG.md` | **REQUIRED** | ✅ new entry: why, what it did, verification, what is not yet discharged |
| `PHASE_HISTORY.md` | **REQUIRED** | ✅ new 2026-12-04 entry, Step 10 → Observation |
| `SYSTEM_MANUAL.md` | **REQUIRED** | ✅ §6: the seeded-default warning and the cost-environment history (provenance, the crypto p95 pinned at the ceiling from the first row, retention) |
| `SYSTEM_IMPACT_MAP.md` | **REQUIRED** | ✅ §2.5 reader row + warning; new §2.5a for the table, writer, sources and sweep registration |
| `CHANGES_AND_FIXES.md` | judged | N/A — a new capability, no existing behaviour fixed |
| `RUNNING_ISSUES.md` | judged | ✅ cross-reference on `#976`: this table records crypto spread as `cache_unmarked` because of it; no new issue, home stays sprint row 123 |
| `POST_AUDIT_ROADMAP.md` | judged | N/A — placement lives in the sprint plan row |
| `DELETED_COMPONENTS_LOG.md` | judged | N/A — nothing removed; the old writer's deletion is `B-JANUARY-LIMB-CLEANUP` |
| `ADJUSTMENT_FRAMEWORK.md` | judged | N/A — no dial, threshold or calibration epoch changed |
| `PHASE_19_PLAN.md` | judged | N/A — no row there |
| `SPRINT_TO_LIVE_PLAN.md` row 51 | judged | ✅ status → Observation with the three close conditions; plus a §5 *Running now — observation windows* line (Step 10 r2, Langston) |
| shared `MEMORY.md` | judged | N/A — no cross-crew truth changed; nothing reads the table |
| own `MEMORY_CC_C.md` (+ mirror) | judged | ✅ position line → Step 10 done, Observation |
| Langston's `MEMORY.md` | judged | ✅ part `00-legacy.md` via `langston-memory-write` (closed KD-121 line replaced by this batch's Observation line; −23 B) |
| own task list `CC_C_SESSION_TASK_LIST.md` | judged | ✅ row 23 → Observation, next reads named |
| other three task lists | judged | N/A — not mine |
| `STORAGE_POLICY.md` | judged | ✅ §3 table row, §9.A line, §8 change-log entry |
| `GOVERNANCE_EXCEPTIONS.md` | judged | ✅ declared-open row (suspends the completion deadline until close) |
| `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | judged | N/A — no VTS change |
| `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | judged | N/A — no onboarding learning |
| `AUTHORITY_BASELINE.md` | judged | N/A — no authority or risk boundary changed |
| `BUILD_METHOD_PLAYBOOK.md` | judged | N/A — no method change |
| `LANGSTON_ARCHITECTURE.md` | judged | N/A — reviewer build unchanged |
| `CLAUDE.md` / `CONDUCT.md` | judged | N/A — no rule change |
| `CLAUDE_MD_RULE_HISTORY.md` | judged | N/A — no rule change |
| `MISTAKE_PATTERNS.md` | judged | N/A — no new pattern instance |
| `ALERT_HANDLING_PROTOCOL.md` | judged | N/A — protocol unchanged; two ordinary scheduled alerts added |
| `DELIVERY_BOARD_PROTOCOL.md` | judged | N/A — protocol unchanged |
| `CLAUDE_CODE_FEATURE_WATCH.md` | judged | N/A — not a feature check |
| Observation column (board) | judged | ✅ card → Observation, Blocked = Nothing |
