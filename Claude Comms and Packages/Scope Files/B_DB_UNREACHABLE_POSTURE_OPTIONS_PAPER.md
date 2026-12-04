# B-DB-UNREACHABLE-POSTURE — STEP 1 OPTIONS PAPER FOR KYLE

change-class: architecture (provisional — set at Step 1 scope once Kyle picks)
Issue: `#1260` · Plan: CC-B list item **2d** in `SPRINT_TO_LIVE_PLAN.md`, Kyle-agreed under KD-94; **no plan row yet** — the Step-1 scope creates one on Kyle's pick · Owner: CC-B (NEW Claude) · KD-94 (Kyle 2026-11-16), KD-185 (paper as room allows during the B-ENTRY-GATE wait)
Status: **r4** — folds Langston's r2 review `1578369340648980562` (K-1, K-2, K-3) and his r3 review `1578392012820844666` (K-3 answered at the ref: the xStock exit price is in memory; the residual is σ). For Langston, then Kyle. No code. Every cite is in **Part B**, at `origin/migration/aws-supabase` @ `d32e32519`.

**Part A is what Kyle reads. Part B is the technical record behind each Part A section, with matching section numbers.**

---

# PART A — FOR KYLE

## 0. The question in one sentence

**When the engine cannot reach the database, what may it still do — and should opening trades and closing trades be treated the same way?**

The principle this paper recommends: **refusing to open a trade is safe; refusing to watch an open one is not.** A trade we did not open costs us an opportunity. A stop we did not watch can cost us the position. So the two sides should be deliberately different: opening stops when the engine cannot check its settings, while watching open positions carries on with the last good information it has.

## 1. What happens today (the November 16 outage, `#1260`)

### 1a. Opening trades
- **What should happen:** if the engine cannot check its settings, it stops opening trades until it can.
- **What happens instead:** the engine keeps using the last settings it read, however old. It writes a warning every five minutes and never stops. The TEC already has the stricter rule — it refuses once its settings are more than five minutes old — but the rest of the engine does not.
- **What it costs:** on November 16 no trades opened, but only by luck: opening a trade means writing to the database, and the database was down. If the database had come back half-way (accepting writes while the settings check still failed), the engine would have opened trades on settings an hour old. This is reasoned from the code, not seen happen.

### 1b. Watching open paper positions
- **What should happen:** while positions are open, every stop and target keeps being checked against live prices, outage or not.
- **What happens instead:** two separate things stop the watch.
  1. **The check never starts.** Each cycle first asks the database for the open positions just to write a status line, and only then checks stops. When the database is down that first question fails and the cycle gives up before checking anything.
  2. **Even if it started, the TEC would refuse after five minutes.** The TEC's own rule is: once its settings are more than five minutes old, evaluate no exits at all. You ruled that rule at B79.TEC so that an out-of-date kill switch is never obeyed. It means that five minutes into an outage, no exit is checked even when the positions are in hand.
- **What it costs:** on November 16, **11 open paper positions had no stop or target checked for about 60 minutes.** The engine kept running the whole time — about 25 failed cycles a minute — it just could not look.
- **One open question, folded into this batch:** each failed cycle also fails to write its own error record, and nothing catches that failure. Normally that would crash the engine. It did not on November 16, and we do not yet know why. Any fix here depends on that loop staying alive, so the batch will find out and add a proper catch.

### 1c. Live mode
- **What should happen:** a live stop protects the position even if our server or database is down.
- **What happens today:** nothing trades live yet, so nothing is exposed. The protection is already planned: plan **row 191** puts live stops at the exchange itself (CC-A), after **row 190 "Protect live positions if our server dies"** (CC-A, your pick). This paper does not re-propose them; it asks only that paper and live follow the same principle.

### 1d. What already holds and must keep holding
- A trade is closed in our books only when the engine can find exactly one matching trade record. Otherwise it keeps the position open and raises a critical alert. Every option below keeps that rule: a stop hit seen during an outage is *noted* at once and *booked* only when the record can be found.

---

## 2. Opening trades — options

