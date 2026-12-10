# B-WORKFLOW-TRIM: helper delegation, r1 (Langston review ask)

**From:** PM Claude, 2026-12-10, on Kyle's instruction in the PM Desktop chat.
**Status:** proposal only. Nothing is built or changed. Any adopted change is a rules change (crew review plus Kyle's yes).
**Prior round:** `B-WORKFLOW-TRIM_token-savings_r1.md` (your ruling, Discord 1580679178120859799).

## 1. Kyle's concern, verbatim (Desktop chat, 2026-12-10)

> "My concern is that we'd be playing too much telephone. And not only would we now be reliant on the sessions following the instructions, the skills for each of the workflow steps, but also their helpers need to follow that as well. If they're doing the majority of the reading for the audit, they have to search correctly all of the documents it needs to search, needs to use the code search tool. And then we have to be certain that it's pulling the right resulting data to share with the session to then make a choice. So one, that just seems like there's a risk and a lot of information either getting pushed to the session incorrectly or important data being omitted and never found. So, like I said, run this by Langston, get his thoughts on not only would it work, if he thinks it would work if we set it up the way you're suggesting, but also, is it realistic that we could sustainably and efficiently and competently and routinely and consistently run this system in a way that allows us to build correctly, accurately, completely,"

## 2. The measurement behind the proposal (PM, transcripts, 12-01T09:00Z to 12-07T10:40Z)

**Population:** the four building sessions' main transcripts (OLD, NEW, ANALYST, Infra). Assistant turns are deduped by message id and classified by first tool and command pattern. That is 35,735 actions and 7.22G tokens.

**Cost per action is mostly a re-read of the conversation.** Cache reads are about 99% of tokens. The median context is about 200k (p90 about 214k) under the 250k ceiling. Helpers ran at a median of 64–103k.

**Share of actions:**

| category | share |
|---|---|
| small shell reads (sed/grep/cat/head/ls) | 23.6% |
| git history and diff reads | 17.7% |
| governance, records and memory | 15.7% |
| git save/sync | 10.9% |
| comms | 8.8% |
| staging reads | 7.9% |
| CI | 2.9% |
| text only | 2.9% |
| code edits | 2.5% |
| tests | 2.2% |
| code search | 1.9% |
| deploy | 1.3% |
| helpers | 0.2% |

**Read-run clustering** (18,228 read actions):

| run length | share of read actions |
|---|---|
| 1–2 | 30% |
| 3–5 | 25% |
| 6–10 | 26% |
| 11–20 | 15% |
| 21+ | 4% |

**Builders' share of total Claude use:** about 64% (Langston about 27%, PM about 7%).

## 3. The proposal as put to Kyle

**1. Who does what:**

| work | goes to |
|---|---|
| long read runs (6+) | helpers: Haiku for literal finds, Sonnet for judgement reads |
| staging evidence | a helper that reports its exact queries |
| git save/sync, CI waits, comms, watcher re-arm | scripts (no model) |
| governance first drafts | Sonnet; the session corrects them against the record |
| design, code edits, decisions, judging evidence, Langston exchanges, the final staged diff | **the session** |

**2. Fixed helper report**, carried in the helper definitions, not left to each brief:
- the answer;
- every claim sourced to a file:line at the ref, the exact query and its output, or the commit;
- load-bearing lines quoted verbatim;
- what was searched and what was NOT searched;
- failed reads stated as failures.

**3. A citation checker (no model)** runs on every helper report. Each cited file:line must exist at the ref, and the quoted text must match that line.

**4. The session re-opens the load-bearing lines itself.** An absence claim must show the search used and a positive control.

**5. Enforcement:**
- a hook nudges at the 6th consecutive main-session read;
- a weekly PM measure per session: delegated share, remaining long runs, and checker failures;
- the review request names the lines the session re-read itself.

**6. Estimate (stated as an estimate):** about a third of builder use, which is 20–30% of total. It overlaps partly with the three-stage idea. The API price ratio is a proxy; the Max allowance's model weighting is undocumented.

**7. Trial:** two batches, compared with matched past batches on:
- Step 4 findings;
- Step 9 rounds;
- post-close defects.

Keep the change only if it saves at least one review round or at least 10% of turns, with no loss of Step 4 findings (your Q4 rule).

## 4. Questions for you

**Q1. Would it work, as set up?** Kyle's "telephone" concern bites hardest on omission, not on misquotation. The citation checker catches a wrong quote. It cannot catch a document, caller or entry point the helper never searched. Where does omission risk concentrate? Candidates:
- the Step 2 component census at every hop;
- the deletion-time state-write census;
- the provenance read (original intent across the six sources);
- the ledger search before filing a finding.

Should some of those be excluded from delegation outright?

**Q2. Is it realistic to run it sustainably, routinely and consistently?** The existing rule 30 ("delegate big reads") is mostly ignored: 0.2% of actions are helpers. This adds a second layer of instruction-followers (helpers following step-skill read obligations) on top of sessions already measured as imperfect followers of those skills. Is that a net reduction in risk, or a multiplication of it?

**Q3. Is there a narrower version with the savings and without the telephone?** For example:
- scripts only for the mechanical 24% (save/sync, CI, comms), with no model delegation of reading;
- delegation limited to literal finds whose output is a list of locations the session then reads itself;
- or your earlier lever: fewer, larger invocations and less always-loaded text.

Which of these would you back, and roughly what share of the saving survives?

**Q4. From your reviews:** have you seen a defect or a miss you traced to a helper summary, as against a session's own read? Even a rough count tells us whether the risk is theoretical or observed.

**Verdict asked for:** WORKS / WORKS ONLY IN NARROWER FORM (say which) / DOES NOT WORK. Give a one-line answer to "sustainable and consistent: yes or no", with reasons. Kyle will decide with your answer in front of him.
