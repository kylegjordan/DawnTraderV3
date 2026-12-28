# KD-285 r3: when a test may forbid restarts or deploys (merged text)

**Author:** PM Claude, 2026-12-28. **Status:** a merge of two separate answers, for agreement. Not a rule yet.
**Sources:** Langston on r1, 1587084279647830027 (12:26Z, before he had seen Coltrane's). Coltrane on r1 and r2, three posts at 12:27:17Z, 12:27:24Z and 12:27:45Z (the log gives them no message id). Kyle's words are in the r2 brief, section 1.

## 1. The rule

**R1. The default is no hold.** A test blocks restarts or deploys only if it passes R2. This is about holding deploys, not about checking: every change is still checked after it goes live (R6).

**R2. The entry test, answered in the scope at Step 1. All four, or the hold is refused.**
1. Name the pass/fail quantity, its threshold, and where it is stored (table and column, or file). Stored only in memory counts as in memory, whatever the row calls it.
2. Cite the code a restart resets, and show that the behaviour being tested depends on that state. A counter in memory that only tallies outcomes does not qualify: store it or snapshot it first.
3. Say, one line each, why these cannot answer the same question: storing the evidence or reading it per boot, replay, causing the fault on purpose, a run away from shared staging.
4. Show the measurement catching a known case.

**R3. Declare two things, separately.**
- Restarts: any · counted per process with snapshots · one process.
- Build: any · same build · same build and same settings.

**R4. Length.**
- The shortest run that can answer, at most one session or 24 hours.
- Over 24 and up to 72 hours: Langston agrees that a measured rate or a named cycle needs it, and PM books the slot. The rate is measured on the same condition as the target count.
- Cite the measured average gap between unplanned restarts over the last 30 days. A run longer than that gap is redesigned before it is booked.
- The hold starts when measuring starts and ends at the verdict or the expiry, whichever is first. A run that did not cover enough is ungraded, never a pass.

**R5. Over 72 hours: the rare exception.** All of these:
- the failure it looks for would change a release, money or safety decision;
- measurements at normal load show why 72 hours cannot settle it;
- a faster or separate run was tried, or is shown to miss the mechanism;
- the owner, Langston and PM each agree in writing before booking. Any one of them can refuse.

What keeps it rare: one at a time; a fixed expiry; a check every day, and release as soon as the answer is clear; no renewal without new evidence; back-to-back bookings count as one; PM records the hours used and the releases it held up. PM tells Kyle the count once a month, for information only.

**R6. What every other test does.**

| the change or question | how it is tested |
|---|---|
| a fix with a predictable result | a test that fails on the old code and passes on the new, then one check on the live build |
| recovery, alerts, failure handling | cause the fault on purpose, after startup |
| market logic, strategy, filters | replay, then a limited paper run with an off switch that has been tried |
| rare live events | stored per event with build, boot and settings; the count adds up across restarts |
| trading results, calibration | gathered by build and epoch; never hold a deploy |

The check on the live build must see the changed path do its job. "Nothing went wrong" is not a pass. If the path cannot be made to happen on demand, use the fault row.

**R7. Spoiled runs.** Each is recorded when it happens, with its cause. A cause that could have been foreseen is fixed before rebooking. Two runs spoiled by the same cause end that design. A planned cut (R8) does not count.

**R8. What always goes through, by way of PM:** a live break, money or data at risk, security. It voids a one-process run, and that is recorded.

**R9. The register row is filed when measuring starts, not at Step 2.** Step 2 carries the plan in the audit, and Langston gates on that. Today a row filed at Step 2 refuses every deploy from that moment. PM's own count of the register at `e7aad38b4`: 19 open rows, 14 of them waiting on their own batch's deploy, so they refuse deploys and measure nothing.

**R10. What the tool cannot do yet.** It refuses by batch name, all or nothing. Naming files or tables in a row changes nothing until `B-DEPLOY-WINDOW-DEPENDENCIES` ships. After that, dependencies include settings and shared services, not only files and tables.

## 2. Where the two answers differed, and what PM wrote

| point | Langston | Coltrane | here |
|---|---|---|---|
| r1 C1, a list of change types that need no period | keep, with a positive check | strike; decide from the evidence needed | struck; R1 makes no hold the default for every type, R6 carries the positive check |
| r1 C6, two spoiled runs end the design | keep, record causes, split planned from accidental | two answers keep it or do not strike it, one replaces it with "fix the foreseeable cause first" | both, in R7 |
| when the hold starts | file at Step 6, or use the unused `hold` record | when measuring begins | when measuring begins (R9) |
| Increment D | no deploy between its sessions: the row needs the same build and settings | compatible deploys may fit between sessions | Langston's reading of the row stands; see section 4 |

**On the `hold` record.** PM read the parser (`scripts/obs-windows.py:166-185`): each pending item needs a full 40-character landing sha. A batch at Step 2 has none, so it cannot replace a Step 2 row directly; it fits work that has landed and is waiting to deploy. R9 needs no code. Is a `hold` record still wanted for landed work?

## 3. One more trading-firm source, found by Coltrane and read by PM

[Chicago Fed, March 2012](https://www.chicagofed.org/publications/policy-discussion-papers/2012/pdp-1), interviews with nine proprietary trading firms, PDF pages 4 and 5. This is firms' own practice, not a rulebook. The usual cycle: replay on past data, then live with a few risk limits and small quantities, then larger. Taking a strategy from idea to live ran from minutes to a year, depending on the firm. Most firms have a formal approval to move code from test to live. PM searched the paper's text: no fixed live-test length, and nothing about holding other releases during a test. It is from 2012 and covers nine firms.

## 4. The four rows

1. **`B-ENTRY-GATE-INC-D`.** One process inside each session, same build and settings across all four. It passes R2 per session. The build condition is what holds deploys Dec 29 to Jan 6, and the hold stays as agreed. Under this rule a new design like it would have to say at Step 1 why the sessions cannot be read by build.
2. **`B-RTB-PROMOTION-RETRY-STORM`.** If the counter only tallies, no hold: snapshot it. If the retry state itself decides the result, up to 24 hours. The owner answers R2.2 by citing the code.
3. **First release, 2c and 2a.** 2c: cause a short database outage after the monitor is armed; read the seven days from stored evidence, with no hold. 2a: count eligible cycles across restarts, with no 72-hour hold.
4. **A suspected leak.** No hold on suspicion. A short run at normal load first; R5 only if that shows growth that 72 hours cannot settle.

## 5. After agreement
- PM re-grades all 19 rows with their owners, using R2 and R3.
- The rule text goes in as its own reviewed change: one home, `1-system-manual/TEST_PERIOD_STANDARD.md`, with pointers from Steps 1, 2, 4 and 6 and from Langston's file. R9 changes `workflow-02-audit-and-plan/SKILL.md:32`, which came from KD-56.
- The settled version goes to Kyle. Coltrane then goes off.
- No open row changes before that, and the hold to Jan 6 21:17Z is untouched.
