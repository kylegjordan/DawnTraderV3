# B-ROLLBACK-EPOCH-FORWARD (row 121) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. Lands only after 121 is live: commit 2 (the `dt-deploy` refusal) waits on fence-a serving, and the new `dt-deploy` must be HAND-INSTALLED and its `sha256sum` matched to the deployed blob (`#1004`; a deploy never installs it).** Written offline 2026-12-24 at PM's request. Code cited at `origin/migration/aws-supabase`. Change-class: **architecture**. **Re-count the tracked rollback files at the deploy ref** (163 when audited); never copy the figure forward.

## 1. System Manual — "Migration Management" and "Migration Concerns" (currently `:11555-11569`), both headings rewritten from the code

**PREVIOUSLY STATED: `drizzle-kit push` is the primary method; "No rollback files exist"; "No migration runner in code"; "No rollback capability". NOW: all four are false. REASON: the section predates the manifest runner and was never updated.**

**Migration management.** Migrations are hand-written SQL files in `drizzle/migrations/`, applied in the order listed in `drizzle/migrations/MANIFEST.txt` by `scripts/db-migrate.ts`, which `dt-deploy` runs before the restart; applied files are recorded in `_migrations`. Files are git-ignored by pattern and added with `git add -f`. **Every forward migration ships a tracked rollback file** (`<name>-rollback.sql`, or `.rollback.sql` for four older ones; <N> tracked at <ref>); the runner skips any file whose name contains `rollback`, so a rollback runs only by hand. Four older forward files have no rollback; the fence lists them and none is added retroactively.
**Rollbacks never move a calibration epoch backward (ADJUSTMENT_FRAMEWORK rule 9).** A rollback that touches `calibration_epoch` moves each affected cell FORWARD (+1), writes one ledger row per cell (`kind='bump'`, basis `operator-run`, `migration_file` = the rollback), deletes the forward file's `_migrations` row, checks itself with `RAISE`, and runs in one transaction. A fence test over every rollback file enforces this (no subtraction, no epoch-row delete, a `RAISE`, a ledger row, a guarded keyed delete, a `_migrations` delete). fence-a's own rollback refuses to drop the ledger while it holds `operator-run` rows, until they are exported.
**Deploys refuse an unmatched migration.** Before it resets the checkout, `dt-deploy` compares the target's manifest with the live `_migrations`. A live migration absent from the target manifest refuses the deploy (exit 7), naming each one and its rollback file; a read that produces no result refuses as exit 8, with text naming the real next step per `dt-sql` outcome (only a BUSY read is retried, briefly). A per-migration override (`--allow-unmatched <name> --reason`, no wildcard) is recorded in the deploy record; **an epoch-moving migration has no override.**
**Boot check:** the calibration-epoch ledger check reports `ledger-rolled-back` when fence-a's ledger table is absent (detected from the database error code, `42P01`), distinct from a failed read.
⚠️ **N-2, until proven otherwise state it as such: the rollback path is fence-proven and harness-proven, never run live.**

**Also remove the NOT-ON-STAGING note** under the Migration Management rewrite line (`fc1aa15bf`, PM `1585626714673778689`). It names row 99's ledger too: if row 99 is still not live when 121's Step 10 runs, reword it to name only 99 rather than deleting it.

## 2. System Impact Map
- **Remove the NOT-ON-STAGING parenthetical** on the migration-check entry (`fc1aa15bf`). Grep both maps for `remove this note at row 121` and expect zero hits after.
- **`:443`:** strike "there is no rollback file (§7.1 keeps them out of git)"; replace with: rollback files are tracked beside every forward migration; the reverse path's protection is the fence test and rule 9.
- **`dt-deploy` entry (`:4097`):** add the unmatched-migration refusal (exit 7 / exit 8, the per-migration override, no override for epoch-moving files), its insertion point (after the fetch, before the reset and before the in-window notice), and the hand-install requirement.
- **Boot-check entry:** the `ledger-rolled-back` outcome and `readFenceAApplied`.

## 3. Other rows
- `ADJUSTMENT_FRAMEWORK` rule 9 (landed at Step 3, P1): confirm present; `:62` carve-out; the seed header pointer.
- `SPRINT_TO_LIVE_PLAN` row 121 (line 444 when drafted): QUEUED → live state.
- `GOVERNANCE_EXCEPTIONS`: reconcile the `open` row against row 52.
- Carry: orphan-list epoch re-check at the first deploy after fence-a.
