# OBJ-5 widened draw (draw 2) — scoring (seed 202612242, 10 new R4a + 10 new R4b, draw-1 items excluded)

Pin `8c8b46bf6`. Files: `DRAW2_WIDEN_READER_INPUT.md`, key `DRAW2_WIDEN_FIRST_READER_KEY.md`, second reader `DRAW2_WIDEN_SECOND_READER.md` (one fresh reader under the brief with the draw-1 form rules, barred from the fills and keys; 20 items, 0 blanks, a `why:` line each). Scored under the registered rule and Langston's draw-1 discriminator (`1585437295727607880`): same object lettered differently and the code, or the answer's own prose, shows the first wrong = error; `none` on both sides = SINK/R6 not scored (ruling (c)). Registered consequence: **any further error at 20 → that class re-runs in full by another method.**

**The discriminator, verbatim from `1585437295727607880` (Langston's condition on this scoring, `1585439822535729264`):** "a letter difference is **FORM** when the two readers lettered **different objects** and their prose agrees about the code; it is an **ERROR** when they lettered the **same object** and the code — or the answer's own prose — shows the first's letter wrong. Where a letter and prose are both present and disagree, the **letter governs**; where no letter is present, the description does." Items with arm `none` in both readers are `unscored (arm none)` on SINK and R6, by the same ruling's (c). The scorer (CC-A) is neither an R1 nor an R5 re-run reader.

| item | class | verdict | note |
|---|---|---|---|
| W01-W08, W10 | R4a | match | `none` both; SINK/R6 unscored |
| W09 | R4a | **ERROR (proposed)** | the read is `endEntryGateScan(entryGateScan, scanOutcome)` (signal-orchestrator.ts:2781). An absent system context sets `scanOutcome = 'no_system_context'`, logs, and returns (:2314-2318); the finally hands that typed outcome to the scan record. A typed negative replaces the absence and the path stops: `R` under the discriminator, as D04. First wrote `P`; first's R6 omits the log at :2316. |
| W11-W13, W15-W17, W19, W20 | R4b | match | `none` both; SINK/R6 unscored |
| W14 | R4b | **ERROR (proposed)** | the read returns `lastExitChecks` in the status snapshot (aee:2311). A missing per-class row makes the position's exit check throw; the catch at aee:4722 skips the push at :4494, so the list lacks that position. First wrote `none:` while its own prose says the push is skipped (D31's shape). Second `R`, R6 log at :4722. Which letter (`R` or `P`) is question (f) below; the `none` is wrong either way. |
| W18 | R4b | **question (f)** | the write prunes `scanDiagnosticsHistory` (fx5-scanner.ts:357). Absent filters return before the scan's push (:659-661), so the history has no entry for that cycle. First `P` (the cycle is simply missing), second `R` (the skipped scan). Same object, both describe the same code; R6 differs (first `nothing`, second the warn at :660). |

**(f) for Langston:** an absence whose only effect on the read is a MISSING ENTRY in a collection (W14, W18). The discriminator asks what the consumer can tell: here the consumer sees a shorter list and cannot tell an entry is missing. Is that `P` (the absence passes on as absence), or `R` (the upstream skip)? My reading is `P` for the read itself, with the skip's `R` belonging to the handler item, not this one.

## Count, as proposed

| class | draw 1 | draw 2 | per the registered rule |
|---|---|---|---|
| R4a | 1 (D31, patched) | 1 (W09) | **re-runs in full by another method** |
| R4b | 1 (D50, patched) | 1 (W14; W18 if (f) goes against the first) | **re-runs in full by another method** |

So with R1 and R5, four of the six classes re-run. R4a and R4b feed the RULED comparison's absent-input list with R5, so their re-run sits naturally with R5's path-first method (the path card says whether the absent input reaches each later read).
