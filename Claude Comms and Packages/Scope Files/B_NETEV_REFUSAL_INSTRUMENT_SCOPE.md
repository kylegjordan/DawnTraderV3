# B-NETEV-REFUSAL-INSTRUMENT — SCOPE

change-class: architecture
owner: CC-A (OLD Claude) · plan: `SPRINT_TO_LIVE_PLAN.md` row 152 (roadmap 25-15, `#205`) · decisions: KD-184 r4 (row 152's definition, line 215; refusals source, line 168), KD-186 r4 §3 exception (line 139) approved by Kyle as KD-207, KD-213 (build in the wait), KD-186 r4 line 17 (design runs in an independent slot before row 1a; replay that COUNTS refusals waits for row 119a and the VTS replay repair)
facts cited at: `origin/migration/aws-supabase` = `d5438d05c1f8c4dc33542bbe1583de859f877ce0`. No staging or database reads were made for this scope; every volume is Step 2's to measure with `dt-sql`.

**Why architecture:** it adds durable writes at three decision points on the signal pipeline (SQE birth in the signal orchestrator, the RTB refresh, and the open gate in the active execution engine), and adds one identity that all three and the fill stage carry. No decision changes: nothing that is admitted today is refused, or the other way round. The governance checker grades this class's full document set.

---

## 0. What the batch is for (plain language)

Row 152 asks one question: when the Net Expectancy gate says no, was it right? Did it save us from trades that would have lost money, or did it turn away trades that would have won, at prices we could actually have got at the time?

That question cannot be answered today, and it can never be answered later from the trades we took. The system throws most of its refusals away, or keeps them in a form that cannot be joined back to what happened next. The RTB refresh writes its refusals only to a text file. The open gate's record has no link to the signal. No refusal record says which attempt it belonged to, what price could actually have been paid at that moment, or which settings version made the call.

This batch builds the record that makes the question answerable, and then proves the record works before any study counts on it.

**Finished outcome:** every Net Expectancy refusal on the paper pipeline (SQE birth, RTB refresh, open gate) leaves one durable record. That record carries a stable attempt identity, the numbers the gate used, the executable price at that moment, and the settings version and calibration epoch. Fill-stage refusals from CC-C's rows 8a and 8b join on the same identity. Each refusal later gets a costed simulated outcome from its own decision time, under the same execution model as admitted trades, and that outcome is then frozen. A replay of one known refusal through the full path reproduces its record. A deliberately dropped or duplicated outcome is caught. Every attempt ends in exactly one named state: accepted, refused, filled, never-filled, pending/expired, or unmatchable. **Only after that proof does the REJECTED window open.**

**The line for Kyle (PM may use it as written):** *"Today, when the Net Expectancy gate turns a trade down, we mostly forget it happened, so we can't check whether the gate is costing us winners. This batch makes every turn-down leave a proper record, then tests that record before any study relies on it. It changes no trading decision."*

🚨 **THIS BATCH DOES NOT ANSWER ROW 152's QUESTION.** It builds and proves the instrument. The study itself (missed winners and avoided losers by class) runs in A4 after row 125, on the window this batch opens.

---

## 1. Where Net Expectancy refusals are recorded today (census at the ref)

Re-derived at the ref unless marked **lead**, which means it came from a code census and was not re-read.

| site | where it is decided / written | what it keeps today | what it lacks for row 152 |
|---|---|---|---|
| **A1 SQE birth** | `server/services/signal-orchestrator.ts:1395-1411`: `archiveSignalEval({... rejectStage: 'sqe' ...})`, fire-and-forget | a `signal_eval_archive` row: symbol, strategy, class, mode, final score, lane stamp, the signal's own levels, ATR, reason text | no signal or attempt id; no executable side or price; no numeric NetEV column (whether it sits inside the reason JSON is Step 2's to read); no epoch |
| **A2 HF9 pre-filter** | orchestrator around :3687 (**lead**) | console only | everything; whether it is still live is Step 2's to settle |
| **B1 RTB refresh** | `server/core/rtb/ready_to_buy_service.ts:1304` calls `logSqeRejection`, defined at :1607, which `appendFileSync`s to `sqe_rejections.log` (:1612) | **a line in a text file**; the RTB row is deleted when this happens | no durable record at all; nothing can join it to an outcome |
| **C1 open gate (11.8B)** | `server/services/active-execution-engine.ts:7596` calls `emitEvReject` (from `data-archive/switch-on-evidence-sink.ts:80`); paper mode is SHADOW-only (:7608 `_b72IsTradeable = true`) | a `switch_on_shadow_evidence` row with `proof_type` ev_reject: symbol, strategy, class, regime, lane, mode, chosen NetEV, reason | no signal or attempt id, so it cannot be joined to its SQE or RTB history or to an outcome |
| **C2-C4 fill stage** | `active-execution-engine.ts:2617` (`_archiveFrictionCoverageShadow`), `:2658` (`_refuseLevelAtFill`), `:2676` (`_refuseFillEconomics`, which archives `rejectStage: 'entry_fill'`) | archive rows at the fill stage | **owned by CC-C** (rows 8a `#1083` and 8b `#1085`); this batch consumes them through the shared identity and builds none of it |
| A3-A5 VTS | `vts-runner.ts:2221`, `:6133-6165`; xStock `eval-cycle.ts:931-975` (counters at :941-953) (**lead** apart from the counters) | partly archived with NetEV | **out of this batch:** the VTS is a separate system, not the trading pipeline (CONDUCT §4). Listed so nobody reads the census as missing them |

