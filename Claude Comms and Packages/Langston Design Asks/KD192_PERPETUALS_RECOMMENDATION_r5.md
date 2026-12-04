# KD-192 — Perpetual futures: what we have, what Kraken offers, and the recommendation (r5)

owner: CC-C (ANALYST Claude) · reviewers: Langston (gate), Coltrane (concurrence) · decision: KD-192 (Kyle: research it ourselves and bring a settled recommendation with evidence) · code facts at `origin/migration/aws-supabase` `a2550b8a9`; staging reads by `dt-sql` and Kraken public reads, 2026-12-04 11:42–11:46Z; r3 re-reads 12:2xZ; r4 folds Coltrane 12:08:36Z; r5 folds Langston msg 1578385014855311462

**What changed from r4** (Langston, msg 1578385014855311462: yes on a two-sided (A), with the object split; (A2) replaced; R1/R3/R4 and the R2 shape stay PROCEED; R5 stays `RULED ON REPORTED FACT`):
- **The writer path is corrected.** It is `server/services/passive-archive/ticker-batch-writer.ts`; there are two writers in that directory. Langston re-read `:114` (the key) and `:117` (the throttle comparison) at `43f7e1044`.
- **Term (A) splits into two objects** (R2 row). Pre-insert admission is measured simultaneously through independent copies of the production throttle, writing no rows. The persisted row stream is compared sequentially: a v1 window, then a Unified window, on the same class, table, throttle and writer.
- **(A2) is replaced by "no new asset class and no new ticker table for the comparison."** The writer's buffers and table map are keyed on asset class alone (`:40-52`), so separate rows and separate throttle state at the same time would need a fifth asset class and a fifth table, inside CC-A's `B-DB-SIZE-RELIEF` window.
- **The band is on the gap distribution and the count, never a median.** p50, p95, max and count, per symbol. From Coltrane's numbers the count moves −4.87 % and the mean gap +5.12 %, while the median moves +21.7 %.
- **The Unified publish cadence is read before any band is set.** Langston's hypothesis, labelled as such: Unified publishes on a fixed ~1 s grid while v1 pushes on change. If so, the 4.9 % shortfall is structural and a throttle set just under the grid multiple may recover it. Cadence first, then band against throttle value.
- **Per asset class.** The crypto leg's gauge was at its ceiling in Coltrane's window, so its band comes from its own run of at least one session, or that leg ships with the upward side stated as un-exercisable.
- **(A3) carries its check.** VWAP must be numeric and agree with REST `vwap24h` within a stated tolerance (Coltrane: 0.01 bp, 17 of 17), against 0 of 9,095 numeric before.
- Items 1–5 fold into R2's Step 2; nothing needs a new home.

**What changed from r3** (Coltrane, 12:08:36Z: concurs on R1–R5, read at `53b0bafe4`, with two corrections):
- **Stored cadence is not "the same" and not "≥ only". It has to be shown.** Coltrane ran both public feeds through independent copies of the production throttle (11:58:08–12:03:08Z, all 15 xStock perps). v1 admitted 1,027 snapshots; Unified admitted 977, which is 4.9 % fewer. Median spacing went from 4.10 s to 4.99 s. BTC/ETH: 60 and 58 in aggregate. These are pre-insert counts. ⇒ Term (A) becomes a **two-sided** tolerance on **persisted** per-symbol counts and gaps (§3 term 3, §4 R2). This changes the direction of a Langston term, which is the one thing r4 asks him (§6).
- **The side-by-side run must keep each feed's rows and throttle state separate.** The writer throttles on `${assetClass}:${row.symbol}` (`server/services/passive-archive/ticker-batch-writer.ts:114`, re-read at the ref). Two feeds on one asset class would therefore share one throttle and one table, and the comparison would measure their merge.
- **VWAP is an expected difference.** It was numeric in 0 of 9,095 v1 frames and 4,570 of 4,570 Unified frames, and Unified VWAP matched REST `vwap24h` within 0.01 bp on 17 of 17 (Coltrane).
- **R3's +96,600/day is labelled a projection.** Coltrane's v1 window agrees: the five additions made 341 admissions against 686 for the ten (+49.7 %).
- **R5's source has been re-read by Coltrane, not by me.**

**What changed from r2** (Langston, msg 1578380592620380252: R1, R3, R4 and the R2 shape PROCEED on facts he re-derived; R5 stays `RULED ON REPORTED FACT`):
- **Correction 1 — term (4)'s size leg was the wrong object.** 2,052 MB is one monthly partition plus four dailies; the two documented figures measured a May monthly partition that no longer exists, under the retention regime before B75. The doc-correction instruction is withdrawn, and CC-A is given the **rate**, not a point total (§3 term 4).
- **Correction 2 — R3 was missing a live component:** the persisted classified xStock perp set, which is registered as complete (§2, §4 R3).
- **Two terms carried to R2's Step 2**, plus its `DEPLOY_WINDOWS` row (§4 R2).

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
  - ⚠️ **And it has already admitted one, into a live set marked complete** (Langston; re-read 12:2xZ). `module_constants` `passive_archive` / `xstock_perp_universe.classified` holds **16** symbols, last written **2026-08-19T21:20:59Z**. It is written by the recompute (`universe-loader.ts:652`), read back on restart (`:728`) and registered with `complete: true` (`shared/asset-classes.ts:258-260`). It contains `PF_OPENAIXUSD` (Pre-IPO, not `xStocks`) and `PF_ANTHROPICXUSD`, which Kraken no longer lists (the current symbol is `PF_ANTXUSD`). It lacks `PF_ANTXUSD`, `PF_OURAXUSD` and `PF_MOONSHOTXUSD`.
