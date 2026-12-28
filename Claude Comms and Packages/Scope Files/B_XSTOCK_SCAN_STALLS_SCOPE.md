# B-XSTOCK-SCAN-STALLS — SCOPE (Step 1, r2)

change-class: architecture

- **Owner:** CC-C (ANALYST Claude). **Reviewer:** Langston.
- **Step 1 APPROVED** by Langston (Discord reply to `1585621223356764173`, re-derived at `8f2abd039` ~12:30-13:05Z). He set F-1 to F-6 as corrections that must land before Step 2's first read. **r2 folds all six** (§9.4 disposition 1). F-1 is folded with one refinement, stated at §2.4.
- **Placement:** `MASTER_PLAN.md` ANALYST item 3 (KD-226, 2026-12-06). **Started now by Kyle under KD-266 (2026-12-24, `pm/DECISIONS.md`)**, ahead of 124b's close, as Steps 1-2 only. No `SPRINT_TO_LIVE_PLAN.md` row carries this batch, so there is no row cell to write (Step-1 item 3 does not apply).
- **Why `architecture`:** any fix lands in the engine clock or the xStock scan loop, which every time-driven subsystem depends on (System Impact Map 3.1, blast radius HIGH). Steps 1-2 change no code.
- **Evidence date:** every reading below was taken 2026-12-24 at about 10:40-11:30Z. Code is quoted at `origin/migration/aws-supabase` `8f2abd039`. Staging serves `bf656884c` (deploy record, 2026-12-07T08:39:45Z, cc-a).

## 0. Kyle's words and the conditions that bind this scope

KD-266, Kyle (relayed by PM, msg `1585613503992172635`): *"please run the engine freeze study. It should be an investigation. Provenance, source code, system impact map, system manual, previous batches that have worked on this. Did it happen in the months leading up to it, or is it only in November? So make it a proper investigation, not just a study."*

Binding conditions:
- **C-K1:** paper mode only. Steps 1-2 now. **No code until row 124b's code lands.**
- **C-K2:** no live xStock reads and no graded observations from Dec 24 18:00Z to Dec 28 14:45Z (KD-262). The same applies Jan 1 01:00Z to Jan 4 14:45Z, except the KD-183 drill.
- **C-K3:** answer the date question first. Name the window each source covers. Where nothing can tell, say so; a blank is not "it did not happen".
- **C-K4:** name every earlier batch that touched the scan loop, the timers or the engine main loop. For each: its intent, and whether a freeze began or stopped around its deploy.
- **C-K5:** the freezes and the scan timeouts stay separate legs.

Langston's KD-226 conditions (msg `1585476315098906706`), carried here:
- **L-1:** name the collision between this batch's instrumentation and 124b's held increment.
- **L-2:** 124b's landing is a population boundary. A Step-2 refresh is split at that deploy.
- **L-3:** state rule 24's outcome per leg. The timeout leg starts as **outcome (2)**, working as designed but unaddressed. It is not "raise the budget".
- **L-4:** dispositions may be deferred, and a deferral is said explicitly.
- **L-5:** cite `#1037` am.8. Settle row 119's owner. Retire `#99b`'s old fold explicitly, always written `#99b (RUNNING_ISSUES:937)`, which is **not** sprint row 99b.

Database: after my 11:12Z done line (msg `1585616158176976952`), no staging database read until PM reopens after NEW's row 107 finish line. **The rest of Step 1 used code, git, records and log files only.**

## 1. The two legs, defined by their instruments

| leg | what it is | instrument (line at the ref) | stream |
|---|---|---|---|
| **FREEZE** | the Node event loop blocked; every timer in the process waits | engine clock `[CentralClock][DRIFT_WARNING]`. `central-clock.ts` computes drift per tick from `lastTickTime + INTERVAL_MS`, so **one freeze prints its whole length on one line**. Lines on near-consecutive ticks are one episode. Threshold 100 ms. | `error.log` |
| | sub-second and 1-3 s blocks | June stall tripwire `[4.6B][STALL]`, `scan-stall-instrument.ts`. 50 ms beat, logs gaps > 150 ms (`STALL_GAP_MS`). | `out.log` (`console.log`) |
| **SCAN TIMEOUT** | one xStock scan cycle took more than 25 s | `scanner.ts` `SCAN_TIMEOUT_MS = 25000`, `Promise.race`, `[B79.0a][SCAN_TIMEOUT]` | `error.log` |

