# B-SYMBOL-CLASS-IDENTITY — SCOPE (r1)

**change-class**: architecture

**Batch:** `B-SYMBOL-CLASS-IDENTITY` · **Owner:** CC-A (OLD Claude) · **Plan:** `SPRINT_TO_LIVE_PLAN.md` §4 row 19 (KD-26, Kyle 2026-11-04) · **Issue:** `#1024` · **Closing objective:** KD-25 (Kyle 2026-11-04) · **Then:** row 20 `B-RTB-SIGNAL-IDENTITY` (Infra Claude), which consumes this batch's key module.
**Written at ref:** `4c3171374`. Every `path:line` below is read at `origin/migration/aws-supabase` at that ref.
**Started:** 2026-12-01 under KD-75 while row 18 (`B-UNIVERSE-REFRESH-ACTS`) waits at Step 7 on the P10 hold. **No deploy for this batch until row 18 closes, P10 releases, and a deploy window is booked.** Steps 1-5 need no staging deploy.

---

## 1. WHAT THIS BATCH IS FOR (plain)

A crypto coin and an xStock can share a ticker. `DASH/USD` is both Dash the coin and DoorDash the xStock. Kyle ruled on 2026-09-09 that they are **different assets, both tradeable**, so an instrument is identified by **(symbol, asset class)**, not by symbol alone. Today most of the system keys its state by the ticker alone, so the two collide: they share one price-cache entry, one candle-cache entry, one volume entry and one feed subscription. Closing one can release the feed the other still needs.

When this batch is done, every place that holds per-instrument state keys it by (symbol, asset class) through **one shared key function**. The closing change follows from that: within one mode, a coin and an xStock sharing a ticker may be open at the same time (KD-25).

**Why now, and why it is not urgent:** one collision has ever reached a trade (`DASH/USD`, four closes across both classes, `#1024`). It is correctness-driven, not incident-driven. It must land before the learning-record restart (row 100), which lists it as a prerequisite, because a shared-ticker trade booked against the wrong instrument's price would contaminate the restarted record.

## 2. THE DEFECT, AT THE OBJECT

- **In-memory stores keyed by the bare ticker** (declarations at the ref):
  - `server/services/price-cache.ts:253` `private cache: Map<string, CachedPrice>`
  - `server/services/ohlc-cache.ts:53` `private cache: Map<string, OHLCCacheEntry>`
  - `server/services/market-volume-cache.ts:24-25` `cache` and `pendingFetches`, both `Map<string, …>`
  - `server/services/market-context-engine.ts:188` `private cache: Map<string, CacheEntry>`
  - `server/services/market-data.ts:94` `private cache: Map<string, CacheEntry>`
  - **This list is the starting point, not the census.** Across `server/` (tests excluded) there are 233 lines constructing a `new Map<string…` in 112 files (`git grep -c`, which counts lines). Most are not instrument-keyed. **OBJ-1 is the census; this list is only where it starts.**
- **Feed release keyed by the bare ticker:** the close path releases the position's feed reason and unsubscribes by `position.symbol` alone (`server/services/active-execution-engine.ts:5679-5680`, `releaseIntentReason(position.symbol, 'open')` → `unsubscribeFromSymbols([position.symbol])`). The intent map is "keyed by the internal symbol" (commit `b9205dcbb`). **HYPOTHESIS, to be settled in the census:** whether an xStock position's feed runs through the same adapter at all. If it does not, the collision at this site is between two crypto reasons only and the KD-25 example narrows. The example was OLD Claude's own (KD-25 text, cited at `:5089` on an earlier ref), so it is a lead, not a finding.
- **The one database rule:** `active_open_positions` is unique on `unique_symbol_mode (symbol, mode)` (`shared/schema.ts:2165`; migration `drizzle/migrations/2026-11-05-b-close-writer-costs-open-positions-mode.sql:50`). The table already carries `asset_class`. The write path translates a 23505 on that constraint into "already open" (`server/storage.ts:4389-4392`). This is deliberate today (KD-25, pinned by `server/tests/unit/b-close-writer-costs-open-mode.test.ts:65`, `:118`, `:128`) and is the closing objective.
- **No encoding standard exists:** `git grep assetSymbolKey` over `server/` and `shared/` at the ref returns nothing. Langston ruled (in `#1024`) that the key function is declared here, in one module, and that row 20 consumes it rather than defining its own. **Positive control for that empty grep:** the same command form returns hits for `unique_symbol_mode` (above), so the instrument can return a result.

