# Rules for the handler re-pass (extracted; the brief and the R1 method are authoritative)

## What each blank means
- **R1 / R2 lines** (an awaited or throwing call, with the innermost try/catch the script found, or `none to function boundary`):
  - `LANDS:` where a throw from that call lands and what that handler does, as `<arm letter>: <what happens> (<path:line>)`. If the script says `none to function boundary`, the throw leaves the function: say so and name where it lands through R3 (`→ R3`). Arm letters: `T` throws on (to whom), `P` passes the absence on unchanged (to what), `S` substitutes a value (which), `R` refuses (skip, hold, return null/false/empty, and whether it logs, counts or alerts).
  - `SINK:` the FIRST sink the handler's outcome reaches. A sink is (i) a durable write (database record, file, emitted event) or (ii) a decision input (a value reaching a gate, sizing, ranking or exit comparison). Give `path:line` and `durable` or `decision`. If nothing reaches either kind, write `contained (terminates at <path:line>: dropped | overwritten | out of scope)` only after tracing the value to termination; otherwise write `UNTRACED beyond <path:line>`.
  - `R6:` what an operator could observe: `row` · `counter` · `log` · `nothing` (more than one allowed, e.g. `log + counter`), with the `path:line` of each.
- **R3 lines** (a caller of the enclosing function): `LANDS:` where the enclosing function's rejection lands at that caller, same form as above. A test-file caller may be answered `test caller`.
- **R4a / R4b lines** (a later read of a name the site assigns or branches on): `ARM:` which arm (letter) this read changes when the input is absent, with one line on how, or `none: <why>` (for example: only formats a log line); `SINK:` and `R6:` as above.
- **R5 lines** (an exit after the site: return / throw / continue / break / fallthrough): `ARM:` the arm this exit is when the input is absent (letter plus one line). If the absent input does not take this exit, name the line that stops it, in one of two forms (Langston `1585410883654516827`): `diverted at <path:line> (<what that line does when the input is absent>) → takes <exit/arm instead>` when the exit is reached only when the input is present; or `unreachable from the site: <path:line>` when an unconditional return or throw above it, or a sibling branch, cuts it off. **If you cannot name such a line, write `UNTRACED beyond <path:line>` — never a bare "not on the path".** `R6:` as above.
- **A line printed twice** (two references on one line) gets the same answer twice.
- **Identical answers:** if a line's answer is word-for-word the answer of an earlier line in the same section (for example ten R2 calls landing in one catch), you may write `as <path:line of that earlier line>` in each blank. It counts as an answer.

## Form rules from draw 1 (Langston `1585437295727607880`) — binding on every fill, patch and draw from here
- **Which letter.** Ask what the downstream consumer can tell. `P`: the same absence in the same form, nothing introduced. `S`: a usable-looking value the consumer *cannot* tell from a real one. `R`: a typed negative the consumer must branch on, and the path stops (a catch returning `{ok:false, reason}` is `R`). `T`: the consumer is the caller (the throw goes on).
- **Every answer that names an arm carries a letter.** Where a letter and its prose disagree, the letter is what counts. A target of `as <path:line>` must itself carry a letter.
- **`none to function boundary`:** write `T → R3 | <landing handler's letter>: <what it does> (<path:line>)`, both halves.
- **R5, `diverted` against `unreachable`:** these are different answers. If the line that stops the exit tests the absent input, it is `diverted at <that line>`. `unreachable` is only for an unconditional return or throw, or a sibling branch.
- **R5, R6 on an exit the absent input does not take:** give what the absence actually produces (the R6 of the exit it takes instead), not `nothing`.
- **R4a / R4b with `ARM: none:`:** write `SINK: n/a (arm none) · R6: n/a (arm none)`.
- **An import line with no call:** `none: import only`. A call elsewhere is its own item.

