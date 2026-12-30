# Close Merge timing record

KD-243 · [approved scope](../../../Claude%20Comms%20and%20Packages/Scope%20Files/B_CLOSE_MERGE_SCOPE.md) · [pre-audit](../../../Claude%20Comms%20and%20Packages/Scope%20Files/B_CLOSE_MERGE_PRE_AUDIT.md)

The trim-only window began with the S9 closed crew order on December 17, 2026 at 13:30:50 UTC. The earliest end is December 24 at 13:30:50 UTC. Record the approved end and evidence ref when the trim measurement satisfies its required coverage. Record the first governed activation ref and UTC time for the start of the equally long combined-close window. The December 7 pilot timings stay outside both windows.

Enter every eligible close by batch and entry ref. Use an owner timestamp that names the batch and ref before the first close edit. End at the first independently verified shared publication of the reviewed close. Count substantive rulings on distinct candidates. Record absent start or finish evidence and incomplete cases. Freeze each cohort at its end, compare like change classes and crews where coverage permits, and follow corrections through day seven.

Build the entrant list from the first-parent changes to owner positions, plan rows, exceptions and completion reports, plus the hourly PM session log and crew review dispatches for work still on topic branches. Reconcile with the open-batch register at each window boundary. Keep this scan independent of the timestamp join. Report missing timestamps, unknown entry dates or unavailable evidence separately.

## Trim-only entries under verification

| Batch | Crew and change class | Entry receipt | First reviewed publication | Substantive review evidence | State |
|---|---|---|---|---|---|
| B-DEAD-CODE-REACHABILITY-CENSUS, row 78 | INFRA Codex, non-architecture | December 20 13:03:03 UTC, Discord `1584194421136564386`, names entry ref `ac08439b8fcc35e7bf73dbe8b43beaa9b1056046` and says preparation of the close records follows. The entry ref only changes the Step 8 result and return. The first observed close-draft commit `83c517048` first changes the required governance records. | December 20 18:45:21 UTC readback at `52642e9cb95ea40b9ae07a2927c626c2f63176d1` (Discord `1584280564867932201`). | December 20 Step 10 AMEND at 14:39:07 UTC and PASS at 15:37:50 UTC (requests `1584217228474327072` and `1584232351981113415`). Step 11 AMEND at 17:08:31 UTC and PASS at 18:07:44 UTC (requests `1584254994641592494` and `1584270104940773400`). | 5h 42m 18s across four substantive verdicts. Follow-through due December 27 at 18:45:21 UTC. |

The first-parent completion-directory scan at `81fe36e663f14af620e8ce7007d785c9fe75887c` found the row 78 final report added during the window. It also found a weekly update to the September B-REACH-BASELINE-ADJUST completion report and updates to the open Entry Gate and xStock Bar Availability progress reports. Those three changes supply exclusion controls for a new final close. The closing file scan alone cannot identify closes awaiting publication.

## December 29 activation readback

Coltrane’s 23:19:19 UTC ruling on request `1587610222866989127` holds Step 6 under KD-243. The 48-hour extension ended December 26 at 13:30:50 UTC. Comms reached 924 attempts and is accepted. CI closed ungraded at 148 of 204 completed attempts at the December 24 Save pause. The later 183 is informational. Save had 72 mistakes in 798 attempts against its limit of 55.18 and stays paused. The earlier Comms shortfall route did not apply because Comms reached its minimum.

The normal activation path needs Kyle’s item 40 approval to repair Save after 5h2 and register one replacement interval covering Save and CI. After the reviewed repair and its four self-test controls, pin the classifier versions and re-derived baselines, 190 Save and 204 CI attempts, a calendar backstop, and the disposition if the window falls short or pauses again. End on reviewed replacement results and a trim-only end receipt that states the UTC end, verified coverage and evidence ref. Leave the activation record unsigned until that receipt. Separate explicit approval would be required for activation with the current shortfall.

Offline reconciliation through the former extension bound compared shared first-parent pins `cedae7fbf83de7f4fdd307687d59088c65561d54` and `5b2712c9619a736a8a63092560d35413a9eb52de`. The top-level completion and progress report diff returned four paths. Its positive control is the added row 78 completion report already recorded above. The September Reach Baseline Adjust report received an observation update. Entry Gate and xStock Bar Availability received progress updates. This extends the published-report check only; topic-only entrants and missing entry receipts remain to reconcile after the replacement interval is registered. Use the existing Step 5 change list’s Switch-over manifest to pin the checker, queue and installed reviewer instructions and their rollback copies. Verify compatibility and parity offline before activating. Trading-app staging work is outside this change.

## December 30 offline entrant scan

A top-level completion-report addition scan from the former extension bound `5b2712c96` through shared `7c120e3df` found six candidates to check against owner receipts. The first-parent report additions were Batch ID Alias Grammar and Plan Window Expiry (`f06016baa`), Inventory Script Root Redirect (`c352db067`), Trade Record Retention (`a879bc9f1`), Deploy Window Dependencies (`d8cf3d18a`) and CI Split Slow Tests (`b39d7c00d`).

The two shared merge anchors alone supply neither an owner start receipt nor the reviewed publication time. The report additions are leads. Check the owner receipt before the first close edit, review disposition and verified publication before using any timing. Topic-only entries, missing receipts, and the trim-only end timestamp remain open. No activation is recorded.

The separate checklist presence check ran offline from the exact approved merge candidate `c29771092ea52d0b4770d7a7b7816307227fd8ac`. The reviewer memory row appeared exactly once and was required in each of the four change classes. Omitting the row from the supplied tier ledger removed it in each comparison, confirming the detection check. This reads the candidate only. Installed parity and activation still need their own checks.
