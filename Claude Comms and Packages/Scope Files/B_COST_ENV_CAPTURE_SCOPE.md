# B-COST-ENV-CAPTURE — SCOPE

change-class: architecture
owner: CC-C (ANALYST Claude) · issue: KD-142 (`1-system-manual/pm/DECISIONS.md:166`; proposal `824a254f2`; slot-check `1-system-manual/pm/slot-checks/20261201T102449Z_CC-C_1263-b-db-regime-enum-align-placements-p.md`) · parent: `#1263`, KD-119 pack `Claude Comms and Packages/Change Lists/B_DB_REGIME_ENUM_ALIGN_KD119_PROVENANCE.md` row 9 · status: STEP 1 of 11
placement: `SPRINT_TO_LIVE_PLAN.md:51`, CC-C list row 2 — after the KD-121 saved VTS restart replay (`B-VTS-RESTART-REPLAY-PROOF`, at Step 7) in the row-17 return order, before rows 124b/124c and B-XSTOCK-ATR-RECORD.
facts cited at: `origin/migration/aws-supabase` = `0cfdba4e346c0698cdf70e40c1d6f2083f26de86`.

**Why architecture:** a new table, a migration, a new background writer and its own retention. The governance checker grades this class's full document set.

⛔ **CAPTURE ONLY (KD-142, KD-119 row 9).** No sizing, DSE, ranking, SQE, EV-gate or AMR consumer. The old `mode='system'` writer is NOT started, NOT repaired in place and NOT deleted here — its deletion belongs to `B-JANUARY-LIMB-CLEANUP` (after live, behind the row-78 census). The KD-119 hold on the dormant January limbs stays exactly as placed.

---

## 0. What the batch is for (plain language)

The system knows what trading costs right now — the fee schedule, how wide each book's spread is, and the slippage it assumes — but it does not keep a history of it. Every day that passes, the record of what trading cost on that day is lost. Kyle placed this ahead of other work for exactly that reason: *"broad friction history is lost each day it waits"* (KD-142, citing KD-119's *avoid lost data at all costs*).

This batch adds one small, self-contained record: at a steady cadence, per asset class, write down the fee rates in force, the measured spread, and the slippage figure in use — each with its units, the trading mode the system was in, and whether the number was **measured** from the market or **a modeled default**. Nothing reads it to make a trading decision. It is evidence for later calibration (Phase 25) and for the go-live cost review.

**Finished outcome:** a typed cost-environment table on staging filling at its cadence for both crypto and xStock, every field labelled with units and provenance, its retention running, and proof that no trading path reads it.

---

## 1. Objectives

| # | objective | PROOF (PASS / FAIL) |
|---|---|---|
| 1 | A typed table holding one row per (capture instant, asset class): fee taker and maker rates, spread summary (median, p95, sample count), slippage figure, each with an explicit unit column or unit-bearing name; `trading_mode` restricted to the two-value paper/live contract; a per-field provenance (`measured` / `modeled_default`); the code build sha; and a reason code when a class could not be sampled. | **PASS:** the migration at the ref declares every column with a type and a CHECK on `trading_mode IN ('paper','live')` and on each provenance column; a staging row read back by `dt-sql` carries all of them non-null (or a stated reason code). **FAIL:** any cost value stored in a score column, a `system` mode, or a field with no unit or provenance. |
| 2 | A writer that captures from the **existing** live sources — the one fee merge site (`getFrictionForAssetClass`), the crypto cost-cache spreads, the xStock friction-sample store — without adding a second computation of any of them. | **PASS:** the diff shows the writer calling the existing readers only; a census at Step 2 names each source with `path:line`. **FAIL:** a re-implemented spread, fee or slippage calculation. |
| 3 | Measured and modeled values are never confused: today slippage is a modeled default for both classes and xStock spread is measured, crypto spread is measured. Each row says which. | **PASS:** a staging row shows `slippage_provenance = modeled_default` for both classes and `spread_provenance = measured` with a sample count > 0 when the market is open. **FAIL:** a constant recorded as measured. |
| 4 | A negative fee is preserved with its sign (xStock maker `-0.0002`). | **PASS:** the staging xStock row reads `fee_maker < 0`, equal to the `fee_model` value at the time. **FAIL:** a clamp, absolute value or `fee > 0` assumption anywhere on the write path. |
| 5 | Its own retention, stated and enforced by the batch (not the B-NEW-47 sweep, not the 72-hour horizon of the old writer). | **PASS:** a retention constant read from the database (fail-hard if absent), a prune path with a test, and a staging read showing the prune ran without deleting rows inside the window. **FAIL:** an unbounded table with no stated retention, or a hard-coded default. |
| 6 | No trading consumer: nothing in the sizing, DSE, ranking, SQE, EV gate, AMR, RTB or exit path reads the new table, and the old `mode='system'` writer stays unstarted. | **PASS:** a repo-wide reader census at the ref (tests excluded) lists only the writer, the prune and any read-only diagnostic route; `startCostTelemetryLoop` still has no production caller. **FAIL:** any trading-path reader, or the old loop started. |
| 7 | A market-closed or empty-sample class writes a row that says so, rather than skipping silently or writing zero. | **PASS:** an xStock row captured over a weekend carries the friction-sample reason code (e.g. `MARKET_CLOSED`) and null spread, not `0`. **FAIL:** a zero spread or a missing row with no record. |

