# B-DB-UNREACHABLE-POSTURE — STEP 1 SCOPE

change-class: architecture
Issue: `#1260` · Plan: CC-B list item **2d**, Kyle-agreed under KD-94; `SPRINT_TO_LIVE_PLAN` row **59g4a**, after 59g4 (objective 7) · Owner: CC-B (NEW Claude)
Decisions: KD-94 (Kyle 2026-11-16), KD-195 (2026-12-04), **KD-196 (2026-12-05, `DECISIONS.md` row 220, `2170b576c`)**
Options paper (the Step-1 decision record, with every cite): `B_DB_UNREACHABLE_POSTURE_OPTIONS_PAPER.md` r12 `a3c0c4814` — §K is Kyle's decision, Part B the technical record. This scope does not repeat its cites; it points at them by section.
Status: **draft r1 — for Langston, then Coltrane.** No code.

---

## 0. What this batch is for

When the database cannot be reached, DawnTrader today stops watching open paper positions (`#1260`: 11 positions unwatched for about an hour on 2026-11-16), keeps opening on settings of unlimited age if the database half-recovers, and shuts itself down for good if it restarts during the outage. KD-196 sets the rule: **when the engine cannot check its information it stops taking new risk, never stops watching the risk it already holds, and comes back by itself** — and, during an outage, a position exits on its stop or its original target from live prices.

**Out of scope:** live mode (rows 190/191, CC-A — KD-196 is carried there); the main Dashboard and AI pages (2026-10-19 rule); the database-reachability alarm itself (`#1217`, item 2c, companion).

## 1. Settled readings (KD-196 §K)

| reading | settled as | by |
|---|---|---|
| 1 — which stop | **the stop in force when the database was lost.** Identical to the original stop today: all 12 `trailing_enabled_*` / `break_even_enabled` rows are false (paper B-K1). | OLD Claude `1578756510035607553`; rows 190/191 amended `b8be0ad68`. Langston: pending on r12. |
| 2 — paper booking price on recovery | **Step 2 design item** (crossing level / price recorded at the hit / price at return, judged against 3n.u criterion 2). If Step 2 cannot honour K1 it goes back to Kyle. | proposed; Langston pending |

## 1a. Two boundaries Langston set on KD-196 (ACK `1578754369766035540`, folded here)

- **Live prices means prices that pass today's exit freshness ceiling** — never the last cached price. KD-196 relaxes the age of the last *database* read (settings, positions), not the freshness of the price an exit is decided on. The exit-side price-freshness standard is unchanged (Kyle ruled on it separately). A position whose price fails that ceiling is "a hit that cannot be detected" and keeps today's handling.
- **The stop and original target must be held without the database.** Step 2 states, per class, which in-memory copy the outage comparison reads (the last good read of each open position) and proves nothing on that path fetches a stored row at exit time. **A restart during an outage has no such copy**: unless Kyle approves X1b (objective 4), that case cannot honour K1 and is named back to Kyle as such, never left to fall through silently.

## 2. Objectives and verification

⚠️ **No database outage is induced on staging without Kyle's say-so.** Each objective's proof is (a) an automated test that fails the database deliberately, mutation-proved (the test goes red with the change reverted), and (b) a staging read that shows normal operation is unchanged. Step 2 proposes whether a controlled staging exercise is worth asking Kyle for; until he says yes, the outage legs are **PROVEN IN TEST, NOT OBSERVED ON STAGING**, and the completion report says so in those words.

