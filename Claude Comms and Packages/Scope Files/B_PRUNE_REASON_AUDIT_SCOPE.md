# B-PRUNE-REASON-AUDIT — SCOPE (Step 1, r1)

change-class: non_architecture
**Owner:** CC-A (OLD Claude) · **Opened:** 2026-12-06 · **Placement:** `1-system-manual/SPRINT_TO_LIVE_PLAN.md` row 1a, after row 1 B-PLAN-CURRENCY-CHECK (on Kyle's agreed list; taken under KD-213 as my first unblocked item, told to PM 2026-12-06) · **Issue:** `#1114` · **Gate:** Langston, Step 1 · **Board:** card `PVTI_lAHODmulEM4BfQP4zhO8gfs`, `Scope`, Blocked on = Langston
**Observation window:** none. This is reading work; nothing waits on data, and no deploy is involved.

## 0. WHAT THIS BATCH IS FOR, IN ONE PARAGRAPH

The pre-live inventory (Kyle's 2026-09-23 ask, built by CC-B at `0f6f445f3`) sorted every open item into buckets. Some items were pruned, meaning dropped as already done, only because their issue body contained a status word such as RESOLVED, WITHDRAWN, PARKED, FOLDED or SUPERSEDED anywhere in it. The word can sit in a rider, a quote or a sub-item while the issue itself is still open. At r6 (`3aaf8c70d`) those prunes were demoted to UNCONFIRMED ("verify") because CC-A had read 44 and found 26 wrong. They have never been read since, and the draft was frozen with them still in it (`3d35285e2`). Read-and-decide counts so far (`decisions.json`): 31 of 75 decided word-match prunes stayed PRUNE (27 of them without a verify flag) and 8 of 11 decided status-cell prunes stayed PRUNE. This 75 is not the UNCONFIRMED table's 75 word-match rows; the two sets share 12 keys (pre-audit §2.1). Since fewer than half of the word-match prunes held, a pruned item is as likely to be live work as finished work. This batch reads every one off its issue body at a pinned ref and gives it a §9.4 disposition with the citation that supports it. It also writes the rule down so a status word is never again a prune reason, and marks the draft's UNCONFIRMED section superseded by the result. **Outcome: no open item is lost because a word in its body said "resolved".**

## 1. WHERE IT CAME FROM — THE RULINGS, QUOTED

- **`#1114`** (`RUNNING_ISSUES.md:10754`, OPEN 2026-09-29, CC-A), split out of `B-PLAN-CURRENCY-CHECK` at its Step 1. HOME line: `B-PRUNE-REASON-AUDIT, owner CC-A, placed in SPRINT_TO_LIVE_PLAN at row 1a, after row 1 B-PLAN-CURRENCY-CHECK`.
- **The split text, `B_PLAN_CURRENCY_CHECK_SCOPE.md:84` (OBJ-7, r6).** This is the method source, quoted in parts:
  - *"Each is read off its issue body at the ref and gets a §9.4 disposition: placed (plan row or after-live line), closed with the citation that closes it, or no work with its citation."*
  - *"The 47 found in neither list go first."*
  - *"Owners' earlier lane replies are leads, not verdicts (Infra's "CLOSED per the entry" for `#947` was false)."*
  - *"Method: homing pass 2's — one reader per group plus a challenger, each closure re-derived."*
  - *"Verification: a committed table of all items with disposition and citation; the inventory draft's UNCONFIRMED section marked as superseded by it."*
- **Langston's original ask was narrower** (msg `1554550757548630027`, item 4): *"state whether the other UNCONFIRMED reasons were read off the bodies or inferred, and put that audit on B-PLAN-CURRENCY-CHECK too."* The first half is already answered: the reasons were **inferred** (`scripts/inventory/issues_deep.py:17`, `:40`). He placed the full per-item audit at row 1a when he split OBJ-7 out (Q11).
- **`#511` rider (b) points here** (`RUNNING_ISSUES.md:383`): *"rider (b) is verified by `B-PRUNE-REASON-AUDIT` (sprint row 1a, #1114)"*. Rider (b) is the checker gap where doc-gap keys minted while a batch looks closed never auto-resolve when it un-closes. `#511` is one of the five decided-but-unconfirmed items.
- **Kyle 2026-10-19** (CLAUDE.md §9.4): a new batch or plan row needs Kyle's agreement. *"what you settle with Langston is a PROPOSAL for Kyle's list, not a slot."*

## 2. OBJECTIVES — EACH WITH ITS VERIFICATION

**OBJ-1 — The population, re-derived at one pinned ref and reconciled.**
The row text's numbers (69 = 63 word-match + 6 status-cell, plus 5 decided-unconfirmed) were counted at `9d80cd991`. Langston has not re-derived them, so for this batch they are reported fact. Several counts disagree:
- the draft's own header says **88 UNCONFIRMED** (`PRE_LIVE_INVENTORY_DRAFT.md:28`, and the section heading `:788`; OBJ-7's text cited `:785`, before `908495dfb`/`3d35285e2` moved it);
- its table has **88 rows** (`:794`–`:881`): **81** carry the word-match prefix (74 word-match, `#947` which the draft itself marks false, and 6 status-cell) and **7** carry another reason *(amended at Step 2, Langston C-1; this line read 87 / 80)*;
- the decisions-adjusted count is **69 + 5**;
- **14 more** raw-PRUNE keys in `decisions.json` carry "verify" (74 decisions carry it overall); these are predicate P3.

The **"47 found in neither list"** were counted against two lists that OBJ-7 does not name. **Step 2 could not reproduce it** (pre-audit §2.4); the ordering predicate in OBJ-2 replaces it.
Step 2:
- pins one ref and re-derives every count from `scripts/inventory/items_v3.json` and `decisions.json` at that ref;
- names the object and population of each count;
- reconciles 88 / 81 / 69+5 / +14 in a table, each difference explained by a named rule; the population is the **133-key predicate** of pre-audit §2.2 (Langston Q3; 110 at r1, P5 widened to all 39 by Step-2 C-1), with membership recorded per key;
- names the two lists behind "47" and re-derives that count (done: unreproduced, pre-audit §2.4).

A **control** must show the counting instrument returns a known item (`#947`, whose prune is already known false) before an absence counts. The instrument is a re-implementation of `issues_deep.py`'s matcher, committed with the Step-2 derivation, because the original hard-codes another clone's path (Langston C-3).
**Verification:** the reconciliation table is committed in the pre-audit, every number in it has its object and population, and the control's output is quoted.

**OBJ-2 — Every item read off its issue body at the ref, with a §9.4 disposition and its citation.**
For each item in the OBJ-1 population, at the pinned ref:
- read the whole entry, head and body, not the status word;
- decide what is live in it;
- give one of the five §9.4 dispositions:
  - fold;
  - add to an existing batch, naming the batch and its plan row;
  - its own batch (see OBJ-3);
  - a scheduled review;
  - no work or closed, with the citation that closes it: a commit, a completion report or a ruling.

**Order:** the 34 population keys in no plan row and no after-live line at the pin first (pre-audit §2.4; this line read "the 47 in neither list").
**Method:** homing pass 2's (`RUNNING_ISSUES.md:10626`):
- items are grouped by owner or area;
- one reader per group, then one challenger per group;
- every closure is re-derived by me at the ref, with a control string shown to fail as it should.

Owners' earlier lane replies are leads, not verdicts.
**Reused numbers:** where an item's number is one of the reused numbers row 1f lists (`#559`, `#642`, `#646`, `#648`, `#741`, `#921`, `#660`, a floor), it is identified by its heading text as well as its number. A per-number match can read the wrong issue.
**Verification:** a committed table, `Claude Comms and Packages/Change Lists/B_PRUNE_REASON_AUDIT_TABLE.md`, with one row per item. Columns:
- inventory key and issue number;
- the prune reason as the inventory recorded it;
- what the body actually says is live, with `path:line` at the ref;
- the disposition;
- the citation;
- the reader and challenger record;
- re-derived y/n.

Each `RUNNING_ISSUES` entry whose head is wrong is corrected in the same commit. A head says OPEN for a closed item, or CLOSED for a live one, and either way it gets the disposition line.

**OBJ-3 — A live item with no home becomes a proposal to Kyle, not a row.**
An item that is live and fits no batch already on Kyle's agreed list is **not** given a new plan row by this batch. It goes to PM as a proposal for Kyle's list, one message covering all such items. Its `RUNNING_ISSUES` entry records that it was proposed and the message id.
**Verification:**
- the PM message id is cited in the table;
- no new row appears in `SPRINT_TO_LIVE_PLAN.md` or `MASTER_PLAN.md` from this batch except additions to existing agreed rows (disposition 2), each named.

**OBJ-4 — The rule fixed in writing.**
The rule: **a status word in an issue body is never a prune reason.** An item leaves the open list only on a cited closure at a ref: the closing commit, the completion report, or the ruling. Its head must agree.
It is written into:
- `#1114`'s resolution;
- a System Impact Map entry for `scripts/inventory/`, which does not exist at the pin (`:1302` covers the plan, not the scripts; pre-audit §2.5). The entry rides row 1c with the header note (Langston C-4).

The same rule as a header note in the three scripts that encode the old behaviour (`issues_deep.py`, `bucket_rules.py`, `draft.py`) is **not** edited here. Row 1c (`B-INVENTORY-SCRIPT-ROOT-REDIRECT`, also mine) edits those same files, so the note rides there as an added item (disposition 2), and two batches never touch one file. Langston confirmed (Q1): the note and the SIM entry ride row 1c; if row 1c closes first, both fold into this batch.
**Verification:** the rule's text is present at the close ref in `#1114`'s resolution, and row 1c's plan row names the header note and the SIM entry.

**OBJ-5 — The draft's UNCONFIRMED section marked superseded.**
`PRE_LIVE_INVENTORY_DRAFT.md` is already a frozen snapshot (`3d35285e2`, "NOT A PLAN"). Its UNCONFIRMED section gets one marker line under its heading. The line names the OBJ-2 table as the record that supersedes it and the ref the table was read at. No other line of the draft changes.
**Verification:** the diff on the draft is that one line, read at the close ref.

**OBJ-6 — `#511` rider (b) verified.**
`#511`'s rider (b) is the claim that doc-gap keys minted while a batch looks closed never auto-resolve when it un-closes. Homing pass 2 sends `#508`'s riders to `B-ALERT-LIFECYCLE` (CC-C), after live. Step 2:
- reads the checker at the ref (the resolve path and the orphan sweep in `scripts/governance-checker/poller.mjs`) to settle whether the gap still exists;
- confirms its home.

**Settled at Step 2:** the gap persists at the pin and its home `B-ALERT-LIFECYCLE` is confirmed (pre-audit §2.6).

`#511`'s entry is then updated to say verified, with the citation.
**Verification:** the `#511` entry at the close ref carries the code citation and the home. This is one row of the OBJ-2 table, called out because the issue points here by name.

**OBJ-7 — Governance.** Per the declared class (`workflow-10-governance` ledger): this scope, the pre-audit, the completion report, `BATCH_CATALOG`, `PHASE_HISTORY` and the active plan's row 1a are required. `RUNNING_ISSUES` (the corrected heads, `#511` and `#1114`) is expected to be touched. The System Impact Map is **judged — rides row 1c** (Langston C-4).

## 3. ARCHITECTURAL READ (1.a)

- **System Impact Map:** `SYSTEM_IMPACT_MAP.md:1302` says the plan is hand-maintained and that *"the inventory generator was retired; DELETED_COMPONENTS_LOG.md"*. The deleted pieces are `plan_doc.py`, `sort.py`, `order.py` and `push_keys.json` (`DELETED_COMPONENTS_LOG.md:1153`, entries `:1159-1162`). The three scripts that encode the word-match prune (`issues_deep.py`, `bucket_rules.py`, `draft.py`) were **not** removed. `:1168-1169` records that eight scripts in `scripts/inventory/` still hard-code NEW Claude's clone, which is `#1119`, row 1c. **This batch runs none of them.** It reads their data files and the issue bodies. So no runtime component and no trading path is touched, and nothing on staging is involved.
- **System Manual:** no coverage of `scripts/inventory/`. That is expected, since it is crew tooling and not trading architecture. So this batch has no System Manual leg, and the class is `non_architecture`.

## 4. PROVENANCE READ (1.b)

- **`bridge/canonical/`:** consulted, **no coverage**. `git grep -i -E "inventory|prune"` over it at `9ba57d6d2` returns nothing. The same search for `signal` hits three files there, so the search can find text in that folder. The inventory postdates the pre-governance corpus, so no coverage is expected.
- **Git origin** (`node scripts/crew-tooling/history.mjs scripts/inventory/draft.py`, 8 commits, all 2026-09-23, none attributed to a batch id):
  - `0f6f445f3`: first categorised draft, Kyle's 09-23 ask, CC-B, PHASE_19_PLAN row 3n.x;
  - `e990f5736` r2;
  - `5d45814cc` r3;
  - `10df5589e` r4 ("word-boundary reason scan");
  - `ff9c884b6` r5;
  - **`3aaf8c70d` r6** ("keyword prunes demoted", the commit that introduced UNCONFIRMED after CC-A found 26 of 44 wrong);
  - `25f06f7d5` r7;
  - `011ff77fa` r8 (Langston's r7 conditions met).

  The draft was then edited for `#947` at `908495dfb` and frozen at `3d35285e2`.

  The aid cannot see batch ids carried only in commit bodies, or issues citing a component by prose name. Both are in its own stated limits.
- **What it was built to do:** a one-time sort of every open item for Kyle's pre-live picture, not a running tracker. Its word-match prune was a speed shortcut that r6 already knew to be unreliable. This batch finishes what r6 started.

## 5. ALREADY-EXISTS CHECK

- **Row 1b** (`EQUIV` alias table) and **row 1c** (scripts' root): touch the same scripts but neither reads an item's body. 1c receives OBJ-4's header note.
- **Row 1e** (`#1122`, trade-record retention close-out): `#617` (`B-TRADE-RECORD-RETENTION`) is one of the five. Its disposition here is a pointer to row 1e, not a second piece of work.
- **Row 1f** (reused issue numbers): a dependency, handled by the heading-text match in OBJ-2, not by waiting for 1f.
- **Homing pass 2** (2026-09-29) covered CC-B's OPEN heads only, so it may already have settled some items. Those rows of the OBJ-2 table cite it rather than re-reading from scratch, but each closure is still re-derived.
- The W40 census (2026-09-30) closed `#511`'s main issue. It is cited, not redone.
- **The three lane replies** (`PRE_LIVE_INVENTORY_CC_A.md` and `_CC_C.md` against the draft at r4 `10df5589e`, `_CC-INFRA.md` at r5 `ff9c884b6`) are leads, not verdicts; all three predate r6 (Langston C-5).

## 6. OUT OF SCOPE

- Re-running or fixing the inventory scripts. Row 1c owns them.
- Re-bucketing items that were never pruned.
- Starting work on any live item this finds. Each gets a home, and the work happens in that home.
- Any change to trading code, staging, the database or the governance checker. `#511` rider (b) is read, not fixed.

## 7. RISKS

- **Size.** 133 items (pre-audit Appendix A), each a full-body read. Mitigation: the group-reader-plus-challenger method, with my re-derivation limited to closures. A live finding needs only a home, and a home is cheap to check.
- **Wrong-object reads.** A reused number, or an item key that maps to a batch rather than an issue. Mitigation: heading-text match plus the item key from `items_v3.json` in every table row.
- **Proposals pile up for Kyle.** Mitigation: one consolidated PM message, each item one plain line, with my recommendation.

## 8. QUESTIONS FOR LANGSTON

- **Q1.** OBJ-4: the scripts' header note rides row 1c (same owner, same files) rather than this batch. Agree?
- **Q2.** OBJ-2's challenger: a fresh reader per group (homing pass 2's form), with you as the second pass on the table. Or do you want the table itself at Step 4 before the heads are flipped?
- **Q3.** Is the 74-item population (69 + 5) the scope, with the extra 14 "verify" decided keys and the 88/87 gap reconciled but **added only if** a key turns out to be a prune? Or is everything carrying "verify" in?

*Answered (Langston, Discord `1579212465894461511`): Q1 yes; Q2 both: a challenger per group AND the table at Step 4 before any head flips; Q3 a predicate population, membership recorded per key (pre-audit §2.2).*

## 9. PLAIN-LANGUAGE SUMMARY

When the pre-live list was built, some items were dropped as done just because the word "resolved" appeared somewhere in their write-up. Earlier spot checks showed that fewer than half of those drops were right. This batch reads every one of them properly and gives each a real outcome: finished (with proof), added to a batch already planned, or sent to Kyle as a proposal. It also writes down that a word alone can never drop an item again. No code, no staging, no trading change.