| | option | what it does | for | against |
|---|---|---|---|---|
| **E1** ⭐ recommended | **A time limit on old settings** | Once the settings behind an opening decision are too old (proposed: the same five-minute limit the TEC uses), the signal is turned away with its reason shown in Filter Diagnostics. A short grace period stays, so a slow refresh does not stop trading. | Opening stops because the engine cannot check its settings, not by the luck of the database being fully down. One rule, shared with the TEC. Closes the half-recovered case. | We must first list which settings decide an opening (Step 2). A limit that is too short turns a brief database hiccup into lost signals. |
| **E2** | Leave as is | Keep using old settings forever, warn every five minutes. | No work. | A half-recovered database can open trades on hour-old settings. |

## 3. Watching open positions — options

### Paper
| | option | what it does | for | against |
|---|---|---|---|---|
| **X1** ⭐ recommended | **Keep watching from memory** | The engine remembers the open positions from its last good read and keeps checking their stops and targets against live prices while the database is down. A hit is noted with its price and time, and booked at that price once the database returns. The status line stops blocking the check. | The stop keeps working through an outage, which is what protects the money. It is how live trading behaves: the exchange keeps its book whatever happens to our database. | (1) **On xStocks the protection narrows as a long outage runs.** Both classes keep their live price in memory, so the price itself survives an outage. But the window in which an xStock price is trusted depends on our volatility measurement, which is refreshed from the database. Once that goes stale, the window shrinks to its tightest setting, and stops start being skipped again — loudly, with an alert, not silently. That limit is already a known item (`#566`). (2) A position changed during the outage can make the remembered copy wrong; Step 2 must define when it is thrown away. (3) **A restart during an outage loses it:** the remembered positions are gone and a noted-but-unbooked hit is lost. (4) **Without decision 4 it covers only the first five minutes** — after that the TEC refuses again. |
| **X1b** | X1 plus a small local file | The remembered positions and any noted-but-unbooked hit are also saved to a file on the server, so a restart during an outage still has them. | Closes the restart gap in X1. | A second copy of position records to keep in step with the database; more to build and test. |
| **X2** | Leave as is | Stop checking until the database answers. | No work. | 11 positions unwatched for an hour on November 16. In live mode this would be the dangerous half. |

### The TEC's five-minute rule (decision 4)
| | option | what it does | for | against |
|---|---|---|---|---|
| **T1** | Keep it as ruled at B79.TEC | After five minutes of old settings, the TEC checks no exits at all. | An out-of-date kill switch is never obeyed. | X1 is worth at most five minutes; after that, stops go unwatched again. |
| **T2** ⭐ recommended — **as a direction** | Split the rule by what it protects | After five minutes, each position's own fixed stop and target keep being checked; only behaviour that depends on the TEC's settings (trailing, and the kill switch's on/off choice) stops. | Matches the principle: old settings stop new risk, never the watch on existing risk. | It changes a safety rule you ruled yourself, and **we have not yet checked that a fixed stop can be checked without the TEC's settings.** Choosing T2 asks Step 2 to check exactly that (see §5). |

### Live (stated for agreement, not proposed here)
| | option | status |
|---|---|---|
| **L1** | **Stops sit at the exchange** — the exchange holds the stop, so it fires even if our server or database is down | **Already planned:** row 191 (CC-A), after row 190 (your pick). This paper asks only that you confirm X1 and L1 are the same principle, so paper behaves the way live will. |
| **L2** | Our own stops plus watching from memory, **with the order placed and checked against the exchange on recovery** | The fallback if L1 is not chosen at row 190. **Not X1 unchanged:** in live mode, booking a stop hit with no order at the exchange would close the trade in our books while it stays open at the exchange. So L2 has to place the order on recovery and then check it against the exchange's record. |

## 4. Recommendation

**E1 + X1 + T2 (as a direction), with L1 confirmed as the live answer at row 190.** X1b is worth pricing at Step 2 if a restart during an outage matters to you. One principle across all of it: **when the engine cannot check its information, it stops taking new risk, and it never stops watching the risk it already holds.**

## 5. What you decide

1. **Opening trades:** E1 (refuse once settings are too old) or E2 (leave as is)?
2. **Paper positions:** X1 (keep watching from memory, book on recovery) or X2 (leave as is)?
3. **Live:** confirm that the row-190 decision should follow the same principle (L1, stops at the exchange), so the two batches do not answer the same question differently.
4. **The TEC's five-minute rule:** T1 (keep refusing every exit after five minutes) or T2 (keep checking each position's own stop and target)? **Choosing T2 sets a direction, not a commitment:** it authorises Step 2 to check that a fixed stop can be checked without the TEC's settings. **If it cannot, the question comes back to you** — it does not quietly default either way. Without T2, X1 covers only the first five minutes of an outage.

