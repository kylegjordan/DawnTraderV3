# B-DB-UNREACHABLE-POSTURE — STEP 1 OPTIONS PAPER FOR KYLE

change-class: architecture (provisional — set at Step 1 scope once Kyle picks)
Issue: `#1260` · Plan: CC-B list item **2d** in `SPRINT_TO_LIVE_PLAN.md`, Kyle-agreed under KD-94; **no plan row yet** — the Step-1 scope creates one on Kyle's pick · Owner: CC-B (NEW Claude) · KD-94 (Kyle 2026-11-16), KD-185 (paper as room allows during the B-ENTRY-GATE wait), **KD-195 (Kyle 2026-12-04, amends Step 1)**
Status: **r8** — folds Coltrane's r6 review (16:10:09Z, five corrections: a crossing is not a fill; T2 is chosen per position by its recorded volatility figure; old settings are refused by some readers; what keeps arriving on xStocks; cold-start recovery is not running-process detection). r7 folded Langston's r6 hand-overs `1578442582906638451` (r6 cleared the blocker; a process restart keeps the stop levels, a reboot does not; xStock leg cited structurally; a note for after `B-ATR-SOURCE-FIX`). r6 folded his r5 review `1578440515899097263` (T2 restated, below; four corrections). r5 answered KD-195: Kyle's three questions (§A), the comparison with what the system already does when prices stop, go stale or the system restarts (§P), and two corrections to §1 found while answering them (§1a, new §1e). r4 was cleared by Langston `1578392012820844666`; KD-195 sent it back for these. For Langston and Coltrane, then PM brings Kyle the settled answer. No code. Every cite is in **Part B**, at `origin/migration/aws-supabase` @ `f475667b6` (the cited files are unchanged since `92dabf069`; the r7 xStock cite re-read at `e709dc315`; the r8 cites re-read at `06cf624af`).

**Part A is what Kyle reads. Part B is the technical record behind each Part A section, with matching section numbers.**

---

# PART A — FOR KYLE

## 0. The question in one sentence

**When the engine cannot reach the database, what may it still do — and should opening trades and closing trades be treated the same way?**

You asked us (KD-195) to answer it the way the system already answers its nearest cousins: **prices stopping, data going stale, and a restart.** Those all follow one pattern — notice fast, never trade into it, and know what to do when it comes back. §P shows where a database outage fits that pattern and where it does not.

The principle this paper recommends: **refusing to open a trade is safe; refusing to watch an open one is not.** A trade we did not open costs us an opportunity. A stop we did not watch can cost us the position.

---

## A. Your three questions

### (a) What are the "settings more than five minutes old", and how are they different from the signal and price freshness rules?

**The settings are the engine's own rules** — limits, thresholds and on/off switches, including the TEC's break-even switch and the trading kill switch. They are stored in the database and re-read about every minute. What happens when a re-read fails depends on the setting — see below.

