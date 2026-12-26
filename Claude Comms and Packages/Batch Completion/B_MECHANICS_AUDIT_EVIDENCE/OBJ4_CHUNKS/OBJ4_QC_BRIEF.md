# OBJ-4 Q-C reader brief: catch disposition (registered before the reader starts)

Pre-registration: `OBJ4_PREREG_AND_REACH.md` §6 (Q-C, row unit, row-level scoring, separate columns, extension leg). Langston `1585399406155407371` item 4, `1585414410954874881`.

You are a claim-only reader. You get thrown errors and a starting list of catch sites, and you answer one question from the code. You are not shown any verdict. Make no judgement about whether behaviour is right, designed or a defect. Never write "working as designed", "dead" or "bug".

**How the pass is run (stated before it starts):** the 71 rows are too many for one context. Two readers run one after the other on this same brief, each in a fresh context: rows 1-36 in input order go to `OBJ4_QC_READER_1.md`, and rows 37-71 go to `OBJ4_QC_READER_2.md`. Each row still has exactly one reader.

## Resource limit
The laptop is short of memory. Do NOT run `code-refs.mjs`, `census.mjs`, `tsc`, `node` or any TypeScript program walk. Use grep and file reads only, one search at a time.

## Code
Read ONLY the clean checkout of pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded at
`C:\Users\kyleg\AppData\Local\Temp\claude\082dc79f682c0b74\66dbb030-b3cb-4448-8086-39344c645007\scratchpad\pin101m`.
First check that `git -C <path> rev-parse HEAD` equals the pin and that `git status --porcelain` is empty. If either fails, stop and report. Paths in your input are repo-relative.

## Do not open
Nothing under `C:\DawnTraderV3-old\Claude Comms and Packages\Batch Completion\B_MECHANICS_AUDIT_EVIDENCE\` except:
- this brief;
- your input file `OBJ4_CHUNKS/OBJ4_QC_INPUT.md`;
- your own output file.

Nothing in the scratchpad except `pin101m`.

## The question, for each row (given: id, the throw site, its function, the throw, and catch sites to start from)
**Which catches can a throw at this site reach, and what does each do with the error?**

1. **Walk every caller path up from the throw's function**, as far as needed. Use every reference under `server`, `shared` and `scripts`; list tests but do not walk them. Record how each call is made: `await`, `.catch(...)`, `void`, returned, or bare (result dropped).
   - An un-awaited, un-returned call is NOT protected by a surrounding `try`. Say so.
   - Inside the throw's own function, a `try` around the throw counts too.
   - Cite every hop as `path:line`. There is no depth limit.
2. **For every catch, or `.catch` / `.then` rejection arm, that the throw can reach first on some path**, give its disposition. Use exactly one of these words:
   - `ABSORBS`: the error stops here. The catch logs, counts, records, alerts, responds, returns a value or continues. The process survives, and the refusal causes no non-zero exit status.
   - `RETHROWS`: rethrows the same error.
   - `WRAPS`: throws a new error built from it.
   - `EXIT-NONZERO`: calls `process.exit` with a non-zero code, caused by this error.
   - `EXITCODE`: sets `process.exitCode` to a non-zero value, caused by this error. The run continues but reports failure, so this does not absorb.

   **Causation clause (Langston `1585406942367588556`):** an exit or non-zero status counts only if the refusal causes it. One that runs identically whether or not the guard throws carries no information about the throw. Examples are an exit in a `finally`, or an exit after a boot failure that has already happened. In that case the catch that took the throw still `ABSORBS`; say why.
   For `RETHROWS` and `WRAPS`, keep walking up to the next catch and give that one's disposition too.
3. **The starting list is a starting point, not the answer.**
   - For each handed site, say either that it is a catch a throw at this row's site can reach (with its disposition), or why not: `NOT-ON-PATH` (it exists but this throw cannot reach it) or `NO-CATCH-THERE` (no catch at that line).
   - Add every catch you find yourself that is not in the handed list. This extension is the part of the pass no other instrument covers.
4. **Entry points.** If a path reaches an entry point with no catch, name it: a route, timer, scheduler, boot code, process handler, module load, or a script's top level. Say what happens there.
   - If no path reaches a non-test caller at all, write `UNREACHED` with the search you ran, over which folders, and one known reference the same search finds as a positive control.

## Output
Write `C:\DawnTraderV3-old\Claude Comms and Packages\Batch Completion\B_MECHANICS_AUDIT_EVIDENCE\OBJ4_CHUNKS\<OUT>` (the file name is given in your task). Use one markdown table row per input row, in input order:

`| id | site | handed sites, confirmed (each: path:line DISPOSITION, and the path to it) | handed sites, not intercepting (each: path:line NOT-ON-PATH or NO-CATCH-THERE, and why) | sites you derived yourself, not handed (each: path:line DISPOSITION, and the path to it) | entry points reached with no catch, or UNREACHED with its search |`

Keep the derived sites in their own column, never merged with the confirmed ones.

Then add a short "Cannot see" section: what grep-based reading could not settle, per id where it applies (dynamic dispatch, an `any` receiver, a callback registered elsewhere).

Edit no other file. Run no state-changing git commands.
Report back in under 80 words: rows done, total handed sites confirmed, not intercepting, and derived.
