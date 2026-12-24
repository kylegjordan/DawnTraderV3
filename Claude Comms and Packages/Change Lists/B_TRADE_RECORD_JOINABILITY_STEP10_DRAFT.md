# B-TRADE-RECORD-JOINABILITY (row 114) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. Lands only after 114 is live and its Step 7 read is done (pre-audit P9).** Written offline 2026-12-24 at PM's request. Code cited at `origin/migration/aws-supabase`. Change-class: **architecture** (System Manual and System Impact Map REQUIRED). C-7 is folded into the `#173` and System Manual lines below (three causes, not one), as Langston required before Step 10 writes them.

## 1. System Manual — exit-replay section (currently near `:12916`), one added paragraph

**An alternates row now names its trade (B-TRADE-RECORD-JOINABILITY, row 114, live <DEPLOY SHA, DATE>).** `exit_strategy_alternates.parent_open_trade_id` holds the VTS open trade's id (`vts_open_trades.id`), written by `persistExits` from the replay context. It is NULL for paper replays and for every row written before the column (never back-filled, `#617`). **The join is bounded by retention:** alternates are kept indefinitely while the parent is swept 365 days after it closes, so a `parent_open_trade_id` older than the parent's retention resolves to nothing by construction; a reader treats that as swept, not broken. A row with `parent_open_trade_id` set and `calibration_state` NULL is not a paper replay; it has three possible causes (the parent's own value is NULL, the parent was swept, or the lookup threw), so it does not by itself identify a failed lookup.

## 2. System Manual — signal-eval archive, stage keys per lane (added beside the stage list)

Which key joins each stage row to the next, per lane, after this batch and row 106:
| lane | `pre_filter` rows | refusal rows | `admitted` row | trade |
|---|---|---|---|---|
| paper (active) | `gate_decision.scanPassId` (one id per FX5 scan pass) | `gate_decision.signalId`; the `sqe` row also carries the pool entry's `scanPassId` | `signalId` and `scanPassId` | `metadata.decisionSignalId` |
| RTB refresh | — | `signalId` + `rtbQueueId` | — | — |
| VTS crypto | — | no signal born | `gate_decision.signalId` = the trade id | `vts_open_trades.id` |
| VTS xStock | — | no signal born | **no key yet** (the id is minted inside the registrar after the archive write; repair is a design choice, own read) | `vts_open_trades.id` |
The pool entry keeps the `scanPassId` of the pass that created or re-added it; a later pass that skips an existing entry (REB 2.2) does not restamp it.
⚠️ **Confirm each cell at the deploy ref before landing; the xStock leg's status depends on its own read.**

## 3. System Impact Map
- **Exit-replay writer:** new column `parent_open_trade_id` (TEXT, nullable, no index), the parent link to `vts_open_trades`; written by `persistExits`.
- **Signal-eval archiver:** `gate_decision.scanPassId` on FX5 `pre_filter` rows, on pool entries (`active-filter-pool.ts`), and on the orchestrator's `sqe` and `admitted` rows; the VTS crypto `admitted` row's `gate_decision.signalId`.

## 4. Other Step 10 rows already known
- `#617`: labels per C-3; closure at Step 11.
- `#173`: the new visibility, with the three causes above (C-7).
- `STORAGE_POLICY`: record that `exit_strategy_alternates` has no retention as a governance gap; choosing one goes to Kyle's list through PM (C-13).
- OBJ-3 branches per owner (row 99a crypto, row 103 P3 xStock; 196a with CC-C), each recorded as fixed, returned or explicitly carried.
- `SPRINT_TO_LIVE_PLAN` row 114. If Step 7 opens an observation, a declared-`open` row in `GOVERNANCE_EXCEPTIONS`.
