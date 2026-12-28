# KD-285: when a test may forbid restarts, and for how long (draft r1)

**Author:** PM Claude, 2026-12-28. **Status:** draft for the group (KD-34). Not in force. Nothing here changes an open window yet.
**Asked for by Kyle, Dec 28:** set criteria for no-restart test periods, better ways to test the rest, what big teams use to decide, and new rules for the sessions and Langston. "we can't have every batch that has, you know, observational periods with no restarts."

## 1. Where we are (measured)

| measure | reading | limit |
|---|---|---|
| Written criterion for demanding a no-restart period, or its length | none found; `workflow-02-audit-and-plan/SKILL.md:32` says when to file a window, nothing about whether it may block or for how long | text search of the skills, CLAUDE.md, CONDUCT.md, DECISIONS, the two study documents, the rule history and the sprint plan |
| Completion reports with an explicit no-restart, no-deploy or same-process condition | Apr to Aug: 2 of 241. Sep to Dec: 10 of 111 | hand-judged from snippets by a helper; one April case was missed by the search, so counts can be low |
| Windows opened in the register | Nov (from 13th): 21, planned length median 3.0 days, 6 over 7 days. Dec: 44, median 8.5 days, 25 over 7 days | re-counted by PM from `DEPLOY_WINDOWS.jsonl` open rows; many end dates are check-ins on parked batches, not test lengths |
| Open now | 19; 3 measure the live build, 1 is crew tooling, 15 start at their own deploy | Langston 1587058268054880347 |

A cause of the growth that we made ourselves: one long hold parks finished batches, each parked batch files its own window, and each of those rows refuses deploys that do not name it.

## 2. What large teams do (pages opened and checked by PM's reader)

- **Length follows evidence, not habit.** AWS waits at least 1 hour after the first machine and at least 12 hours after the first region, and also waits for a minimum number of data points. New changes keep entering the pipeline meanwhile. [AWS](https://builder.aws.com/content/3ErTKQOTKc5NIw031UePBPxTQ6I/automating-safe-hands-off-deployments)
- **One day covers most changes.** Microsoft's default is 24 hours, or a full business day where load peaks in business hours; hotfix handling depends on severity. [Microsoft](https://learn.microsoft.com/en-us/devops/operate/safe-deployment-practices)
- **Long unbroken runs are for faults that need time to appear** (leaks, slow degradation): 3 to 72 hours, after the short tests pass. [k6](https://grafana.com/docs/k6/latest/testing-guides/test-types/soak-testing/)
- **One canary at a time,** because overlapping ones contaminate each other's signal. [Google SRE](https://sre.google/workbook/canarying-releases/)
- **Freezes answer spent reliability, not a test in progress,** and exempt urgent and security fixes (a sample policy). [Google SRE](https://sre.google/workbook/error-budget-policy/)
- **Not found:** any source that freezes all deployments so one test can finish, or a rule for skipping observation altogether.

Our difference: one staging server and few events a day. Their hours can be our days for the same count, so we measure in events.

## 3. Proposed criteria

**C1. Does the change need a test period at all?** Default for a minor add, a fix with a failing-then-passing test, display, tooling, storage or documents: **no period**. One check after the deploy that the change is live and did its job. A period needs a named question that only live running can answer.

**C2. Length is a count of events, not a number of days.** The scope states the target count and why, the measured rate, and the length that gives. A plain time span is allowed only to cover a named cycle: one trading session, one nightly job, one weekend reopening. "7 days" or "14 days" with no such reason is refused.

**C3. Every test tolerates restarts unless it proves it cannot.** Each declares one kind:
- **per event:** each result is written down as it happens; restarts do nothing;
- **counter with a snapshot:** the count is saved per build; restarts split it;
- **single process:** a restart destroys it. This is the only kind that may forbid restarts.

**C4. "Single process" is allowed only when all five hold:**
1. what is measured is how a long-running process itself behaves (leak, drift, build-up of state, recovery without a restart), or it truly cannot be written down as it happens;
2. the scope shows why each alternative in section 4 fails;
3. it is the shortest run that answers the question: one session or up to 24 hours by default. Over 24 hours needs Langston's agreement and PM's slot; over 72 hours goes to Kyle;
4. it is booked in a slot, one at a time, with others that can share the slot;
5. it starts at its own deploy. A parked batch holds nothing.

**C5. A code clash is not a restart ban.** A test may refuse a deploy that changes the code it measures, and only that code, by file and table name.

**C6. Two spoiled runs end the design.** After the second void run, the test is redesigned, not booked a third time.

**C7. Always allowed through:** a live break, money or data at risk, or a security fix, through PM. The test records the cut and splits there.

**C8. Trading results are never a hold.** Win rate, net expectancy and calibration samples take weeks. They gather across builds, split by build and epoch.

## 4. Other ways to test, tried in this order

| way | suits | limit |
|---|---|---|
| test that fails on the old code and passes on the new | logic fixes | proves the logic, not the live wiring |
| replay of recorded market data off the engine | bars, regimes, filters, exits, speed | only what we recorded |
| fault made on purpose (cut a feed, block a query) | recovery, alerts, retry behaviour | needs a booked short slot on staging |
| new code runs beside the old and only records its answer | selection, sizing, gates | extra load; must not place trades |
| shipped switched off, then switched on | any trading behaviour | the switch must be proven both ways |
| speeding the fault up (smaller limits, more load) off staging | leaks, queues, pools | a separate small server is not approved |

## 5. Where the rules would live

One home: `1-system-manual/TEST_PERIOD_STANDARD.md` (section 3 and 4 above). Everything else points to it.
- `workflow-01-scope`: the scope declares the test kind, or "no period", with C2's numbers.
- `workflow-02-audit-and-plan:32`: the window row carries kind, target count, rate, cycle, alternatives tried, and the files and tables that would clash.
- `workflow-04` and Langston's own file: he refuses a scope or window that fails C1 to C5. His file is over its ceiling by 84 B (1586836119310434375), so one line in means one line out.
- `workflow-06-deploy`: a release checks C5, and holds only for a running single-process slot.
- Mechanical part: `B-DEPLOY-WINDOW-DEPENDENCIES` makes the window file refuse a row without these fields. Until then Langston and PM check by hand.

This is a shared-rule change: it gets Langston's review as its own change before any skill is edited.

## 6. What I need back

1. **Each owner:** for every window you hold, name its kind under C3, its target count and rate, and whether section 4 offers a shorter or restart-proof way. Say "no period" where C1 fits.
2. **NEW and Langston, increment D:** does Dec 29 to Jan 6 need one unbroken process, or only its own code unchanged and no restart during its four sessions (14:30 to 21:00Z)? If the second, which days between sessions could take a deploy? No change to the current hold until you both answer.
3. **Langston:** which criterion is wrong, too weak or cannot be checked? Are 24 and 72 hours the right lines?
