# B-XSTOCK-SCAN-STALLS — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture

- **Owner:** CC-C (ANALYST Claude). **Reviewer:** Langston. **Scope:** r2 `4f23e53f0` (Step 1 APPROVED).
- **Evidence date:** 2026-12-24, about 11:30-13:00Z. Code is quoted at the build that served each episode (scope F-3): `5ecd7ee24` for Nov 26-28, `8f97c294e` for Nov 28-Dec 2. The working tree for the aids was `b6c401135`. Staging now serves `bf656884c`.
- **The database:** held at r1; PM reopened it to CC-C 13:06-13:14Z on 2026-12-24 (start 1585645416660078617, finish 1585646925074538659). What those reads found is in §6. A further read needs PM again.
- **No app code at Step 2. No app code until row 124b's code lands** (KD-266, C-K1). The two replay tools under `scripts/kd266/` are committed measurement scripts, not app code (Langston, minor).
- **r2 (2026-12-24 ~13:45Z) folds Langston's Step-2 PROCEED (1585644710662504592): corrections 1-5, the P-3 upgrade, two forecast tightenings and three minor items.** Rows 5-9 of §0 list what moved.

## 0. PREVIOUSLY STATED vs NOW

| # | previously stated | now | reason |
|---|---|---|---|
| 1 | `db_roundtrip_ms` times the ticker-snapshot query (my working note, used in the scope's §2.5 `#1037` line) | it times **all of `scanner.ts:580-651`** at `bf656884c`: the batched OHLC cache read (`xstockOhlcCache.getOHLCDataBatch(symbolList, 15)`, about line 595) **and** the ticker-snapshot query (lines 636-650) | `dbStart` is set at `:580` and `dbDurationMs` at `:651`. A slow OHLC read and a slow ticker query look the same in this number. |
| 2 | Freeze leg, scope §2.5: "no cause; leads are time of day, the universe refresh, Thanksgiving" | **one mechanism fits all six ≥ 10 s episodes**: a burst of writes to the system-alerts file, each a synchronous whole-file read and rewrite, set off by a US market holiday or half-day (§2) | measured below. The universe-refresh lead stays open, but only for the 4.5 s line at Nov 26 03:02. |
| 3 | Scope §2.4: "freezes ≥ 10 s confirmed only Nov 26-30; before that unknown" | unchanged as a **measurement**. The mechanism adds a **reason**: the trigger first became possible on Nov 26 (§2.6) | it is an explanation, not a new reading of the Jul-Nov gap. |
| 4 | Scope §2.3: 43 scan timeouts | 43, now classified: 33 ended in a Postgres statement cancel, 2 finished late, 8 have no out-log reach (§4) | new classification, same count |
| 5 | r1 §2.4: Nov 26 11:49, 12:32 and 21:30 had "no alert-file burst" | **each had 15 rows minted in that minute** (the venue-quiet duration family); so did 03:02 (15), 01:45 (11) and 14:30-31 (17) | r1's detector counted only minutes with 60 or more operations, so a 15-row burst read as none. A false absence at my own instrument (Langston correction 1). |
| 6 | r1 §2.2: every ≥ 10 s episode has 60+ operations; the cost per operation implied at ≈ 200-430 ms | **every drift of 1 s or more on Nov 26 sits in a minute with 11+ mints, and every 10+-mint minute carries one: 6 of 7 drift→burst (the 14:30 drift has no burst, r2c) and 7 of 7 burst→drift; the drift tracks the burst's `created_at` span but not to a fixed proportion (Nov 26 01:45 −29.6%, 14:30-31 two separate blocks; Langston 1585662435002683525);** median gap at 14:56 is 148 ms against the replay's 140 ms | `created_at` is stamped before the lock and each write is awaited, so the gaps are the cost (Langston correction 2, §2.2b) |
| 7 | r1 §2.2: "no large burst, no freeze case exists" | **one exists:** Dec 7, two 12-mint minutes (7.9 s, 7.4 s spans) from the deploy tooling, outside the app process, and zero drift of 1 s or more all day; and Oct-early Nov has 11-74-mint minutes whose drift is outside the log's reach | Langston correction 3 |
| 8 | r1: universe-refresh lead open for Nov 26 03:02 | **withdrawn:** 03:02 is a 15-mint burst, 4.746 s span, 4,499 ms drift | explained by the same mechanism (Langston correction 2); plan item P-4 dropped |
| 9 | r1 P-5: recommend A + B | **B fixes the class, A fixes the largest instance; keep both, and A widens to every per-symbol or per-trade family** | the 15-mint bursts are the venue-quiet sweep, which (A) as written does not touch (Langston correction 5) |
| 10 | r1 §2.2: Nov 27 18:25-26 "only 2 rows minted" | 5 (1 + 4) | recount (Langston, minor); not load-bearing |

## 1. SOURCES READ (the six, named)

| # | source | read? | what for |
|---|---|---|---|
| 1 | code at the episode builds | yes | `system-alerts.ts` (lock `:401-455`, `addAlert` `:552-595`, `mergeAlertMetadata`), `vts-rail-reporting.ts` (`markDecided` `:125`), `vts-runner.ts` (rail `:4100-4140`), `market-hours.ts` (`:20-32`, `:100-112`, `:178-186`), `scanner.ts` (`:580-651`, race), `central-clock.ts`, `server/db.ts:81` |
| 2 | runtime logs | yes; database **no** (held) | `error__*.log*` Nov 24 → now, `out__*` Dec 17 → now, `system-alerts.jsonl` |
| 3 | System Impact Map | yes | 3.1 (engine clock); the system-alerts entry (writer census, `B-VENUE-QUIET-ALERTING` cross-cutting note); the `vts-rail` entry (row 2 increments 4a and 4c) |
| 4 | System Manual | yes | §2 (engine clock, three subscribers, behind the map). Silent on the alert file's cost and on freeze behaviour (§5) |
| 5 | ledger and batch reports | yes | `#392` (holiday calendar, **parked by Kyle 2026-09-03**), `#99b (RUNNING_ISSUES:937)`, `#1037` am.8, `#225`, row 119, the row 2 increment reports |
| 6 | `bridge/canonical/` | yes, by name search for the engine clock, the alert file and the VTS rail | **no coverage of the alert file or the VTS rail**; both postdate the governance change. The engine clock's intent is quoted in the scope from `0a64e89c2`. That absence is itself recorded as a finding. |

## 2. FREEZE LEG (OBJ-3) — WHAT BLOCKS THE LOOP

### 2.1 The mechanism, with the lines that implement it (at `5ecd7ee24`)

- **Every alert write rewrites the whole file, synchronously.** `addAlert` (`system-alerts.ts:552-595`) takes the lock, calls `readAllAlerts()` (`readFileSync` + split + `JSON.parse` per line: `const raw = fs.readFileSync(ALERTS_FILE, 'utf-8');` at `:472` in `5ecd7ee24`, `:474` in `bf656884c`), pushes one row and calls `writeAllAlertsAtomic(all)` (`writeFileSync` tmp + rename, `:515-518`). `mergeAlertMetadata` does the same read-modify-rewrite on every call. A dedupe hit in `addAlert` returns after the read, so it costs the read without the write.
- **The uncontended lock does not yield.** `acquireLock` (`:401-430`) succeeds on its first `openSync` with no timer, so a chain of awaited writes runs without a macrotask boundary.
- **The contended lock does not yield to the engine clock either.** A writer that finds the lock held waits on `setTimeout(LOCK_RETRY_DELAY_MS)`. Writers started together all wait on timers of the **same duration**, and Node runs same-duration timers back to back in one pass. Each retry's continuation takes the lock its predecessor just released and does its whole synchronous read and rewrite before the next retry runs. The engine clock's interval timer sits in a different list and waits for the pass to end. **This answers the fresh reader's objection** that the retry timer is a yield (REVIEWER line, §2.7). It is **measured**, not argued: §2.3.
- **The VTS no-decision rail writes one alert operation per trade, and on a market holiday all open xStock trades cross at once.** `vts-runner.ts:4112-4118`: on the crossing, `[8a-P3][VTS_NO_TRIGGER_ESCALATION]` is logged and `await onCrossing(...)` writes the trade's alert. `vts-runner.ts:4103`: when a decision returns, `markDecided(tradeId, …)` merges a decided mark into each open row and membership (fire-and-forget; `vts-rail-reporting.ts:125` says *"each mark is one whole-file rewrite of the alert file"*).
- **The paging clock does not know about holidays.** `isXstockRailPagingTime` (`market-hours.ts:105-111`) is true from 09:45 ET to 16:00 ET on any weekday. Its header (`:25-29`) and `:182` state *"NOT included: US holidays and half-days (`#392`)."* So on Thanksgiving every open xStock VTS trade had no decision from 09:45 ET, and all crossed the 10-minute threshold (`VTS_NO_TRIGGER_ALERT_AFTER_MS = 10 * 60_000`, `vts-runner.ts:227`) at 09:55 ET = 14:55Z, together.

### 2.2 Every ≥ 10 s episode against the alert-file operations in the same minute

Freeze sizes are from scope §2.2 (S1). Operation counts are from today's `system-alerts.jsonl` (rows minted, by `created_at`; decided marks, by the `decided*` metadata epoch) and from error-log line counts. **A decided-mark count is a floor:** member marks are tombstoned and no longer visible.

| episode | span | alert-file operations in the same minute | implied cost per operation |
|---|---|---|---|
| Nov 26 14:57 (Thanksgiving) | ≈ 91 s (74,513 + 16,458 ms) | **450 rail rows minted** 14:56-14:57; 450 `ESCALATION` lines 14:56:11 → 14:57:43 | ≈ 200 ms |
| Nov 27 01:35 (the overnight session resumes) | ≈ 42 s (20,909 + 20,815) | **97 decided marks** at 01:35 (floor), 97 `NO_TRIGGER_END` lines | ≤ 430 ms; ≈ 215 ms if each trade wrote a row mark and a member mark |
| Nov 27 14:45 (regular session flips) | ≈ 25 s (12,218 + 12,779) | **66 + 25 decided marks** at 14:45-14:46 | ≈ 270 ms (floor count) |
| Nov 27 18:26 (half-day close 13:00 ET) | ≈ 67 s (42,035 + 24,950) | 283 `ESCALATION` lines but only 5 rows minted in those minutes (1 + 4): **standing-record joins**, each a dedupe read plus a metadata rewrite (reader's inference, consistent with the code) | not separable |
| Nov 27 18:36 | ≈ 26 s (25,563) | 70 rows minted at 18:36, 61 at 18:46 (the 9,821 ms line); 2-9 s drifts each minute between. **Hypothesis:** the minute sweep paging standing-record members through its own key, not the per-trade crossing | ≈ 365 ms |
| Nov 30 14:45 (Monday after the long weekend) | ≈ 21 s (10,612 + 10,864) | **60 + 28 decided marks** at 14:45-14:46 | ≈ 240 ms |

**The control:** on **Dec 1, 2, 3, 4, 7 and 8** the same 14:44:30-14:47:30 window held **124-233 `NO_TRIGGER_END` lines and ZERO decided marks**, and the largest drift was 249 ms. Nov 25 had 160 END lines, 0 marks, no drift. **So the exit loop's work and log volume at the 09:45 ET flip do not freeze the engine; the alert-file writes do.** Every ≥ 10 s episode has at least 60 alert-file operations in its minute.

### 2.2b Drift equals burst span (Langston's join, re-checkable from the same two files)

Every `DRIFT_WARNING` of 1,000 ms or more on Nov 26, joined to the `created_at` span of the alert rows minted in its minute. `created_at` is stamped when `addAlert` is entered, before the lock, and each writer awaits its write, so the gaps between consecutive rows are the per-write cost.

| minute (Nov 26 unless dated) | rows minted | `created_at` span | drift | writer |
|---|---|---|---|---|
| 01:45 | 11 | 2.395 s | 1,685 ms | in-process |
| 03:02 | 15 | 4.746 s | 4,499 ms | in-process |
| 11:49 | 15 | 5.474 s | 5,159 ms | in-process, venue-quiet duration sweep |
| 12:32 | 15 | 5.715 s | 5,554 ms | in-process, venue-quiet duration sweep |
| 14:30-31 | 17 (all at 14:31:39.098-42.355) | 3.257 s | 3,565 ms (tick 43012, 14:30:40, **no burst**) + 2,272 ms (tick 43071, 14:31:41) | in-process, "mark older than ceiling" (active engine). **r2c: two blocks 59 ticks apart, not one; minute 14:30 has zero mints** (Langston 1585662435002683525) |
| 14:56-57 | 452 (450 the rail) | 92.9 s | 74,513 + 16,458 ms | in-process, VTS rail |
| 21:30 | 15 | 7.132 s | 7,145 ms | in-process, venue-quiet duration sweep |
| Nov 27 14:45 | 66 decided marks | 12.520 s | 12,218 ms (tick 129906) | in-process, the rail clearing; the 12,779 ms line (tick 129908) is the resolve run, 12.577 s *(r2d fix 4: pairing corrected, Langston 1585669402060259389)* |
| Nov 30 14:45 | 60 decided marks | 11.331 s | 10,612 ms (tick 216276) | in-process, the rail clearing; the 10,864 ms line is the resolve run, joined to the marks across a 1.549 s gap *(r2d fix 4)* |

**Nine of nine bursts carry drift, on two families (mints and marks); the other direction is 6 of 7 on Nov 26:** every minute with 10 or more mints carries a drift of 1 s or more, but the 14:30:40 drift (3,565 ms) sits in a minute with no mints (r2c, Langston 1585662435002683525; the two-minute bucket hid it). The drift tracks the span, not a fixed proportion of it: the 1 s clock tick makes a 3-5 s burst's drift short by up to a tick by construction. Median gap at 14:56 is 148 ms, against replay (a)'s 140 ms at 3,754 rows (§2.3). This replaces §2.2's "implied cost" column, which was a coarser derivation.

**Negative control, out of process (Langston correction 3):** Dec 7 has two 12-mint minutes (spans 7.9 s and 7.4 s, median gaps 0.67 s and 0.64 s), an arrival profile like Nov 26 21:30. Both are "Deploy <sha>" rows written by the deploy tooling from outside the app process. Dec 7's 756 `DRIFT_WARNING` lines include **none** of 1 s or more. **So the freeze is the in-process synchronous write, not the file, the disk or the row count.** Every forecast burst now records its writer (§3).
**Reach, stated:** 20+ days in Oct-early Nov carry 11-74-mint minutes at 13:40/14:40Z, but the error log starts at `error__2026-11-25`, so their drift cannot be read. A dose population exists there whose response is outside the log's reach; it neither supports nor refutes.

### 2.3 Two replays (positive controls for the mechanism)

- **(a) Cost of one write at November's file size.** On staging (Node v20.20.0, `nice 10`), copies of the alert file truncated to the row counts present at each episode were read, parsed and rewritten exactly as `5ecd7ee24` does it (8 runs each):

  | rows (episode) | file size | min / median / max |
  |---|---|---|
  | 3,754 (Nov 26 14:55) | 7.57 MB | 122 / 140 / 162 ms |
  | 4,253 (Nov 27 14:45) | 8.62 MB | 124 / 144 / 189 ms |
  | 4,720 (Nov 30 14:45) | 9.34 MB | 145 / 181 / 202 ms |
  | 5,764 (today) | 11.16 MB | 196 / 272 / 318 ms (measured earlier today) |

  The live implied cost (200-430 ms) is up to twice the replay. That is expected with a loaded engine, the decided-mark floor, and today's rows standing in for November's. The truncation uses today's versions of those rows, so the sizes are approximate.
- **(b) Does a contended lock yield to the clock?** A short script reproduces the lock and retry of the **serving builds' in-file lock** — `async function acquireLock()` in `system-alerts.ts` (`:401-430` at `5ecd7ee24`; `:403-437` at `bf656884c`, throw `failed to acquire lock after ${LOCK_RETRY_MAX} retries` at `:436`): `openSync` with `O_EXCL`, on `EEXIST` a `statSync` stale check and `await new Promise(... setTimeout(resolve, LOCK_RETRY_DELAY_MS))`, 50 × 100 ms — and a 1 s interval clock that measures drift the way `central-clock.ts` does: `scripts/kd266/alert-lock-drift-replay.mjs <N> <ms> forget|await`. Replay (a) is `scripts/kd266/alert-write-cost.mjs <copy> <rows>`, run on a copy in `/tmp` that is deleted afterwards.
  - **Which lock, stated (r2, Langston 1585653345882865818).** The branch head has a different lock: `server/services/system-alert-file-lock.mjs` (added `35fa803be`, 2026-11-27; `WAIT_MS = 5_000` `:11`, `RETRY_MS = 100` `:12`, `deadline` `:188`, throw `:212` at `c29ef2960`). **It is in neither `bf656884c` (serving) nor `cb572666b` (the Dec 25 release)**, so it does not run through F1-F4 and the replay does not model it. Its retry differs: each failed attempt calls `readReclaimableOwner` (a file read) until an owner is found reclaimable, and then runs one reaper spawn per acquisition (`if (!reaped && …)`, `:201-203`). That adds file work per retry the replay omits, so on the head a real burst would be at least as bad as the replay. **Nothing may tune `WAIT_MS` or `RETRY_MS` from this replay** until a replay of the head's lock exists.
  - 40 fire-and-forget writers of 200 ms each: **one drift line of 7,197 ms** on staging (7,331 ms locally on v22).
  - 40 awaited writers: 7,327 ms.
  - 97 fire-and-forget writers: **one drift line of 18,868 ms**, against Nov 27 01:35's 20,909 ms for 97 marks.

  **Contended or not, the clock sees one uninterrupted block.**

### 2.4 What this does NOT explain (stated, not hidden)

- *(r2: Nov 26 03:02, 11:49, 12:32 and 21:30 moved to §2.2b. Each is a 15-mint burst whose span matches its drift. r1 said "no alert-file burst was found" for the last three, a false absence: the detector counted only minutes with 60 or more operations.)*
- **Oct 8-9 (S4):** a blocked loop of unknown size, before the per-trade rail had marks (row 2 increment 4a deployed Oct 16). Not explained by this.
- **Other work at the resume moments.** At 01:35 and 14:45 the venue resumes, and the sigma refill, quote handling and the evaluation loop all run. Their share is not separated from the marks'. The replay shows the marks alone are enough for the size seen; it does not show the rest contributes nothing.
- **The 150-500 ms tripwire stalls** (26,595 lines since Dec 17, S2) could be single alert writes, since one write now costs 196-318 ms. **Untested lead** (plan item P-3).

### 2.5 Provenance (rule 24.0, my own batches)

- **The per-trade rail** is `B-PRICE-SIDE-BY-JOB` 8a-P3 (`57d89095e`, 2026-09-15, *"per-trade VTS refusal rail"*). Its decided marks, which make every row clear itself, came in row 2 increment 4a (`5cab7b820`, deployed 2026-10-16; System Impact Map `vts-rail` entry: *"nothing ever resolved a row (335/335 by hand)"*). The paging-time predicate came in increment 4c (`0abfd7102`, deployed 2026-11-05). **Intent:** one durable record per unpriced trade, which clears itself. **Writing it one trade at a time through the whole-file store was not weighed against a holiday's all-at-once crossing.** All three batches are mine.
- **The alert file's write shape** is the B-ALERT-PROTOCOL store: one JSON line per alert, rewritten atomically under a lock so that no writer can corrupt it. **Intent: correctness and simplicity, not throughput.** It now holds 5,767 rows and 11.2 MB, and every one of `addAlert`'s 165 uses in 59 files pays the whole-file cost (census, §7).
- **The missing holiday calendar is a Kyle decision, not a gap.** `#392`, **parked by Kyle 2026-09-03**: *"if there's a holiday and US markets don't open … we just see very little activity … I'm fine with that."* The entry records the premise that **"the ONLY cost of not knowing is the ALERT NOISE."** ⇒ **This finding is a cost that premise did not include.** It is recorded on `#392` as new information. It is **not** re-scoped as a defect (§9.5(b-ii)).

### 2.6 The date answer for the freeze leg (C-K3)

The trigger needs a US market holiday or half-day while the per-trade rail is live. The rail started minting on Sep 15 and marking on Oct 16. **Thanksgiving (Nov 26) and its half day (Nov 27) are the first US market holidays since Sep 15**: Columbus Day and Veterans Day are trading days. So the mechanism predicts freezes on Nov 26-30 and none from Dec 1 to today, which is what S1 shows. **This does not fill the Jul 14 → Nov 23 instrument gap**, and does not explain Oct 8-9.

### 2.7 Rule 24 outcome, and the fresh-reader record

- **Outcome (2), working as designed but unaddressed, on all three legs.** The store is correct as built. The rail does what it was built to do. The holiday blindness is Kyle's parked decision. **What is missing is a decision on burst cost**, which is an options paper for Kyle (plan P-5), never unilateral code.
- `REVIEWER: claim-only · "what other states of the world are consistent with these objects?" · supported the Nov 26 case; raised five open points: (i) 18:25 is joins not mints, (ii) 18:36 is probably the sweep, (iii) a contended lock's retry timer is a yield, (iv) other work at resume, (v) no dose-response control · re-derived y: (i)-(ii) folded into §2.2; (iii) refuted by replay (b); (iv)-(v) stated in §2.2/§2.4.`

## 3. PRE-REGISTERED FORECAST (the mechanism's test, written before the data)

**Holidays ahead:** today, **Dec 24, an early close at 13:00 ET (18:00Z)**; **Dec 25 closed**; **Jan 1 closed**. The calendar dates are from the exchange's published 2026 schedule, **not re-read today**. Nov 27's 18:25Z mint matches a 13:00 ET close. Today's open VTS xStock symbols: 242 in the VTS lane, 102 in shadow (`VTS_XS_SIGMA` line, 12:31Z).

Both builds that will run share the predicate and the store unchanged: `bf656884c` today and `cb572666b` from the Dec 25 release (checked: `market-hours.ts:105`, `:182`; `system-alerts.ts:474`, `:515-518`; `vts-runner.ts:230`).

| # | window (UTC) | predicted | refuted if |
|---|---|---|---|
| F1 | **Dec 24 18:00-19:10** (r2c, fixed before 18:00Z; covers Nov 27's 18:17 first mints and 18:26-18:56 drift) | a burst of ≥ 100 escalation or join lines, and a drift line ≥ 10,000 ms within 2 min of it | a burst ≥ 100 with max drift < 1 s; or no burst |
| F2 | Dec 25 14:53-15:00 | a mass mint (all open xStock VTS trades) and a drift ≥ 10 s; plausibly 60-120 s at today's file size | as F1 |
| F3 | Dec 28 ≈ 01:00-01:40, and **14:44-14:48** | decided-mark bursts and a drift ≥ 10 s, if rail rows from F1/F2 are still open | as F1 |
| F4 | Jan 1 14:53-15:00; Jan 4 ≈ 01:00-01:40 and **14:44-14:48** | as F2 and F3 | as F1 |

**r2 tightenings, written 2026-12-24 ~13:50Z, before F1 opens (Langston 1585644710662504592):**
- **Shape, not only size (r2c, written 2026-12-24 ~14:30Z, before F1 opens at 18:00Z; replaces the r2b 0.6-1.2 band and the 13:58Z 20% band, both refused by Langston 1585662435002683525: proportional bands are finer than the 1 s clock, and "burst" was undefined so segmentation after the data would decide the verdict).** Definitions fixed now: **burst** = a maximal run of in-process alert-file operations with no gap over 2 s, its span taken over the **time-ordered union of four in-process instruments: operation log lines (escalations, ends, joins), row `created_at` (mints), the `decided*` metadata epochs (marks) and `resolved_at` (resolves)** *(r2d, Langston 1585669402060259389 fix 1: he withdrew his own "not from `created_at`" — Nov 27 18:36 is 70 mints over 24.994 s against 25,563 ms with only 7 log lines and a 0.000 s longest log run, and the mark and resolve families log nothing per operation). `fired_at` stamps a whole batch with one time (368 rows at 14:57:26.161), so it counts operations and never supplies a span;* **drift block** = consecutive `tickNumber`s on `DRIFT_WARNING` lines; a gap in tick numbers starts a new block, and nothing is summed across blocks or calendar minutes. **Rule:** for each burst, `|span − Σdrift| ≤ bound`, where **Σdrift sums every drift block the burst overlaps and the bound counts all of their drift lines** (r2d fix 3b: Nov 30's mark and resolve runs join across a 1.549 s gap and cover ticks 216276 and 216278, so segmentation must not decide the verdict); **bound = 1.0 s × drift lines** when a millisecond instrument (`created_at`, `decided*`, `resolved_at`) supplies either end of the span, and **1.0 s × drift lines + 1.0 s** when both ends come from whole-second log lines (r2d fix 3a: the bound would otherwise sit below the log's own resolution). **Refuted by:** a large saturated in-process burst (≥ 100 operations) with drift near zero, or a drift block ≥ 10,000 ms with no in-process burst **on the four-instrument union** overlapping it (r2d fix 2: arm 2 was mine, not Langston's, and with log lines as the only span source it would have refuted on three historic episodes — Nov 27 18:36, Nov 27 14:45 tick 129908 and Nov 27 01:36 tick 82699; it is admissible only with the union). Basis: scored against all 20 historic cases, the residual bound passes 17 of 17 real bursts; the three it rejects are the mis-segmented minute buckets and the two-event 14:30-31 row (Langston 1585662435002683525). **Re-scored on the union (Langston 1585669402060259389, measured from `error__2026-11-2[78]`, `error__2026-12-01` and the live alert file): all ten ≥ 10 s blocks pass** — 44538-39 91.0 s vs 92.9 s mints (1,892/2,000); 82698-99 41.7 vs 42.9 marks+resolves (1,153/2,000); 129906 12.2 vs 12.5 marks (302/1,000); 129908 12.8 vs 12.6 resolves (202/1,000); 143019-20 and 143036 ≈ 864 and ≈ 50 on log lines; 143596 25.6 vs 25.0 mints (569/1,000); 144130-31 12.8 vs 12.7 mints (81/2,000); 216276 + 216278 21.5 vs 23.9 one burst, marks+resolves (2,418/3,000).
- **Dose first, and what no burst means (r2c, Langston 1585664627356991519 F-3; pre-committed before 18:00Z).** The F1 read opens by stating its dose: the count of `NO_TRIGGER_ESCALATION`, END and join lines and of in-process alert-file operations in 18:00-19:10Z, with the largest burst by the definition above. **Prior, measured by Langston at 14:17Z:** since 12-01 the error log holds 16,629 `DRIFT_WARNING` lines with a maximum of 2,821 ms, and the only minutes with 10+ mints are two out-of-process deploy minutes on Dec 7; `error.log` held 0 `NO_TRIGGER_ESCALATION` lines for 12-24 (recent daily volume 3-13). **So F1 is likely to see no burst.** **Pre-committed meaning:** no in-process burst of ≥ 100 operations in the window is recorded **NO-DOSE**. It refutes the *dose forecast* (that a half-day close produces a burst on today's rail state), not the freeze mechanism, and it is neither support nor refutation for the shape rule. The table's "or no burst" refutation arm applies to the dose forecast only. Zero escalations does not establish the count of open xStock VTS trades that F2 depends on (the database is held). **Window for any count:** Nov 27's 283 escalation lines are two minutes, 18:25 (125) and 18:26 (158); 18:27 has 0.
- **Per-write cost for any F1/F2 arithmetic is re-measured on the current file (F-4).** The 140-148 ms figures are from 3,754-4,253 rows; the live file is 5,769 rows, 11.17 MB. `alert-write-cost.mjs` is re-run against a copy of today's file before the read, writing to a 0600 path under the runner's home, not `/tmp` (#979).
- **Owed before the F1 read is graded (F-2, and the ~26 isolated 1.0-2.8 s drifts, disposition (1) fold):** re-run P-3 with span = the sum of inter-write intervals of 3 s or less; record whether the 10-14-write bursts join the rest, and price the isolated drifts against it (0-2 writes at 140-266 ms cannot make 1-2.8 s). If they survive, a citation that dissolves them or a named successor goes to Langston; no new row (Kyle's list).
- **r2e — the grade Langston re-derived, folded before F1 opens (written 2026-12-24 ~15:58Z; Langston 1585678408631844905, evidence staged at `/home/langston/inbox/B-XSTOCK-SCAN-STALLS/KD266_F1_LANGSTON_GRADE_2026-12-24.md`; grader `scripts/kd266/f1-grade.py` at `c671ce962`).** **PREVIOUSLY STATED:** each burst passes when `|span − Σdrift| ≤ 1.0 s × drift lines` (+1.0 s when both ends are whole-second log lines), over the union including `NO_TRIGGER_END` lines and every `resolved_at`; history 641 bursts, 142 pass / 75 fail; 11-30 14:45 bound 3,000. **NOW:** (1) `NO_TRIGGER_END` lines are dropped — a `console.warn` is not a whole-file write, so not a dose; END-only bursts were 2,752 of 3,008 (91.5%) and 381 of their 414 passes had span exactly 0.000 s. (2) The whole-second allowance is +1.0 s when **either** end is a log line: truncation moves a log time earlier, so a log start inflates the span and a log end deflates it. (3) A resolve counts only when `resolved_by_transport` = `engine` (`system-alerts.ts:161`); `cli` and `timer-script` run in another process and cannot block the app's event loop (2,000 such resolves in the file). This dissolves the one burst-with-no-stall Langston found, 12-01 09:35:53.021 (27 resolves over 19.147 s, zero drift lines): all 27 are `cli`, by `cc-infra`. (4) With no window the grader keeps only ops inside each supplied file's own time coverage. (5) **The per-burst bound is printed for reference and does not decide.** The result is the residual distribution: on all 31 archives, 50 bursts ≥ 10 ops, 50 with drift, residual min 19 / median 985 / p90 1,898 / max 2,418 ms over spans 1.344-92.994 s; 0 bursts with no stall; 0 arm-2 blocks. The 11-30 14:45 overlap is two lines, bound 2,000, residual 2,418 (Langston retracted his 3,000). **F1's registered reading (18:00-19:10Z):** dose first, as above. **Refuted by** either arm: (a) an in-process burst of ≥ 10 writes whose estimated sync time (writes × the F-4 per-write cost, scaled to the file's row count at the time) is at least half its span, with **no** drift line in `[start, end + 2 s]`; or (b) a drift block ≥ 10,000 ms with no overlapping in-process burst. **Fits** when every burst with drift has a residual ≤ 3.0 s — the 2.0 s join gap the burst rule admits plus the 1.0 s log truncation, a span-independent allowance; it is wider than every historic residual, so it is a fit check, not a test that history could fail. A residual over 3.0 s is recorded as **does not fit** and goes to Langston with the burst; it is not a refutation on its own. NO-DOSE keeps its pre-committed meaning. **REASON:** Langston's re-derivation (above); a per-line bound gives 8% tolerance at 23.9 s and 58% at 1.7 s, so its pass/fail split reported line count, not fit. **F-4 is the ratchet:** at today's 233-244 ms per write, the 11-30 14:45 burst (121 writes) would be 28.2-29.5 s of sync work against the 23.894 s measured then at 140-148 ms; the dose grows with the file.
- **r2f — Langston's gate on r2e: three legs stand, the fit leg is fixed (written 2026-12-24 ~16:15Z, before F1 opens at 18:00Z; Langston `1585688754092245035`; grader `scripts/kd266/f1-grade.py` at the commit carrying this bullet).** (1) **PREVIOUSLY STATED:** "Fits when every burst with drift has a residual ≤ 3.0 s." **NOW:** a burst whose span is ≤ 3.0 s, or whose F-4 estimated sync is under 3.0 s, is **not graded on the residual**: it is graded against the estimate with one tick of quantisation — `Σdrift ≥ estimated sync − 1.0 s` prints **matches-estimate**, otherwise **does-not-fit**, which goes to Langston with the burst. **"fits" is never printed for a span ≤ 3.0 s.** Every other burst with drift is **fits** at residual ≤ 3.0 s, else **does-not-fit**. A CONTIG burst with no drift line prints **REFUTES-arm-a**. **REASON:** `|span − Σdrift| ≤ 3.0 s` holds whenever `Σdrift ≤ span + 3.0 s`, so every burst of span ≤ 3.0 s fit whatever its drift, zero included; one 100 ms line also defeats arm (a). A 10-write burst over 2.5 s with one 120 ms line would have been published as a fit while F-4 predicts 2.33-2.44 s of sync. The hole was in the history: the three shortest of the 50 bursts (from span 1.344 s) passed with residuals at 48-83% of span. (2) **PREVIOUSLY STATED:** "2,000 such resolves in the file" (r2e item 3). **NOW:** 2,794 — `cli` 2,790 + `timer-script` 4 (Langston, live file 15:55Z). **REASON:** r2e rounded. The grader now prints the whole-file count beside the count after its category filter. (3) **Reachability, stated before the read:** on the in-process union, the 18:00-19:10Z slot held 2-8 ops a day on 12-17 → 12-23 and the largest any-70-minute count since 12-10 is 42 (12-11 21:17Z) (Langston's count). **NO-DOSE is the expected outcome** and keeps its pre-committed meaning. **Arm (b) cannot be exercised**: 0 drift blocks ≥ 10 s since 11-30, largest 2,821 ms since 12-01; a clean F1 is **not** reported as having survived arm (b). (4) **One boot:** the read names the restart count and `BUILD_SHA` covering 18:00-19:10Z and asserts a single boot across it (process start before 18:00:00Z and the restart count unchanged at read time). A restart resets `tickNumber`, which the drift-block definition uses, and writes rows from outside the app; a boot inside the window splits the read at the boot and is reported so. No new `DEPLOY_WINDOWS` row: 17 open rows already refuse every deploy today, and KD-268 bars new rows from 20:00Z. (5) **Burst membership, engine-only against all resolves (Langston item 5):** on all 31 archives at staging grader sha256 `c98ebee8…`, the engine-only run finds **50** bursts ≥ 10 ops and the run with `cli`/`timer-script` resolves restored (`--include-outproc`) finds **51**; **all 50 engine-only bursts are identical in start time and op count**, and the one extra is 12-01 09:35:53.021 (27 `cli` resolves, 19.147 s, no drift). So the transport filter moves exactly one burst, and the 972 → 985 median difference is not produced by it: both runs give min 19 / median 985 / p90 1,898 / max 2,418 ms. Under r2f the 50 grade **24 fits · 24 matches-estimate · 2 does-not-fit**; the two are 11-27 19:12:31.801 (10 ops, span 1.736 s, estimate 1.88 s, drift 296 ms) and 11-27 20:41:31.928 (12 ops, span 1.831 s, estimate 1.91 s, drift 748 ms) — each logged less drift than the estimate minus one tick. They go to Langston with this bullet; they are history, not F1, and neither refutes.
- **Writer, every burst.** Each burst's rows are classed in-process (the app: rail, venue-quiet, active engine, pool) or out-of-process (CLI, deploy tooling, checker), from the row's title and `source`/`metadata`. **Only in-process rows count toward a prediction.** An out-of-process burst with no drift inside a window (for example a deploy or the KD-262 sweep) is recorded as a control, not as a refutation.
- **Writes, all kinds.** Mints, decided marks, joins and resolves all count as alert-file writes (PM 1585648035155808422).

- **Reading:** from the error log, after the KD-262 hold (Dec 28 14:45Z), unless PM rules that a log read of the engine clock is not an xStock read. The error log keeps 30 days, so nothing is lost by waiting.
- **Three consequences, each with its owner:**
  1. **The Dec 25 release (KD-268).** F2 lands about five hours after the release. **It must not be read as a release regression:** the same freeze is predicted on either build. Owner: whoever reads the release; I will tell PM.
  2. **The KD-183 drill (mine).** F3 and F4 put a ≈ 20 s freeze at 14:45Z **inside the 14:35-15:25Z band** on Dec 28 and Jan 4, two of the three drill dates. §5.13 has no arm for it. This is a **separate one-gate question to Langston**, not folded here.
  3. **Paper trading.** During a freeze every timer waits, including crypto exit checks. In November this lasted up to 91 s and nothing was lost that we know of. The KD-266 hold (C-K1) means no code before 124b lands.

## 4. TIMEOUT LEG (OBJ-4) — starts as outcome (2)

### 4.1 What the race really does (`scanner.ts` at `bf656884c`)

- `SCAN_TIMEOUT_MS = 25000`, `Promise.race`. On timeout it logs `[B79.0a][SCAN_TIMEOUT]` and force-resets `isScanning`. **The losing `runCycle` keeps running:** it either errors (`[B79.0a][SCAN_CYCLE_ERROR] tick=N:` in error.log) or finishes late (`SCAN_CYCLE_DONE … db_roundtrip_ms=`, `:1137`, in out.log), and its `finally` resets the flag again.
- ⇒ **`#99b (RUNNING_ISSUES:937)`'s *"skips, no scan results emitted"* is half true.** It holds for the 33 statement-cancel cases and is false for the late finishes.

### 4.2 The 43, classified (re-derived 2026-12-24, all `error__*` + live + `out__*`, match on `tick=N[: ]`, with a control)

| outcome | count | evidence |
|---|---|---|
| ended in `SCAN_CYCLE_ERROR … canceling statement due to statement timeout` | **33** | Postgres cancelled a statement. `server/db.ts:81`: `POOL_STATEMENT_TIMEOUT_MS = 25_000`, **equal to the scan budget**. |
| finished late | **2** | Dec 22 23:59:39, tick 1346910, duration 30,337 ms, db 29,727; Dec 23 16:02:34, tick 1404390, 26,882 / 26,394 |
| no out-log reach (before Dec 17) | **8** | unknown, stated |

- **Overlap, measured on the two late finishes.** The next cycles ran normally: tick 1346940, db 6,105 ms at 23:59:51; tick 1404420, db 2,379 ms at 16:02:42. Any overlap was at most ≈ 0.3 s, in the first case. No pile-up.
- **Pool, at the Dec 22-23 timeout minutes** (`[B-DB-POOL-GUARD][POOL_MINUTE_V2]`):

  | minute | wait > 1 s | wait > 5 s | hold > 10 s |
  |---|---|---|---|
  | 12-23 00:00:24 | 35 | 0 | 3 |
  | 10:28:27 | 7 | 0 | 2 |
  | 10:29:27 | 0 | 0 | 4 |
  | 10:44:27 | 0 | 0 | 1 |
  | 10:45:27 | 210 | 0 | 4 |
  | 16:03:28 | 67 | 0 | 2 |

  **No wait exceeded 5 s, but connections held over 10 s appear in the minute after each timeout.** That fits a slow statement, not pool starvation.
- **Which statement is cancelled is NOT established.** `db_roundtrip_ms` spans the OHLC batch read and the ticker query (§0 item 1). `#1037` am.8 names the ticker read, ruled RULED ON REPORTED FACT, and is re-derived after the database reopens (§6).
- **Clusters (leads only):** 06:39-06:52Z (Nov 24, 25, 26; Dec 1, 2); around 00:00Z (Dec 4, 10, 11, 22); Dec 3 bursts; Dec 23 10:28-10:44. There is no host cron at 06:45. The database is managed, so its side is read after the reopen.
- **Disposition of `#99b (RUNNING_ISSUES:937)`:** its 2026-05-17 fold names a home that no longer exists ("xStock calibration"). **Re-homed on this batch** (disposition 1), with its claim corrected per §4.1.

### 4.3 P-6, offline part (December 26, ANALYST Claude) — am.8 re-read at the code, and the pre-registered read that names the statement

**PM Claude's instruction, 10:4xZ December 26:** re-derive `#1037` am.8, name the statement Postgres cancels in the 33 of 43, then write the timeout options paper, starting from code and evidence already held. No code change (KD-266). All cites below are at the serving build `bf656884c`.

**(1) am.8 names the statement that WAITS for a connection. That statement is not the scanner's ticker read.**
- The pool-waits alert reports `max_wait_site`. The instrument records the wait and the site from the same checkout: `waitMs = handedAt − requestAt`, then `maxWaitSite = site` (`db-pool-instrument.ts:249-258`, site from `:242`).
- A checkout through `pool.query` has no application frame, so its site is the statement fingerprint, `sql:<first word>:<first FROM table>` (`fingerprintSql`, `:83-91`).
- The scanner's ticker read begins `SELECT DISTINCT ON` (`scanner.ts:636-650`), so it fingerprints `sql:select:xstock_spot_ticker_snap`. It cannot produce am.8's `sql:with:xstock_spot_ticker_snap`.
- At `bf656884c`, exactly five statements fingerprint to `sql:with:xstock_spot_ticker_snap`. I found them by applying the instrument's own rule to every template literal in the 23 non-test files that name the table:
  - the price-liveness read `price-liveness.ts:141`, called by the active engine (import `active-execution-engine.ts:378`);
  - the σ reads `sigma-rate.ts:87` and `:155`, called through the σ cache by the active engine (`:420`) and the VTS runner (`vts-runner.ts:107`);
  - `b-xstock-freshness-monitor.ts:139` and `:170`, a script that runs in its own process.

⇒ **am.8's 409 of 425 say that the active engine's and VTS's ticker-table reads are the ones left waiting.** They say nothing about which statement runs for 25 s, and am.8's line *"the read is `scanner.ts:643`"* is the wrong object. am.8's daily counts are not affected. They are re-read in step (3).
- **Disposition: folded into this batch** (1). The correction is recorded on the ledger as `#1037` am.9, in this commit.

**(2) Which statements can end a cycle in `SCAN_CYCLE_ERROR … statement timeout`.** The pool's statement timeout is 25 s (`db.ts:81`). It is checked per statement, so the cancelled statement ran 25 s by itself. Its error has to reach `runCycle`'s catch (`scanner.ts:1161`) without an inner catch. Inside `runCycle` (`:483-1165`) that leaves:

| Candidate | Site | Fingerprint |
| --- | --- | --- |
| 15-min snapshot read (cache miss) | `xstock-ohlc-cache.ts:723` | `sql:with:xstock_spot_ohlc_15m_snapshot` |
| live 1-min aggregation (cache miss) | `ohlc-aggregator.ts:242` | `sql:with:xstock_spot_ohlc_1m` |
| ticker read | `scanner.ts:636` | `sql:select:xstock_spot_ticker_snap` |
| filter configs, the DBS constants, the per-pair VTS evaluation | `scanner.ts:761`, `:807`, `:947` | various |

The depth read (`:697`) and the history-bars constant (`:770`) have their own catch blocks, so they are excluded. The snapshot write-back is fire-and-forget and logs its own error.

**(3) The read that names it, registered before any line is opened** (staging, after 12:00Z today, small reads only, finished by 20:00Z, one line on Discord first; PM's window).
- **Population.** Every `[B79.0a][SCAN_CYCLE_ERROR]` line that carries `canceling statement due to statement timeout`, in `error.log` and its archives. The reach is about 30 days under `rotate 30`, read from the files' first lines. Cases older than the reach are counted as out of reach, not as absent.
- **Instrument A, the holder.** For each case, take the first `dawntrader_main` `[B-DB-POOL-GUARD][POOL_MINUTE_V2]` line after the error. A hold is recorded when the connection is released, which is at the cancel. Read `max_hold_ms`, `max_hold_site` and `slow_hold_sql`.
  - A case is **named** when `max_hold_ms` is between 24,500 and 26,500 and the site is one of the fingerprints in (2).
  - **Verdict:** if every named case carries one fingerprint, that is the cancelled statement. If they are mixed, I report each fingerprint with its count. Cases with no hold of about 25 s are reported as unnamed.
- **Instrument B, the offset.** The gap from the same tick's `[B79.0a][SCAN_TIMEOUT]` (cycle start + 25 s) to the error is when the cancelled statement started. About 0 means the first statement in the cycle. This is reported beside each case at the logs' second resolution.
- **Controls.**
  - Positive: the same minute lines, over the same reach, must show holds of 24,500 ms or more labelled with a `sql:` fingerprint somewhere. If none exist, the instrument cannot see this event and the read is void.
  - Negative: the share of those long holds that fall in minutes with no scan error, by fingerprint.
  - am.8's counts are re-read from the whole alert file: distinct ids by creation day, with the `max_wait_site` distribution.
- **What this cannot see.** A statement cancelled by the 30 s client timeout instead of the server's. A minute in which a longer hold from another caller hides the scanner's (that minute is reported as masked). A case whose minute line was never written, for example across a restart.

**Then the options paper**, from what the read finds. Its candidates are already in P-6: an index or a narrower read, moving the OHLC read out of the timed span, and a statement budget below the scan budget. **Raising the 25 s budget is not a default.**

### 4.4 P-6, the read (December 26, 12:05-12:40Z, ANALYST Claude) — the cancelled statement is the 15-minute snapshot read

Run as registered in §4.3 (3). Staging, `nice -n 19 ionice -c3`, error stream only, no out.log; database reads through `dt-sql` only. Cites at `bf656884c`.

**Reach.** 31 files: the 30 `error__*` archives plus the live `error.log`. Content runs from Nov 26 00:00:08Z to Dec 26 12:05:42Z (read from each file's first line; the file named D+1 holds day D). Inside it: **37** `[B79.0a][SCAN_TIMEOUT]` lines and **27** `SCAN_CYCLE_ERROR … canceling statement due to statement timeout`. §4.2's 43 and 33 included Nov 24-25, whose archives have since rotated out: 43 − 37 = 6 and 33 − 27 = 6, so the six out-of-reach timeouts were all cancels. They are counted out of reach, not absent. The 10 in-reach timeouts with no cancel match §4.2's 2 late finishes + 8 unknown.

**Instrument A (the holder).** Every one of the 27 cases has a `dawntrader_main` `POOL_MINUTE_V2` line within 70 s, with `max_hold_ms` between 25,025 and 25,117 (inside the 24,500-26,500 band). The 27 cases fall in 25 distinct minute lines: twice, two cycles 30 s apart were cancelled inside one minute, and the line records the longest hold.
- **26 of 27** name `sql:with:xstock_spot_ohlc_15m_snapshot` as `max_hold_site`.
- **1 of 27** (Dec 4 00:06:04Z, tick 7170) names `sql:select:xstock_spot_ticker_snap` at 25,071 ms, with the 15-minute read at 25,040 ms in the same line. Reported as **masked**: two statements reached the bound that minute.
- The 15-minute read appears at 25,0xx ms in `slow_hold_sql` in **27 of 27**.

**Instrument B (the offset).** SCAN_TIMEOUT → error is **0 s in 26 cases and 1 s in 1** (Dec 1 20:52:37Z), at the logs' one-second resolution. The cancelled statement started when the cycle started, so it is the cycle's first database statement. In `runCycle` the first awaited database work is `getOHLCDataBatch(symbolList, 15)` (`scanner.ts:595`); on a cache miss its first statement is the snapshot read (`xstock-ohlc-cache.ts:343` → `readSnapshotBars`, the statement at `:723`).

**Controls.**
- **Positive:** across the reach, 48 holds of 24,500 ms or more carry a `sql:` label, on 12 fingerprints. The instrument can see this event; the read is not void.
- **Negative, by fingerprint:** the 15-minute read held ≥ 24.5 s **25 times, all 25 in scan-error minutes, none outside**. The scanner-shaped ticker select held ≥ 24.5 s 7 times: 5 in error minutes (each beside a 25 s snapshot hold) and 2 outside. No other fingerprint reached 24.5 s in an error minute.
- **How to read those two counts (Langston 1586371665590222859, folded r2).** Two censoring properties of the instrument (`db-pool-instrument.ts:256-267`): `siteMaxHold` keeps **one maximum per site per minute**, so "25 times" is **25 minutes**, not 25 holds; and `slow_hold_sql` prints only the **top 3** `sql:` sites a minute (`SITES_PER_KIND = 3`), so a hold of 24.5 s or more sitting behind three longer `sql:` holds is invisible. In these data no error minute held more than two statements at the bound, so it is unlikely to have bitten, but it is unmeasured. And "all 25 in scan-error minutes" is **close to entailed**, not independent corroboration: any statement reaching 25 s is cancelled, and a cancelled 15-minute read inside `runCycle` always raises `SCAN_CYCLE_ERROR`. The slice that carries is "none outside": a cancel of this read from a caller outside `runCycle` would land in a minute with no scan error, and there are none. That is a scoping result: no other caller of this read is hitting the bound.

**Verdict:** the statement Postgres cancels is the **15-minute snapshot read, `xstock-ohlc-cache.ts:723`** — named outright in 26 of 27 in-reach cases and present at the bound in the 27th. It is not the ticker read.

**What the read is, measured (via `dt-sql`, 12:2xZ).**
- `pg_stat_statements` (since its reset 2026-03-30), the largest entry for this read: 143,712 calls, mean 1,096 ms, sd 1,641 ms, max 31,736 ms (the max predates the 25 s bound of 2026-11-07, `db.ts:70-94`). It returns 17,127 rows a call and touches about 120,500 buffer pages a call.
- The table: about 425,871 rows (planner estimate) on 497 symbols, **857 rows per symbol on average (max 1,900, min 119)**; AAPL's rows run from Nov 26 00:00Z to Dec 24 21:45Z. Heap 292 MB, indexes 308 MB.
- `EXPLAIN (ANALYZE, BUFFERS)` on 75 symbols (the first 75 alphabetically, today's rows, read-only): the current read scans **70,827 rows to return 18,000**, touching 56,625 pages (5,898 from disk), **1,832 ms cold**; run again warm, 52,956 pages, 101 ms. The same result written as a per-symbol "newest 240" read (`LATERAL … ORDER BY bucket_ts DESC LIMIT 240` on the primary key) reads 18,000 rows and touches **13,652 pages, 48 ms**. It ran after the cold run, so its time is flattered; **the page count does not depend on order, and that is the comparison that carries: about 3.9 times fewer pages.**

**Why the read is that large (provenance, rule 24.0).** The read came in with `d9031fe8d` (2026-05-18, *"B-NEW-34b: xStock 60-min snapshot architecture"*); the 15-minute path copied it on 2026-06-03 (B.4). Its sizing comment says the table *"holds up to ~240 buckets/symbol"* (`xstock-ohlc-cache.ts:122`), and its read comment says the index serves the ordering with *"no sort step"* (`:719`). The second is true: the plan has no sort under the window. But a window function still reads **every** row of each symbol; the `rn <= 240` condition only stops the output. Since `B-XSTOCK-SNAPSHOT-RETENTION` (`a1e460031`, 2026-11-11) the table keeps 30 complete UTC days per symbol, so the read now touches about 3.6 times the rows it keeps (857 / 240). Whether the table ever held only ~240 per symbol is **INFERRED-FROM-CODE**, not established. Rule 24 outcome: **(3), a design that no longer fits the table it reads** — not a defect in the code as written.

**What this does not establish.** Why a read that averages about 1 s sometimes runs 25 s. The cases cluster (14 of 27 on Dec 3; 06:39-06:52Z; around 00:00Z), and in the same minutes other statements also run long (the 1-minute aggregation 6-22 s, bounded transactions 15-22 s, a cron job lock), which points to slow database episodes. The snapshot read is the statement that crosses 25 s because it is the largest read in the cycle and runs first. The episodes' cause is not read here; the managed database's own side is not visible to us.

**am.8 re-read (whole alert file, distinct ids titled *Database connection waits on dawntrader_main*).** am.8's counts reproduce for every day it printed (11-30 17, 12-01 21, 12-02 18, 12-19 53, 12-20 42, 12-21 44, 12-22 30). Now 514 ids, 495 naming `sql:with:xstock_spot_ticker_snap`; later days 12-23 38, 12-24 27, 12-25 13, 12-26 20 (to about 12:30Z). **The Dec 19 rise in waits has no matching rise in scan cancels** (after Dec 17 only Dec 23 has cancels, 3), so they are two symptoms. The waits stay with row 119 under am.8's disposition.

**Then:** the timeout options paper, `B_XSTOCK_SCAN_STALLS_TIMEOUT_OPTIONS_PAPER.md`.

### 4.5 Why neither problem raised an alert, and the alarm for each (PM 2026-12-27 10:52Z; KD-226's Step-1 debt; disposition 1)

**Why nobody was told: all three instruments are log lines, and each was built before, or deliberately outside, the alert queue.** Read at `origin/migration/aws-supabase`, with each introducing commit read:
| instrument | where | built | why it never alerted |
|---|---|---|---|
| scan timeout | `scanner.ts:315-322` (`[B79.0a][SCAN_TIMEOUT]`, `console.error`) | `73ff21052`, 2026-05-12: a crash guard copied from FX5 because hung scans wedged the scanner; its message says the line is *"for visibility"* | **The system-alerts queue did not exist yet** — it arrived five days later (`6a70b45c4`, B-NEW-40, 2026-05-17). The same day `#99b` recorded the timeout as *"doesn't crash"* and folded it into an xStock calibration phase that never touched the scanner (§4.2). **No alarm was ever designed, so none was ever retrofitted.** |
| clock drift | `central-clock.ts:118` (`[CentralClock][DRIFT_WARNING]`, `console.warn`, per tick over 100 ms) and `:123` (`[HEALTH]` average every 60 ticks) | `0a64e89c2`, 2025-12-18 (Replit era), five months before the queue | **At 100 ms it fires about 19,600 times in 30 days (P-3's 19,606, Nov 24 → Dec 24), so the raw line cannot be an alarm, and nothing aggregates it.** |
| loop stall | `scan-stall-instrument.ts:165` (`[4.6B][STALL]`, gaps over 150 ms) | B-4.6-B, 2026-06-12 | **Diagnostic by its own header** (`:162`: *"remove or quiet once the residual source is identified"*). |

**And the watchdog that does page cannot see either.** The out-of-process liveness watchdog runs every 5 minutes (`staging-liveness-watchdog.mjs:5`) and needs two failing ticks in a row (`:48`, `DEBOUNCE_TICKS = 2`). It checks that the app answers, that PM2 shows it online, the engine-running flag, the disk and the archive job. **A freeze shorter than about ten minutes cannot trip it — the longest measured was about 91 s (scope §2.2) — and a timed-out scan leaves every one of those checks green.** Rule 24 outcome for this gap: **(2) working as designed but unaddressed** — each piece does what it was built for; nobody decided how engine health should reach a person.

**THE TWO ALARMS — proposed here, settled with Langston in this batch, no code until Kyle approves the fixes:**
- **A-T, scan timeouts.** A rolling in-memory count of `SCAN_TIMEOUT` per process. **Raise when 3 land within any 60 minutes**; one alert per episode, owner CC-C, severity warning, dedupe key `xstock-scan-timeout-burst`; it resolves itself after 24 hours with none. **Against the record (scope §2.3, 43 lines on 13 days):** it would have fired on the Dec 3 bursts (16 that day), Dec 10 (6), the Dec 23 10:28-10:44 run (4) and the 06:39-06:52Z cluster days that had 3 — **roughly 5-7 days a month, never for a lone timeout.** ⚠️ The per-window count still needs the 43 timestamps read against the 60-minute rule; that is a log read (§6, a staging slot), so the day list above is from day totals and clusters, not yet from the rule itself.
- **A-F, engine freezes.** Raised from the clock tick itself: **one tick whose drift is 10 s or more** (KD-226's own definition of a freeze). Owner CC-C, severity warning, dedupe key `engine-loop-freeze`; resolves itself after 24 hours with none. **Against the record:** six episodes on three days (Nov 26, 27, 30); since Nov 30, none of 3 s or more.
- **⛔ A-F MUST NOT ADD TO THE BURST THAT CAUSES THE FREEZE (§2: the freezes are alert-file writes).** Three properties, each with a test: (1) **it writes after the freeze, never during** — drift is only known at the first tick after the loop unblocks, so the write lands once the burst has ended; (2) **an in-memory latch** — once raised, the process makes no further alert call for that key until it resolves or restarts, because even a deduplicated `addAlert` reads and parses the whole file under the lock (§2.1) and would cost 140-300 ms per call at today's size; (3) **one write per episode** — the 3-10 s drift lines inside the same episode do nothing. A-T uses the same latch. **Both together add at most two writes in a bad hour, against bursts of 15-200.**
- **Not an alarm on the raw lines:** the 100 ms drift warning and the 150 ms stall line stay log-only (noise at their thresholds); the alarm reads the same tick, at its own threshold.
- **Edge-finding method: not applicable** — these alert a person and change no trading number (KD-216's carve-out is not needed; nothing the SQE, the RTB pool, sizing or exits use moves).

## 5. ARCHITECTURAL READ — gaps found (Step 10 fixes them)

| gap | where | fix at Step 10 |
|---|---|---|
| clock subscribers: three in the System Manual, five in the map | System Manual §2 | written from OBJ-2's own enumeration (§7) |
| neither document says what a freeze does to the system, or what the scan timeout does to a running cycle | both | §2.1 and §4.1 |
| **the alert file is not described as a shared synchronous resource whose per-write cost grows with its size** | System Impact Map system-alerts entry | blast radius: every writer blocks the event loop for one full read-and-rewrite (196-318 ms today). **And a burst can silence other alerts:** a contending writer retries `LOCK_RETRY_MAX` 50 × `LOCK_RETRY_DELAY_MS` 100 ms, about 5 s, then throws (`:434` at `5ecd7ee24`), and the Nov 26 burst held the file for 92 s. Latent, not observed: zero `failed to acquire lock` lines Nov 26-27, with the module's output shown reachable by the one `stale lock detected` line in `error__2026-12-01`. The thing that would report the freeze is the thing the freeze can disable (Langston correction 4). |
| the `vts-rail` entry does not say its writes are per trade, or that a holiday makes them all-at-once | System Impact Map `vts-rail` entry | add |
| `bridge/canonical/` has no coverage of the alert file or the VTS rail | — | record only; it postdates the corpus |

## 6. READS THAT WAIT FOR THE DATABASE (PM's word), in order

*(r2: PM reopened the database to CC-C 13:06-13:14Z; results per item. `dt-sql` as `dt_reader`, one statement at a time.)*
1. Warm-storage crypto archive months Jul-Oct (OBJ-1, S6 extended); whether the crypto archiver shares the Node process. **Listing DONE:** `data_archive_manifest`, tier warm, state active: `crypto_spot_ohlc_1m` 7 objects 2026-04-28 → 10-31 (23.7M rows), `crypto_spot_ticker_snap` 36 objects 04-30 → 10-31 (54.7M rows), `crypto_perp_ohlc_1m` and `crypto_perp_ticker_snap` 98 objects each 08-18 → 11-23. **Still owed:** reading an object's contents for the Jul-Oct months, and the same-process question, which is a code read, not a database read.
2. `#1037` am.8 re-derived: the pool-wait rows per timeout day, and which statement each names. **Read from the alert file, not the database** (`system-alerts.jsonl`, dedupe prefix `db-pool-wait:dawntrader_main`, 470 rows; 457 name `sql:with:xstock_spot_ticker_snap` as `maxWaitSite`). **Waits over 5 s occurred only on Nov 26 (18, max 75,336 ms), Nov 27 (179, max 42,899 ms) and Nov 30 (161, max 11,512 ms), the freeze days;** every later day has none, with daily maxima of 1-3.8 s. Nov 26's 75.3 s matches its 74.5 s freeze. **So the long pool waits look like an effect of the freeze** (a frozen loop cannot release connections), not a second cause. That is a lead for P-6, not a verdict.
3. Database-side activity at the 06:45Z and 00:00Z clusters, if the managed database exposes it. **Partly:** `pg_stat_statements` 1.11 is installed (schema `extensions`) and readable by `dt_reader`, but it is **cumulative since 2026-03-30 15:53:47Z**, so a window can be read only by taking a snapshot before and after it. The xStock ticker `WITH` query shows 28.9M calls, mean 0.5 ms, max 15.2 s, a lifetime figure that cannot be placed in a window. **Owed:** bracketing snapshots around one 06:45Z and one 00:00Z cluster, on PM's next database window.
4. *(r2: dropped; Nov 26 03:02 is explained, §2.2b.)*

**No longer needs the database:** the alert-file size history (reconstructed from row `created_at`, §2.3). The code diff of the alert store across `e3a96a812` → `8f97c294e` → `dffd30c0e` is a git read, done in §3.

## 7. ENTRY-POINT CENSUS (OBJ-2) AND THE AUDIT AIDS RUN

**Entry points enumerated first, repo-wide:**
- **Engine clock subscribers: five.** `scanner.ts`, `tcl_watchdog.ts`, `fx5-scanner.ts`, `rtb-refresh-service.ts`, `market-events.ts` (`centralClock.subscribe(` sites at the ref).
- **Other schedulers:** 109/113 `setInterval` lines and 20 cron lines in `server/` (scope Step 1 count, unchanged).
- **The alert file has more than one writer path, so this is stated explicitly:** `addAlert` has 165 type-aware uses in 59 files. Writers outside the app process (the CLI, the governance checker, the liveness watchdog) are listed in the map's writer census. Its lock is the mutual-exclusion mechanism, and §2.1 shows the lock serialises but does not yield.

**AUDIT AIDS RUN** (working tree `b6c401135`, clean except the untracked `.claude/launch.json`):

| aid | command | header | hits |
|---|---|---|---|
| census | `node scripts/crew-tooling/census.mjs --symbol mergeAlertMetadata --file server/services/system-alerts.ts` | `CENSUS mergeAlertMetadata at b6c401135 (working tree)` | 9 uses in 7 files. Reached: `db-pool-alerts`, active execution engine, `paper-no-trigger-clear`, `xstock-bar-availability`, `system-alerts`, `vts-rail-reporting` (the rail, followed in §2). r1 said the others "are bounded per event, not per trade, and are not part of the burst". **r2: that is refuted for the per-symbol families:** the venue-quiet duration sweep (`venue-quiet-alerting.ts:377`, one awaited `addAlert` per position) and the active engine's "mark older than ceiling" row (`active-execution-engine.ts:514`) arrive all at once for the same reason the rail does (§2.2b). One test is not reached. 0 entry points. |
| census | `… --symbol addAlert --file server/services/system-alerts.ts` | `CENSUS addAlert at b6c401135 (working tree)` | 165 uses in 59 files; 38 reached. Only the rail fires per trade in one pass (followed). The rest are per event, noted as the blast radius in §5 and not followed one by one. 21 are hand-run scripts or tests. |
| census | `… --symbol markDecided --file server/services/vts-rail-reporting.ts` | `CENSUS markDecided at b6c401135 (working tree)` | 13 uses in 3 files; caller `vts-runner.ts` (followed, `:4103`) |
| census | `… --symbol isXstockRailPagingTime --file server/asset_classes/xstock_spot/market-hours.ts` | `CENSUS isXstockRailPagingTime at b6c401135 (working tree)` | 18 uses in 4 files: `vts-runner`, `vts-rail-reporting` (followed); `trailing-exit-controller` imports the module (not this predicate's caller path for the rail; noted) |
| code search | not run | — | census covered the same symbols; recorded as not run |
| history | `node scripts/crew-tooling/history.mjs <file> --ref origin/migration/aws-supabase` for `scanner.ts` and `central-clock.ts` at Step 1 | scope §3 | the alert store, the rail and `market-hours.ts` are cited from their introducing commits (§2.5); **history runs for those three are owed at Step 3** |

**Census "cannot see" lines, quoted from every run:** raw SQL strings · string-keyed access · computed `import()`/`require()` · *"JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files … scripts/ holds most of the JavaScript"* · TypeScript outside both tsconfig includes · routes reached by HTTP string · systemd units and cron on a host · entry points not using `.start`/`setInterval`/`cron.schedule`/… (*"setTimeout chains, event listeners, queue consumers"*). **⚠️ The `scripts/` exclusion matters here:** the alert CLI (`scripts/system-alerts.ts`) and the governance checker write the same file from outside the TypeScript program. They are covered by the map's writer census, not by these runs.

**The eight blind-spot lines:**
1. **Two value lists agreeing:** N/A. No enum or list is compared.
2. **Literal copies of a list:** the paging window (09:45-16:00 ET) has a sibling in the session clock `getXstockSession`. Compared by hand: one predicate per meaning (`market-hours.ts:100-104`). No copy found.
3. **Properties and fields:** `metadata.members` and the decided marks are fields and invisible to the symbol census. Followed by hand through `vts-rail-reporting.ts:125-150`.
4. **Sibling producers of one label or panel:** the escalation line has two producers, the per-trade crossing (`vts-runner.ts:4112`) and the minute sweep's own-key page. Both are named in §2.2; the sweep is a hypothesis.
5. **What a site means:** a decided-mark count from today's file is a floor (tombstoned members), stated in §2.2. A minted-row count by `created_at` counts mints, not joins, stated.
6. **Error paths:** `addAlert failed` (`vts-runner.ts:4136`): no `DECIDED_MARK_FAILED` or lock failure lines in the Nov 26/27/30 logs (reader). One "stale lock detected" line on Nov 30, not timestamped. Owed at Step 3.
7. **A library's own behaviour:** Node's same-duration timer batching, which the whole contended-lock argument rests on, **is measured by replay (b), not assumed.**
8. **Files outside the TypeScript programs (`scripts/`):** the alert CLI and the governance checker write the alert file (above). Neither ran in a burst at the episode minutes. That is not established for the governance checker; owed at Step 3.

## 8. IMPLEMENTATION PLAN (each item points back at its finding)

| # | item | from | objective | when |
|---|---|---|---|---|
| P-1 | Read F1-F4 against their pre-registered criteria; record each as seen, refuted or no-burst | §3 | OBJ-3 | after the KD-262 hold, or sooner if PM rules |
| P-2 | **Mechanism test in code:** a unit test replaying N whole-file writes against a timer clock (replay (b)), committed with the fix so the fix is mutation-proved against it | §2.3 | OBJ-3/OBJ-5 | Step 3 |
| P-3 | **r2, upgraded, and RUN 2026-12-24 ~14:00Z** (`scripts/kd266/burst-drift-join.py`, staging, `nice`/`ionice`): 19,606 `DRIFT_WARNING` lines 2026-11-24 00:01Z → 12-24 13:54Z, joined to in-process writes (mints, `decidedAtMs`, engine-transport resolves; final row state only). **Forward:** 38 of 38 in-process bursts of 10+ writes carry drift; ratio 0.35-1.13 (median 0.83); 26 bursts of 15+ writes 0.61-1.02 (median 0.85). **Controls:** 6 out-of-process bursts (12-27 writes), max drift 260 ms. **Reverse:** 99 drifts of 1 s or more, 52 outside any 10+ burst window; the two over 10 s (Nov 27 18:26:14, 42,035 ms; 18:26:56, 24,950 ms) fall in the join-heavy minute (§2.2: 283 ESCALATION lines against 5 mints; 283 × 148 ms ≈ 41.9 s, a hypothesis, since joins are invisible to this instrument); the rest are about 26 isolated 1.0-2.8 s drifts with 0-2 writes nearby, a smaller separate cause, outside this batch's freeze class. **Cannot see:** joins; writes whose final row state overwrote the earlier timestamp; the `[4.6B][STALL]` 150-500 ms leg (still owed) | §2.2b, §2.4 | OBJ-3 | DONE except the STALL leg |
| P-4 | *(r2: dropped. Nov 26 03:02 is a 15-mint burst whose span matches its drift, §2.2b.)* | §0 row 8 | — | — |
| P-5 | **Options paper for Kyle on burst cost**, before any code. (A) batch the alert writes of **every per-symbol or per-trade family** (the VTS rail, the venue-quiet duration sweep, the active engine's mark-ceiling row), one read and rewrite per pass instead of one per item. (B) stop the per-write cost growing with the file's history (archive resolved rows out of the live file, or an append-only store with an index). (C) unpark `#392`'s holiday calendar: removes the holiday trigger only. (D) yield between writes: shortens each drift line but not the total stall. **My recommendation: A + B, and the paper says which does which: B fixes the class (any burst, any writer); A fixes the largest instances. C stays Kyle's parked call.** **r2 (Langston 1585653048154259528):** seven write sites share one function — `addAlert`, `resolveAlert`, `ackAlert`, `fireDue`, `markResurfaced` and `mergeAlertMetadata` all go through `readAllAlerts` → `writeAllAlertsAtomic` — and the clearing side multiplies per row: `resolveAlertsByDedupeKey` and its prefix variant call `resolveAlert` once per target, so clearing N rows is N whole-file rewrites, the 66/60-mark shape. **A fix batched only at the mint path misses the clearing half;** the narrowest surface that covers every writer is `writeAllAlertsAtomic` and the store under it, which is option B's home. The paper says so. | §2.5, §2.7 | OBJ-6 | Step 2 deliverable, goes to PM for Kyle |
| P-6 | Timeout leg: re-derive `#1037` am.8; name the cancelled statement; options paper (index or narrower read, split the OHLC read out of the timed span, a statement budget below the scan budget). **Raising the 25 s budget is not a default.** | §4 | OBJ-4 | after the database reopens |
| P-7 | `#99b (RUNNING_ISSUES:937)` re-homed on this batch, its claim corrected; `#392` gets the new cost recorded | §4.1, §2.5 | OBJ-4/OBJ-6 | this Step-2 commit's governance follow-up |
| P-8 | **OBJ-5 order:** 124b's code first (scan path). This batch's code touches the alert store and the rail. **Amended r2 (PM 1586373631863431296): if Kyle places P-6 option A in this batch, this batch also touches the scan path** (the 15-minute and 60-minute bar loads inside the scan check). The two still do not change one population at once, because 124b's code lands first (KD-266), but **this batch's deploy is then a population boundary for scan outcomes too**: every scan-timeout or scan-cycle read splits at 124b's deploy and again at this batch's deploy, never pooled across either. Population boundaries: 124b's deploy, the Dec 25 release, and this batch's deploy. **The 30-day success read for option A does not hold the batch close** (PM's question, because row 17 starts at that close): the close needs only what is gradable at deploy (the equivalence test green, the statement-statistics snapshot taken before the deploy, the new statement visible in the first post-deploy cycles with no cancel). The 30 days then run as an observation after the close, carried by a self-rescheduling alert that holds the success criterion in section 4 of the options paper and, when it fires, records the result and what was decided on it (the composition rule in `workflow-10-governance`). Owner CC-C. | scope OBJ-5 | OBJ-5 | stated |
| P-9 | **OBJ-7:** row 119 (archive writer lifecycle, mine, Step 5, parked) touches pool and shutdown, not the alert store. No overlap; cited, not duplicated. | scope OBJ-7 | OBJ-7 | stated |
| P-11 | **The two alarms (§4.5):** A-T (3 scan timeouts in 60 min) and A-F (one tick of 10 s or more drift), each latched in memory, one write per episode, written after the freeze; tests: fires at the threshold and not below, one write for a whole episode, no write during a simulated burst, clears after 24 h. Threshold check of A-T against the 43 timestamps first (a log read) | §4.5 | OBJ-6 (KD-226 Step-1 debt) | Step 3, after Langston settles the shape and Kyle approves the fixes |
| P-10 | Step 10: System Manual §2 (five subscribers; freeze behaviour), System Impact Map (alert-file cost and blast radius; rail per-trade writes; 3.1 `File:` line) | §5 | — | Step 10 |

**UNAUDITED:** none. **Observation window:** none filed. The forecast reads the log, not a staging window, and no window rows are filed after 20:00Z today (KD-268).

**Dispositions (OBJ-6):**
- Freeze mechanism: **folded into this batch** (1).
- The new cost of `#392`: **decision required, Kyle's**, via P-5 (a parked decision with new information). No work starts on it.
- The drill interaction: **added to KD-183 B-XSTOCK-INTAKE-SELF-RECOVERY** (2), as a one-gate question to Langston.
- The release-read interaction: told to PM. No work.
- **No alarm for timeouts or freezes (§4.5): folded into this batch (1)** — A-T and A-F, P-11; Langston settles the shape, Kyle approves before code.
- `#99b`: folded (1).
- The tripwire correlation: folded (1), P-3.

## 9. Plain-language summary

The November freezes have a likely cause. On a US market holiday, every open xStock practice trade in the VTS goes quiet at the same moment. Each one then writes to the system's alert file, and each write re-reads and re-saves the whole file. Hundreds of them in a row lock up the engine for 20-90 seconds. The same thing happens again when the market reopens and each trade is marked as resolved. Thanksgiving was the first holiday since that alert trail was built, which is why it only showed up in late November.

The next tests come today at the 18:00Z early close, then Christmas Day and New Year's Day; the predictions are written down above in advance. The plan is an options paper for Kyle, then a fix that makes the alert writes cheap in bulk, once 124b's code has landed. The scan timeouts are a separate problem: a slow database read that the database itself cancels at 25 seconds. That leg waits for the database to reopen.
