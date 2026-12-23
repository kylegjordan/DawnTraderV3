# B-MECHANICS-AUDIT — SCOPE

change-class: architecture

**r2 · r1 APPROVED by Langston 2026-12-23 (`1585139230517235854`) with four Step-2 conditions, folded below in §8; r2 amends §3 and §4 for a pinned first pass, PROCEED WITH CONDITIONS (`1585144488420970668`), folded in §4 · owner CC-A (OLD Claude) · reviewer Langston (Coltrane named on the plan row; off at drafting).**
**Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 101m — *"#522 + #235(a) — the mechanics audit (KD-22)"*. This scope names it `B-MECHANICS-AUDIT`.
**Source ref for every citation:** `origin/migration/aws-supabase` at `3e5755e13` unless stated.
**Placement and limits (PM, 2026-12-23 03:23Z; MASTER_PLAN §2 OLD item 6; slot check `1-system-manual/pm/slot-checks/20261223T032124Z_CC-A_old-wait-fill-after-row-185-parks-at-ste.md`):** Step 1 only, offline, started EARLY under KD-215 (`pm/DECISIONS.md:239`; MASTER_PLAN §1 item 4 lists `101m` on the early-start list). **r2 (PM 04:00Z; Langston `1585144488420970668`):** the code-reading legs start now as a **first pass pinned at one ref**, and the live-dependent legs and every verdict wait for the **freeze point** (§4). KD-215 sets no step limit; the Step-1-only boundary was PM's placement, so moving it needs no Kyle slot (`CHANGE_LOG:1024`, `MASTER_PLAN:14`, `:35`). No staging deploy, restart or heavy database read from this batch; nothing on staging 14:30–15:30 UTC today (KD-183 drill).

## PREVIOUSLY STATED vs NOW
- **PREVIOUSLY STATED (r1 §3, §4):** the census aids do not run now, and the whole audit starts at the freeze. **NOW (r2):** a first pass of the code-reading legs runs at the pin, with the census aids run at the pin; the freeze pass is still a full pass. **REASON:** the freeze needs about 35 row-100 predecessors live, and a fault found now can be fixed before row 100 instead of delaying it (PM 04:00Z; Langston `1585144488420970668`).

## 0. What this batch is for

Before the learning record is restarted (row 100), check that the trading pipeline's machinery does exactly what it was designed to do, for both crypto and xStock, from the FX5 scanner to the closed trade. Langston's ruling that created this row (Discord `1567657487803359314`, adopted by Kyle as KD-22, `pm/DECISIONS.md:45`) gives the reason: a mechanical fault found **after** the restart changes what a closed trade looks like, so it forces the restart to be redone and resets the accumulation clock, which some strategy × class cells need about three months to refill. A fault found **here** is fixed before the clean record starts.

The audit reads code at the freeze ref, the runtime logs and pre-restart database rows. Langston: *"mechanics verification doesn't need the clean epoch, so 'it needs live rows' is not an objection."*

## 1. What the row carries, and what it does not

From KD-22 and the ruling, verbatim: *"gate census against the gates-outside-SQE dispositions, hardcoded-value sweep, decision values traced on live rows, the swallowed-hard-contract catch audit, the crypto chain trace."*

| leg | source | this batch |
|---|---|---|
| Gate census incl. the AMR `execution_entry` confidence-leg check | `#522` (`RUNNING_ISSUES.md:364`) | OBJ-1 |
| Hardcoded-value sweep | `#522` | OBJ-2 |
| Decision values traced on live rows | `#522` | OBJ-3 |
| Swallowed-hard-contract catch audit | `#522` rider (b) | OBJ-4 |
| Crypto active-chain code trace | `#235` part (a) (`RUNNING_ISSUES.md:3033`) | OBJ-5 |

**NOT in this batch:** `#522` rider (a), the promotion-mix observation window, and the runtime observation legs → **row 101**, after the restart. `#523` W41 triage → row 101. `#235`'s live-row validation (b) → **row 102**. The re-confirmation of the diff since this audit → **row 101r**. No threshold, gate value or score is set or calibrated here (rule 31: `edge-finding-method` loaded; it does not apply to an audit that sets no number — any fix that would change a trading number loads it at its own Step 1). The main Dashboard and AI pages are out of scope (Kyle, 2026-10-19).

