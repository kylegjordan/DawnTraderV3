# B-XSTOCK-SCAN-STALLS (KD-266) — OPTIONS PAPER: THE xSTOCK SCAN TIMEOUTS

> Plan item P-6 of `B_XSTOCK_SCAN_STALLS_PRE_AUDIT.md` (evidence in its §4.3 and §4.4). Owner CC-C. Draft r1, 2026-12-26.
> **Paper only. No code before row 124b's code lands (KD-266).** The technical choice is settled with Langston (KD-34). Where it goes in the plan is for PM and Kyle.
> Cites are at the serving build `bf656884c`.

## 1. What happens, in plain terms

Every 30 seconds the FX5 scanner checks a batch of 75 xStocks, with 25 seconds to finish. The first thing each check does is load the last 60 hours of 15-minute price bars for those 75 xStocks from the database. That load usually takes about a second. Sometimes it takes 25 seconds. The database then stops it, the check fails, and those 75 xStocks are not scanned that cycle.

Over the last 30 days this happened 27 times, every time on that one bar load (26 named outright, the 27th tied with another read in the same minute). It is not the price read that the pool-waits alert keeps naming; that alert is about other parts of the system waiting their turn, and it is a separate symptom (row 119).

**Why the load is bigger than it needs to be.** It asks for the newest 240 bars per xStock, but the way it is written makes the database read every bar it holds for each xStock and then throw most away. When it was built the table held about 240 bars per xStock, so that did not matter. Since November the table keeps 30 days, about 857 bars per xStock on average, so the load now reads about 3.6 times what it keeps. It is like asking a clerk for the last page of 75 files and having them photocopy each whole file first.

## 2. What we measured (§4.4)

| | the load as written | written as "newest 240 per xStock" |
|---|---|---|
| rows read for 75 xStocks | 70,827 | 18,000 |
| database pages touched | 56,625 cold / 52,956 warm | 13,652 |
| time | 1,832 ms cold, 101 ms warm | 48 ms (flattered: it ran second) |

Same 75 xStocks, same number of rows (18,000); an exact row-for-row match is the test owed when the code is written. **The page count is the fair comparison: about four times less work, and it stops growing as the table keeps more history.**

What we did not establish: why the database sometimes slows down enough for a 1-second load to reach 25 seconds. In those same minutes other reads run long too. The bar load is simply the biggest read in the check and it runs first, so it is the one that hits the limit.

## 3. The options

**A. Rewrite the load to fetch only the newest 240 bars per xStock (recommended).**
The same change applies to the 60-minute bar load, which uses the same helper (`readSnapshotBars`, `xstock-ohlc-cache.ts:696-723`; that table holds about 239 rows per xStock against a cap of 60). A third copy of the shape sits in the availability path (`readAvailabilitySnapshotBars`, `:472-490`), which has no live caller until `B-XSTOCK-BAR-AVAILABILITY` P8; it should get the same change so the two do not drift. The fix can also retire the hand-built symbol list the code itself flags as debt (`:710-715`, B-NEW-35).
- Buys: about four times less database work per check, and a load whose cost no longer grows with retention. It makes a slow database episode much less likely to push this load past 25 seconds.
- Does not buy: protection from the slow episodes themselves.
- Risk: low. It is one query shape. The proof is a test that the new load returns exactly the same rows in the same order as the old one, plus a before/after count of pages touched.

**B. Give the bar load its own shorter limit (for example 10 seconds).**
- Buys: a slow load fails sooner and leaves time in the 25-second budget; the failure becomes a clear, named refusal instead of a race.
- Does not buy: anything for the load's size, and the cycle still loses those 75 xStocks.
- Note: a per-statement limit needs its own transaction (the pool's rules, `db.ts:70-81`, require it to stay under 25 s). Worth doing only if A leaves timeouts behind.

**C. Move the bar load out of the timed part of the check.**
- Buys: the 25-second clock would no longer include it.
- Does not buy: the check still needs the bars, so it only moves the wait somewhere else. Not recommended.

**D. A new index.** Withdrawn: the right index already exists and is used. The problem is the shape of the query, not a missing index.

**E. Raise the 25-second limit.** Not recommended, and not a default: it lets slow statements hold database connections longer and would weaken the pool limits set in November (`db.ts:70-94`).

## 4. Recommendation

**Option A, for both the 15-minute and the 60-minute loads, with the availability copy changed alongside.** Keep B in reserve. If timeouts continue after A, that points to the database episodes, which become their own question.

**How we would know it worked (written before any change):** over the 30 days after the change, the 15-minute load never appears among the holds of 24.5 seconds or more in the pool's minute lines, and its pages touched per call (from the statement statistics) falls by at least half. Scan timeouts that still happen are read the same way as §4.4, so a new cause is named, not assumed.

## 5. What we need

- **From Langston:** a ruling on option A as the technical choice (KD-34).
- **From PM, for Kyle:** where it goes in the plan. It is a small change inside this batch's P-6, but it is code, so it waits for row 124b's code under KD-266.

## 6. Evidence

`B_XSTOCK_SCAN_STALLS_PRE_AUDIT.md` §4.3 (the registered method) and §4.4 (the read): reach Nov 26 to Dec 26, 27 cancels, holder and offset instruments, positive and negative controls, the statement statistics, the two query plans, the provenance (`d9031fe8d`, `a1e460031`), and the am.8 re-read.