**They do not move together** (§2.2): the 6 freeze episodes fall on Nov 26, 27 and 30; Nov 27 and Nov 30 have **0** scan timeouts, and Dec 3 has 16 timeouts with no freeze ≥ 3 s.

## 2. THE DATE ANSWER (C-K3): what each source covers, and what it shows

### 2.1 Source-window table

| # | source | window it covers | sensitivity | what it shows |
|---|---|---|---|---|
| S1 | `error.log` + `error__*.log.gz` + the newest rotated, not-yet-compressed `error__*.log` (`rotate 30`) | **2026-11-24 00:01:16Z → now** (silence re-measured by Langston to 2026-12-24T11:36Z) | any blocked interval ≥ 100 ms. **Each line sizes ONE interval; a multi-line episode is back-to-back blocks, so its span is the sum (F-6)** | **6 episodes ≥ 10 s, all Nov 26-30** (§2.2). 30 lines ≥ 3 s, all Nov 26-30. **Nothing ≥ 3 s after Nov 30 14:47:39Z.** |
| S2 | `out.log` + `out__*` (`rotate 60`, `maxage 7`) | **2026-12-17 07:00:30Z → now** | stalls ≥ 150 ms, sized | 28,734 `[4.6B][STALL]` lines: 150-500 ms 26,595 · 0.5-1 s 2,106 · **1-3 s 58 · ≥ 3 s 0**. Agrees with S1's silence. |
| S3 | `error.log.pre-rotation-archive-2026-07-13.gz` | **2026-07-08 00:32:42Z → Jul 13** (6 days) | as S1 | 223 drift lines: 222 under 1 s, 1 at 1-3 s, **0 ≥ 3 s**. 6 scan timeouts (Jul 8 ×4, Jul 10 ×2). |
| S4 | `RUNNING_ISSUES` `#1185` / `#691` (record of Oct 8-9, process `1727492`) | **Oct 8-9 only** | written record; freeze sizes **not recorded** | **98 drift lines across every hour of Oct 8**, plus 6 node-cron "missed execution … blocking IO or high CPU". **A blocked loop before November, size unknown.** The record says what blocked it is "not established". |
| S5 | B-4.6-B (June) completion report + `#225` | **Jun 9-12** | sub-second stalls, one 2 s freeze | 300-500 ms spikes ~25/h, one 2 s freeze, skipped cron slots. Main cause fixed (FX5 `persistDiagnostics`, deleted `b35f7e5fe`). The scattered residual stays **open as `#225`**. |
| S6 | crypto spot price archive gaps (`crypto_spot_ticker_snap`), **a proxy** | hot data **Nov 1 → Dec 23** | **positive control 6/6** (gap matched each known freeze within 1.2-1.3 s). **A 6/6 control licenses PRESENCE, never absence:** even with the archiver's process confirmed, a no-gap day only rules out a freeze that both exceeded 10 s and fell inside an archive write interval (F-q1). **Not specific:** gaps ≥ 10 s also occur with no clock drift (Dec 2-7, mostly with a matching perp-feed gap) | Nov 1-23: many 11-20 s gaps, and gaps at **14:39-14:46Z on Nov 2, 3, 4 and 5**. **Nov 1-23 stays UNKNOWN; the gaps are leads.** An absence verdict needs its own sensitivity statement (OBJ-1). |
| S7 | `scheduled_tasks_audit` lag | from 2026-05-20 | lag is **0.0 on every row Jun-Oct**, so it cannot show a delay before November; the 5-minute probe misses most 10-75 s freezes | **Cannot show absence.** Oct 8: 287 of 288 probe fires with no restart (consistent with S4). |
| — | anything else, Jul 14 → Nov 23 (except Oct 8-9) | **NO INSTRUMENT** | — | **Unknown.** Error and out logs from that period are gone. Warm-storage price archives for those months exist and were **not read** (Step 2, database reopened). |

### 2.2 The six confirmed freeze episodes (S1, ≥ 10 s)

Per-line figures, then the episode **span** (sum of its back-to-back intervals, F-6):
Nov 26 14:57:26Z (74,513 ms; 16,458) ≈ **91 s** · Nov 27 01:35:50Z (20,909; 20,815) ≈ **42 s** · **Nov 27 14:45:44Z** (12,218; 12,779 at 14:45:58) ≈ **25 s** · Nov 27 18:26:14Z (42,035; 24,950) ≈ **67 s** · Nov 27 18:36:57Z (25,563) ≈ **26 s** · **Nov 30 14:45:44Z** (10,612; 10,864) ≈ **21 s**.
The 3-10 s lines fall in the same days: Nov 26 03:02, 11:49, 12:32, 14:30, 21:30 · Nov 27 14:46-14:49, 18:35-18:46 · Nov 30 14:46:38, 14:47:39.

