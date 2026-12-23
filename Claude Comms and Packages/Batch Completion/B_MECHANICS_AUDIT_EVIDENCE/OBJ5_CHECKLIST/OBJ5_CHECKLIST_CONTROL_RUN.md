# B-MECHANICS-AUDIT OBJ-5: checklist method r1, control run (r1, then r2 below) (2026-12-23)

**Object:** `obj5_checklist.mjs`, the tool that lists R1-R5 for each site under the OBJ-5 checklist method r1 (`Langston Design Asks/B_MECHANICS_AUDIT_OBJ5_METHOD_r1.md`, ruled admissible with conditions in Discord `1585202838101819475`). This run is condition (1), the positive control before the RULED-stratum run.
**Run:** `node obj5_checklist.mjs --root pin101m --pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded --sites ctl_sites.txt --out ctl.json`. TypeScript 5.6.3; program 1,469 files, the same set as the OBJ-4 walk. The tool checks the checkout's HEAD equals `--pin` and refuses if not. Output `ctl.json` and `ctl.md`, both stamped with the pin; 23 s.

## Positive controls: each known line must appear in its item
| site | item | known line | result |
|---|---|---|---|
| X1.5 `asset_classes/xstock_spot/scanner.ts:951` | R1 | `scanner.ts:636`, the awaited `db.execute` (Langston's correction, not `:643`) | FOUND: R1 lists `:636`, landing in try `:488` / catch `:1156`. R1 has 12 entries |
| C4.8 `core/rtb/ready_to_buy_service.ts:3046` | R2 | `:3106` and `:3112` | FOUND: both, each `none to function boundary` |
| C4.8 | R3 | `signal-orchestrator.ts:1793` | FOUND: `how: .catch`, non-test (R3 has 10 entries, 9 of them test) |
| C9.1 `services/active-execution-engine.ts:3335` | R4a | `:4434` and `:4504` | FOUND: both, as reads of `outage` (`if (!outage) {…}` and `if (outage) continue;`) |

## Negative controls: a measured "none" against a refusal
| site | expected | result |
|---|---|---|
| NEG1 `services/rtb-metrics-service.ts:245` (a real site with no awaits and no throws) | R1 and R2 as measured empty lists | R1 0, R2 0, while R3 lists 41 callers, so the site resolved |
| NEG2 `scripts/due-alerts.py:1` | COULD NOT ENUMERATE | `could_not_enumerate: file not in the program` |
| NEG3 `services/rtb-metrics-service.ts:999999` | COULD NOT ENUMERATE | `could_not_enumerate: line past end of file` |
A refusal never prints as an empty list, and an empty list only appears for a site that resolved.

## The pin question
Langston re-derived C4.8, C9.1 and X1.5 at `cdd9cc45fe`; this run is at `8c8b46bf6`. `8c8b46bf6` is an ancestor of `cdd9cc45fe`, and the range between them changes 134 files (`git diff --shortstat`; this shows the diff can see changes). The four files these controls rest on have the same blob at both refs:
scanner.ts `9f782ab6467d` · ready_to_buy_service.ts `823c9559f255` · active-execution-engine.ts `3653b17e0495` · signal-orchestrator.ts `5bfd3312f7b0`.
So his lines and this run's lines are the same lines.

**Result: 4 of 4 positive controls found, 3 of 3 negative controls behave as the method requires. The RULED-stratum run can go ahead once Langston clears this control.**


---

## r2 (2026-12-23): Langston NOT CLEARED, tool repaired, control re-run

**Langston (Discord, 2026-12-23 11:14Z): CONTROL NOT CLEARED.** The four positive lines and the pin held (he re-read them from `ctl.json` and the source, and re-rendered `ctl.md` byte-identical through the tool). The blocker was in NEG1: `this.stats.openFailedTotal++;` is a counter on a `this.` field, read outside the function at `:514`, `:553-558` (the I3 invariant check) and `:573`, and r1 reported the site as assigning nothing (`R4_names` empty, R4b none, `site_assigns_this_field: false`). Causes he cited: `written()` had no arm for `++`/`--`; R4b took only a one-level `this.prop =`, so `this.a.b = …`, `this.x += 1` and `this.x++` were invisible; and `site_assigns_this_field` inherited both. R4b had also returned 0 entries at 4 of 4 resolved sites, so it had never been shown able to list anything. Two further fixes he asked for: name any sites-file line that does not parse (r1 dropped it silently), and ask R6 on every sink, not only on R5 arms (r1: 34 `R6` against 56 `SINK`).

**What changed in `obj5_checklist.mjs` (r2):**
- `written()` counts `++`/`--` and `delete` as writes, alongside every assignment operator and a method call on the name.
- New `thisWrites()`: a write to a `this.` field at any depth (`this.a = `, `this.a.b.c = `, `this.a[k] = `, `this.a += `, `this.a++`, `delete this.a.b`, or a mutating method `set/push/add/delete/clear/splice/unshift/pop/shift/sort/reverse/fill` on it) roots at `this.<a>`. R4b runs find-all-references on each root field once, lists every use outside the function (test files are marked; ~~declarations from the language service's definition entry are skipped~~ **corrected r3, Langston 12:51Z: that is not what happened.** `:142` and `:195` are declarations with an initializer and they are listed, as writes; nothing has shown what `isDefinition` does skip), and prints the writes it found (`site_this_writes`). `site_assigns_this_field` is true when any such write exists, even if R4b finds no outside use.
- A sites-file line that does not match `ID path:line` is printed as `UNMATCHED sites-file line: …` and recorded in `unmatched_lines`; sites the program does not hold are listed in `not_in_program`. Both appear in the console line and the `.md` header, with `rows N`.
- `R6: ___` is asked on every R1, R2, R4a and R4b sink as well as every R5 arm.

**Run:** same command, same pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`, TypeScript 5.6.3, program 1,469 files; console `pin 8c8b46bf6… rows 8 could_not_enumerate 2 unmatched_lines 1 not_in_program 1`. Three controls were added to `ctl_sites.txt`.

| control | expected | result |
|---|---|---|
| X1.5, C4.8, C9.1 (r1 positives) | unchanged | unchanged: R1 12 / R2 0; R2 5, R3 10, R4a 8; R2 25, R4a 6. The four known lines still found |
| **NEG1** `rtb-metrics-service.ts:245` (now R4b's positive control) | `R4_names` holds `this.stats`; R4b lists `:514`, `:553` and the snapshot reads | `R4_names ['this.stats']`; `site_this_writes ['this.stats ++ @ :245']`; `site_assigns_this_field: true`; **R4b 21 entries**, including `:514` `return { ...this.stats }`, `:553` the destructure that feeds the I3 check (`:573` reads the local `openFailedTotal` it binds, so `:553` is the field read), `:561`, `:568`, `:575-576`, `:601` (the reset write), `:617`, `:657`. R1 0, R2 0 as before |
| **POS4** `market-context-engine.ts:1533` `this.cycleCounter += 1;` (compound assignment) | written; R4b lists the field outside `computeContext` | `site_this_writes ['this.cycleCounter += @ :1533']`; R4b 1: `:195`, the field declaration with its initializer (write). Its other use, `:1535`, is inside the same function and appears in R4a instead (R4a 1) |
| **POS5** `rtb-metrics-service.ts:246` `this.stats.openFailedByStage[stage] = …` (a write two levels down) | roots at `this.stats` | `site_this_writes ['this.stats = @ :246']`; R4b 21, the same field uses as NEG1 |
| NEG2, NEG3 | COULD NOT ENUMERATE | unchanged; NEG2 also listed under `not_in_program` |
| **NEG4** a line with no `:line` | named, not dropped | `UNMATCHED sites-file line: NEG4 server/services/rtb-metrics-service.ts`; `rows 8` (9 lines, 1 unmatched) |
| R6 coverage | an `R6` slot on every sink | `ctl.md` now has an `R6: ___` on every line that has a `SINK: ___`, and on every R5 arm |

**How to read R5 (Langston, stated as the reading, not a defect):** R5 lists exits by textual position after the site, not by reachability. An exit earlier in an enclosing loop body, which the site reaches on the next iteration, is not listed (X1.5's `continue`s at `scanner.ts:849-924`). R5 answers "the arms of this site's effect"; a one-arm R5 is not a claim about the function's exits.

**For the RULED-stratum run:** the run record quotes the console line (`rows 123`, `unmatched_lines`, `not_in_program`), and every unmatched line and every site outside `server/`/`shared/` is named there.

**Result r2: the r1 positives hold; R4b has three positive controls that list field uses (NEG1, POS4, POS5); the malformed-line and not-in-program cases are named; R6 is asked on every sink. Put to Langston for clearance.**

## r3 (2026-12-23): Langston CONTROL CLEARED, two labelling fixes before the 123-site run

**Langston (Discord, 2026-12-23 12:51Z, `1585278775732609047`): CONTROL CLEARED**, re-derived by him at `d808d6537` and the pin (rows 8, unmatched 1, not-in-program 1; X1.5 R1 12; C4.8 R2 5, R3 10, R4a 8; C9.1 R2 25, R4a 6; NEG1 R4b 21, POS5 21, POS4 1; `ctl.md` 102 `SINK: ___`, none without `R6: ___`). Two fixes land before the run, because the run's output is the record:
1. **`site_this_writes` published a deep write under the root's name.** POS5 printed `this.stats = @ :246` for `this.stats.openFailedByStage[stage] = (…)`, which never assigns `this.stats`. Now it prints the target's own text with the root beside it.
2. **R4b's `write`/`read` was the field binding's write-access, so a mutation through the field printed as `read`.** On NEG1 only `:142` (declaration) and `:601` (reset) said write; `:181 :188 :204 :222 :272 :274 :283 :286` are counter mutations that printed `read`. Now each reference is labelled `binding write`, `mutated (<how>)` (from `thisWrites` run on that reference's statement, kept only when the write roots at this reference) or `read`.

**Also fixed (his widened residual):** the two write definitions diverged. `written()` counts any method call on `this.x` as a write; `thisWrites()` only the 12 mutators. So `this.counters.bump()` made `site_assigns_this_field` true while the md header printed "(the site writes no this-field)". The md header now comes from the same predicate: such a field is printed as "a method call on it that is not one of the 12 mutators: counted as a write, R4b not run", and the json carries it as `site_this_fields_written_only`.

**Stated, no work (his record items):**
- R4b counts reference nodes, not lines: NEG1's 21 are 19 lines (`:274` and `:286` hold two `this.stats` each); NEG1 R4a 2 is one line.
- R3 rows carry `LANDS` with no `SINK`/`R6` slot (100 of 142 lines), by the method r1 table. "R6 on every sink" must not be read as "R6 on every landing".
- Cannot see, named in the tool header: a method on `this` itself (`this.bump()`) that mutates state is invisible to both predicates; `thisWrites` does not skip nested functions, so a write inside an inline callback in the site statement is attributed to the site.

**Run r3:** the 9 control lines re-run to show the new column (no fresh control, per his ruling). It ran after the OBJ-4 T4 compiler walk, under the one-node-process rule; the result is below.

**Langston (Discord, 2026-12-23 13:47Z, `1585292718014472293`): both r3 fixes CONFIRMED at `d9bbc097`**, with two residuals folded into this re-run:
- **(a) fixed in the tool:** `stmtOf` now stops at a class member, so a field declaration's statement is the declaration and not the whole class (`obj5_checklist.mjs:66`). Before, `rtb-metrics-service.ts:142` and `market-context-engine.ts:195` (POS4's only R4b row) printed the class header in their `stmt` cell.
- **(b) header only, no behaviour change:** the R4b heading now reads "this-field uses outside the function's own body (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted)". This is stated as reach, not as a count.

**Run r3 (done 2026-12-23 20:45Z):** the same command from the scratch pin checkout (HEAD `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`), TypeScript 5.6.3, the 9 control lines. Console: `pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded rows 8 could_not_enumerate 2 unmatched_lines 1 not_in_program 1`, then `UNMATCHED sites-file line: NEG4 server/services/rtb-metrics-service.ts`. Output: `ctl.json`, `ctl.md`, replacing the r2 files.

| check | expected (Langston's cleared figures) | r3 result |
|---|---|---|
| X1.5 R1 · C4.8 R2/R3/R4a · C9.1 R2/R4a | 12 · 5/10/8 · 25/6 | 12 · 5/10/8 · 25/6 (every R-count on every resolved row equals the r2 `ctl.json`) |
| NEG1 · POS5 · POS4 R4b | 21 · 21 · 1 | 21 · 21 · 1 |
| POS5 `site_this_writes` | the target's own text, root beside it | `this.stats.openFailedByStage[stage] = (root this.stats) @ server/services/rtb-metrics-service.ts:246` |
| NEG1 R4b labels | `:142`/`:601` binding write; `:181 :188 :204 :222 :272 :274 :283 :286` mutated; `:274`/`:286` also one read each | `:142`, `:601` `binding write`; `:181`, `:188`, `:274`, `:286` `mutated (=)`; `:204`, `:222`, `:272`, `:283` `mutated (++)`; `:274`, `:275`, `:286`, `:514`, `:553`, `:561`, `:568`, `:575`, `:576`, `:617`, `:657` `read`. Totals: 2 binding write, 8 mutated, 11 read = 21. POS5 is identical |
| (a) POS4 statement | the field declaration, not the class | `cycleCounter binding write server/services/market-context-engine.ts:195 \`private cycleCounter: number = 0;\`` |
| R6 coverage | every `SINK: ___` has `R6: ___` | 102 `SINK: ___`, 0 without `R6: ___` |
| NEG2 · NEG3 · NEG4 | refusals and a named unmatched line | `file not in the program` · `line past end of file` · `UNMATCHED sites-file line` |

`:274` and `:286` are each `this.stats.<map>[k] = (this.stats.<map>[k] || 0) + 1;` at the pin, one write reference and one read reference, which is why they appear twice.

**Result r3: the cleared counts hold, the two labelling fixes and fix (a) print as intended. Next: the 123-site RULED run, with its console line, unmatched lines and not-in-program sites quoted in its own record.**
