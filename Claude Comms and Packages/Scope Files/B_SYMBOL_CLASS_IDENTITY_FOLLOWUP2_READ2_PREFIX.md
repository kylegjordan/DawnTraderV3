# B-SYMBOL-CLASS-IDENTITY follow-up 2 — read 2 (pre-fix live level read), taken 2026-12-04T02:43:34Z

change-class: architecture (follow-up 2 of row 19, #1024). Pre-registered at Step 2 in `B_SYMBOL_CLASS_IDENTITY_FOLLOWUP2_PRE_AUDIT_ADDENDUM.md` §6 item 2; Langston's C-4 (PROCEED on r2, Discord 1578239493226504275) says read 2 is perishable and must be taken before the deploy. **It was taken at Step 3, before any deploy of follow-up 2 and before the follow-up 1 deploy that restarts the process.**

## Object and population
- **Object:** `GET /api/pairs/ranked?limit=1000` via `dt-api` on staging, 02:43:34Z → 02:43:36Z. Served by `getRankedPairs` on the global telemetry singleton (`telemetry-aggregator.ts:1300`). Saved verbatim: Helsinki `/home/langston/inbox/B-SYMBOL-CLASS-IDENTITY/ranked_pre_0243.json`, sha256 `2bfe4292f10d95e81db07b0a7ee7ee45319b003b716acf93eb49fac93acca395`.
- **Store age:** the process started 2026-12-04T00:28:17Z (`pm2 jlist` `pm_uptime` 1796344097499), so the store was about 2 h 15 m old. Single lifetime; nothing spans a restart.
- **Population:** every row the route returned (26). The route has no recency or default-score gate beyond `getCompositeScore > 0` and the shared `historyWindowMs` filter.
- **Class source:** the class VTS trade files record per ticker, all 34 files `logs/virtual_trades/2026-1[12]-*.json`, 11,373 distinct trade ids, 727 tickers with a class (field `assetClass`, else the signal id). Script: `read2.py`, sha256 `374f3bfef42ed50768becaabeab2f5775067951179f56ab9b29a7bd79d5d1e27`, staged beside the JSON.

## Positive controls
1. **The ranked list reproduces the scanner's own count.** Rows with a non-default score (|score − 0.5| ≥ 0.001 and > 0.001, the `getAvailableIdealPoolCount` gate at `telemetry-aggregator.ts:966`) = **26**. The adaptive scan log line two seconds later, `2026-12-04 02:43:38 … Available=26, Actual=26+274=300`. (The line at 02:43:08 read `Available=24`; the store grew by two between ticks, which is why the control is taken against the tick nearest the read.)
2. **The classifier separates known tickers.** BTC/USD and ETH/USD → crypto only; AMZN/USD and PPLT/USD → xStock only; CVX/USD (11 xStock, 1 crypto) and DASH/USD (19 xStock, 4 crypto) → colliding. So a zero in the colliding column below is a reading, not a blind classifier.

## Result
| ideal set (26 tickers) | count | share |
|---|---|---|
| xStock only | **18** | 69% (18/26) |
| crypto only | 8 | 31% (8/26) |
| colliding (both classes) | 0 | 0% |
| no VTS record | 0 | 0% |

The 18 xStock tickers: PPLT, GLW, LRCX, KLAC, SNDK, ASTS, CRWD, DELL, SMCI, PLTR, BILI, AMD, CIFR, BABA, PANW, ORCL, NVDA, MRVL (all `/USD`).

**What it shows:** on this lifetime the crypto scanner's ideal-pool count (`Available=26`) is 18 xStock-built scores and 8 crypto ones. That is the mechanism §3 step 2 removes, measured as happening, not inferred. No colliding ticker held an ideal slot at this instant, so the collision half is exercised only by the offline replay (read 1) and the behavioural unit case (Langston C-1).

**Limits:** one instant, one lifetime, about 2 h 15 m warm. A level, not a rate. The class comes from VTS trade files, which name a ticker's class only if VTS traded it in Nov–Dec; all 26 had a record.
