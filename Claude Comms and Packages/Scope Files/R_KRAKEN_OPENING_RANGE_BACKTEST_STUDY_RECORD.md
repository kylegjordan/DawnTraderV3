# R-KRAKEN-OPENING-RANGE — backtest study record (KD-166, KD-169, KD-171)

Study ID `KD-130-BT1` · version 1 · owner Infra Claude (CC-INFRA) · reviewer Coltrane (Langston after the reset) · written 2026-12-03 before any backtest result was computed or read.
Framework: `1-system-manual/STUDY_FRAMEWORK.md`. Rules are the frozen KD-130 protocol (`Scope Files/R_KRAKEN_OPENING_RANGE_KD130.md`, items 2, 3 and 5, at topic ref `50b159043`). Nothing below changes them; this record fixes the population, ATR source, costs and reporting for the first run.

## Question and decision
Does the first one-minute close outside the 09:30–09:45 New York range continue, after costs, on the Kraken xStock-family records DawnTrader already stores? The result informs how the month-long forward observation (row 19a) is set up (KD-169 item 3). It does not approve any trading change. **Exploratory**: 23 sessions cannot confirm an edge.

## Population and source
- Source: staging database, `public.xstock_spot_ohlc_1m`, exchange `kraken-equities`, asset class `xstock_spot`, symbols SPY/USD, QQQ/USD, NVDA/USD, AAPL/USD, TSLA/USD, GOOGL/USD (B74 recorder; scope line 17 calls this feed an equity price/quote proxy, so every result is labelled **candle proxy**). Read with `dt-sql` (read-only role). No restore, no new venue request.
- Coverage: live table 2026-11-02 through 2026-12-03. Warm archive (May–Oct) is out of this run.
- Unit: one product-session. US cash sessions only (Nov 26 closed; Nov 27 half day — the 09:30–11:00 window is unaffected). All dates are after the Nov 1 clock change, so 09:30 New York = 14:30 UTC.
- Splits fixed by the protocol: discovery Nov 2–Nov 20, holdout Nov 23–Nov 27, and Nov 30–Dec 3 reported as a third block. Products reported separately before any pooling.
- Exclusions: a session whose 15 opening bars or any bar up to the event is missing is `data_gap` (protocol item 2); counted, never dropped silently.

## Rules (frozen protocol, restated)
- Range: high/low of the 15 bars opened 09:30–09:44 NY. Event: first bar opened 09:45–10:29 whose close is strictly above the high (long) or strictly below the low (short). One event per product-session; none ⇒ `no_event`.
- **Variant A, direction-only:** enter at the open of the next minute, hold ten complete bars, exit at the tenth close.
- **Variant B, stop/target:** enter at the next minute's open; stop at the opposite range boundary; target 1R; expiry 11:00 NY at that bar's close. When one bar touches both stop and target, count it as the stop (conservative) and report the count.
- Short side is directional research only (protocol item 2).

## ATR source (KD-166 requirement)
`atr_recomputed_15m_from_1m`: 14-period mean true range over the 15 completed 15-minute candles ending at 09:30 NY (14:30 UTC), built from stored 1-minute bars for the same exchange, asset class and symbol; completed candles only; a candle with any missing minute is incomplete and the ATR is null. Carried under that name — it is recomputed, not what any system saw at decision time. In this run it is **descriptive only** (range width in ATR units, by bucket). It sets no stop or size, because the frozen rules do not use ATR. The ORB control that uses ATR is deferred to a later run.

## Costs
Taker fee 0.10% per side (xStock fee schedule, `#1010`), so 0.20% round trip, deducted from every trade. Spread: half of the quoted spread at entry and at exit, from `public.xstock_spot_ticker_snap` for the same tuple, last quote at or before the fill minute. If no quote exists within 60 s, the trade's spread cost is unknown: it is reported fee-only and counted as `spread_unknown`. No depth walk, latency or size sensitivity in this run; executability is **unproved**.

## Measures
Per product and block: eligible sessions, events, no_event, data_gap; win rate; mean and median return per trade gross and net (percent of entry); sum of net returns; worst trade; for B the stop, target and expiry counts. Correlation: one market morning drives all six products, so the effective sample is the number of sessions, not trades.

## Run and recovery
Read-only SQL via `dt-sql`, analysis in Python on the laptop; the script and output receipts are committed beside this record. Stop on the PM usage line (98%). Results go to Kyle in plain language as soon as there is a first read.
