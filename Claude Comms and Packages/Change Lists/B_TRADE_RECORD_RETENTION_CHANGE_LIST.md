# B-TRADE-RECORD-RETENTION (row 1e close-out) — STEP 4 CHANGE LIST

**READY AT:** `9b4ad30d364ae6e0e9e3f177f04e886ca426a3f0` on `origin/migration/aws-supabase`. The Step-3 diff is `7c3713b7f..9b4ad30d3`, three files, +23/−13. No untracked file belongs to the change set (`git status --porcelain` `??` entries are `.claude/launch.json` and an unrelated evidence script, both deliberately uncommitted).

## Dispatch header
| # | field | value |
|---|---|---|
| i | **declared change-class** | `architecture` (scope header; Langston kept it at Step 1, `1587110162781708299`) |
| ii | **doc set, row by row** | SCOPE: **present**, `Claude Comms and Packages/Scope Files/B_TRADE_RECORD_RETENTION_SCOPE.md` · PRE_AUDIT: **present**, `…/Scope Files/B_TRADE_RECORD_RETENTION_PRE_AUDIT.md` (Step 2 PROCEED `1587120967086379050`, folded `7c3713b7f`) · COMPLETION_REPORT: **absent, Step 11** · BATCH_CATALOG, PHASE_HISTORY: **absent, Step 10** · SYSTEM_MANUAL (exit-decision archive row names the four keys) and SYSTEM_IMPACT_MAP (`:100`, `:2980`, `:2984`, `:2990`, `:2994` + the four keys): **absent, Step 10 (P9)** · CHANGES_AND_FIXES, RUNNING_ISSUES (`#1122` close; `:618`, `:2532`): **absent, Step 10** · `PHASE_19_PLAN.md`: **content fix present in this diff (P4)**; tier-ledger row judged at Step 10 · `SPRINT_TO_LIVE_PLAN.md` row 1e: **REQUIRED, at close** · memory files: Step 10 |
| iii | **Step-2 reference** | `Claude Comms and Packages/Scope Files/B_TRADE_RECORD_RETENTION_PRE_AUDIT.md` at `7c3713b7f` |

## The three changes

### 1. `server/services/vts-runner.ts` (P6 / OBJ-4) — comment lines only
BEFORE (`:3641-3644` at `7c3713b7f`):
```
        // These four live ONLY as typed columns on vts_open_trades (split out of the
        // `context` residue by splitTradeForPersist), and that table's closed rows are
        // hard-DELETEd by the boot GC with no archive leg. Archiving them here is the
        // forward-protection half: from now on the entry-mode record survives the sweep.
```
AFTER (`:3641-3647` at `9b4ad30d3`):
```
        // These four live ONLY as typed columns on vts_open_trades (split out of the
        // `context` residue by splitTradeForPersist). When this copy was added, that
        // table's closed rows were hard-deleted by a boot-time sweep with no archive.
        // That sweep is gone (#599, B-TRADE-TIER-REGISTER): the B75 plain-archive lane
        // now archives each closed row WHOLE, every column, before deleting it, 365 days
        // after close (b75-retention-sweep.ts spec for vts_open_trades). This copy is
        // kept so the exit-decision record carries the entry mode on its own row.
```
No executable line changed: `git diff 7c3713b7f 9b4ad30d3 -- server/services/vts-runner.ts` is one hunk, every `+`/`-` line starts with `//`.

