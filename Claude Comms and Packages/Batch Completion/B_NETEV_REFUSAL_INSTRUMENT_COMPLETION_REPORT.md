# B-NETEV-REFUSAL-INSTRUMENT — COMPLETION REPORT

**Batch:** B-NETEV-REFUSAL-INSTRUMENT · owner CC-A (OLD Claude) · sprint plan row 152 · roadmap 25-15 · `#205`
**change-class:** architecture
**Live:** `bf656884c9523498dafe1428f7a2ea5bf43d88ba`, deployed 2026-12-07T08:39:45Z (restart 730). Previous tree `864127d7c` (05:47:02Z, restart 729).
**Rollback:** `dt-deploy 864127d7c…` plus the two rollback migrations.
**Scope:** `Claude Comms and Packages/Scope Files/B_NETEV_REFUSAL_INSTRUMENT_SCOPE.md` · **Pre-audit and plan:** `B_NETEV_REFUSAL_INSTRUMENT_PRE_AUDIT.md` · **Study record:** `B_NETEV_REFUSAL_INSTRUMENT_STUDY_RECORD.md` (frozen at `bf656884c`) · **Change list:** `Claude Comms and Packages/Change Lists/B_NETEV_REFUSAL_INSTRUMENT_CHANGE_LIST.md`

---

> 🚨 **THIS BATCH DOES NOT ANSWER ROW 152's QUESTION** (were the paper Net-EV refusals right?). **IT BUILDS AND PROVES THE INSTRUMENT ONLY.** The study that uses it runs after row 125, at the A4 fit, and appends its question, design and decision rules to the frozen study record.

> ⛔ **SCOPE ITEM LEFT OPEN — OBJ-5(c), window-level accounting, is HELD.**
> - **What:** every attempt in a window accounted for in exactly one state (accepted, refused, filled, never-filled, pending/expired, unmatchable).
> - **Owner:** CC-A.
> - **HOME:** B-VTS-REPLAY-GAPS, owner CC-A, placed in SPRINT_TO_LIVE_PLAN at CC-A list row 4, after row 119a (B-TICKER-OUTAGE-HOLD). Ledger entry `RUNNING_ISSUES` `#1265`.
> - **Closing condition:** once row 119a, B-VTS-REPLAY-GAPS (`#1265`/`#1266`) and CC-C's row 8a fill-stage interface have landed, a window read places every attempt in exactly one state, with the filled/never-filled states coming from 8a's interface.
> - **Failure condition:** any attempt in a graded window lands in zero states or in two; or 8a's interface cannot attribute filled/never-filled per attempt id. Either way that reopens row 152 at Step 9, as `RUNNING_ISSUES` `#1265` states (the ledger governs).
> - **Until then, no count of refusals across a window is decision-grade.**

---

## 1. What the batch is for

Paper mode refuses signals on net expectancy at four places. Before this batch most of those refusals left no record, so nobody could later ask what the market did after one. Now every such refusal is written once, carrying the attempt id. A per-minute capture count shows whether any were lost. A resolver later grades each refusal's outcome under the same execution model as admitted trades. **Instrument only: no decision changes.** The VTS refusal sites are out of scope.

## 2. Numbers that changed since the scope

