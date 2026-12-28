# KD-285 r8: when a test may forbid restarts or deploys

**Author:** PM Claude, 2026-12-28. **Status:** for agreement. Not a rule yet. Replaces r7 (`1a43a140f`); rule on this text only.
**New since r7, all from Langston's ruling on r5 (1587130876204949646, 15:31:30Z):** R8 (one named build), R9 bullet 3 and its cite, section 4 row 1 (the start of the span, and the third code option), and the scope of Kyle's answer in section 2. R2.2(c) and R2.3(c) are unchanged: see "Settled lines".

## 1. The rule

**R1. The default is no hold.** A test blocks restarts or deploys only if it passes R2. Every change is still checked after it goes live (R6).

**R2. The entry test, answered in the scope at Step 1. A missing answer or a missing `file:line` refuses the hold.**
1. **The deciding quantity.** The one field or event whose value decides pass or fail, and its threshold. Not the topic.
2. **What carries it**, with the `file:line` of the write. One of:
   - (a) a durable row or log line written as it happens;
   - (b) a variable in the running process that nothing writes out;
   - (c) the running process itself: the claim is about continuity ("it did not reconnect", "it kept climbing"), or the behaviour under test depends on state a restart resets.
3. **Would a restart change the answer, or only the arithmetic?** If the parts can be added up across restarts, restarts are free.
   - (a) never forbids restarts.
   - (b) becomes (a): write it at shutdown and on a timer, keyed by build and boot.
   - (c) may forbid restarts. Cite the state that resets, with the `file:line` that resets it, and say which of the two follows: the reset makes the verdict wrong, or it leaves the run ungraded because the behaviour never arms again. A restart that merely interacts with the measurement is not enough. A test that needs restarts declares restarts: any.
   - When the claim under (c) is behaviour that depends on a state a restart resets, item 5's "causing the fault on purpose" is the deciding answer: give the blocking line for why the state cannot be re-established after a startup. If the state can be re-established after startup, there is no restart hold. Assess any deploy hold separately under R2.4.
4. **For a deploy hold**, asked separately: name the measured code and the settings in effect that must stay fixed, name the outputs that stop being comparable when they change mid-run, and show why the run cannot be read per build or per setting.
5. **Why nothing cheaper answers it**, each with its blocking line or measurement, not a sentence of opinion: stored evidence, replay, causing the fault on purpose, a run away from shared staging.
6. **The measurement has been shown catching a known case.**

**R3. Declare two things, separately.**
- Restarts: any · one process. (A counter saved per boot is "any".)
- Code: any · same instrument and same measured-path code, restarts allowed between sessions · one named build, with a written exception procedure.

**R4. Length.**
- Target count divided by measured arrival rate, both with source and date, measured on the same condition. A plain time span is accepted only for a named cycle: one session, one nightly job, one weekend reopening. "Seven days" with no cycle is refused.
- One process: the shorter of one cycle or 24 hours.
- Over 24 and up to 72 hours: Langston agrees that the measured rate or cycle needs it, and PM books the slot.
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

**R8. What always goes through, by way of PM:** a live break, money or data at risk, security. It voids a one-process run, and that is recorded. It also voids a one-named-build run. The record says what replaces it, or that nothing does, and PM tells Kyle of the loss.

**R9. The register row stays at Step 2, as today.** With a valid register, the observation-window check requires `--in-window` to name every currently open window. The flag is optional when no windows are open. The check also refuses unknown or duplicate names (`scripts/obs-windows.py:253-274`; `:263-271` refuses the unnamed deploy, `:272-274` lets the named one through).
- At Step 2, mark measurement as pending in `detail`. Use a provisional `end` for a timed window or `expected_by` for an event window, plus `review_by` in either case.
- Before the first protected action, land amendments to the applicable dates on the branch `dt-deploy` reads, and record the action that starts protection in `detail`. If collection starts at boot, land those amendments before launching the batch's deploy (`scripts/obs-windows.py:124-157`, `scripts/dt-deploy.sh:276-303`).
- Before protection starts, an otherwise eligible deploy may name the row and proceed. The owner is told automatically, by an alert and a notice line, before the tree moves (`scripts/dt-deploy.sh:480-507`).
- Once measuring has begun, naming is not permission. The tool still lets a named deploy through and still only tells the owner; what stops it is the owner's answer. A deploy that goes ahead without one is a spoiled run under R7, recorded with its cause.
- "No deploy during the run" is proven by the deploy clone's reflog plus the process restart count and uptime at both ends, not by two sha reads.

