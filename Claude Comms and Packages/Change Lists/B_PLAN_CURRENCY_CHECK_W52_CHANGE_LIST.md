# B-PLAN-CURRENCY-CHECK — W52 governance review

The alert pair covers `5df5d315befbc18f368c1679de4ecf8f01ba3451..396a85b402e0365a680b53e75a5af6baf04212d4`. Both alerts are active and unacknowledged pending review, shared placement, and readback.

| File | Change to review |
| --- | --- |
| `Scope Files/B_PLAN_CURRENCY_CHECK_CENSUS_2026-W52_HANDOVER.md` | Dated owner handover and the frozen weekly worklist dispositions. |
| `1-system-manual/MISTAKE_PATTERNS.md` | W52 run-log row for the one stale-placement instance and the #754 tripwire check. |

Replay with `node scripts/governance-checker/census.mjs --ref 396a85b40 --prev 5df5d315b --mistake-pass`. For an exact census replay, import `runCensus` with `prevF` from the sealed W51 file's `f.all` in `/var/lib/governance-checker/census/2026-W51.json`. The dry-run CLI does not load that prior list and therefore labels all five carried report lines as new. With the sealed prior list, all five carry forward and zero are new, matching the W52 alert and sealed W52 file.

The existing census test suite passes. Verify the dated handover with `parseHandover`, including all five issue IDs. The frozen sprint and after-live recounts agree at 330 and 248 respectively. The mistake pass counts one `stale-placement` trailer in 138 commits. The exact trailer is at `e0bbf0d51`. It describes a placement correction before the scope was recorded. The #754 phrase grep found zero matches in this interval and 15 in the full-history control. The check covers commits only. The existing W51 #754 follow-up retains its priority.
