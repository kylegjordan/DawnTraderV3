# PM board — what is true now (KD-223, skill `pm-scribe`)

> PM reads this FIRST on every check and after every compaction. The scribe rewrites the "now" table and appends one delta block per check. Authority for order stays MASTER_PLAN.md; this board is PM's reading of the evidence against it.

## Now (rewritten each check)
Every evidence cell is a commit sha, a Discord message id or a file path (Langston 1579139397377589259). "Session active" or "Discord" is not evidence.

| owner | batch (master-plan place) | step | state | waiting on | last evidence (UTC, sha / message id / path) |
|---|---|---|---|---|---|
| OLD (CC-A) | row 1a B-PRUNE-REASON-AUDIT (#1114), wait-fill (§2 item 7) | 1 of 11 | moving (started 18:47Z after PM nudge) | - | 18:47Z OLD reply to PM nudge 2a761e23; row 152 Step 5 done, Step 6 after the 12-07 02:30Z row-19 retake (093079cb4) |
| NEW (CC-B) | row 125 B-ACCUMULATION-GATE | 2 of 11 (pre-audit at Langston) | moving | Langston (replied 18:36Z) | 18:27Z c6a345da3; 18:32Z 23dbf9774 |
| ANALYST (CC-C) | row 124b (P19-B-DROUGHT-2) | group decision settled, KD-225 (G7 A, G4b A, G4 B, §11 B; design = "IN FORCE AFTER ROUND 27") | moving; ACK KD-225 owed | Monday 12-07 15:00-16:00Z dry-run hour, no deploy | 18:50:22Z ANALYST result; pack at 9ba57d6d2 |
| Infra (CC-INFRA) | row 5h1 B-MUTATION-ANCHOR-CHECK; then 19b B-BIRTHCAP-OFF-GUARD | 11 of 11 at Langston confirm (1579208678152601682); 19b Step 1 asked to start now (KD-213) | moving | Langston (5h1 confirm) | 18:25Z 6a42c3929; f2ed302e2 ledger-row fix; Langston memory 00-legacy.md:105 |

## Deltas (newest first; older than 7 days move to the monthly archive)
- 2026-12-06 19:05Z: slot check for KD-225 proposals done (FRESH); PM proposal at ANALYST for group settlement with Langston: (c) + bounded (a)/(b) read inside 124b, full (a)/(b) investigation to Kyle after 124a. Slot record held for the placement-row commit.
- 2026-12-06 18:58Z: row 124b settled by the group (ANALYST 18:50:22Z, Langston 1579169466229461117, Coltrane B from round 1), recorded KD-225; proposals (a) scan-cycle 25 s timeout, (b) event-loop stalls to 74 s, (c) O-34(a) log line go to Kyle after a CC-C slot check (running). Infra confirmed Langston memory write and asked 5h1 close; told to start 19b Step 1 now.
- 2026-12-06 18:40Z (hourly): usage 36% weekly; alerts COUNT 26, one FOLLOWUP (bbbe4b01, CC-C) answered from the record: MEMORY_CC_C POSITION resolves it with the 12-10 drill verdict, no message; OLD nudged (idle after 152 Step 5); ANALYST asked for a convergence check on 124b; Infra closed 5h1 Step 11, governance check running; plan-sync COUNT 4|0.
- 2026-12-06 17:40Z (hourly): usage 33% weekly; alerts COUNT 25, no follow-up; all four moving (NEW no commit since 16:00Z, still drafting); plan-sync COUNT 4|0 (no drift). Sources: 093079cb4, b7939b1f7, 533f788d7, db2de07ce.
- 2026-12-06 16:40Z (hourly): usage 29% weekly; alerts COUNT 25, no follow-up; all four moving; plan-sync COUNT 4|0 (no drift). Sources: f0944e619, b7939b1f7, fa0d5658a, 83085305b.
- 2026-12-06 15:58Z: B-PM-DISCIPLINE pre-audit r2 PROCEED (1579161595274330175), Step 3 starts; return points written in MASTER_PLAN §3 for NEW B-ALERT-QUEUE-INTEGRITY, Infra B-CONVERSATION-INDEX, OLD watch item; ANALYST three owed. KD-222/223/224 acked by all four.
- 2026-12-06 15:40Z (hourly): usage 25% weekly; alerts COUNT 26, no follow-up; all four moving; plan-sync 6 x 3p (return points owed) asked once in Discord 1579160533624426629. Sources: 0260e20dc, ad8c10992, 677297a4d, 1579160533624426629.
- 2026-12-06 15:33Z: B-PM-DISCIPLINE Step 2 pre-audit r2 (8cd716b8a) answers Langston CHANGES-NEEDED 1579154795418099722 (C-1..C-4); re-sent 1579158636381470875, waiting.
- 2026-12-06 15:10Z: B-PM-DISCIPLINE Step 2 pre-audit pushed (d06267935) and sent to Langston (1579153035916087377); board card Blocked on Langston. Source: d06267935, 1579153035916087377.
- 2026-12-06 ~15:05Z: PM's own batch B-PM-DISCIPLINE (MASTER_PLAN §2 PM item 1) passed Step 1, Langston 1579148797542666271 (scope r2 PROCEEDS, six must-fix items for Step 2); now Step 2 of 11, pre-audit in progress. Source: f471594a1, 1579148797542666271.
- 2026-12-06 ~15:20Z: evidence cells must be sha / message id / path (Langston fix 9); rows refreshed. Sources: 2b4fbea57, 1579136514900623502, 5a65d05d0, d31622332.
- 2026-12-06 13:42Z: board created (KD-223). Source: hourly crew check rows in SESSION_LOG.md.