---

## 2. Census — what already exists (the "does it already exist" read)

**A per-class friction series already exists, PARTIALLY.** `amr_decision_ledger` (`shared/schema.ts:5309`), written by the AMR weather report every 30 s, carries `weather->'inputs'` with `frictionScore`, `frictionSampleSize` and `frictionReason`. Measured on staging 2026-12-03 ~01:30Z via `dt-sql`: **259,356 crypto rows and 259,355 xStock rows, 2026-09-03 22:17Z → now, `flag_state` `shadow`**, 90-day in-service prune (SIM `:3917`). Sample sizes read 500 (crypto) / 360 (xStock); scores 52 / 79 in the rows read.
⇒ **It is a single blended score, not the components.** No fee rate, no spread in units, no slippage, no paper/live mode, and the AMR's own 90-day prune governs it. It cannot answer "what did a round trip cost on 2026-10-14". **This batch records the components; it does not duplicate the score.** The scope states the overlap so Step 2 decides it explicitly rather than by omission.

**How that score is computed (the source this batch reads from):** `computeGlobalFrictionWithDetails(assetClass, auditOut)`, `server/services/market-indicators.ts:284-420`.
- crypto: up to 500 cost-cache entries of the class, negative spreads skipped; `computeMarketFriction(metrics.spread, metrics.slippage, feeRateTaker)` averaged.
- xStock: `computeXstockFrictionFromStore` — store `bidAskSpreadPct/100`, the DEFAULT slippage and fee from `getDefaultCostComponentsForAssetClass('xstock_spot')`; reason-coded `NO_SOURCE` / `MARKET_CLOSED` / `LOW_VOLUME_THIN` / `WARMING`; logs p50/p95 from `getXstockFrictionSample()`.
- `FrictionAuditCollector.samples` collects `{symbol, spread, slippage, fee, friction}` per sample in the same pass — **a reuse candidate for objective 2.**

**Field-by-field source and provenance (at the ref):**

| field | crypto source | xStock source | provenance today |
|---|---|---|---|
| fee taker / maker | `fee_model` via `getFrictionForAssetClass` (`cost-model.ts:72`) — `0.008 / 0.004` | same — `0.0010 / -0.0002` | configured (DB-governed venue schedule) |
| spread | cost-cache (measured book) | friction-sample store (`friction-sample-store.ts`) | measured |
| slippage | default constant | default constant | **modeled_default** |

**Other durable holders of spread data the scope must account for (not replaced, not read as a trading input):** `xstock_book_state_rings` (per-symbol spread rings, restart-durable, `3n.q8`); the xStock snapshot lane (30 complete UTC days). Step 2 decides whether either is a better xStock spread source than the in-memory store; this scope does not presume.

**The old writer (dead):** `server/core/telemetry/cost-telemetry.ts` `persistCostSnapshot` / `startCostTelemetryLoop` — writes `telemetry_history` with `symbol='COST_METRICS'`, `mode='system'`, scores-columns-for-costs, 72 h retention; its only caller is the unstarted loop (SIM `:886`). Readers to census at Step 2: `routes.ts:8674`, `:8708`, `:8741`; `cost-drift-monitor.ts:18,53,98`; `tec-costs.ts:120`; tests `cost_telemetry.test.ts`, `cost_cache.test.ts:265`, `p19-b7-2a-fee-consolidation.test.ts:120`. ⛔ **The new table must not feed `getCostHistory` or the drift monitor — that is the path into DSE `costPressure`.**

---

## 3. Architectural read (1.a)

