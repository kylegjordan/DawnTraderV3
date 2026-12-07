# B-OPEN-REFUSAL-DURABLE-ROW — Scope (r1)

change-class: architecture

**Batch:** `B-OPEN-REFUSAL-DURABLE-ROW` · **issue:** `#1083` (+ am.1–am.6) · **plan:** `SPRINT_TO_LIVE_PLAN.md` row 8a ("after row 8, before the paper run (row 156)") · **owner:** CC-C (ANALYST Claude) · **MASTER_PLAN:** item 5 (8 → 8a → 8b → 8c, while 124b waits, KD-213).
**Graded ref for every `path:line` below:** `origin/migration/aws-supabase` = `541fe610de29fc40d9500bb8cdc2454d515669e3`. Staging runs `63dd2aba7a650a80b374bf67dd1190874e842c04`.

## 0. What this batch is for (plain)

When the active path picks a signal from the RTB pool and then fails to open it — the book is too thin, the price is stale, the fill is refused — that lost open is today counted only in memory and in a log that is kept 14 days. A restart wipes the counter, and the paper run (row 156) judges windows of 21 to 30 days. So the paper standard's execution-quality test (S5, `PAPER_STANDARD_PROPOSAL.md` r17) cannot count the opens it lost. **This batch makes every committed open attempt leave one durable row saying what happened to it**, so a lost open is countable for as long as the window being judged.

## 1. Objectives

**OBJ-1 — one durable outcome row per committed promotion attempt.**
Written once, at the single place every promoted open attempt passes: the promote loop's `try/catch/finally` (`server/services/active-execution-engine.ts:7095-7111`), after `executePromotedSignal` returns its `OpenOutcome` (or throws). The writer is **total**: it records every outcome, opened or refused — all 25 `OPEN_FAIL_STAGES` (`server/services/rtb-metrics-service.ts:49-74`) plus `OPENED` and `OPEN_THREW`. Which stages count as "lost opens" for S5 is a **query** ruling (OBJ-7), not a writer filter.
Row carries: the RTB row key (`signal.id`) and the signal's attempt id (`signal.signalId`, the id CC-A's row 152 already joins on), mode, symbol, asset class, strategy, stage, typed `kind` (OBJ-2), reason text, safety `code` and `arm` where the outcome carries them, the `PromotionVerdict` handed to `finalizePromotion`, and that call's result.
`CLAIM_REFUSED` (`:7081-7090`, the claim never taken) stays **out**, labelled: no attempt was committed.
PROOF: a test drives the loop with one outcome per stage (25) + OPENED + a throw and asserts exactly one row each with the stage, kind and verdict; staging read after deploy shows rows for every stage that fired in the window, and `count(rows where stage <> 'OPENED')` equals the RTB counter's `openFailedTotal` over the same process lifetime (±0). FAIL = any stage that fired with no row, or a duplicate row for one attempt.
**The write itself may not drop silently.** Today `logExecutionAttempt` (`aee:8884-8897`) returns early when the engine is not running and catches an insert error with a log line only — so an attempt and a row are not the same count. The OBJ-1 writer counts every skipped or failed write as a lost row (refuse, never mislabel — the `refusal-capture.ts` pattern), and the reconciliation above is `rows + lost = attempts`. FAIL = a write that fails and is counted nowhere.

**OBJ-2 — the refusal reason is typed, not parsed.**
The depth gate (`_evaluateOpenDepthGate`, `aee:870-1003`) has **11** reason forms; only three carry a typed `kind` today (the `WarmthKind` from `assessWarmth`, `server/services/execution/depth-source.ts:268-272`, `:337-346`). The xStock liveness gate (`server/asset_classes/xstock_spot/price-liveness.ts`) has **7** refusal tokens (`:187`, `:190`, `:194`, `:217`, `:226` ×2, `:231`). Every one gets a typed kind, carried on the `OpenOutcome` and into the OBJ-1 row; a test fences both lists so a new reason cannot appear untyped.
> **PREVIOUSLY STATED:** 7 depth sub-reasons (`#1083` am.4). **NOW:** 11. **REASON:** `venue_transition_pause`, `depth_verdict`, `cold_tick` and `implausible_spread_entry` were added after am.4 was written (read at the ref).
PROOF: the fence test enumerates both producers' reason sets against the kind map and fails on any unmapped reason (mutation: add a dummy reason → test fails). FAIL = a reason reaching the row with `kind` null.

