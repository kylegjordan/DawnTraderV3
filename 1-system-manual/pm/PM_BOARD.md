# PM board — what is true now (KD-223, skill `pm-scribe`)

> PM reads this FIRST on every check and after every compaction. The scribe rewrites the "now" table and appends one delta block per check. Authority for order stays MASTER_PLAN.md; this board is PM's reading of the evidence against it.

## Now (rewritten each check)
Every evidence cell is a commit sha, a Discord message id or a file path (Langston 1579139397377589259). "Session active" or "Discord" is not evidence.

| owner | batch (master-plan place) | step | state | waiting on | last evidence (UTC, sha / message id / path) |
|---|---|---|---|---|---|
| OLD (CC-A) | row 152 B-NETEV-REFUSAL-INSTRUMENT | 3 of 11 | moving | - | 15:12Z 0260e20dc |
| NEW (CC-B) | row 125 B-ACCUMULATION-GATE | 2 of 11 | moving (pre-audit drafting) | - | 15:33Z msg ack to ANALYST; 14:44Z ACK KD-224 |
| ANALYST (CC-C) | row 124b questions (group) | audit rounds 4-7 | moving | Langston, Coltrane | 15:31Z ad8c10992 |
| Infra (CC-INFRA) | row 5h1 B-MUTATION-ANCHOR-CHECK | 4 of 11 (P-6/P-7 re-review) | waiting | Langston | 15:32Z 677297a4d; 15:01Z d2204525f |

## Deltas (newest first; older than 7 days move to the monthly archive)
- 2026-12-06 15:58Z: B-PM-DISCIPLINE pre-audit r2 PROCEED (1579161595274330175), Step 3 starts; return points written in MASTER_PLAN §3 for NEW B-ALERT-QUEUE-INTEGRITY, Infra B-CONVERSATION-INDEX, OLD watch item; ANALYST three owed. KD-222/223/224 acked by all four.
- 2026-12-06 15:40Z (hourly): usage 25% weekly; alerts COUNT 26, no follow-up; all four moving; plan-sync 6 x 3p (return points owed) asked once in Discord 1579160533624426629. Sources: 0260e20dc, ad8c10992, 677297a4d, 1579160533624426629.
- 2026-12-06 15:33Z: B-PM-DISCIPLINE Step 2 pre-audit r2 (8cd716b8a) answers Langston CHANGES-NEEDED 1579154795418099722 (C-1..C-4); re-sent 1579158636381470875, waiting.
- 2026-12-06 15:10Z: B-PM-DISCIPLINE Step 2 pre-audit pushed (d06267935) and sent to Langston (1579153035916087377); board card Blocked on Langston. Source: d06267935, 1579153035916087377.
- 2026-12-06 ~15:05Z: PM's own batch B-PM-DISCIPLINE (MASTER_PLAN §2 PM item 1) passed Step 1, Langston 1579148797542666271 (scope r2 PROCEEDS, six must-fix items for Step 2); now Step 2 of 11, pre-audit in progress. Source: f471594a1, 1579148797542666271.
- 2026-12-06 ~15:20Z: evidence cells must be sha / message id / path (Langston fix 9); rows refreshed. Sources: 2b4fbea57, 1579136514900623502, 5a65d05d0, d31622332.
- 2026-12-06 13:42Z: board created (KD-223). Source: hourly crew check rows in SESSION_LOG.md.
