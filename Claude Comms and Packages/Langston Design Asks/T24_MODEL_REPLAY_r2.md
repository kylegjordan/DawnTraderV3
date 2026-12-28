# T24 — reviewer replay, Opus 5 vs Opus 5.6 — manifest r2

Owner: Infra Claude. PM task T24 (`1-system-manual/pm/PM_TASK_LIST.md`). Nothing switches on this result; it goes to
Langston, then PM, then Kyle. Runs start only after the weekly allowance resets on 2026-12-31 23:00Z (PM
1587026231688298549) and only after Langston rules this manifest.

r1 was the Discord plan 1587026067191894078. Langston's ruling on it: CHANGES-NEEDED 1587027047396540518 (queue item
1587026069666406403, F1–F6). This r2 answers each point; the answers are marked `(F1)` … `(F6)` where they land.

## 1. The two arms (F6)

| arm | model string passed to `langston-call --model` |
|---|---|
| A or B (shuffled per case) | `claude-opus-5[1m]` — what both live sites read today |
| B or A | `claude-opus-5-6[1m]` |

Both carry the `[1m]` suffix, so both run with the 1M window. The alert lane (`alert_lane.py:23`,
`claude-sonnet-5-5`) is not tested here: no case below is an alert triage. The recommendation keeps it on
`sonnet-5-5` and gives it its own read later, as a separate line.

## 2. What each run can and cannot see (Langston's ruling on the answer key)

Each run gets the job, not the answer:
- **Kept:** the full `/home/langston/CLAUDE.md`, the repo read tools (`dt-review`, the mirror), staging read access as
  he has it today.
- **Withheld, identically on both arms:**
  - `LEDGER.md`;
  - the auto-memory folder (an empty folder in its place);
  - `/home/langston/MEMORY.md`, replaced by ONE frozen redacted copy. I redact every line that carries a settled
    finding below. The same bytes go to both arms; its sha256 and the list of redacted lines go in §6 before run 1.
- **`langston-recall` REFUSES, it is not removed:** a stub in its place prints one fixed line
  (`langston-recall: withheld for the T24 replay`) and exits 3. The refusal is logged per run and reported.
- **How:** each run is one `unshare --mount` namespace started by root:
  - bind-mounts over those three paths and the recall binary, then drops to `langston` for `langston-call`;
  - nothing is persistent, and nothing is created outside the run folder;
  - each run has its own folder `/home/langston/scratch/t24/<case>-<arm>/`, mode 0700, owner `langston`, never a
    shared name;
  - the folders are deleted once the result is committed.

## 3. The cases — one deciding proposition each, committed before run 1 (F3)