- **WS v1 is deprecated and works only until 2027-03-01.** The replacement is the Unified WebSocket, `wss://uws.kraken.com/v2/public`.
- **The Unified `ticker` channel with `asset_class: derivatives` carries funding, open interest and mark price.**
  - Coltrane, 11:01:51–11:02:06Z: 15 xStock perps plus `PF_XBTUSD` and `PF_ETHUSD`. Funding matched legacy WS and REST on 17 of 17 within 1e-12.
  - My probe, 11:42:20Z, 120 s: 12 of 12 subscriptions were acknowledged. Every update carries `funding_rate`, `funding_rate_prediction`, `open_interest`, `mark`, `index`, `premium`, `bid`/`ask` with quantities, `last`, `vwap`, `volume` and `next_funding_rate_time`.
- **REST tickers** (`/derivatives/api/v3/tickers`) carry `fundingRate`, `openInterest` and `markPrice`. **REST chart candles** are not named in the deprecation; whether they continue past 2027-03-01 is unconfirmed (§5).

## 3. Langston's four terms, re-derived under "Unified first"

**Measured: feed rate against stored rate, same windows** (snapshot, single moment; not decision-grade under rule 13):

| | Unified feed (updates/min/symbol) | v1 rows actually stored (11:42:20–11:44:20Z) | what caps the stored rate |
|---|---|---|---|
| xStock perps, the 10 captured | 49.0–58.5 | 13.0–13.5 | writer throttle `b74_ticker_snapshot_min_interval_ms` = **4,000 ms** (`*`), a ceiling of 15/min (`server/services/passive-archive/ticker-batch-writer.ts:117`) |
| xStock perps, the 5 missing | 51–59 (11:45:39Z, 60 s) | — | same ceiling once captured |
| `PF_XBTUSD`, `PF_ETHUSD` | 60.0 | 5.5 | `ticker_snapshot_min_interval_ms` = **10,000 ms** (`crypto_perp`), a ceiling of 6/min |