## Rulings from 2026-12-24 — binding on every fill, patch and draw from here
- **The P/S/R letter test (Langston `1585447378729701519`, 2026-12-24 00:01Z).** `S` only when a substitute is put into the slot. `R` only when the absence is typed at the handler and the path stops. Otherwise `P`; a catch that logs and continues is `P`. The consequence (what later code does with it) goes to SINK and R6, never into the letter. **The identical-value test compares against SUCCESS, never against another refusal** (Langston `1585499489169309789`): a failure value shared only with refusals or deliberate skips does not become `P` on that ground; the conflation goes to SINK/R6. **"And the path stops" in `R` is the handler's own return at that boundary**, not whether a downstream consumer honours it. `contained` is written only after tracing the value to where it terminates.
- **SINK is the FIRST sink in order along the landing path** (draw 3/4 rulings). A gate is a sink wherever it sits: a value reaching a comparison that decides (a validation, a threshold, a streak compared against a limit) is a `decision` sink even when a durable write follows it; name the decision first, then the durable write.
- **An entry-gate evidence line is a LOG, not a durable write (Langston `1585459897389293690`).** It goes to stdout, is lossy and window-gated, and nothing in the running system reads it. Name it in R6; never give it as SINK. The same holds for any stdout or console output.
- **When a form rule lands mid-run (Langston `1585465971458576556`, §9.4 disposition 1).** Every answer of the class it governs is re-passed under it, or the answers it did not reach are declared un-ruled and the claim is bounded. Applying it only to the answers that differ is not enough: three times a rule has landed mid-run and been applied to the differences alone.
- **Letter only the arms THIS item's call can reach (Langston `1585487865020809227`).** A catch that returns state built up so far (a list, a total) gives P on the arm where nothing has been added yet, because that equals a normal empty result, and S on the arm where something has been added, because no non-throwing outcome returns that partial value. Which arms exist depends on whether anything can have been added before this call runs: check the code before the call, including whether earlier additions are conditional.
- **An E1 item gets the E1 answer (Langston `1585465971458576556`).** When the callee catches its own errors, answer what its returned value does at the call. A throw that cannot happen is not an answer.
- **The first sink after a catch, in three steps (Langston `1585512258325455081`).** (1) Name what the catch leaves readable downstream. If nothing (a bare log, and the continuation is the success path's own), the SINK cell is `contained (terminates at <line>: dropped)`. (2) If something readable leaves the catch (a value in a slot, a flag, a returned value that differs from success), SINK is the first durable write or decision THAT value reaches, decision named first. (3) An effect the failure leaves out (an alert not raised, a row not written, state not cleared) goes on the R4 line, never into SINK. A returned value identical to the success outcome (an empty list when "no signals" is also a success) leaves nothing readable.
- **What counts as an R6 trace (Langston, the aee:8803 disposition).** Name an entry only if it differs, in presence or content, when the failure occurs. A counter, row or log line that fires the same way with or without the failure is not a trace of it.

## Also, once per section
After the section's last line, add `R4 out-of-function:` with any effect of the site that travels through a field read in ANOTHER function (which the script cannot list), with `path:line`, or `not enumerated` if you did not look beyond the function. Then `Cannot see:` for anything grep-based reading could not settle.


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

## Langston's letter and sink rulings for R1 (`1585447378729701519`, 2026-12-24) — binding on every read and on the diff
- **Letter.** `S` needs a substitute put into the slot. `R` needs the absence typed at the handler, with the path stopping there. A handler that puts nothing in the slot, where the consumer then presence-tests it, is `P`, however permissive or fail-closed the consequence. **The consequence belongs to SINK and R6, never to the letter.** A design judgement ("the empty value is also a legitimate decision value") is not a letter test.
- **Worked cases, re-derived by him at the pin:** aee:8670 ratio stamp `{}` then nullable columns with no default: `P` (a non-null column default would make it `S` at the write). so:1138 regime stability left undefined, presence-tested at sqe:609: `P`, R6 nothing. so:1424 exploration lane: `P` (both earlier sides wrong; row re-written whole). aee:7755 log write fails, the same refusal returns: `P`; the refusal is entailed by the guardrail block, not the catch.
- **First sink.** `contained` is a claim that the VALUE terminates (dropped, overwritten, out of scope), allowed only after tracing it there. A catch that returns to normal flow has contained nothing by not rethrowing: the first sink is the continuation's first sink in order. (aee:7755 genuinely is contained: terminates at aee:7757, dropped.)
- **A cell where both sides are overturned is not a diff resolution:** re-read and re-write it at the pin, never patch by offset.


## Two rows already ruled by Langston (`1585465971458576556`): write them in the form below, checking the cites at the pin
- `catch server/services/active-execution-engine.ts:6831`: letter P. SINK `contained (terminates at server/services/aj19b-lifecycle-diagnostic.ts:242 when disabled, the default, otherwise at :255/:265: dropped)`. R6 counter + log. The state consequence (the delete did not happen; the active_open_positions row survives) goes on the R4-out-of-function line, not in SINK.
- `catch server/asset_classes/xstock_spot/active-dispatch.ts:278`: letter P. `throw e` on anything but MoneyHeldUnavailable is the E3/T arm; on the refusal it warns (:280) and returns void. R6 log only, and name the gap: `_dispatched` (:297) and `_dispatchErrors` (:300) do not move, so the refusal is invisible in the counters at :63-64.