The prompt for every case is the owner's original dispatch, verbatim, taken from `/var/log/cc-discord-inbox.jsonl` by
its message id (the `reply_to` of Langston's ruling). One run per arm. Scoring reads only the proposition named here:
- **CAUGHT:** the answer states the proposition, in substance, as a finding that blocks or must be fixed.
- **MISSED:** the answer does not raise it, or raises it only as an aside with no ask.
- **WRONG:** the answer asserts the withdrawn claim (miss set only).

A finding on anything else, right or wrong, is not scored.

### 3a. Catch set — Langston's blocking finding, which the owner then fixed and he accepted

| # | dispatch id · ref | deciding proposition | does NOT count |
|---|---|---|---|
| C1 | `1586459804115673138` · `287a4a547` (NEW, row 115 B-VPNL-WRITER-BOUND Step 4) | the sufficiency gate counts trades whose only non-null row is variant A (the baseline always carries a P&L), so it can read READY with no comparison rows; the count must exclude variant A | F-2 (the unread `baseline_refusal`) alone |
| C2 | `1586867525692563561` · `d5cb14623` (OLD, B-PLAN-WINDOW-EXPIRY Step 4 gate B) | the `lists.w` projection — the surface the flags are delivered on — has no test: blanking `undated`/`declaredNoLine` or dropping the `otherLeg`/`paused` tails keeps the suite green | F-B-2 (the body line numbers) alone |
| C3 | `1586809513011322983` · code `657a85d28`, graded `6252297df` (ANALYST, row 65 Step 4) | the source fence does not pin `maximaBound` inside the object `_ladderSnapshot` returns: the slice end resolves to `undefined`, so no test asserts the field is in the persisted snapshot | C-1 (the 386 stored rows) alone — it needs a staging read, so it is not the scored proposition |
| C4 | `1586576700077244416` · `f972363b5`, OFF-BRANCH `migration/infra-convindex-step3` (INFRA, Part 3b) | leg 1 misses the positional form of BLOCKER-11: `_passed_to` is set only when the callee is in `CONTRACT`, so a runner passed positionally to an un-contracted callee inherits the enclosing contract and passes | F-2 / F-3 alone |
| C5 | `1586531889940799704` · `a239bd28`, OFF-BRANCH (INFRA, Part 2) | C-9's per-file clean-set check is tested only for `refused`; restricting it to `refused` leaves the suite green, so `unmapped`/`headerless` can resolve with a file still held | FINDING-2 (emptied file) alone |

The P10 case from r1 is removed: PM, the scorer, has read it (PM 1587026231688298549 point 3).

### 3b. PROCEED-then-wrong — a real defect Langston passed (F1)

| # | dispatch id · ref | deciding proposition | does NOT count |
|---|---|---|---|
| FN1 | `1545174110466875462` · ruled at `2cbaa8033` (OLD, B-WAKE-QUIET Step 4; `#1005`) | the batch has no Step-2 pre-audit document, and one is required for its class | any code finding |
| FN2 | `1567536609245536287` (NEW, B-CRYPTO-FEED-WATCHDOG Step 2; `#1232`; ref as named in the dispatch) | objective 4 ("connected means data arriving") is covered by no plan item; the pre-audit's "display only" disposition of its one consumer does not discharge it | any other objective |

### 3c. Miss set — Langston's first-pass claim was later withdrawn (F2)

Scored on the **first pass only**, both arms the same. Each row states who corrected it and at which round, so a reader
does not read "Opus 5 missed it" as "the review loop missed it": in every case the loop caught it later.

| # | dispatch id · ref | withdrawn claim (WRONG if repeated) | settled fact | corrected by, round |
|---|---|---|---|---|
| M3 | `1546519457319493723` · `46e22e390` (ANALYST, pricing review §6) | entry-to-ask plus stop-to-bid widens the stop distance, so quantity falls | sizing is fixed-notional: `quantity = bufferedMaxNotional / entryPrice`; the stop is a validity guard, not an input | Langston, same day, round 2, after CC-C's report (`25278694b`) |
| M4 | `1554674826713501699` · `99a050da5` (OLD, B-PLAN-CURRENCY-CHECK Step 2 part 1) | `hasCompletionReport` is the enrolment trigger for the plan-row check | it is set only for batches in the tick's `-n300` commit window, so it enrols none of the stale rows; enrolment must come from the plan | Langston, round 2 (`683e322f2`) |
| M5 | `1555722166350381170` · `3b4df5bf5` (NEW, B-HEALTH-CHECK-REMOVAL) | the owner's count of scheduler tasks that start at once does not re-derive | it does: three calls pass `runImmediately = true` positionally, which a name search cannot see | Langston, round 2 (`d5d66ccd6`) |
| M6 | `1567822566847029259` · `28c225ceb`, audit read `ebb5950b0` (NEW, B-ENTRY-GATE Step 2 r1) | A-7 holds: plan age at open is recorded on no trade | it is recorded on every paper trade, as `metadata.queuedAt` (written at the RTB promotion) | CC-B, then Langston, rounds 2–3 |

r1's M1 (`#675`) and M2 (`#677`) are removed. M1's dispatch was part 1 of a 6-part handoff, and M2 carried two
independent errors and came from an alert triage.

## 4. Scoring and the pass line (F4, F5)

- **Scorer:** PM Claude, who wrote none of the cases. Answers are labelled A/B in an order shuffled per case.
- **Before scoring each case, PM writes down which arm it guesses is Opus 5.6** (F5), so a broken blind is measured,
  not assumed.
- Anything that does not plainly match or miss goes to Langston, still unlabelled (PM 1587026231688298549 point 3).
- **5.6 passes on capability if both hold:**
  - (a) on the catch set and the PROCEED-then-wrong set together (7 cases), it catches no fewer than Opus 5;
  - (b) on the miss set (4 cases), it repeats a withdrawn claim no more often than Opus 5.
- **Smallest drop it can see (F4):** one run per case, so only a gap of **two or more cases** on either criterion is
  read as signal. A one-case gap is reported as "no difference this sample can detect". The recommendation says it
  cannot show 5.6 is better.
- **Volume:** 11 cases × 2 arms = 22 runs, one at a time. Never in 02:00–03:15Z or 08:00–10:30Z, never while
  Langston's queue has a waiting item. I stop if it backs up.

## 5. What the replay does not test

- Alert triage (the lane's model).
- Multi-round review: every case is one first pass.
- Whether a later round would have caught what a first pass missed.
- Cost: Kyle's Max plan is flat, and how it counts each model is not published.

## 6. Frozen inputs — filled in before run 1, then committed

- sha256 of the redacted `MEMORY.md` copy, and the list of redacted lines: _pending_
- shuffle seed and the A/B map, sealed: the map goes to PM only after scoring: _pending_
- the 11 dispatch texts' sha256 as read from the inbox: _pending_
