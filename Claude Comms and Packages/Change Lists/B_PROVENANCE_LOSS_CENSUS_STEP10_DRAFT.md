# B-PROVENANCE-LOSS-CENSUS (row 123, #976) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. Lands only after 123 is live and its Step 7 read (including P7's `#624` rate) is done (pre-audit P9, P9a).** Written offline 2026-12-24 at PM's request. Code cited at `origin/migration/aws-supabase`. Change-class: **architecture** (System Manual and System Impact Map REQUIRED). Sections 1-2 are full text; section 3 lists the P9 items whose text depends on the census table and the Step 7 read, with their sources.

## 1. System Manual — the cost-cache paragraph (currently `:926-927`) rewritten in place

The in-memory cost cache (`server/core/cache/cost-cache.ts`) has several kinds of writer, and **since B-PROVENANCE-LOSS-CENSUS (row 123, live <DEPLOY SHA, DATE>) every entry records which one wrote each field.** The scanners write what they read (`fx5-scanner.ts`, `market-scanner.ts`, via `setCostMetrics`); on a miss `getOrSetCostMetrics` seeds `DEFAULT_SPREAD` / `DEFAULT_SLIPPAGE`; a crossed book retains the prior spread. Each writer must state its provenance (the argument is required, no default). The spread is marked `measured` (from a quote this write), `retained` (a crossed book kept a prior measured spread; its age is `spreadMeasuredAt`, never the TTL clock `t`), `scanner_default` (the writer had no quote and stored its own fallback) or `seed_default` (seeded on a miss). A retain copies the existing mark and time, so a retained seed stays a seed. Slippage is `measured` only when a writer states and supplies it; no production writer does today, so every live entry reads `default`. Each field also records whether it was clamped to `MAX_COST_BOUND` (0.02). Entries still expire after 5 minutes and the cache is still filled only while gated FX5 cycles run.
⇒ **The values did not change and no trading reader changed:** `getCostMetrics` returns the same numbers. The marks are read only through `getCostProvenance` / `getOrSetCostProvenance`, and are reported at `/costs`, `/costs/:symbol` and the routes' cost views. Whether any trading reader should REFUSE a default is a successor decision for Kyle's list (pre-audit P8), not this batch.

**P9a — capture instant per field for the paper genesis stamps (added from row 108):** friction, DBS and regime are stamped at signal genesis by design; entry liquidity is depth or volume at genesis, not at fill, so it is not the same instant as the VTS open stamp. *(Place beside the paper genesis-stamp description; content only, no code.)*

## 2. System Impact Map — cost cache entry (currently `:510`), appended

**Per-field provenance mark (`B-PROVENANCE-LOSS-CENSUS`, row 123, live <DEPLOY SHA, DATE>):** `CacheEntry` carries `src: { spread: measured | retained | scanner_default | seed_default; slippage: measured | default }`, `spreadMeasuredAt` and `clamped: { spread, slippage }`. Writers: FX5 scanner (`measured`, or `scanner_default` when its fallback survived), market scanner (`scanner_default` when the bid is missing), the seeder (`seed_default`), the crossed-book retain (copies the existing mark). Readers of the mark: `getCostProvenance`, the `/costs` routes, the observability line (counts by spread source). **Slippage: a default on every live write, merged only by the retain** — the row's earlier text said otherwise. Handed to ANALYST: `B-COST-ENV-CAPTURE`'s `'cache_unmarked'` label can now read the mark; switching it is their call (mid-observation).

## 3. P9 items still to write at Step 10 (sources named)
- SIM price-cache body (`:477`): size, the per-field provenance model, the writer-cadence freshness assumption, and the `getCachedPrice` consumer-guard table — from `B_PROVENANCE_LOSS_CENSUS_TABLE.md`.
- SIM `:441`: replace the dead pointer `price-cache.ts:402-416` with the live line, re-read at the deploy ref.
- SIM telemetry store: the cold-start vote gap.
- `PHASE_19_PLAN.md` row `3b.m` and `RUNNING_ISSUES` `#976` HOME line: owner CC-B (row 123), and `3b.m`'s `:106-115` citation corrected.
- `RUNNING_ISSUES` `#976`: census result and per-instance outcomes (it labels seven mechanisms "THE SIX"); `#624`: the P7 rate and the options paper to Kyle; the five `currentRegime` instances.
- The tier ledger names `SPRINT_TO_LIVE_PLAN.md` row 123 by name (the governance checker has no entry for it).
- Carry D-5: `emptyImf` at `routes.ts` `refusedNullThreshold`.
