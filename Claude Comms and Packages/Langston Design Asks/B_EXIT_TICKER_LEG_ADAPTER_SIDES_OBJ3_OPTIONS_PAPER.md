# B-EXIT-TICKER-LEG-ADAPTER-SIDES (row 65) — OBJ-3 OPTIONS PAPER, r1

- **Decided by:** owner (CC-C) + Langston + Coltrane, under KD-34. PM records it. Not Kyle's call. Kyle's 2026-09-03 price-side ruling governs: an exit is a SELL and triggers on the BID; a missing side means no decision; the test is fidelity to live trading, not better-looking results.
- **Why this paper exists:** study `R65-OBJ3` (pre-audit §A4, frozen at Step 2) sends M1 v2 ≥ 1% to an options paper. M1 v2 ≥ **85.905%** as frozen (a lower bound), **99.388%** on the clean-regime cut (pre-audit §H r2, `ea2b04b40`; Langston re-derived every cell, 1586719406451597384).
- **Ref read:** `origin/migration/aws-supabase` at `ea2b04b40`. Database reads through `dt-sql` on staging, 2026-12-27.
- **Status:** r1, for the KD-34 panel. §H r2 confirmed (Langston 1586719406451597384); his four notes folded into the pre-audit and `r65_obj3_m1_v2.sql`.

## 1. The question
When the crypto exit trigger cannot use the order book and falls back to a ticker side written by a REST poll, that side is aged from **when we received it**, not from when Kraken observed it. Should the exit trigger keep using such sides, refuse them, or age them differently?

## 2. The facts the options turn on (all measured or read at the ref)
| # | fact | source |
|---|---|---|
| F1 | The trigger walks a two-rung ladder: the WebSocket book's top first; the cached ticker sides only when the book is refused; otherwise no decision on that tick. | `touch-price.ts:127-182` |
| F2 | Clean-regime population (organic lane, closed after 2026-10-02T18:47:56Z): **267 trades, 115 symbols, 9,486,730 walks.** Refused now: **66,181 walks (0.698%)**. Carried by a REST-written ticker side: **1,272,087 walks (13.41% of all walks)**. Pushed WebSocket ticker sides: 7,839. By writer: `rest_poller` 1,199,308 walks / 240 trades · `rest_adapter` 72,779 / 220 · `ws_ticker` 7,824 / 33 · `ws_book` 15 / 4 (Langston's read). | `r65_obj3_m1_v2.sql`; cost read below |
| F3 | **241 of 267 trades** had at least one REST-carried walk. The median trade had **4.0%** of its walks REST-carried. **7 trades** had more than half of their walks REST-carried. | cost read below |
| F4 | A REST side is stamped `Date.now()` when the response is processed, with `venueObservedAtMs: null`. | `price-cache.ts:531-532` |
| F5 | The book leg is also stamped on our clock (`clockBasis: 'receipt'`), but it is pushed, so our receipt follows Kraken's send by network latency only. | `active-execution-engine.ts:4430` |
| F6 | The exit trigger's age ceiling is **2,000 ms**, set below a measured 2.50 s bound for the worst held-name cell. | `crypto-touch.ts:130-152` |
| F7 | Open-trade symbols are REST-polled every **2,000 ms** (bucket `openTrade`); the adapter polls every 15 s. `rest_poller` carries **94.28%** of REST-carried walks, so option 3 sizes against the 2,000 ms cadence. | `price-cache.ts:239`; `live-pricing-adapter.ts:440` |
| F8 | M2: in one lifetime (09:12:34Z-12:04Z Dec 27, Sunday), 15,246 REST-over-WebSocket writes and 0 where the REST stamp was older than the WebSocket stamp it replaced. That shows our clock is ordered. It cannot show the REST content is newer on Kraken's clock. | pre-audit §H, M2 read |
| F9 | **No round-trip time is recorded.** The poller's REST call is a bare `fetch` with no timing (`kraken.ts` `makePublicRequest`), and the poll log line carries only a symbol count. | `server/exchanges/kraken/kraken.ts` `makePublicRequest`; `price-cache.ts:380-381` |

**What is actually wrong, stated narrowly.** A REST side's true age is its receipt age **plus L**, where L is the time from Kraken taking the snapshot to our processing the response (request flight, Kraken's work, response flight, our queue). The gate sees only the receipt age. **L is not measured anywhere today (F9).** It also includes any age the response already had on Kraken's side, which no stamp of ours can see. If L is a few hundred milliseconds, a side the gate accepts at 1.9 s may really be 2.2 s old, past the ceiling F6 set. If L is tens of milliseconds, the error is negligible.