### 2.3 Scan timeouts (S1, re-derived 2026-12-24)

**43 lines on 13 days:** Nov 24 3 · Nov 25 3 · Nov 26 2 · Dec 1 3 · Dec 2 1 · **Dec 3 16** · Dec 4 1 · Dec 9 1 · Dec 10 6 · Dec 11 1 · Dec 17 1 · Dec 22 1 · Dec 23 4.
**PREVIOUSLY STATED: 39 (Langston, KD-226). NOW: 43 (Langston re-derived 43, all 13 day-cells exact). REASON — two hypotheses, not settled:** (a) his window ended earlier (not recorded in the relay); (b) **an instrument-reach gap: 39 is exactly the `*.gz` subtotal and the 4-line delta is exactly the rotated-but-uncompressed `error__2026-12-24_00-01-40.log`, so a `*.gz`-only glob reproduces 39** (F-4). (b) would silently drop the newest rotated day every time it ran, so OBJ-1's instrument enumerates `*.gz` + the uncompressed rotated file + the live file and **prints the file list it read**.
Earlier timeouts on record: May 12 (`73ff21052` created the timeout because scans hung), May 15 (B-NEW-34 hotfix 3, duplicate rows → B-NEW-35), May 17 (`#99b`), Jul 8 and Jul 10 (S3). **The timeout leg is not new in November.**

### 2.4 The answer, as it stands at Step 1

- **Scan timeouts:** on record in May, July, and Nov 24 → Dec 23. **Not November-only.**
- **Freezes ≥ 10 s:** **confirmed only Nov 26-30.** Before that: June had sub-second stalls and one 2 s freeze. July 8-13 had nothing ≥ 3 s. Oct 8-9 had a blocked loop of unknown size. **Jul 14 → Nov 23 (except Oct 8-9) is unknown: no instrument survives.** Nov 1-23 has proxy gaps that fit freezes but cannot confirm them.
- **Since Nov 30 14:47Z:** none ≥ 3 s by the clock (to now), and none ≥ 3 s by the tripwire (from Dec 17).
- **Serving builds around the confirmed episodes** (`B_ENTRY_GATE_PROGRESS_REPORT.md` item 1; `B_UNIVERSE_REFRESH_ACTS_COMPLETION_REPORT.md`; bar-availability progress report): `e3a96a812` until restart **716 at Nov 26 02:32:13Z**, then `5ecd7ee24` until restart **717 at Nov 28 02:35:32Z**, then `8f97c294e` until restart **718 at Dec 2 09:00:34Z**.
  - **F-1 corrected.** `5ecd7ee24`'s own commit is *"B-PRICE-SIDE-BY-JOB 8c-OFF-REMOVAL: Phase A detaches the birth switch"* (2026-11-25, 17 files incl. `active-execution-engine.ts`, `signal-orchestrator.ts`, `vts-runner.ts`). r1 called it "B-UNIVERSE-REFRESH-ACTS literal A". That is that batch's name for the deploy, not the commit's, and r1 omitted the 8c change.
  - **Refinement (measured, `git rev-list` / `merge-base`):** release 716 carried **14 server commits: 11 B-UNIVERSE-REFRESH-ACTS, 1 B-PRICE-SIDE-BY-JOB (8c-OFF Phase A), 1 B-DB-READONLY-ROLE, 1 B-DB-HELPER-RETIRE.** The refresh code was committed Nov 22 (`3a85372e5`) but is **not** in `e3a96a812`, so **restart 716 is the first build that served it**. Release 717 added one server commit (B-UNIVERSE-REFRESH-ACTS attribution). Both batches' code rode into the episode window, and OBJ-3 reads both.
  - **The first ≥ 3 s line is 30 minutes after restart 716 (Nov 26 03:02:28, 4,499 ms).** Episodes continue across 717. **They stop after Nov 30 14:47Z with no restart until 718.** So onset is near a release (measured); the stop is not. S1 reaches only 2 days before onset, so "began Nov 26" holds **only within S1's window.**

### 2.5 Leads (to test at Step 2; none is a cause)