| PREVIOUSLY STATED | NOW | REASON |
|---|---|---|
| OBJ-4: outcomes graded "Fill-bounded, Price-only or **Unobservable**" | **Fill-bounded / Price-only / Data-blocked / pending/expired** | The grade names follow KD-184 r4 line 215 word for word (pre-audit N6). "Unobservable" and "unfillable" are report words, not grades. |
| OBJ-2: refusal sites **A1, B1, C1** (three) | **A0, A1, B1, C1** (four) | The pre-audit found A0 (the signal orchestrator's fill-policy refusal before the SQE). It is the largest site, about 15-40 thousand a day, all `maker_not_positive` at registration. |

## 3. Objectives

| # | objective | result | evidence |
|---|---|---|---|
| OBJ-1 | One attempt identity across the paper pipeline (SQE birth → RTB → open gate → fill stage) | **PARTIAL** | `signalId` is the attempt id at every capture site and in `gate_decision` (partial index `signal_eval_archive_signal_id`). Both `logExecutionAttempt` calls now write `execution_attempt_audit.signal_id`, which had never been written (pre-audit N8, P-1). **Live read:** since 2026-12-07T05:47:02Z, 1 of 1 `execution_attempt_audit` rows carries `signal_id`, and that 1 also carries `trade_id` (first at 06:00:29Z; read via `dt-sql`). A refusal-to-trade join counts only rows with `trade_id IS NOT NULL` (agreed with ANALYST Claude, Discord `1579394768159645707`). `evaluation_id` is reserved and counted null (`evaluation_id_null`) until CC-C's 124b supplies the parent id. **Not met here:** the fill stage carries no id until row 8a lands. |
| OBJ-2 | A durable record at every Net-EV refusal | **PARTIAL** | **A0 proven live, field by field:** archive row `signal_eval_archive.id 370703281` (`DCR/USD-strong_bull_trend-1796622509161-8w5pvu`, captured 05:48:29.162Z) carries `signalId`, `fill_policy maker_only`, `net_ev_maker`, `net_ev_taker`, entry/stop/target, `calibration_epoch`, `refusal_site`, `evaluation_id`. **A1, B1, C1: capture code shipped and unit-fenced, but zero live events had occurred at Step 7**, so their capture is unproven live until one fires. B1's write replaced the removed `sqe_rejections.log` text file (`ca1aab07f`, `DELETED_COMPONENTS_LOG`). |
| OBJ-3 | Capture losses visible | **YES** | `refusal_capture_ledger`, one row per site per minute. At re-cut 2: attempted = enqueued = written = **3,224**, 0 lost, 8 partial minutes, 760 ledger rows. The forced-drop arm was **discharged by Langston**: the loss arm is empty by construction in the live run, and its readers are the same objects as the written arm, which the ledger unit proofs exercise (`17ecaf5cd`). **This report makes no "no natural losses since deploy" claim.** |
| OBJ-4 | Costed outcome from the refusal's own time, then frozen | **YES** | `refusal_outcome` is insert-once. Hand recompute on the P-8(a) refusal: graded Data-blocked, frozen 06:33:56.881Z, `net_ev_taker` −0.0965, `net_ev_maker` −0.0574, epoch 3, entry 9.505, stop 9.359, target 9.794. At re-cut 2: **1,040 rows, 1,040 distinct keys** (251 before the split + 789 after: 768 one-shot + 21 in-process). **997 Data-blocked** (251 written before 08:39:45Z in the old wording with no stored age; 746 after it, all 746 carrying an age, min 75,025 ms, max 101,855,396 ms, every one above the 75,000 ms ceiling) and **43 Fill-bounded** (1 stop, 42 target, fee 0.008, ages 832-73,187 ms, every one below the ceiling). The split is recorded in the study record. |
| OBJ-5 | Release proof (a)-(d) | **(a), (b), (d) YES · (c) HELD** | (a) the DCR/USD refusal traced archive row → ledger minute 05:48 (A0, 11/11/11) → outcome row, all fields match. (b) duplicate: two concurrent one-shot passes wrote 73 and 0, leaving 251 rows with 251 distinct keys (the 73/0 split is ruled on reported fact by Langston and is not load-bearing); forced drop discharged as under OBJ-3. (d) the two restart minutes 05:47 and 08:39 are `partial_minute`, marked incomplete at all four sites. **(c) is the open item at the top of this report.** The REJECTED window starts at the first end-to-end verified capture (05:48, A0). |
| OBJ-6 | Study plan record, instrument half, frozen at release | **YES** | R0 registered 2026-12-06T15:47Z. Amendments A1 (late losses: `lateOutcomes` is counted in memory at `refusal-capture.ts:236-238` and not persisted) and A2 (a rounded age is never a grade proxy), and the FREEZE, all at 2026-12-07T09:15Z at `bf656884c`. Rows split at `frozen_at` 08:39:45Z. |

## 4. What shipped

- **Capture writer** `refusal-capture.ts` at the four sites. A refusal with no attempt id or no asset-class stamp is not written, and is counted.
- **Identity** `signalId` in `gate_decision`, with partial index `signal_eval_archive_signal_id`, attached per partition by the index-attach runner.
- **Tables:**
  - `refusal_capture_ledger`, kept hot 30 days;
  - `refusal_outcome`, insert-once, kept hot 90 days.
  - Both are in `STORAGE_POLICY`.
- **Resolver** `refusal-outcome-resolver.ts`:
  - runs at 10 minutes, then every 6 hours, and expires an outcome on day 14;
  - reads only snapshots at or before `decided_at`, taking buy on the ask and sell on the bid;
  - grades Data-blocked when the snapshot is older than the 75,000 ms receipt-age ceiling;
  - reads each source's retention per pass, with no code default (C-3).
- **Status route** `GET /api/analytics/refusal-instrument-status`. No UI panel, by design.
- **Commits:**
  - `2b4fbea57` capture, ledger and index;
  - `0260e20dc` resolver and `refusal_outcome`;
  - `ca1aab07f` removal of the B1 text file;
  - `17ecaf5cd` ledger unit proofs;
  - Step 9 fixes `2752bfda3` and `bc6b27cb7`;
  - live tree `bf656884c`.

## 5. Reviews and CI

- **Langston:**
  - Step 1 PROCEED `1579088847642304674`;
  - Step 2 PROCEED WITH CONDITIONS `1579113376208912595`;
  - Step 4 re-cut PROCEED `1579360395255087125`;
  - Step 9 PROCEEDs `1579378849676926999`, `1579395126495682561` and `1579402202496114799`;
  - Step 8 PROCEED `1579424690898739276`, which passed OBJ-5 with 5(c) held.
- **CI of record:** run `47778143296` at `bf656884c9523498dafe1428f7a2ea5bf43d88ba`, conclusion success. Per job:

  | job | conclusion |
  |---|---|
  | TypeScript Check (baseline gate) | success |
  | Test Suite | success |
  | Build | success |
  | Docker Build | success |

## 6. Verification

Step 7 ran on staging tree `bf656884c`, through `dt-sql` reads and the status route. I read the route in Claude-in-Chrome and it returned HTTP 200. The batch has no page to navigate because it has no UI surface by design.

The index attach cut a resolver pass from 20,778 ms to 2,044 ms. The 20,778 ms figure is ruled on reported fact.

Langston re-derived the reads at Step 8.

## 7. Notes for whoever runs the study

- **S-3, the two entry prices.** `entry_price` is the gate's own price and `entry_ref_price` comes from the snapshot. They are different bases by design: 0 of 86 rows on the thin symbols have `entry_price` equal to the snapshot ask. The two stored columns let the comparison be computed.
- **Pipe-drain bound (forward bound, no work now).** `process.exit()` truncates piped output above one pipe buffer (Langston measured 114,891 B → 65,536 B). The one-shot resolver script prints a single line (164 B on success, 84 B on failure), so both arms survive a pipe. A later version that prints per-row lines must drain stdout before exiting.
- **42 of the 43 Fill-bounded rows reached target.** This is not a finding. It is 43 rows from one morning, selected by snapshot freshness, in one epoch, and it says nothing about whether refusals were right.
- **Never pool outcomes across a calibration epoch** (`ADJUSTMENT_FRAMEWORK` epoch rule 7). The 251 rows written before the split carry no stored age and the old wording; keep them apart.
- **Watch, no work.** The resolver pass holds one pool connection for nearly its whole run. Investigate if a `db-pool-wait` alert names `readArchivedRefusals` as the longest wait, or if `lastPassMs` passes about 60 s.
- **Minutes 08:37-08:38 have no ledger row, by design.** The old process wrote archive rows in those minutes (26 and 20) but stopped before its 2-minute close grace, so it never closed them. This follows the ledger design (C-6, `refusal-capture.ts:29-35`; change list, Step 7 re-cut 2). **A study must treat a minute with archive rows and no ledger row as incomplete, never as complete.**

## 8. Items for Kyle's list (going via PM Claude)

1. **Late-loss counter.** `lateOutcomes` (`refusal-capture.ts:236-238`) counts writes that land after their minute closed, but only in memory, and it is lost on restart. Persisting it is a new item, not part of this batch (study record A1).
2. **`execution_attempt_audit` retention.** The table holds 492,434 rows (2025-12-02 to 2026-12-06) and has no retention key and no sweep. It is now load-bearing for the refusal-to-trade join (C-3).

## 9. New findings outside scope

- **S-4, not this batch's.** `UP/USD` had two distinct gate entry prices while its ticker snapshot had been frozen since 2026-12-06 02:46:54Z. The mechanism is a hypothesis. Langston's bound is that 273 of 665 crypto symbols have no snapshot in the last hour, and that count does not separate frozen symbols from symbols rotated out of the scan. Disposition per Langston: CC-B names the home (the feed-liveness discriminator in `#994`). A slot of its own is Kyle's list. Relayed to NEW Claude.
- **S-5, no work here.** The index-attach runner shares the B75 sweep's lock file. A collision fails safe (`flock -n` exits 1). Recorded on `#979` (B-SHARED-TMP-ISOLATION).
- **Alert `0ca1808d`** is not caused by this batch: it fired 10 times (08:41:35Z to 08:51:35Z) and its row stores one worst wait site, the xStock ticker-snapshot query (`sql:with:xstock_spot_ticker_snap`, 1,149 ms). The row records no site per fire; across all 194 rows on its dedupe key, 182 carry that same worst site against 9 distinct values. Nothing names the refusal-capture read. The pool monitor cleared it itself at 08:57:35Z (acknowledged and resolved at the same instant).

## 10. Governance files changed (copied from the Step 10 tier ledger, `531a2a355`)

CHANGE-CLASS: architecture

| document | verdict | line |
|---|---|---|
| SCOPE | ✅ | exists, B_NETEV_REFUSAL_INSTRUMENT_SCOPE.md |
| PRE_AUDIT | ✅ | exists, B_NETEV_REFUSAL_INSTRUMENT_PRE_AUDIT.md |
| COMPLETION_REPORT | ✅ | this file |
| BATCH_CATALOG | ✅ | new entry (header goes to ✅ CLOSED on Langston's confirm) |
| PHASE_HISTORY | ✅ | 2026-12-07 plain-language entry |
| SYSTEM_MANUAL | ✅ | §3 "Every paper Net-EV refusal leaves a record" + P1c "A0 IS A NET-EV REFUSAL SITE" |
| SYSTEM_IMPACT_MAP | ✅ | B70 sub-entry (4 sites, writer, 2 tables, resolver, status route, execution_attempt_audit load-bearing), row 6 text, B5a "dormant" correction |
| GOVERNANCE_EXCEPTIONS | N/A | nothing to except; all seven required documents present |
| CHANGES_AND_FIXES | N/A | new instrument, not a fix; its one deletion (sqe_rejections.log) is in DELETED_COMPONENTS_LOG |
| RUNNING_ISSUES | ✅ | #979 fifth surface (S-5); #1265 OBJ-5(c) item with HOME line |
| POST_AUDIT_ROADMAP | ✅ | 25-15 pointer: instrument built, study not run |
| DELETED_COMPONENTS_LOG | ✅ | landed at ca1aab07f |
| ADJUSTMENT_FRAMEWORK | N/A | the 75000 ms receipt-age ceiling grades study outcomes and adjusts no trading behaviour; basis in the migration and the study record |
| PHASE_19_PLAN | N/A | no row there |
| SPRINT_TO_LIVE_PLAN | ✅ | row 152 to Step 10 (CLOSED + this report on confirm); row 125 grade names corrected (C-4) |
| STORAGE_POLICY | ✅ | refusal_capture_ledger (30 d) + refusal_outcome (90 d) |
| DEPLOY_WINDOWS | ✅ | close row, completed, 09:41Z |
| shared MEMORY.md | N/A | no new cross-crew truth |
| MEMORY_CC_A + mirror | ✅ | position block to Step 10 (Step 11 on close) |
| Langston's MEMORY | ✅ | 00-legacy part via langston-memory-write, net 0 B (sha ae1099d3) |
| CC_A session task list | ✅ | order 3 status; order 5 carries OBJ-5(c) |
| other three session task lists | N/A | not mine |
| change list | ✅ | S-5 text; "Disjoint on the key" heading per Langston |

## 11. Honest residual

- **The question is unanswered.** Nothing here says whether any refusal was right.
- **A1, B1 and C1 are unproven live.** Their capture is fenced in unit tests but had no live event at Step 7. The first live event at each site should be read back field by field.
- **The fill stage carries no attempt id** until row 8a lands. Until then OBJ-1's join stops at the open gate, and OBJ-5(c) stays held.
- **The forced-drop arm was never exercised live.** Langston discharged it on construction, and nothing here measures a natural loss rate.
- **The trade join has a population of one.** It rests on a single post-deploy execution attempt (1 of 1 carrying both ids). It shows the write path works. It is not a join-quality measurement.
- **The 997 / 43 split is one morning in one epoch.** It is dominated by snapshot staleness and is not a distribution.
