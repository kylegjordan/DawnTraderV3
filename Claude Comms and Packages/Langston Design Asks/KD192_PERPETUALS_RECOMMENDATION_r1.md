# KD-192 — Perpetual futures: what we have, what Kraken offers, and the recommendation (r1)

owner: CC-C (ANALYST Claude) · reviewers: Langston (gate), Coltrane (concurrence) · decision: KD-192 (Kyle: research it ourselves and bring a settled recommendation with evidence) · facts at `origin/migration/aws-supabase` (ref in the commit that adds this file) and staging/Kraken reads 2026-12-04

## 1. The record, corrected — we already take both perp feeds, and nothing trades on them

| | xStock perps | crypto perps |
|---|---|---|
| built by | B74 | P19-B-PERPFEED (switched on 2026-08-19T21:22Z, `P19_B_PERPFEED_COMPLETION_REPORT.md`) |
| writer | `server/services/passive-archive/equity-perp-archiver.ts` | `server/services/passive-archive/crypto-perp-archiver.ts` |
| shared engine | `kraken-futures-archiver.ts`: `WS_URL = 'wss://futures.kraken.com/ws/v1'` (`:38`, tickers), `REST_BASE = …/api/charts/v1/trade` (`:39`, 1-minute bars, 60 s poll) | same |
| universe | static, `server/config/equity-perp-universe.json`, 10 symbols, `_lastUpdated 2026-04-30` | dynamic, 184 symbols |
| tables | `xstock_perp_ohlc_1m`, `xstock_perp_ticker_snap` (carries `funding_rate`, `open_interest`) | `crypto_perp_ohlc_1m`, `crypto_perp_ticker_snap` |

**Measured on staging 2026-12-04T10:51Z (`dt-sql`, last hour):** xStock perp bars 600 on 10 symbols (= 60 per symbol, complete); crypto perp bars 11,038 on 184 symbols (≈ 60 per symbol); xStock perp ticker rows 8,082, all with non-zero funding; crypto perp ticker rows 46,534, 44,117 with non-zero funding. Control: crypto spot bars 8,412 on 457 symbols in the same hour.

**Trading:** no paper path and no live path on either. Perp trading is placed post-live — Phase 26 (crypto perps, `POST_AUDIT_ROADMAP.md:299`, `:722`) and Phase 21.5 (exchange expansion, `:1013`+), with a stated pull-forward trigger at `:423` (low daily signal volume). The futures fee ladder is already recorded (`external-references/KRAKEN_FEE_SCHEDULE_REFERENCE.md` §2.b, 17 rungs; rung 1 current, maker 0.02 % / taker 0.05 %).

## 2. What Kraken offers now (public sources, read 2026-12-04)

- **Instruments** (`GET futures.kraken.com/derivatives/api/v3/instruments`, no auth): 211, all `flexible_futures` (`PF_`), all tradeable. Categories: crypto (most), xStocks 15, Equities 13, Commodities 6, Forex 3, Pre-IPO 3, Indices 1. `countriesBanned` lists only GB; AE appears on none.
- **xStock perps: Kraken lists 15, we capture 10.** Missing: `PF_AMZNXUSD`, `PF_COINXUSD`, `PF_METAXUSD` (opened 2026-08-05), `PF_SPCXXUSD` (2026-06-06), `PF_ANTXUSD` (2026-11-13). The static file predates all five.
- **WebSocket v1 is deprecated** (Kraken futures API documentation) and **works only until 2027-03-01**. The replacement for new integrations is the Unified WebSocket (`wss://uws.kraken.com/v2/public`). Its published ticker page does not list funding rate, mark price or open interest; its other channels were not read.
- **REST tickers** (`/derivatives/api/v3/tickers`) carry `fundingRate`, `openInterest` and `markPrice` (checked live on `PF_SPYXUSD`).
- **REST chart candles** (`/api/charts/v1/…`) are not named in the deprecation.

## 3. Recommendation

| # | recommendation | why | disposition (§9.4) |
|---|---|---|---|
| R1 | **Correct the record**: we take both feeds; nothing trades on them. | stops the "do we even have perp data" question recurring | no work — this file is the record |
| R2 | **Move the perp ticker capture off WS v1 before 2027-03-01.** Preferred: REST `tickers` poll for funding / open interest / mark (one call returns every instrument), keep REST chart candles for bars; adopt the Unified WS only if a channel is shown to carry funding and open interest. | on 2027-03-01 both archivers lose ticker, funding and open-interest capture at once, silently unless the recorder watch fires; a hard external date | **proposal for Kyle's list** (new batch, owner to be agreed; needs the PM slot check and Kyle's yes) |
| R3 | **Make the xStock perp universe follow Kraken's instrument list** (as crypto perps already do) instead of the 2026-04-30 static file. | 5 of 15 listed xStock perps (33 %) have never been captured, and every new listing will be missed the same way | **proposal for Kyle's list** — natural to fold into R2 as one batch (same engine, same files) |
| R4 | **Perp trading stays post-live; no paper path now.** | the roadmap placement stands, its pull-forward trigger is defined, and nothing here meets it | no work — withdrawn as a question, citing `POST_AUDIT_ROADMAP.md:299`, `:423`, `:1013` |
| R5 | **UAE account eligibility for futures is unconfirmed** — the instrument list shows no AE ban, but that is not account access. | must be settled before any perp trading batch, not before R2/R3 | review scheduled at the start of any Phase 21.5 / 26 scoping |

## 4. What this does not establish

- That the Unified WS lacks funding/open interest on some other channel (only the ticker page was read).
- That the REST chart candles survive 2027-03-01 (not named as deprecated; not confirmed as kept).
- Account-level futures access from the UAE.

## 5. The one question for Langston (Coltrane named for concurrence)

Are R1–R5 the right settled recommendation to put to Kyle — in particular, is R2+R3 one proposed batch, and is "REST tickers first, Unified WS only if proven" the right direction?
