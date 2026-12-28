# B-MECHANICS-AUDIT OBJ-5: the RULED-stratum checklist run (2026-12-23)

**Object:** the 123 RULED rows of `OBJ5_ASSEMBLED_INDEX.md` (`Sites: 173 · AGREE 50 · RULED 123 · UNSETTLED 0`), each listed by `obj5_checklist.mjs` r3 (the tool Langston cleared, `OBJ5_CHECKLIST_CONTROL_RUN.md` r3, `1585278775732609047`) so the R1-R6 readers fill LANDS / SINK / ARM / R6 against a compiler-made list, not a remembered one.

**Run:** `node obj5_checklist.mjs --root <checkout at the pin> --pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded --sites ruled/ruled_anchors.txt --out ruled/ruled.json`. TypeScript 5.6.3, program 1,469 files (the OBJ-4 walk's set). 2 min 2 s.
**Console line, as printed:** `pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded rows 220 could_not_enumerate 2 unmatched_lines 0 not_in_program 0`.
Every site is under `server/`; no line of the sites file failed to parse; no site lies outside the program.

## 1. The anchors: how 123 rows became 220 lines

A row's `path:line` cell in the index often names several spans (`fx5:658-662, 1806-1808`). Each span start is one anchor, ID `<row>#<n>`, so 123 rows give 220 anchors (`ruled/ruled_anchors.txt`). Generated from the index cells and then checked two ways before the run:

**(a) Every anchor lands on code.** A check over all 220 lines at the pin found 8 that landed on a comment or blank line, where the tool would list the function around a comment rather than the site. Each moved to the first code line of the same span:

| row | was | now | line now reads |
|---|---|---|---|
| C3.3 | `signal-orchestrator.ts:805` | `:807` | `const _decision = decideGridAction(…)` |
| C4.1 | `signal_quality_evaluator.ts:743` | `:744` | `if (input.chosenNetEv == null \|\| …` |
| C7.2 | `expectancy.ts:556` | `:557` | `if (tradeMeta.prices && …` |
| C9.3 | `tec-evaluator.ts:336` | `:339` | `if (input.triggerPrice === null \|\| …` |
| C10.6 | `active-execution-engine.ts:6222` | `:6227` | `const _num = (v: unknown) => …` |
| X3.4 | `active-dispatch.ts:299` | `:300` | `_dispatchErrors++;` |
| X4.7 | `active-execution-engine.ts:3526` | `:3528` | `_msCfg = readXstockMarkStalenessConfig();` |
| N21 | `scanner.ts:889` | `:892` | `const dbsWeight = (depthInfo && …` |

**(b) Every span the index cites has an anchor.** Comparing each row's anchors with the line starts in its index cell found 6 cited spans with none. Added:

| row | added | the span |
|---|---|---|
| C3.12 | `signal-orchestrator.ts:2267` | "same expression at 2267" |
| C5.4 | `ready_to_buy_service.ts:768` | `rtb:768-800` |
| C5.6 | `ready_to_buy_service.ts:2488` | `rtb:2488-2505` |
| C10.3 | `active-execution-engine.ts:6072` | `aee:6072` |
| C10.3 | `active-execution-engine.ts:6140` | `aee:6140-6153` |
| C10.10 | `active-execution-engine.ts:6627` | `aee:6627-6645` (`:6628` was already anchored) |

**What still differs from the index, each for a stated reason** (the same comparison, re-run on the final file, lists these 17 rows and no others):
- the 7 rows of table (a) other than C4.1, whose span now starts on a comment line the anchor skips (C3.3, C7.2, C9.3, C10.6, X3.4, X4.7, and N21, where the span `892-894` is the site and `889-891` is the comment the index calls the "site list");
- context the index puts in brackets and does not cite as a site: C3.5 `961-985` around the site `983`, C7.2 "caller aee:7844", N10 "catch 3354-3355", N14 "test 415-416", N19 "branch 4107" (the tool's R3 lists callers and R1 lands each await in its catch, so the caller and the catch come back through the tool anyway);
- an anchor inside its span rather than at its first line, kept from the first anchoring pass: C3.17 `cost-cache.ts:175` (span `145-197`, whose first lines are a doc comment), C4.5 `:203` (span `198-247`), C10.12 `trade-safety.ts:342` (span `333-345`);
- a second anchor inside a span already anchored: C5.6 `:2490`, C10.3 `:6146`, C10.10 `:6628`.

## 2. The two refusals, and what stands in for them

| anchor | line | refusal |
|---|---|---|
| C3.14#2 | `server/services/strategy-engine.ts:44` `export const DEFAULT_MAX_HOLDING_MS = 24 * 60 * 60 * 1000;` | `no enclosing function body` |
| C5.10#1 | `server/core/rtb/tcl_watchdog.ts:37` `const TCL_FAILSAFE_SECONDS = Number(process.env.TCL_FAILSAFE_SECONDS ?? 120);` (and `:38`, `TCL_SIGNAL_THRESHOLD`) | `no enclosing function body` |

Both are module-level constants. R1, R2 and R5 are scoped to a function and have nothing to list at module level; what a reader needs is every use of the constant, which is R4's question. `code-refs.mjs` at the same checkout gives it (`ruled/refs_*.json`, program 1,469 files, the same set):

- `DEFAULT_MAX_HOLDING_MS`: 7 references, 1 definition, 2 files; 4 non-test, all in `strategy-engine.ts` (`:44` the definition, uses `:90`, `:188`, `:627` `?? DEFAULT_MAX_HOLDING_MS`), 3 in `tests/unit/b5-w21-max-holding-ms.test.ts`.
- `TCL_FAILSAFE_SECONDS`: 4 references, all in `tcl_watchdog.ts` (`:37` definition, `:40` and `:101` log lines, `:112` `if (ticksElapsed >= TCL_FAILSAFE_SECONDS)`).
- `TCL_SIGNAL_THRESHOLD`: 6 references, all in `tcl_watchdog.ts` (`:38` definition; log lines `:39`, `:40`, `:99`, `:203`; `:205` `if (currentPoolSize >= TCL_SIGNAL_THRESHOLD)`).
Each row's other anchors (C3.14 `:66` and `signal-orchestrator.ts:1622`; C5.10 `:104` and `:203`) did enumerate. The readers fill R4 for the two refused anchors from these lists.

## 3. Checks on the run itself

- **Pin:** the tool refuses unless the checkout's HEAD is the pin; the output records `head 8c8b46bf6ca8…`.
- **Reproduction:** the one site in both this run and the cleared control run, X1.5 `asset_classes/xstock_spot/scanner.ts:951`, came back with a byte-identical row apart from its ID. (C4.8 and C9.1, the control's other positives, are anchored at different lines in the RULED set, so they are not a like-for-like comparison.)
- **Entries listed over the 218 anchors that enumerated:** R1 723 · R2 1,579 · R3 1,537 · R4a 2,137 · R4b 93 · R5 1,660. These are list lengths, not findings; each is a slot a reader fills.
- **What the tool cannot see** (from its header, carried so the readers apply it): a method on `this` that mutates state (`this.bump()`) is invisible to both write predicates; a write inside an inline callback in the site's statement is attributed to the site; R4b lists reference nodes, so two references on one line print twice; R5 lists exits by text position after the site, not by reachability.

## 4. Next: the readers, and the second-reader draw, registered before any reader starts

**Readers (Langston Q2, `1585202838101819475`): one reader per chunk fills the checklist; a second reader re-derives a drawn subset of ITEMS from the site; Langston settles.** Brief: `OBJ5_CHECKLIST_READER_BRIEF.md`. Inputs: `ruled/chunks/<chunk>_INPUT.md`, one per chunk, cut from `ruled/ruled.md` by the index's chunk column with each row's absent input named from its reader-A row (slots per chunk: C01 1,734 · C02 2,019 · C03 928 · C04 1,574 · C05 4,999 · C06 2,056 · C07 1,338 · C08 2,845 · C09 960; 18,453 in all). The reader is barred from the earlier readings (`OBJ5_CHUNKS/`, the index, the chain trace, the samples). One helper at a time; C09, the smallest, runs first as the pilot of the brief.

**The second-reader draw, fixed now:** over items, not sites (Langston's rider). Item classes R1, R2, R3, R4a, R4b, R5 (R6 is checked on every drawn item, since every item carries one). From each class, 10 items, drawn after all nine chunks are filled by `obj5_sample.py`-style seeded draw, seed `20261224`, uniformly over that class's filled items across all chunks (R4b has 93 items in all, so it is drawn from the same way). An item counts as an error when the second reader, working from the site alone, reaches a different arm letter, a different first sink, or a different R6, and the difference is confirmed at the code. On an R5 item, a disagreement over whether the absent input takes the exit at all (an arm against `diverted` / `unreachable`) is an error, scored like a different arm letter (Langston `1585410883654516827`, added before any draw). Per class, the pre-audit §3.2 rule unchanged: 0 errors, the class stands; 1, patch it and widen that class to 20 (seed `202612242`); any further error at 20, that item class re-runs by another method (Langston's rider: the class, not the whole run).

**How the readers filled, recorded as the fills land (2026-12-23):** each reader so far wrote its answers through a fill script of its own, which hands one answer to every line in a group it judged alike (same catch, same handler, same read), and refers back to an earlier answer as `as <path:line>`. The scripts are kept beside the fills (`ruled/fill/C09_gen.py`, `C09_patch.py`, `C01_fill.py`; C02's was inline and not kept). This is the reader's own reading, compressed; its risk is a group answer applied to a line that differs from its group, and that is the error the draw is there to catch. So the draw scores an `as <path:line>` item against the answer it points to, resolved before scoring, and a drawn item whose group answer does not fit its own line is an error like any other.

**Then:** every filled checklist is compared with its row's RULED record; every difference is counted by direction (the record adds an arm or sink the checklist lacks, or the reverse) and confirmed at the code before any row changes. A third reader then samples the re-run under §3.2.

**The comparison unit, fixed before the comparison runs (2026-12-23).** Before writing this I ran a coarse file-level diff on C09 only (arm letters and sink file names per row) to see whether the two records line up at all. They do not line up at that level, because the record lists the absent input's arms while the checklist lists every item, including upstream throws caught by handlers. So the unit is set here, generically, not from C09's results:
- **Per RULED row, two lists.** (1) **Absent-input arms:** the record's arms (reader A, as amended by the chunk's SETTLED ruling) against the checklist's answers that are about the absent value itself, which are its R5 exits and the ARM answers on its R4a/R4b reads. Arms the checklist found for upstream throws (R1/R2/R3 items) are not in this list; they are counted separately as **checklist-only coverage**, not as differences. (2) **Sinks:** each durable write or decision input the record names against each the checklist names, matched by file and function (a line number off by a few, inside the same statement, is the same sink).
- **A difference** is one arm letter, or one sink, present in one record and absent from the other. Each is counted by direction (record-only, checklist-only) and confirmed at the pin before it changes any row. A record-only sink that sits beyond the checklist's `R4 out-of-function: not enumerated` or past an `UNTRACED beyond` line is counted as record-only and marked **past the checklist's stated reach**, so a reach limit the checklist declared is told apart from a miss it did not declare.
- The comparison runs per chunk after all nine fills are in, one helper at a time, each handed the chunk's input, its fill, its READER_A and SETTLED files, and this paragraph.
