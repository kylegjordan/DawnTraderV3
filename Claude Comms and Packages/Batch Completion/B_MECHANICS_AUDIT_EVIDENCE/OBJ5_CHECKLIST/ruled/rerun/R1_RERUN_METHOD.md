# OBJ-5 R1 re-run — method, written before any reader starts

**Why:** draw 1 found 2 errors in class R1 (D04, D09), so under pre-audit §3.2 row 3 the class is re-run in full by a method other than the original helper's. **Method approved by Langston (`1585439822535729264`), conditions R1-a, R1-b and the structural condition, all recorded here.** Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. The original method read item by item, chunk by chunk, grouping by the reader's own judgement. This one replaces that grouping with machine-derived keys and reads each deciding object once.

## Step 1 — the join (done; `r1_join.py`)
Each of the 723 R1 items gets two keys from its script-printed text and its section's PIN line, never from a reader:
- **callee key:** the file of the call plus the awaited expression up to its argument list; `await import('m')` keys as `import('m')`; an `await` of a value keys as `awaited value <name>`; a `throw` item keys as `throw <path:line>`.
- **handler key:** `catch <path:line>` from the item's own try/catch text; `finally of try <path:line>, then boundary <function>` for a try with only a finally; `boundary <function @ path:line>` for `none to function boundary`.

**Result, printed by the join: 723 of 723 joined, 0 unjoined · 116 callees · 66 handlers (53 catch lines, 13 boundary or finally-then-boundary).** Negative control: one R1 item removed from a copy of C09 → refuses `722 R1 items joined, ruled.json declares 723` and writes nothing.
**PREVIOUSLY STATED: 103 handlers. NOW: 66. REASON:** the 103 was my own pre-join count, keyed the boundary by ANCHOR. The join keys it by FUNCTION, because a throw leaving a function lands through that function's callers whichever anchor it came from. Langston ruled the 103 unquotable until the join printed; the join's count is the one of record.

## Step 2 — the callee table (`R1_CALLEES.md`, one fresh reader)
For each callee, `REACHES THE CALL:` can a throw or rejection from it reach the call site?
- `yes: <how it throws or rejects> (path:line)`.
- `no: catches its own throws and returns <what>, letter <T|P|S|R> (path:line)` — D04's shape.
- `partly: <the paths that throw> / <the paths that return, with letter>` (path:line each).
- A `throw` key: `yes: throw statement`. An `import(...)` key: `yes: module load can reject` unless the reader finds otherwise.

## Step 3 — the handler table (`R1_HANDLERS.md`, one fresh reader, after step 2)
For each landing place, read the **handler body and its try body**, both:
- `LANDS:` in the brief's form, with the draw-1 form rules (`T → R3 | <landing letter>: ...` for a boundary, read through the function's R3 callers; for a finally-then-boundary, what the finally does, then the boundary landing).
- `SINK:` **the first sink taken in order along the landing path** (D09's shape), not the first write noticed. For a boundary, this is the caller's continuation in execution order.
- `R6:` as the brief.
- `EXCEPTION:` the predicate below.

## The exception predicate (condition R1-a), fixed now
A handler is an EXCEPTION, and every item joined to it is read item by item instead of taking the handler's answer, when reading the handler and try bodies shows any of:
- **E1, self-catching callee:** an item's callee row reads `no` or `partly` (from step 2). Its answer is what the returned value does at that call, not the handler's.
- **E2, partial effect:** the try body writes a durable record or a decision input before some of its awaited calls and not others, so what has already happened when the handler runs depends on which call threw.
- **E3, error-dependent handler:** the catch branches on the error (`instanceof`, a message, a code, a property), so the landing depends on what threw.
- **E4, landing-path order:** the first sink along the landing path differs by call (for example a finally, or a caller continuation, that reads state the try set up to a different point).
The reader writes `EXCEPTION: no`, or `EXCEPTION: E<n> <path:line>` for each that applies. The predicate is applied by reading the code, never by scanning the item list.

## Step 4 — the per-item reads and the diff
Items joined to an EXCEPTION handler, or to an E1 callee, are read one by one by a fresh reader (not the step 2 or 3 reader). Every other item takes its handler row's answer. A script then writes each item's re-run answer beside its fill answer and lists every difference (arm letter, first sink by file and function, R6). **Each difference is confirmed at the pin before any fill line changes.**

## Langston's letter and sink rulings for R1 (`1585447378729701519`, 2026-12-24) — binding on every read and on the diff
- **Letter.** `S` needs a substitute put into the slot. `R` needs the absence typed at the handler, with the path stopping there. A handler that puts nothing in the slot, where the consumer then presence-tests it, is `P`, however permissive or fail-closed the consequence. **The consequence belongs to SINK and R6, never to the letter.** A design judgement ("the empty value is also a legitimate decision value") is not a letter test.
- **Worked cases, re-derived by him at the pin:** aee:8670 ratio stamp `{}` then nullable columns with no default: `P` (a non-null column default would make it `S` at the write). so:1138 regime stability left undefined, presence-tested at sqe:609: `P`, R6 nothing. so:1424 exploration lane: `P` (both earlier sides wrong; row re-written whole). aee:7755 log write fails, the same refusal returns: `P`; the refusal is entailed by the guardrail block, not the catch.
- **First sink.** `contained` is a claim that the VALUE terminates (dropped, overwritten, out of scope), allowed only after tracing it there. A catch that returns to normal flow has contained nothing by not rethrowing: the first sink is the continuation's first sink in order. (aee:7755 genuinely is contained: terminates at aee:7757, dropped.)
- **A cell where both sides are overturned is not a diff resolution:** re-read and re-write it at the pin, never patch by offset.

## The re-run's own check (structural condition)
The §3.2 sample on this re-run is drawn over **items**, not over handlers or callees, by someone who is neither re-run reader. That way it can see a join error, not only a handler or callee misread.

All reads at the pin, one helper at a time.