**The difference is what the age measures:**
- **Price and signal freshness** measure **how old the market information is.** A crypto price must be under two seconds old before it can trigger an exit, and under eight seconds to fill a resting entry order. A signal must have been successfully re-priced within the last five minutes when it is promoted out of the RTB pool. When these are too old, the engine **refuses**. That is right, because an old price is a wrong price.
- **Settings age** measures **how long since we last confirmed our own rules.** Rules only change when someone edits them, so a copy from before the outage is usually still exactly right. The risk is narrower: missing an edit made during the outage — most importantly a switch being turned off or on (the kill switch, or the TEC's break-even switch).

**What the engine does with old settings today depends on the setting:**
- **The main settings store carries on with its last copy** and writes a warning once it is five minutes old. Nothing refuses on its age.
- **Several smaller readers refuse instead.** Once their one-minute copy expires and the re-read fails, they have nothing, and the step they serve stops — for example an xStock fill is blocked.
- **The TEC refuses to evaluate any exit** once its settings are more than five minutes past their last successful refresh, per class. You ruled that at B79.TEC so that an out-of-date break-even switch is never obeyed. (That switch is the TEC's own; it is separate from the trading kill switch.)

**So E1 is about the opening decisions that still accept an old copy** — the first kind above.

### (b) Do prices and volume keep arriving while the database is down?

**Mostly yes — your assumption that they stop is right for only one piece.**

| what | during a database outage |
|---|---|
| Crypto live prices | **Keep arriving.** They come straight from the exchange into the engine's memory; the database is not involved. |
| Crypto bars and volume | **Keep arriving.** The engine fetches them directly from Kraken and keeps a copy in memory for up to five minutes. |
| xStock live prices | **Keep arriving**, into memory, the same way. |
| xStock bars and volume used for signals | **Still arrive at the engine, but cannot be used.** They come in live, but the xStock scanner reads its bars from our own database, so once the cached bar history (up to five minutes) runs out it has none. It can fail even sooner: on its first cycle of an outage it separately asks the database for ticker and volume figures. |
| Recording prices to the database (the history we learn from) | **Held and retried** for a while. In a long outage the holding space fills: for prices, the oldest records are dropped for good; for xStock bars, the ones already held are kept and new ones are turned away. Both raise an alert. |

So during an outage the engine still knows what prices are doing. What it loses is the xStock bar history its scanner reads, and its own records: which positions are open, its settings, and the ability to write anything down.

### (c) What can the TEC check on open positions without the database, and what happens when the database comes back?

**Paper mode, today: nothing is checked.**
- The engine does not keep the list of open positions in memory between checks. Every check, every second and a half (a database setting, read today), starts by asking the database for that list. When the database is down, that first question fails and the whole check gives up — before any stop or target is looked at.
- Even with the positions in hand, the TEC would refuse after five minutes, because of its settings rule in (a).
- And closing a trade is itself a database write, so nothing could be booked anyway.
- What *is* still available: the live price on both classes, the TEC's last settings for the first five minutes, and **the stop the TEC has already set for each position**. That stop is kept in memory; when the TEC raises it, the new level is also written to the trade record and, a little later, to a file. The file survives the engine restarting, but not the server itself rebooting, which empties it — and if the file is missing or unreadable at start-up, the engine carries on without it. That is what X1 and T2 (§3) would use.

**When the database comes back (paper):** there is no catch-up. The next check, about a second and a half later, reads the positions and compares them with the price at that moment. If the price crossed the stop and has since recovered, the position simply stays open. If it is still past the stop, the close is filled the normal way, against the buyers actually there at that moment — not at the stop level. **That matches the rule you set for a gapped stop (3n.u): book the nearest real price.** It is also what happens after a price feed reconnects.

**Seeing a stop crossed is not the same as knowing what a close would have filled at.** A crossing tells us the price touched the level; the fill depends on how many buyers were there and at what prices. With X1, a crossing seen during the outage is recorded with its time. On recovery it is booked once, against the matching position, **only if what we recorded at that moment is enough to price the fill**; otherwise the observation is kept and the position is judged at recovery, as today.

**Live mode:** nothing trades live yet (Phase 21). The design answer is that **the stop sits at the exchange** (row 191, after row 190), so it fires whether or not our server or database is up. When the database comes back, our books are checked against the exchange's own record of what filled, and corrected to match. Our database being down never stops a live stop; it only delays our record of it.

---

## P. The comparison you asked for

| | when prices stop or go stale | when the database goes down | same or different, and why |
|---|---|---|---|
| **Noticing** | Every price is checked for age every time it is used, so a stale price is refused at once and loudly. | While the engine is running, its health monitor already tests the database every few seconds, but nothing raises an alarm from that today; the TEC notices after five minutes. `#1217` (item 2c, reviewed, waiting to deploy) turns that test into a dedicated alarm, written to the server's alert file, **not** the database, so the alarm survives the outage it reports. **At start-up it is not running yet** — see Restart. | **The goal is the same; the mechanism has to differ** — you cannot use the database to report that the database is down. |
| **Never trading into it** | Entries are refused when the price is stale. That is a designed rule. | No trades open. One opening route refuses by design when it cannot read how many positions are open; the regular opening loop fails on that same read before it gets there. **Nothing checks how old the settings are.** | **Half the same.** A failed read is refused by design; old settings are not. **E1 adds the missing half:** a designed refusal, with its reason shown, when the settings are too old. |
| **Open positions** | A stop checked against a stale price is skipped, loudly, and checked again once a fresh price arrives. | The price is fine; what is missing is the list of positions and the ability to book a close. The engine stops looking at all. | **Different. X1 makes it close:** keep watching with the prices we still have, record any crossing, and settle it once the database is back — booked only where the record supports the fill. |
| **Coming back** | Resume at the current price; no replay of what was missed. | Today the same. | **Same** — and it already matches your gapped-stop rule. |
| **Restart** | Warm up, re-read positions, reload trailing stops from a file, carry on. | The engine refuses to start without its settings and may stay down after the database returns (§1e). The settings load comes before the `#1217` alarm starts, so nothing reports the wait. | **The parallel breaks.** R1 (§3) makes it the same: wait for the database, say so, then carry on. |

**Where it holds,** this paper proposes the same response. **Where it breaks,** the reason is one thing: the database is where the engine keeps its own records, so an outage takes away the recorder as well as the information.

---

## 1. What happens today (the November 16 outage, `#1260`)

### 1a. Opening trades
- **What should happen:** if the engine cannot check its settings, it stops opening trades until it can.
- **What happens instead:** the engine keeps using the last settings it read, however old, and only warns. On November 16 no trades opened because the opening step could not read how many positions were open. One opening route has a designed rule for exactly that (never guess how many slots are free; stop and say so). The regular opening loop, which runs every 30 seconds (a database setting, read today), fails on the same read before it reaches that rule and simply gives up. **What no rule covers is OLD settings**: the engine never refuses to open because its settings are out of date.
- **What it costs:** if the database came back half-way (that first read working while the settings refresh still failed), nothing would stop the engine opening trades on settings as old as the outage — there is no limit on that age and nothing refuses on it. Once the settings refresh itself succeeds, they are fresh again within about a minute. This is reasoned from the code, not seen happen.

### 1b. Watching open paper positions
- **What should happen:** while positions are open, every stop and target keeps being checked against live prices, outage or not.
- **What happens instead:** two separate things stop the watch.
  1. **The check never starts** — see (c) above: each check first asks the database for the open positions, and gives up when it cannot get them.
  2. **Even if it started, the TEC would refuse after five minutes** — see (a) above.
- **What it costs:** on November 16, **11 open paper positions had no stop or target checked for about 60 minutes.** The engine kept running the whole time — about 25 failed checks a minute — it just could not look.
- **One open question, folded into this batch:** each failed check also fails to write its own error record, and nothing in our code catches that second failure. The version of Node we run normally stops the whole program when that happens, and two loops are exposed to it (the watch loop and the opening loop). It did not stop on November 16, and we do not yet know why. Any fix here depends on those loops staying alive, so the batch will find out and add a proper catch.

### 1c. Live mode
- **What should happen:** a live stop protects the position even if our server or database is down.
- **What happens today:** nothing trades live yet, so nothing is exposed. The protection is already planned: plan **row 191** puts live stops at the exchange itself (CC-A), after **row 190 "Protect live positions if our server dies"** (CC-A, your pick). This paper does not re-propose them; it asks only that paper and live follow the same principle.

### 1d. What already holds and must keep holding
- A trade is closed in our books only when the engine can find exactly one matching trade record. Otherwise it keeps the position open and raises a critical alert. Every option below keeps that rule: a stop hit seen during an outage is *noted* at once and *booked* only when the record can be found.

### 1e. A restart during an outage (new in r5)
- **What should happen:** like a restart after a price feed drops, the engine waits until it has what it needs, then carries on by itself.
- **What happens instead:** at start-up the engine must load the TEC's settings from the database; if it cannot, it shuts itself down (you ruled that at B79.TEC: never start with half the TEC's settings). At least one later start-up step (loading the RTB refresh settings) shuts down the same way. The process manager restarts it every five seconds, but after ten quick failures it gives up. A start-up counts as a quick failure only if it ends inside 30 seconds, and the TEC's settings load retries for a while before giving up — at least about 14 seconds per class, longer if the connection hangs. So whether a start-up counts as quick, and therefore how long the process manager keeps trying, is not known; the paper no longer gives a figure. The staging watchdog only raises an alarm; it never restarts anything.
- **What it costs:** a restart that lands in an outage lasting more than a few minutes could leave the engine **switched off after the database is back**, until someone restarts it by hand — no positions watched, no trades opened. This is reasoned from the code and the live process-manager settings, not seen happen. **DISPOSITION: folded into this batch** — R1 in §3, a Step-1 objective.

---

## 2. Opening trades — options

| | option | what it does | for | against |
|---|---|---|---|---|
| **E1** ⭐ recommended | **A time limit on old settings** | Once the settings behind an opening decision are too old (proposed: the same five-minute limit the TEC uses), the signal is turned away with its reason shown in Filter Diagnostics. A short grace period stays, so a slow refresh does not stop trading. | Opening stops on old settings by a designed rule, as it does for a stale price (a failed read is already refused by design; the age rule is what is missing). One rule, shared with the TEC. Closes the half-recovered case. | We must first list which settings decide an opening (Step 2). A limit that is too short turns a brief database hiccup into lost signals. |
| **E2** | Leave as is | Keep using old settings forever, warn every five minutes. | No work. | A half-recovered database can open trades on settings as old as the outage, with no limit. |

## 3. Watching open positions, and restarting — options

### Paper
| | option | what it does | for | against |
|---|---|---|---|---|
| **X1** ⭐ recommended | **Keep watching from memory** | The engine remembers the filled open positions from its last good read and keeps checking their stops and targets against live prices while the database is down. A crossing is recorded with its time and what was seen; once the database returns it is booked once, against the matching position, only if that record is enough to price the fill — otherwise the position is judged at recovery, as today. Pending entries are not included. The status line stops blocking the check. | The stop keeps working through an outage, which is what protects the money. It is how live trading behaves: the exchange keeps its book whatever happens to our database. | (1) **On xStocks the protection narrows as a long outage runs.** (This is about how long a price is trusted, not which stop is used — see T2.) The price itself stays in memory, but how long an xStock price is trusted depends on our volatility measurement, which is refreshed from the database. Once that goes stale, the window shrinks to its tightest setting and stops start being skipped again — loudly, with an alert. That limit is already a known item (`#566`). (2) A position changed during the outage can make the remembered copy wrong; Step 2 must define when it is thrown away. (3) **A restart during an outage loses the remembered list of open positions** and any noted-but-unbooked hit. The stop levels survive an engine restart: the TEC saves each position's current stop to a file and reads it back at start-up. They do **not** survive a server reboot, which empties that file — then each stop falls back to the trade's original one. (The server has not rebooted since March 30.) So the restart gap is wider than it first looks, which strengthens the case for X1b. (4) **Without decision 4 it covers only the first five minutes** — after that the TEC refuses again. |
| **X1b** | X1 plus a small local file | The remembered positions and any noted-but-unbooked hit are also saved to a file on the server, so a restart during an outage still has them. | Closes the restart gap in X1. | A second copy of position records to keep in step with the database; more to build and test. |
| **X2** | Leave as is | Stop checking until the database answers. | No work. | 11 positions unwatched for an hour on November 16. In live mode this would be the dangerous half. |

### The TEC's five-minute rule (decision 4)
| | option | what it does | for | against |
|---|---|---|---|---|
| **T1** | Keep it as ruled at B79.TEC | After five minutes of old settings, the TEC checks no exits at all. | An out-of-date TEC switch (such as break-even) is never obeyed. | X1 is worth at most five minutes; after that, stops go unwatched again. |
| **T2** ⭐ recommended — **as a direction** | Keep the stop already set | After five minutes, each position keeps being compared against **the stop the TEC has already set for it**; only what needs current settings stops — moving that stop further (trailing), and switches such as break-even. **Which stop that is depends on the position, not the class:** a position opened with a recorded volatility figure is managed by the TEC's trailing logic, so the level it last set is the one kept; a position recorded with none uses the trade's own stop and target. Today that is crypto on one side and the xStock paper trades Langston measured on the other, but xStocks can now carry the figure too. **Each kind keeps its own price checks** — the trailing kind waits out a sudden price jump before acting; the other does not. Step 2 states which targets stay active under T2. | Matches the principle: old settings stop new risk, never the watch on existing risk. | It changes a safety rule you ruled yourself. The comparison itself needs no settings, but today the TEC reads its settings before it reaches it; **Step 2 must check that this order can be changed without weakening anything else** (see §5). |

### Restart during an outage (decision 5, new in r5)
| | option | what it does | for | against |
|---|---|---|---|---|
| **R1** ⭐ recommended | **Wait, don't quit** | At start-up, if the database cannot be reached, the engine keeps your B79.TEC rule — it does not trade or evaluate exits on missing settings — but it waits and retries instead of shutting down, and starts normally once the database answers. Because the settings load comes before the `#1217` alarm starts, R1 must report the wait itself from that early point. Once started, it must confirm that a paper session that was running before is actually running again — today a failed resume is logged and start-up carries on. Live mode still needs an explicit start. | Same as a price-feed restart: it comes back by itself. Your "never start with half the TEC's settings" rule stays intact. | Step 2 must list every start-up step that shuts down on a failed database read — at least the RTB refresh settings do, besides the TEC — and R1 covers all of them. |
| **R2** | Leave as is | Shut down; the process manager gives up after ten tries. | No work. | The engine can stay off after the outage ends, until someone notices. |

### Live (stated for agreement, not proposed here)
| | option | status |
|---|---|---|
| **L1** | **Stops sit at the exchange** — the exchange holds the stop, so it fires even if our server or database is down | **Already planned:** row 191 (CC-A), after row 190 (your pick). This paper asks only that you confirm X1 and L1 are the same principle, so paper behaves the way live will. |
| **L2** | Our own stops plus watching from memory, **with the order placed and checked against the exchange on recovery** | The fallback if L1 is not chosen at row 190. **Not X1 unchanged:** in live mode, booking a stop hit with no order at the exchange would close the trade in our books while it stays open at the exchange. So L2 has to place the order on recovery and then check it against the exchange's record. |

## 4. Recommendation

**E1 + X1 + T2 (as a direction) + R1, with L1 confirmed as the live answer at row 190.** X1b is worth pricing at Step 2 if a restart during an outage matters to you beyond R1. One principle across all of it, the same one the system already follows for prices: **when the engine cannot check its information, it stops taking new risk, it never stops watching the risk it already holds, and it comes back by itself.**

## 5. What you decide

1. **Opening trades:** E1 (refuse once settings are too old) or E2 (leave as is)?
2. **Paper positions:** X1 (keep watching from memory, book on recovery) or X2 (leave as is)?
3. **Live:** confirm that the row-190 decision should follow the same principle (L1, stops at the exchange), so the two batches do not answer the same question differently.
4. **The TEC's five-minute rule:** T1 (keep refusing every exit after five minutes) or T2 (keep comparing each position against the stop the TEC has already set)? **Choosing T2 sets a direction, not a commitment:** it authorises Step 2 to check that this comparison can run without the TEC first reading its settings. **If it cannot, the question comes back to you** — it does not quietly default either way. Without T2, X1 covers only the first five minutes of an outage.
5. **Restart during an outage:** R1 (wait and retry, then start by itself) or R2 (leave as is)?

## 6. What happens next either way
- On your picks: a Step-1 scope with numbered goals for the chosen options, plus two goals that apply whatever you pick: (i) find out why the failed error record did not crash the engine, and add a proper catch to both loops; (ii) the restart behaviour in §1e. Step 2 then lists **every database read the exit decision depends on, separately for crypto and xStocks: the positions, the settings, and the live price and its freshness check** — and every database read at start-up.
- **No new batch is created by this paper.** Item 2d is already on your agreed list (KD-94); the Step-1 scope adds its plan row on your pick. Rows 190 and 191 stay CC-A's.
- Not touched: the main Dashboard and the AI pages. `#1217` (the database-reachability alarm, item 2c) is the companion that makes an outage visible; this paper decides what the engine does during one.

## 7. What is not yet known
- The half-recovered case in §1a is reasoned from the code, not seen.
- The restart case in §1e is reasoned from the code and the process-manager settings, not seen; how long the process manager keeps trying is not known.
- What a record taken at the moment of a crossing must contain to price a fill (X1) — Step 2.
- Which targets stay active under T2, per kind of position — Step 2.
- Why the failed error record did not crash the engine (§1b).
- Whether the comparison against the stop already set can run before the TEC reads its settings, on each class (T2).
- Whether an xStock or crypto signal can still form during an outage. It does not affect safety — opening is refused either way today, and by E1 tomorrow — so it was not checked.
- The 60-minute / 11-position figures are from the November 16 read in `#1260`, not re-measured for this paper.

---

# PART B — TECHNICAL RECORD (cites at `92dabf069` unless stated)

**Ref note:** r4 cited `d32e32519`. Between `d32e32519` and `92dabf069` the only changes under `server/`, `shared/` and `ecosystem.config.cjs` are `server/db-pool-alerts.ts` and three test files (`git diff --stat d32e32519 92dabf069`), and no r4 cite is in them, so every r4 line number carries over unchanged.

### B-1a. Entry-side settings
- Module-constants cache: `server/services/module-constants-service.ts:51` `CACHE_TTL_MS = 60_000`; `:68` `STALE_WARN_MS = 5 * 60_000`; `:69-80` warns and serves the last good values (stale-while-revalidate); the comment at `:351-353` says "bounded + logged" — in code, logged only, no ceiling.
- TEC ceiling: `server/services/trailing-exit-controller.ts:193` `CONFIG_TTL_MS = 60_000`, `:198` `CONFIG_MAX_STALENESS_MS = 5 × CONFIG_TTL_MS`; `:354-363` throws `TEC_STALE_FAIL_CLOSED` (gated on `lastSuccess > 0`); rationale `:196-197`.
- **§1a correction (r5):** the opening path is `continuousPromotionInterval = setInterval(async …)` at `server/services/active-execution-engine.ts:1330`. Its first awaited statement is `storage.getActiveOpenPositions(this.mode)` at `:1336`, then `buildSettingsFromGuardrails` at `:1337`; `:1338-1346` halts admissions for the tick when the slot cap is unreadable (`GUARDRAIL_READ_FAIL`). `:1336` sits outside any try, after two in-memory guards (`:1331`, `:1334`); in a full outage it rejects and the tick ends before `checkRtbPromotion` (`:1360`) is reached. **The event-driven route differs:** `checkRtbPromotion` wraps the same reads in a try at `:6052-6080` and turns a throw into the P19-B8.7 `GUARDRAIL_READ_FAIL` halt — a designed refusal on a failed read (`notePromotionGlobal(...'guardrail_read'...)`, then return). **Neither route checks settings age** — that is the gap E1 fills. r4's "only by luck: opening a trade means writing to the database" named the wrong mechanism. Further refusal sites on the same path, by later reads: `getMoneyHeld` (`server/services/guardrail-settings.ts:191+`, throws `MoneyHeldUnavailable` on any read failure), `trade-safety.ts:402-410`, `:416-421`, `:446-450`, `:768-772`, `:808-809`; engine `:6072` halts promotion.
- Partial-recovery hole: reasoned from `:1336-1337` succeeding while the module-constants refresh fails and serves `:69-80` last values. **NOT SEEN** (no outage of that shape on record).

- **Loop periods (Langston r5 correction 4):** opening loop `active-execution-engine.ts:1251-1257`, DB row `rtb_promotion_loop_interval_ms`, live 30000 ms; monitor `:787-790`, DB row `monitoring_interval_ms`, live 1500 ms. Both rows `active_execution|*|*|*|*`, updated 2026-05-05 15:24:26Z, read via `dt-sql` 12-04.
- **Settings age (Langston r5 correction 1):** the refresher is a `setInterval` with a per-module `prefetchModule(moduleName).catch(...)` (`module-constants-service.ts:533-544`), so it survives the outage; the first successful tick resets the age within one 60 s TTL. During the outage the age is unbounded and nothing refuses on it; E1 rests on the §P parity argument.

### B-1b. Paper exits
- Cycle `active-execution-engine.ts:1891` (`monitoringCycle`, re-entrancy guard `:1893-1896`); positions read `:1911`; exit check `:1915`, which re-reads positions `:2599`. Error handler `:1919-1933` logs "Monitoring cycle error" then `await storage.createActiveTradeLog` → `server/storage.ts:4496-4499` (bare awaited insert, no catch). `finally` `:1934-1935` resets the flag. Driven by `setInterval(async …)` `:1564-1568` plus initial call `:1571`.
- 11-16 figures: `#1260`, Langston-concurred at filing `1571760811435761698`.
- **M-1 chain (Langston r1; re-confirmed r2):** `evaluateTECExit` `server/services/tec-evaluator.ts:277` → `resolveTECConstants` first statement `:279` → `resolveTECConfig` `:251` → `trailing-exit-controller.ts:338-374`: schedules a self-heal refresh `:346`, then throws `TEC_STALE_FAIL_CLOSED` `:354-361` or `TEC_CACHE_MISS_FATAL` `:365-373`, ahead of the engine's stop check (comment `active-execution-engine.ts:3760`; sole call site `:4314`). The rule ruled at B79.TEC protects the TEC's own switch, not the trading kill switch (r8, Coltrane r6 point 3, re-derived at `06cf624af`): `trailing-exit-controller.ts:188-191` names `break_even_enabled` as the "kill-switch key"; the refusal `:353-361` reads "Refusing to honor a stale kill-switch snapshot". The trading kill switch is `killSwitchTripped` from `getGuardrailsV2` (`guardrail-settings.ts:261`, `:295`). ⇒ decision 4.
- **T2 restated (Langston r5 blocker, re-derived at `f475667b6`):** `active-execution-engine.ts:4357` `useTrailing: true` (literal); `tec-evaluator.ts:365-366` `const atrUnavailableForTrailing = !(input.atr > 0); if (!input.useTrailing || atrUnavailableForTrailing) {` — the hard stop/target floor runs only when ATR ≤ 0. Crypto (ATR stamped): trailing owns stop and target; the row's stop is only the seed (`trailing-exit-controller.ts:951` `currentStopPrice: initialStopPrice`). Ratcheted stop: `trailingStates` Map `:897`, field `currentStopPrice` `:709`; breach test `:1635` `return currentPrice <= state.currentStopPrice;` (settings-free). File-persisted: `trade-safety.ts:1022` `TRAILING_STATE_FILE = '/tmp/trailing-states.json'`, loaded by `loadTrailingStates` `:1040`. Obstacle: `tec-evaluator.ts:279` `resolveTECConstants(input.context)` runs first. xStock leg is structural (r7, Langston r6 hand-over 2, re-read at `e709dc315`): `active-execution-engine.ts:4256` `const atrAtOpen = metadata?.atr_at_open ? parseFloat(metadata.atr_at_open) : 0;` feeds `atr: atrAtOpen` at `:4330`, so an absent key and a literal `'0'` both give 0 and the floor arm runs; the stored value '0' itself remains Langston's 11-20 measurement (B-ATR-SOURCE-FIX), NOT RE-READ. **Reboot scope (Langston r6 hand-over 1, his measurement, not re-read by me):** `TRAILING_STATE_FILE` is under `/tmp`; staging's tmpfiles line `D /tmp 1777 root root 30d` with `systemd-tmpfiles --create --remove --boot` empties it at boot, so a reboot re-seeds from the row's stop (`trailing-exit-controller.ts:951`); host up since 2026-03-30, never exercised. The file's integrity exposure is already homed at `#979` / `B-SHARED-TMP-ISOLATION`. **r8 — the branch is per position, by recorded ATR, not per class (Coltrane r6 point 2, re-derived at `06cf624af`):** floor arm `tec-evaluator.ts:365-366` when ATR ≤ 0; trailing path `:392` `if (input.useTrailing && input.atr > 0)`; `:479` `target_hit_no_trailing`. Positive ATR alone does not enable trailing: `trailing-exit-controller.ts:515-516` `trailingEnabledForPath`. xStock signals may now carry positive ATR: `signal-orchestrator.ts:1730` `atr: marketContext?.atr ?? sizingContext.atr`. This supersedes the r7 hand-over-3 note about `B-ATR-SOURCE-FIX`. The two arms differ on a halt: `server/tests/unit/b-xstock-atr-record-tec.test.ts:201-216` ("the floor exits at once; the state machine defers"); Coltrane's replay (400 s silence; the floor took the first 94 bid against a 95 stop, the state machine deferred two bids and took the third 36 s later) is his measurement, **NOT RE-READ**. Persistence: a raised stop is written to the row (`active-execution-engine.ts:4487-4490`); the file save is debounced (`trailing-exit-controller.ts:645-655`); `loadTrailingStates` carries on when the file is missing or unreadable (`trade-safety.ts:1042-1051`).
- **M-2 (Langston r1, confirmed r2; widened r5):** no `.catch` on either `setInterval(async …)` — the monitor `:1564-1568` and the opening loop `:1330`. `process.on('unhandledRejection')`, `uncaughtException` and `--unhandled-rejections` are absent from code (`git grep` at the ref, `*.md` and tests excluded; Langston's positive control: the same instrument returns 6 `process.on(` sites in `server/`). Live `pm2 jlist` (staging, 12-04): Node v20.20.0, `node_args` `['--experimental-specifier-resolution=node','--env-file=.env']` — no flag changing Node 20's default, which terminates the process on an unhandled rejection. So either something outside our code catches it, or the rejection is not reached as reasoned. PM2 recorded no process event 11-16 03:38:50Z → 06:08:08Z (Langston's read, **NOT RE-READ** by me); B-7 shows no crash banner in the error log. **DISPOSITION: folded into this batch** — Step-1 objective.
- REVIEWER (r1): claim-only · "what other paths could still evaluate exits while DB reads fail?" · no contradicting path named; leads: legacy `trading-engine.ts:677` `monitorActiveTrades` (DB-dependent, no caller found), portfolio-manager flatten paths (each begins with a DB read), the TEC (no independent exit trigger); catch-handler survival unverified · re-derived n. A lead list, not evidence that no other path exists — Step 2 runs the full entry-point census.

### B-1c. Live
- No live order placer: `server/services/execution/types.ts:166-168` ("future `LiveOrderPlacer` (B7)"). The only code that ever placed a venue stop is the dead legacy `trading-engine.ts` (`#578`). `getMoneyHeld` refuses live mode outright ("live money held is the exchange balance (Phase 21)").
- `#563 B-VENUE-RESTING-EXITS` (`RUNNING_ISSUES.md:189`), plan row 191 (CC-A, QUEUED, after row 190); row 190 (CC-A, Kyle picks) — `SPRINT_TO_LIVE_PLAN.md:591-592` (Langston r2 confirmation).

### B-1d. Refuse-and-keep
- `active-execution-engine.ts:2472`, `:4911`; `active-engine-service.ts:1297` (critical `close-record-unresolved-*`). Close writes are all database writes: engine `:5617`, `:5627`, `:5635`, `:5790`; refuse-and-keep `:5206-5209`, its alert `:2456-2477`. Balance is derived from the trade tables (`:7838`).

### B-1e. Restart (new r5)
- Boot: `server/index.ts:329-336` — `primeTECConfig()` failure logs `[TEC_BOOTSTRAP_FAIL]` and calls `process.exit(1)`; comment `:326-328` "No degraded boot, no env-flag override" (B79.TEC scope §1 #4, #5, #15). Then `loadTrailingStates` `:338-341` from the trailing-state file (`trade-safety.ts:1022-1046`). `resumeActiveEngines` (`active-engine-service.ts:1630-1663`) loads no positions; the engine re-reads them per cycle.
- Live PM2 (`pm2 jlist`, staging, 12-04): `autorestart: true`, `restart_delay: 5000`, `max_restarts: 10`, `min_uptime: 30000`, `restart_time: 726`, `unstable_restarts: 0` — matches `ecosystem.config.cjs`. A boot that exits inside 30 s counts as unstable; after 10, PM2 stops restarting.
- Watchdog: `dawntrader-watchdog.timer` (every 5 min) runs `server/scripts/staging-liveness-watchdog.mjs`, `:26` "Detection-only: this script never restarts anything."; `:352` alert title "STAGING DOWN — pm2 process not online". Root crontab has no pm2 restart; the deploy user has no crontab.
- Further boot exits (r5 reviewer hit, re-derived at the ref): `server/index.ts:511` exits when the per-class `rtb_config.refresh_interval_ms` rows are unreadable via `getCachedNumberRequired` (module-constants cache), after the TEC prime — so it bites once R1 lets the TEC prime wait. `:87` exits only after its database, file-cache and bootstrap layers are all exhausted, so it is not an outage exit. `:1007` (asset-class instance pre-warm) and `:1021` (`xstockSpotScanner.start`) also exit on a throw; whether either reads the database is **NOT RE-READ**. ⇒ R1's Step 2 lists every start-up database read.
- **Window (r8, Coltrane r6 point 5, re-derived at `06cf624af`; withdraws r7's 2-3 minute figure):** the TEC prime retries per class with waits `[2_000, 4_000, 8_000]` (`trailing-exit-controller.ts:1449`, present since B79.TEC `01fa39912`; loop `:1531-1533`); its comment `:1442-1448` bounds an attempt by the pool's 10 s connect and 30 s query timeouts. Against PM2 `min_uptime: '30s'` (`ecosystem.config.cjs:41`), whether a failed boot counts as a quick exit depends on how the outage presents (fast refusal vs a hanging connection) — **not known**, so how long PM2 keeps restarting is not known.
- Boot order (`server/index.ts`): `:289` module constants, `:331` TEC prime, `:602` `resumeActiveEngines`, `:742` db-pool alerts (where `#1217` is wired), `:1650` `healthMonitor.start` — whose `SELECT 1` (`health-monitor.ts:618-620`) feeds `#1217`. So nothing reports a start-up wait. `resumeActiveEngines` swallows its own errors (`active-engine-service.ts:1760-1763`, "Don't throw - allow server to continue starting"); live needs an explicit start (`:1754-1756`).
- **DISPOSITION: folded into this batch** (R1, Step-1 objective). Outcome class per rule 24: working-as-designed-but-unaddressed — the fail-closed boot is a ruled decision (B79.TEC); the missing recovery after PM2 gives up is the unaddressed half, so it goes to Kyle as decision 5, not as a fix.

### B-2. E1 note (Langston r1)
- E1 declines at the call site with a Filter Diagnostics reason — never a throw into the shared cycle handler (B-1b shows where such a throw goes).

### B-3. Exit price input (K-3, Langston r2)
- Crypto exit path reads `priceCache` (in-memory), imported at `active-execution-engine.ts:303`.
- xStock: `server/asset_classes/xstock_spot/price-liveness.ts:141-146` reads `xstock_spot_ticker_snap` (a database table); its one engine call site is `active-execution-engine.ts:7005`, on the **open** path. `server/asset_classes/xstock_spot/active-dispatch.ts:72-80` records the entry freshness gate moved to the in-memory tick (`#1222`). The xStock exit check reads `getLatestEquityTick(position.symbol)` at `active-execution-engine.ts:2769` (imported `:413` from `passive-archive/equity-spot-archiver.ts`, an in-memory Map read at `:237`); the design comment `:2750-2760` names the in-memory latest-tick store; `:425-427` / `:2802` state the exit path never awaits a DB read for σ. **The residual is σ, not price:** `getCachedSigma` is memory-only (`sigma-rate-cache.ts:80`), its refresh is a non-blocking DB query; during an outage the entry ages past `sigma_max_age_ms` and is dropped (`:84-88`), null σ puts the staleness ceiling on its floor, and fresh marks are refused as stale per symbol, loudly (`_recordPriceSkip` `:918` + the escalation rail; mark ceilings `:2822-2847`). Home: `#566` (`RUNNING_ISSUES.md:187`, OPEN). Langston answered this at the ref in r3 `1578392012820844666`.

### B-4. Question (a) — settings age vs data age
- Settings: B-1a (60 s cache, 5-minute warn, no ceiling outside the TEC). Other 60 s config caches — **r8 correction (Coltrane r6 point 3): these do not carry an old copy; after expiry a failed re-read returns null and the step refuses**, e.g. `fill-safety-config.ts:67`, `:92-97` → `active-dispatch.ts:201-205` blocks the xStock fill: `server/asset_classes/xstock_spot/fill-safety-config.ts:54`, `price-liveness.ts:77-78`, `close-fill-contract-config.ts:59-60`, `depth-gate-config.ts:47-48`, `exit-strategy-replay-service.ts:84`.
- Signal age: `server/core/rtb/ready_to_buy_service.ts:1871` `entry_gate.rtb_plan_max_age_ms` (stale-plan limit, OFF — `:1887-1896`, `plan-age-limit.ts:8-9`); `:1903` `entry_gate.promotion_price_max_age_ms` (300000 ms), measured from `lastPricedAt`, the last successful re-price (`:1920-1924`).
- Price age: `crypto-touch.ts:152` `EXIT_TRIGGER_MAX_AGE_MS = 2_000`; `:71` `ENTRY_FILL_TOUCH_MAX_AGE_MS = 8_000` (resting maker entries, `active-execution-engine.ts:2060-2065`); `level_build_max_age_ms` 60000; xStock `active_fill_max_age_ms` (`fill-safety-config.ts:45`, `:85`; `active-dispatch.ts:88-98`, `:216-230`); xStock mark ceilings B-3.

### B-5. Question (b) — what keeps arriving
- Crypto ticks: `kraken-websocket-adapter.ts:385-387` emits synchronously (call site `:1180`); listener `live-pricing-adapter.ts:1637-1656` calls `updateCache` inside a try/catch ("Subscriber error must not propagate back to ws-adapter"). `updateCache` (`:1177` to about `:1335`) contains no `await`, `db.` or `storage.` (positive control: 13 lines in that file contain `await `).
- Crypto bars and volume: `ohlc-cache.ts:77-105` serves memory while fresh (TTL 300 s, `:50` `DEFAULT_TTL_MS`), else `krakenService.getOHLCData` (`server/exchanges/kraken/kraken.ts:269`; `:300` `makePublicRequest('OHLC', params)` — Kraken public REST; candles carry volume `:318-327`). Callers: `signal-orchestrator.ts:1992`, `:2488`, `:2740`; `fx5-scanner.ts:895`, `:935`; `market-scanner.ts:733`; `vts-runner.ts:1450`, `:3002`, `:5645`; `regime-inputs.ts:149`; `pair-correlation.ts:116`.
- xStock ticks: `equity-spot-archiver.ts:215` `latestEquityTick` Map, written `:340`, `:349-351`, `:357`, before `bufferTickerSnap` `:360`. 24h volume/vwap go only to the DB buffer (`:370-371`).
- xStock signal bars: `server/asset_classes/xstock_spot/scanner.ts:595` `getOHLCDataBatch(symbolList, 15)` → `server/services/xstock-ohlc-cache.ts:343` / `:723` → `ohlc-aggregator.ts:242` (database); a hit inside the 300 s TTL (`:72` `DEFAULT_TTL_MS`) is served from memory (`:227`). r8 (Coltrane r6 point 4): bars still reach the engine over the socket (`equity-spot-archiver.ts:136-153`, `bufferOhlcBar`), but the scanner reads them from the database; on its first outage cycle it can fail sooner on its ticker query (`scanner.ts:636-650`, `xstock_spot_ticker_snap`).
- Recording: `ticker-batch-writer.ts:154-192` — permanent error drops and alerts (`:167-173`); transient error re-buffers (`:175-176`); at the cap the oldest rows are shed permanently with `alertWriterShed` (`:177-186`). Verified on the xStock path. xStock bars differ: at the bound new frames are refused and accepted ones kept, with an alert (`passive-archive/ohlc-batch-writer.ts:800-809`). **Crypto recording path NOT RE-READ.**

### B-6. Question (c) — paper watch, reconnect
- No in-memory position copy between cycles: positions come from `storage.getActiveOpenPositions` (`server/storage.ts:4453-4459`, a direct select) at `:1911` and `:2599`; stop and target live on the position row (`shared/schema.ts:2129-2130`), parsed `:3670-3671`, passed `:4321-4322`. Per-position try `:2697-2698`, caught `:3971-3973`.
- Reconnect: no catch-up path. `reconcileIncompleteTrades` (`active-engine-service.ts:588`) has one caller, the paper stop flow `:1336`. The next cycle (`server/services/active-execution-engine.ts:1564` `setInterval(…, periodMs)`; period = DB row `monitoring_interval_ms` `:787-790`, live 1500 ms via `dt-sql` 12-04) re-reads positions and evaluates at the current price, so a gapped stop books the current price — consistent with 3n.u criterion 2 (Kyle 09-20) and with feed-reconnect behaviour.
- **Crossing ≠ fill (r8, Coltrane r6 point 1, re-derived at `06cf624af`):** a recovered cross leaves the position open; a still-crossed stop closes via `closePosition` (`active-execution-engine.ts:3955`), whose fill walks the bids (`server/services/execution/order-placer.ts:130-132`, `closeFillFull`); xStock depth is a database read (`server/services/execution/depth-source.ts:129-135`, reached through `getDepthSnapshot` at `active-execution-engine.ts:5041`; exit price `:5107`). X1 covers filled positions only — pending entries branch at `:3462`. Coltrane's fill test (2 units at best bid 100, 100 bp penalty → 100; 1 unit displayed → 99.50) is his measurement, **NOT RE-READ**.
- Pool limits (`server/db.ts`): query 30 s / statement 25 s `:91`/`:94`; idle-in-transaction 60 s `:97`; connect 10 s `:100`.
- Detection companion: `#1217` alarm writes through `server/services/system-alerts.ts` `addAlert` (`:496`) to `ALERTS_FILE` `/var/log/dawntrader/system-alerts.jsonl` (`:50`), wired at `server/db-pool-alerts.ts:749-751`; its reachability input rides the health monitor's existing 5 s `SELECT 1` (`server/db-reachability-probe.ts:2`).

### B-7. November 16 log (re-read r5)
- Source: staging `/var/log/dawntrader/error__2026-11-17_00-00-00.log.gz`. 1,452 "Monitoring cycle error" lines 04:20:58 → 05:20:27, about every 2 s; no Node crash banner in the window. `TEC_STALE_FAIL_CLOSED` 39,872 lines in the file (35,876 `xstock_spot`, 2,926 `crypto_spot`); last 05:20:30 (DRV/USD `crypto_spot`, cache age 3,628,855 ms). Population: that one rotated error log, whole file.

## 8. Review record
- r1 REVIEWER line: B-1b.
- **Langston r1 (`1578364915461136538`): framing right, not ready for Kyle.** Folded in r2: M-1, M-2, M-3 (restart durability → X1 against, X1b), M-4 (L2 placement and reconcile), M-5 (plan row), E1 call-site note.
- **Langston r2 (`1578369340648980562`): M-1..M-5 land; not yet for Kyle.** Folded in r3: K-1 (plain-language Part A, every cite to Part B), K-2 (T2 authorises a Step-2 check and returns to Kyle), K-3 (per-class exit-read census).
- **Langston r3 (`1578392012820844666`): K-1 and K-2 land; K-3 answered at the ref.** Folded in r4 (σ residual, B-3). Cleared for Kyle.
- **KD-195 (Kyle via PM, recorded `bc77dbd7a`; Langston position `1578428250705760277`): sent back for three plain-language answers and the comparison with prices / stale data / restart.** r5: §A (a)(b)(c), §P, §1a corrected (the failed position read — a designed P19-B8.7 refusal on one route, an uncaught error on the interval loop; no rule on settings age — not "writing to the database"), §1e + R1 / decision 5 (restart during an outage), §1b widened (Node 20 default, second uncaught loop), B-1e, B-4..B-7. Part B re-anchored to `92dabf069` (ref note above).
- REVIEWER r5: claim-only · five load-bearing claims (positions not in memory; no catch-up; prices keep arriving, crypto bars by REST; a restart can leave the engine down; the opening refusal is a side effect) · HITS: (A) `checkRtbPromotion` `:6052-6080` has a designed P19-B8.7 refusal on a failed read — §1a/§P/E1 narrowed; (B) further boot exits `index.ts:511`, `:1007`, `:1021` — R1 widened to every start-up read; (C) both bar caches hold 5 min — §A(b) narrowed; (D) trailing state and paper-maker refusals carry in memory, the positions list does not — already B-1e, no change · re-derived y (at `92dabf069`). Scope of two absence claims, stated: "nothing else restarts it" rests on the watchdog file and the root crontab (B-1e) only, and "no catch-up on reconnect" on the one-caller read of `reconcileIncompleteTrades` (B-6) only; a repo-wide census of restart and reconnect hooks was **NOT RE-READ**.
- **Langston r5 (`1578440515899097263`): BLOCKER — T2 mis-framed, splits by asset class; restate as "keep comparing against the stop the TEC has already ratcheted to". Corrections: (1) §1a "hour-old" inflated; (2) watchdog `:26`/`:352`; (3) path-qualify the Kraken and xStock cache cites; (4) read the loop period or drop the adjective. Accepted §A, §P, §1e/R1, E1, X1, L1 and the two absence scopes; ruled ON REPORTED FACT on the 11-16 figures, the `pm2 jlist` read and B-7's census.** r6: all re-derived at `f475667b6` and folded — T2 row, decision 4, §7, §A(c), X1 against-(3), §1a/E2, Part B T2 entry + loop periods + settings age; also path-qualified B-6's `:1564` (same class as (3)) and replaced "about two seconds" with the live 1.5 s. No new rows, no new slot.
- **Langston r6 (`1578442582906638451`): CLEARS THE BLOCKER — PROCEED to Coltrane.** Re-derived every T2 cite at `853b5fbed`; upgraded "the comparison needs no settings" to measured (`shouldClosePosition` `trailing-exit-controller.ts:1604-1635` reads no settings, awaits nothing). Three hand-overs, folded in r7: (1) process restart keeps the stop file, a reboot empties it — §A(c), X1 against-(3), Part B; (2) xStock leg cited at `:4256`/`:4330`; (3) scope note for after `B-ATR-SOURCE-FIX` — T2 row, Part B. Ruled ON REPORTED FACT, none load-bearing: live 30000/1500, the 11-16 figures, `pm2 jlist`, B-7's census, `atr_at_open` = '0'. No new rows, no new slot.
- **Coltrane r6 (16:10:09Z, read at `5ae5a2683`): supports E1 + X1 + T2 as a direction + R1 for paper, L1 as the live posture; five revisions, folded in r8:** (1) a crossing is not a fill — §A(c), §P, X1, B-6; (2) T2 is per position by recorded ATR — T2 row, B-1b; (3) old settings: some readers refuse, and the TEC rule protects break-even, not the kill switch — §A(a), T1, B-1b, B-4; (4) what keeps arriving on xStocks — §A(b), B-5; (5) cold start is not running-process detection — §P, §1e, R1, B-1e. No new rows, no new slot.
- REVIEWER (r8): object handed (Coltrane's cites) · "do these lines say what he says?" · every cite held at `06cf624af` · re-derived y. His two replays (B-1b halt, B-6 fill) are his measurements, **NOT RE-READ**.
