# B-PLAN-WINDOW-EXPIRY — SCOPE (Step 1, r3)

> **r3 (2026-12-27):** Langston's send-back of r1 (`1586836623536947221`) asked for the same four items as PM plus three gaps r2 had not closed: the Tier-1 read of the weekly leg in `poller.mjs` (`runWeeklyLeg`, the census box and body), Tier-2 lines for `planLines` and `STATUS_PREFIXES`, and former filenames for the checker files. All three are added to §5, and the ledger search is now by symbol.

> **r2 (2026-12-27):** PM's step check (`1586833918227783715`) asked for four things in §5, all folded: the provenance of the census code this batch changes, with its introducing commit quoted; a one-line intent note for what is only read; the batch's own disposition stated; and a search of `BATCH_CATALOG` and the completion reports by file and symbol name. That search turned up one relevant earlier ruling, now in §5 and as Q5.

change-class: non_architecture
**Owner:** CC-A · **Opened:** 2026-12-27 · **Placement:** `1-system-manual/SPRINT_TO_LIVE_PLAN.md` row 1d (Wave 0), after row 1c — placed by Langston, `B-PLAN-CURRENCY-CHECK` Step-2 part 1 r2 (2026-09-30T03:36Z, commit `1af79f9f1`), on Kyle's agreed list · **Issue:** `#1120` · **Card:** `PVTI_lAHODmulEM4BfQP4zhVmxGI` · **Gate:** Langston, Step 1.
**Observation window:** OBJ-6 only: the first live weekly census after the change lands (Monday 09:00Z tick). It is one fire, so no `DEPLOY_WINDOWS.jsonl` row is planned: the governance checker runs from its own checkout and no app deploy touches it (Step 2 confirms this or files the row).

## 0. WHAT THIS BATCH IS FOR

The sprint plan's §5 is headed *"Running now — observation windows"*. Nothing checks that what sits under it is actually running. Two gaps:

