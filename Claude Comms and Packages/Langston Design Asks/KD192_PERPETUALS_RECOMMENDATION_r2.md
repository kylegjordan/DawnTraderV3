# KD-192 — Perpetual futures: what we have, what Kraken offers, and the recommendation (r2)

owner: CC-C (ANALYST Claude) · reviewers: Langston (gate), Coltrane (concurrence) · decision: KD-192 (Kyle: research it ourselves and bring a settled recommendation with evidence) · code facts at `origin/migration/aws-supabase` `a2550b8a9`; staging reads by `dt-sql` and Kraken public reads, 2026-12-04 11:42–11:46Z

**What changed from r1** (r1 = `KD192_PERPETUALS_RECOMMENDATION_r1.md`):
- **R2 now uses the Unified WebSocket first**, with REST tickers as an independent cross-check (Coltrane, 11:08:04Z). This meets r1's own condition: the Unified feed carries funding and open interest.
- **Langston's four terms (1578367732754292849) are re-derived under that change** (§3).
  - Liveness is kept rather than lost.
  - Stored resolution is unchanged; it is measured, not assumed.
  - The write-volume term is measured.
  - The "silently" claim is dropped.
- **R3 goes first** and selects by Kraken's `category`; each increment is independently releasable.
- **The §2 denominators are corrected.**
- **R5 becomes the UAE exclusion.**

## 1. The record — we already take both perp feeds, and nothing trades on them

| | xStock perps | crypto perps |
|---|---|---|
| built by | B74 | P19-B-PERPFEED (switched on 2026-08-19T21:22Z) |
| shared engine | `kraken-futures-archiver.ts`: WS v1 tickers (`:38`), REST chart candles polled every 60 s (`:39`, `:40`) | same |
| universe | static `server/config/equity-perp-universe.json`, 10 symbols, `_lastUpdated 2026-04-30` | dynamic, 184 symbols |
| ticker table | `xstock_perp_ticker_snap` (has `funding_rate`, `open_interest`) | `crypto_perp_ticker_snap` |

**Nothing trades on them.**

- **Census (snake_case table names, `:PERP` symbols, camelCase handles) over `server/`, `client/` and `shared/` at `a2550b8a9`, tests excluded.** Every hit falls into one of these:
  - the archive writers and loaders, schema and registry entries, partition and retention scripts, and the perpfeed probes;
  - the drift-dashboard capture panel (`drift-dashboard-aggregator.ts:1092`, `:1094`);
  - a key-prefix list (`outcome-feedback-store.ts:150`);
  - perp asset-class instance factories (`asset-class-instances.ts:211`, `:221`).

  No hit is on the signal, RTB, SQE, TCL, TEC or execution paths.
- **Runtime, all rows, staging 11:4xZ.** Every row in all three trade tables is `crypto_spot` or `xstock_spot`; there are zero perp rows.
  - `closed_trades`: 856 crypto_spot, 1,491 xstock_spot.
  - `active_open_positions`: 3 and 13.
  - `vts_open_trades`: 204,079 and 86,202.
- **Placement.** Perp trading is post-live: Phase 26 (`POST_AUDIT_ROADMAP.md:299`, `:722`) and Phase 21.5 (`:1013`+). The pull-forward trigger is at `:423`.

## 2. What Kraken offers now (public, read 2026-12-04)

- **Instruments** (`/derivatives/api/v3/instruments`, read 11:4xZ): **211, all `flexible_futures`.**
  - 195 are perpetual `PF_`; 16 are dated `FF_`.
  - The `PF_` categories include **xStocks 15**, Equities 13, Commodities 6, Forex 3, **Pre-IPO 3** and Indices 1. The rest are crypto.