### 2. `1-system-manual/STORAGE_POLICY.md` (P1-P3 / OBJ-1, C-1, C-2)
- **§9 C rewritten.** Old heading "DELETED BY A SEPARATE MECHANISM THE SWEEP DOES NOT KNOW ABOUT — the live risk" plus CC-B's 2026-09-28 banner plus the r1 body (the `sweepClosedOpenTrades` mechanism, 537 restarts, "FIRST IRREVERSIBLE LOSS ≈ 2026-08-09", the field-loss list, the named-consumer steer). New: "Trade records — the sweep is their only deleter, and it archives first". It has a history banner crediting `2403bd231`, then six bullets: both tables registered with `archive: true`; the only deleter and its only starter; the 365-day window and keys; the 2026-12-28 measurement; registered-not-exercised with the copy's representation limits; and the four entry-mode keys on the exit-decision row.
- **§3 row added for `vts_open_trades`.** Window 365 d live-read; **"BASIS PENDING KYLE (OBJ-6)"**; the two readers put to him (row 125's cohort extract, the joinability rule).
- **§9 A gains three blocks.** Trade records (`vts_open_trades`, `closed_trades`); refusal records (`refusal_capture_ledger` 30 d, `refusal_outcome` 90 d); correlation-skip counts (`correlation_skip_daily`, **not yet deployed**: `to_regclass('public.correlation_skip_daily')` returned null on staging 2026-12-28). Every one is marked registered ≠ exercised. The manifest held no row for any of the five that day; positive control: the same read path returned `signal_eval_archive` 221 / `exit_decision_archive` 6+1 earlier in the session (pre-audit §2.4).

**OBJ-1 PROOF (run at the ref, script in the Step-3 commit message):** the enumeration covers the 9 members of `PLAIN_RETENTION_TABLES` (`b75-retention-sweep.ts:267-306`) against §9 A + B. **8 present, 1 missing: `outcome_corpus_capture_ledger` (`:306`)**, which is CC-B's at row 103 (taken `1587112669800829074`). The instrument discriminates: it found the one absence. Grep over the whole file: `HARD DELETE, NO ARCHIVE` 0, `2026-08-09` 0, and `sweepClosedOpenTrades` 1 (new §C, stated as removed).

### 3. `1-system-manual/PHASE_19_PLAN.md` (P4 / OBJ-2)
- `:163` "Trade records are HARD-DELETED at 90 days … first irreversible loss ≈ 2026-08-09" → "✅ RESOLVED — trade records are no longer hard-deleted", followed by leg 1, `B-TRADE-TIER-REGISTER` and the close-out row, with the old wording quoted as history.
- `:176` "⏳ date-bound … first irreversible delete 2026-08-09T00:06:25Z … May resolve as a documentation gap + chosen-loss" → "✅ CLOSED IN PLACE 2026-12-28 — no loss happened", followed by legs 1-2, `#599`, and leg 3 withdrawn with its reason, pointing at row 1e and §9 C.

### 4. `server/scripts/b75-retention-sweep.ts` — added after Step 4 (Step 8 fold, comment only)
- The `closed_trades` spec comment (`:272-277`) said rows with no close time were "3 known" never-filled pendings and that the exclusion was logged. Corrected in `1db42f056` to: they are open positions (20 of 20 measured), and nothing logs the exclusion. `ef3d0dd52` removed the quoted literal that the `b-trade-tier-register.test.ts` source fence forbids. The spec line is byte-identical. Langston PROCEED on the fold `1587142137542353069`; listed here at his request (`1587153828048933097`).

## Judgement calls to attack
1. **§C kept as a section, not deleted.** The tables now belong in §A; I left §C as a rewritten section because the trade-record finding was raised from it and a reader following an old citation lands there. An alternative is a one-line forwarder to §A.
2. **The r1 field-loss list and named-consumer steer were removed from §C**, not moved. The four-key rationale still lives in the `vts-runner.ts` comment, which §C now points at. The rest describes losses under a mechanism that no longer exists.
3. **§3 row wording names two readers while stating the basis is Kyle's.** Is "readers put to him" too close to pre-empting OBJ-6?
4. **`PHASE_19_PLAN` edits cite `SPRINT_TO_LIVE_PLAN` row 1e, not the completion report**, because the report does not exist until Step 11. I will repoint both at Step 11, or leave them, as you prefer.

## Next
- Step 5: CI on `9b4ad30d3`, seven jobs.
- No Step 6 deploy (comment only, ruled).
- Step 7: re-run pre-audit §2.4 identically.
