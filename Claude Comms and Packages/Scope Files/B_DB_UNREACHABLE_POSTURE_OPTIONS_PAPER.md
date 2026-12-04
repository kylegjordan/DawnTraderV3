# B-DB-UNREACHABLE-POSTURE — STEP 1 OPTIONS PAPER FOR KYLE

change-class: architecture (provisional — set at Step 1 scope once Kyle picks)
Issue: `#1260` · Plan: CC-B list item **2d** in `SPRINT_TO_LIVE_PLAN.md`, Kyle-agreed under KD-94; **no plan row yet** — the Step-1 scope creates one on Kyle's pick · Owner: CC-B (NEW Claude) · KD-94 (Kyle 2026-11-16), KD-185 (paper as room allows during the B-ENTRY-GATE wait)
Status: **r2** — folds Langston's review `1578364915461136538` (M-1..M-5 and the E1 call-site note). For Langston, then Kyle. No code. Every line cite is at `origin/migration/aws-supabase` @ `31a123f96`.

---

## 0. The question in one sentence

**When the engine cannot reach the database, what may it still do with the settings and positions it can no longer check — and do the entry and exit answers agree?**

The principle this paper recommends: **refusing an entry is safe; refusing an exit is not.** A trade we did not open costs us an opportunity. A stop we did not watch can cost us the position. So the two sides should be deliberately asymmetric: entries stop when the inputs go stale, exits keep running on the last good copy.

---

## 1. What happens today (the 2026-11-16 outage, `#1260`)

### 1a. Entry side — settings serve stale with no ceiling
- The module-constants cache keeps serving the last values it read when a refresh fails ("stale-while-revalidate"). It **warns** after 5 minutes (`server/services/module-constants-service.ts:68` `STALE_WARN_MS`, warning at `:69-80`), but it **never stops serving**. The comment at `:351-353` says staleness is "bounded + logged"; in code it is logged only — there is no ceiling.
- Contrast: the TEC already refuses at a ceiling. `server/services/trailing-exit-controller.ts:198` sets `CONFIG_MAX_STALENESS_MS = 5 × CONFIG_TTL_MS`, and `:354-363` throws `TEC_STALE_FAIL_CLOSED` past it — written explicitly as "we'd rather fail explicitly than honor an outdated kill-switch" (`:196-197`).
- **During 11-16, entries were held only because opening a trade is itself a database write.** A partial recovery (database answering writes but the settings refresh still failing, or the reverse) would have opened trades on settings an hour old. **NOT RE-READ** (from the 11-16 outage read in `#1260`; not re-derived for this paper).

