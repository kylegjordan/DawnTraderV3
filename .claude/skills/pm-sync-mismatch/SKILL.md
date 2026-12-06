---
name: pm-sync-mismatch
description: PM ONLY - fires when anything a session, Langston or Coltrane says disagrees with PM's board (MASTER_PLAN, register, PM_BOARD, decision rows, session log). PM finds which side is wrong the same turn, fixes the record and logs the cause. NOT for technical disagreements between sessions (DECISION_PROTOCOL).
---

# PM sync mismatch (KD-223)

Kyle, 2026-12-06: if a session tells you something that does not match your board, follow up at once and find out how you got out of sync. Either they acted and did not report it, or you missed it or did not record it.

## Steps, same turn
1. **State the mismatch** with both sources and UTC times: what the board says, what the session says.
2. **Find the truth at the object**, not from memory: commits at `origin/migration/aws-supabase`, the POSITION block, the Discord log, the decision rows.
3. **Assign the cause** to one of:
   - `session-unreported`: the session changed course and told nobody. Ask it to record the reason, then run `pm-plan-change`.
   - `pm-missed`: the evidence was there and PM did not read or record it. Fix the record now.
   - `record-lag`: both knew, the file was not updated. Fix it now.
   - `conflicting-instructions`: two sources told the session different things. Bring it to the group or to Kyle if it is his decision.
   - `object-moved`: the record was right when written and the thing it describes moved afterwards (a new commit, a plan change, a rename). Update the record; nobody is at fault.
4. **Fix the record** (board, plan, register) and tell the session what was reconciled.
5. **Log** a row in `1-system-manual/pm/SYNC_LEDGER.md`: `| UTC | owner | board said | session said | cause | fix | source |`. Three entries with the same FAULT cause (`session-unreported`, `pm-missed`, `record-lag`) in 7 days go to Kyle as a process finding, with a proposed fix. `object-moved` and `conflicting-instructions` are not counted.
