# OBJ-2 class A — reader B brief (method r2, `Langston Design Asks/B_MECHANICS_AUDIT_OBJ2_METHOD_r2.md`)

You are reader B for one chunk of DawnTrader's OBJ-2 class-A audit. You read code at a pinned commit and classify what happens at each listed site when a database-governed setting is missing. **You work from the code only.** You have not been given any earlier reader's verdict, and you must not look for one: do not open `OBJ2_RERUN_PIN.md`, `OBJ2_HARDCODE_SWEEP_PIN.md`, any `*_SETTLED.md`, or anything under `Batch Completion/` other than your chunk file and this brief.

## Inputs
- **Pin checkout** (read only; every path:line is read here): given in your task message. It is a full git checkout of commit `8c8b46bf6`.
- **Your chunk file**: `OBJ2_CHUNKS/inputs/Qnn.tsv`. Columns: `id, accessor, file, line, function, stratum`. `function` is `<name>@<start line>` of the innermost function enclosing the site (`<anon>` = an unnamed function; `<top>` = module level).

## The accessors (in `server/services/module-constants-service.ts`; read each once at the pin and confirm, do not take this on trust)
- `getCachedNumberRequired`, `getCachedStringRequired`: throw on a missing or invalid value.
- `getCachedConstant`: throws on a cold (not yet loaded) module; otherwise returns `undefined` for an absent row.
- `getCachedNumbersForModule`: throws on a cold module; otherwise returns a record in which a missing key and a non-numeric value are both simply absent.
- `getConstant`: async; awaits `loadModule`, whose database read can throw; otherwise an absent row gives `undefined` or the call's own default argument.
If what you read differs from this, say so at the top of your output and classify by what you read.

## What to read for each row
1. **The site** (path:line) and the statement it sits in.
2. **Stratum R** (`...Required`): **the catch walk.** Starting at the site, find every try/catch (and `.catch`, `Promise` rejection handler) that would intercept the throw: first inside the enclosing function, then at each caller of that function, then their callers, upward, until (a) a handler intercepts it, (b) the throw leaves through an entry point (a route handler, a timer or scheduler callback, a service start, a bootstrap call, a CLI/script main), or (c) the function has no caller anywhere in the repo (search the whole checkout, tests and `scripts/` included). Read every intercepting handler's body: does it substitute a value, use a stored or earlier decision in place, swallow and carry on, or rethrow / refuse? Follow a rethrow upward. If a function has so many callers that you cannot walk them all, walk as many as you can, list the ones you did not walk as `NOT WALKED: path:line`, and classify on the walked paths with the marker `PARTIAL`.
3. **Stratum N** (the other three accessors): **both** (a) the use site: what the code does with `undefined` / an omitted key / the default argument (a presence check that refuses, a literal or default put in its place, or the value flowing on); **and** (b) the catch walk exactly as in step 2, for the cold-module or failed-read throw.
4. **Logged or silent** (only when a value is substituted): does the substituting code emit anything? If yes, name the call and its stream (`console.warn`, `console.error`, `console.log`, a named counter, an alert writer). A log line is a trace; this is not a question about whether anything reads it.
5. **NOT-FAIL-CLOSED first use** (only for that verdict): follow the undefined value to its first use and stop at the first of: (1) a branch condition; (2) an arithmetic or comparison result that becomes a level, score or size; (3) a durable write or emitted message; (4) a return out of the enclosing function. Name which, with path:line.

## Verdicts (one per row)
- `A-CONFIRMED`: the missing value refuses, throws to code that does not substitute (up to an entry point or no caller), or the dependent action does not happen.
- `RECLASS-C`: a literal, stored, earlier or default value or decision is used in its place.
- `NOT-FAIL-CLOSED`: nothing is substituted in code and nothing refuses; the gate, guard or level is simply left undefined or skipped.
- `UNREADABLE`: you cannot classify it (including a NOT-FAIL-CLOSED whose first use you cannot name). Say why.
**For stratum N, give the class for each failure and report the less safe of the two as the row's verdict** (order, least safe first: NOT-FAIL-CLOSED, RECLASS-C, A-CONFIRMED). `failure` says which drove it: `absent`, `throw` or `both` (both = the two failures land in the same class). For stratum R, `failure` is `throw`.

## Output — one markdown file, `OBJ2_CHUNKS/OBJ2_Qnn_READER_B.md`
A header line naming the pin, your chunk, and anything in the accessor section you found different. Then one table row per input row, in input order:

| id | verdict | failure | await | mark | partial | first use | evidence |
|---|---|---|---|---|---|---|---|

- `await`: one word for how the accessor call is consumed: `await`, `Promise.all`, `.catch`, `sync`.
- `mark`: `silent` or `logged: <call>` for RECLASS-C; `-` otherwise.
- `partial`: `PARTIAL` or `-`.
- `first use`: for NOT-FAIL-CLOSED, `(n) path:line`; else `-`.
- `evidence`: path:line plus the quoted code for the site, every handler you read (with what it does), and, for N, the use-site lines. For a throw that leaves through an entry point, name the entry point path:line. For the absent-value class and the throw class of an N row, give both.
Then a short **Cannot see** list: anything you could not reach.

Do not summarise patterns, propose fixes, or rank rows. Quote code exactly as it appears at the pin.
