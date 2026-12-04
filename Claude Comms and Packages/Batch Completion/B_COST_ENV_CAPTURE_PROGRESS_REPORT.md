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
- **ON PASS:** flip the `GOVERNANCE_EXCEPTIONS` row to open-retired FIRST, then resolve the alert, then convert this report at Step 11.

### 3b. Objective 7, the weekend market-closed row — alert `f60f165a-d5ad-4827-b9e6-5eb5c1e096a8` (scheduled, triggers 2026-12-05T03:00:00Z, key `cost-env-obj7-weekend-20261205`)
The deploy landed on a Friday, before the xStock weekend close (Saturday 01:00Z), so no weekend row could exist at Step 8. Quoted from the alert body:
- **READ:** xStock rows with `captured_at` between 2026-12-05 01:30Z and 03:00Z: provenance, p50, p95, reason, sample count, build sha. **Control:** the same read for crypto over the same window must return rows.
- **PASS** = every xStock row in the window has `spread_reason` set to the friction-sample status (`MARKET_CLOSED` expected) and both spread values NULL, never 0, AND the crypto control returns rows.
- **FAIL** = any xStock row with a 0 spread, a `measured` label, or no xStock rows while crypto rows exist ⇒ reopen at Step 9. No rows at all ⇒ a writer failure, investigated first.

### 3c. Step 11 close condition (Langston, Step 4 #11 / Step 8)
A real-PostgreSQL test of two rows straddling the retention cutoff (one exported and deleted, one kept), in addition to the existing harness test.

The batch closes only when all three are in AND what was decided on them is recorded here at conversion.

## 4. What is unproven, stated as unproven

- **Retention has never run on this table.** The first sweep with it registered is 2026-12-05 02:15Z, but no row is age-eligible until 2027-01-04. Falsified by 3a's FAIL.
- **The weekend no-spread path has not been seen live** (3b). The harness covers it; the live read is owed.
- **The crypto spread p95 is censored:** it reads exactly 0.02 (`MAX_COST_BOUND`) on every crypto row so far (16 of 16 in the first hour; 14 of 14 at Langston's read), while p50 reads about 0.36–0.41%. It is the cost ceiling, not a book observation, and `cache_unmarked` says the cache cannot tell a seeded default from a measurement. Recorded in the System Manual; the fix to the cache's missing mark stays at sprint row 123 `B-PROVENANCE-LOSS-CENSUS` (`#976`). Not a defect of this batch.
- **No-trading-consumer is a census at a ref, not a guarantee.** Langston's census at `a8be4a03b` found zero routes and zero `client/` members; a later batch could add a reader.

## 5. Not part of this batch
Phase-25 calibration use of this history; the old writer's deletion (`B-JANUARY-LIMB-CLEANUP`, after live).

## 6. Governance files changed so far — Step 10 tier ledger

CHANGE-CLASS: architecture

| document | verdict |
|---|---|
| the batch scope | ✅ present since Step 1 (amends applied at Step 2); no change at Step 10 |
| the batch pre-audit | ✅ present, PROCEED recorded at `9ed99fd5d`; no change at Step 10 |
| completion report | ✅ this progress report (converts at Step 11) |
| `BATCH_CATALOG.md` | ✅ new entry: why, what it did, verification, what is not yet discharged |
| `PHASE_HISTORY.md` | ✅ new 2026-12-04 entry, Step 10 → Observation |
| `SYSTEM_MANUAL.md` | ✅ §6: the seeded-default warning and the cost-environment history (provenance, the crypto p95 pinned at the ceiling from the first row, retention) |
| `SYSTEM_IMPACT_MAP.md` | ✅ §2.5 reader row + warning; new §2.5a for the table, writer, sources and sweep registration |
| `CHANGES_AND_FIXES.md` | N/A — a new capability, no existing behaviour fixed |
| `RUNNING_ISSUES.md` | ✅ cross-reference on `#976`: this table records crypto spread as `cache_unmarked` because of it; no new issue, home stays sprint row 123 |
| `POST_AUDIT_ROADMAP.md` | N/A — placement lives in the sprint plan row |
| `DELETED_COMPONENTS_LOG.md` | N/A — nothing removed; the old writer's deletion is `B-JANUARY-LIMB-CLEANUP` |
| `ADJUSTMENT_FRAMEWORK.md` | N/A — no dial, threshold or calibration epoch changed |
| `PHASE_19_PLAN.md` | N/A — no row there |
| `SPRINT_TO_LIVE_PLAN.md` row 51 | ✅ status → Observation with the three close conditions |
| shared `MEMORY.md` | N/A — no cross-crew truth changed; nothing reads the table |
| own `MEMORY_CC_C.md` (+ mirror) | ✅ position line → Step 10 done, Observation |
| Langston's `MEMORY.md` | ✅ part `00-legacy.md` via `langston-memory-write` (closed KD-121 line replaced by this batch's Observation line; −23 B) |
| own task list `CC_C_SESSION_TASK_LIST.md` | ✅ row 23 → Observation, next reads named |
| other three task lists | N/A — not mine |
| `STORAGE_POLICY.md` | ✅ §3 table row, §9.A line, §8 change-log entry |
| `GOVERNANCE_EXCEPTIONS.md` | ✅ declared-open row (suspends the completion deadline until close) |
| `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | N/A — no VTS change |
| `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | N/A — no onboarding learning |
| `AUTHORITY_BASELINE.md` | N/A — no authority or risk boundary changed |
| `BUILD_METHOD_PLAYBOOK.md` | N/A — no method change |
| `LANGSTON_ARCHITECTURE.md` | N/A — reviewer build unchanged |
| `CLAUDE.md` / `CONDUCT.md` | N/A — no rule change |
| `CLAUDE_MD_RULE_HISTORY.md` | N/A — no rule change |
| `MISTAKE_PATTERNS.md` | N/A — no new pattern instance |
| `ALERT_HANDLING_PROTOCOL.md` | N/A — protocol unchanged; two ordinary scheduled alerts added |
| `DELIVERY_BOARD_PROTOCOL.md` | N/A — protocol unchanged |
| `CLAUDE_CODE_FEATURE_WATCH.md` | N/A — not a feature check |
| Observation column (board) | ✅ card → Observation, Blocked = Nothing |
