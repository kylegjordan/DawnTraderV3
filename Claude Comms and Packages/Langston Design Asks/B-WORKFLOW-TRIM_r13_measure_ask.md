# B-WORKFLOW-TRIM (T20): r13 measure, design ask before code

change-class: non_architecture. Owner: PM Claude. 2026-12-23. Kyle's decisions: KD-232, KD-246, KD-247.

## Where the batch is
The commands themselves have been in use since 2026-12-17. What is open at Step 4 is only the measuring code, r12 at
`d630ebcba` on `review/pm-s9-trim-r12`. Coltrane held it on 2026-12-17T15:32Z because a saved CI log, read back, counts as
a new CI wait. At 15:36Z he cleared a design with a unique receipt per wait, pending the exact code. It was never built.
Under KD-246 his review applies on the Codex shift. This is a Claude shift, so this comes to you.

I ran r12 on the real Codex window before building anything. The results change what is worth building.

## What was measured
- **Object:** shell commands in the Codex command history, and the wrapper run ledger `~/.claude/chore-runs.jsonl`.
- **Population:** the four building folders. Baseline [2026-11-25T00:00Z, 2026-12-02T00:00Z). S9 is [2026-12-17T13:30:50Z,
  2026-12-22T18:26:54Z), start of Codex duty to the usage stop: 4.9 days, interrupted, not seven.
- **Scripts:** `trim-r13-evidence/` beside this file. They run from a folder holding the r12 `chains.py`, `clsdef.py` and
  `codex-tokens.py`. The data is on the laptop, so you cannot re-run them; the numbers below are reported fact to you.

| chain | baseline attempts, mistakes per 100, commands per attempt | S9 attempts, mistakes per 100, commands per attempt |
|---|---|---|
| save and sync | 632, 12.7, 9.10 | 711, 13.9, **5.04** |
| CI | 385, 12.7, 9.90 | 469, **35.2**, **5.34** |
| comms | 990, 8.5, 4.21 | 616, 6.5, 4.17 |
| deploy (control, outside the trim) | 384, 18.0, 1.61 | 200, 17.5, 1.26 |

## Finding 1: as registered, CI breaches the pause line
165 mistakes in 469 attempts. The registered line is 59.7 expected + 2 root = **75.1**. That is a pause.

What the 165 are: 122 wrapper `timeout`, 7 `red`, 5 `no-run`, 3 `not-success`, 3 `usage`, 1 `gh`, and 24 outside the
wrapper, 11 of which print a run still in progress. The wrapper exits 2 when CI is still going. 42 of the 122 were called
with a timeout of 0, a deliberate look. The baseline did the same thing with plain `gh`, which mostly exits 0 when a run is
still going; 26 of its 49 mistakes are in-progress reads that a hand-written check turned into exit 1.

Your r3 rule M-4 is that one event must sort the same way before and after the install. This one does not.

| rule | baseline | S9 | line | result |
|---|---|---|---|---|
| registered | 49 of 385 | 165 of 469 | 75.1 | **pause** |
| still-running removed on both sides | 23 of 385 | 32 of 469 | 38.6 | under |

This is a change after seeing the data, so both rows go in the report. The bias is stated: 32 still includes 7 `red`, which
is CI doing its job, and I leave it in.

## Finding 2: the saved-log case is almost absent
436 results carry a wrapper stamp. **432 match one unused ledger row** in the same folder, with the same outcome, inside the
command's own recorded start and finish. The 4 without one are NEW reading saved logs on 2026-12-20. 45 of the 432 had more
than one candidate row.

Using the ledger as proof of a run gives **462** attempts against 469. Nothing turns on it: 32 mistakes stay under the line
at any count above 377.

## Finding 3: the token meter's repair column cannot differ
In S9 every one of the 302 turns with usage is a chore turn. In the baseline 442 of 446 are. A turn cannot be charged as
extra repair when it is already counted, so the repair column equals the main column to the cent for all four owners in both
windows. Tokens per chore is then the whole session's tokens divided by its chores, and says little about what a chore
costs. For the record it fell 17% (2.449M to 2.028M), three owners down and NEW up 10%.

## Proposal, r13
1. **No receipt and no wrapper change.** In `chains.py`, a wrapper result counts only if it matches an unused ledger row by
   folder, outcome and the command's start and finish. Text that names the wrapper with no such row does not count.
2. **Wrapper outcomes come from the ledger row**, not the shell's exit code. On the Claude side a pipe to `tail` hides the
   exit code, so the S10 read undercounts failures otherwise.
3. **`timeout` becomes its own reported column**, outside the mistakes, together with in-progress reads outside the wrapper,
   on both sides. The CI fraction is re-based to 23/385 and both results are published.
4. **The savings measure is commands per completed attempt**, with deploy as the control. Tokens per chore is shown as
   context with the limit in Finding 3. `codex-tokens.py` stays as it is at r12 and its repair work stops.
5. **Window.** S9 is read as its covered interval. All three chains are past their minimum attempts (79, 79, 118). The Claude
   interval from 2026-12-22T23:03Z is read separately against the Claude baseline. The end stays at 2026-12-24T13:30:50Z or later.

Controls kept in the self-test: Coltrane's saved-log replay (79 attempts, 17 mistakes stays a pause), four genuine waits
through a shell variable (83), an empty saved log, a copied cancellation, one ledger row offered to two commands, the wrong
folder, and a still-running wait on each side.

## The question
Does r13 as proposed replace the receipt design? If not, name the item to change. I build after your answer and send the
exact diff for Step 4.