**The archive table has no identity column to join on.** `signal_eval_archive` (`drizzle/migrations/2026-05-05-b70-data-archive-tables.sql:84-103`) holds `id, captured_at, symbol, exchange, asset_class, mode, source, strategy, regime_label, reject_stage, final_score, confidence_modulated, features, modulators, gate_decision`. There is no signal id, RTB queue id or attempt id.

**Decision inputs already have a home.** `signal_eval_provenance` (B-NEW-53, `b1dbb2c43`) is 1:1 with the archive row on `(captured_at, archive_id)`. It holds the forming bar, the settled-bar reference, the constants hash, stop and target, six indicator values and the settled-window hash. It is **xStock only**: the crypto capture flag is off.

⚠️ **NOT RE-READ** (load-bearing, not routed to a fresh reader; Langston is the second pass): (i) the absence claim that *no* Net-EV refusal record today carries an attempt identity; (ii) the mechanism claim that B1 leaves no durable record beyond the file; (iii) that archive writes swallow their own failures (`warnDiagnosticWriteFailedOnce` at :1617 is the one instance read).

---

## 2. Provenance read (why each piece is the way it is)

- **`logSqeRejection` (B1) is old diagnostics, not a design.** It first appears in `ed7d602eb` (2025-12-17, *"Adjust trading system to improve signal quality and recovery"*). The P19-B8.4b funnel work (`5058b8644`, 2026-07-08) added active-path funnel emits around it and kept the file write. Nothing in either commit makes the file a record of decision. It is a debugging trail that a study cannot join.
- **`signal_eval_provenance` was built for exactly this class of study.** From `b1dbb2c43`: *"Forward-only capture of each xStock decision's exact replay inputs so future calibration studies are exactly reproducible."* Langston ruled `#206` and RI-a are **one layer**, so this batch must not ship a second store for decision **inputs**.
- **A separate table has been justified once, on evidence.** B-EVIDENCE-SINK's pre-audit (`5516aaa82`) found the provenance layer covered 0 of 3 of its sites and justified `switch_on_shadow_evidence` on schema grounds. That is the precedent for a separate **attempt/outcome** record, which is not an input record, but only if Step 2 shows the archive cannot carry it.
- **The archive is admitted-plus-rejected only by later additions.** SIM row 6 still reads "admitted-only in v1; reject_stage hooks → B70.1". The SQE reject hook and the lane stamp were added later (P19-B5a, B-FILTER-DIAG-STANDARDIZE). Step 2 updates that SIM row as part of this batch.

**Dispositions of what this batch replaces:** the B1 file write is superseded by the durable record. Rule 18 applies: it is **removed in this batch** if Step 2's census finds no reader, or kept with the reader named.

---

## 3. Objectives

**OBJ-1 — One attempt identity across the paper pipeline.** Each evaluated opportunity gets one decision id at SQE birth. The RTB row, the open gate and the fill stage carry it unchanged. The id is shared with CC-C's 124b audit design (KD-186 r4 lines 19 and 73: the same decision id across the xStock pre-filter hooks, rows 112-113 market data and row 152), so there is **one** id, not two.
PROOF: for one known opportunity that reached the fill stage, its SQE, RTB, open-gate and fill rows join on that id and on nothing looser. A row written without the id is counted, not dropped.

