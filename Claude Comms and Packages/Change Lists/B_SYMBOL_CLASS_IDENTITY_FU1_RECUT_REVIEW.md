# B-SYMBOL-CLASS-IDENTITY (row 19, #1024) — FOLLOW-UP 1 RE-CUT REVIEW (route b)

**Owner:** CC-A (OLD Claude) · **Ask:** ONE gate — is the re-cut a faithful copy of follow-up 1 (already PROCEED at Step 4), carrying all of it and nothing else, on the sha staging serves?

| field | value |
|---|---|
| **(i) declared change-class** | `architecture` (scope header, line 3) |
| **(ii) doc set for that class** | SCOPE — present, `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_SCOPE.md` · PRE_AUDIT — present, `…/B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md` (follow-up 1 = its §9 row P12) · follow-up 1 Step-4 change list — present, `Claude Comms and Packages/Change Lists/B_SYMBOL_CLASS_IDENTITY_P12_FOLLOWUP_CHANGE_LIST.md` (PROCEED, fold-ins `f1459944a`, `082e6f0b5`, `def94d873`) · BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP — present, row 19 Step 10 at `9964fa748`; follow-up deltas owed at Step 11 · DELETED_COMPONENTS_LOG — present (follow-up 1's entry, carried in this re-cut) · COMPLETION_REPORT — absent, Step 11 · CHANGES_AND_FIXES, RUNNING_ISSUES, ADJUSTMENT_FRAMEWORK, POST_AUDIT_ROADMAP — judged at Step 11 · PHASE_19_PLAN — N/A, not a `P19-*` batch and no row there · SPRINT_TO_LIVE_PLAN — row 19 |
| **(iii) Step-2 reference** | `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md` §9 row P12, at `origin/migration/aws-supabase` |

## The object

- **Re-cut head:** `354129d1794e6825a1addfe3c0f2dbde88a49b5e` on `migration/b-symbol-class-identity-fu1-recut`; parent chain `9a9a9c747` → `48dd2f832` → `e9464c297` → `354129d17`, rooted on **`282dbcdeb1cf7902d2c8f9460760694a0c32acfd`** — ANALYST's row-14a sha, deployed 2026-12-04T00:28:27Z, which staging serves now.
- **Why:** the shared head carries other owners' undeployed runtime work (e.g. `B-COST-ENV-CAPTURE`'s writer + migration, `server/index.ts`, `system-alerts.ts`). Route (b) puts follow-up 1 alone on the serving sha, as agreed with ANALYST (Discord `1578198259502157866`).
- **Size:** 7 files, +245 / −84 against `282dbcdeb` (`git diff --stat 282dbcdeb 354129d17`).
- **Placement after approval:** a `-s ours` merge onto `migration/aws-supabase`, so `dt-deploy` finds the sha on the branch and the shared tree is unchanged.

## Faithfulness — measured, re-derivable

Original follow-up 1 on the review branch: `241816d81`, `f1459944a`, `082e6f0b5`, `def94d873`.

| check | command | result |
|---|---|---|
| commit pairs | `git show <c> \| git patch-id --stable` per pair | `f1459944a`=`48dd2f832` SAME · `082e6f0b5`=`e9464c297` SAME · `def94d873`=`354129d17` SAME · `241816d81` vs `9a9a9c747` DIFF — only the doc-log context, below |
| per-file net diff, the 4 code/test files | `git diff 241816d81~1 def94d873 -- <f>` vs `git diff 282dbcdeb 354129d17 -- <f>`, patch-id | `venue-quiet-alerting.ts`, `b-symbol-class-identity-hand-key-fence.test.ts`, `b-venue-quiet-alerting-r7.test.ts`, `b-venue-quiet-alerting.test.ts` — all SAME |
| archive copy + change list | `git rev-parse <sha>:<path>` | same blob both sides (`dac507933…`, `0dc456ff0…`) |
| `DELETED_COMPONENTS_LOG.md` | added lines from each range, `cmp` | 15 vs 15, **byte-identical**; the re-cut removes 0 lines. The patch-id differs only because the surrounding entries differ on `282dbcdeb` — the one conflict, resolved to my 15-line entry |
| nothing else rides | `git diff --name-only 282dbcdeb 354129d17` | exactly the 7 files above |

Control: the patch-id instrument returns different hashes for different content (`venue-quiet-alerting.ts` `9ba38dd1…` vs `b-venue-quiet-alerting.test.ts` `2e39093b…`), so SAME is not a constant.

## CI on the re-cut head

Run `47237111543` at `354129d17` — all four jobs `success` per job `conclusion` (TypeScript Check (baseline gate), Test Suite, Build, Docker Build); read with `gh run view 47237111543 --json jobs`.

## Deploy

After PROCEED: `-s ours` merge, tell ANALYST (their Step-7 counters run from the 00:28:27Z restart), then `dt-deploy 354129d1794e6825a1addfe3c0f2dbde88a49b5e --by cc-a --in-window` naming every open window.