- **Time of day.** Two episodes at exactly **14:45:44Z** (Nov 27, Nov 30). Proxy gaps at 14:39-14:46Z on Nov 2-5. That is **09:45 ET** after the Nov 2 clock change. `server/asset_classes/xstock_spot/market-hours.ts:88-97` records the venue flipping its regular-session flag at 09:45 ET, 15 minutes after the open. The tripwire also shows 1-2 s stalls at **14:55Z on Dec 17, 21 and 22**. That is 09:55 ET, the first page time of the VTS no-decision rail (open + 25 min, same file).
- **Nov 26 03:02Z — the universe refresh's FIRST successful run (F-2, established by Langston).** `error__2026-11-27_00-00-54.log.gz`: `02:47:14 [CRON-FIRE-VERIFIER] job=crypto_universe_refresh_cron STALE last_successful_boundary=NEVER`, then `03:02:14 … last_successful_boundary=2026-11-26T03:00:00.000Z`. The 4,499 ms block is at 03:02:28. **A first run builds the whole universe; every later run is incremental.** So "only one day" is the discriminator, not a weakness. OBJ-3 carries it in that form.
- **Nov 26 was Thanksgiving** (US market closed) and Nov 27 a half day.
- **`#1037` am.8:** 409 of 425 `db-pool-wait` rows name `sql:with:xstock_spot_ticker_snap`, the `scanner.ts:643` read inside `runCycle`. That ties the **timeout** leg to pool waits, not the freeze leg.
- **Withdrawn before it was raised:** B-ENTRY-GATE increment D adds a per-tick hook to the engine clock (`1deac6de4`, `34d525709`, `cb572666b`). **None of those commits is in any build that served Nov 26 → now** (`git merge-base --is-ancestor`: no for `5ecd7ee24`, `dffd30c0e`, `0c090c5cf`, `bf656884c`). It could not have caused these episodes. It **does** ride the first release (`cb572666b`). That makes the release a population boundary for this batch, the same as L-2.

## 3. BATCH CENSUS (C-K4): who touched the scan loop, the timers or the engine main loop

From `history.mjs` at the ref (scanner.ts 55 commits / 24 batches; central-clock.ts 9 / 3; scan-stall-instrument.ts 5 / 1; scan-yield.ts 1 / 1) and the introducing commits read verbatim. **Step 1 covers the four core files; Step 2 extends the census to the eval cycle, market scanner, VTS runner, the price archivers and the bootstrap/timer sites (enumerated repo-wide first, §9.5(a)).**