**OBJ-3 — xStock stale-book attribution.** For an xStock depth refusal, the row also carries the frame-receipt age (from `raw.atMs`, `server/services/equity-spot-archiver.ts:162`) beside the stale age the gate used (`max(row age, tick age)`, `depth-source.ts:71-85`), so "the feed stopped sending" and "the price stopped moving" can be told apart (am.5).
PROOF: unit test with a fresh frame / old mark and an old frame; staging rows for xStock `stale_book` carry both ages. FAIL = either age null on an xStock depth refusal.

**OBJ-4 — the store, and its retention covers the window.** Judgement call for Langston (§4). Recommended: **extend `execution_attempt_audit`**, which already exists for exactly this purpose ("Tracks every P3 decision (execution_attempt → OPENED or BLOCKED)", `shared/schema.ts:2508-2509`), holds rows back to 2025-12-02 (492,441 rows, read on staging 2026-12-07; never pruned), and is the table row 152 already joins on `signal_id`. Today it is written at only two sites: guardrail BLOCKED (`aee:7418`) and OPENED (`aee:8764`). Its retention is ungoverned — it has no row in `STORAGE_POLICY.md`; this batch adds one (≥ the longest paper window, a §3 exception with a named reader if above 30 d).
PROOF: the policy row lands; a staging read shows the table's oldest row older than the longest paper window. FAIL = retention below the window, or no policy row.

**OBJ-5 — S5 reads lost opens from the durable store.** `scripts/analysis/paper_standard/s5_query.sql` gains the lost-open numerator and the attempt denominator from OBJ-1's rows, counted as **distinct lost opens** (one per RTB row) with retries reported as a separate diagnostic (am.2). Maker drops are still read from `closed_trades` `never_filled` (already durable). Pre-EV stages are labelled, never pooled with post-EV ones.
PROOF: dry run on staging over a window that contains post-deploy rows; the distinct-open count reconciles to the row count minus repeats. FAIL = a lost open counted twice, or a stage pooled without a label.

**OBJ-6 — corrections owed to the record.**
(a) `depth-source.ts:8-12` header still says xStock depth is "the latest `xstock_spot_ticker_snap` top-of-book"; since `546cda86e4e66de62aa648efb033459e40450b19` (2026-10-10) the query reads the **newest row unconditionally, with a per-side verdict** (`depth-source.ts:129-152`; the entry gate refuses a one-sided newest row at `aee:890-892`). The older-two-sided fallback (`:164-187`) runs only under `allowLastTwoSided`, whose callers are close paths (`aee:5722`, `active-portfolio-manager.ts:325`), not the open. Rewrite the header to that. This **supersedes am.5's proposed wording** ("latest FULLY-POSITIVE row").
(b) am.4 (3)'s premise (the query returns an earlier two-sided row) is superseded by the same commit: a one-sided newest row now refuses as `depth_verdict`. Recorded as an am.7 on `#1083`.
(c) am.4 (4) (seed `LIVENESS_GATE` and `VALIDATE_REJECTED` in the counter) is **withdrawn**: the counter's init loop already seeds every stage (`rtb-metrics-service.ts:177-182`).
(d) am.6 said reuse `signal_eval_archive` `reject_stage='entry_fill'` for ENTRY_GEOMETRY. That table is **15 days hot** (`STORAGE_POLICY.md:46`, B-DB-SIZE-RELIEF), shorter than the 21/30-day windows — so ENTRY_GEOMETRY also lands in the OBJ-1 row; the archive row stays as the geometry detail store. **NOT RE-READ.**
PROOF: header text at the ref; am.7 on `#1083` citing the commit and the init loop.

