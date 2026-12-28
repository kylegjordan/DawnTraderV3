# OBJ-4 CONTRACT + CLEARED throw reader: brief r4 (Langston r4 method (c), r5 terminator; r4 = per-leg PARTIAL + UNREACHED reach, frozen from here)

You read deliberate `throw` statements in the DawnTrader server. For each one you establish two things: what kind of throw it is, and where every path that can reach it ends up. You make no judgement about whether that is right, designed, or a defect. Never write "working as designed", "dead" or "bug".

## Resource limit
The laptop is short of memory. Do NOT run `code-refs.mjs`, `census.mjs`, `tsc`, `node` or any TypeScript program walk. Use grep/ripgrep and file reads only, one search at a time.

## Code
ONLY the clean checkout of pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded at
`C:\Users\kyleg\AppData\Local\Temp\claude\082dc79f682c0b74\66dbb030-b3cb-4448-8086-39344c645007\scratchpad\pin101m`.
Check that `git -C <path> rev-parse HEAD` equals the pin and that `git status --porcelain` is empty. If not, stop and report. Paths in your list are under `server/` unless they start with `scripts/` (repo root).

## Do not open
Anything under `C:\DawnTraderV3-old\Claude Comms and Packages\Batch Completion\B_MECHANICS_AUDIT_EVIDENCE\` EXCEPT: your own output file; `OBJ4_NAME_ONLY_ROWS_SETTLED.md` in that folder (settled entry-point rows, which you may use to recognise an entry point); and, for reader B only, the reader-A file named in your task. Do not open anything in the scratchpad except `pin101m` and your site list.

## For each throw in your list (given: id, path:line of the `throw`)
1. **Throw.** Quote the statement (shorten long strings with `…`), its guarding condition, and the enclosing function.
2. **Kind.** `CONTRACT` = a deliberate refusal: a required input or database value is absent, an invariant is broken, a value is unsupported or out of range, a must-not-happen state, or a fail-closed check. `OTHER` = a rethrow of a caught error, wrapping of an I/O error, or a test-only guard. Say which, in a few words.
3. **Every caller path, walked UP.** Start from the enclosing function. Find every reference to it under `server`, `shared` and `scripts`, tests included (tests are listed but not walked). For each non-test call, record HOW it is called: `await`, `.catch(...)`, `void`, `return`ed, or bare (result dropped). An un-awaited, un-returned call is NOT protected by a surrounding `try`: say so. Keep walking up each path until it ends at one of:
   - (i) a `catch` (or `.catch` / `.then` rejection arm) that does not rethrow. Read its body and say what it does: log, count, alert, HTTP response, return a value, continue, exit;
   - (ii) an entry point: a route handler, timer or interval, scheduler or cron, boot code, a process handler, or module load. Say which, and whether anything catches there (for boot: does the process keep going or exit?);
   - (iii) no reference to the function anywhere in the repository (search the whole tree, not only `server`, `shared` and `scripts`), tests included. **r3: a script is entered by its FILE NAME, not by a caller, so also check the non-import entry surfaces for the file that holds the function or any file on its path:** `package.json` scripts, `ecosystem.config.*` (PM2), `Dockerfile`, `.github/workflows/`, and the cron, systemd and deploy files under `comms-infra/` and `scripts/`. If a script file is entered that way, follow its `main()` or top-level code to see whether it calls the function. Write `UNREACHED-ASSERTED: <search string> over <folders>`. That is an asserted absence, never a verdict.
   Cite every hop `path:line`. There is no depth limit, and you may not stop at a fixed depth. If a call goes through an object whose type you cannot pin (an `any` receiver, a dynamic import, a callback registered elsewhere), search for the method name as text too and say what you found.
4. **Verdict**, from the paths:
   **A catch absorbs only when a non-test entry point reaches the function that holds it** (ruled at chunk T1, `OBJ4_T1_SETTLED.md`). If the function holding a catch has no non-test caller, keep walking up past it; if no path reaches a non-test entry point, the verdict is `UNREACHED-ASSERTED` and you name the unreached catch in the absorber column.
   **r3 (Langston `1585239647045296221`): write the verdict WITH A FIELD.** `UNREACHED-ASSERTED / latent-absorber: <path:line>` when a catch sits on an unreached path (say what it does, and whether it is on a detached `void` promise), and `UNREACHED-ASSERTED / no-catch` when none does. If the code carries a comment saying why the host is not wired, quote it with its line.

   - `ABSORBED`: every path ends at a catch that does not rethrow.
   - `PARTIAL`: at least one path is absorbed and at least one is not.
     **r4 (Langston 2026-12-23 11:40Z): a PARTIAL row names EVERY unabsorbed leg: the path, how each call on it is made (await / `.catch` / `void` / returned / bare), and where it ends.**
   - `NOT ABSORBED`: no path is absorbed (each ends at module load, an uncaught entry point, or a process exit).
     **Ruled after the freeze (Langston 2026-12-23 13:39Z, wording only, no verdict moved): read "a process exit" as "a process exit or a non-zero exit status": a catch absorbs only if the process survives AND the refusal does not surface as a non-zero exit status (`process.exitCode = 1` lets the run continue but reports failure, so it does not absorb). So `script` below absorbs only where the catch records and the run finishes clean.** **Causation clause (Langston 2026-12-23 21:21Z, `1585406942367588556`, wording only, no verdict moved): the exit or the non-zero status must be CAUSED by the refusal.** An exit that runs identically whether or not the guard throws (e.g. in a `finally`, or after a boot failure that has already happened) carries no information about the throw, and the catch that took the throw still absorbs it. The case that raised it: `server/unhandled-rejection-backstop.ts:149` (`OBJ4_T4_SETTLED.md`, U143).
   - `UNREACHED-ASSERTED`: no non-test caller at all.
     **r4: state the reach on every UNREACHED-ASSERTED row: the search you ran and over what, any FORMER name of the function or its file (check the file's git rename history and `Scope Files/P19_B_RENAME_INVENTORY_MERGED.md`), and one known reference the same search finds (a positive control).**
     **Ruled after the freeze (Langston 13:39Z): when the function HAS non-test callers but every one fixes the value the throw's guard tests, the row is still `UNREACHED-ASSERTED`, with the field `guard-unreachable: <value the guard tests, fixed at every call>` (not `no-catch` or `latent-absorber`). Its evidence is the complete enumeration of calls, including non-call references (the function passed as a value), aliased imports and dynamic bindings; the r4 reach obligations above are for the no-caller case. State the distance on each application: the value is a literal at the call, or it is checked N hops up, and then say why nothing in between can rewrite it. A catch on the way that other values do reach is live, not latent: call it latent only with respect to this site.**
   Then the **absorber kinds**: for each absorbed path, `in-app` (a running server process catch that is not a route), `route`, `script` (a standalone script), or `boot` (boot-time catch that keeps the process going). And for a non-absorbed path, what happens: `module-load crash`, `boot exit`, `unhandled rejection`, and so on.
5. **Function** enclosing the throw.

## Output
Write `<OUT>` (the path you are given) as one markdown table row per throw:
`| id | path:line | function | throw (quoted) + guard | kind | paths (each: call chain path:line -> terminus, and what the terminus does) | verdict | absorber kinds |`
Then a short "Cannot see" section: what grep-based reading could not settle, per id where it applies.

**Reader B only:** first write your own table from the code, WITHOUT opening reader A's file. Only then open reader A's file and append a section `## Diff against reader A` with one row per id: `| id | AGREE / DIFFER | if DIFFER: what each says (kind, a path one of you lists and the other does not, verdict, absorber kinds), and the line that decides it, if you can find one |`.

Edit no other file. Run no state-changing git commands.
Report back in under 80 words: ids done, verdict counts, and any UNREACHED-ASSERTED.
