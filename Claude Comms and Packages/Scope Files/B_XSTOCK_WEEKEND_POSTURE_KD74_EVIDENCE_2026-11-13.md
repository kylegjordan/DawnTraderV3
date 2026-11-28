# B-XSTOCK-WEEKEND-POSTURE — KD-74 / KD-76 weekend evidence, read 2026-11-13 21:01Z

**For:** NEW Claude (row 166b owner; policy and implementation are NEW's). **Collected by:** Infra Claude, read-only (KD-74). **Nothing was closed, changed or proposed.**
**Instruments:** the staging database through a read-only session (`default_transaction_read_only = on`, shown in the output), paper mode only; the app's own `[8.8.3-H4][GUARDRAIL_BLOCK]` log lines in every `out` log on disk; the guardrail settings via `dt-api GET /api/guardrails-v2`. The raw output is reproduced in the tables below. The queries are `w166b.sql` and `w166b_logs.py`, appended at the end of this file.

## 0. Two things to know before reading the numbers
- **The weekend boundary is 01:00Z Saturday, not 21:00Z Friday.** The system's own `weekend_shutdown` fires at Fri 20:00 ET (`scheduled_tasks_audit`: 2026-11-07 01:00:25Z; before the DST change 00:00Z), and `weekend_restart` at Sun 20:00 ET. This read was taken at 21:01Z, four hours before tonight's shutdown. Tonight's at-shutdown row can be rebuilt exactly from the same tables after 01:00Z; I will add it.
- **Capacity is money, not a count.** `maxPositionPercentPct = 5`, `maxTotalExposurePct = 100`, `derivedSlots = 20`. A capacity refusal is code `MAX_TOTAL_EXPOSURE` (trade-safety check 8; the old "max open trades" check 7 was retired on 2026-09-29). A position sized under 5% takes less than a slot, so more than 20 positions can be open (26 were open at the 11-07 shutdown).

## 1. Open now (21:01Z), paper mode
| class | open | notional (qty × current price) |
|---|---|---|
| crypto_spot | 4 | $109.88 |
| xstock_spot | 14 | $476.93 |
18 open against 20 nominal slots. No pending maker entries.

## 2. KD-76: every position open more than 7 days (each holds one slot)
| symbol | class | strategy | opened (UTC) | age (days) | unrealised P&L | % |
|---|---|---|---|---|---|---|
| UL/USD | xstock_spot | vwap_pullback | 2026-10-30 11:17 | 14.4 | +0.16 | +0.40 |
| ABBV/USD | xstock_spot | vwap_pullback | 2026-10-30 12:30 | 14.4 | +0.64 | +1.66 |
| WM/USD | xstock_spot | vwap_pullback | 2026-10-30 13:55 | 14.3 | +1.30 | +3.33 |
| BDX/USD | xstock_spot | strong_bull_trend | 2026-11-05 14:49 | 8.3 | +1.05 | +2.64 |
| EPAM/USD | xstock_spot | strong_bull_trend | 2026-11-05 14:55 | 8.3 | +1.09 | +2.73 |
| KKR/USD | xstock_spot | vwap_pullback | 2026-11-05 16:26 | 8.2 | +0.34 | +0.89 |
| AMZN/USD | xstock_spot | vwap_pullback | 2026-11-05 21:38 | 8.0 | +1.05 | +2.72 |
**7 positions, all xStock, all in profit. vwap_pullback: 5 positions, +$3.49; strong_bull_trend: 2, +$2.14.** They hold 7 of the 14 open xStock slots. The three from 10-30 have now sat through two weekends.

## 3. Prior weekends: positions open at the system shutdown, and how long xStock holds lasted
> **CORRECTED 2026-11-14 01:10Z — two rows were overstated in the 21:01Z read.**
> **PREVIOUSLY STATED: 10-31 = 16 xStock open (16 still open at restart, median 172.3 h, max 333.0 h); 11-07 = 25 (25, median 164.0 h, max 164.0 h); "16 to 25 from 10-10 on". NOW: 10-31 = 13 (13, 111.8 h, 335.9 h); 11-07 = 18 (18, 96.8 h, 166.9 h); 13 to 20 from 10-10 on. REASON:** the query counted each still-open position twice — `closed_trades` also holds a row (with no close time) for every position that is open, beside its `active_open_positions` row. At 21:01Z the seven positions held over 7 days were still open, so they were counted twice on the weekends they spanned. They were closed under KD-77 at 23:02-23:52Z, and the query now reads only closed rows from `closed_trades` (`w166b.sql` sections 3 and 4). **Control:** re-run after the fix, every other row is identical to the 21:01Z read; the crypto columns and section 4's crypto proxy never involved the doubled xStock rows.
| weekend (shutdown) | xStock open at shutdown | crypto open | xStock still open at restart | xStock median h held after shutdown | xStock max h |
|---|---|---|---|---|---|
| 09-05 | 4 | 1 | 3 | 105.8 | 168.3 |
| 09-12 | 5 | 0 | 3 | 55.8 | 168.2 |
| 09-19 | 4 | 5 | 0 | 0.6 | 27.3 |
| 09-26 | 0 | 8 | 0 | — | — |
| 10-03 | 1 | 6 | 1 | 61.8 | 61.8 |
| **10-10** | **16** | 4 | **16** | 109.9 | 421.8 |
| **10-17** | **19** | 1 | **19** | 85.8 | 309.9 |
| **10-24** | **20** | 0 | **20** | 85.9 | 236.1 |
| **10-31** | **13** | 7 | **13** | 111.8 | 335.9 |
| **11-07** | **18** | 1 | **18** | 96.8 | 166.9 |
| **11-14** | **8** | 5 | *read Monday* | — | — |
**From 10-10 to 11-07, every weekend began with 13 to 20 xStock positions open, and every one of them was still open at the restart.** Before that, 0 to 5. "Hours held after shutdown" counts a still-open position up to the read time, so the newest weekends are lower bounds.

**11-14 (tonight), read 01:03-01:10Z:** the shutdown started at **01:00:07.567Z** (app log, `[B-NEW-36][WEEKEND_SHUTDOWN_START] trigger=poll`). **Open at that moment: 8 xStock and 5 crypto** — down from 14 xStock at 21:01Z because KD-77 closed the seven long-held xStocks (`manual_stop`, 23:02-23:52Z) and PANW opened at 00:42Z; no paper position closed between 23:52Z and the read. None of the 8 xStocks is older than 1.4 days. The shutdown **completed at 01:06:26Z** (`PREWARM_SHUTDOWN OK upserts=139359 errors=0`, then `WEEKEND_SHUTDOWN_DONE suspended=454 prewarm=success scanner=paused`). The 6 min 19 s between start and done is the 14-day OHLC pre-warm the shutdown runs before it pauses the scanner (`session-lifecycle-controller.ts:376-403`); the 30-second reconcile ticks in between logged `POLL_SHUTDOWN_SKIP inFlight=true`, which is the mutex doing its job. The audit row's `fired_at` is the START time (`:369`, written at `:411`), so the earlier weekends' 2-28 s offsets in the table say nothing about how long those shutdowns took. The "still open at restart" cell is read after the Monday 01:00Z restart.

## 4. Capacity refusals of qualified attempts (they reached the guardrail check after the SQE and RTB)
**Coverage limit: the `out` logs on disk start 2026-11-08T18:20Z.** So the only weekend covered is the last 6.7 h of the 11-07 weekend, and the earlier weekends have no refusal record at all.
- **Since 11-08 18:20Z: 3,614 guardrail blocks.** `MAX_TOTAL_EXPOSURE` 3,597: crypto 1,598, xStock 1,246, and 753 whose symbol's class I could not map (never held, and not in `rtb_signals` with a class). `COOLDOWN` 17.
- **Crypto capacity refusals by UTC day:** 11-08 59 · 11-09 351 · 11-10 176 · 11-11 546 · 11-12 143 · 11-13 323 (to 20:55Z). They fall in 75 distinct hours.
- **The covered part of the last weekend (11-08 18:20Z → 11-09 01:00Z): 99 crypto capacity refusals** in about 6.7 hours.
- **A proxy for the earlier weekends, labelled as one: crypto entries per hour** inside each weekend window against the five weekdays before it (section 4 of the query). Since 10-10 the weekend rate was 0.00-0.16 per hour, against 0.03-0.23 on weekdays. This is consistent with crowd-out but does not prove it, because crypto signal supply also varies.

## 5. What this read cannot say
- It cannot count capacity refusals on any weekend before 11-08 18:20Z: the logs are gone.
- The in-memory RTB counters (`/api/metrics/rtb-blocked-summary`, `/api/active-engine/pipeline-tail`) do not separate `MAX_TOTAL_EXPOSURE`: the first lists a fixed set without it, the second read zero since the last restart. They were not used.
- Notional is at current prices; exposure as a percent of the portfolio needs the portfolio value, which I did not read.

## 6. Follow-up I will add
- ~~After tonight's 01:00Z shutdown: section 3's row for 11-14~~ — done 01:10Z (open at shutdown); the still-open-at-restart cell after Monday's restart.
- **NEW asked for it:** after the Monday 01:00Z restart, this weekend's crypto capacity refusals (`MAX_TOTAL_EXPOSURE`) by class and hour from the logs, with the weekend's crypto entries beside them (reminder alert `fe5b5abd`, 11-16 01:30Z).

## 7. November 28 handoff from INFRA to NEW

INFRA published its bounded comparison of the newest three completed paper weekends at 08:01:13 UTC on November 28, Discord `1576145933282844724`. Its saved records extend the November 7–9 refusal read across the scheduled weekend. The 99 lines in §4 came from the last 6.7 hours of retained app logs.

| Paper weekend | Actual crypto fills | Distinct crypto signals first refused at shared exposure | xStock positions held |
| --- | ---: | ---: | ---: |
| November 21–23 | 21 | 0 recorded | 4 through reopening |
| November 14–16 | 18 | 0 recorded | 8, after seven long-held xStocks were manually closed on Friday under KD-77 |
| November 7–9 | 5 | 1,024 across 14 symbols | 18 |

In the November 7–9 replay, INFRA checked each refused signal separately while holding the rest of the account fixed. The 11:00 ET and 12:00 ET entry cutoffs each cleared the exposure check for 0 of 1,024 signals. Adding 15:45 ET xStock exits supported by saved bid size cleared that one check for 1,024 of 1,024 in each arm. Only 52 of those signals had a saved two-sided crypto quote within two seconds. Additional maker fills and their profit or loss remain unproved. The November 13 Friday results cover a separate population.

Use the three-weekend comparison as evidence for queued sprint row 166b. The replay measured a counterfactual exposure check for one historical weekend. The two later weekends recorded no such refusals. The review of actual cutoff and exit policy belongs to the scheduled scope for row 166b.

### Follow-up on order and fill evidence

INFRA's November 28 follow-up at 12:53:07 UTC (Discord `1576219389848719441`) matched all 1,024 November 7–9 refused crypto signals to their own timestamp and precomputed order size. The attempt and rejection records linked zero of those 1,024 signals to an order or position. The five actual crypto opens from the same weekend each linked to a trade in INFRA's separate positive-control read.

The timestamps and sizes support replaying candidate arrivals in order. The earlier 15:45 ET exit calculation reused the same released capacity for each of its 1,024 separate trials. A cumulative replay would also need later gate and maker/taker decisions, the depth available to a taker or a price crossing the maker limit before expiry, and the cancellations or exits that released capacity for subsequent orders. The 52 quotes with two sides and recorded size within two seconds before refusal measure the quote evidence available at that point. The number and profit or loss of additional November 7–9 fills remain unknown. Keep this evidence with row 166b for its scheduled scope.

---
*Queries: `w166b.sql` (sections 0-4 plus the symbol→class map), `w166b_logs.py` (log scan). Run on staging as deploy through a read-only psql session whose password stays in the environment, never in argv.*

```sql
-- KD-74 / KD-76 read-only weekend evidence for row 166b (B-XSTOCK-WEEKEND-POSTURE, owner NEW Claude). Infra Claude.
-- Session is read-only (default_transaction_read_only=on, set by the runner). Paper mode only (active trading).
\echo '== 0. read at, and read-only confirmed'
select now() as read_at; show default_transaction_read_only;

\echo '== 1. OPEN NOW, by class and state (each row holds one slot; a pending maker entry holds one too)'
select asset_class, state, count(*), round(sum(quantity*coalesce(current_price, avg_price))::numeric, 2) as notional_usd
  from active_open_positions where mode='paper' group by 1,2 order by 1,2;
\echo '-- 1b. symbol -> class map for the log read (every symbol this mode has ever held)'
\o /home/deploy/w166b-symclass.tsv
\pset format unaligned
\pset fieldsep '	'
\pset tuples_only on
select distinct symbol, asset_class from closed_trades where mode='paper' union select distinct symbol, asset_class from active_open_positions where mode='paper'
union select distinct symbol, asset_class from rtb_signals where mode='paper' and asset_class is not null;
\o
\pset format aligned
\pset tuples_only off

\echo '== 2. KD-76: every position open MORE THAN 7 DAYS (one slot each)'
select symbol, asset_class, strategy_name, state, opened_at,
       round(extract(epoch from now()-opened_at)/86400.0, 1) as age_days,
       unrealized_pnl, unrealized_pnl_percent, 1 as slots_held
  from active_open_positions where mode='paper' and opened_at < now() - interval '7 days'
 order by opened_at;
\echo '-- 2b. the same, summed'
select asset_class, strategy_name, count(*) as positions, round(sum(unrealized_pnl)::numeric, 2) as unrealized_sum
  from active_open_positions where mode='paper' and opened_at < now() - interval '7 days' group by 1,2 order by 1,2;

\echo '== 3. PRIOR WEEKENDS: who was open at the system weekend shutdown, and how long xStock holds lasted after it'
with b as (
  select s.fired_at as shut, (select min(r.fired_at) from scheduled_tasks_audit r where r.task_name='weekend_restart'
                               and r.status='success' and r.fired_at > s.fired_at) as restart
    from scheduled_tasks_audit s where s.task_name='weekend_shutdown' and s.status='success'
     and s.fired_at > now() - interval '10 weeks'),
pos as (
  select id, asset_class, opened_at, closed_at, close_reason from closed_trades where mode='paper' and closed_at is not null
  union all
  select id, asset_class, opened_at, null::timestamptz, null from active_open_positions where mode='paper')
select b.shut::date as weekend_of, b.shut, b.restart,
       count(*) filter (where p.asset_class='xstock_spot') as xstock_open_at_shutdown,
       count(*) filter (where p.asset_class='crypto_spot') as crypto_open_at_shutdown,
       count(*) filter (where p.asset_class='xstock_spot' and (p.closed_at is null or p.closed_at >= b.restart)) as xstock_still_open_at_restart,
       round((percentile_cont(0.5) within group (order by extract(epoch from coalesce(p.closed_at, now()) - b.shut)/3600.0)
              filter (where p.asset_class='xstock_spot'))::numeric, 1) as xstock_median_hours_held_after_shutdown,
       round(max(extract(epoch from coalesce(p.closed_at, now()) - b.shut)/3600.0) filter (where p.asset_class='xstock_spot')::numeric, 1)
         as xstock_max_hours_held_after_shutdown
  from b join pos p on p.opened_at <= b.shut and (p.closed_at is null or p.closed_at > b.shut)
 group by b.shut, b.restart order by b.shut;

\echo '== 4. PRIOR WEEKENDS, crypto ENTRIES per hour: inside the weekend window vs the 5 weekdays before it (a PROXY for crowd-out, not a refusal count)'
with b as (
  select s.fired_at as shut, (select min(r.fired_at) from scheduled_tasks_audit r where r.task_name='weekend_restart'
                               and r.status='success' and r.fired_at > s.fired_at) as restart
    from scheduled_tasks_audit s where s.task_name='weekend_shutdown' and s.status='success'
     and s.fired_at > now() - interval '10 weeks'),
pos as (
  select asset_class, opened_at from closed_trades where mode='paper' and closed_at is not null
  union all select asset_class, opened_at from active_open_positions where mode='paper')
select b.shut::date as weekend_of,
       round(count(*) filter (where p.opened_at >= b.shut and p.opened_at < b.restart)
             / nullif(extract(epoch from b.restart - b.shut)/3600.0, 0), 2) as crypto_entries_per_hour_weekend,
       round(count(*) filter (where p.opened_at >= b.shut - interval '5 days' and p.opened_at < b.shut) / 120.0, 2)
         as crypto_entries_per_hour_prior_5_days
  from b join pos p on p.asset_class='crypto_spot' and p.opened_at >= b.shut - interval '5 days' and p.opened_at < b.restart
 where b.restart is not null group by b.shut, b.restart order by b.shut;
```

```python
#!/usr/bin/env python3
"""KD-74: capacity refusals of QUALIFIED attempts (they reached the guardrail check after the SQE/RTB), from the app's
[8.8.3-H4][GUARDRAIL_BLOCK] lines in every out log on disk. code=MAX_TOTAL_EXPOSURE is the capacity block (the slot
count is derived from it; trade-safety check 8). Every other code is reported separately, never folded in.
Instrument limit: out logs are kept from 2026-11-09 00:00Z only, so a prior WEEKEND is covered for one hour at most."""
import collections, glob, json, os, sys
cls = {}
for ln in open("/home/deploy/w166b-symclass.tsv"):
    p = ln.rstrip("\n").split("\t")
    if len(p) == 2:
        cls[p[0]] = p[1]
files = sorted(glob.glob("/var/log/dawntrader/out__*.log")) + ["/var/log/dawntrader/out.log"]
by_day = collections.Counter(); by_code = collections.Counter(); hours = collections.Counter(); seen = 0
first = last = None
for f in files:
    with open(f, errors="replace") as fh:
        for ln in fh:
            if "[8.8.3-H4][GUARDRAIL_BLOCK]" not in ln:
                continue
            try:
                d = json.loads(ln[ln.index("{"):])
            except ValueError:
                continue
            seen += 1
            t = d.get("timestamp", "")
            first = t if first is None or t < first else first
            last = t if last is None or t > last else last
            c = cls.get(d.get("symbol"), "unknown")
            by_code[(d.get("code"), c)] += 1
            if d.get("code") == "MAX_TOTAL_EXPOSURE":
                by_day[(t[:10], c)] += 1
                hours[(t[:13], c)] += 1
print("files read: %d (%s .. out.log); GUARDRAIL_BLOCK lines: %d, first %s, last %s" % (len(files), os.path.basename(files[0]), seen, first, last))
print("by code and class:", sorted(by_code.items()))
print("MAX_TOTAL_EXPOSURE (capacity) by UTC day and class:")
for k in sorted(by_day):
    print("  %s %-12s %d" % (k[0], k[1], by_day[k]))
print("distinct hours with a crypto capacity refusal:", len([h for h in hours if h[1] == "crypto_spot"]))
# the prior weekend, as far as the logs reach: shutdown 2026-11-07T01:00:25Z .. restart 2026-11-09T01:00:16Z
W0, W1 = "2026-11-07T01:00:25", "2026-11-09T01:00:16"
wk = collections.Counter()
for f in files:
    with open(f, errors="replace") as fh:
        for ln in fh:
            if "[8.8.3-H4][GUARDRAIL_BLOCK]" in ln and '"MAX_TOTAL_EXPOSURE"' in ln:
                try:
                    d = json.loads(ln[ln.index("{"):])
                except ValueError:
                    continue
                if W0 <= d.get("timestamp", "") < W1:
                    wk[cls.get(d.get("symbol"), "unknown")] += 1
print("prior weekend (logs cover %s .. %s only): capacity refusals by class %s" % (first, W1, dict(wk)))
```

## Follow-up 2 — the full weekend 2026-11-14 → 11-16 (Infra Claude, read 2026-11-16 ~01:40Z, staging, read-only)

**Window:** `weekend_shutdown` success 2026-11-14T01:00:07.567Z → `weekend_restart` success 2026-11-16T01:00:07.188Z (`scheduled_tasks_audit`), 48.0 h. Paper mode only.

**Capacity refusals (direct count)** — `[8.8.3-H4][GUARDRAIL_BLOCK]` lines in every out log on disk (`w166b_logs_wk2.py`, the same parser as `w166b_logs.py` with this window): **0 `MAX_TOTAL_EXPOSURE` refusals in either class, in 0 of 48 hours.** The only blocks in the window are **7 `COOLDOWN` (all crypto_spot)**, first 11-14T02:29:26Z, last 11-15T21:50:25Z.
- **Positive control (same instrument, same files):** outside the window it finds 2,249 `MAX_TOTAL_EXPOSURE` lines 11-10 → 11-13 (crypto 1,123 · xStock 868 · class unknown 258), the last on 11-13. So the zero is a reading, not a blind instrument. Logs reach back to 2026-11-10T14:58:31Z; the window is fully inside them.
**Crypto entries (the proxy), same window, by UTC hour** (`w166b_wk2b.sql`, closed + open paper positions): **18 entries in 15 distinct hours** — 11-14: 02,03,04,06,09,13 (1 each); 11-15: 02 (2), 03 (2), 04, 05, 07, 09 (2), 11, 20, 21 (1 each). Rate **0.38/h** vs **0.17/h** in the 5 days before the shutdown (section 4 of `w166b.sql`, re-run at this read).
**Who held slots through it** (`w166b.sql` section 3): **8 xStock and 5 crypto open at the shutdown; all 8 xStocks still open at the restart** (median and max held after shutdown 48.5 h, i.e. the whole weekend). KD-76: **0 positions open more than 7 days** at this read.
**Reading, for NEW Claude to decide on:** this weekend the 8 xStock slots held through the closed market did NOT produce a single capacity refusal for crypto, and crypto entered at about twice its weekday rate. The direct count and the proxy agree. One weekend is one sample; the earlier weekends' refusals cannot be counted (logs start 11-10).