**OBJ-7 — every stage is ruled IN or OUT of "lost open", and unruled stages fail closed.** am.1 ruled 5 stages IN (DEPTH_GATE, LIVENESS_GATE, VALIDATE_REJECTED, FILL_REJECTED, MAKER_MARKETABLE_DROPPED). The list now has 25. Step 2 rules every one, in a table, with its reason; until ruled, a stage is reported in its own "unruled" line, never silently counted IN or OUT.
PROOF: the Step-2 table covers 25/25; the S5 query has no default branch.

## 2. Out of scope (with homes)
- **Changing any gate's behaviour.** This batch records; it does not move a threshold or a refusal.
- **`CLAIM_REFUSED`** — not a committed attempt (OBJ-1).
- **Other `processSignal` definitions** — `server/services/trading-engine.ts:220` (called `:70`) and `server/services/stage-b-validator.ts:395` (called `:376`) are not on the active open path read above (`aee:7098 → executePromotedSignal :7180 → processSignal :8906 → executeSimulatedTrade :7276, called :9179`). **Disposition 1 (folded):** Step 2's census proves each is or is not an open path; if one is, it joins OBJ-1.
- **`INVALID_TARGET`** — caught by the OBJ-1 row like every stage (disposition 1).
- **`POST /api/paper/trade/test`** (`routes.ts:5279`) writes the legacy `trades` table, not an active-path open. **Disposition 5 — no work here:** already homed at `B-INTENT-ENTRY-PARITY` (plan row 60, CC-C), `RUNNING_ISSUES.md:6569`.

## 3. Dependencies and order
- **The choke point is not live yet.** `finalizePromotion` and the verdict come from `B-RTB-PROMOTION-RETRY-STORM` (row 9j, CC-B, `e940b958592b34233b4952ea4b67835b76dd956c`), which is at Step 5 and first in the KD-185 staging order (MASTER_PLAN item 3, 2a). It is **not an ancestor of the deployed sha**. ⇒ 8a builds on the ref, and **its staging deploy goes after 9j's**. No new slot is asked for.
- **Row 152 (CC-A, `B-NETEV-REFUSAL-INSTRUMENT`)** writes and reads `execution_attempt_audit.signal_id`. Under OBJ-4's recommendation both batches touch that table; I call the wrench in the channel and agree the column additions with CC-A before Step 3.

## 4. Judgement calls for Langston
1. **The store (OBJ-4).** (a) **Extend `execution_attempt_audit`** — recommended: it exists for this, is a year deep, and is already the join key for row 152. New columns: `open_fail_stage` (text, not the `execution_block_reason` enum, which is the safety-code set), `stage_kind`, `rtb_row_id`, `promotion_verdict`, `finalize_result`, `asset_class`, the two xStock ages. (b) A new dedicated table — clean, but a second attempt ledger beside the first. (c) `signal_eval_archive` + a `refusal_capture_ledger` site — rejected: 15 days hot.
2. **One writer or three.** With (a), the existing BLOCKED write (`aee:7418`) and OPENED write (`aee:8764`, which carries portfolio value, risk and size) would duplicate the choke-point row. Proposal: the choke point becomes the **only** writer, the two inner writes are retired (rule 18), and the OPENED sizing fields ride on the `OpenOutcome`. Alternative: keep them and have the choke point skip those two outcomes. I prefer one writer; Step 2 confirms what the two inner writes carry that the outcome does not.
3. **The engine-running skip.** `logExecutionAttempt` skips the write when the engine is not running (`aee:8884-8890`). An `ENGINE_STOPPING` refusal is exactly that case. The choke-point writer must not inherit the skip, or the one stage that happens during shutdown is never recorded.

## 5. 1.a — Architectural read
System Manual §19.3 (the open path and its stages), System Impact Map S32 (RTB pool and promotion) and S16 (active execution engine) were read for the promote loop, `OpenOutcome`, the RTB counter and the depth gate. The SIM's active-path refusal note (`SYSTEM_IMPACT_MAP.md:873`) already names `execution_attempt_audit.block_reason` as "the durable record of an active-path refusal, written by the active-engine caller only" — this batch makes that true for every stage, not only the guardrail.

