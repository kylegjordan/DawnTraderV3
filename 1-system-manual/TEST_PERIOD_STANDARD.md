# TEST PERIOD STANDARD: when a test may forbid restarts or deploys

**Owner:** PM Claude. **Decision:** KD-285 (Kyle, 2026-12-28; `1-system-manual/pm/DECISIONS.md`). **Agreed by:** Langston (Discord 1587206030155194382) and Coltrane (2026-12-28T19:30:28Z), on r16 at `05b7a30f4`. Langston also approved the 72-hour counting sentence under "What keeps it rare" and the interim build check in R9 (Discord 1587211712543858901). Drafts, and who changed what: `Claude Comms and Packages/Langston Design Asks/KD-285_test_period_criteria_r16.md`.
**Deploy-tool reference:** KD-284 C-3 aligns the operating instructions below with the installed pair from `3ceebaf01`, confirmed in the Step 10 owner documents at `947bb895b` (Coltrane request 1587568777594151168).
**This file is the one home of the rule.** Steps 1, 2, 4 and 6 point here and restate nothing. It is about tests on staging. How to file a register row is in `scripts/obs-windows.py`; the duty to file one is `workflow-02-audit-and-plan` item 5 (KD-56, unchanged).

## The rule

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
- Use `restarts: "any"` by default in a declared row. Use `one_process` only for the span that qualifies under R2.3, including when counters are saved per boot. A declared row supplies both `restarts` and `code` (`scripts/obs-windows.py:362-367`).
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

**What keeps it rare:** one at a time across the whole system, PM holding the slot, and the last one's result is published before the next opens. Restart bans on the same process that overlap or follow each other count as one, across rows and owners. For the 72-hour threshold, count overlapping or back-to-back no-deploy holds that continuously block the same release as one hold, across rows and owners. Holds that block different releases are not added together. A check every day, and release as soon as the answer is clear. Any extension needs new evidence from outside the run itself, and fresh written approval before the old one lapses. A run that expires without an answer is ungraded, never a pass, and its design goes back to R2 before any rebooking. A run with no finding counts against the next request. PM records the hours and the releases held up, and tells Kyle the count once a month, for information only.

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

**R9. File the register row at Step 2.** With a valid register, name each open legacy window and each open declared window with an unresolved dependency or ancestor using `--in-window`. Stale rows appear in the notice whether named or omitted. An unknown, closed or repeated name returns 7 from the checker and 5 from the deploy command. After valid names, declared protection returns 9 before the check for any required name that is still missing. A missing required name returns 5, including on the R8 route (`scripts/obs-windows.py:543-554`, `:601-646`, `scripts/dt-deploy.sh:348-374`).
- At Step 2, mark measurement as pending in `detail`. Use a provisional `end` for a timed window or `expected_by` for an event window, plus `review_by` in either case.
- Before the first protected action, set both `review_by` and the applicable `end` or `expected_by` at or after the latest protected interval’s `to`. Land those amendments on the branch `dt-deploy` reads, and record the action that starts protection in `detail`. If collection starts at boot, land those amendments before launching the batch's deploy (`scripts/obs-windows.py:274-288`, `:451-468`, `scripts/dt-deploy.sh:345-352`).
- Before protection starts, an otherwise eligible deploy may proceed without consulting the owner. Name any row required above. The tool writes the in-window notice before moving the tree and refuses if it cannot write it. The alert is best effort (`scripts/dt-deploy.sh:561-587`, `:596`).
- Include any setup that the run depends on in the protected span. The tool refuses a deploy that conflicts with in-force declared protection even if the window is named. Follow the declared hold or use R8 through PM. Record any breach and its cause under R7 (`scripts/obs-windows.py:572-614`, `:630-645`).
- To verify a no-deploy hold, check the deploy clone's reflog from the declared start of protection through the end of the hold, and beside it the running process's own build stamp — and, where the hold pins a value the process loads at boot, that value as the running process loaded it, never as the file on disk reads. A clone whose HEAD never moved is no proof of what the app was serving. Record the build stamp and any pinned boot-loaded values for every process that serves during the hold, including the process already running when protection begins. Record the process restart count and uptime at both ends of each interval that requires one process. **Until the build stamp (`B-MEASUREMENT-BUILD-STAMP`, P-8) serves on staging**, there is no stamp to read: verify from the deploy record, the clone's reflog, and the pm2 restart count and uptime at both ends of the hold.

**R10. What the deploy tool checks.**
- A declared restart span stands on its own. During the declared code span, `one_build` requires the exact target SHA. For `fixed`, the tool checks the changed paths and looks for named table or setting dependencies in changed migration text. Use the R9 readback to verify live settings and process continuity. An optional `contains` requirement also guards against rollback while the row stays open, including before the restart span starts (`scripts/obs-windows.py:572-614`).
- A `hold` record shows whether a landed batch is in the target release. It is informational (`scripts/dt-deploy.sh:390-399`).

## What the outside evidence supports

None of the sources we reviewed specifies a minimum unbroken run or requires other releases to stop during a test. The review covered rules, one 2012 survey of nine firms and one open-source tool. Our rule is based on where our evidence is stored and on our owners' answers that no current test needs more than about 24 hours in one process. Sources: [FIA guide, 2015](https://www.fia.org/sites/default/files/2019-09/FIA-Guide-to-the-Development-and-Operation-of-Automated-Trading-Systems.pdf) · [Chicago Fed survey, 2012](https://www.chicagofed.org/publications/policy-discussion-papers/2012/pdp-1) · [EU RTS 6](https://www.legislation.gov.uk/eur/2017/589/chapter/II/section/I/data.htm) · [FINRA 15-09](https://www.finra.org/rules-guidance/notices/15-09) · [SEC order on Knight Capital](https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf) · [NautilusTrader live docs](https://nautilustrader.io/docs/latest/concepts/live/).
