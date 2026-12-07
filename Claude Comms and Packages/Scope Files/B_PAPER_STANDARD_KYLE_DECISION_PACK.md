# B-PAPER-STANDARD-REGISTRATION — Kyle's Decision Pack (P11, scope OBJ-9)

> **Row 8, MASTER_PLAN item 5 · owner CC-C · reviewer Langston (Step 4, then Step 8) · then to Kyle.**
> **What this is:** every number in the paper standard that is Kyle's to set, once each, with what it means, what each choice costs in time or failure risk, and a recommendation. The full rules are in `PAPER_STANDARD_PROPOSAL.md` r14 (§3 and §4); this pack does not change them.
> **One denominator (scope r5):** every money figure below is a share of the **starting capital read at the moment the test window opens**. That read does not exist yet, so the pack illustrates on today's money held, **$1,026.60** (read 2026-12-07T01:08:58Z), where one trade is **$49.79** (money held × 5% × 0.97).

---

## Three things to know first (plain lines the scope requires)

1. **The $820 you set on 2026-10-06 is no longer the paper balance's anchor.** On 2026-11-20 the system moved it to $824.11 by itself, with no one acting — an automatic correction that runs when paper results drift away from what the friction model expects. You own the freeze and its exceptions, so you should know this mechanism can move the base every trade is sized from.
2. **If that automatic correction fires during the test window, the window is void,** because it changes the size of every later trade (the November one moved money held by $642.56, 62.6% of today's figure). You choose: switch it off for the window (recommended), or leave it on and accept that it may void the window.
3. **Trade size now moves with the balance.** The old plan held each trade near $145 by adjusting the percentage. At today's balance that is impossible (20 trades × $145 = $2,900 against $1,026.60). You choose whether size or percentage is the thing held fixed (item 4 below).

---

## The decisions

| # | decision | options | what each costs | recommendation |
|---|---|---|---|---|
| **1** | **How sure must we be that the average trade makes money after all costs?** (S2) | **A:** 80% sure the average trade is better than a 0.27%-of-size loss · **B:** 90% sure the average trade is above zero | Both demand a real positive edge; B demands about 2.3× more. At the minimum sample, crypto needs about +0.52% a trade under A and +1.2% under B; xStock about +0.11% and +0.44%. A system sitting exactly at the bar fails half the time either way; to pass a true-at-the-bar system 80% of the time takes about **120 days of crypto trading** and **23 days of xStock** at today's rates. | **A.** B is stricter on a sample we cannot make larger without months of waiting. |
| **2** | **The largest drop in the window's running profit we accept** (S4), as a % of starting capital, plus no daily-loss kill-switch trip | 8% as proposed, tighter, or looser | On the November-anchor balance the September test window dropped 9.90% (crypto), 5.03% (xStock), 12.62% (both together) — 8% would have failed crypto and the book. Looser passes more; tighter fails more. Today 8% is about $82. | **Set it from one measured week at the window's full position count, before the window opens.** Interim: 8%. |
| **3** | **Must both asset classes pass before either goes live?** | Together (your plan's "launch live together") · crypto may go first | Together: the slower class sets the date. Separately: crypto could go first but alone. Today both classes need about 30 days, so "together" costs little. | **Together**, as your plan says. |
| **4** | **The freeze, and what is held fixed during it** | **(a) fixed percentage:** each trade is 5% × 0.97 of money held, so size moves with the balance; no exception to the freeze needed · **(b) fixed size:** the percentage is adjusted to hold a dollar size you name; each adjustment is stamped as a freeze exception | (a) is how the system already works and adds nothing to watch. (b) keeps trade size steady but needs a new target (the $145 one is dead) and adds an exception path the freeze guard must record. | **(a) fixed percentage.** Sign the freeze at the window anchor. |
| **5** | **How big an automatic re-anchor voids the window** (X), and whether to switch it off for the window | X as a % of starting capital; correction off for the window, or on | Every past re-anchor would have voided at 10% (they moved 62.6%, and two moved more than the whole balance). Ordinary drift does not count (money held drifted 12.6% over 16 days with no re-anchor): X measures only the jump at the re-anchor itself. | **X = 10%, and switch the automatic correction off for the window.** |
| **6** | **The margin over cash** — over the rolling six periods, compounded gain must beat cash by this much | 0%, 1%, or higher | Paper cash earns nothing, so 0% only asks for a gain. In the September test window a single period swung between −7.0% and +3.4%, so a margin under about 1% is inside one period's noise. Higher margins fail more often; they do not lengthen the window. | **1% compounded across the six periods.** A judgement, not a measured figure. |
| **7** | **The largest drop allowed inside any one period** | match item 2, or set separately | The September test window's worst period dropped 8.53%. Using the same figure as item 2 keeps one pain limit, not two. | **The same % as item 2.** |
| **8** | **The most profit any one symbol may supply** | 50%, or other | If one symbol supplies more than half the profit, removing it halves the result — the symbol-level version of the "not carried by one trade" test. Lower caps fail more small, concentrated books. | **50%.** |
| **9** | **How many of every six periods must be profitable** | four of six (the framework's convention), or other | September's test window had 2 of 6 profitable — a fail. Raising it to five makes passing rare on 20-trade periods; lowering it to three lets a coin-flip book pass. | **Four of six**, as written. |

---

## What is not in this pack, and why
- **The September figures** come from a window already ruled void (deploys changed prices inside it); they test our measuring tools and judge nothing.
- **The tests themselves** (sample size, the after-cost edge test, execution quality, honest reporting) are Langston-approved and are not Kyle's numbers; only the bars above are.
- **When the window opens** is not a number here: it opens when the freeze conditions hold and you sign it. Row 156 runs it.