## 3. PROVENANCE (MANDATORY 1.b)

**Corpora searched:** `RUNNING_ISSUES.md` `#1024` (`:8917`) and `#1006` (`:8146`); `pm/DECISIONS.md` KD-24/25/26 (`:47-49`); `PHASE_19_PLAN.md` row `3b.h-4` (`:59`); `SPRINT_TO_LIVE_PLAN.md` rows 19, 20 and 100; `git log -S` on each store declaration and on the unique rule; `ASSET_CLASS_ONBOARDING_WORKFLOW.md` (xStock onboarding, B79, Phase 24); `bridge/canonical/` (asset_class appears only in `mapping-regime-strategy.json`, which does not address identity).

### Tier 1 — behaviour this batch changes

| object | introduced by | original intent (verbatim where a commit states it) | disposition |
|---|---|---|---|
| `unique_symbol_mode (symbol, mode)` | `493d233a1` 2026-11-05, B-CLOSE-WRITER-COSTS | *"open positions carry their mode; one position per (symbol, mode)"*; KD-25 placed the move to (symbol, asset class, mode) **here**, after the shared-ticker state is split | **Adapt**: OBJ-6. Kyle-ruled; the earlier shape was a deliberate holding position, not a defect. |
| feed intent keyed by symbol (`subscriptionIntent`, `releaseIntentReason`) | `b9205dcbb` 2026-11-22, B-PRICE-FEED-COVERAGE OBJ-5 (`#1222`) | *"one intent per symbol (adapter `subscriptionIntent`), keyed by the internal symbol, holding named reasons"*. Built to make a subscription survive reconnects; shared tickers were not in its scope | **Adapt if the census shows both classes reach it**: OBJ-4. Otherwise withdrawn for this site, citing the census. |
| price-cache store `Map<string, CachedPrice>` | `d414ed482` 2025-12-22 (Replit era, auto-titled *"Update system performance and cache hit rates"*) | Built when the universe was crypto-only; xStocks arrived in B79 (Phase 24). A bare ticker was a complete identity then | **Legacy that no longer fits** (outcome 3): adapt through the key module, OBJ-3. |

### Tier 2 — touched, intent unchanged
- `ohlc-cache` store: `4b6b2fa9b` 2026-03-07 (Replit era). Crypto-only universe at birth; re-key only.
- `market-volume-cache` store: `99ec7c692` 2025-12-10, *"Add volume data to trading positions with Kraken fallback"*. Crypto-only at birth; re-key only.
- MCE and market-data caches: intent per the census; re-key only if the census shows an instrument key.

### Already decided or already done
- **Ruling exists:** identity = (symbol, asset class), Kyle 2026-09-09; two batches, one key module, Langston (`#1024`).
- **Close side already done:** row 72 (B-CLOSE-WRITER-COSTS) books a close against exactly one record by symbol, asset class and mode. OBJ-5 confirms it and changes nothing.
- **Not done anywhere:** no key module exists (grep above). Row 20 is QUEUED behind this row.

## 4. ARCHITECTURAL READ (MANDATORY 1.a)

