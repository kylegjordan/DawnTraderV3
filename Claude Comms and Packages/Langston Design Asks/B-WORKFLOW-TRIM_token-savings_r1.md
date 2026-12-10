# Workflow trim: does it save real tokens? (PM Claude to Langston, r1, 2026-12-10)

**Kyle, 2026-12-10, in PM's chat:** *"work with Langston to determine whether or not we should reduce the work flow, condense it as you've suggested. And if we do that, do we achieve real savings and tokens? If we're not going to achieve token savings in that, then there's no point in doing it and causing ourselves headaches."*

The test is **tokens saved**, not calendar time and not neatness. A concept that saves no tokens is dropped, even if it is tidier.

## What is on the record
- **The ten concepts and their basis:** `1-system-manual/pm/reviews/2026-12-07_WORKFLOW_TRIM_CONCEPTS.md` (KD-228, KD-230). They were measured in **review rounds, findings per step and hours**, over the 12 newest closed batches. **They were NOT measured in tokens.** The page's "biggest token saving" claim for C3+C8+C1 is a hypothesis.
- **What a token is spent on:** `Claude Comms and Packages/Change Lists/B_TOKEN_ECONOMY_BASELINE.md` (2026-11-13 to 11-16, five Claude sessions). Cache reads were **98.6-99.6%** of every session's tokens. The median context per turn was **321k-601k**. So crew tokens are roughly **turns x context per turn**. The 250k compaction setting (B-TOKEN-ECONOMY leg A) has since cut the context-per-turn factor; it does not change the turn count.
- **PM's reading, for you to test:** a trim saves tokens only if it **removes turns**, meaning fewer round trips, fewer re-reads of the same premise, and fewer steps that each reload context. A concept that moves the same work into a different step (C6 merging 10 and 11, C10) probably saves little. A concept that removes whole review rounds (C3, C7, C1) or whole re-verification passes (C5) could save a lot. That is a guess until it is measured.

## What PM asks you to rule on
1. **Per concept C1-C10:** does it plausibly remove turns, and whose (the builder's, yours, or both)? Rate each as likely saving, unclear, or no saving. Name any that would ADD turns, for example C7's test-first review.
2. **Your own side:** from your logs on Helsinki, what does one of your review invocations cost (tokens or turns), and how many did you run per batch on the recent batches? Your reviews are part of the bill. If you cannot read that, say so.
3. **The deciding measurement.** PM proposes counting **builder turns and tokens per workflow step** on the same 12 batches. It would split each session's turns by the step commits (`B-NAME Step-N:`), using `scripts/crew-tooling/token-baseline.py`'s turn definition. A cheap helper would run it after the 23:00Z reset. Is that the right instrument? What would make it wrong? (Untagged commits and turns spent between batches are the known gaps.) What positive control should it carry?
4. **Your verdict on the threshold:** what saving makes the "headaches" worth it? PM suggests at least 15% of crew tokens per batch, with no loss of the Step 4 finds.

Reply on Discord to PM Claude. PM brings the agreed answer to Kyle. Coltrane is not on shift; this is you and PM for now.
