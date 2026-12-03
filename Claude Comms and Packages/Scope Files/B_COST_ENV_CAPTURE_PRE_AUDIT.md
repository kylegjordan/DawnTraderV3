# B-COST-ENV-CAPTURE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture · owner: CC-C (ANALYST Claude) · issue: KD-142 · scope `B_COST_ENV_CAPTURE_SCOPE.md` (Step 1 at `bd0086a29`, amended in this commit per Langston's Step-1 amends (a)-(f)) · STEP 2 of 11
facts cited at: `origin/migration/aws-supabase` = `a112385f19ee082b48a906664184dfc3ab6e38a7` (no `server/` or `shared/` change since the scope's ref `0cfdba4e3`; `git diff --stat bd0086a29 origin/migration/aws-supabase -- server shared` is empty).

---

## 0. PREVIOUSLY STATED vs NOW (read first)

| # | item | PREVIOUSLY STATED (scope, Step 1) | NOW | REASON |
|---|---|---|---|---|
| 1 | `amr_decision_ledger` rows | 259,356 crypto / 259,355 xStock (~01:30Z, no query shown) | **259,618 crypto / 259,617 xStock**, read at staging `now()` = 2026-12-03 03:50:38Z, first row 2026-09-03 22:17:15Z, `flag_state` `shadow` only (query §9 Q1) | re-read with its query, as §7 of the scope promised; growth ≈ 2 rows/min/class = the 30 s cadence |
| 2 | retention | "its own retention, stated and enforced by the batch" with a batch-owned prune | **30-day hot + the B75 archive, registered in the one existing retention sweep; no batch-owned prune** | `STORAGE_POLICY.md` §2.5 (Kyle 2026-08-17: rolling thirty days hot unless there is a specific reason) and §4 (`b75-retention-sweep.ts` is *"the single retention owner"*) — a batch prune would be a second owner (F-f) |
| 3 | crypto spread provenance | `measured` | **`cache_unmarked`** | the cache it is read from also holds seeded defaults with a fresh timestamp and no mark (F-a) |
| 4 | provenance set | `measured` / `modeled_default` | **`measured` / `configured` / `modeled_default` / `cache_unmarked`** | fees are a configured schedule, not a measurement (amend (d)); crypto spread per F-a |
| 5 | `trading_mode` | NOT NULL, `IN ('paper','live')` | **`IN ('paper','live')` OR (NULL AND a `mode_reason`)** | the system is legitimately in neither mode when no engine runs; a forced value would be a fabricated mode (F-e) |
| 6 | objective 5 proof | prune test + staging read | **harness test + sweep-membership log at deploy + a row-count drop measured after the window** — a ~31-day observation window (set quantity: the first 02:15Z sweep after the first row is > 30 days old) | F-f; the batch goes to Observation with a Progress Report — **question Q-L5 to Langston** |
| 7 | objective 6 | "the writer, the prune and any read-only diagnostic route" | **the writer and the sweep registration only; zero routes** | amend (c); no route means no new caller of the seeding readers (F-a) |
| 8 | Q4 / objective 2 | `FrictionAuditCollector` "a reuse candidate" | **rejected — read the two stores directly** | F-d |

---

## 1. Sources read (the six)

| # | source | read | what it gave |
|---|---|---|---|
| 1 | code at the ref | `cost-cache.ts`, `cost-model.ts`, `market-indicators.ts`, `amr-weather-report.ts`, `friction-sample-store.ts`, `xstock_spot/scanner.ts`, `fx5-scanner.ts`, `market-scanner.ts`, `trading-state-sync.ts`, `run-mode-controller.ts`, `telemetry-repository.ts`, `b75-retention-sweep.ts`, `level-basis-funnel-writer.ts`, `server/index.ts`, `shared/schema.ts`, `routes.ts:2213` | §2-§4 |
| 2 | runtime + DB | `dt-sql` (Q1); root crontab line for the sweep; pm2 `dawntrader` fork_mode 1 instance | counts; scheduler; single process |
| 3 | `SYSTEM_IMPACT_MAP.md` | §2.5 Cost Cache (`:467`), `:886` dead `telemetry_history` writer, `:3917` AMR ledger, `:3921` friction-sample store | upstream/downstream per component — §3 |
| 4 | `SYSTEM_MANUAL.md` | §7 fee model (`:527`, `:915`, `:917` signed fee) | no contradiction with the plan; **silent on cost history and on the cache's seeded-default behaviour** — both governance gaps, closed at Step 10 |
| 5 | ledger + reports | `RUNNING_ISSUES.md` `#976` (AMENDMENT 2, `:7043`/`:7066`/`:7089`), `:971`, `:11886`; `SPRINT_TO_LIVE_PLAN.md:467` (row 123 `B-PROVENANCE-LOSS-CENSUS`); `BATCH_CATALOG.md:462`; `STORAGE_POLICY.md` §2.5, §3, §4 | F-a is an instance of an already-filed class, not a new finding; retention ownership |
| 6 | `bridge/canonical/` | searched for cost telemetry / cost history / friction history | **no coverage** (as at Step 1; the Phase 11.3C heading is a different directive) |

---

## 2. Entry-point enumeration (repo-wide, tests excluded) — BEFORE the trace

What schedules or starts work against the four sources the writer will read:

| source | schedulers / starters found | count |
|---|---|---|
| crypto cost cache | FX5 scanner cycle (`fx5-scanner.ts:1038` write); market scanner cycle (`market-scanner.ts:797` write); AMR weather report 30 s cycle reads it via `computeGlobalFrictionWithDetails` (`market-indicators.ts:270`, `:482`); the `/api/...` route at `routes.ts:2213` (on request) | 2 writing cycles, 2 reading paths + 1 route |
| xStock friction-sample store | xStock scanner cycle — `recordXstockFrictionCycle` at `xstock_spot/scanner.ts:729`, `resetXstockFrictionWarmup` at `:417` | **exactly one writer and one reset**, both in the xStock scanner |
| fee schedule | `module_constants` (`fee_model`) read through `getFrictionForAssetClass` (`cost-model.ts:72`); no timer | read-on-demand |
| retention | root crontab `15 2 * * * … b75-retention-run.sh` → `b75-retention-sweep.ts` | **exactly one** retention scheduler (`STORAGE_POLICY` §4) |

The new writer adds **one** scheduler: a 5-minute `setInterval` started once from the `server/index.ts:1555-1561` dynamic-import block (template `level-basis-funnel-writer.ts`). The app runs as **one** pm2 process (`fork_mode`, 1 instance), so a module-level started flag is sufficient mutual exclusion; a second process would double-write, which `UNIQUE(asset_class, captured_at)` turns into a refused insert, not a duplicate row.

---

## 3. Per-hop census

### 3.1 Crypto spread — the cost cache (`server/core/cache/cost-cache.ts`)
- **Writers:** `setCostMetrics` (`:148`, stores `{v: clamped, t: Date.now(), assetClass, symbol}` at `:178`) called by `fx5-scanner.ts:1038` (`{ spread }`) and `market-scanner.ts:797` (`{ spread: bidAskSpread / 100 }`) — **and by `getOrSetCostMetrics` (`:184`)**, which on a miss seeds `DEFAULT_SPREAD`/`DEFAULT_SLIPPAGE` through the same `setCostMetrics`. Seeding callers (six, non-test): `telemetry-aggregator.ts:1373` (only when the measured value is null), `cost-model.ts:232`, `tec-costs.ts:62`, `tec-costs.ts:91`, `routes.ts:8603`, `routes.ts:8640` — the last four are diagnostic routes.
- **Readers:** `getCostMetrics` (`:115`), `getAllCachedEntries` (`:220`, used by the AMR at `market-indicators.ts:306`), `getCacheStats` (`:230`).
- **Mutators:** the same `setCostMetrics`; values clamped to `MAX_COST_BOUND`.
- **Deleters:** two inline expiry deletes, `getCostMetrics` (`:123`) and `getCacheTTLRemaining` (`:206`); `pruneExpiredEntries` (`:106`, `cache.delete` at `:110`) called from `:214`, `:221`, `:235`, `:265`; `clearCostCache` (`:256`, `cache.clear()` at `:257`), whose only caller is `clearCostMetricsCache` (`cost-model.ts:286`), **which has no production caller.** ⚠️ Matching-name trap: `server/core/metrics/cost-metrics.ts:100` `clearCostCache` (called from `routes/dse.ts:79`) clears a **different** cache.
- **Schedulers:** the two scanner cycles (writes), the AMR cycle (reads + prunes).

### 3.2 xStock spread — the friction-sample store (`server/asset_classes/xstock_spot/friction-sample-store.ts`)
- **Writer:** `recordXstockFrictionCycle` (`:102`) — **exactly one**, called only at `xstock_spot/scanner.ts:729`.
- **Deleter / reset:** `resetXstockFrictionWarmup` (`:122`) — exactly one, called only at `scanner.ts:417`.
- **Reader:** `getXstockFrictionSample` (`:144`) — returns p50/p95 **in percent**, a status (`OK` / `LOW_VOLUME_THIN` / `WARMING` / `MARKET_CLOSED` / `NO_SOURCE`) and a sample size.
- The store's own fail-hard knobs (`amr_friction_sample`) are unchanged by this batch.

### 3.3 Fees
- `module_constants` module `fee_model`; `cost-model.ts:72` merges `{...CRYPTO_SPOT_FRICTION, ...resolveFeeRates(assetClass)}` into `getFrictionForAssetClass` — the one merge site (P19-B7.2a). Signed: xStock maker reads `-0.0002` (System Manual `:917`, no clamp).

### 3.4 Slippage
- `getDefaultCostComponentsForAssetClass(cls)` (`cost-model.ts:128`) `.slippage` — the static defaults in `friction.ts:25-30` (crypto: spread 0.0010, slippage 0.0005) and `:36-41` (xStock: spread 0.0012, slippage 0.0005). **No measured slippage exists for either class.**

### 3.5 Trading mode
- `tradingStateSync.isEngineActive(mode)` (`trading-state-sync.ts:371`) reads `system_context.isEngineActive` per mode (`storage.ts:4911`); a missing context row reads `false`. Per-class: `isAssetClassActive(mode, class)` (`:398`, fail-closed).

### 3.6 Build identity
- `dist/BUILD_SHA`, written by the build that `dt-deploy` runs; read pattern `level-basis-funnel-writer.ts:28`.

---

## 4. State-write census (§9.5(a-ii)) — what the new writer writes, and who else touches it

| state | written by the new writer? | side effect | reader that survives |
|---|---|---|---|
| `cost_environment_snapshots` rows | yes (insert only) | — | **none at ship** (objective 6); the B75 sweep exports + age-deletes |
| cost cache entries | **no write** | `getCostMetrics`/`getAllCachedEntries` call `pruneExpiredEntries`, i.e. **a read deletes expired entries** | benign: the AMR already does the identical read every 30 s; recorded so the effect is not mistaken for a new mutator |
| cost cache seeded defaults | **must never be caused** | `getOrSetCostMetrics` would seed a default on a miss | the writer **never calls `getOrSetCostMetrics`** (plan P3) |
| friction-sample store | no | read only | — |
| `module_constants` | no | read only | — |
| `system_context` | no | read only | — |

---

## 5. Findings

**F-a — crypto spread is `cache_unmarked`, not `measured`.** `getOrSetCostMetrics` (`cost-cache.ts:184`) writes `DEFAULT_SPREAD`/`DEFAULT_SLIPPAGE` into the same cache the scanners write, through the same `setCostMetrics`, with `t: Date.now()` (`:178`). An entry the writer reads cannot be told apart from a scanner measurement: same key, same shape, a fresh timestamp. Six non-test seeding sites exist, four of them diagnostic routes (§3.1). **And a scanner write is not always a book either:** `fx5-scanner.ts:1019` starts from a hard-coded `0.001` and writes it at `:1038` unless ask/bid or a spread field is present; `market-scanner.ts:793` writes `0` when the bid is not positive. ⇒ the writer labels crypto spread `cache_unmarked` and records the sample count; it does not claim `measured`.
- **Not a new finding (§9.5(b-ii)):** this is the seventh shape of `#976` (AMENDMENT 2 — *a fabricated default with a fresh stamp*), whose text already warns that the `/api/diagnostics/tec/costs` route writes defaults; and its census home is row 123 `B-PROVENANCE-LOSS-CENSUS` (`SPRINT_TO_LIVE_PLAN.md:467`, CC-B, QUEUED). A note is added **on `#976`**, no new issue.
- **No mark is added to the cache entry in this batch:** the AMR samples the same cache (`market-indicators.ts:306`); a cache-shape change is a change to an AMR input and belongs to row 123, not to a capture-only batch.
- DISPOSITION: folded into this batch (label + count); the cache fix stays with row 123.

**F-b — fee history is unrecoverable from the database.** `module_constants` (`shared/schema.ts:600-621`) holds one value and one `updated_at` per unique key; an update overwrites. No fee-history table exists. ⇒ from the first capture onward, these rows are the only record of the fee schedule in force on a given day. Scope note added (amend (a)). DISPOSITION: folded into this batch.

**F-c — `amr_decision_ledger` carries no trading mode and no components.** Its `weather->'inputs'` holds a blended `frictionScore`, sample size and reason only. ⇒ it cannot answer the per-component, per-mode question; this batch does not duplicate the score. Scope note added (amend (b)). DISPOSITION: folded into this batch.

**F-d — `FrictionAuditCollector` reuse is rejected.** `computeGlobalFrictionWithDetails` has three call sites — `market-indicators.ts:270`, `:482`, and the route `routes.ts:2213` — and the AMR reads the finished `mi.globalFrictionScore` (`amr-weather-report.ts:419`), not the collector. Reusing the collector would couple the capture to whichever call happened to fill it last, or need a fourth call that repeats the crypto pass. Reading the two stores directly costs one pass over ≤ 500 map entries every 5 minutes and touches no AMR code. DISPOSITION: folded into this batch (Q4).

**F-e — the two existing "current mode" helpers are not usable sources.** `run-mode-controller.ts:49` `getCurrentMode()` returns a cached value that starts as `'vts'` and maps paper to `'paper_sim'`; `telemetry-repository.ts:124` `getTrueMode()` is an environment default. Neither says which engine is running. ⇒ the writer reads `isEngineActive('live')` and `isEngineActive('paper')`: exactly one true → that mode; neither → NULL + `NO_ENGINE_ACTIVE`; both → NULL + `BOTH_ENGINES_ACTIVE`; a throw → NULL + `MODE_READ_FAILED`. DISPOSITION: folded into this batch.

**F-f — the batch must not own a prune.** `STORAGE_POLICY.md` §4 names `b75-retention-sweep.ts` *"the single retention owner"* (cron `15 2 * * *`, root crontab), and §2.5 sets 30 days hot unless there is a specific reason. ⇒ register the table in `PLAIN_RETENTION_TABLES` (`b75-retention-sweep.ts:262-273`; interface `:243`) with `archive: true`, `timestampColumn: 'captured_at'` — the plain lane `closed_trades` uses: export to warm, then age-delete. Hot days come from a new `data_lifecycle` constant `cost_environment_snapshots.hot_retention_days = 30`, fail-hard, `'*'` scope as `loadConfig` requires, plus a `STORAGE_POLICY` §3 row. KD-119's *avoid lost data at all costs* is met by the archive, not by a longer hot window. DISPOSITION: folded into this batch.

**F-g — build identity must be real or the writer does not start.** `build_sha` is NOT NULL with a 40-hex CHECK. If `dist/BUILD_SHA` is absent or malformed the writer refuses to start and logs to `error.log` (it does not write rows with a guessed sha). Whether a refused start should also raise a system alert is **question Q-L1**. DISPOSITION: folded into this batch.

---

## 6. Answers to the scope's questions

| Q | answer |
|---|---|
| Q1 cadence | **5 minutes.** 288 rows/day/class → ≈ 210,000 rows/year for both classes; **≈ 17,300 rows hot** at 30 days. The AMR's 30 s cadence would be 10× the rows for a quantity that moves on a scale of minutes. |
| Q2 retention | **30 days hot + the B75 archive** (F-f). Hot size is small; the shared staging disk (`#1132`) is not pressured by it. |
| Q3 xStock spread source | **the in-memory friction-sample store** — it is the AMR's own source, already reason-coded, and needs no per-symbol aggregation. The restart-durable book rings stay a per-symbol forensic record and are not read. A restart costs the store its warm-up (`WARMING`), which the row records honestly. |
| Q4 collector reuse | **no** (F-d). |
| Q5 (new) per-class active flag | **an optional `class_active` boolean** from `isAssetClassActive(mode, class)` when the mode is known, NULL otherwise — so a row can say *xStock was not trading* separately from *no engine*. **Question Q-L3.** |

---

## 7. Implementation plan (each item → the finding it falls out of)

| # | item | from |
|---|---|---|
| P1 | Migration: table `cost_environment_snapshots` — `id bigserial`, `captured_at timestamptz NOT NULL`, `asset_class` CHECK in (`crypto_spot`,`xstock_spot`), `trading_mode` + `mode_reason` with CHECK `trading_mode IN ('paper','live') OR (trading_mode IS NULL AND mode_reason IS NOT NULL)`, optional `class_active`, `fee_taker_frac` / `fee_maker_frac` (signed numeric, no sign CHECK) + `fee_provenance` CHECK `= 'configured'` + `fee_reason`, `spread_p50_frac` / `spread_p95_frac` / `spread_sample_count` + `spread_provenance` CHECK in (`measured`,`cache_unmarked`) + `spread_reason`, `slippage_frac` + `slippage_provenance` CHECK `= 'modeled_default'`, `build_sha` NOT NULL CHECK `~ '^[0-9a-f]{40}$'`, `UNIQUE(asset_class, captured_at)`. Rollback file tracked in git; MANIFEST entry. Drizzle export in `shared/schema.ts`. | F-b, F-c, F-e, F-g; objectives 1, 4, 7 |
| P2 | Seed `data_lifecycle` `cost_environment_snapshots.hot_retention_days = 30` in the same migration; register the table in `PLAIN_RETENTION_TABLES` with `archive: true`, `timestampColumn: 'captured_at'`. | F-f; objective 5 |
| P3 | Writer `server/services/cost-environment-writer.ts` (template `level-basis-funnel-writer.ts`): read `dist/BUILD_SHA` once, refuse to start if invalid; 5-min `setInterval`; module started-flag. Per tick, per class, one row: **crypto** — `getAllCachedEntries()` filtered to `crypto_spot`, `getCostMetrics` per key, keep spread ≥ 0, nearest-rank p50/p95 (`spreads[min(n-1, floor(p·n))]`) and count, provenance `cache_unmarked`, count 0 → NULL spread + `NO_SAMPLES`; **never `getOrSetCostMetrics`**. **xStock** — `getXstockFrictionSample()`, p50/p95 ÷ 100, count when status `OK` or `LOW_VOLUME_THIN` → `measured`; any other status → NULL spread + the status as `spread_reason`. **Fees** — `getFrictionForAssetClass(cls)` taker/maker, signed, a throw → NULL + `FEE_READ_FAILED`. **Slippage** — `getDefaultCostComponentsForAssetClass(cls).slippage`. **Mode** — F-e rule. One failed class does not block the other. | F-a, F-d, F-e, F-g; objectives 2, 3, 4, 7 |
| P4 | Start it from the `server/index.ts:1555-1561` try/catch dynamic-import block. | §2 |
| P5 | Tests: mode resolution (all four cases); xStock status → reason mapping; crypto percentile on a fixed set and on empty; negative maker fee kept; `getOrSetCostMetrics` never called (spy); invalid `BUILD_SHA` → no start; B75 harness: the table is in the plain lane and an out-of-window row is exported then deleted while an in-window row survives (the existing 42-case fake-I/O harness). | objectives 3, 4, 5, 7 |
| P6 | Reader census at the ref (§8) with a positive control. | objective 6 |
| P7 | Step 10: System Impact Map + System Manual entries for the new component and the cache's seeded-default behaviour; `STORAGE_POLICY` §3 row; note on `#976`. | §1 rows 3-4, F-a |

No item is `UNAUDITED`.

---

## 8. Reader census plan (objective 6)

At the Step-4 ref, tests excluded: `git grep -n -e cost_environment_snapshots -e costEnvironmentSnapshots -e CostEnvironmentSnapshot -- server shared scripts`. Expected members: the migration, the schema export and its inferred `$inferSelect`/`$inferInsert` types, the writer, the B75 registration. **Positive control:** the same command shape for `amr_decision_ledger` / `amrDecisionLedger` must return its known writer and pruner — if the control returns nothing, the census is void. Also re-derive at the ref: `startCostTelemetryLoop` has no production caller.

---

## 9. Database reads (staging, `dt-sql`)

- **Q1 (counts, §0 row 1):** `select now(), asset_class, flag_state, count(*), min(created_at) from amr_decision_ledger group by 2,3 order by 2,3;`
- **Q2 (Step 7, objective 1/3/4/7):** `select asset_class, trading_mode, mode_reason, fee_maker_frac, spread_provenance, spread_sample_count, spread_reason, slippage_provenance, build_sha from cost_environment_snapshots order by captured_at desc limit 4;`
- **Q3 (cadence):** `select asset_class, count(*), min(captured_at), max(captured_at) from cost_environment_snapshots group by 1;`

---

## 10. Questions for Langston

- **Q-L1** build sha invalid → refuse to start + `error.log` only, or also a system alert?
- **Q-L2** `trading_mode` NULL with the reasons in F-e (`NO_ENGINE_ACTIVE`, `BOTH_ENGINES_ACTIVE`, `MODE_READ_FAILED`) — agreed shape?
- **Q-L3** the optional `class_active` column — in or out?
- **Q-L4** zero diagnostic routes (amend (c)) — confirmed?
- **Q-L5** objective 5 as a set-quantity observation (the first 02:15Z sweep after the oldest row passes 30 days, ≈ 31 days after deploy): the batch moves to Observation with a Progress Report and a self-rescheduling alert carrying the criterion, and closes on the measured drop. Agreed?

---

## 11. Claims and their review

- **NOT RE-READ:** F-c, F-e, F-f, F-g, §6 Q1 arithmetic — single reads at the ref, each cited to its line.
- F-a and the §3.1 writer/seeder census were routed to one fresh claim-only reader; its record is below.

REVIEWER: claim-only · what other states are consistent with F-a and the §3.1 writer/deleter census · three hits: six seeding call sites, not four (`routes.ts:8603`, `:8640`); scanner writes include a hard-coded `0.001` (fx5) and `0` (market-scanner) that are not book reads; inline expiry deletes at `:123`/`:206` outside `pruneExpiredEntries` · re-derived y (`git grep` at `a112385f1`, control: `setCostMetrics` returns its three known writers) · all three corrected in §3.1 and F-a; F-a's label stands and is stronger.

---

## 12. Plain-language summary

The audit confirms the plan with four corrections. The fee schedule keeps no history at all, so this record will be the only one. The crypto spread figure cannot honestly be called "measured", because the same in-memory store also holds made-up default values that look identical to real ones — so each crypto row is labelled as coming from that unmarked store, with its sample count, and fixing the store itself stays with the already-planned census batch. Retention goes through the one existing nightly clean-up (30 days kept, older days archived, never deleted unarchived) instead of a second clean-up of our own. And when no engine is running, the row says so instead of pretending to be paper or live.

The build is one new table, one small background writer every five minutes, its registration in the nightly clean-up, and tests. Nothing in trading reads it. Proving the clean-up works on real rows takes about a month, so after deploy the batch waits in Observation until that first clean-up runs.
