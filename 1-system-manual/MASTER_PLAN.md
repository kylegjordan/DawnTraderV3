# MASTER PLAN — the one canonical order for every session (PM-owned)

> **Authority: KD-218 (Kyle, 2026-12-06): "You own the plans for every one of the sessions. It should come from one master plan that you have, and then you share each piece with each session that belongs to them. And when there are changes, you make those changes."** The order is the calibration-first order agreed by Langston, Coltrane and PM (`Claude Comms and Packages/Langston Design Asks/KD-186_calibration-first-plan-order_r4.md`, "r4"), approved by Kyle as KD-207 and again in full, section-3 early start included, as KD-215.
>
> **Who changes it: PM only.** A session that needs a change asks PM; PM edits this file first, then the owner's working order in `CC_<X>_SESSION_TASK_LIST.md`, then tells the owner. A new batch still needs Kyle's agreement (CLAUDE.md §9.4, 2026-10-19), brought as the group's settled recommendation with a slot check.
>
> **What the older plans are now.** `SPRINT_TO_LIVE_PLAN.md` (with its §0a pre-sprint table) and `PHASE_19_PLAN.md` are **retired as the authority for order.** They stay where they are, unedited in substance, because each row's history and detail lives there and nine crew tools and several server tests read that file by name (governance checker, slot check, decision reconciler, alert lane, the phone status board). Moving them is a tooling job PM will bring separately. **Where this file and an older plan disagree on order or status, this file wins.** Row ids below are the same row ids used there, so the detail is one search away.

## 1. Why the plan changed (read this first if you are returning, including the Codex crew)

1. **The goal moved to calibration.** Kyle's mission is selection, not frequency: pick and size the single best signal. That needs evidence on whether each limit, floor, score and strategy is any good. Until 2026-12, work was ordered by the sprint and pre-sprint lists, which grew as every find became "more urgent", and calibration kept slipping.
2. **The rule now (KD-197, r4).** A housekeeping or tooling item goes **before** the first calibration observation or decision whose quality it changes: if leaving it late changes which opportunities are seen, what is measured, the execution assumptions, or comparability, it goes first. A field never captured can cost a whole future session of evidence. Everything else waits until it is needed, or until after live.
3. **What keeps priority regardless:** open-position safety, faulty closes, hard prerequisites, and returns already booked to a date.
4. **Early start (r4 section 3, approved KD-215).** An owner at a safe batch boundary may start these rows before the whole crew reaches the old stopping point: 124b audit then 124c capture; 78; 125 Step 1; 152 design and capture proof; 8/8a/8b/156 Step 1; 99/121/101m/100/101/102; 103/104/106/107/107a/108/112/113/114/118/119/120/123. Nothing else starts early.
5. **The edge-finding method (KD-184) is used at the start of each calibration step** to design that step's tests, not to build every test now (KD-216). Two exceptions: what we must know now to collect the right data, and preliminary work on Opening Range and DejaBrew.
6. **How the crew works (KD-213):** fix it right the first time; scope and audit done properly; reviewers read the code before staging; **nobody idles on an observation** — while a read is pending, build the next eligible item below.
7. **Interrupting is allowed, dropping is not (KD-220).** Every interrupted batch has a return point in section 3; PM chases any without one.
8. **Questions the record answers never go to Kyle (KD-221).** The owner, Langston and Coltrane settle them from the System Manual, the System Impact Map and the history (KD-34).
9. **PM keeps every session's plan (KD-229, Kyle 2026-12-07).** Sessions work from this plan and record only their step inside the current batch. PM makes every order change here, in the task lists and in the return points, and corrects a stale POSITION block itself.

Pure recording changes no outcome and resets nothing; any item that changes trading policy declares "outcome-neutral" or "epoch-resetting" in its own Step 2 (r4).

## 2. Order per session (built 2026-12-06 from r4, the task lists, memory and git)

Status is as of 2026-12-06 ~20:40Z. EARLY = allowed by section 3. Each session works the **first eligible** item; a dated wait is protected, never a reason to idle.

