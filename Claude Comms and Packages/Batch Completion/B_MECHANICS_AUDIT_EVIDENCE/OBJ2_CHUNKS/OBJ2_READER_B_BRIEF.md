# OBJ-2 class A — reader brief (method r4 + amendment 1, `Langston Design Asks/B_MECHANICS_AUDIT_OBJ2_METHOD_r4.md`)

You are one reader for one chunk of DawnTrader's OBJ-2 class-A audit. You read code at a pinned commit and classify what happens at each listed site when a database-governed setting is missing. **You work from the code only.** You have not been given any other reader's verdict, and you must not look for one: do not open `OBJ2_RERUN_PIN.md`, `OBJ2_HARDCODE_SWEEP_PIN.md`, any `OBJ2_Q*` file other than your own output, or anything under `Batch Completion/` or `Langston Design Asks/` other than your chunk file and this brief.

## Inputs
- **Pin checkout** (read only; every path:line is read here): given in your task message. A full git checkout of commit `8c8b46bf6`.
- **Your chunk file**: `OBJ2_CHUNKS/inputs/Qnn.tsv`. Columns: `id, accessor, file, line, function, stratum`. `function` is `<name>@<start line>` of the innermost function enclosing the site (`<anon>` = unnamed; `<top>` = module level).

## How a setting is resolved (`server/services/module-constants-service.ts`; read it once at the pin and confirm, do not take this on trust)
- Rows carry four dimensions: exchange, asset class, strategy, regime; each is a concrete value or `*`. A lookup passes a key; `scoreRowForKey` rejects a row whose concrete value differs from the key and otherwise scores it; **the most specific matching row wins.** So a missing per-class (or per-strategy, per-regime) row does not return nothing: it resolves a broader row, down to `(*,*,*,*)`, if one exists.
- `getCachedConstant`: throws on a cold (not yet loaded) module; otherwise returns the best row's value, or `undefined` if no row matches at any specificity.
- `getCachedNumberRequired`, `getCachedStringRequired`: call `getCachedConstant`, so they **also throw on a cold module**; and throw when no row matches at any specificity or the value has the wrong type.
- `getCachedNumbersForModule`: throws on a cold module; otherwise returns a record where a missing key and a non-numeric value are both simply absent.
- `getModuleConstants`: async; awaits `loadModule` (its database read can throw); returns a record of the best row per constant, so a constant with no matching row is simply absent from the record.
- `getCachedModuleRowsForAssetClass`: throws on a cold module; otherwise returns only rows whose asset class equals the argument exactly (no wildcard resolution), so a missing row is simply not in the list.
- `getConstant`: async; awaits `loadModule` (can throw); returns the best row's value or `undefined`. **It has no default parameter.** A `??` or `||` default written at the call site is a substitution at the site, not accessor behaviour.
- Stratum `D` rows read the table **directly** with their own SQL or query builder, bypassing the service: read what the code does when the query returns zero rows, a row with an unusable value, or more than one row, and when the query throws. For a `<top>` row (an exported SQL string), find every place that string is executed and read each one.
- Stratum `DS` rows are the same kind of direct read inside a **scheduled script** (run unattended by cron, or spawned by a cron-run script; the invocation is recorded in `OBJ2_CHUNKS/OBJ2_D_CENSUS.txt`). The script's `main` is the entry point. There is no operator at the keyboard, so for each failure say what the run does: refuses and exits non-zero (and whether anything raises an alert or writes a durable record of it), carries on with a default or earlier value, or carries on skipping the step. A process exit is an entry point, not a handler.
If what you read differs from this, say so at the top of your output and classify by what you read.