- **System Impact Map:** §2.5 Cost Cache (`:467` — charter narrowed P19-B7.2a: the cache no longer holds fees; a negative-spread write guard sends rejections to error.log); `:886` the second `telemetry_history` inserter (dead, invalid if started; KD-119 preserves only the duty); `:3917` AMR weather report and `amr_decision_ledger` (90-day in-service prune); `:3921` the xStock friction-sample store (fail-hard `amr_friction_sample` knobs).
- **System Manual:** §7 Slippage & Fee Model — fees DB-governed in `fee_model` (`:527`, `:915`), the one merge site `getFrictionForAssetClass`, and since `B-XSTOCK-FEE-CONTRACT` a fee may be negative with no clamp on the fee (`:917`). RISK-024 (`:3512`).
- **Gap flagged:** neither map has an entry for a cost-environment history. Its absence is the finding this batch exists to close; Step 10 adds the component to both.

## 4. Provenance read (1.b)

**Tier 1 — the duty being replaced.** `cost-telemetry.ts` was introduced in `840c5226c97a857e9499c03c3f758cd150c815a2` (2026-01-09), subject *"Add new diagnostics endpoints and update cost pressure calculations"*, attaching Directive 11.3C, whose objective reads: *"Detect when markets become more expensive to trade (spread widening, slippage spikes). Adjust adaptive scanning and position sizing dynamically. Preserve full cost audit trails for compliance and model retraining."* It built a 5-minute persist (`totalCost = (avgFee*2)+(avgSlippage*2)+avgSpread`), a 72-hour retention, a >50% drift monitor against a 1-hour average, and a DSE `costPressure` factor.
⇒ **Original intent split in two:** (a) *preserve a cost audit trail for retraining* — **still wanted**, and this batch is its typed replacement; (b) *adjust scanning and sizing from it* — **explicitly excluded** by KD-142/KD-119 (capture-only, no DSE), and today inert anyway (`startDriftMonitor`/`checkForDrift` have no production caller; the DSE factor is 1.0, recorded in the KD-119 pack).
**`bridge/canonical/`: no coverage of cost telemetry.** The `Phase_11_Implementation_History.md` heading *"Phase 11.3C — Pair Failure Tracking"* (`:323`) is a different directive under the same number — a matching name, not the same thing.

**Tier 2 (read, not changed):** the friction computation (`market-indicators.ts`, intent: the AMR's friction input, M2 contract); the fee merge site (P19-B7.2a, one road to the fee fact); the friction-sample store (closed the xStock `NO_SOURCE` gap).

**Ledger search (§9.5(b-ii)):** `RUNNING_ISSUES.md:971` (B-NEW-43 chunk 11, the old writer's misleading regime tag — subsumed: the old writer is not used) and `:11886` (`#1263`, the KD-142 placement). `BATCH_CATALOG.md:462` (P19-B7.2a fee consolidation — the source this batch reads). No prior decision against a typed capture.

**Dispositions:**
- the old writer/starter (`persistCostSnapshot`, `startCostTelemetryLoop`) and its readers — **5 here, no work in this batch**, citing KD-142: deleted under `B-JANUARY-LIMB-CLEANUP` (placed, after live, behind the row-78 census).
- the cost-history duty itself — **2, repaired in typed form by this batch** (KD-119 row 9).

---

## 5. Out of scope and failure condition

**Out:** any consumer that changes a trading decision; Phase-25 calibration use of the data; a per-symbol cost history (per-class summary only unless Step 2 shows per-symbol is cheap and needed); live-mode fee tier resolution (`B-FEE-TIER-RESOLUTION`, Phase 21); reconnecting or deleting anything in the January limb.

**Failure condition (pre-registered):** the batch fails if the old `system`-mode writer starts, if any captured value reaches DSE, sizing, ranking, SQE, the EV gate, the AMR or the RTB, or if a modeled default is recorded as measured.

## 6. Questions for Step 2 (stated, not decided here)
1. Cadence (the old writer used 5 min; the AMR runs 30 s) and the resulting row count per year at both classes.
2. Retention length, given KD-119's *avoid lost data at all costs* — propose a figure with its storage cost; the staging disk is shared (`#1132`).
3. xStock spread source: the in-memory friction-sample store versus the restart-durable book rings.
4. Whether to reuse `FrictionAuditCollector` samples from the AMR's own pass (no second sampling) or sample independently.

## 7. Claims not routed to a fresh reader
- **NOT RE-READ:** the `amr_decision_ledger` row counts and date span (§2) — a single staging read, to be re-run with its query at Step 2.
- **NOT RE-READ:** "no production caller of `startCostTelemetryLoop`" — carried from the KD-119 pack; re-derived by the Step-2 census (objective 6).