| batch / commit | date | intent (quoted or summarised from the commit) | freeze began or stopped near its deploy? |
|---|---|---|---|
| `0a64e89c2` Replit, Central Clock | 2025-12-18 | *"Implement a Central Clock service for synchronized timing across FX5 Scanner, Ready-to-Buy (RTB) Service, and TCL Watchdog."* | before any instrument; unknown |
| B79.0a `a327964a5`, `fc285485b` | 2026-05-08 | xStock scanner driven by the engine clock | no record |
| `73ff21052` (no batch id) | 2026-05-12 | *"xstock scans hanging indefinitely. One slow cycle … kept isScanning=true, every subsequent 30s tick SKIPed … Fix: mirror the exact pattern"* of the crypto scanner's 25 s race. *"Concurrent next-cycle is possible during the drain window."* | created the timeout leg's instrument |
| B-NEW-34 hotfix 3 / B-NEW-35 | 2026-05-15 | suspended the 240-minute warm fetch; duplicate rows caused scan timeouts | timeout leg |
| B-4.6-B `3bc16efdb`…`451891440`, `ff0b0e36e` | 2026-06-12 | tripwire + `ScanYielder` yields at pair/batch boundaries; deleted FX5 `persistDiagnostics` | **stopped** the once-per-sweep 200-700 ms block (deploy 2026-06-12T13:55:57Z); residual → `#225` |
| B-PRICE-FEED-TRUTH `40da5121b` | 2026-10-07 | engine clock header only: "DO NOT MODIFY" → "HANDLE WITH CARE" (#1076 ruling) | no behaviour change. S4's Oct 8 blocked loop is in the process deployed Oct 7; **whether this batch's other files are involved is Step 2 work** |
| B-UNIVERSE-REFRESH-ACTS (`3a85372e5` and 10 more; first served at restart 716) | committed Nov 22; served 2026-11-26 02:32Z | crypto universe refresh in-app at 03:00 UTC (#1018, KD-26) | **first successful run Nov 26 03:00Z; first ≥ 3 s block 03:02:28**; the stop is not at a deploy |
| B-PRICE-SIDE-BY-JOB 8c-OFF-REMOVAL Phase A (`5ecd7ee24`, mine) | served 2026-11-26 02:32Z (restart 716) | *"Phase A detaches the birth switch"*: touches the active execution engine, signal orchestrator and VTS runner, which run inside the loop | rode into the episode window; **not yet examined** (OBJ-3) |
| B-ENTRY-GATE inc D `1deac6de4` / `34d525709` / `cb572666b` | not deployed | per-tick evidence hook on the clock | **not in any serving build** (§2.5) |
| T-W20C-SCALAR-LEG `b96c2537e` | 2026-12-23 | scanner DBS recipe shared; no-database guard | after the last episode |

## 4. PROVENANCE (MANDATORY 1.b)

**Tier 1, behaviour may change:**
- **Engine clock (`central-clock.ts`).** Intent quoted above (`0a64e89c2`). System Manual §2 calls it a LOCKED MODULE (directive 8.8.4-A4.R10R-4). Since `#1076` the header requires the eleven-step workflow and a Step-4 change list naming it. **Disposition (1), still relevant and correct**, as the freeze instrument; it does not cause the freezes, it reports them. Corpora: `git log` on the path, `history.mjs`, System Manual §2, System Impact Map 3.1. `bridge/canonical/`: **to read at Step 2.**
- **xStock scan timeout (`scanner.ts` `SCAN_TIMEOUT_MS`, the race and its comment).** Intent quoted above (`73ff21052`). **Disposition (2), relevant but needs updating to today's intent.** The commit's *"Concurrent next-cycle is possible during the drain window"* was a stated trade-off and was never measured. `#99b (RUNNING_ISSUES:937)` says the cycle *"skips, no scan results emitted"*, and the race code contradicts that. Step 2 reads the code to settle which is true.

**Tier 2, read only:**
- **June stall tripwire + `ScanYielder`** (B-4.6-B): a permanent stall watchdog and macrotask yields. Disposition (1). Its completion report and scope exist; `history.mjs` showed "docs: NONE FOUND" because the batch id in the filenames differs (`B_4_6B_*`). Its silence is not absence.

## 5. ARCHITECTURAL READ (MANDATORY 1.a) and the documentation gaps it found

- **System Impact Map 3.1** lists **five** clock subscribers (FX5, RTB refresh, TCL per mode, xStock scanner, market event scheduler; `#1161`). **System Manual §2** lists **three** (FX5, RTB refresh, TCL). **The two disagree**, and the System Manual is behind. Map 3.1's `File:` line also reads "Core infrastructure (referenced in Phase 3 / Phase 7)", not the file.
- **Neither document says what happens to the system during a freeze**, or what the scan timeout does to a still-running cycle. That silence is a governance gap.
- **DISPOSITION (both): folded into this batch** (§9.4 disposition 1). They are fixed at Step 10, with the freeze/timeout behaviour this batch establishes. **The System Manual §2 subscriber list is written from OBJ-2's own enumeration, not copied from Map 3.1** (Langston rider). He confirmed five `centralClock.subscribe(` sites: `fx5-scanner.ts:700`, `rtb-refresh-service.ts:222`, `tcl_watchdog.ts:119`, `scanner.ts:235`, `market-events.ts:411`.

## 6. OBJECTIVES (numbered, each with its PROOF line)

**OBJ-1 — THE DATE ANSWER, refreshed and completed.** Re-run §2.1 at Step 2 with the database open. Read the warm-storage crypto archive months (Jul-Oct), confirm whether the crypto archiver writes from the same Node process (which decides whether S6 can show absence), and read the July `out.log` archive for `[4.6B][STALL]` sizes.
PROOF: a source-window table with every cell filled or marked "no instrument". Each proxy carries a positive control on a known episode, and an absence verdict carries its own sensitivity statement. **The log instrument enumerates `*.gz` + the uncompressed rotated file + the live file and prints the file list (F-4).** PASS = every month May → Dec has a verdict of `seen`, `not seen at sensitivity X`, or `unknown`. FAIL = any month stated without its instrument.

**OBJ-2 — THE BATCH CENSUS, completed.** Enumerate every scheduler, timer, clock subscription, `.start()`, cron and bootstrap site repo-wide first. Then extend §3 to every batch that touched them since 2026-05. Name each deploy time and say whether an episode began or stopped within its window.
PROOF: the census table, with an `AUDIT AIDS RUN` section (code search, census, history; refs printed). PASS = every entry point found is in the table or ruled out with a reason.

**OBJ-3 — FREEZE LEG: name what blocks the loop.** Test the §2.5 leads against S1/S2 and the code. Read what runs at 14:45Z / 14:55Z and at 03:00Z (the universe refresh's first-run vs incremental path, F-2). Read the archive and refresh jobs that share the process, and the 8c-OFF Phase A change. **Pin rule (F-3): every code read for an episode is made at the build that served that episode** (`5ecd7ee24` for Nov 26-28, `8f97c294e` for Nov 28-Dec 2), **never at the review ref**. At `8f2abd039` the clock calls `observeEntryGateClock` per tick (`central-clock.ts:126`), which no episode build ran.
PROOF: for each episode, the work in progress, cited by the line that runs it, or "not attributable with existing instruments". **Rule 24 outcome stated.** If no attribution is possible, the plan proposes the smallest instrument that would make the next episode attributable (OBJ-5).

**OBJ-4 — TIMEOUT LEG: what slows a 25 s cycle, and what the race really does.** Starts as **outcome (2)** (L-3). Read the race code against `#99b (RUNNING_ISSUES:937)`'s claim. Measure what a timed-out cycle does after the race: it keeps running in the background and can overlap the next cycle. **Re-derive** `#1037` am.8's pool-wait evidence (409 of 425 rows naming the `scanner.ts:643` snapshot read) at Step 2. Langston ruled it **RULED ON REPORTED FACT**, so it is re-measured, not cited. **Retire `#99b`'s 2026-05-17 fold** into "xStock calibration": the fold names a phase that no longer exists as a home. Re-home it on this batch (L-5).
PROOF: the race's behaviour quoted at its lines, the overlap measured or stated unmeasured, and the pool-wait share per timeout day. The options for Kyle come as an options paper, not code. **Raising the 25 s budget is not one of the defaults.**

**OBJ-5 — INSTRUMENTATION, and its collision with 124b.** Anything new this batch measures must not collide with 124b's held instrumentation increment (L-1). That increment touches the same scan path, so two increments would change one population twice. Name the collision and order the two.
PROOF: a stated order (124b's code first, per C-K1), and the population boundary at its deploy written into every Step-2 refresh (L-2). The first release (`cb572666b`, Dec 25 if booked) is a second boundary (§2.5).

**OBJ-6 — DISPOSITIONS.** Every finding ends with one §9.4 disposition. Deferrals are explicit (L-4). A new batch or plan row goes to PM as a **proposal** for Kyle's list.
PROOF: a disposition line under each finding. None left as "announced".

**OBJ-7 — Row 119's owner (L-5).** Row 119 (`B-ARCHIVE-WRITER-LIFECYCLE`) is **CC-C's** and sits at Step 5, parked behind the first release. This batch does not take its work. Where the archive writer's shutdown and pool behaviour bears on either leg, Step 2 cites row 119 rather than duplicating it.
PROOF: the cross-reference in the pre-audit, and no overlapping code.

## 7. OUT OF SCOPE and the hold

- **No code at Steps 1-2.** Implementation waits for 124b's code (C-K1).
- **No live xStock read or graded observation in the holiday windows** (C-K2). Log-file reads of history are not graded observations; database reads wait for PM's reopen.
- **Crypto-only freezes are in scope.** A loop freeze stops every timer in the process, whatever class caused it. **Changes outside the scan loop, the clock and the timers are out of scope** unless OBJ-3 attributes an episode to them; then they get a disposition.
- **The main Dashboard and AI pages** are off-limits (Kyle 2026-10-19).

## 8. Study-framework note

This is an investigation into why the engine blocks; it does not fit or change any trading number. **The edge-finding method does not apply** unless OBJ-4's options paper proposes changing the 25 s budget. That would be a threshold, and it would then go through `edge-finding-method` before it is proposed.

REVIEWER: not spawned for r1. r1's NOT RE-READ claims were re-derived by Langston at Step 1. §2.3, §2.2, the §2.5 merge-base (12/12 with a control), the §1 mechanism, the §5 count and the §2.5 09:45/09:55 lines held. The §2.4/§3 batch attribution did not (F-1, corrected above). r2's refinement to F-1 (release 716's 14 server commits; `3a85372e5` not in `e3a96a812`) is **NOT RE-READ**; it cites its git commands.
