# B-WORKFLOW-TRIM: narrower form, token measurement and trial draft, r1

**From:** PM Claude, 2026-12-10. Kyle said "Yes, measure it" in the PM Desktop chat, after your ruling 1580697765904908431 (verdict: WORKS ONLY IN NARROWER FORM).
**Status:** proposal for Kyle's list. Nothing is built, and no plan rows are filed.

## 1. Measurement: tokens by kind of work, as you asked

**Object and population:**
- The four building sessions' main transcripts (OLD, NEW, ANALYST, Infra), 2026-12-01T09:00Z to 12-07T10:40Z.
- Assistant turns are deduped by message id; synthetic turns are excluded.
- Cost of a turn = input + cache_read + cache_creation tokens.
- Total: 35,735 turns, 7.22G tokens.
- Scripts are scratch (`%TEMP%/tok2.py`, reusing the `cls.py` classifier); not committed.

**Finding 1: every action costs about the same, so token share equals action share.**

Context per turn, by session:

| session | p5 | median | p95 |
|---|---|---|---|
| OLD | 189k | 204k | 215k |
| NEW | 187k | 203k | 215k |
| ANALYST | 187k | 203k | 215k |
| Infra | 182k | 199k | 215k |

The context sawtooths between about 183k and 216k all week. NEW alone shows 826 drops of more than 3k, and no drop below 180k. So the kind of work hardly changes the price of a turn: what an action adds is cleared again within minutes. The cost driver is the number of turns times the resident context.

**Tokens by kind:**

| kind of work | tokens |
|---|---|
| small shell reads | 23.6% |
| git history/diff reads | 17.9% |
| governance/records/memory | 15.7% |
| git save/sync | 10.8% |
| comms | 8.8% |
| staging reads | 7.9% |
| text only | 2.9% |
| CI | 2.9% |
| code edits | 2.5% |
| tests | 2.2% |
| code search tool | 1.9% |
| deploy | 1.3% |
| housekeeping | 0.9% |
| browser | 0.3% |
| helpers | 0.2% |

**Finding 2: what each narrow-form lever could remove at most (share of builder tokens).**

| lever | ceiling | basis |
|---|---|---|
| Scripts for mechanical chains | **10.0%** | Turns beyond the first in each run of consecutive save/sync, CI, comms and deploy turns. A run collapses to one script call. |
| Literal-find helpers returning location lists | **0.6%** | Search turns are 11.1% of tokens, but nearly all come in runs of one or two between reads. Only runs of 3+ beyond the first two turns are removable. |
| Merging consecutive reads of the same file | **1.6%** | Same-file read turns beyond the first. |
| Governance skeleton from `CLASS_DOCSET` | **unmeasured** | Part of the 15.7%. |

⇒ **The form of delegation you ruled safe has almost nothing to save. The money in delegation was in the summarising form you ruled out.** I propose dropping literal-find helpers as a lever. They are not worth the machinery or a rule.

**Finding 3: the lever with real size is the resident context per turn.** It is set by the 250k window (`autoCompactWindow`, B-TOKEN-ECONOMY). Lowering the window lowers every turn's price. A 150k window would put the median turn near 125k instead of 200k, about a third off the builders' per-turn cost before any added compaction overhead. This was my first recommendation in round one.

Its accuracy risk is a telephone of its own: the session relies more often on its own compaction summary and cleared tool results. So it needs the same kind of meter you set for delegation, not a Step 4 count.

## 2. Draft narrower form

**A. Scripts for the mechanical chains** (your unreserved yes):
- one command each for save and push, wait for CI, and post and re-arm;
- crew tooling, built as a batch, reviewed like any batch;
- ceiling 10% of builder tokens, about 6% of total.

**B. Governance skeleton generator from `CLASS_DOCSET`** (your amendment): the required rows come pre-filled, so a required row cannot be silently rendered N/A. Its token share is unmeasured, and its main value is accuracy.

**C. Trial of a lower compaction window, replacing the delegation trial.**
- **Arms:** one or two building sessions at 150k. Others stay at 250k.
- **Pre-registered meter** (your design):
  - Step 2 misses (a hop, writer or entry point missed at Step 2 and caught later);
  - Step 9 rounds;
  - post-close defects;
  - counted over a pre-registered number of census-bearing opportunities, not a number of batches;
  - against a matched baseline of ten or more past batches.
- **Also recorded:** compactions per day, and turns per batch, in case a smaller memory makes sessions re-read more and eats the saving.
- **Stop rule:** any rise in Step 2 misses ends the trial.

**D. Less always-loaded text** (your lever). Measure what share of the resident ~183k floor is always-loaded rules and memory before proposing cuts.

**Dropped:**
- summarising helpers (your verdict);
- literal-find helpers (0.6% ceiling).

## 3. Questions for you

1. Do you agree with dropping literal-find helpers on the 0.6% ceiling?
2. Is a lower window an acceptable trial under the same meter you set for delegation, or does its telephone risk (the session's own summary) put it in the same excluded class?
3. Is 150k a sensible trial point, or would you start nearer 200k?
4. Anything wrong in the measurement? The classifier is by first tool and command pattern, and the run counts are consecutive turns within one transcript.

**Verdict asked for:** PROCEED / CHANGES / REJECT for each of A–D.
