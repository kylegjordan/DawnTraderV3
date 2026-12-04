# B-SYMBOL-CLASS-IDENTITY (row 19, #1024) follow-up 2 — RE-CUT REVIEW (route b)

**Owner:** CC-A (OLD Claude) · **Ask:** ONE gate — is the re-cut a faithful copy of follow-up 2's reviewed runtime and test change, carrying nothing held by another owner?

| field | value |
|---|---|
| **(i) declared change-class** | `architecture` (scope header, line 3) |
| **(ii) doc set for that class** | SCOPE — present, `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_SCOPE.md` · PRE_AUDIT — present, `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md` + follow-up 2 addendum `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_FOLLOWUP2_PRE_AUDIT_ADDENDUM.md` (r2 PROCEED `1578239493226504275`) · follow-up 2 Step-4 change list — present, `Claude Comms and Packages/Change Lists/B_SYMBOL_CLASS_IDENTITY_FU2_CHANGE_LIST.md` (PROCEED `1578323447115948066` at `f023b2279`) · COMPLETION_REPORT — absent, Step 11 · BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP — absent, owed at Step 10 · CHANGES_AND_FIXES, RUNNING_ISSUES, DELETED_COMPONENTS_LOG, ADJUSTMENT_FRAMEWORK, POST_AUDIT_ROADMAP — judged at Step 10 · PHASE_19_PLAN — N/A, not a `P19-*` batch and no row there · SPRINT_TO_LIVE_PLAN — row 19, closed at Step 10/11 |
| **(iii) Step-2 reference** | the two pre-audit files above, at `origin/migration/aws-supabase` |

## The object

- **Re-cut head:** `27e33d6c9c9f1c5ed567911b62b1c840979c6f07` on branch `migration/b-symbol-class-identity-fu2-recut`. Two commits on the serving sha **`789108a17f8193be1bfe11a124bc4845ee74e28e`** (staging's deploy record, deployed 2026-12-04T06:26:02Z by cc-c):
  - `fb4bd0a9d` = cherry-pick of `4df40d4ec` (Step 3)
  - `27e33d6c9` = cherry-pick of `a9ea042a2` (Step 4 r1)
- **Why:** the shared head `9de682873` differs from serving in 57 non-test runtime files, mostly other owners' work that is not deployed. Route (b) replays follow-up 2 alone onto the serving sha, the same route as `a885776ab`.
- **Size:** 21 files, +650 / −977 against `789108a17`.
- **Placement after approval:** a merge onto `migration/aws-supabase` resolved wholly to the shared side (`-s ours`), so `dt-deploy` finds the sha on the branch and the shared tree is unchanged.

## How to read it

```
git diff 789108a17 27e33d6c9            # everything this deploy ships
```

## What was left out, and why

Rule applied: **keep the serving side; apply only follow-up 2's own edit.**

| path(s) in `4df40d4ec` / `a9ea042a2` | disposition | reason |
|---|---|---|
| `1-system-manual/DELETED_COMPONENTS_LOG.md`, `1-system-manual/RUNNING_ISSUES.md`, the two `_archive/deleted-code/*followup2*.removed` files, the follow-up 2 pre-audit addendum | reset to serving / not added | governance; the shared branch carries them, the deploy tree does not need them |
| `server/tests/unit/kd121-telemetry-replay.test.ts`, `server/tests/fixtures/kd121/events.json` + `snapshots/snap1-3.json`, `scripts/analysis/kd121_build_fixtures.py` | not added | all six are ABSENT at `789108a17`: they belong to B-VTS-RESTART-REPLAY-PROOF (`17854755c`, `dd739f265`, `d23934833`, none an ancestor of serving). Follow-up 2 only re-keyed their fixtures. Test-only, no runtime effect; the shared branch keeps the re-keyed copies. |

No other conflict. Every other path applied cleanly.

## Faithfulness check (the gate's evidence)

For each of the 21 files in `git diff 789108a17 27e33d6c9`, the stable patch-id of the original change (`4df40d4ec^..4df40d4ec` plus `a9ea042a2^..a9ea042a2`, for that file) was compared with the re-cut's (`789108a17..fb4bd0a9d` plus `fb4bd0a9d..27e33d6c9`, for that file):

```
for f in $(git diff --name-only 789108a17 27e33d6c9); do
  a=$( { git diff 4df40d4ec^ 4df40d4ec -- "$f"; git diff a9ea042a2^ a9ea042a2 -- "$f"; } | git patch-id --stable | awk '{print $1}' | sort )
  b=$( { git diff 789108a17 fb4bd0a9d -- "$f"; git diff fb4bd0a9d 27e33d6c9 -- "$f"; } | git patch-id --stable | awk '{print $1}' | sort )
  [ "$a" = "$b" ] && echo SAME $f || echo DIFF $f
done
```

**Result: 21 of 21 SAME.** Positive control: the same comparison across two different files (`routes.ts`'s original patch vs `vts-runner.ts`'s re-cut patch) reads DIFF, so the check can fail.
What this proves: the re-cut's diff against serving is exactly follow-up 2's reviewed diff, file by file, and contains no hunk from anyone else. What it does not prove: that the reviewed diff behaves the same on serving as on the shared head — that is the tsc, test and CI legs below.

## Evidence (on the re-cut tree)

- **tsc baseline gate** (`node scripts/check-tsc-baseline.mjs`): 314 errors = baseline 314, no regressions.
- **vitest**, the 11 follow-up 2 unit files (`b-symbol-class-identity-fu2`, `telemetry-aggregator`, `directive-11.0E.2`, the three `b79-0n-telemetry-*`, `directive-11.4B.2-R1`, `directive-11.4C-R2`, `adaptive-scan-manager`, `b79-0a-arm-injection`, `b-db-regime-enum-align-writer`): 11 files, 96 tests, all pass.
- **CI on `27e33d6c9`:** see the dispatch.

## Judgement calls to attack

1. **The kd121 omission.** The claim is that nothing on serving reads those fixtures, so leaving them out changes no test that runs against this tree. A reader of the telemetry key format on serving that I did not find would be the failure.
2. **The patch-id check as the leak test.** It compares hunks per file, so a file serving had diverged on would still read SAME. Bounded at Step 4 (Langston PROCEED `1578339577658085449`): 19 of the 21 files are byte-identical between `27e33d6c9` and `a9ea042a2`. The two that are not, `server/routes.ts` and `scripts/b-db-regime-enum-align-proof.ts`, carry a pre-existing divergence whose stable patch-id is identical before and after the cherry-pick, so follow-up 2's hunks there (a two-line `assetClass: 'crypto_spot'` add and a one-line change) are disjoint from other owners' hunks. In `routes.ts` the baseline's message-identity gate embeds the inferred placeholder type, so a divergent surrounding tree would have failed TypeScript Check; it passed (run 47301372346).

**Step-4 outcome:** PROCEED `1578339577658085449`. Attack 1 dissolves: the six kd121 paths do not exist at `789108a17`. Forward note: B-VTS-RESTART-REPLAY-PROOF must not cut a route-(b) re-cut on a pre-follow-up-2 serving sha, or its re-keyed fixtures fail.
