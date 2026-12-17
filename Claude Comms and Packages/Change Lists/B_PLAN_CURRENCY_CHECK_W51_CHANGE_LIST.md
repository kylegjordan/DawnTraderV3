# B-PLAN-CURRENCY-CHECK — W51 governance review

The W51 alert pair graded `b972a9e1c6b018c3ad0914f4f8458959c1757570..5df5d315befbc18f368c1679de4ecf8f01ba3451`. The two alerts remain active pending reviewed shared placement and readback.

| File | Change to review |
| --- | --- |
| `Scope Files/B_PLAN_CURRENCY_CHECK_CENSUS_2026-W51_HANDOVER.md` | Dated issue dispositions and the delivered December 17 handover. |
| `1-system-manual/SPRINT_TO_LIVE_PLAN.md` | Recounted §6 ownership cells and total against the same §4 rows. |
| `Scope Files/PRE_LIVE_SPRINT.md` | Reconciled the two theme counts, after-live heading and summary with the eligible bullets. |
| `1-system-manual/MISTAKE_PATTERNS.md` | W51 run-log row and the CI-gate skip recorded in `1977831bb`. |

Replay the frozen interval with `node scripts/governance-checker/census.mjs --ref 5df5d315b --prev b972a9e1c --mistake-pass`. Compare the tallies with the staging alert metadata. The frozen staging census carries the prior report list used to determine new report rows.

Run `node --test scripts/governance-checker/census.test.mjs` and recount the candidate documents with `recountS6(parsePlan(...))` and `recountAfterLive(...)`. The expected totals are 330 counted sprint rows and 248 after-live bullets, with the displayed counts matching both recounts.

The mistake replay measures 57 trailers over 543 commits. The phrase check is commit-only. Please rule on the run-log treatment of the separate `skipped-the-gate` trailer and whether the existing #754 follow-up comes back for priority disposition. The candidate changes governance records only.