## 6. What happens next either way
- On your picks: a Step-1 scope with numbered goals for the chosen options, plus a goal to find out why the failed error record did not crash the engine and to add a proper catch. Step 2 then lists **every database read the exit decision depends on, separately for crypto and xStocks: the positions, the settings, and the live price and its freshness check.**
- **No new batch is created by this paper.** Item 2d is already on your agreed list (KD-94); the Step-1 scope adds its plan row on your pick. Rows 190 and 191 stay CC-A's.
- Not touched: the main Dashboard and the AI pages. `#1217` (the database-reachability alert, item 2c) is the companion that makes an outage visible; this paper decides what the engine does during one.

## 7. What is not yet known
- The half-recovered case in §1a is reasoned from the code, not seen.
- Why the failed error record did not crash the engine (§1b).
- Whether a fixed stop can be checked without the TEC's settings (T2).
- The 60-minute / 11-position figures are from the November 16 read in `#1260`, not re-measured for this paper.

---

# PART B — TECHNICAL RECORD (cites at `d32e32519` unless stated)

### B-1a. Entry-side settings
- Module-constants cache serves last values on refresh failure (stale-while-revalidate): `server/services/module-constants-service.ts:68` `STALE_WARN_MS`, warning at `:69-80`; the comment at `:351-353` says "bounded + logged" — in code, logged only, no ceiling.
- TEC ceiling: `server/services/trailing-exit-controller.ts:198` `CONFIG_MAX_STALENESS_MS = 5 × CONFIG_TTL_MS`; `:354-363` throws `TEC_STALE_FAIL_CLOSED` (gated on `lastSuccess > 0`); rationale `:196-197`.
- Partial-recovery hole: **NOT RE-READ** (from the 11-16 outage read in `#1260`; not re-derived).

### B-1b. Paper exits
- Cycle `server/services/active-execution-engine.ts:1891`; positions read `:1911-1912`; exit check `:1915`, which re-reads positions `:2599`. Error handler writes a DB log row `:1923` → `server/storage.ts:4496` (bare awaited insert, no catch). Driven by `setInterval` `:1564` plus initial call `:1571`.
- 11-16 figures: `#1260`, Langston-concurred at filing `1571760811435761698`.
- **M-1 chain (Langston r1; re-confirmed r2):** `evaluateTECExit` `server/services/tec-evaluator.ts:277` → `resolveTECConstants` first statement `:279` → `resolveTECConfig` `:251` → throw `trailing-exit-controller.ts:354-363`, ahead of the engine's stop check (comment `active-execution-engine.ts:3760`; sole call site `:4314`). Kill-switch rule ruled at B79.TEC ⇒ decision 4, not a Step-2 change.
- **M-2 (Langston r1, confirmed r2):** `finally` at `:1934-1935` resets the running flag; the `setInterval(async …)` at `:1564-1567` has no `.catch`; `process.on('unhandledRejection')` is 0 in `server/` (`git grep` at the ref; Langston's positive control: the same instrument returns 6 `process.on(` sites in `server/`, 7 `unhandledRejection` hits repo-wide). PM2 recorded no process event 11-16 03:38:50Z → 06:08:08Z (Langston's read, **NOT RE-READ** by me). **DISPOSITION: folded into this batch** — Step-1 scope objective.
- REVIEWER: claim-only · "what other paths could still evaluate exits while DB reads fail?" · no contradicting path named; leads: legacy `trading-engine.ts:677` `monitorActiveTrades` (DB-dependent, no caller found), portfolio-manager flatten paths (each begins with a DB read), the TEC (no independent exit trigger); catch-handler survival unverified · re-derived n. A lead list, not evidence that no other path exists — Step 2 runs the full entry-point census.

