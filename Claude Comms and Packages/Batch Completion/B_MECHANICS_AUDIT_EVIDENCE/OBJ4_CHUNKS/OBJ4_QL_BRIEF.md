# OBJ-4 Q-L reader brief: caller completeness (registered before the reader starts)

Pre-registration: `OBJ4_PREREG_AND_REACH.md` §6 (Q-L) and the population line under "Populations" (245 references). The five classes are the ones T4's 396 references were classed by (`OBJ4_T4_SETTLED.md`, "walk -> readers"), copied below word for word in substance.

You are a reader. For each caller reference in your input you answer one question from the code and the settled record. Make no judgement about whether behaviour is right, designed or a defect. Never write "working as designed", "dead" or "bug".

**How the pass is run (stated before it starts):** 245 references are too many for one context. Two readers run one after the other on this same brief, each in a fresh context: references 1-123 in input order (all of T1, then T2 up to the 102nd T2 reference) go to `OBJ4_QL_READER_1.md`; references 124-245 (the rest of T2, then T3, T5, T8) go to `OBJ4_QL_READER_2.md`. Count references as the `- ` lines of the input, top to bottom. Each reference has exactly one reader.

## Resource limit
The laptop is short of memory. Do NOT run `code-refs.mjs`, `census.mjs`, `tsc`, `node` or any TypeScript program walk. Use grep and file reads only, one search at a time.

## Code
Read ONLY the clean checkout of pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded at
`C:\Users\kyleg\AppData\Local\Temp\claude\082dc79f682c0b74\66dbb030-b3cb-4448-8086-39344c645007\scratchpad\pin101m`.
First check that `git -C <path> rev-parse HEAD` equals the pin and that `git status --porcelain` is empty. If either fails, stop and report. Paths in your input are repo-relative.

## What you may open
Under `C:\DawnTraderV3-old\Claude Comms and Packages\Batch Completion\B_MECHANICS_AUDIT_EVIDENCE\OBJ4_CHUNKS\`, only:
- this brief;
- your input file `OBJ4_QL_INPUT.md`;
- the settled record for your chunks, `OBJ4_T1_SETTLED.md`, `OBJ4_T2_SETTLED.md`, `OBJ4_T3_SETTLED.md`, `OBJ4_T5_SETTLED.md`, `OBJ4_T8_SETTLED.md` (the question is coverage by the record, so you get the record);
- your own output file.

Nothing else in that folder or its parent, and nothing in the scratchpad except `pin101m`.

## The input
Each line is one caller reference the compiler walk returned for a settled row's throw-site function, which no reader row and no settled file cites by line:
`- <id> (site <throw site>, function <function>): <path:line of the reference>`.
The settled row for `<id>` is in the chunk file named by the heading the line sits under (`## T2: 202` means `OBJ4_T2_SETTLED.md`).

## The question, for each reference
**What is at this line, and is the path it starts covered by the settled row for that id?** Open the line at the pin and give exactly one class:

- **N** — not a call that can carry the throw: a type position, an interface member, an import or export, or a function stored as a value (a dependency, a callback, an object property) and not called on that line. Quote the line.
- **C** — a call on a path the record covers: the settled row names this path's catch, or names this path as an unabsorbed leg, by line, by function, or through a named chain or set the row defines (T2 rows cite chains through named sets such as `K-pub`, `K-priv`, `K-ohlc`, `K-bal`; a reference inside a set the row names is C). Say which part of the row covers it.
- **S** — an ancestor under a guard-unreachable row: the settled row for this id is `UNREACHED-ASSERTED / guard-unreachable`, and this reference is a caller further up a path whose guard value the row's argument already fixes. Name the row's fixing line.
- **D** — a direct caller of a guard-unreachable function that the row's argument does NOT cover: the row says every caller fixes the guarded value, and this caller passes a value the row's argument does not account for. Quote what it passes.
- **X** — a call on a path the record does not cover: none of the above. For an X, walk the path up to an entry point (route, timer, scheduler, boot, script top level, module load, process handler), cite every hop as `path:line`, name every `try` / `.catch` / rejection arm on it or write `none`, and say how the path ends (caught and logged, HTTP status, exit code, unhandled).

Rules:
1. Classify from the line at the pin, not from the function name. A reference can be a call to a different overload, a shadowing local, or a string.
2. An un-awaited, un-returned call is NOT protected by a surrounding `try`. Say so where it matters for C or X.
3. A reference inside a test file is not in your input; if one is, write `TEST` and move on.
4. If the line holds nothing that refers to the function, write `NO-SITE-THERE` with what the line does hold.
5. When the row's coverage is ambiguous (the row names a chain loosely), give the class you judge and add `AMBIGUOUS: <why>`. Do not resolve it by assuming the record meant to cover it.

## Output
Write `C:\DawnTraderV3-old\Claude Comms and Packages\Batch Completion\B_MECHANICS_AUDIT_EVIDENCE\OBJ4_CHUNKS\<OUT>` (the file name is given in your task). One markdown table row per input reference, in input order:

`| # | id | reference | class | the line at the pin (short quote) | why: the covering part of the row (C), the fixing line (S), what is passed (D), or the full path with catches and ending (X) |`

`#` is the reference's position in the whole input (1-245). Then add:
- a **Totals** line: count per class (N, C, S, D, X, TEST, NO-SITE-THERE), and the AMBIGUOUS count;
- a short **Cannot see** section: what grep-based reading could not settle, per reference where it applies (dynamic dispatch, an `any` receiver, a callback registered elsewhere, a spawned child process).

Edit no other file. Run no state-changing git commands.
Report back in under 80 words: references done, the count per class, and every D and X by `#`.