## 2. Objectives — each with its verification

**OBJ-1 — Gate census, both classes.** Enumerate, from the freeze-ref code, every place between the scanner and the close where a signal, an order or a position can be refused, altered, delayed or released. Use entry-point enumeration first (every scheduler, timer, clock subscriber, `.start()`, bootstrap call and event subscriber, repo-wide, tests excluded), then the hop trace. Check each gate against:
- the SQE's own gate list (`SQE_CANONICAL_GATES`, `server/core/observability/active-funnel-tracker.ts:64`);
- the gates-outside-SQE sweep of 2026-07-16 and its rulings (Langston's reply, Discord message `1527344840637943849` — see §8 C1 for where each artifact lives; Kyle's override of site 1 under `#523`, `RUNNING_ISSUES.md:362`, `5ae8d7c44`) — **including the two legs that sweep named and never ran:** RTB promotion drops and the orchestrator's gates before the SQE;
- the AMR `execution_entry` confidence-leg check `#522` lists as left open. Langston rejected moving it into the SQE on 2026-07-16, but `#522`, booked later that day, still calls the check open. This batch settles which reading is current, from the code (`active-execution-engine.ts:9385-9391`, `amr-gates.ts:164`) and the record.

**Each gate gets a row:** where it is, what it checks, both classes or one, the decision that put it there (cited), and one of: designed and recorded · designed but unrecorded · undocumented · dead.
**Verified when:** the census table exists in the batch evidence folder; every row carries a citation or a finding; and each live gate's firing count comes from the funnel counters or logs over a stated window, with the instrument shown able to count by a known-firing gate.
**Folded in:** the sweep file sits only at `/home/langston/inbox/p19-b8-5/GATES_OUTSIDE_SQE_SWEEP.md` on Helsinki (35 lines, 2026-07-16). A disposition list that lives outside the repo is a governance gap (CLAUDE.md §5 rule 10). This batch copies it, unchanged and attributed, into the evidence folder as the census baseline.

**OBJ-2 — Hardcoded-value sweep, both classes.** Every literal number, threshold, default, or `??`/`||` substitution on the active path that shapes evaluation, selection, sizing, open or exit. Each is classed as one of:
- read from its database home, and the read is verified;
- a code constant with a cited decision;
- a silent substitution (the class `ACTIVE_PATH_FLOW.md` §4d tracks);
- an unrecorded hardcode.

Known items are cross-referenced, not re-filed: `#541` (row 149a), `#233` (row 49), `#514`.
**Verified when:** the sweep table lists each site with its classification and citation, and every unrecorded hardcode or silent substitution on a decision path carries a §9.4 disposition.

**OBJ-3 — Decision values traced on real rows.** For a pre-registered sample of real pre-restart paper trades per class, and of refused signals per class, recompute each decision value from its stored inputs:
- FinalScore;
- Net Expectancy and the EV gate;
- the entry gate;
- size;
- stop and target;
- the exit trigger.

Compare each with what was stored and acted on. The sample size, selection rule and tolerances are written at Step 2, **before** any row is read. Reads go through `dt-sql` and are bounded.
**Verified when:** every sampled row either reproduces within the stated tolerance or produces a finding, and the sample frame is named (table, class, window, count, and why that population).