### B-1c. Live
- No live order placer: `server/services/execution/types.ts:166-168` ("future `LiveOrderPlacer` (B7)"). The only code that ever placed a venue stop is the dead legacy `trading-engine.ts` (`#578`).
- `#563 B-VENUE-RESTING-EXITS` (`RUNNING_ISSUES.md:189`), plan row 191 (CC-A, QUEUED, after row 190); row 190 (CC-A, Kyle picks) — `SPRINT_TO_LIVE_PLAN.md:591-592` (Langston r2 confirmation).

### B-1d. Refuse-and-keep
- `active-execution-engine.ts:2472`, `:4911`; `active-engine-service.ts:1297` (critical `close-record-unresolved-*`).

### B-2. E1 note (Langston r1)
- E1 declines at the call site with a Filter Diagnostics reason — never a throw into the shared cycle handler (B-1b shows where such a throw goes).

### B-3. Exit price input (K-3, Langston r2)
- Crypto exit path reads `priceCache` (in-memory), imported at `active-execution-engine.ts:303` (`:301` at `31a123f96`, where Langston read it; two lines landed above it since).
- xStock: `server/asset_classes/xstock_spot/price-liveness.ts:141-146` reads `xstock_spot_ticker_snap` (a database table). Its one engine call site is `active-execution-engine.ts:7005`, on the **open** path (the B6.6 liveness gate after the depth gate). `server/asset_classes/xstock_spot/active-dispatch.ts:72-80` records the entry freshness gate moved off that table to the in-memory tick (`#1222`). **That table is not on the exit path.** The xStock exit check reads `getLatestEquityTick(position.symbol)` at `active-execution-engine.ts:2769` (imported `:413` from `passive-archive/equity-spot-archiver.ts`, an in-memory Map read at `:237`); the design comment `:2750-2760` names the in-memory latest-tick store, and `:425-427` / `:2802` state the exit path never awaits a DB read for σ. **The residual is σ, not price:** the σ refresh is a non-blocking DB query; during an outage it fails, the cached entry ages past `sigma_max_age_ms` and is dropped (`server/asset_classes/xstock_spot/sigma-rate-cache.ts:84-88`), null σ puts the staleness ceiling on its floor, and fresh marks are then refused as stale per symbol — loudly (`_recordPriceSkip` + the escalation rail). Home: `#566` (`RUNNING_ISSUES.md:187`, OPEN). Langston answered this at the ref in r3 review `1578392012820844666`; re-read by me at `d32e32519`: `:413`, `:425-427`, `:2750-2760`, `:2769`, `:2802`, archiver `:237`, sigma cache `:84-88`.

## 8. Review record
- r1 REVIEWER line: B-1b.
- **Langston r1 (`1578364915461136538`): framing right, not ready for Kyle.** Folded in r2: M-1 (TEC exit ceiling), M-2 (catch handler), M-3 (restart durability → X1 against, X1b), M-4 (L2 placement and reconcile), M-5 (plan row), E1 call-site note.
- **Langston r2 (`1578369340648980562`): M-1..M-5 land; not yet for Kyle.** Folded in r3: **K-1** — Part A rewritten in plain language (what should happen / what happens instead / what it costs per §1 subsection; for/against in real-world terms), every path, line and identifier moved to Part B; **K-2** — decision 4 states that T2 authorises a Step-2 feasibility check and returns to Kyle if the fixed stop cannot run without the TEC's settings (§3 T2, §5.4); **K-3** — X1 'against' point 1, §7, B-3, and §6's Step-2 census widened to every database read on the exit decision per asset class (positions, settings, price and liveness inputs). Re-read at `d32e32519` by me: `price-liveness.ts:141-146`, its sole engine call site `:7005` (open path), `active-dispatch.ts:72-80`, the `priceCache` import (`:303`). Every r2 engine cite re-anchored from `31a123f96` to `d32e32519` (+2 lines above `:303`; content re-checked line by line); non-engine cites unchanged between the two refs.
- **Langston r3 (`1578392012820844666`): K-1 and K-2 land; K-3 answered at the ref.** Folded in r4: X1 'against' point 1 rewritten (price is in memory on both classes; the xStock residual is σ ageing out to the floor, loud, home `#566`); the §7 'not yet known' price bullet dropped; B-3 states the exit-path read and the σ residual. §6's per-class census kept. Langston: with this swap it goes to Kyle with his clear, no further round.