**OBJ-2 — A durable record at every Net-EV refusal (A1, B1, C1).** Each record carries the numeric NetEV and the decision inputs, or the provenance pointer where `signal_eval_provenance` already holds them. It also carries the executable side and price at the decision instant (from row 112 where that has landed, otherwise from existing quote evidence with its age), the constants or policy version, and the calibration epoch read from `module_constants`. It reuses `signal_eval_archive` and `signal_eval_provenance`; a new table only on a Step 2 finding with Langston's ruling.
PROOF: one refusal of each kind on staging, its record read back field by field against the decision log line it came from.

**OBJ-3 — Capture losses are visible.** A failed or skipped write is counted per site and per interval. An interval with losses is marked incomplete in the outcome accounting, never silently thin.
PROOF: a forced write failure in a test shows up in the count and marks its interval.

**OBJ-4 — Costed outcome from the refusal's own time, then frozen.** Each refusal gets a simulated outcome under the same execution model as admitted trades: same side rule (buy on the ask, sell on the bid), same fees per class (`#1010`), same stop and target. Each outcome is graded Fill-bounded, Price-only or Unobservable per KD-184 r4 line 215. Mature outcomes are frozen and never recomputed. The crypto grade is bounded by `#205`'s intraday-density limit: sparse 1-minute data gives Price-only, not Fill-bounded.
PROOF: one refusal's outcome recomputed by hand from the stored inputs matches the frozen value.

**OBJ-5 — The release proof (KD-186 r4 line 139, verbatim criteria).** (a) A known refusal replayed through the full path reproduces its record. (b) A deliberately dropped, and separately a duplicated, linked outcome is detected. (c) Every attempt in a window is accounted for in exactly one state: accepted, refused, filled, never-filled, pending/expired, unmatchable. (d) Incomplete intervals stay visible. **The REJECTED window's start is dated at the first end-to-end verified capture, and not before** (KD-184 r4 line 168).
PROOF: the proof run's record, committed with its commands, so Langston can re-derive it.

**OBJ-6 — Study plan record, the instrument half.** Written per STUDY_FRAMEWORK §1-4: population and source, run and recovery, and the outcome and decision-time rules, frozen with a UTC stamp at release. Question, design and decision rules are completed at the A4 fit after row 125, appended and never rewritten.

## 4. Dependencies and order

- **CC-C row 8a (`#1083`) and 8b (`#1085`)** supply the fill-stage refusal and stale-book/venue-depth attribution. OBJ-1's join and OBJ-5(c)'s filled/never-filled states need 8a's interface. I will ask ANALYST Claude for it at Step 2. If 8a has not landed by the proof, the proof runs with the fill-stage states marked *pending 8a* and does not claim them.
- **Row 112 (B-DECISION-INSTANT-QUOTE, CC-C)** is the better executable-price source. Until it lands, OBJ-2 uses existing quote evidence and records its age.
- **CC-C's 124b audit** sizes the shared capture. OBJ-1's id design is agreed with it, not built twice.
- **Row 119a (B-TICKER-OUTAGE-HOLD) and B-VTS-REPLAY-GAPS (`#1265`/`#1266`)** come **before any replay that counts refusals** (KD-186 r4 line 17). The design, the capture and the single known-refusal replay in OBJ-5(a) do not count refusals and are not held. The window-level accounting in OBJ-5(c) is held until both have landed.
- **Rows 131, 150 and 153** consume the qualified comparisons after row 125. Nothing here feeds them earlier.

## 5. Out of scope

Any change to what the Net Expectancy gate, the SQE, the RTB refresh or the open gate decides. The VTS refusal sites. The study's fit and readout (A4, after row 125). Fill-stage refusal capture itself (CC-C, 8a/8b). The main Dashboard and AI pages.

## 6. Open for Step 2

Measured volumes per site (the only figure in hand is a code comment's "~8,500 NetEV rejects/day", dated 2026-08-07, which is not a measurement). Whether A1's reason JSON already holds the numeric NetEV. Whether HF9 is live. Whether the attempt/outcome record fits the archive or justifies one new table. The SIM row 6 and System Manual §3 (Net Expectancy) and §4 (TEG) updates. Whether anything reads `sqe_rejections.log`.
