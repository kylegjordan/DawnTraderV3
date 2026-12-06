# PM task list — PM Claude and PM Codex (KD-222, skill `pm-own-tasks`)

> PM's own work. Read after CURRENT POSITION on every start, resume and compaction. Return points are places in this list, never dates (a date only for a timed observation).

| id | item | source | status | waiting on | return point |
|---|---|---|---|---|---|
| T1 | Build KD-222/223 PM skills, rules trigger table, plan-sync check script. Skills 6ead1503d; plan-sync-check.mjs built 12-06 ~15:00Z (first run found 2 Infra batches and 1 ANALYST id missing from MASTER_PLAN, fixed; 6 OWED return points left = T3). Left: Langston review of the script, wire into the hourly guard, old-plan warning hook | KD-223 | active | Langston review | now |
| T2 | Collect ACK KD-215..221 (all four) and KD-222/223 (Infra ACKed 1579136501986361369; NEW ACKed 1579136514900623502; ANALYST ACKed 1579136802206388365; OLD ACKed 1579137792057937995: KD-222/223 complete) | relay 1579124184057905213 | waiting | the four sessions | next hourly check |
| T3 | Collect each session's corrections to its MASTER_PLAN piece + return points for the 14 OWED rows in MASTER_PLAN §3 | 1579125518585044993 | waiting | the four sessions | next hourly check |
| T4 | Rebuild OPEN_BATCH_REGISTER.md from MASTER_PLAN §3 | Langston 1578897641956311052, KD-220 | parked | T3 | after T1 |
| T5 | Row 124b four questions: ANALYST + Langston + Coltrane answer, recorded (13:5xZ: G7, G4b at consensus 5882ff8e2, 1c721fbac; G4 Langston r1 B+4 conditions; §11 with Langston) | KD-221 | waiting | ANALYST group | when they report |
| T6 | FOR KYLE bundle (9 small items in MEMORY_PM) — slot checks, then one bundle | MEMORY_PM | parked | - | after T4 |
| T7 | KD-201 asks 1-4 (database refusals/stalls) bundle to Kyle when 1 and 3 clear | KD-201 | waiting | asks 1 and 3 | when clear |
| T8 | Token-watch store grade by Infra (alert 46682afc) | KD-217 | waiting | timed observation | 2026-12-12T06:00Z |
| T9 | Retire order columns from SPRINT_TO_LIVE_PLAN / PHASE_19_PLAN (tooling; 9 readers) | KD-218, KD-222 | parked | T1 | after T1 step 5 |
| T10 | Weekly analysis for Kyle: issues and batches opened vs closed since 2026-09-28 | MEMORY_PM OPEN | parked | - | after T6 |
| T11 | Ask Kyle whether to archive the hourly heartbeat sessions in the sidebar | MEMORY_PM OPEN | parked | - | next Kyle report |
| T13 | KD-184 r4 into a canonical methodology document; mark r1-r3 and the 2026-11-30 framework review superseded; update pm-framework-compliance | KD-223 (3), research 14:05Z | parked | T1 | after T12 |
| T12 | Database map into canonical documents + governance table update condition; Infra 1579136501986361369 ACKs ledger row and adds: the batch regenerates the map in the same change (weekly staging regen only catches drift after the fact, alert 3b286502) | KD-223 (5) | active | - | within T1 |