### OLD Claude (CC-A)
1. Row 19 `B-SYMBOL-CLASS-IDENTITY` follow-up 2 — one ticker shared by a coin and an xStock is two instruments. **CLOSED 12-07** (Step 11 `19f8e92cb`, on Langston's confirm).
2. Dated returns protected: `B-DB-SIZE-RELIEF` Step 10 observation (reads Dec 30/31, Jan 4); Opening Range custody (Infra acquires by Dec 9 00:00Z, OLD holds, expiry Dec 11).
3. Row 152 `B-NETEV-REFUSAL-INSTRUMENT` — record why Net Expectancy refuses a signal, with proof the inputs can be replayed, so fitting never runs on guesses. EARLY. **CLOSED 12-07** (Step 11 `5a34782e7`, on Langston's approval). OLD's next item is item 5, `B-VTS-REPLAY-GAPS`, while item 4 waits on NEW's row 119.
4. Row 119a `B-TICKER-OUTAGE-HOLD` — hold xStock ticker ticks through outages. Waits on NEW's row 119 fix.
5. `B-VTS-REPLAY-GAPS` — nightly VTS replay stops mislabelling open trades. After 119a.
6. Row 101m mechanics audit (#522, #235(a)). When row 100's other predecessors clear.
7. Row 1a `B-PRUNE-REASON-AUDIT` (#1114). **CLOSED 12-07** (Step 10 `2ed040ca4`, Step 11 `10d695667`, Langston's confirm, CLOSED `6689121bd`; PM governance check passed, no document missing). OLD returns to item 3, row 152 Step 6, after row 19's 12-07 02:30Z retake.
8. Rows 126-128 cost studies (after 125); 141a confidence audit then 141b factor capture (lands dark); 152's fit after 125; 154 only where exploration can decide.
- Also named for OLD by r4, to be confirmed into the piece: xStock ATR history readback prerequisite; rows 169/170/185 replays and archive-cutover qualification; row 19a `B-XSTOCK-VOLUME-CARRY`.
- Standing with ANALYST: KD-48 weekly four-gate watch.

### NEW Claude (CC-B)
1. `B-ENTRY-GATE` P7 Step 11 observation closed on Dec 17 at `80bbcd963`; the parent remains open for independently verified increment D P6/P8. D-only 34d525709 passed exact review and all four CI jobs (50130786082). The independently reviewed two-parent placement fa43992b7 landed on shared. Shared CI 50152981332 passed all four jobs. KD-248 moves ANALYST's existing #686 preservation work ahead of D. D staging remains held pending the separately reviewed #686 handoff and final exact review of the #1263-compatible pair. The one-use staging decision and its prerequisites remain separate. KD-185 and row 9j successors remain held.
2. Row 125 `B-ACCUMULATION-GATE` — define what data the calibration cells may count. EARLY. **Part A Step 11 confirmed, in Observation** (`eaf55026b`); Part B after row 100.
3. Staging deploys held in the KD-185 staging order, all at Step 5 done: 2a `B-RTB-PROMOTION-RETRY-STORM` (9j), 2b `B-TEC-PRIME-BOOT-RACE` (172), 2c `B-DB-REACHABILITY-ALERT` (59g4), 2d `B-DB-UNREACHABLE-POSTURE` (59g4a).
4. `B-PRICE-FEED-COVERAGE` item 3 and the reconnect / paper-close probe. OBJ-5 Step 7. **Held:** needs Infra's install after 12-08 09:00Z and a released restart.
5. Item 4 `B-PLAN-PRICE-BASIS` (plan prices on the side we would actually trade; Step 2, waits on ANALYST's A14 receipt), then item 5 `B-BOOK-TRUST-FLEET-GUARD`.
6. Rows 99 + 121 (epoch fence; **row 99 `B-EPOCH-PARITY-FENCE` Step 5 done (CI 4/4 run 47798048711), Step 6 next; row 121 Step 5 done**, 121 follows once 99 defines the epoch stamp), 101m, row 100 (learning-record restart), then capture rows 103/104/106-108/114/119-120/123 (EARLY). **Row 121 Step 5 done, CI 49151482295 4/4 (Langston 1581758226217701587); Steps 6-11 wait on the KD-185 hold. **Row 99a `B-VTS-CRYPTO-DI-CARRY` (KD-240): crypto VTS trades get the real DI from the FX5 scanner (the P19-B8.5b carry, broken at ship). NEW's wait-fill from row 103, landed at c6f6f7ed7 after Coltrane and four green jobs on both the parent and the candidate. Shared CI 50162956097 independently passed all four jobs. Step 5 completed in 1583241914893996204. Dated audit addendum and POSITION correction passed Coltrane and landed at f35becc72, exact shared CI 50187419403 four green (1583276640136466573); Step 6 remains held; Steps 1-5 during the KD-185 hold; deploys in the KD-185 staging order after 2d; lands before row 100 so the restarted learning records carry real crypto DI; row 103 resumes after 99a Step 5.** Row 103 B-OUTCOME-CORPUS-CAPTURE Step 5 done (bec1e4d9f, CI 49195769523 4/4). Return for the separate key-seed work after 99a Step 5. Step 6 staging remains held, and trade-file tiering awaits the OLD rescore apply. Row 121 returns at Step 6 on release.**
7. Row 125 feeds OLD's 126-128; then 129-134/134a, reachability and ranking.
- Also named for NEW by r4, to be confirmed into the piece: 2a0j, 3a2, 2a0f, 3c, 3c1 (#647(i), Step 5 done) then 3c2 (#994, Step 2 approved), 164a, 166b/166b1.

### ANALYST Claude (CC-C)
1. Dated reads protected: 196a `B-XSTOCK-ATR-RECORD` Step 7 (xStock cells after 12-07 reopen); alert `e0fbfef7` read from 12-07 14:30Z; `B-XSTOCK-BAR-AVAILABILITY` grade 12-10 00:15Z then Step 11; KD-183 `B-XSTOCK-INTAKE-SELF-RECOVERY` drill 12-10 after 00:45Z.
2. Row 124b `P19-B-DROUGHT-2` — **Step 2**; the four questions settled by the group (KD-225). Advance the Coltrane-approved offline fixture and observer prep. Dec 18 14:30–15:30Z capacity-only is registered at 3bf98aecb and cleared by PM after the conflict recheck and no-restart notice (1583207473399996488). The full pilot returns after exact timing and cleanup evidence.
2a. Issue #686 learned-weights preservation (KD-248) — advance the existing ANALYST fix from P19-B-FEEVIABILITY close-out to before Entry Gate D. Coltrane passed Step 2 at df9b095a4 on request 1583439745869152319 at 11:10:31 UTC. Build and test Step 3 offline. First transition remains held. Preserve the 124b capacity-only preflight and slot and the joint 8a/8b returns. Review the need, supported durable location and complete dependency inventory before any move; cutover needs separate review and clearance. Resume row 112 Step 2 at item 6 when #686 waits or finishes, with its live gates intact.
3. `B-XSTOCK-SCAN-STALLS` (KD-226) — find why xStock scans run past their 25-second limit and why the engine freezes for 10 seconds or more. Immediately after 124b closes.
4. Row 17 KD-210 xStock sided birth (levels + EV gate), after 196a and `B-XSTOCK-SCAN-STALLS` close, before KD-164. Its Step 2 carries a census of every remaining midpoint use that decides a trade (KD-202).
5. Row 8 `B-PAPER-STANDARD-REGISTRATION` (registration with Langston) and row 156 `B-PAPER-CONFIRMATION-RUN` Step 1 design; then 8 → 8a → 8b → 8c (`B-PAPER-WINDOW-FREEZE-GUARD`, before row 156 Step 2). EARLY. **In work as wait-fill while 124b waits for its 12-07 15:00Z dry run** (scopes `15550702a`, `aabf5ecf1`; ANALYST `1579252896069845026`).
6. Rows 112-113 (decision-instant quote, exit price rung); 183b/183b1 (#1154, Step 7 open). Row 112 B-DECISION-INSTANT-QUOTE is the approved offline wait-fill under KD-215. Its 3n.l prerequisite closed, Step 1 passed at dfa007914, and Step 2 method passed at 4ebbbca37 and the audit correction is at 268b42d4c. Coltrane passed the offline query and controls at fb9ba3c93 (Dec 18 05:18:29 UTC, request 1583351995077501051, CI 50227206383 four green). The offline custody and digest correction is at 70d6eebce (CI 50234837040 four green). Final freeze, live access, outcome reads and shared placement await serving, policy, source-retention and custody evidence. Return to 124b Step 2 for the booked Dec 18 capacity read. Row 113 follows its existing prerequisites.
7. Row 124c forward capture, under its own gates.
8. Armed: `B-COST-ENV-CAPTURE` read 2027-01-04 (alert `4a698c60`); KD-194 `B-PERP-FEED-UNIFIED` Step 1 by 2027-01-11 (after live).
- Also named for ANALYST by r4, to be confirmed into the piece: 124a shadow-only proof, 3b, 4c, 38/65, 4b/62, 9g, 87a.

### Infra Claude (CC-INFRA)
1. Protected: `B-TOKEN-WATCH-FOLLOWUP-MEMORY` P10 Step 9 HOLD. The Dec 18 12:04:35 UTC follow-up ran out of memory and the 12:12:03 UTC summary skipped on its lock (1583467642231066675). Next natural checks 13:03:12 and 13:12 UTC. Separate constructor 376b92054 passed review and CI 50272917136. Coltrane passed R3 offline evidence checks at 13f721655 on request 1583446698611445913 at 11:34:19 UTC. Exact CI 50283484395 passed all four jobs. Capture, measured replay and installation remain held. Exact launcher review needs input and sampling proof, plus source custody, fresh preflight and a new cleared slot. Return to 19c between checks (KD-217).
2. Protected: `B-HELSINKI-DISK-RETENTION` Step 6, item 9 window 12-11 05:38Z to 12-13 05:54Z.
3. Protected: `B-TOKEN-WATCH` free-tier capture; `R-KRAKEN-OPENING-RANGE` (19a) Step 2, acquisition by Dec 9 00:00Z. Opening Range is one of the two places the edge-finding method may be used now (KD-216).
4. 5h1 `B-MUTATION-ANCHOR-CHECK` (KD-214) — **closed** (`ee28c4aa5`).
5. 19b B-BIRTHCAP-OFF-GUARD — Step 7 observation after the confirmed Step 6 install at d9cb93d1d. OBS-2 due Dec 17. Grade through Dec 19, disposition due Dec 20, reviewer Dec 21. Return from 19c on its protected checkpoints.
5a. Row 19c `R-OPENING-RANGE-DEJABREW-EDGE` (KD-236, KD-237, KD-238) — early edge read on Opening Range and DejaBrew: practitioner baseline first, then early signs of a before-fee selection edge with the edge-finding method, and a plain-language read-out for Kyle. Starts now in waits; Infra's main item the moment 19b closes, ahead of row 78. Catalog passed (a70290d78). Coltrane passed the offline opening-volume receipt method Dec 18 (1583318153935462481); receipt implemented offline at 8ebf770e7 with four CI jobs green. Coltrane passed the exact offline code at 04:49:46 UTC (request 1583344455589822570, recorded at c3b323a93). Offline bar query-plan check ef9a0e1ed passed CI 50235215549. Coltrane approved the offline query plan at 06:50:48 UTC (request 1583374835185221714), recorded at a0c134c3f. Coltrane also passed the offline operand fixture at c3f42a5d0 at 11:34:51 UTC (request 1583446789111947298, CI 50281283920 four green). Live planning needs installed dt_reader evidence, database-owner exclusion covering table and index changes, and a cleared slot. Separate staging reader, quote-planning and acquisition gates remain. Deep work stays in the calibration section. Research only.
6. Row 78 dead-code reachability census. EARLY, after 5a.
7. Row 77 `B-LEARNING-SYSTEM-CENSUS`; then rows 20, 27, 30, 71, 93, 95 timed to their consumers.
8. Row 1m `B-DT-REVIEW-SIDE-BRANCH` — deferred, gives way to 78.
- Also named for Infra by r4, to be confirmed into the piece: row 7 storage headroom, rows 162-164, 85.

### PM Claude (CC-PM) — crew tooling only (PM rule 8)
1. `B-PM-DISCIPLINE` (KD-222, KD-223) — PM works by triggered skills, not memory: records every change of course, checks every scope, audit and close against the step skills without gating anyone, vets problems before Kyle hears them, and the governance table names the database map, master plan and edge-finding method. **Step 2** (scope r2 `Scope Files/B_PM_DISCIPLINE_SCOPE.md` passed Step 1, Langston `1579148797542666271`; pre-audit in progress). Skills and plan-sync check already running (built before the scope; Langston `1579139397377589259`).
2. `B-WORKFLOW-TRIM` (KD-232) — two crew-tooling pieces that cut steps without cutting checks: one-command scripts for the routine chains (save and push, wait for CI, post and re-arm the watcher), and a governance checklist generated from the change-class table at the ref so a required document cannot be silently marked not applicable. Kyle's condition: savings and mistakes monitored, a pre-registered observation window, the mistake baseline measured before install. **Step 5 done 12-11 (CI 4/4, `71122e875`). PM Claude finishes it (Kyle 12-14): owed pre-audit r3 M-1..M-5, Step 7 pointers, Step 8, adoption (Kyle's yes), the measured week, Steps 10-11.** Displaces no building session.
3. `B-CLOSE-MERGE` (KD-243, Kyle 12-15) — Steps 10 and 11 become one close for every batch: the trim's generated checklist filled once, documents, plan row, open-record state and completion report landed together, one short fixed reviewer check on every close. **PM's first batch after the Codex crew is running (PM Codex on that shift).** Build may start at once; the new close goes live only after `B-WORKFLOW-TRIM`'s measured week. Rules change: step skills, CLAUDE.md §0.a, CONDUCT, AGENTS.md, the governance checker, every step-number citation. Displaces no building session.

## 3. Interrupted and open batches — every one needs a return point (KD-220)

| session | batch | stopped at | return point |
|---|---|---|---|
| OLD | `B-SYMBOL-CLASS-IDENTITY` | Step 7 | OLD item 1, 12-07 02:30Z |
| OLD | `B-DB-SIZE-RELIEF` | Step 10 observation | OLD item 2, Dec 30/31 and Jan 4 |
| ANALYST (OLD builds one item) | #441 `B-XSTOCK-SESSION-FRESHNESS` (plan row 158) | Step 2 approved | KD-48: ANALYST owns scope and governance, OLD builds the weekly xStock opportunity-loss watch, so Step 3 sits in OLD's piece. Returns after row 19 `B-SYMBOL-CLASS-IDENTITY` and row 19a `B-XSTOCK-VOLUME-CARRY` close (OLD `1579161397504512154`). ANALYST proposed earlier, after row 152 Step 3 (`1579162936272748686`); OLD's point holds unless the two agree to move it. Before the share it needs an authorised activation and both register dates (+49h/+54h) from the first fully covered occurrence |
| OLD | #761 comms outage; #982 alert-verb design | open | **OWED** |
| OLD | `B-RULES-1e`; `B-MEASURE-GATE` later legs | Step 2 | after live (`PRE_LIVE_SPRINT.md`) |
| NEW | `B-ENTRY-GATE` | Step 11 | NEW item 1 |
| NEW | 2a / 2b / 2c / 2d | Step 5 done | NEW item 3, staging order |
| NEW | #647(i) `B-ALERT-QUEUE-INTEGRITY`, then #994 | Step 5 done / Step 2 approved | NEW item 3 staging order: the next deploy after 2d `B-DB-UNREACHABLE-POSTURE`, re-cut onto what is serving then (its Step 6 slot asked of PM then); #994 follows at Step 3 once #647(i) is verified (plan rows 3c1, 3c2; NEW `1579161242491297915`) |
| NEW | `B-PRICE-FEED-COVERAGE` OBJ-5 | Step 7 | NEW item 4 |
| NEW | `B-ENGINE-STOP-DURATION-COLUMN` (2a0) | Step 7 | the paper-reset decision (waiting on Kyle) |
| NEW | `B-FEED-MISMATCH-FIX` (3n.u) | Step 10 | **OWED** — paused by Kyle 2026-09-30 |
| NEW | `T-W20C-SCALAR-LEG` (row 107) | scope r1 | NEW item 6 (row 107) |
| ANALYST | 196a, bar availability, KD-183, cost capture | dated | ANALYST items 1 and 7 |
| ANALYST | #1191 (KD-128) | Step 3 | **OWED** — needs Coltrane's renewed agreement |
| ANALYST | #961 `B-XSTOCK-BID-TRIGGER-RELAND` retained-ring increment 1 | Step 5 done | Step 6 deploy (restarts the engine) after ANALYST item 1's protected dated reads and after NEW's 2a-2d in the KD-185 staging order; before row 17 (KD-210) (`1579162936272748686`) |
| ANALYST | #1073 `B-VTS-REST-DEADLINE` (4b) | Step 5 done | immediately after #961, same or next compatible staging slot (its pre-audit P5 sequences it after #961's paper-writer disposition); no slot of its own (`1579162936272748686`) |
| ANALYST | #1154 (183b) | Step 7 | ANALYST item 5 |
| ANALYST | 8c-OFF-REMOVAL parent | open | **OWED** |
| Infra | `B-LANGSTON-TWO-WORKERS` | Step 9 | alert `12875bf3`, Dec 12 |
| Infra | `B-AGENT-INVOKE-FAILURE-NOTICE` (KD-50) | Step 7 | its recorded trigger: restart proof on the next authorized natural Langston run |
| Infra | `B-CONVERSATION-INDEX` (KD-88, KD-102, row 5b) | Step 2 | straight after 5h1 `B-MUTATION-ANCHOR-CHECK` closes, ahead of 19b `B-BIRTHCAP-OFF-GUARD`. Waits on the Langston/Coltrane cost figures (Infra measures them at resume, its census step), then Kyle's yes on those sources (row 5b); Kyle has not been asked yet. If Kyle has not answered by then, it stays parked and 19b goes first (Infra `1579162408167932136`, `1579164142244462643`) |
| Infra | `B-CREDENTIALS-PRIVATE-REPO` (#1023) | OBJ-2 next | **OWED** — its old anchor closed 11-14 |
| Infra | `B-CREW-ACCESS-HARDEN` | Step 9 | paused by Kyle 2026-10-16 |
| Infra | `B-LANGSTON-CONTEXT` increment 2 | chunk 1 Step 7 / chunk 2 Step 3 | **OWED** — re-scope, partly overtaken |
| Infra | `B-TOKEN-WATCH` | Step 7 | after live |
| Infra | #670, `B-CREW-STATUS-2` | parked | Kyle / after live |

**OWED** means the owner proposes where it resumes, PM records it here and in the owner's piece. A paused-by-Kyle batch resumes only on his word.

## 4. Change log
> **From 2026-12-07 the running change log is `1-system-manual/pm/CHANGE_LOG.md` (kind `plan`), KD-227.** Lines below stay as history; new plan changes go there, and the outgoing text of §2 or §3 is filed in `pm/archive/plan/` by `scripts/pm/snapshot.mjs` before each rewrite. Search both with `node scripts/pm/history.mjs <words>`.
- 2026-12-06 — created by PM under KD-218 from r4 (KD-207, KD-215), KD-213, KD-214, KD-216, KD-217, KD-220, KD-221.
- 2026-12-06 ~15:55Z — section 3: return points written for three parked batches, from the owners' replies to the hourly plan-sync ask (`1579160533624426629`): NEW `B-ALERT-QUEUE-INTEGRITY` (`1579161242491297915`), Infra `B-CONVERSATION-INDEX` (`1579162408167932136`; the old "source route `f2b691c35`" wording was PM's error, that commit is an unrelated memory commit), and `B-XSTOCK-SESSION-FRESHNESS` is ANALYST's batch with one OLD item (`1579161397504512154`). ANALYST's three return points still owed.
- 2026-12-06 ~16:05Z — section 3: ANALYST's return points written (#961 before row 17 after the KD-185 staging order; #1073 straight after #961; #441 Step 3 in OLD's piece), `1579162936272748686`. OLD and ANALYST differ on when OLD builds the #441 watch (after rows 19/19a vs after row 152 Step 3): OLD's stated point recorded, the two asked to settle it.
- 2026-12-06 ~15:30Z — section 2: PM Claude's own part added with `B-PM-DISCIPLINE`, the eleven-step wrapper Langston required for the KD-222/223 build (`1579139397377589259`).
- 2026-12-06 ~15:00Z — section 3: added Infra `B-AGENT-INVOKE-FAILURE-NOTICE` and `B-CONVERSATION-INDEX` (in flight, missed when the plan was built) and named ANALYST's retained-ring row as #961 `B-XSTOCK-BID-TRIGGER-RELAND`. Found by the first run of `scripts/pm/plan-sync-check.mjs`; logged in `pm/SYNC_LEDGER.md`.
- 2026-12-06 ~20:40Z — section 2: status brought current from commits (OLD 152 Step 5 done, 1a in work; NEW 125 Step 4; ANALYST 124b Step 2; Infra 5h1 closed, 19b Step 2). ANALYST item 3 added: `B-XSTOCK-SCAN-STALLS` after 124b, ahead of row 17 (KD-226, Kyle's conditional yes, confirmation recorded). Row 17's Step 2 carries the full midpoint census (KD-202 coverage check).
- 2026-12-06 ~20:50Z — §2 OLD item 7: row 1a is at Step 3, not Step 2 (OLD's correction `1579237663888773253`).
- 2026-12-06 ~22:40Z — §2 ANALYST item 5: batch names added (rows 8 and 156), in work as wait-fill under KD-213 (plan-sync check 3 on CC-C; ANALYST `1579252896069845026`).
- 2026-12-06 ~23:55Z — section 2 ANALYST item 5: row 8c `B-PAPER-WINDOW-FREEZE-GUARD` (#1080) carried in from PHASE_19_PLAN 3n.y, after 8b and before row 156 Step 2 (ANALYST `1579289368881791078`, Langston's row 156 Step-1 F2 (scope r2 `05b0f5de8` §3)). Not a new item: Langston placed it 2026-09-28 and KD-56 narrowed it; its siblings 3n.z/3n.z2 came in as 8a/8b on 2026-10-06. 8c is not on the KD-215 early-start list, so it starts in normal order after 8b.
- 2026-12-07 ~00:50Z — §2 NEW: row 125 Part A closed into Observation (`eaf55026b`); NEW takes item 6, row 99 `B-EPOCH-PARITY-FENCE` Step 1, as the first eligible item (KD-213): item 1 waits for 12-07 21:00Z, item 3 deploys are held, item 4 needs Infra's install after 12-08 09:00Z, item 5 waits on ANALYST's A14 receipt (NEW, cross-session reply to PM CHECK 00:41Z).
- 2026-12-07 ~01:45Z — §2 OLD item 7: row 1a `B-PRUNE-REASON-AUDIT` closed (`6689121bd`); PM governance-compliance pass found every applicable document updated at ref `47b7a5b1b`. OLD's next item is item 3, row 152 Step 6, after the 02:30Z row-19 retake (source: OLD's close commit and MASTER_PLAN item 3).
- 2026-12-07 ~16:10Z — §2 OLD item 3: row 152 `B-NETEV-REFUSAL-INSTRUMENT` closed (`5a34782e7`); OLD's next item is item 5 (OLD's POSITION, `MEMORY_CC_A.md`). §2 Infra item 5: 19b at Step 5 (`08256e343`); Also §2 OLD item 1: row 19 closed (`19f8e92cb`). Infra's own POSITION block still names 5h1 Step 4, so Infra updates it at resume (PM evidence check 2026-12-07, PM_TASK_LIST T17).
- 2026-12-07 ~17:00Z — KD-229: PM keeps every session's plan (section 1 item 9). Each task list's old order blocks replaced by its section 2 copy. §2 NEW item 6: row 99 Step 5 done, Step 6 next (`MEMORY_CC_B.md`). §2 Infra item 5: 19b Step 6 started, aborted clean for the usage stop (`MEMORY_CC_INFRA.md`).
- 2026-12-15 — §2 PM: item 2 `B-WORKFLOW-TRIM` status brought current (Step 5 done; PM Claude finishes, Kyle 12-14); item 3 `B-CLOSE-MERGE` added (KD-243), PM's first batch after the Codex crew is running.
