# B-DB-UNREACHABLE-POSTURE — STEP 1 OPTIONS PAPER FOR KYLE

change-class: architecture (provisional — set at Step 1 scope once Kyle picks)
Issue: `#1260` · Plan: `SPRINT_TO_LIVE_PLAN.md` row 37 (list 2d) · Owner: CC-B (NEW Claude) · KD-94 (Kyle 2026-11-16), KD-185 (paper as room allows during the B-ENTRY-GATE wait)
Status: DRAFT for Langston, then Kyle. No code. Every line cite is at `origin/migration/aws-supabase` as of 2026-12-04.

---

## 0. The question in one sentence

**When the engine cannot reach the database, what may it still do with the settings and positions it can no longer check — and do the entry and exit answers agree?**

The principle this paper recommends: **refusing an entry is safe; refusing an exit is not.** A trade we did not open costs us an opportunity. A stop we did not watch can cost us the position. So the two sides should be deliberately asymmetric: entries stop when the inputs go stale, exits keep running on the last good copy.

---

## 1. What happens today (the 2026-11-16 outage, `#1260`)

### 1a. Entry side — settings serve stale with no ceiling
- The module-constants cache keeps serving the last values it read when a refresh fails ("stale-while-revalidate"). It **warns** after 5 minutes (`server/services/module-constants-service.ts:68` `STALE_WARN_MS`, warning at `:69-80`), but it **never stops serving**. The comment at `:351-353` says staleness is "bounded + logged"; in code it is logged only — there is no ceiling.
- Contrast: the TEC already refuses at a ceiling. `server/services/trailing-exit-controller.ts:198` sets `CONFIG_MAX_STALENESS_MS = 5 × CONFIG_TTL_MS`, and `:353-362` throws `TEC_STALE_FAIL_CLOSED` past it — written explicitly as "we'd rather fail explicitly than honor an outdated kill-switch" (`:196-197`).
- **During 11-16, entries were held only because opening a trade is itself a database write.** A partial recovery (database answering writes but the settings refresh still failing, or the reverse) would have opened trades on settings an hour old. **NOT RE-READ** (from the 11-16 outage read in `#1260`; not re-derived for this paper).

### 1b. Paper exits — the exit check stops with the database
- Each monitoring cycle (`server/services/active-execution-engine.ts:1889`) first reads the open positions from the database **only to print a log line** (`:1909-1910`, `ENGINE_TICK`), and only then calls the exit check (`:1913`). The exit check itself reads the positions from the database again (`:2597`).
- So when the database is down, the first read throws, the cycle goes to its error handler (which itself tries to write a database log row, `:1921` → `server/storage.ts:4496`), and **no stop or target is evaluated that cycle**. The cycle is driven by `setInterval` (`:1562`) plus one initial call (`:1569`).
- On 11-16: **no exit check ran for about 60 minutes on 11 open paper positions.** The process did keep cycling (24–27 errors a minute), so this was not a crash — it was a loop that ran but could not look. (Figures from `#1260`, Langston-concurred at filing, `1571760811435761698`.)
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
| **E1** ⭐ recommended | **A staleness ceiling on the settings that decide an entry** | Past a ceiling (proposed: the same `5 × TTL` the TEC uses), a setting read for an entry decision **refuses** instead of serving the old value; the signal is declined with a visible reason in Filter Diagnostics. The short stale-while-revalidate window stays, so a slow refresh does not block trading. | Makes entries refuse on the input, not by the accident that the open is a write. One rule shared with the TEC. Closes the partial-recovery hole. | Needs a census of which settings are "entry-deciding" (Step 2). A ceiling too short turns a database blip into lost signals. |
| **E2** | Status quo | Serve last-known-good forever, warn every 5 minutes. | No work. | A partial recovery opens trades on settings an hour stale. The comment says "bounded" and the code is not. |

---

## 3. Exit options

### Paper
| | option | what it does | for | against |
|---|---|---|---|---|
| **X1** ⭐ recommended | **Keep watching from memory** | The engine keeps the open positions from the last good read in memory and keeps checking stops and targets against live prices while the database is down. A hit is **recorded** (price, time, which level) and **booked at that observed price** when the database returns — through the existing close writer, so refuse-and-keep still holds. Also: the log-line read stops gating the exit check. | The stop keeps working through an outage — the one thing that protects capital. Matches live trading, where the venue keeps its book regardless of our database. | More moving parts: an in-memory copy can go stale if a position changed during the outage (Step 2 must define what invalidates it). Booking after the fact needs a test that the observed price, not the recovery price, is booked. |
| **X2** | Status quo | Exit checks stop until the database answers. | No work. | 11 positions unwatched for an hour on 11-16. In live mode this would be the dangerous half. |

### Live (stated for agreement, not proposed here)
| | option | status |
|---|---|---|
| **L1** | **Stops rest at the venue** — the exchange holds the stop, so it fires even if our server or database is down | **Already placed:** `#563` / row 191 (CC-A), after row 190 (Kyle picks). This paper asks only that Kyle confirm X1 and L1 are the same principle — so paper behaves like live will. |
| **L2** | Software stops plus the X1 in-memory continuation | The fallback if L1 is not chosen at row 190; X1 would carry over to live unchanged. |

---

## 4. Recommendation

**E1 + X1, with L1 confirmed as the live answer at row 190.** One principle across all three: **inputs the engine cannot verify stop new risk from being taken, and never stop existing risk from being watched.**

## 5. What Kyle decides

1. **Entry:** E1 (refuse past a ceiling) or E2 (status quo)?
2. **Paper exits:** X1 (keep watching from memory, book on recovery) or X2 (status quo)?
3. **Live:** confirm that the row-190 decision should follow the same principle (L1 venue-resting stops), so the two batches do not answer the same question differently.

## 6. What happens next either way
- On a pick: Step 1 scope with numbered objectives for the chosen options; Step 2 census of entry-deciding settings and of every path that reads positions for an exit.
- **No new batch or row is created by this paper.** Row 37 already exists on Kyle's list; rows 190/191 stay CC-A's.
- Not touched: the main Dashboard and AI pages (KD off-limits); `#705` classifier (cited, not re-filed); `#1217` (DB reachability alert, list 2c) is the companion that makes the outage visible — this paper decides what the engine does during it.

## 7. Honest residual
- The partial-recovery hole in §1a is reasoned from the code, not observed.
- The 60-minute / 11-position figure is from the 11-16 outage read in `#1260`; not re-measured for this paper.
- Whether any other path (TEC, price-stream handlers) evaluates exits during an outage is the subject of the reviewer line in §1b.