| # | objective | verification |
|---|---|---|
| **1** | **E1 — opening refuses on settings that are too old.** Once the settings an opening decision reads are older than a limit (proposed: the TEC's five minutes, with a grace period), the signal is refused with a named reason that shows in Filter Diagnostics. Step 2 lists every setting that decides an opening, per class. | (a) Test: stale age past the limit ⇒ refusal with the reason; within the limit ⇒ no refusal; mutation-proved. (b) Staging: the reason is listed in Filter Diagnostics and records **zero** refusals across a normal 24 h window (it fires only on genuinely old settings). |
| **2** | **X1 + K1 for paper — keep watching from memory.** While the database cannot be reached, the monitoring cycle keeps comparing each filled open position from its last good read against **the stop in force at outage start and the original target**, from live prices that pass today's exit freshness ceiling (§1a). A hit is recorded (time, price seen, level) and **is the exit**: on recovery the position closes even if the price came back, booked once against exactly one record, or refuse-and-keep with the critical alert (B-CLOSE-WRITER-COSTS contract). Pending entries excluded. The database calls on the cycle's path (status line, P&L update, open count) no longer block the comparison. Booking price per reading 2. | (a) Test per class (crypto, xStock): database reads fail ⇒ a stop hit and a target hit are each recorded; on recovery each books once; price recovered before recovery ⇒ still closes; no matching record ⇒ position kept + critical alert. Mutation-proved. (b) Staging: a normal-operation window shows exits unchanged (same exit-reason mix as the prior window, by class, with counts). |
| **3** | **K1 on the TEC's outage path.** During an outage the TEC's stale-settings refusal does not stop the stop/target comparison; with break-even, trailing or moon-bag settings unreadable the position exits at its original target; the sudden-jump check is unchanged. **K1 engages only while the database cannot be reached** — when the database answers, today's TEC behaviour is untouched. Step 2 defines the outage test and shows (i)–(iii) of the paper's K1 row. | (a) Test: outage + settings past five minutes ⇒ comparison still runs and exits on stop/original target; database reachable + settings stale for another reason ⇒ today's refusal still fires. Mutation-proved both ways. (b) Staging: zero `TEC_STALE_FAIL_CLOSED` change in a normal window. |
| **4** | **X1b priced.** The cost, the risk and the build of a local file that lets a restart during an outage keep watching (the one case where no stop is watched at all) — put to Kyle through PM. Built only if he says so. | A priced proposal in the pre-audit; Kyle's answer recorded in `DECISIONS.md`. |
| **5** | **R1 — a restart during an outage waits instead of quitting.** Every start-up step that exits on a failed database read today (the settings warmup first, then the TEC prime, the RTB refresh settings and the rest — Step 2 enumerates them all, repo-wide) waits and retries; the wait is reported from that early point (before `#1217` starts); once the database answers the engine starts normally and confirms a previously running paper session is actually running again. The B79.TEC rule holds: nothing trades or evaluates exits on missing settings. Live still needs an explicit start. | (a) Test: database unreachable at boot ⇒ no exit, a wait report, then normal start when it answers; the paper session resumes and is confirmed. (b) Staging: the next deploy's boot is unchanged (same boot log order, restart count +1). |
| **6** | **The unguarded loops.** Find out why the failed error record on 2026-11-16 did not crash the engine (paper §1b, M-2), and give both repeating loops — the monitoring cycle and the opening loop — a proper catch so a rejected tick is logged and the next tick runs. | (a) The cause stated with its line, or stated as not found. (b) Test: a throwing tick in each loop ⇒ logged, next tick runs. |
| **7** | **The plan row for item 2d** in `SPRINT_TO_LIVE_PLAN.md`, under KD-94, positioned relative to rows 190/191 and `#1217`. | Row 59g4a, added with this scope (after 59g4, pointing at rows 190/191 for live), the tally recounted; it exists at the ref. Its status cell moves with each step. |

## 3. Architectural read (1.a)

- **System Impact Map §6.5 Trailing Exit Controller** — ⚠️ **stale**: it says "Referenced in Phase 5" and names the Paper Execution Engine (renamed 2026-07-03) as its consumer. **DISPOSITION: folded into this batch** — Step 10 rewrites the entry.
- **System Impact Map "B79.TEC config-cache subsystem"** — the five-minute ceiling is fail-closed *"because TEC's `break_even_enabled` is a kill-switch key"*; B-TEC-SELFHEAL made it self-healing. Objective 3 narrows it, during an outage only, to Kyle's rule.
- **System Manual §3.4 Monitoring Cycle / §3.5** — the 1.5 s cycle and the xStock per-position price-age ceiling (`#548`); objective 2 runs inside both and keeps the xStock ceiling (a hit it cannot see stays "today's handling").
- **System Manual "Boot-order invariant (B72 hotfix)" and §17.5 Engine Boot Disposition** — the warmup must run before the boot orchestrator; `resumeActiveEngines` is the one owner of boot disposition. Objective 5 keeps both orders and adds the wait.
- Silence: neither document says what happens to open positions during a database outage. That is the gap this batch fills; Step 10 records it in both.

## 4. Provenance (1.b) — tier 1, behaviour changed

Corpora searched: `git log -S` (not path-limited), `BATCH_CATALOG.md`, `RUNNING_ISSUES.md`, the paper's Part B.

| component | introduced | intent, quoted | disposition |
|---|---|---|---|
| TEC staleness ceiling (`CONFIG_MAX_STALENESS_MS`) | `01fa39912` B79.TEC, 2026-05-08 | *"Background TTL refresh: coalesced via `tecConfigRefreshInFlight`, max-staleness ceiling 5×TTL → fail-closed throw `[TEC_STALE_FAIL_CLOSED]`"*; the fix it was part of: *"BE-latch fired for new VTS/paper trades despite `break_even_enabled = false`"* | **(2) relevant, update to today's intent** — it protects a switch from being obeyed stale; KD-196 says that protection must not stop the stop/target watch during an outage. |
| Monitoring cycle's database reads | paper Part B-1b | reads positions each cycle; error handler awaits a database insert | **(2)** — X1 keeps the reads when the database answers and falls back to memory when it does not. |
| Settings stale-while-revalidate (B65.1) | paper Part B-1a | *"bounded + logged"* in comment; logged only in code | **(2)** — E1 adds the bound the comment already promised. |
| Boot hard-fail on settings (B72 warmup, TEC prime) | B72 hotfix `c1afdfac`; B79.TEC | *"HARD-FAIL on any class"* (`01fa39912`) | **(2)** — R1 keeps "never start on missing settings" and replaces "quit" with "wait". |

Tier 2 (read only): `#1217` reachability signal — a candidate for the outage test in objective 3, decided at Step 2.

## 5. What Step 2 must produce

The two §1a boundaries, shown in code per class. Every database read the exit decision depends on, **per class**: positions, settings, the live price and its freshness check; every database read at start-up; the outage test; the paper booking price (reading 2); the X1b price; and the mutual-exclusion check between the monitoring cycle and any other exit path (paper B-1b reviewer leads).
