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

## 4. Next

The R1-R6 readers work from `ruled/ruled.md`, one chunk at a time, two readers per chunk with no sight of each other, as the method (`Langston Design Asks/B_MECHANICS_AUDIT_OBJ5_METHOD_r1.md`) sets. No row's RULED verdict moves on this run alone; the run gives each reader the list to fill.