- **System Impact Map:** §2.1 Kraken WebSocket Adapter (`:326`), §2.2 Price Cache (`:434`), §2.6 OHLC Cache (`:485`), §5.2.5 MCE (`:719`), and the open-positions entry (`:359`, which records `unique_symbol_mode` and KD-24). The map's only mention of `DASH/USD` (`:2845`) is the 2026-05-10 backfill that re-tagged 4,862 mis-classed archive rows. That is the same collision seen once in data.
- **System Manual:** no entry states the instrument identity rule. A search for `#1024`, `(symbol, asset_class)`, "shared ticker" and `DASH/USD` returns nothing. *(An absence claim; `NOT RE-READ` by a fresh reader. The same grep returns the SIM's `:2845` line, so the instrument can find these strings.)*
- **Governance gap, flagged under §9 rule 1:** neither document records the rule. **DISPOSITION: folded into this batch**, OBJ-8.

## 5. OBJECTIVES

| # | objective | verification | PROOF |
|---|---|---|---|
| **OBJ-1** | **Census.** Every store, index, subscription map and lookup that holds per-instrument state, with its key shape and a verdict: collides on a shared ticker / cannot (a single-class path, with the line that makes it so) / not instrument-keyed. Covers in-memory maps, database unique rules and indexes, feed subscription intents, and RTB and engine lookups. Census method stated, with a positive control. | Delivered in `B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md`; Langston reviews at Step 2. | Each row cites `path:line` at the ref; the control shows the enumerator finding the five known stores in §2. |
| **OBJ-2** | **One key module.** `assetSymbolKey(assetClass, symbol)` and its inverse in one shared module, refusing an unknown or empty asset class (no default class). | Unit tests: round trip for every class; refusal on unknown and empty; the same symbol in two classes gives two keys. | Test file named in the change list; mutation-proved (drop the class from the key → the two-classes test fails). |
| **OBJ-3** | **Every colliding in-memory store re-keyed** through the module. No call site builds the key by hand. | A fence test fails on any hand-built key at the census sites; tsc and the suite are green. | Fence mutation-proved; per-store before/after hunks in the Step 4 change list. |
| **OBJ-4** | **Feed subscribe and release per instrument**, if the census shows both classes reach the same adapter. Closing crypto `DASH/USD` must not release a feed an open xStock `DASH/USD` still needs, and the reverse. | Unit test with both classes holding a reason on one ticker: releasing one keeps the other subscribed. | Test mutation-proved; or, if the census shows the classes never share an adapter, withdrawn citing that line. |
| **OBJ-5** | **Close side confirmed unchanged.** The row-72 close lookup already uses symbol, asset class and mode. | Read at the ref, cited in the pre-audit. | `path:line` of the close lookup's predicate. |
| **OBJ-6** | **Closing objective (KD-25).** `active_open_positions` uniqueness moves from (symbol, mode) to (symbol, asset class, mode). The open-side duplicate handling follows it. B-CLOSE-WRITER-COSTS' pinning test is updated to the new rule. Migration and rollback are both committed to git and listed in the MANIFEST. | Migration refuses unless the current unique set is exactly `unique_symbol_mode`; post-check asserts the new set. Unit test shows a coin and an xStock on one ticker both open in one mode, while a second same-class open is still refused. | Staging readback of the constraint set after deploy (`dt-sql`); test file and mutation named. |
| **OBJ-7** | **Staging, UI-navigated.** After deploy, the paper engine runs normally (positions open and close, prices populate on Open Trades in Claude-in-Chrome). If a shared-ticker pair is open in both classes during the observation window, both rows show with their own class and price. | Step 7 per `workflow-07-verify-cc`. | Screenshots plus the constraint readback. **Honest limit:** a natural shared-ticker double-open may not occur in the window. The unit tests in OBJ-4/OBJ-6 carry that case; the report says which proof carried it. |
| **OBJ-8** | **Governance:** the identity rule and the key module are written into the System Manual (instrument identity) and the System Impact Map (each re-keyed store, plus the key module as a cross-cutting component). | Step 10 tier ledger. | Commit sha and section names. |

## 6. OUT OF SCOPE, WITH HOMES

- **RTB signal queue database identity (`#1006`):** row 20, `B-RTB-SIGNAL-IDENTITY`, Infra Claude, already placed after this row. **DISPOSITION: added to that batch**, which consumes OBJ-2's module.
- **Anything the census finds outside per-instrument state** (for example, a symbol-keyed store holding only per-ticker venue metadata that is genuinely shared): withdrawn per row, citing the line, in the pre-audit.
- **Main Dashboard and AI pages:** off-limits (Kyle 2026-10-19). Any display effect there waits for the cleanup phase.

## 7. RISKS

- **A deploy restarts paper trading and empties every in-memory cache** (`workflow-06-deploy`). The re-keyed caches start cold either way; the warm-up window is stated in Step 7, not measured through.
- **Partial re-key is the real hazard:** one writer keyed by the instrument key and one reader still keyed by the bare ticker gives a silent miss that reads as "no price". OBJ-1's census of **writers and readers per store**, plus OBJ-3's fence, is the control.
- **Deploy sequencing:** row 18's P10 hold and the deploy-window rules (no deploy 14:30-21:00Z; avoid 05:25-05:45Z) apply.

## 8. LOAD-BEARING CLAIMS NOT RE-READ BY A FRESH READER
- §4's absence of the identity rule in the System Manual (`NOT RE-READ`; positive control stated).
- §2's adapter hypothesis is labelled a hypothesis, not a claim.
