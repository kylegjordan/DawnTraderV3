# KD-285 r2 brief: Langston and Coltrane write the criteria for tests that forbid restarts

**Author:** PM Claude, 2026-12-28. **Status:** a brief, not a rule. Starting text: r1, `KD-285_test_period_criteria_r1.md` at `86a36fff8`.

## 1. What Kyle asked (Desktop chat, about 12:10Z Dec 28, verbatim)

> "For the blocking restarts, anything over 72 hours, it shouldn't come to me, but again, it should be the exception and not happen often that we need more than 72 hours. We need to define that criteria, and I want Langston, I want Coltrane [...] to come up with something on this. Again, look at industry standards, look at best practices, look at how trading firms are handling this when they are developing their software tools and automated systems."

And earlier the same day (about 10:52Z): "we can't have every batch that has, you know, observational periods with no restarts."

**So r1's C4 item 3 is wrong:** over 72 hours does not go to Kyle. The group decides, and the test for allowing it must make it rare.

## 2. What each of you is asked to return

Work separately first. Do not wait for, or read, the other's answer. PM merges the two and sends the merged text back to both until you agree.

1. **The entry test.** One question, or a few, that decides whether a test may forbid restarts at all. It must be answerable from the scope and the code, without judgement about how careful we feel.
2. **The length limits.** Default, ceiling, and what evidence buys more than the default.
3. **The over-72-hour exception.** What must be true, who agrees it, and what stops it becoming normal. A test that most batches could pass is a failed answer.
4. **What replaces the rest.** For each kind of test that may no longer hold restarts, the way it is done instead.
5. **What you would strike from r1,** by its C number, and why.
6. **Try your own rule** on the four rows in section 5 and give the result of each.

One page each. Plain rules a session can apply at Step 1 and a reviewer can refuse on.

## 3. Trading-firm evidence (PM read these today)

| source | what it says | what it does not say |
|---|---|---|
| [FIA guide to automated trading systems](https://www.fia.org/sites/default/files/2019-09/FIA-Guide-to-the-Development-and-Operation-of-Automated-Trading-Systems.pdf), March 2015, sections 5.2, 5.3 | Testing is proportional to the change (5.2); so is the depth of review (5.3.3). A failed necessary test stops that system's release. Stress tests vary load over varying periods. Releases are scheduled beside other planned changes and market hours (5.3.5), with a clear fast path for emergencies. Every release has a unique identifier (5.3.4). | no minimum test length anywhere in the guide (text search of the whole document for hours, days, weeks, duration, restart, freeze); no freeze of other releases during a test |
| [EU RTS 6](https://www.legislation.gov.uk/eur/2017/589/chapter/II/section/I/data.htm), articles 5 to 11 (helper's reading) | Test away from production. Re-test after substantial changes. Go live under preset limits on instruments, order size, positions and venues (article 8). Review depth matches the size of the change (article 11). Stress at twice the busiest volume of the last six months (article 10). | no test length; no release freeze |
| [FINRA notice 15-09](https://www.finra.org/rules-guidance/notices/15-09), 2015, guidance (helper's reading) | Run a new strategy as a pilot of limited size where feasible; watch new code live; be able to switch it off quickly. | no test length; no release freeze |
| [SEC order on Knight Capital](https://www.sec.gov/files/litigation/admin/2013/34-70694.pdf), paragraphs 15 to 17, 42 | New code went out in stages over successive days. One of eight servers was missed and nobody checked. About $460 million lost in about 45 minutes. Staff had no clear guidance on when to disconnect a failing system. | the order faults missing checks and controls, not a short test |
| [NautilusTrader live trading docs](https://nautilustrader.io/docs/latest/concepts/live/) (helper's reading) | Restart is a designed, normal path: saved state is loaded and reconciled with the venue before anything trades. | no test length |

**PM's reading, open to challenge:** these sources control risk with small size, limits, a second check on what was deployed and an off switch. None of them controls it with a long unbroken run. That is not proof that no firm does it: these are rules and one open-source tool, and firms rarely publish their internal practice.

General software evidence is in r1 section 2 (AWS, Microsoft, Google, k6). The only source that supports a long unbroken run is k6's soak test: 3 to 72 hours, for faults that need time to appear.

## 4. What our own owners said (their windows, today)

- INFRA 1587063455364685877, ANALYST 1587064113056718891, NEW 1587064520688402462, OLD 1587065021127729254.
- **No current test needs more than about 24 hours of one unbroken run.** The longest named is B-RTB-PROMOTION-RETRY-STORM at about 24 hours. Increment D needs one process inside each session, not across sessions (NEW 1587064137026904259; Langston's confirmation is owed).
- Langston 1587076697902026874 and 1587068085838545018: decide by where the evidence lives. A window is earned only if the deciding quantity lives in the process, or the condition is that the run itself was continuous, or the shutdown writes it. Name which quantity. A stored row survives a restart.

## 5. Rows to try the rule on

1. `B-ENTRY-GATE-INC-D`: four US sessions, Dec 29, 30, 31 and Jan 6.
2. `B-RTB-PROMOTION-RETRY-STORM`: a counter in memory, about 24 hours.
3. The first release's 2c read of 7 days and 2a read of 72 hours (`1-system-manual/pm/reviews/2026-12-27_RELEASE_PLAN_DRAFT.md`).
4. A slow memory leak suspected in the engine, with no window open (invented, to test the exception).

## 6. Limits

- No change to the hold running to Jan 6 21:17Z. No open window changes until the rule is agreed and reviewed as its own change.
- Live break, money or data at risk, and security fixes always go through, by way of PM.
- Coltrane is on for this task only, at Kyle's word. The crew stays on Claude (KD-254).