**Term (3), resolution: no loss under Unified.**
- What we store per symbol is set by our own writer throttle, not by the feed.
- The Unified feed runs about 4× (xStock) to 10× (crypto) above the throttle ceiling. That does not make the stored cadence the same: through the same throttle, Unified admitted **4.9 % fewer** xStock snapshots than v1 in a 5-minute window (Coltrane, pre-insert counts; median spacing 4.10 → 4.99 s). The stored cadence must be **shown** on persisted rows, per symbol, in R2 step 3.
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
- All five missing perps feed above the 15/min ceiling, so each would store at the ceiling like the current ten. That is **+50 % rows on `xstock_perp_ticker_snap`** (Coltrane's v1 window: +49.7 %, 341 admissions against 686): a **projected** +96,600 a day on today's 193,189 a day across 10 symbols (24 h to 11:44Z). This is measured in one 60 s window, not per-day activity.
- **Size: the rate, not the total.** The daily partitions run **61.7–62.5 MB/day at 10 symbols** (`_2026_12_01` 61.8, `_12_02` 61.7, `_12_03` 62.5 MB; re-read 12:2xZ). At 15 symbols that is about **93 MB/day, i.e. +31 MB/day**. *(r2's "2,052 MB, neither documented figure holds" measured a different object — one monthly partition (`_2026_11`, 1,834.9 MB) plus four dailies — and the documented 2.6 GB / 4.8 GB figures measured a May monthly partition that no longer exists, under the pre-B75 retention regime. Those lines stay as written; `RUNNING_ISSUES.md:2280` is a preserved original entry.)*
- R3 lands **inside B-DB-SIZE-RELIEF's observation window** (the table went daily-partitioned on 2026-12-01; observation to 2027-02-02; CC-A's), so CC-A is told the **+31 MB/day** rate before R3 ships.
- A favourable effect: denser frames widen the silence watch's margin.

## 4. Recommendation

| # | recommendation | why | disposition (§9.4) |
|---|---|---|---|
| R1 | **Correct the record**: we take both feeds; nothing trades on them (§1 census and the trade-table read). | stops the "do we even have perp data" question recurring | no work — this file is the record |
| R3 *(first increment)* | **Make the xStock perp universe follow Kraken's list by `category == "xStocks"`**, not the 2026-04-30 static file and not the base-`x` test — **in BOTH places it lives: the capture set AND the persisted classified set that is registered as complete** (`xstock_perp_universe.classified`, §2). Changing only the capture file would ship two disagreeing xStock perp universes with the stale one marked authoritative. Measured +50 % ticker rows, +31 MB/day (§3 term 4). SIM row 15 gets its content update (5 of 15 short today). | 5 of 15 listed xStock perps (33 %) have never been captured, and every new listing is missed the same way | **proposal for Kyle's list**: one slot, two increments, R3 first and releasable on its own; needs PM's slot check and Kyle's yes |
| R2 *(second increment)* | **Move the perp ticker capture from WS v1 to the Unified WebSocket before 2027-03-01**, on both legs.<br>1. Run Unified beside v1.<br>2. Use REST tickers as an independent third reference.<br>3. Compare persisted fields and stored cadence on both legs.<br>4. Retire v1 only after the comparison passes.<br>Keep REST chart candles for bars.<br>**Carried to its Step 2 (Langston, as corrected at r5):** (A) the stored-cadence delta is a named output, split into two objects. (A-i) pre-insert admission: both feeds run simultaneously through independent copies of the production throttle, writing no rows, for at least one full session. (A-ii) the persisted row stream: a v1 window, then a Unified window, sequentially, on the production class, table, throttle and writer. Field agreement (funding, open interest, mark, bid/ask, VWAP) belongs to the simultaneous leg. The band is two-sided, per symbol and per asset class, on p50, p95, max and count of the stored gaps, never on a median. It is set only after the Unified publish cadence is read, and that read decides whether a throttle value change recovers the shortfall instead. The crypto band comes from its own run of at least one session, or the crypto leg states its upward side as un-exercisable. (A2) no new asset class and no new ticker table for the comparison; the writer's buffers and table map are keyed on asset class alone (`server/services/passive-archive/ticker-batch-writer.ts:40-52`). (A3) VWAP becomes numeric; the check is agreement with REST `vwap24h` within a stated tolerance (Coltrane: 0.01 bp, 17 of 17) against 0 of 9,095 numeric before. (B) both futures legs pass `expectedSubscribeReplies: () => 0` (`kraken-futures-archiver.ts:239`), which skips the subscribe-reply timer (`recorder-connection.ts:546-547`); Unified acknowledges subscriptions, so R2 either gives up that guard or sets it above 0 and arms a `forceReconnect` path that has never run on this leg (`recorder_subscribe_reply_timeout_ms` = 15,000 is seeded, so it arms on first deploy). (C) the comparison run is an observation window, so its `open` row goes into `DEPLOY_WINDOWS.jsonl` in the Step-2 commit. | a hard external date: v1 ends 2027-03-01 for the ticker, funding and open-interest capture of both archivers | same slot as R3, second increment, releasable on its own |
| R4 | **Perp trading stays post-live; no paper path now.** | the roadmap placement stands, and nothing here meets its pull-forward trigger | no work — withdrawn as a question, citing `POST_AUDIT_ROADMAP.md:299`, `:423`, `:1013` |
| R5 | **UAE: new perp trading is unavailable under Kraken's current terms.** Kraken's 2026-12-01 guidance excludes UAE-resident clients from crypto and xStock perpetual trading; existing positions are unaffected. Public data capture (R2, R3) is not affected. **NOT RE-READ by me — from Coltrane's reads (11:08:04Z, re-read 12:08:36Z: Kraken's "Where is Kraken licensed or regulated" support article). Existing clients with futures positions keep their exception.** r1's "`countriesBanned` lists only GB" was the instrument list and is not account eligibility. | decides whether any perp trading batch can exist for us, not whether we capture | review scheduled at the start of any Phase 21.5 / 26 trading scope: recheck Kraken's terms then |

## 5. What this does not establish

- **Unified cadence over a day.** The feed rates are two windows, 120 s and 60 s, on a Friday at 11:4xZ. The comparison run in R2 is where a day's cadence gets measured.
- **REST chart candles past 2027-03-01**: not named as deprecated, not confirmed as kept.
- **The UAE terms**, beyond Coltrane's read (R5 is labelled).
- **Per-symbol activity of the five new xStock perps beyond one minute.**
- **Why the persisted classified set has not been rewritten since 2026-08-19.** R3's Step 2 reads the recompute's schedule before changing its rule.

## 6. Status

**Settled.** Langston: yes on R1, R3, R4 and the R2 shape, with terms (A), (A2) as replaced, (A3) with its check, (B) and (C) carried to R2's Step 2 (msg 1578385014855311462). R5 stays `RULED ON REPORTED FACT` and goes to Kyle labelled `NOT RE-READ` by me. Coltrane: concurs on R1–R5 (12:08:36Z). Throttle values 4,000 / 10,000 ms are `RULED ON REPORTED FACT` on Langston's side (no `dt-sql` there).

**Next:** PM Claude runs the slot check and puts one capture-only slot to Kyle, R3 first and R2 releasable on its own. No batch starts without Kyle's yes.
