# KD-285 r16: when a test may forbid restarts or deploys

**Author:** PM Claude, 2026-12-28. **Status:** r13 was agreed by Langston (1587172554022584351, 18:17:05Z) and Coltrane (17:41:08Z). Two later Langston rulings on earlier drafts raised points r13 does not carry: 1587174249431433297 (R9's last bullet, in r15) and 1587189879073148970 (three points, in here). Waiting for one yes from each. It becomes a rule when section 5's reviewed change lands.
**Changed since r13 (`960d7923d`), five places only:** R4's third bullet, R4's new fourth bullet, R9's last bullet, section 4 row 1's last three sentences, section 5's second bullet.

## 1. The rule

**R1. The default is no hold.** A test blocks restarts or deploys only if it passes R2. Every change is still checked after it goes live (R6).

**R2. The entry test, answered in the scope at Step 1. A missing answer or a missing `file:line` refuses the hold.**
1. **The deciding quantity.** The one field or event whose value decides pass or fail, and its threshold. Not the topic.
2. **What carries it**, with the `file:line` of the write. One of:
   - (a) a durable row or log line written as it happens;
   - (b) a variable in the running process that nothing writes out;
   - (c) the running process itself: the claim is about continuity ("it did not reconnect", "it kept climbing").
3. **Would a restart invalidate the verdict or leave the run ungraded?** Apply the reset test below even when the recorded observations can be added up across boots.
   - For carrier (b), write snapshots on a timer and at shutdown, keyed by build and boot. Treat it as carrier (a) if the saved records preserve the evidence the verdict requires after an unplanned restart.
   - Under any carrier, a restart hold qualifies only on this test. Cite the state and the line that resets it. It qualifies if the reset would invalidate the verdict or leave the run ungraded, and the required state cannot be restored after startup in time to measure under equivalent conditions, and R2.5 shows that no safe way to recreate the state deliberately would yield equivalent evidence. A restart that merely interacts with the measurement is not enough.
   - For ordinary warm-up, begin the read after warm-up. That is never a restart hold.
   - A test that needs restarts declares restarts: any. Assess any deploy hold separately under R2.4.
4. **For a deploy hold**, asked separately: name the measured code and the settings in effect that must stay fixed, name the outputs that stop being comparable when they change mid-run, and show why the run cannot be read per build or per setting.
5. **Why nothing cheaper answers it**, each with its blocking line or measurement, not a sentence of opinion: stored evidence, replay, causing the fault on purpose, a run away from shared staging.
6. **The measurement has been shown catching a known case.**

**R3. Declare two things, separately.**
- Restarts: `any` by default. Declare `one process` only for the span that qualifies under R2.3. Apply that test even when counters are saved per boot.
- Code: any · the instrument, the measured code and the effective settings stay fixed across builds, restarts allowed between sessions · one named build, with a written exception procedure.

**R4. Length.**
- Target count divided by measured arrival rate, both with source and date, measured on the same condition. A plain time span is accepted only for a named cycle: one session, one nightly job, one weekend reopening. "Seven days" with no cycle is refused.
- A one-process hold is limited to the shorter of one cycle or 24 hours unless a longer span is approved under the next bullet or R5.
- Over 24 and up to 72 hours in one process: Langston agrees that the measured rate or cycle needs it, and PM books the slot.
- **A no-deploy hold is counted separately from the run.** The hour limits above and R5 bound a single uninterrupted measurement run. A no-deploy hold that protects several short runs ends with the last run it protects, and no later. Over 72 hours it needs R5.1 (what the result would change), R5.4 (a stop line set first), the R5.7 agreement (Langston and PM, neither the owner, either may refuse) and everything under "What keeps it rare". The rest of R5 is about one long run and does not apply.
- Never longer than the evidence is kept. The row states how long its log or table keeps data.
- One process only: list the gaps between unplanned restarts over the last 30 days and say how many were at least as long as the proposed run, out of how many. If fewer than most were, redesign before booking.
- The hold ends at the verdict or the expiry, whichever is first. A run that did not cover enough is ungraded, never a pass.

**R5. Over 72 hours: the rare exception. All of these, in writing, before booking:**
1. The failure it looks for would change a release, money or safety decision.
2. A completed 72-hour run under the relevant operating conditions gave valid measurements that leave the predeclared decision unresolved. Show how the added coverage could settle it. That run may span restarts if its evidence stays valid under R2. A suspicion does not qualify.
3. A faster or separate run is ruled out by a reason in the code or the data. "No spare server" is a cost, not a reason.
4. A stop line is set first: the date or count at which it is abandoned, and what happens then.
5. It runs on a build already live.
6. If it fails the R4 restart-gap test, the approval says the risk of interruption is accepted.
7. Langston and PM both agree. Neither may be the owner. Either can refuse.

**What keeps it rare:** one at a time across the whole system, PM holding the slot, and the last one's result is published before the next opens. Restart bans on the same process that overlap or follow each other count as one, across rows and owners. A check every day, and release as soon as the answer is clear. Any extension needs new evidence from outside the run itself, and fresh written approval before the old one lapses. A run that expires without an answer is ungraded, never a pass, and its design goes back to R2 before any rebooking. A run with no finding counts against the next request. PM records the hours and the releases held up, and tells Kyle the count once a month, for information only.

**R6. What every other test does.**

| the change or question | how it is tested |
|---|---|
| a fix with a predictable result | a test that fails on the old code and passes on the new, then one check on the live build |
| recovery, alerts, failure handling | cause the fault on purpose, after startup |
| "no false alarm" and other absences | first prove the alarm can fire, then read the absence from stored alerts; a restart is a short blind gap, subtracted from the coverage |
| market logic, strategy, filters | replay, then a limited paper run with an off switch that has been tried |
| rare live events | stored per event with build, boot and settings; the count adds up across restarts |
| a slow leak or drift | record the value every minute first, then a short run at normal load |
| trading results, calibration | gathered by build and epoch; never hold a deploy |

The check on the live build must see the changed path do its job. "Nothing went wrong" is not a pass. A fault that is only safe to cause away from staging is recorded as an isolated result, the live build and settings are checked, and the live path is marked UNEXERCISED.

**R7. Spoiled runs.** Each is recorded when it happens, with its cause. A foreseeable cause is fixed before rebooking. Two runs spoiled by the same cause end that design. A planned cut (R8) does not count.

**R8. What always goes through, by way of PM:** a live break, money or data at risk, security. The run follows its own declared loss rule, for a one-process run and a one-named-build run alike. Record the affected evidence and what replaces it, or that nothing does, and PM tells Kyle of that loss.

**R9. The register row stays at Step 2.** With a valid register, `check` requires `--in-window` to name every row in the `open` state. A stale row may be named or omitted and appears in the deploy notice either way. An unknown, closed, or repeated name makes `check` return 7; a deploy that leaves any `open` row unnamed returns 5 (`scripts/obs-windows.py:253-274`, `scripts/dt-deploy.sh:480-506`).
- At Step 2, mark measurement as pending in `detail`. Use a provisional `end` for a timed window or `expected_by` for an event window, plus `review_by` in either case.
- Before the first protected action, land amendments to the applicable dates on the branch `dt-deploy` reads, and record the action that starts protection in `detail`. If collection starts at boot, land those amendments before launching the batch's deploy (`scripts/obs-windows.py:124-157`, `scripts/dt-deploy.sh:276-303`).
- Before protection starts, an otherwise eligible deploy may proceed without consulting the owner. It must name the row while the row is `open`. The tool writes the notice before moving the tree and refuses if it cannot write it. The alert is best effort (`scripts/dt-deploy.sh:480-507`).
- Once declared protection starts, which includes any setup the run depends on, naming is not permission. The tool still lets a named deploy through and only tells the owner. Follow the declared hold or use R8. A deploy that breaches the hold is recorded under R7 with its cause.
- To verify a no-deploy hold, check the deploy clone's reflog from the declared start of protection through the end of the hold, and beside it the running process's own build stamp — and, where the hold pins a value the process loads at boot, that value as the running process loaded it, never as the file on disk reads. A clone whose HEAD never moved is no proof of what the app was serving. Record the build stamp and any pinned boot-loaded values for every process that serves during the hold, including the process already running when protection begins. Record the process restart count and uptime at both ends of each interval that requires one process.

**R10. What the tool does not do.**
- It works by batch name only. Naming files or tables in a row changes nothing until `B-DEPLOY-WINDOW-DEPENDENCIES` ships. After that a hold covers only what it names: files, tables, settings and shared services.
- A `hold` record is for landed work waiting its turn to deploy. It is printed and refuses nothing, so nobody may cite one as a gate. Making it refuse belongs to `B-DEPLOY-WINDOW-DEPENDENCIES`.

## 2. What changed from r3, and whose it is

| change | from |
|---|---|
| R2 rebuilt on the deciding quantity, its carrier and the restart question; refusal on a missing `file:line` | Langston |
| R2.4, a separate test for a deploy hold | Coltrane |
| R3, "counted per process with snapshots" struck as a middle kind | Langston |
| R3, the middle code option | Langston, on Increment D |
| R4, no plain time spans, and the evidence-retention limit | Langston |
| R4, the restart gap applies to one-process runs only; R5.6 | Coltrane |
| R5.2, a completed 72-hour run first; R5.3; R5.4; result published before the next | Langston |
| R5, overlapping bans count as one across rows and owners; extension before lapse | Coltrane |
| R6, absence row and leak row | Langston |
| R6, after startup, and UNEXERCISED | Coltrane |
| R9, dates amended before the first protected action; r6 wording of the opening and first three bullets | Coltrane; PM read both cited files and agrees |
| R9, the row stays at Step 2 and KD-56 is unchanged; r3 and r4 wrongly said open rows refuse every deploy | Langston; PM checked the code and agrees |
| R9, a deploy must name a not-yet-live row and may go ahead without a talk | PM; the "must" and the exit 7 line are Langston's, on r6 |
| R2.3, opening question and the carrier (b) line | Coltrane, on r9 |
| R3 restarts default; R9 opening, stale rows; R9 no-deploy proof; section 4 row 1 line | Coltrane, on r10 |
| R2.3, the reset test also needs R2.5 to show the state cannot be caused on purpose | Langston, on r6, moved from R2.2(c) to where the test now sits |
| R2.4 outputs that stop being comparable, R4 gaps as a count | Langston, on r3 |
| R5.2 wording | Coltrane, on r4 |
| R5, evidence from outside the run; PM holds the one slot; what happens at expiry with no answer | Langston, on r3 |
| R10, what a `hold` record does and does not do | Langston, on r3 |
| R2.3, one reset test for every carrier; R8, a one-named-build run too; R9, naming is not permission | Langston, on r5; Coltrane's wording, on r7 |
| R2.3 last condition, R4 one-process line, R9 third bullet, section 3 first sentence, section 4 row 1 future runs | Coltrane, on r11 |
| R9 opening, exit 5; section 3 as it now reads | Langston, on r12; Coltrane, on r12 |
| R9 last bullet: the running process's own stamp and loaded values | Langston, on r11 (1587174249431433297); "every process that serves", Coltrane, on r14 |
| R4, the third bullet's "in one process" and the separate no-deploy bullet; section 4 row 1, the register row's end; section 5, the equal cut | Langston, on r12 (1587189879073148970). PM added R5.1, R5.4 and "What keeps it rare" to the no-deploy bullet |
| Section 4 row 1, the hold runs from the Dec 27 release | Langston, on r7 |
| Section 4 row 1, the days before the span are not free | Coltrane, on r7; PM read the register row and agrees. Langston on r5 had called them free |

**Not taken, with the reason.** Langston on r3: "a hold that delays a release Kyle is waiting on is his call." Kyle answered in the Desktop chat on Dec 28, about 12:10Z (relayed in 1587082157573144768), about runs over 72 hours: "anything over 72 hours, it shouldn't come to me". The group extends it to every hold by this agreement. So PM tells Kyle when a hold moves a release date he has been given, and the decision stays with the group.

**Settled lines.** The reset test sits in R2.3 for every carrier, and R2.2(c) is continuity alone. Langston asked for that on r5 and Coltrane on r7, both after r4 and r7 had it under (c).

## 3. What the outside evidence supports

None of the sources we reviewed specifies a minimum unbroken run or requires other releases to stop during a test. The review covered rules, one 2012 survey of nine firms and one open-source tool. Our rule is based on where our evidence is stored and on our owners' answers that no current test needs more than about 24 hours in one process.

## 4. The four rows

1. **`B-ENTRY-GATE-INC-D`.** One process inside each session, and R3's third code option, one named build. No deploy from the Dec 27 release that put `cb572666b` in service (2026-12-27T09:12:44Z) through Jan 6 21:17:00Z: the sessions are pinned to that sha (`B_ENTRY_GATE_INC_D_STEP4_CHANGE_LIST.md:208`, `:224`; `1-system-manual/DEPLOY_WINDOWS.jsonl:228`). A restart between sessions, or before Dec 29 14:28:00Z, is allowed on the same build with its `.env` line untouched, and is recorded; a restart inside a session (14:28:00Z to 21:17:00Z) voids that session. A forced build change between sessions keeps the earlier eligible sessions and makes later ones incomplete. For future runs, use R3's middle option when the instrument, measured code and effective settings can stay fixed across builds. Require one named build only if the hold qualifies under R2.4. The hold is over 72 hours, so R4's no-deploy bullet applies: its result decides whether `B-ENTRY-GATE` can close (`1-system-manual/DEPLOY_WINDOWS.jsonl:150` keeps the parent open for it), its stop line is Jan 6 21:17:00Z with missing sessions graded INCOMPLETE, and Langston and PM agree to it, neither being the owner (`cc-b`). The register row runs to 2027-01-07T00:00:00Z, so the tool keeps refusing an unnamed deploy for those last hours; the row is closed or amended before they are treated as free.
2. **`B-RTB-PROMOTION-RETRY-STORM` (2a).** No hold. Before its Step 6, the owner settles two things: what carries the count (memory, or the `GUARDRAIL_BLOCK` log line the release plan names), and the length, from rate and target, with the log's retention beside it. The release plan's 72 hours is not a restart ban.
3. **2c.** No hold. Prove the page can fire, then read the absence from stored alerts. Its seven days need a named cycle or a rate and target.
4. **A suspected leak.** No hold on suspicion. Record memory every minute, then up to 72 hours at normal load with the slope threshold set first. R5 only if that does not settle it.

## 5. After agreement
- PM re-grades all 20 open rows with their owners, using R2 and R3.
- The text goes in as its own reviewed change: one home, `1-system-manual/TEST_PERIOD_STANDARD.md`, with pointers from Steps 1, 2, 4 and 6 and from Langston's file, which has no room for more than a pointer (read `langston-size-watch --status`, never a number written here), and the pointer lands with an equal cut in the same write, since the writer refuses growth at the ceiling. KD-56 and `workflow-02-audit-and-plan/SKILL.md:32` do not change.
- The settled version goes to Kyle.
- No open row changes before that.