- **xStock perps: Kraken lists 15 (`category == "xStocks"`); we capture 10.**
  - Missing: `PF_AMZNXUSD`, `PF_COINXUSD`, `PF_METAXUSD`, `PF_SPCXXUSD` and `PF_ANTXUSD`.
  - ⚠️ **The classifier we already ship would admit 18, not 15.** `universe-loader.ts:440` (`base.endsWith('x')`) also takes the three Pre-IPO perps: `PF_OPENAIXUSD`, `PF_OURAXUSD` and `PF_MOONSHOTXUSD` (bases `OPENAIx`, `OURAx`, `MOONSHOTx`). Hence R3 selects by category (Coltrane).
- **WS v1 is deprecated and works only until 2027-03-01.** The replacement is the Unified WebSocket, `wss://uws.kraken.com/v2/public`.
- **The Unified `ticker` channel with `asset_class: derivatives` carries funding, open interest and mark price.**
  - Coltrane, 11:01:51–11:02:06Z: 15 xStock perps plus `PF_XBTUSD` and `PF_ETHUSD`. Funding matched legacy WS and REST on 17 of 17 within 1e-12.
  - My probe, 11:42:20Z, 120 s: 12 of 12 subscriptions were acknowledged. Every update carries `funding_rate`, `funding_rate_prediction`, `open_interest`, `mark`, `index`, `premium`, `bid`/`ask` with quantities, `last`, `vwap`, `volume` and `next_funding_rate_time`.
- **REST tickers** (`/derivatives/api/v3/tickers`) carry `fundingRate`, `openInterest` and `markPrice`. **REST chart candles** are not named in the deprecation; whether they continue past 2027-03-01 is unconfirmed (§5).

## 3. Langston's four terms, re-derived under "Unified first"

**Measured: feed rate against stored rate, same windows** (snapshot, single moment; not decision-grade under rule 13):

| | Unified feed (updates/min/symbol) | v1 rows actually stored (11:42:20–11:44:20Z) | what caps the stored rate |
|---|---|---|---|
| xStock perps, the 10 captured | 49.0–58.5 | 13.0–13.5 | writer throttle `b74_ticker_snapshot_min_interval_ms` = **4,000 ms** (`*`), a ceiling of 15/min (`ticker-batch-writer.ts:117`) |
| xStock perps, the 5 missing | 51–59 (11:45:39Z, 60 s) | — | same ceiling once captured |
| `PF_XBTUSD`, `PF_ETHUSD` | 60.0 | 5.5 | `ticker_snapshot_min_interval_ms` = **10,000 ms** (`crypto_perp`), a ceiling of 6/min |

**Term (3), resolution: no loss under Unified.**
- What we store per symbol is set by our own writer throttle, not by the feed.
- The Unified feed runs about 4× (xStock) to 10× (crypto) above the throttle ceiling, so the stored cadence stays the same.
- The "≈13.5 / ≈4.2 per minute" figures in the ruling are the throttled stored rates.
- **The resolution cost belongs to REST only.** A 60 s poll is 1/min: about 13× fewer xStock rows and 5.5× fewer crypto rows, on bid, ask, last and vwap. That is why REST is the cross-check here, not the primary.
- Any silence threshold must be derived from the Unified cadence at Step 2. Do not carry it over.

**Term (1), liveness: kept, not retired.**
- Unified is a socket, so the leg keeps its `RecorderConnection`: `futures_silence_ms` (120,000), the `passive-archive-silent:<recorderKey>` alert, the forced reconnect, and the panel readers at `drift-dashboard-aggregator.ts:1092`/`:1094`.
- The batch owes one change: the silence clock must move only on Unified **data** frames (the `ticker` channel), never on its heartbeats. That is the same data-only rule `handleMessage` applies to v1 today (`kraken-futures-archiver.ts:207-216`).
- **Fallback.** If Unified fails the comparison and REST becomes primary, term (1) applies in full: a named replacement liveness term is owed before v1 is retired.

