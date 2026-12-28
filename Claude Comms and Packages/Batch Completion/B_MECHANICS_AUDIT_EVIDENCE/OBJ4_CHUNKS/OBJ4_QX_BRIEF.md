# OBJ-4 Q-X reader brief: exit legs (registered before the reader starts)

Pre-registration: `OBJ4_PREREG_AND_REACH.md` §6 (Q-X, row unit, row-level scoring, separate columns, causation clause). Langston `1585399406155407371` item 4, `1585406942367588556`, `1585414410954874881`.

You are a claim-only reader. You get thrown errors, the exit kinds the record's wording mentions, and a starting list of sites. You answer one question from the code. You are not shown any verdict. Make no judgement about whether behaviour is right, designed or a defect. Never write "working as designed", "dead" or "bug".

**How the pass is run (stated before it starts):** the 56 rows are too many for one context. Two readers run one after the other on this same brief, each in a fresh context: rows 1-28 in input order (U38 to K18) go to `OBJ4_QX_READER_1.md`, and rows 29-56 (K19 to K50) go to `OBJ4_QX_READER_2.md`. Each row still has exactly one reader.

## Resource limit
The laptop is short of memory. Do NOT run `code-refs.mjs`, `census.mjs`, `tsc`, `node` or any TypeScript program walk. Use grep and file reads only, one search at a time.

## Code
Read ONLY the clean checkout of pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded at
`C:\Users\kyleg\AppData\Local\Temp\claude\082dc79f682c0b74\66dbb030-b3cb-4448-8086-39344c645007\scratchpad\pin101m`.
First check that `git -C <path> rev-parse HEAD` equals the pin and that `git status --porcelain` is empty. If either fails, stop and report. Paths in your input are repo-relative.

## Do not open
Nothing under `C:\DawnTraderV3-old\Claude Comms and Packages\Batch Completion\B_MECHANICS_AUDIT_EVIDENCE\` except:
- this brief;
- your input file `OBJ4_CHUNKS/OBJ4_QX_INPUT.md`;
- your own output file.

Nothing in the scratchpad except `pin101m`.

## Words used below
An **exit leg** is a path from the throw to one of these:
- a **script exit**: a script's top level (`main().catch`, a top-level `await`, a `.then` arm) that ends the run with a non-zero status;
- a **boot exit**: start-up code of the server process that ends the process with a non-zero status;
- a **module-load crash**: the throw runs while a module is being imported, so the import fails;
- an **unhandled rejection**: a promise rejects with no handler, and the process-level handler decides what happens;
- an **exitCode leg**: a catch that sets `process.exitCode` to a non-zero value.

## The question, for each row (given: id, the throw site, its function, the throw, the exit kinds the record's wording mentions, and sites to start from)
**Which exit legs can a throw at this site take, and on each one: does the throw reach the handler with nothing in between that catches it, and does the handler end the run non-zero because of this throw?**

1. **Walk every caller path up from the throw's function to an entry point.** Use every reference under `server`, `shared` and `scripts`; list tests but do not walk them. Record how each call is made: `await`, `.catch(...)`, `void`, returned, or bare (result dropped).
   - An un-awaited, un-returned call is NOT protected by a surrounding `try`. Say so.
   - Inside the throw's own function, a `try` around the throw counts too.
   - Cite every hop as `path:line`. There is no depth limit.
2. **For every path that ends at a script top level, boot code, a module import, a process handler or an exitCode catch**, answer three things:
   - **(a) Nothing in between:** name every `try`, `.catch` or rejection arm on the path, or write `none`. If one takes the throw first, the leg is `INTERCEPTED at path:line`, and say what that catch does.
   - **(b) The handler:** quote the line that ends the run, and its code or status (`process.exit(1)`, `process.exitCode = 1`, a re-thrown import error, and so on). If the handler exits 0 or not at all, say so.
   - **(c) Causation (Langston `1585406942367588556`):** a non-zero status counts only if this throw causes it. One that runs the same whether or not the guard throws carries no information about the throw. Examples are an exit in a `finally`, or an exit after a failure that has already happened. If so, write `NOT CAUSED` and say why.
   - Give each leg one result: `EXITS-NONZERO`, `INTERCEPTED`, `EXITS-ZERO`, or `NOT CAUSED`.
3. **Can the guard fire on this leg?** If every value this leg passes to the throw's guard is fixed so the guard is false (a constant, a literal, a value already checked earlier on the path), write `GUARD-FALSE` with the line that fixes the value. Do not stop there: still give the leg's (a)-(c) result.
4. **The exit kinds and the starting list are a starting point, not the answer.**
   - The exit kinds come from words in the record. A word can name an entry rather than an exit (for example "module load" describing how the code starts). If you find no leg of a named kind, write `no such leg: <kind>` and the search that shows it.
   - For each handed site, say either that it lies on an exit leg (with the leg's result), or why not: `NOT-ON-PATH` (it exists but this throw cannot reach it) or `NO-SITE-THERE` (nothing relevant at that line).
   - Add every exit leg you find yourself that the handed list and kinds do not cover. This extension is the part of the pass no other instrument covers.
5. **Paths that end without exiting.** For completeness, name the other entry points the throw reaches (route, timer, scheduler, in-app caller) and the catch that takes it there, in one short list. If no path reaches a non-test caller at all, write `UNREACHED` with the search you ran, over which folders, and one known reference the same search finds as a positive control.

## Output
Write `C:\DawnTraderV3-old\Claude Comms and Packages\Batch Completion\B_MECHANICS_AUDIT_EVIDENCE\OBJ4_CHUNKS\<OUT>` (the file name is given in your task). Use one markdown table row per input row, in input order:

`| id | site | handed kinds and sites, confirmed (each leg: entry, path, (a), (b), (c), result) | handed kinds and sites, not confirmed (each: no such leg / NOT-ON-PATH / NO-SITE-THERE / INTERCEPTED, and why) | exit legs you derived yourself, not handed (each leg: entry, path, (a), (b), (c), result) | GUARD-FALSE legs, each with its line | other entry points reached, and the catch there, or UNREACHED with its search |`

Keep the derived legs in their own column, never merged with the confirmed ones.

Then add a short "Cannot see" section: what grep-based reading could not settle, per id where it applies (dynamic dispatch, an `any` receiver, a spawned child process whose exit status a parent reads, a callback registered elsewhere).

Edit no other file. Run no state-changing git commands.
Report back in under 80 words: rows done, and the number of legs found per result (EXITS-NONZERO, INTERCEPTED, EXITS-ZERO, NOT CAUSED, GUARD-FALSE).
