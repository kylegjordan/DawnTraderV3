# PM sync ledger (KD-223, skill `pm-sync-mismatch`)

> Every time a session's report disagreed with PM's board. Three rows with one cause in 7 days go to Kyle as a process finding.

| UTC | owner | board said | session said | cause | fix | source |
|---|---|---|---|---|---|---|
| 2026-12-06 ~15:00Z | CC-INFRA | MASTER_PLAN had no row for `B-AGENT-INVOKE-FAILURE-NOTICE` or `B-CONVERSATION-INDEX` | MEMORY_CC_INFRA: Step 7 and Step 2 | pm-missed (plan built from r4 without Infra's in-flight KD-50/KD-88 batches) | added to MASTER_PLAN section 3 | plan-sync-check first run |
| 2026-12-06 ~15:00Z | CC-C | section 3 row named only "retained-ring increment 1" | MEMORY_CC_C: #961 `B-XSTOCK-BID-TRIGGER-RELAND` Step 5 done | record-lag (row lacked the batch id) | batch id added to the row | plan-sync-check first run |
| 2026-12-17T15:42Z | CC-INFRA | Draft hourly board attributed P7a to row 131a Step 6 | INFRA POSITION and Coltrane 15:35:08Z agree on row 19c Step 3 P7a | pm-missed (wrong row in draft) | Corrected the board before publication and updated the 19c register | MEMORY_CC_INFRA, 9b8e5e110 and Discord 1583144685587927296 |
