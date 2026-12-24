# B-EPOCH-PARITY-FENCE (row 99, KD-213) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. Lands only after deploy A is live (held behind the first staging release), its Step 7 exit criterion is read, and file B has its own decision.** Written offline 2026-12-24 at PM's request. Code cited per the change list (deploy A); re-read at the deploy ref. Change-class: **architecture**. ⚠️ **Row 121's Step 10 draft (`B_ROLLBACK_EPOCH_FORWARD_STEP10_DRAFT.md`) edits the same System Manual area (epochs, the ledger, rollbacks): apply the two together, 99 first, so 121's PREVIOUSLY/NOW block reads against 99's text.**

## 1. System Manual — the calibration epoch (ADJUSTMENT_FRAMEWORK epoch rules cross-referenced, not restated)
- **One home for the scoreboard epoch.** `epochStartedAt` is the explicit epoch start or null — it no longer falls back to the first trade (the two routes that clamped to it clamped at a date the database never filtered on). A parity fence pins the scoreboard's SQL filter and the routes' rule to the same trade set (CI, against Postgres).
- **Every trade row carries the epoch it was opened under (the stamp).** `closed_trades`, `active_open_positions` and `vts_open_trades` gain `calibration_epoch`; `vts_open_trades` also `calibration_source` (`vts` | `paper_sim` | `live`). The paper record stamps at write time from the resolver (a cold cache throws — no fallback); the position **carries** its record's stamp; a restore carries the position's stamp (never a restart-time epoch); a VTS open resolves, a VTS row re-written from an existing record carries (0 allowed only there). **The stamp is write-once** (by type, and stripped at run time with a warning if smuggled into an update). Rehydrate refuses a missing stamp; it never defaults.
- **The epoch resolver refuses a fractional value.**
- **The boundary ledger (`calibration_epoch_boundaries`).** Every epoch cell's history — `creation`, `bump` (exactly +1), `writer-unrecovered` — back-filled from the ordered epoch events; pre-ledger rows say provenance unknown rather than an invented date; a runner-written row carries the 40-hex deploy sha. A new bump writes its ledger row inside its migration (the migration fence enforces it; Step 2 skill line P8.1).
- **Boot check:** after the epoch-row warm-up, the ledger is reconciled to the live epoch values; a break raises ONE alert (`calibration-epoch-ledger-drift`), an unrunnable read raises a separate blind alert, and the check never stops boot.
- **Record notes (owed):** (i) every live epoch row must be on the wildcard scope — a non-wildcard row refuses the migration; (ii) the ledger is checked at boot only, not continuously; (iii) state the exact number of epoch writers at the deploy ref (count it then).
- **Removed:** `calibration_state` from `closed_trades` and `active_open_positions` (kept on `vts_open_trades` only); already in `DELETED_COMPONENTS_LOG`.

## 2. System Impact Map
Three tables gain a column (one gains two); one new table (`calibration_epoch_boundaries`, writers: migrations and the runner session; reader: the boot check); one column dropped; one new boot check (`calibration-epoch-ledger-check.ts`, called from the B72 warm-up after `assertCalibrationEpochRows`) and its two alert keys; the migration runner's new session settings (deploy sha from `dist/BUILD_SHA`, run start from the database clock); the stamp's writers per table (list them from the deploy ref, with the carry/resolve policy beside each).

## 3. Step 6-7 results to write in (from Langston's carries — write what happened, not the plan)
- N-1: the `[db-migrate] deploy_sha=<40 hex>` line as logged.
- N-2: the retention sweep's actual daily schedule and the window chosen.
- Ledger positive control: the first boot's `calibration-epoch ledger reconciles to live: N cells, M ledger rows`, with N equal to the live epoch row count read through `dt-sql`. A missing drift alert is not this control.
- Exit criterion: a real paper open whose record and position carry the same non-zero stamp; the restore carry exercised or stated not exercised.
- **Straddler rate** per source and asset class over the window (closes whose open stamp differs from the epoch live at close); stamp-0 pre-deploy rows counted separately. This is the number Kyle's quarantine-or-re-key decision turns on (proposal `1579429996638896171`, not placed) — report it to PM.

## 4. Other rows
- Change-list header fix (owed). `ADJUSTMENT_FRAMEWORK`: cite the stamp as the per-row form of the epoch rules (rule 7's "date by deploy" still governs pooled reads of unstamped rows).
- File B (drops the DEFAULT 0, fixes the five fixtures listed in the change list, mops up shadow rows from the deploy window) is its own deploy: its Step 10 lines are added when it ships.
- `SPRINT_TO_LIVE_PLAN` row 99: live state. Card `PVTI_lAHODmulEM4BfQP4zhPAsWQ`.
