# B-PAPER-LANE-PROVENANCE (row 106, #1059) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. Goes into the System Manual and the System Impact Map only after 106 is live and its Step 7 read is done (pre-audit P7, OBJ-5).** Written offline 2026-12-24 at PM's request. Code cited at `origin/migration/aws-supabase`. Change-class: **architecture** (both documents REQUIRED). ⚠️ **Re-read the two retention values live at Step 10** (`module_constants`, `data_lifecycle`); the figures below were read 2026-12-23 07:27:25Z and must not be copied forward unread.

## 1. System Manual — §1.5 rewritten in place (the stale lines replaced, not a dated tail)

**PREVIOUSLY STATED: "~90-day retention, same as the archive" and "written at the four `eval-cycle` hooks". NOW: provenance 30 days hot, the archive 15 days (`module_constants` `data_lifecycle`, read live, not the same); written at eight xStock `eval-cycle` sites, the crypto VTS, and since B-PAPER-LANE-PROVENANCE the paper SQE path for both classes. REASON: the section predated two later batches and was never updated.**

Replacement bullets:
- **Shape:** a 1:1 sibling of `signal_eval_archive` (keyed on `captured_at, archive_id`; partitioned). Hot retention is set per table in `module_constants` (`data_lifecycle`): `signal_eval_provenance.hot_retention_days` and `signal_eval_archive.hot_retention_days`. **They differ** (30 and 15 when last read); read them, never assume.
- **Written at:** the xStock `eval-cycle` sites, the crypto VTS (`vts-runner.ts`), and **paper mode for both classes (B-PAPER-LANE-PROVENANCE, `#1059`, live <DEPLOY SHA, DATE>)** on all three SQE-path rows: the Net-EV refusal row (`fill_policy`), the SQE refusal row (`sqe`) and the orchestrator `admitted` row. The record is built at the detect site from the bars the detect received and the same indicator object, carried on the signal as `decisionProvenance` (never `ohlcData`, which would wake four post-SQE modulators), with the strategy's resolved stop and target (native on the refusal rows, the gated target on `admitted`).
- **Join key past a re-issue:** a re-issue replaces the RTB row in place and keeps `signal_id`, so a trade's `originalSignalId` names the FIRST birth. The RTB row's metadata now carries `decisionSignalId`, the birth that priced the copy, and the engine spreads it into the trade; **join a trade to its provenance on `metadata.decisionSignalId`, not `originalSignalId`.**
- **Silent drops counted:** `flag_off_or_unloaded`, `allocator_empty` and `no_bars`, per run mode and asset class, since boot; read at `GET /api/analytics/provenance-capture-status`.
- **Outcome-neutral:** no gate, ranking, sizing or exit reads the table, the counters or `decisionSignalId`.

## 2. System Impact Map — row 6 (signal eval archiver), appended

**Paper writers (`B-PAPER-LANE-PROVENANCE`, `#1059`, live <DEPLOY SHA, DATE>):** the orchestrator's A0 (`fill_policy`), A1 (`sqe`) and `admitted` rows now pass a provenance object; `gateDecision.signalId` is written on both `admitted` rows (orchestrator and engine) and on the RTB pair-exclusivity row. **Carried field:** `StrategySignal.decisionProvenance` (crypto: the orchestrator's per-symbol base, built lazily on the first birth; xStock: `_provBase` passed through `active-dispatch.ts`). **RTB row:** `metadata.decisionSignalId`, spread into the trade. **Counters:** the three drop causes above, keyed `<run mode>/<asset class>`, process-local. **Helpers:** `attachDecisionProvenance`, `provenanceForWrite`, `patternProvenanceFor`, `cacheCandlesToProvenanceBars` (see the 99c note in `B_ORCH_BAR_TIME_STEP10_DRAFT.md` §3 on that helper's raw-bar branch).

## 3. Other Step 10 rows already known (judged at close)
- `RUNNING_ISSUES`: #1059's own entry; `#206` amended; `#44` answer recorded (F-3).
- `PHASE_19_PLAN` 2.4-FEE-c parity note retired, with citation, after OBJ-1/OBJ-2 verify.
- OBJ-5 verify line: the completion report's tier ledger shows each document ✅ with its commit, and no `gov-*` alert for the batch.
- D-3: the Step 6 turn names every open window. Langston checks C-1..C-3 at Step 8.