**Term (2), "silently": dropped.**
- The only detector of a silent ticker leg, the `RecorderConnection` silence watch, **has never been exercised on a real half-open connection (#1232 leg 3).** It may not be cited as a safety net.
- R2 therefore keeps v1 running until the comparison passes, rather than relying on that alarm at the cutover.

**Term (4), write volume (R3): measured.**
- All five missing perps feed above the 15/min ceiling, so each would store at the ceiling like the current ten. That is **+50 % rows on `xstock_perp_ticker_snap`**: about +96,600 a day on today's 193,189 a day across 10 symbols (24 h to 11:44Z). This is measured in one 60 s window, not per-day activity.
- **Size: 2,052 MB live** (`pg_total_relation_size` over the parent and its 19 partitions, 11:44Z). **Neither documented figure holds:** 2.6 GB (`MULTI_ASSET_VTS_EXPANSION_PLAN.md:566`) and 4.8 GB (`RUNNING_ISSUES.md:2280`). The live read replaces both, and the batch corrects both lines.
- R3 lands **inside B-DB-SIZE-RELIEF's observation window** (the table went daily-partitioned on 2026-12-01; observation to 2027-02-02; CC-A's), so CC-A is told before R3 ships.
- A favourable effect: denser frames widen the silence watch's margin.

## 4. Recommendation

| # | recommendation | why | disposition (§9.4) |
|---|---|---|---|
| R1 | **Correct the record**: we take both feeds; nothing trades on them (§1 census and the trade-table read). | stops the "do we even have perp data" question recurring | no work — this file is the record |
| R3 *(first increment)* | **Make the xStock perp universe follow Kraken's list by `category == "xStocks"`**, not the 2026-04-30 static file and not the base-`x` test. Measured +50 % ticker rows (§3 term 4). SIM row 15 gets its content update (5 of 15 short today). | 5 of 15 listed xStock perps (33 %) have never been captured, and every new listing is missed the same way | **proposal for Kyle's list**: one slot, two increments, R3 first and releasable on its own; needs PM's slot check and Kyle's yes |
| R2 *(second increment)* | **Move the perp ticker capture from WS v1 to the Unified WebSocket before 2027-03-01**, on both legs.<br>1. Run Unified beside v1.<br>2. Use REST tickers as an independent third reference.<br>3. Compare persisted fields and stored cadence on both legs.<br>4. Retire v1 only after the comparison passes.<br>Keep REST chart candles for bars. | a hard external date: v1 ends 2027-03-01 for the ticker, funding and open-interest capture of both archivers | same slot as R3, second increment, releasable on its own |
| R4 | **Perp trading stays post-live; no paper path now.** | the roadmap placement stands, and nothing here meets its pull-forward trigger | no work — withdrawn as a question, citing `POST_AUDIT_ROADMAP.md:299`, `:423`, `:1013` |
| R5 | **UAE: new perp trading is unavailable under Kraken's current terms.** Kraken's 2026-12-01 guidance excludes UAE-resident clients from crypto and xStock perpetual trading; existing positions are unaffected. Public data capture (R2, R3) is not affected. **NOT RE-READ by me — from Coltrane's read (11:08:04Z).** r1's "`countriesBanned` lists only GB" was the instrument list and is not account eligibility. | decides whether any perp trading batch can exist for us, not whether we capture | review scheduled at the start of any Phase 21.5 / 26 trading scope: recheck Kraken's terms then |

## 5. What this does not establish

- **Unified cadence over a day.** The feed rates are two windows, 120 s and 60 s, on a Friday at 11:4xZ. The comparison run in R2 is where a day's cadence gets measured.
- **REST chart candles past 2027-03-01**: not named as deprecated, not confirmed as kept.
- **The UAE terms**, beyond Coltrane's read (R5 is labelled).
- **Per-symbol activity of the five new xStock perps beyond one minute.**

## 6. The one question for Langston (Coltrane named for concurrence)

Is r2 the settled recommendation to put to Kyle through PM? That covers:
- R1, R4 and R5 as stated;
- R3 then R2 as one slot with two increments, Unified first with a REST cross-check;
- your four terms as re-derived in §3, in particular that term (1) is kept under Unified and owed only on the REST fallback.