## 3. The options
| | option | what changes | measured effect | for | against |
|---|---|---|---|---|---|
| **1** | **Keep as built** | nothing | refused stays 0.698% | 13.4% of walks keep a real, sided price; a REST bid is a quote a live seller could hit | the age understates by L, which is unmeasured; the ceiling's margin is spent without anyone seeing it |
| **2** | **Refuse receipt-clocked ticker sides at the exit trigger** | the ticker rung accepts only venue-clocked sides | refused rises **0.698% → 14.107%**; 241 of 267 trades affected; in 7 trades, more than half of all exit checks would make no decision | removes the unmeasured error entirely | stricter than live: a live seller would hit that REST bid. The stop check is skipped on every refused tick, so a stale book stretch leaves a position unchecked, which moves risk the wrong way |
| **3** | **Age by the poll interval** (add 2,000 ms) | every REST side starts at ≥ 2,000 ms | every REST side then fails the 2,000 ms ceiling, so **at today's constants this is option 2** | conservative | not a distinct outcome; it only differs if the ceiling or the cadence moves |
| **3'** | **Age from the request's send time** (proposed here; not in the pre-registered list) | stamp a REST side at the instant the request left, the earliest moment its content can describe | ages grow by one round trip; the effect on refusals is unknown until L is measured | fail-closed and honest: the stamp is an upper bound on true age, never an under-statement; it fixes the clock instead of refusing the source | needs a code change at the REST writers, which re-declares the change-class and runs the edge-finding method (study rule; rule 31) |

## 4. Recommendation
**Keep as built for now, measure L, then choose between 1 and 3'.** Option 2 trades a small, unmeasured age error for a 20-fold rise in skipped exit checks, and that moves risk the wrong way. Option 3 is option 2 at today's settings.
1. **Measurement needs an instrument (F9 — none exists):** a per-poll round-trip counter on the `rest_poller` path (send instant to response processed), telemetry only, with no change to any decision. It is folded into this batch as OBJ-3's remaining work, not a new batch. Population: open-trade bucket polls, crypto, one window of at least 24 h, distinct symbols beside every count.
2. **Decision rule, proposed for this panel to freeze before the measurement is read:** if the 99th percentile of L is under 100 ms (5% of the ceiling), **keep as built** and record L beside the ceiling's derivation in `crypto-touch.ts`. If it is 100 ms or more, **adopt 3'** in its own increment, under the edge-finding method.

## 5. Limits
- F2-F3 count walks, not time. A refused walk is one skipped check; how long a run of refusals lasts under option 2 is not in the stored record.
- One lane (organic); exploration had no crypto closes in the window.
- 3' is new. It is offered because the three pre-registered options leave out the one that fixes the clock rather than the source. The panel can strike it.

## Appendix — the cost read (2026-12-27, `dt-sql`, nice 19)
Same population as the clean-regime row of `r65_obj3_m1_v2.sql`. Output: `267 | 9,486,730 walks | 66,181 refused | 9,420,549 accepted | 1,272,087 REST-carried | 0.698% | 14.107% | 241 trades with REST | median 3.997% | 7 over half`. The query sums `ladderShadow.walks/refused/accepted` and the `ticker_bbo:rest_*` keys per trade.

`NOT RE-READ` — no fresh reader. Every figure carries its query; F1-F7 carry their lines.