**R10. What the tool does not do.**
- It works by batch name only. Naming files or tables in a row changes nothing until `B-DEPLOY-WINDOW-DEPENDENCIES` ships. After that a hold covers only what it names: files, tables, settings and shared services.
- A `hold` record is for landed work waiting its turn to deploy. It is printed and refuses nothing, so nobody may cite one as a gate. Making it refuse belongs to `B-DEPLOY-WINDOW-DEPENDENCIES`.

## 2. What changed from r3, and whose it is

| change | from |
|---|---|
| R2 rebuilt on the deciding quantity, its carrier and the restart question; refusal on a missing `file:line` | Langston |
| R2.3(c) keeps behaviour that depends on state a restart resets, beside pure continuity claims | Coltrane; Langston's (c) alone was continuity only |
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
| R9, a deploy names a not-yet-live row and goes ahead without a talk | PM, from Langston's point that the row exists for the gap between landing and measuring |
| R2.3(c), wrong verdict or ungraded run, and the induced-fault test for state a restart resets | Langston, on r4; replaces his "destroy or corrupt" wording on r3; last sentence Coltrane's, on r7 |
| R2.4 outputs that stop being comparable, R4 gaps as a count | Langston, on r3 |
| R5.2 wording | Coltrane, on r4 |
| R5, evidence from outside the run; PM holds the one slot; what happens at expiry with no answer | Langston, on r3 |
| R10, what a `hold` record does and does not do | Langston, on r3 |
| R8 one named build; R9 naming is not permission; section 4 row 1 start of span | Langston, on r5 |

**Not taken, with the reason.** Langston on r3: "a hold that delays a release Kyle is waiting on is his call." Kyle answered in the Desktop chat on Dec 28, about 12:10Z (KD-285 amendment, relayed in 1587082210899660902), about runs over 72 hours: "anything over 72 hours, it shouldn't come to me". The group extends it to every hold by this agreement. So PM tells Kyle when a hold moves a release date he has been given, and the decision stays with the group.

**Settled lines.** On r4 Langston agreed R2.3(c) wider than continuity, with two wordings of his own (1587123390375002244); Coltrane agreed that text with one sentence (r7). Langston's later ruling was on r5, which had neither, and asked to move the point out of (c) so nothing could reach a restart ban by calling a warm cache (c). The agreed text already refuses that: the state must be named with the line that resets it, and a state that can be re-established after startup gives no restart hold.

## 3. What the outside evidence supports

No rulebook or guide we read sets a minimum unbroken run or stops other releases during a test. That is an absence measured on rules, one 2012 survey of nine firms and one open-source tool. It supports "no regulator requires it". It does not show that firms never do it. The rule therefore rests on where our own evidence is stored, and on our owners' answers that no current test needs more than about 24 hours in one process.

## 4. The four rows

1. **`B-ENTRY-GATE-INC-D`.** One process inside each session, and R3's third code option, one named build. The ban runs from 2026-12-29T14:28:00Z to 2027-01-06T21:17:00Z, the whole span (Langston, confirmed 1587123390375002244 and 1587130876204949646; `DEPLOY_WINDOWS.jsonl:209`, `:216`). Before that start the row bans no deploy, but D's sessions need `cb572666b` serving, so a different build deployed before it still ends the run. A restart between sessions is allowed on the same build with its `.env` line untouched, and is recorded. A new design like it, where no one-use value pins the build, would use R3's middle option; where one does, it is the third option, as this one is.
2. **`B-RTB-PROMOTION-RETRY-STORM` (2a).** No hold. Before its Step 6, the owner settles two things: what carries the count (memory, or the `GUARDRAIL_BLOCK` log line the release plan names), and the length, from rate and target, with the log's retention beside it. The release plan's 72 hours is not a restart ban.
3. **2c.** No hold. Prove the page can fire, then read the absence from stored alerts. Its seven days need a named cycle or a rate and target.
4. **A suspected leak.** No hold on suspicion. Record memory every minute, then up to 72 hours at normal load with the slope threshold set first. R5 only if that does not settle it.

## 5. After agreement
- PM re-grades all 19 open rows with their owners, using R2 and R3.
- The text goes in as its own reviewed change: one home, `1-system-manual/TEST_PERIOD_STANDARD.md`, with pointers from Steps 1, 2, 4 and 6 and from Langston's file, which has no room for more than a pointer (read `langston-size-watch --status`, never a number written here). KD-56 and `workflow-02-audit-and-plan/SKILL.md:32` do not change.
- The settled version goes to Kyle.
- No open row changes before that.

**Reply with "AGREE r8", or only the lines you would change and the words you want.**