**OBJ-4 — Swallowed-hard-contract catch audit.** Enumerate every `try`/`catch`, `.catch` and dropped promise on the active path that could absorb a hard-contract throw (the `#530` mechanism: a per-symbol catch turned the DBS contract's loud failure into a silent dead lane, `RUNNING_ISSUES.md:234`). Each is classed as one of:
- rethrows or fails loudly;
- logs and counts, and the count is visible;
- swallows. Every swallow needs a disposition.

No prior catch audit exists that the inventory could find. Searched for "catch audit", "swallowed" and "fail-quiet" in `BATCH_CATALOG`, `RUNNING_ISSUES`, both plan files, the roadmap and `MISTAKE_PATTERNS`.
**Verified when:** the catch table covers every file on the hop map, with counts reconciled to the census tool's output at the freeze ref, and each swallow is dispositioned.

**OBJ-5 — Crypto active-chain code trace (`#235`(a)), with xStock parity.** Re-run the hop trace from the FX5 scanner to cooldown and telemetry against the freeze ref, starting from the P19-B6.5 accretion-delta audit (`Scope Files/P19_B6_5_AUDIT.md`, 2026-06-17, 18 hops against baseline `594aad717^`) and the hop map in `ACTIVE_PATH_FLOW.md` §5.
- That audit is stale. Since 2026-06-19:
  - `active-execution-engine.ts` has taken 258 commits (the count may miss history across its rename from `paper-execution-engine.ts`);
  - `signal-orchestrator.ts` 94;
  - the RTB service 75;
  - the SQE 19.
- The dry runs after it found breaks the trace had marked OK (B6.5c, B6.5e, then `#530`). So every hop states what happens when its input is **absent**: it throws, it passes the absence on, or it substitutes (`ACTIVE_PATH_FLOW.md` §4d).
- `#522` covers both classes, so the xStock divergences are traced at the same hops.

**Verified when:** each hop has a freeze-ref citation, a stated absent-input behaviour, and a verdict; `ACTIVE_PATH_FLOW.md` is updated where the code has moved; and the B6.5 hops it confirms, corrects or retires are listed.

**OBJ-6 — Findings and fixes.** Every finding gets a §9.4 disposition in the turn it is found.
- Fix-on-find (rule 23) is the default for a defect inside this pipeline. Each fix is a numbered part of this batch, through its own Step 4 Langston review at the graded ref.
- A fix that changes an outcome-bearing field under row 100's test (*"does it change entry_price, exit_price, quantity, the cost/fee terms or the class/strategy label on a closed trade?"*) **must land and be verified before row 100**.
- A finding that needs a new batch or plan row goes to PM to put to Kyle (CLAUDE.md §9.4, 2026-10-19). It is not started here.
- A finding that turns out to be a recorded decision is withdrawn with its citation (§9.5(b-ii)).

**Verified when:** the findings ledger in the completion report shows every finding with its disposition, and the outcome-changing ones with a deploy sha before row 100's start.

**OBJ-7 — The baseline row 101r starts from.** Record the audited ref, the census, sweep and catch tables, and the hop verdicts as the baseline for row 101r (*"a short re-confirmation scoped to the diff since row 101m"*). Update the System Manual (its authority table names components whose status has changed, for example the live trading engine and goal alignment) and the System Impact Map where the audit shows them stale.
**Verified when:** the completion report names the audited ref, and row 101r's plan cell cites it.

## 3. Architectural read (1.a)

- **System Impact Map**, read for every component on the path:
  - the cross-cutting runtime-state section, including the five readers of "is trading active" and the per-class active gate (`:195`, `:208`);
  - Layer 1 kernels (`:250`–`:356`);
  - Layer 3 scanning (`:600`–`:646`): FX5 `:600`, the active filter pool `:610`, IMF `:618`, the pair failure tracker `:638`;
  - Layer 4 (`:650`–`:697`): the signal orchestrator `:650`, the SQE `:666`, the RTB service including the claim and promotion budget `:676`, the TCL `:689`;
  - Layer 5 regime (`:699`–`:836`);
  - Layer 6 execution (`:838`–`:891`).
  - **Gap noticed:** the TCL entry still describes the RTB as feeding it "promoted signals". The RTB entry's own correction (`:679`) says the promotion step changed. Checked at Step 2, not filed.
- **System Manual:**
  - the System Authority Hierarchy (`:106`–`:145`), which still lists the live trading engine as dormant with goal alignment remaining, read against the code at the freeze;
  - Part I chapters 1–3 (math and scoring, strategies, scanning);
  - Part II chapters 4–5 (risk and execution);
  - Chapter 12, the AMR.
- **Census aids** (`code-refs.mjs`, `census.mjs`, `history.mjs`), per KD-118: run at the **pin** for the first pass, and **again in full at the freeze ref**, never as a diff (§4). Every count carries its ref and the instrument beside it.

## 4. When the audit runs, and what is re-read then

**Two passes. The freeze pass is a full pass; the pin buys a head start on the reading, not a reduction in the freeze obligation** (Langston, `1585144488420970668`).

**First pass — at the pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`, offline, starting now.**
- **In it:** OBJ-1 enumeration (entry points first) with location, what each gate checks, class, the cited decision, and record-status (recorded / unrecorded / undocumented, a document property); OBJ-2 sweep; OBJ-4 catch census; OBJ-5 hop trace with each hop's absent-input behaviour.
- **Withheld until the freeze — verdicts at both ends:** "designed and working" **and** "dead" (a `dead` verdict is live-dependent and invites a rule 18 removal); every OBJ-5 hop verdict is provisional; OBJ-3; every live firing count; the AMR flag-state read (C2); **and OBJ-2's class 1 vs class 3 split** — at the pin a site records "reads from a database home" as the code property it is, but whether the row exists at the full six-column `module_constants` key (so the site is class 1, or its `??` fires and it is class 3) is a live read (Langston, `1585145907144560672`).
- **OBJ-4 runs the census aid at the pin, or it does not run.** A hand-rolled catch sweep under-counts `void f()`, bare `.then`, `allSettled`, async IIFEs and handler bodies. Every first-pass count carries the pin sha and the instrument; a bare number is not admissible later.
- **Langston's four OBJ-4 seed rows (§8) are re-cited at the pin with the line's text quoted, not an offset.**
- **A fix-on-find is read at the branch head at the moment of the fix, never at the pin.** The row-100 predecessors are live work on this pipeline, so a pinned read is a carried value by then. C4 and the outcome-bearing-before-row-100 rule stand unchanged.
- **C3's open row goes live with the first code-bearing push** and must cover the whole gap to the freeze, not a few hours.

**Freeze point:** every row-100 prerequisite other than this row is live and verified on staging. Row 100 lists about 35 of them by id (`SPRINT_TO_LIVE_PLAN.md:449`), with rows 99 and 121 ahead of this row under KD-207 r4. PM confirms the freeze and gives the start.

**Freeze pass — what the pin does and does not save:**
- **(a) Re-run the entry-point enumeration and the census aids IN FULL at the freeze ref, never as a diff.** A new file or scheduler is invisible to a diff of old files.
- **(b) Reconcile the pin hop map and the freeze hop map as sets, and state both counts.** A file on the freeze map only gets a full first read, no diff. A file on the pin map only is a **finding** (a path left the active set), never a quiet drop.
- **(c) Before any diff, assert the pin is an ancestor of the freeze ref** (`git merge-base --is-ancestor`). If it is not, the diff is void and every hop-map file is re-read in full.
- **(d) For files on both maps:** `git diff <pin>..<freeze>` read hunk by hunk; each first-pass row re-confirmed or re-graded, with a PREVIOUSLY STATED / NOW block; every row whose citation moved is re-cited at the freeze ref.
- **(e) Then the withheld legs and verdicts run.**

**Also re-read at the freeze ref, in full, before any finding counts:**
1. every file on the hop map — the full list is built at Step 2 by entry-point enumeration, not from this scope;
2. the System Impact Map and System Manual sections in §3;
3. `SQE_CANONICAL_GATES` and every other gate list the census compares against;
4. `ACTIVE_PATH_FLOW.md` §4–§6;
5. the open issues cross-referenced in OBJ-2, to see whether they have since closed;
6. every citation in this scope. A moved one goes in a PREVIOUSLY STATED / NOW block at the top of the pre-audit.

**Step 2 deliverable:** the pre-audit and plan, including the OBJ-3 sample frame and tolerances, pre-registered before data is read. It also files a `DEPLOY_WINDOWS.jsonl` row if any leg reads a staging window.

## 5. Provenance read (1.b)

**Tier.** This audit changes no behaviour by itself, so every component on the path is tier 2 here. Tier-1 provenance is owed **per finding**, before any fix: the introducing commit quoted with its ref, plus `bridge/canonical/` for anything older than the 2026-01/02 governance change.

**Corpora searched for this scope:**
- `RUNNING_ISSUES` (`#522`, `#235`, `#523`, `#530`, `#535`);
- `pm/DECISIONS.md` (KD-22, KD-207, KD-213, KD-215);
- `SPRINT_TO_LIVE_PLAN.md` rows 99, 100, 101, 101m, 101r, 102 and 121;
- the P19-B6.5 scope, audit and completion reports;
- the June static audit (`ACTIVE_TRADING_PIPELINE_AUDIT_AS_OF_2026-06-18.md`, open items §16 `:346`);
- the Helsinki sweep file;
- `ACTIVE_PATH_FLOW.md`.

**Prior work each leg builds on, and how fresh it is:**
- **OBJ-1:** the 2026-07-16 sweep and rulings. Two legs never ran. `#535` was never discharged after `B-RTB-REFRESH-CONSOLIDATE`.
- **OBJ-2:** partial only. B72/B72.2 moved levers to the database; P19-B8.8 removed the sizing and guardrail fallbacks (`7de34c03d`). No whole-path sweep exists.
- **OBJ-3:** the June static audit (crypto only); the B6.5e dry run (identical default pWin, DI and VolNoise on every signal, `P19_B6_5e_COMPLETION_REPORT.md:21-32`). No both-class trace on rows exists.
- **OBJ-4:** none.
- **OBJ-5:** P19-B6.5 (stale, as above). Its closed-lifecycle proof moved to B6.5g, then P19-B7/B8, and is unchecked at `PHASE_19_PLAN.md:503`. Its status is settled at Step 2 from the completion reports.

**Disposition of the components read** (five-way, §1.b): all are **(1) still relevant**, pending the audit, which assigns each finding its own disposition. **(5) dead or disconnected** cases go to rule 18 when found.

## 6. Risks

- **The audit grows into a rebuild.** The control is OBJ-6: fixes ride as parts with their own Step 4. Anything larger goes to PM for Kyle.
- **A stale trace reads as a confirmation**, which is what B6.5 did. The control is OBJ-5's absent-input rule, and OBJ-3 recomputing values on real rows rather than reading code alone.
- **It runs before the freeze and is redone.** The control is the §4 freeze point and re-read list.
- **A wrong population in OBJ-3.** The control is the frame pre-registered at Step 2, with a positive control.

## 7. Governance

- **Change-class `architecture`, declared on purpose.** The audit will correct the System Manual and System Impact Map content where stale (OBJ-7), and a fix may change architecture. So the strictest document set applies, fail-closed.
- **Delivery-board card** created at this scope (Scope, owner Claude Old).
- **Batch id** written into row 101m's batch cell in this commit.
- **Not carried:** this scope cites no load-bearing numeric claim that decides what gets built. The commit counts in OBJ-5 are context. NOT RE-READ by a fresh reader: they come from a helper's `git log` count and are re-measured at Step 2.

## 8. Langston's Step-1 ruling — conditions carried into Step 2 (`1585139230517235854`)

**C1 — two artifacts, not one, and the right locators.** The Helsinki sweep file (`/home/langston/inbox/p19-b8-5/GATES_OUTSIDE_SQE_SWEEP.md`) holds CC-B's operands and `PROPOSED:` dispositions plus the site-1 amendment; **the rulings on sites 1–5 are not in it.** They are in Langston's reply of 2026-07-16T16:03:08Z, Discord message `1527344840637943849` (`cc-discord-inbox.jsonl` line 5910; his transcript `f8823979-269a-4fd3-8e7e-4a407f615820.jsonl` line 44; recall with `langston-recall 'JUSTIFIED-OUTSIDE'`). Both are copied verbatim into the evidence folder; the second is labelled the rulings of record, with its recall command.

**C2 — the AMR confidence leg is settled; OBJ-1 re-verifies it and corrects `#522`.** Ruling of record: *"AMR execution_entry — JUSTIFIED-OUTSIDE as a whole; I'm REJECTING the split/consolidation"*, reasoned on `amr-gates.ts:45` and `:129`, both unchanged at `2e22ca3ff`. `#522`'s *"left open"* clause is stale, and OBJ-1 corrects its body. What remains unread is the AMR flag state (disabled / shadow / active), a database value: a named read site at Step 2. `module_constants`' primary key is six columns, so a narrower query can return a false zero.

**C3 — class bindings.**
- None of the seven required documents may take `N/A`: scope, pre-audit, completion report, `BATCH_CATALOG`, `PHASE_HISTORY`, System Manual, System Impact Map (`config.mjs:136-137`). `ADJUSTMENT_FRAMEWORK` is conditional (`:157`).
- The class is **not downgraded at close** even if no architecture changed. Use `na-skip` rows instead (`#1245`).
- The Step-10 ledger names `SPRINT_TO_LIVE_PLAN.md` as the required running-plan row and `PHASE_19_PLAN` as N/A.
- **The first code-bearing push under OBJ-6 files the declared-`open` row in `GOVERNANCE_EXCEPTIONS.md` in the same push.** Nothing mints while this batch sits at Step 1, because there are no code paths yet.

**C4 — the fold-in line, explicit.**
- A fix that **restores designed behaviour** folds into this batch as a numbered part and needs no Kyle slot.
- A fix that **changes the design** goes to PM, then Kyle, even if it is small and sits inside the pipeline.
- The rule that outcome-bearing fixes land before row 100 stands as written.

**Step-2 additions:**
- **OBJ-4 starts with the swallows already on record, as day-one rows** (not rediscoveries):
  - `signal-orchestrator.ts:1720-1721` — the `#530` mechanism;
  - the un-awaited `i8cResubscribeAllOpenPositions()`, with its swallowing catch and 30 s repair window (`BATCH_CATALOG:853`);
  - the B3b `queueSQESignal` fire-and-forget `.catch`;
  - `active-execution-engine.ts:9381-9383`, the open-position-count fetch that degrades to a count-less gate. This is the B1 isolation condition: a row in the table, not a defect by default.
- **OBJ-3 names the xStock ATR record gap, framed per sink** (corrections from Langston's follow-up `1585141625531666464`, measured by him on staging 2026-12-23 ~03:46Z with `dt-sql`; crypto is the positive control).
  - **Home:** row 196a `B-XSTOCK-ATR-RECORD` (CC-C), deployed `864127d7c` 2026-12-05T03:20:57Z (`SPRINT_TO_LIVE_PLAN.md:613`). It is now **Step 8 PARTIAL, objective 7 ungradable** (`MASTER_PLAN.md:54`, `pm/OPEN_BATCH_REGISTER.md:73`); the plan row's "Step 7" cell is stale, which is the row owner's correction to make. OBJ-3 cross-references the row and does not re-file it.
  - **The split still holds.** 196a's staging window closed `abandoned` on 2026-12-22 (`DEPLOY_WINDOWS.jsonl:163`), which ends its single-build read, not the code boundary: `864127d7c…bf656884c` is 11 ahead and 0 behind, so the ATR-record code is in the running build and 2026-12-05T03:20:57Z remains a valid boundary for when the code was present.
  - **Keys:** `metadata->>'atr_at_open'` (ACTIVE), `context->>'atrAtOpen'` (VTS), `state_snapshot->>'atrAtOpen'` (exit archive). Never a bare `atr` key: that reads as a false zero (`B_XSTOCK_ATR_RECORD_STEP7.md:43`).
  - **Before the deploy, ACTIVE and VTS differ.** xStock ACTIVE carried no ATR (`active_open_positions` 0 of 1, `closed_trades` 0 of 98 keyed rows > 0), while VTS `atrAtOpen` was above zero on 10,906 of 27,283 rows. Why the VTS rows had values is an unproven hypothesis.
  - **Draw the frame from the populated tables, not `closed_trades`.** After the deploy, `closed_trades` carries `atr_at_open` on only 62 of 348 xStock rows (crypto 29 of 89). `active_open_positions` has 12 of 12 above zero and VTS 9,284 of 9,284.
  - **The at-exit copy for xStock ACTIVE is unproven by 196a** (its C-1 is unmeasured; the next trade to check is PANW `d2703ce7-54c7-4966-9eb1-5e8b509f715d`). OBJ-3's exit-trigger leg measures it on its own terms; a silence from 196a counts for nothing.
  - **Locator:** the value OBJ-3 recomputes from is `mceContext.indicators.atr` in `server/asset_classes/xstock_spot/eval-cycle.ts` (`:777`, `:1278`, `:1454` at `5f97c1d1e`). The `atr:` key at `:631` is bar provenance, not the decision input.
- **OBJ-1 enumerates the xStock lane's gates by path, not by parity.** `xstock_spot/eval-cycle.ts` is a separate evaluation path; a guard can exist in one lane only (the F-G-1 `ohlc-batch-writer.ts` case, `upsertOhlcRows` returning at `:526`).
- **OBJ-1's firing-count clause is carried into the pre-audit verbatim, positive control included**, so it cannot soften into "no fires observed".