### 1b. Paper exits — the exit check stops with the database
- Each monitoring cycle (`server/services/active-execution-engine.ts:1889`) first reads the open positions from the database **only to print a log line** (`:1909-1910`, `ENGINE_TICK`), and only then calls the exit check (`:1913`). The exit check itself reads the positions from the database again (`:2597`).
- So when the database is down, the first read throws, the cycle goes to its error handler (which itself tries to write a database log row, `:1921` → `server/storage.ts:4496`), and **no stop or target is evaluated that cycle**. The cycle is driven by `setInterval` (`:1562`) plus one initial call (`:1569`).
- On 11-16: **no exit check ran for about 60 minutes on 11 open paper positions.** The process did keep cycling (24–27 errors a minute), so this was not a crash — it was a loop that ran but could not look. (Figures from `#1260`, Langston-concurred at filing, `1571760811435761698`.)
- **The 11-16 blackout had a SECOND cause, and it sits on the exit side (Langston M-1).** Even when the cycle does reach the exit check, the TEC's exit evaluation begins by loading its settings: `evaluateTECExit` (`server/services/tec-evaluator.ts:277`) calls `resolveTECConstants` as its first statement (`:279`), which calls `resolveTECConfig` (`:251`), which **throws `TEC_STALE_FAIL_CLOSED` once the settings are more than 5 minutes old** (`trailing-exit-controller.ts:354-363`). That throw comes before the stop check the engine relies on (comment at `active-execution-engine.ts:3758`; the one call site is `:4312`). **So past outage + 5 minutes, no exit is evaluated even if the positions are in hand.** The ceiling this paper borrows as E1's model is already on the exit side, doing what §0 calls unsafe. It is a kill-switch safety rule Kyle ruled on at B79.TEC, so it is decision 4 in §5, not something to change at Step 2.
- **What happens to the failed cycle (Langston M-2, partly measured).** The error-log write at `:1921` (`storage.ts:4496`, no internal catch) rejects during an outage. The `finally` at `:1932-1933` resets the running flag, so the loop does not wedge, and PM2 recorded no process event between 11-16 03:38:50Z and 06:08:08Z (Langston's read), consistent with `#1260`'s "not a crash". **Still unexplained:** that rejection escapes into the uncaught `setInterval(async …)` at `:1562-1565`, and there is no `process.on('unhandledRejection')` handler anywhere in `server/` (re-read: `git grep` at the ref, 0 matches). Why it was not fatal is not established, and X1's value lives entirely inside that loop. **DISPOSITION: folded into this batch** — the Step-1 scope carries it as an objective.
- REVIEWER: claim-only · "what other paths could still evaluate exits while DB reads fail?" · no contradicting path named; it pointed at the legacy `trading-engine.ts:677` `monitorActiveTrades` (database-dependent, no caller found), the portfolio-manager flatten paths (each begins with a database read), the TEC (no independent exit trigger), and noted that whether the catch handler itself survives is unverified · re-derived n. This is a lead list, not evidence that no other path exists — Step 2 runs the full entry-point census.

### 1c. Live mode — nothing to protect yet, and the protection is already placed
- No live order placer exists: `server/services/execution/types.ts:166-168` names a "future `LiveOrderPlacer` (B7)". The only code that ever placed a stop at the venue is the dead legacy `trading-engine.ts` (`#578`).
- **Venue-resting stops are already owned:** `#563 B-VENUE-RESTING-EXITS` ("our protective exit is contingent on our own process being alive", `RUNNING_ISSUES.md:189`), placed as plan **row 191** (CC-A, QUEUED, after row 190), and **row 190 "Protect live positions if our server dies"** (CC-A, Kyle picks). **This paper does not re-propose them** — it states the dependency (§3, L-options).

### 1d. What already holds and must keep holding
- A close books against exactly one trade record or **refuses and keeps the position**, raising the critical `close-record-unresolved-*` alert (`active-execution-engine.ts:2470`, `:4909`; `active-engine-service.ts:1297`). Any exit option below must keep this rule: an exit observed during an outage may be *recorded*, but it is *booked* only when the record can be resolved.

---

## 2. Entry options

| | option | what it does | for | against |
|---|---|---|---|---|
| **E1** ⭐ recommended | **A staleness ceiling on the settings that decide an entry** | Past a ceiling (proposed: the same `5 × TTL` the TEC uses), a setting read for an entry decision **refuses** instead of serving the old value; the signal is **declined at the call site** with a visible reason in Filter Diagnostics — never a throw into a shared handler (§1b shows where a throw in this loop goes). The short stale-while-revalidate window stays, so a slow refresh does not block trading. | Makes entries refuse on the input, not by the accident that the open is a write. One rule shared with the TEC. Closes the partial-recovery hole. | Needs a census of which settings are "entry-deciding" (Step 2). A ceiling too short turns a database blip into lost signals. |
| **E2** | Status quo | Serve last-known-good forever, warn every 5 minutes. | No work. | A partial recovery opens trades on settings an hour stale. The comment says "bounded" and the code is not. |

---

## 3. Exit options

### Paper
| | option | what it does | for | against |
|---|---|---|---|---|
| **X1** ⭐ recommended | **Keep watching from memory** | The engine keeps the open positions from the last good read in memory and keeps checking stops and targets against live prices while the database is down. A hit is **recorded** (price, time, which level) and **booked at that observed price** when the database returns — through the existing close writer, so refuse-and-keep still holds. Also: the log-line read stops gating the exit check. | The stop keeps working through an outage — the one thing that protects capital. Matches live trading, where the venue keeps its book regardless of our database. | More moving parts: an in-memory copy can go stale if a position changed during the outage (Step 2 must define what invalidates it). Booking after the fact needs a test that the observed price, not the recovery price, is booked. **Gives no cover after a restart inside an outage:** the first read after boot fails, so the in-memory copy is empty, and a hit recorded but not yet booked is lost (M-3). **Does nothing past 5 minutes unless decision 4 changes the TEC ceiling (M-1).** |
| **X1b** | X1 plus a small on-disk journal | The last good positions and any recorded-but-unbooked hit are also written to a local file, so a restart inside an outage still has them. | Closes the restart gap in X1. | A second store of position state to keep consistent with the database; more to build and test. |
| **X2** | Status quo | Exit checks stop until the database answers. | No work. | 11 positions unwatched for an hour on 11-16. In live mode this would be the dangerous half. |

### The TEC's 5-minute exit ceiling (decision 4 — Langston M-1)
| | option | what it does | for | against |
|---|---|---|---|---|
| **T1** | Keep as ruled at B79.TEC | Past 5 minutes of stale settings the TEC refuses to evaluate any exit. | Never honours an outdated kill switch. | X1 is then worth at most 5 minutes; after that, stops are unwatched again. |
| **T2** ⭐ recommended | Split the ceiling by what it protects | Past the ceiling, the position's own fixed stop and target keep being checked; only behaviour that depends on the TEC's settings (trailing, the kill switch's on/off choice) refuses. | Matches §0: stale inputs stop new risk, never stop the watch on existing risk. | Changes a ruled kill-switch rule; whether the fixed stop check can run without the TEC's settings is a Step-2 question (**not verified here**). |

### Live (stated for agreement, not proposed here)
| | option | status |
|---|---|---|
| **L1** | **Stops rest at the venue** — the exchange holds the stop, so it fires even if our server or database is down | **Already placed:** `#563` / row 191 (CC-A), after row 190 (Kyle picks). This paper asks only that Kyle confirm X1 and L1 are the same principle — so paper behaves like live will. |
| **L2** | Software stops plus an in-memory watch, **placed and reconciled on recovery** | The fallback if L1 is not chosen at row 190. ⚠️ **Not X1 unchanged (M-4):** in live mode, booking an observed stop hit with no order at the exchange would close the trade in our books while it stays open at the exchange. L2 has to place the order on recovery and then reconcile against the exchange's record. |

---

## 4. Recommendation

**E1 + X1 + T2, with L1 confirmed as the live answer at row 190.** X1b is worth pricing at Step 2 if the restart-inside-an-outage case matters to Kyle. One principle across all three: **inputs the engine cannot verify stop new risk from being taken, and never stop existing risk from being watched.**

## 5. What Kyle decides

1. **Entry:** E1 (refuse past a ceiling) or E2 (status quo)?
2. **Paper exits:** X1 (keep watching from memory, book on recovery) or X2 (status quo)?
3. **Live:** confirm that the row-190 decision should follow the same principle (L1 venue-resting stops), so the two batches do not answer the same question differently.
4. **The TEC's 5-minute exit ceiling:** T1 (keep refusing every exit past it, as ruled at B79.TEC) or T2 (keep checking each position's own stop and target, refuse only settings-dependent behaviour)? Without T2, X1 covers at most the first 5 minutes of an outage.

## 6. What happens next either way
- On a pick: Step 1 scope with numbered objectives for the chosen options, **plus an objective to establish why the rejected error-log write in the monitoring loop was not fatal and to give the loop an explicit catch (M-2)**; Step 2 census of entry-deciding settings and of every path that reads positions for an exit.
- **No new batch is created by this paper.** List item 2d is already Kyle-agreed (KD-94); the Step-1 scope adds its plan row on his pick, which is his agreement. Rows 190/191 stay CC-A's.
- Not touched: the main Dashboard and AI pages (KD off-limits); `#705` classifier (cited, not re-filed); `#1217` (DB reachability alert, list 2c) is the companion that makes the outage visible — this paper decides what the engine does during it.

## 7. Honest residual
- The partial-recovery hole in §1a is reasoned from the code, not observed.
- Why the uncaught rejection in the monitoring loop was not fatal is unknown (§1b, M-2).
- T2's feasibility (checking a fixed stop without the TEC's settings) is not verified.
- The PM2 no-event window (§1b) is Langston's read, **NOT RE-READ** by me.
- The 60-minute / 11-position figure is from the 11-16 outage read in `#1260`; not re-measured for this paper.
- Whether any other path (TEC, price-stream handlers) evaluates exits during an outage is the subject of the reviewer line in §1b.

## 8. Review record
- r1 REVIEWER line: §1b.
- **Langston r1 (`1578364915461136538`): framing right, not ready for Kyle.** Folded in r2: **M-1** TEC exit ceiling → §1b, X1 against, the T table, §4, §5 decision 4; citation `:353-362` → `:354-363` re-read; **M-2** catch handler → §1b, §6 objective, §7; **M-3** restart durability → X1 against, X1b; **M-4** L2 → L table; **M-5** plan row → header, §6; E1 call-site note → E1. Re-read at `31a123f96` by me: the M-1 chain (`tec-evaluator.ts:251`, `:277-279`; `trailing-exit-controller.ts:354-363`; `active-execution-engine.ts:3758`, `:4312`), the `unhandledRejection` absence (`git grep`, 0 in `server/`), and `SPRINT_TO_LIVE_PLAN` file lines 36-37 and :346.