## 6. 1.b — Provenance read
Corpora searched: `BATCH_CATALOG.md`, `RUNNING_ISSUES.md` (`#1083` + am.1-6), the completion reports, `git log -S` (not path-limited).

**TIER 1 (behaviour changes):**
- **`OpenOutcome` / `openFailedByStage`** — introduced `0dd25ff4cb6571a252b6478a9075fbbb45c64a69` (2026-06-18), verbatim: *"OBJ-1: make the post-guardrail open stage observable so a sized signal can never silently vanish. rtb-metrics gains a 3rd term openFailedTotal/openFailedByStage; the I3 invariant becomes attempts === opened + blocked + openFailed. executeSimulatedTrade returns a typed OpenOutcome (was void); every post-guardrail early-exit records the stage + reason"*. **Disposition (2): relevant, needs updating** — the intent was that a signal never silently vanishes; it still vanishes at every restart because the record is in memory.
- **The promote loop's verdict + `finalizePromotion`** — `e940b958592b34233b4952ea4b67835b76dd956c` (2026-12-04), verbatim: *"B-RTB-PROMOTION-RETRY-STORM Step 3: hold, classify, charge or park a refused promotion (#1136, row 9j)"*. **Disposition (1): correct as is**; 8a reads its verdict and does not change it.
- **`execution_attempt_audit`** — introduced `64fb423652c1d43296220a5dfb4d6551e01799f4` (2025-12-02), verbatim subject: *"Update system metrics and add execution audit logging for improved performance tracking"*; schema comment: *"Append-only diagnostic table for execution attempts. Tracks every P3 decision (execution_attempt → OPENED or BLOCKED). Read-only metrics - NO behavioral changes to trading"*. **Disposition (2): relevant, needs updating** — built to track every decision, it today sees only the guardrail and the open.
- **xStock depth read** — `546cda86e4e66de62aa648efb033459e40450b19` (2026-10-10), verbatim: *"B-XSTOCK-BID-TRIGGER-RELAND Step-3 increment A: ring-independent release, entry plausibility, newest-row depth verdict, refusal tally"*. **Disposition (2)** for the file header only (OBJ-6a).

**TIER 2 (read or called):** `refusal-capture.ts` (CC-A, row 152) — per-minute written/lost counts per capture site, "refuse, never mislabel"; not touched. `signal-eval-archiver` `entry_fill` rows — geometry detail for ENTRY_GEOMETRY; read only. `price-liveness.ts` — the xStock liveness gate; its tokens are read for typing, behaviour unchanged.

## 7. Does it already exist, and was it already decided?
The capability exists half-built: `execution_attempt_audit` is the durable attempt record and is written at two of 27 outcomes. That is why OBJ-4 recommends extending it rather than adding a store. Ledger: `#1083` and its six amendments are the decisions so far; am.4 (3), am.4 (4) and am.5's wording are corrected in OBJ-6.

## 8. Self-review against the object
- Stage count re-read at the ref: **25** (`rtb-metrics-service.ts:49-74`).
- Choke point re-read at the ref: `aee:7095-7111` as quoted.
- `execution_attempt_audit` span and the 30-day mix read on staging 2026-12-07 (`dt-sql`): OPENED 754, BLOCKED MAX_TOTAL_EXPOSURE 4,523, COOLDOWN 76, MAX_POSITION 33 — no other stage appears, which is the gap.
- REVIEWER: claim-only · (i) choke-point totality, (ii) `execution_attempt_audit` writers, (iii) xStock newest-row depth read · what other states are consistent · two hits: the audit write skips/swallows (folded into OBJ-1), the close-only two-sided fallback (qualified in OBJ-6a); the legacy test route is homed elsewhere · re-derived y (at `541fe610d`).
- **NOT RE-READ:** OBJ-6(d) — `signal_eval_archive` 15-day hot retention (`STORAGE_POLICY.md:46`).