## What to read for each row
1. **The site** and the statement it sits in.
2. **The failures that apply**, each read separately:
   - `absent`: no row matches at any specificity (or, for a record or list, the key is missing): what does the use site do (refuse, substitute a literal or default, or let the undefined flow on)?
   - `throw`: cold module, failed database read, or a Required accessor's own throw: **the catch walk.** Starting at the site, find every try/catch, `.catch` or rejection handler that would intercept it: inside the enclosing function, then at each caller, then their callers, upward, until (a) a handler intercepts it, (b) it leaves through an entry point (a route handler, a timer or scheduler callback, a service start, a bootstrap call, a script main), or (c) the function has no caller anywhere in the repo (search the whole checkout, tests and `scripts/` included). Read every intercepting handler's body: does it substitute a value, use a stored or earlier decision in place, swallow and carry on, or rethrow or refuse? Follow a rethrow upward. If there are too many callers to walk, walk what you can, list the rest as `NOT WALKED: path:line`, and mark the row `PARTIAL`.
   - `wildcard`: the key passed has at least one concrete dimension, so a missing specific row would resolve a broader one. Record the key's concrete dimensions. Then look up that module and constant in **`OBJ2_CHUNKS/OBJ2_LIVE_KEYS.csv`** — the key columns (no values) of all 1,092 rows of the live table, read 2026-12-26 15:05Z — and list every live row that would match the key (each dimension `*` or equal). The seed migrations under `drizzle/` are a lower bound only (rows are also written after seeding); you may cite them as corroboration. Then classify, and **say which kind**: **`w1`** — a row exactly at the key's specificity exists AND a broader one exists, so losing the specific row silently resolves a different stored value: this is a RECLASS-C under the **`absent`** failure (write `absent=C (w1)`), unless the code checks that an explicit row exists (for example `hasExplicitAssetClassRow`, `countModuleRowsByAssetClass`). **`w2`** — only broader rows exist, so the broader row is today's setting for this key; deleting it leaves nothing to match and the reader throws or returns undefined like any absent row, so **w2 is NOT a substitution: classify the row on its other failures, and record the dimension resolution drops** — `w2: asset class dropped` (a configuration line: crypto and xStock share this setting) or `w2: strategy/regime/exchange dropped, class matches` (no line). **`none`** — no broader row matches: write `wildcard: none live`. A row may be w1 for some keys and w2 for others (e.g. a per-strategy key where only some strategies have their own row): say so; the w1 part decides. Not applicable to a key that is all `*`, to `getCachedModuleRowsForAssetClass`, or to a `D`/`DS` row whose query pins every dimension.
3. **Logged or silent** (only when a value is substituted): does the substituting code emit anything? Name the call and its stream (`console.warn`, `console.error`, a named counter, an alert writer). **Exclude `maybeWarnStaleServe` / `[module-constants][STALE_SERVE]`:** it reports a stale cache, not a substitution, and never makes a row `logged`.
4. **NOT-FAIL-CLOSED first use** (only for that verdict): follow the undefined value to its first use and stop at the first of: (1) a branch condition; (2) an arithmetic or comparison result that becomes a level, score or size; (3) a durable write or emitted message; (4) a return out of the enclosing function. Name which, with path:line.

## Verdicts
- `A-CONFIRMED`: the missing value refuses, throws to code that does not substitute (up to an entry point or no caller), or the dependent action does not happen.
- `RECLASS-C`: a literal, stored, broader, earlier or default value or decision is used in its place.
- `NOT-FAIL-CLOSED`: nothing is substituted in code and nothing refuses; the gate, guard or level is simply left undefined or skipped.
- `UNREADABLE`: you cannot classify it (including a NOT-FAIL-CLOSED whose first use you cannot name). Say why.
**A coded literal returned as if it were the setting's value (a catch returning `false`, `0`, `1` or a constant, or `=== true` on a missing row) is a substitution (RECLASS-C) even when the outcome looks safer** (Q06 A098). **But a branch that detects the missing row and refuses the action, naming the reason (e.g. `unseeded (fail-closed)`), is fail-closed** (Q07 A109). **When a handler's behaviour depends on a runtime mode or flag (an enforce versus dry-run branch, a setting that is only sometimes on), classify every branch that can be live and take the least safe; do not stop at the first branch that fails closed** (added from Q04 A059, where the dry-run branch was missed). **Give a class for each applicable failure; the row's verdict is the least safe of them** (least safe first: NOT-FAIL-CLOSED, RECLASS-C, A-CONFIRMED). The `failure` column names the failure(s) that drove the verdict, joined with `+` (e.g. `absent`, `throw+wildcard`).

## Output — one markdown file, the path given in your task message
A header line naming the pin, your chunk, and anything you found different from the resolution section. Then one table row per input row, in input order:

| id | verdict | failure | per-failure | await | mark | partial | first use | evidence |
|---|---|---|---|---|---|---|---|---|

- `per-failure`: each applicable failure and its class, e.g. `absent=C (w1); throw=A; wildcard=w1` or `absent=A; throw=A; wildcard=w2: asset class dropped`.
- `await`: how the call is consumed: `await`, `Promise.all`, `.catch`, `sync`, or `floating` (an async call nobody awaits).
- `mark`: `silent` or `logged: <call>` for RECLASS-C; `-` otherwise.
- `partial`: `PARTIAL` or `-`.
- `first use`: for NOT-FAIL-CLOSED, `(n) path:line`; else `-`.
- `evidence`: path:line plus quoted code for the site, every handler you read (with what it does), the use-site lines, the key, the matching live rows (and seed corroboration) for `wildcard`, and the entry point for a throw that leaves through one.
Then a short **Cannot see** list.

Do not summarise patterns, propose fixes, or rank rows. Quote code exactly as it appears at the pin.
