# B-RTB-PROMOTION-RETRY-STORM (row 9j, #1136) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. Lands only after 9j is live (deploy waits for B-ENTRY-GATE to close, KD-87/185, after increment D's sessions) and its Step 7 read is done.** Written offline 2026-12-24 at PM's request. Code cited per the change list; re-read at the deploy ref. Change-class: **architecture**.

## 0. ⚠️ The System Manual and System Impact Map ALREADY describe this batch — as if it were live
The P10 docs sweep landed WITH the code (2026-12-04): System Manual §19.2 (heading "claim/finalize since B-RTB-PROMOTION-RETRY-STORM, 2026-12-04", the finalize diagram, "The budget" paragraph, the SlotOpened removal note) and the System Impact Map (`S23`, `S32`, the `:687` "THE CLAIM, THE PROMOTION BUDGET AND THE PARK" entry). **Staging does not run this code yet** (it is not an ancestor of `bf656884c` or `cb572666b`; Langston re-derived that on 2026-12-24). So until the deploy, those passages describe code that is not serving. Step 10's content update for these two documents is therefore:
- **remove the NOT-ON-STAGING markers** PM asked for (`fc1aa15bf`, PM `1585626714673778689`): the blockquote under the §19.2 heading, the parenthetical on the trailing re-run bullet and on the boot listener line (System Manual), and the parentheticals on `S23`, `S32` and the `:687` entry (System Impact Map). Grep both files for `remove this note at 9j` and expect zero hits after;
- replace the code date "2026-12-04" in the §19.2 heading and the SIM `:687` entry with **"live <DEPLOY SHA, DATE>"**;
- re-read each passage against the deployed ref (line numbers, the 20-per-class cap value read from `module_constants` live, never from the doc);
- add the Step 7 result in one line (both PROMOTION_SUMMARY shapes seen; a real park observed, or "park arm UNEXERCISED").
⇒ **Proposed finding for PM (not fixed here):** the docs-with-code pattern makes the two maps state un-deployed behaviour as current for as long as a batch is parked (here three weeks and counting). It is the same shape for any batch whose P10 lands before Step 6. DISPOSITION: decision for PM — whether parked batches' doc-with-code passages carry a "not yet live" marker until deploy. **PM ruled yes (`1585626714673778689`): markers landed `fc1aa15bf` for 9j and row 121; no new rule, other rows stay as drafts outside the two maps until deploy.**

## 1. Rows already owed (from the Step 4 record)
- **Change list VERIFICATION line:** restate the test count at the deploy ref (59/59 at Step 4: 35 + 24) from a fresh run, not the Step 4 figure.
- **Funnel cite:** quote `active-funnel-tracker.ts` by statement (six exits, exit 5 as three incarnation-scoped statements), not by `:120-138`.
- **`RUNNING_ISSUES` — new entry, Flag 2:** live-mode money-held paging is not covered (`affordableNow` is null in live mode); homed to the live-mode work (Phase 21), named owner. **Same entry or a sibling — the RESTORE_GLOBAL reach limit:** a class-wide cause that sits only on rows below the ranked slice is seen by no pass, so the absence of an `rtb-promotion-restore-global:*` alert is not evidence that nothing is stuck.
- **Residuals recorded (completion report + SIM entry):** (i) migration runner applies the file, then inserts the ledger row separately (a crash between leaves it applied-unrecorded; a re-run fails loud; recovery is a manual ledger insert); (ii) B72's non-zero gate (a hand-deleted class row reads `off`, not refuse); (iii) the upsert keeps park and attempts but resets `queuedAt`; (iv) increment and park keyed by id only (C-4); (v) live money-held paging (above).
- **`DELETED_COMPONENTS_LOG`:** A-11 and `missed_refreshes` entries already present (`:1916`, `:1933`); confirm, no new entry.
- **`DEPLOY_WINDOWS`:** at the deploy turn amend `expected_by` / `review_by` to anchor+48h / +72h (weekly recheck rows run until then); notify ANALYST for 8c.
- `SPRINT_TO_LIVE_PLAN` row 9j: live state. `#1136`: close at Step 11.