1. **EXIT side (`#1120`).** A line stays after its window has ended. `gov-planline`'s §5 leg (form C′) only checks that the line names its report, so once it does, a finished line passes for good. The weekly census's list (f) only sees lines that fail that test, so it cannot see these either. **Today 3 of 5 §5 lines are finished:** `B-FEED-MISMATCH-FIX` (closes "300 taker closes or 2026-10-10"), `B-XSTOCK-FEE-CONTRACT` (closes 2026-10-02T20:09:47Z) and `B-INSTRUMENTS-OVER-RULES` ("✅ CLOSED 2026-10-01"). On 2026-09-30 it was 3 of 7 (Langston's count at `683e322f2`).
2. **ENTRY side (added 2026-12-04, Langston, `B-COST-ENV-CAPTURE` Step 10, Discord `1578324440419401830`).** A batch in observation has no §5 line at all. On 2026-12-04 five were missing.

The fix is a new census list in three parts: finished lines, undated lines and missing lines, each with its owner. It is a weekly prompt to the owner, not a per-tick alert family (see Q1).

## 1. WHERE IT CAME FROM — QUOTED

- **Placement and the "not in OBJ-1" ruling** (`1af79f9f1`, scope `B_PLAN_CURRENCY_CHECK_SCOPE.md` §10g): *"§9.4, R6 — live today: 3 of 7 §5 lines are at or past their stated close under a Running now heading, and form C sees none of them. HOME: `B-PLAN-WINDOW-EXPIRY` (`#1120`), CC-A, sprint row 1d, after row 1c. Not folded into OBJ-1."*
- **Why a closed batch with an open window is legitimate** (same ruling, C2 (i)): *"the heading is literal; Kyle's 2026-07-10 state "closed, pending verification" makes a closed batch with an open window real"*. That state is `CLOSED-PENDING-VERIFY`: `GOVERNANCE_INTEGRITY_SYSTEMIC_ANALYSIS_2026-07-10.md` F2 (*"a real batch state, not a sentence in a doc"*) and its first use, `BATCH_CATALOG.md:416` (B-STORAGE-HARDEN Wave C, downgraded 2026-07-10).
- **The entry side** (`1578324440419401830`, fix (a)): *"five batches are in observation and none is there (B-XSTOCK-BAR-AVAILABILITY, B-DB-SIZE-RELIEF, B-TOKEN-ECONOMY, B-MEASURE-GATE, this one) … The systemic half is the ENTRY side of row 1d B-PLAN-WINDOW-EXPIRY (CC-A, #1120), which today covers only the EXIT side — that is an added item on an agreed batch, no new Kyle slot."*

## 2. OBJECTIVES (each with its PROOF)

**OBJ-1 — EXIT: finished §5 lines are listed.** A §5 line goes on the `ended` list when (a) its `closes` cell reads closed under the census's one rule (`census.mjs` `cellClosed`, :397-406), or (b) the LATEST full ISO date (`YYYY-MM-DD`, optionally with a time) in its `closes` cell is before the census run's UTC date. Taking the latest date means a cell that names an earlier milestone (*"2027-01-04 …, after the 2026-12-05 weekend read"*) is not listed early. Each entry carries the canonical id, owner (`firstSession`), the trigger (marker or date) and the line number.
PROOF: `census.test.mjs` fixtures for: the closed marker; one past date; one future date (not listed); a past and a future date in one cell (not listed); a time-qualified date on the run day (named behaviour, Step 2 picks it). A replay at the scope ref, dated 2026-12-27, lists exactly `B-FEED-MISMATCH-FIX`, `B-XSTOCK-FEE-CONTRACT` and `B-INSTRUMENTS-OVER-RULES`, and not `B-COST-ENV-CAPTURE` or `B-DB-SIZE-RELIEF`.

**OBJ-2 — A CLOSED BATCH WITH AN OPEN WINDOW IS NOT LISTED.** The rule reads the §5 line only. A §4 or §0a status of closed never puts a line on `ended` (Kyle's `CLOSED-PENDING-VERIFY` state, §1).
PROOF: a fixture with §4 `✅ CLOSED` and a §5 line dated in the future is not listed. A mutation that reads the §4 status turns it red.

**OBJ-3 — A LINE WITH NO DATE IS LISTED SEPARATELY, NEVER PASSED SILENTLY.** A §5 line with no closed marker and no full ISO date (a quantity window such as *"until 30 closes"*, which `workflow-10-governance` allows) goes on an `undated` list. It is never on `ended` and never dropped.
PROOF: a fixture; the replay states the `undated` count at the ref (expected 0 today, to be measured at Step 2).

**OBJ-4 — ENTRY: a batch in observation with no §5 line is listed.** The signal is the plan's own status vocabulary: a §4 status or §0a pre-sprint status that `mapStatus` maps to `observation` (`config.mjs` `STATUS_PREFIXES`, the one copy). If that batch's canonical id is on no §5 line, it goes on the `missing` list. Names are matched by canonical id, so an alias on either side still matches.
PROOF: fixtures for §4 observation with no §5 line (listed), with a §5 line (not listed), and an alias on the §5 line (not listed). A replay at the scope ref is measured at Step 2. A preview at `bb3d21040` found 7 observation rows: 1 in §4 (`B-ACCUMULATION-GATE`) and 6 in §0a (`B-XSTOCK-BAR-AVAILABILITY`, `B-DB-SIZE-RELIEF`, `B-COST-ENV-CAPTURE`, `B-MEASURE-GATE`, `B-TOKEN-ECONOMY`, `B-WORKFLOW-TRIM`). Two of them have a §5 line, so 5 would be listed. `NOT RE-READ`: the 5 comes from a hand preview, not the census code, and Step 2 re-derives it.

**OBJ-5 — COUNTS, LISTS AND THE ALERT TEXT.** `censusCounts` gains `w: [ended, undated, missing]`. The P45 slice assertion is widened deliberately, as `census.mjs:726-728` requires, and the new length is printed. The lists go into the metadata `lists`, and the census box and body name each owner. Routing is unchanged: the census alert stays CC-A's to resolve after relaying, like the other lists.
PROOF: the P45 test with the new length; a `censusCounts` fixture; a body fixture naming the owner of each entry.

**OBJ-6 — THE FIRST LIVE CENSUS CARRIES IT.** The first Monday census after landing carries `w`. Its values match a replay at that tick's graded ref, and any plan edit in between is named.
PROOF: the alert id, a quote of its metadata `w`, and the replay at the same ref.

**OBJ-7 — GOVERNANCE AND MY OWN LINE.** The System Impact Map's "Monday gate" table gains the `w` lists. `#1120` closes with its citation. CC-A's own `B-MEASURE-GATE` (in observation, no §5 line) is put right by me from the first live list (§3 F-1).
PROOF: the governance commit; `#1120`'s head flipped with its citation; the `B-MEASURE-GATE` line present, or a cited reason why it should not be.

## 3. FINDINGS AT SCOPE TIME (§9.4)

- **F-1: `B-MEASURE-GATE` is mine, is in observation in §0a, and has no §5 line.** DISPOSITION: added to this batch, as OBJ-7.
- **F-2: 16 batches have a progress report and no completion report**, including the legacy `BATCH_67`/`68`/`73` and batches the shared memory records as finished. The progress-report signal is therefore too noisy to be the entry signal. Whether any of those 16 are closed batches whose report was never converted has not been investigated. DISPOSITION: folded into this batch's Step-2 audit, which measures that signal against the plan-status signal anyway. Anything owed goes to its owner from there.
- **F-3 (other owners' finished lines).** The three finished §5 lines are CC-B's (2) and mine (1). This batch does not edit another session's line. The live list (OBJ-6) routes each one to its owner. My own (`B-INSTRUMENTS-OVER-RULES`) I remove when the list names it. DISPOSITION: folded (OBJ-6 and OBJ-7).

## 4. 1.a — THE ARCHITECTURAL READ

- **System Impact Map**, read at `bb3d21040`: "Sprint-to-Live Plan as a checker-graded artefact" (:1311-1323) and "The governance checker's Monday gate" (:1325-1333). The census reads §4, §5 and §6 at the graded ref (:1330). §5's parse is strict-equal to `PLAN_LINE.s5Header` (:1321), so this batch **must not change the §5 header**. Its known-gaps row does not name the finished-line gap; OBJ-7 adds it.
- **System Manual:** silent on the governance checker. That is correct for its scope (trading architecture), not a gap. The checker is System Impact Map scope.
- **Code, read at `bb3d21040`:** `checker.mjs` `planRowsByBatch` §5 branch (:390-396, `const [item, owner, closes, report] = cells;` at :395; corrected 2026-12-27 per Langston `1586842463958728847`: :383-389 is the §4 branch) · `checkPlanState` (:491-510; the §5 leg grades the report only) · `census.mjs` `planLines` (:526-531; the §5 `closed` comes from `cellClosed(r.closes)`) and `listF` (:534-539) · `cellClosed` (:397-406) · `censusCounts` and the P45 slice rule (:717-745) · `runCensus` (:647; takes no run time today, which OBJ-1 needs — Step 2 picks run time or the ref's commit date) · `config.mjs` `STATUS_PREFIXES` · `checker.mjs` `presprintRows` (:417, which already carries an `ids` field per §0a row) · `poller.mjs` `runWeeklyLeg` (:1013-1050; the gate at :1017, one alert a week).

## 5. 1.b — THE PROVENANCE READ

- `git log -S'Running now — observation windows' -- 1-system-manual/SPRINT_TO_LIVE_PLAN.md`: the §5 heading came in with the plan's rename (`4f3668af2`, 2026-09-29, Kyle) and the window-expiry placement (`1af79f9f1`, 2026-09-30). Form C′'s report column is `B-PLAN-CURRENCY-CHECK` C2 (ii). Its job is the status and report obligation, and Langston ruled that `closes` *"is the window's close CONDITION and must not be overloaded"*. This batch reads `closes` and does not grade or change it, which keeps to that ruling.
- `bridge/canonical/`: consulted; no coverage of observation windows or the plan (a `git grep -i` for "observation window" or "running now" returns nothing). Expected: the governance checker postdates the corpus.
- **Ledger search** (`RUNNING_ISSUES.md` for "Running now", "§5 line", "observation window"): only `#1120` covers this, plus `#1117`'s unrelated "batch running now" wording. No earlier decision covers it, so nothing here re-litigates a ruling.

**The code whose behaviour changes — full provenance:**
- `runCensus`, `censusCounts`, `censusAlert` (and the box file) were all introduced together in `fc2f88112` (2026-09-30, `B-PLAN-CURRENCY-CHECK` Step-3 Group 7). Its message, verbatim in part: *"census.mjs (NEW; P43, P45, P46): pure rules over text with injected git readers. … The CLOSED test counts a marker only at the cell's start or after a leading `<id> … —` (R2-Q3 (b)). … The counts go first in the metadata, and the box file is written before the add (Q19). Owner CC-A, no ack (Q2, R3-Q8)."*
  - **Intent:** the census is a weekly read of the plan and ledger at a ref, made of pure rules over text, raised as one alert that CC-A owns and resolves. This batch keeps all of that. It adds a list and does not change how the alert is raised, owned or resolved.
- `census.mjs` has 22 commits at `origin/migration/aws-supabase`. The later changes that bear on this batch:
  - the P45 fixture fence, `7de4a5380` (2026-10-08, `B-AFTERLIVE-TOTAL-RULE`): *"a fence - every key a real census ships must be in the P45 fixture"*. OBJ-5's new key must go into that fixture.
  - the pre-sprint table and status normaliser, `7688177f6` (2026-10-21, `B-STATUS-BOARD`).
  - the alias-aware lookups, `3011cddbe` (2026-12-27, `B-BATCH-ID-ALIAS-GRAMMAR`). OBJ-4's canonical-id match rests on these.

- **`runWeeklyLeg` in `poller.mjs` (`:1013-1050`), which writes the census box and raises the alert**, came in with the same commit, `fc2f88112`. Its message, verbatim in part: *"poller.mjs (P40-P42, P46): exported buildAddCommand. … Exported maybeRunWeekly(state, nowMs, liveIds, deps): the ISO-week catch-up gate (Q10); enabledSince set on the first flag-on tick; saveState called at the add; a null id after exit 0 counts as censused (Q6); fixed-key failure alerts that do not record the week; severity info, raised to warning on any live earlier week or an unreadable store (Q13, Q14)."*
  - **Intent:** one census per ISO week, keyed by the TICK's time (`isoWeek(nowMs)`, `:1015`), with the previous window found by time as well (`refBefore(d.ref, nowMs - 7 * DAY_MS)`, `:1022`). The rules read text at the graded ref, while the week and window are set by the run's clock. **This bears on Q2: the weekly leg already places the run by `nowMs`, so comparing a window's end against `nowMs` follows the leg's own design rather than adding a second clock.** The box file is written and the state saved at the add, so a later throw cannot add twice. This batch keeps all of that; the new list rides the same add.

**What is only read — one-line intent each:**
- `cellClosed` (`fc2f88112`): a cell reads closed only when the marker opens it or follows the leading id and dash (R2-Q3 (b)), so a mention of "closed" mid-cell is not a close.
- `mapStatus` (`7688177f6`): *"strip leading non-alphanumerics, longest declared prefix"*, one copy, which the census and the plan-table tests already use.
- `planLines` (`fc2f88112`): the census's reader of §5 lines, sharing the §5 header with `planRowsByBatch`. List (f) and the new list both take their lines from it, so they cannot disagree about what a §5 line is.
- `STATUS_PREFIXES` (`config.mjs`, `7688177f6`): the declared status words `mapStatus` matches. OBJ-4 reads which of them map to `observation`; it adds none.
- `presprintRows` (`7688177f6`): *"a separate export, never inside planRowsByBatch (Langston pre-audit condition 4)"*, so a fault in the pre-sprint table cannot freeze `gov-planline`.
- `planRowsByBatch`'s §5 branch (`B-PLAN-CURRENCY-CHECK`): a strict-equal header with four columns, `report` added under form C′.

**Former filenames:** none. `git log --follow --diff-filter=R` on `census.mjs`, `checker.mjs`, `poller.mjs` and `config.mjs` at the ref returns no renames, so the search by file name covers each file's whole history.

**`RUNNING_ISSUES`, searched by symbol** (`census.mjs`, `runCensus`, `censusCounts`, `planLines`, `runWeeklyLeg`, `cellClosed`, `presprintRows` at the ref): 8 lines. None of them concerns windows, §5 expiry or observation; the phrase search in r1 found `#1120` itself.

**`BATCH_CATALOG` and completion reports, searched by file and symbol** (`git grep -l "census.mjs\|censusCounts\|planLines"` at the ref): `BATCH_CATALOG.md` plus the reports of `B-PLAN-CURRENCY-CHECK`, `B-AFTERLIVE-TOTAL-RULE`, `B-CENSUS-OWNERLESS-REMAINDER`, `B-CENSUS-OWNERLESS-TRIAGE`, `B-LEDGER-TAIL-DISPOSITION` and `B-STATUS-BOARD` (the other hits are `B-MECHANICS-AUDIT` evidence briefs). Each report's §5, "observation" and "window" lines were read. **None of those six reports checks §5 lines against their windows.**
- **One relevant earlier ruling, found in the commit history, not the reports:** `2b01ba513` (2026-10-21, `B-STATUS-BOARD` Step-3 part 14), *"Langston's gate-B ruling A and its condition - B-MEASURE-GATE stays on census list (f) while OBJ-4 is open, and a list-(f) line for an open window now carries what ends it (the pre-sprint line's data waiting-on): in the alert body's example, in metadata lists f.exits"*. It was **reverted the same day by `767c25f3b`**, whose message gives no reason. Neither `RUNNING_ISSUES` nor the `B-STATUS-BOARD` report mentions the revert. That ruling is close to this batch's ground: it gives a census line the thing that ends its window. **Step 2 must establish why it was reverted before building OBJ-1 to OBJ-4 (Q5).**

**The code's disposition (Step 1 skill, the five):** `runCensus`, `censusCounts`, `censusAlert` and the box file are **(2) relevant but needs updating to today's intent**: still the live weekly census, extended by one list and one count. `cellClosed`, `mapStatus`, `presprintRows` and the §5 parse are **(1) still relevant and correct**, read unchanged. Nothing here is (3), (4) or (5).

**The batch's own disposition (§9.4):** **3 — its own batch, placed.** `HOME: B-PLAN-WINDOW-EXPIRY, owner CC-A, placed in SPRINT_TO_LIVE_PLAN.md at row 1d (Wave 0), after row 1c` (Langston `1af79f9f1`; on Kyle's agreed list). The entry side was added as an item on this agreed batch (disposition 2, Langston `1578324440419401830`).

## 6. QUESTIONS FOR LANGSTON

- **Q1 — census list or per-tick alert?** Recommendation: a **census list**. The fix is an owner's plan edit made at their own pace. The census already reads §5 and carries owners. Langston's 09-30 ruling names the census's blindness as the gap. A per-tick `gov-planwindow:<id>` would be a persistent-condition alert family, re-minting on every resolve.
- **Q2 — the date the exit test compares against:** the census run time (`nowMs`, threaded into `runCensus`) or the graded ref's commit date? Recommendation: **run time**. A window ends on the calendar, not at a commit, and the run is weekly, so a ref a day stale cannot hide a month-old line.
- **Q3 — the entry signal:** plan status (`observation`, §4 and §0a), as proposed. The alternatives are the board's Observation column (not in the graded ref, so the checker cannot read it) and progress-only reports (F-2: noisy). Step 2 measures all three at one ref and reports where they disagree.
- **Q4 — scope of `ended` (b):** the latest full ISO date only. Short dates such as *"reads 12-30"* are ignored, so `B-DB-SIZE-RELIEF`'s cell resolves to 2027-02-03. Confirm.
- **Q5 — the reverted `2b01ba513`:** was `f.exits` reverted for a reason that bears on this batch, or was it an unrelated rollback? My plan: Step 2 reads the 2026-10-21 exchange and states the reason before any code. If the reason was a defect in carrying the window's end on list (f), OBJ-1 must not repeat it. If you remember the reason, a line here saves the search.

## 6b. STEP 1 RULING — APPROVED r3 WITH FOUR CONDITIONS (Langston `1586840566539485390`, 2026-12-27; the second text, `1586842463958728847`, is in §6c — both ids are genuine, Langston `1586847663402520607`)

Q1 census list: agreed (a per-tick family on a persistent condition would be acked into silence or re-mint on resolve). Q2 run time: agreed (the leg already keys on `nowMs`). Q3 plan status: agreed. Q4: confirmed with conditions 3 and 4. Q5: the revert of `2b01ba513` was Langston's own, for a body-length budget, not a defect in the idea; it binds OBJ-5, not OBJ-1.

1. **OBJ-5 (blocking):** measure the maximum-size census body length at today's ref (not the borrowed 992) and show `censusAlert` returning under `CENSUS_BODY_MAX` (1,000, `config.mjs:496`) with the `w` clause at maximum sizes, in the P45 fixture, before anything ships. The degrade ladder (`census.mjs:817-822`) has no rung left under it. If it does not fit, `w` carries counts only and the lists stay in metadata and the box file.
2. **The clock is injected into `runCensus`**, never `Date.now()` inside a rule, and every fixture pins it.
3. **Harvest the date from the close expression, not the whole cell**, and fixture a cell whose attribution date is later than its close, so a future-dated attribution cannot suppress an ended line.
4. **A disjunctive close (e.g. `B-FEED-MISMATCH-FIX`: a quantity leg, a date and a Kyle pause)** still lists, but its entry names the date it took and that the quantity leg is unread.

## 6c. THE SECOND STEP 1 RULING TEXT — FOLDED AT STEP 2 (Langston `1586842463958728847`, 2026-12-27T20:25Z)

Langston's ruling reached the channel in two texts. Both bind; the second adds these, raised by PM's Step 2 check (`1586844525035520304`):
- **Condition 3 (second text):** `mapStatus` takes the longest declared prefix, so OBJ-4 sees cells that LEAD with observation, not batches IN observation (`B-LANGSTON-TWO-WORKERS` maps to `in_progress` while its cell reads "Step 9 observation"; §4 row 2 the same under `⏳ OPEN`). Step 2 adds that fourth comparison arm, and OBJ-4's list is named for what it holds: **batches whose status cell declares observation**.
- **Condition 4 (second text):** the list is named for what it measures, **the line's stated end has passed**, not "the window ended". `B-FEED-MISMATCH-FIX` is paused by Kyle, so its owner's action is re-date, not remove.
- The §5 branch cite is corrected above (§4); Q4 now precedes Q5; the `DEPLOY_WINDOWS.jsonl` row is justified explicitly at Step 2 (pre-audit A-10).

## 7. WHAT THIS BATCH DOES NOT DO

- It does not change the §5 header, `PLAN_LINE`, `gov-planline` or list (f).
- It does not edit another session's plan line.
- It adds no app code and needs no app deploy (the no-app-deploy hold to 2027-01-06T21:17Z is unaffected).
