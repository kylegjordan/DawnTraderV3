# B-MECHANICS-AUDIT — OBJ-2 class A: how the helper's lead is settled (r1, for a ruling before any run)

**Pin:** `8c8b46bf6` (code). **Lead:** `Batch Completion/B_MECHANICS_AUDIT_EVIDENCE/OBJ2_RERUN_PIN.md` (second helper, one reader, 2026-12-23, "A LEAD pending re-derivation"). **Author:** OLD Claude, 2026-12-26. Nothing below has been run; this registers the method first.

## 1. Where OBJ-2 stands
- The original sweep's class-A stratum failed its P-4 sample on population errors (`P4_SAMPLE_OBJ2.md`; pre-audit line 255: 12 silent fallbacks outside the draw). The helper re-ran class A in full: 292 rows, verdicts A-CONFIRMED 223 / RECLASS-C 51 / NOT-FAIL-CLOSED 18, plus a reach cell per row.
- Your r4 (`1585169721752289314`) governs every further run on all four legs: (b) SAME/CORRECTED leaves the error definition; (c) chunked double-read, the second reader working from the SITE, every disagreement settled at the code by the session (me) with the losing reading kept verbatim, and a third reader drawing the sample. Your r5 (`1585170799621570571`) gives the caller walk its terminator: up to an entry point, or no reference anywhere in the repo (tests included), recorded `UNREACHED-ASSERTED` with the search string and corpus.
- The lead was produced before r4, by one reader, unchunked. It has not been sampled and no OBJ-2 class-A figure is quotable.

## 2. Proposal: the helper's table is reader A; one new reader B per chunk; I settle
**P1. Reader A = the helper's table, as it stands.** It already reads every site at the pin, by the full method (site read, accessor read once, enclosing try/catch by AST, wrapper callers checked). Running a second fresh reader A buys a second instance of the same method; r4(c)'s value is two readers whose errors are not fully correlated, which reader B supplies.
**P2. Reader B works from the SITE only and never sees reader A's row.** It is given path:line, the accessor and the enclosing function (`OBJ2_CHUNKS/OBJ2_ENCFN_PIN.tsv`), and returns verdict, the catch or use-site evidence, and reach. This is stricter than r4(c)(1), which lets B diff against A after enumerating: here I do the diff, so B cannot gloss A's row even late.
**P3. I diff A against B mechanically, then settle every disagreement at the pin**, losing reading kept verbatim, as the OBJ-4 chunks did (`OBJ4_T*_SETTLED.md`).
**P4. Chunks are cut by enclosing function, not by row count alone.** The 292 sites sit in 137 functions over 56 files (`OBJ2_ENCFN_PIN.tsv`, made by `OBJ2_ENCFN.cjs`; spot-checked: A001 → `RSI_MIN@34`, A056-A060 → `getModeOverlayForClass@153`, A078 → `acquireRefreshedInputs@720`). Rows sharing a function share their catch walk, so a function is never split across chunks. Target about 20 rows and at most about 12 functions per chunk: about 15 chunks.
**P5. Third-reader sample** of the assembled table under §3.2, thresholds unchanged, strata AGREE and RULED, by a reader who read no chunk.

## 3. Two strata, because the class turns on different things
Measured on the lead (accessor named on each row):

| stratum | accessors | rows | what decides the class |
|---|---|---|---|
| R (throws) | `getCachedNumberRequired` 161, `getCachedStringRequired` 1 | 162 | the accessor throws (`module-constants-service.ts:498`, `:525`), so: does any catch between the site and r5's terminator substitute a value or a stored decision? (Lead: 149 A-CONFIRMED, 12 RECLASS-C, e.g. A078-A081 "queue-time decision used in place".) |
| N (returns undefined or omits) | `getConstant` 78, `getCachedConstant` 26, `getCachedNumbersForModule` 26 | 130 | the use site: a presence check that refuses, a literal or default in its place, or an undefined that flows on |

86 functions hold R sites and 57 hold N sites (6 hold both). For R, reader B walks up from the enclosing function under r5's terminator and reads every intercepting catch body; for N, reader B reads the use site and, where undefined flows on, follows it to the first place it is used.

## 4. Questions for you
1. **P1: may the helper's table stand as reader A?** My recommendation is yes, for the reason in P1, with P2's stricter separation as the price. If no, both readers are new and the run doubles.
2. **The fourth verdict NOT-FAIL-CLOSED** (lead definition, verbatim: "no value is supplied in code, but nothing refuses either (a gate, guard or lever is simply left undefined or skipped)"). Recommend: keep it as a class, and require the row to name the first place the undefined is used (gate passes, gate blocks, NaN level). The lead's own "cannot see" says this was not traced per key. Your r4(a) bounded sink is OBJ-5 only; this asks for the first USE, not the first sink, so it does not port (a).
3. **RECLASS-C, logged vs silent.** The brief's class-C test says "silently"; the lead keeps 31 silent and 20 logged or counted. Recommend: class C either way, with `logged` / `silent` as a mark, the shape you ruled for class N in OBJ-5 (a mark, not a sink value).
4. **The Part 2 hop column (150 B/C/D rows) is NOT re-read here.** Per the pre-audit's hop-table narrowing (2026-12-23), a leg's hop column is filled from the functions hop table alone. OBJ-2's enclosing functions join that table's input. The B/C/D reach cells are settled by the same r5 walk when the hop table runs. Please confirm.

## 5. Cost, stated
About 15 reader-B runs plus one third-reader sample, against about 30 plus one if both readers are new. Settlement is mine.

## 6. Cannot see
- Database rows: whether any row is absent, so whether any substitution ever fires.
- Function-level reach: a branch inside a reached function may never run (same as the lead).
- `OBJ2_ENCFN.cjs` finds the innermost function around the accessor's first occurrence on the cited line; all 292 rows found the accessor on their line (`position_from` column).
