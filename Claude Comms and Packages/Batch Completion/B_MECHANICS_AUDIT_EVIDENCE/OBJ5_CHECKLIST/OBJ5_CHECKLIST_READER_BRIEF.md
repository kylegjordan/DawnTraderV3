# OBJ-5 checklist reader — brief (method r1, Langston `1585202838101819475`; tool r3 cleared `1585278775732609047`)

You fill a checklist that a compiler-based script has already made for each code site in your chunk. Every blank (`___`) is one item and **every item gets an answer; none may be skipped.** You make no judgement about whether a behaviour is right, designed, or a defect. Never write "working as designed", "dead" or "bug".

## Code and limits
- Read ONLY the clean checkout of pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` at `C:\Users\kyleg\AppData\Local\Temp\claude\082dc79f682c0b74\66dbb030-b3cb-4448-8086-39344c645007\scratchpad\pin101m`. First check `git -C <path> rev-parse HEAD` equals the pin and `git -C <path> status --porcelain` is empty; if not, stop and report.
- **The laptop is short of memory: do NOT run `code-refs.mjs`, `census.mjs`, `obj5_checklist.mjs`, `tsc` or any TypeScript program walk.** Read files and use grep, one search at a time.
- **Do not open** anything under `Claude Comms and Packages/Batch Completion/B_MECHANICS_AUDIT_EVIDENCE/OBJ5_CHUNKS/`, `OBJ5_ASSEMBLED_INDEX.md`, `OBJ5_CHAIN_TRACE_PIN.md`, anything under `OBJ5_CHECKLIST/ruled/draw/`, `OBJ5_CHECKLIST/ruled/fill/`, `OBJ5_CHECKLIST/ruled/chunks/` or `OBJ5_CHECKLIST/ruled/rerun/` (except the one input file you are handed), or any `*_SETTLED.md`, `*_SAMPLE*.md` file. You read the code, not earlier readings of it. *(ruled/ folders added 2026-12-24, Langston 1585442320981958667 condition 1: the bar must be in the brief, not only in a dispatch.)*

## Your input
`<IN>`: one `## <anchor> <path:line>` section per site, each with the function it sits in, the site's own text, and the lists R1-R5. The header names each row's **absent input** (what is missing at the site: null, undefined, empty, a read that throws, or a read that returns a failure).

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
- **The P/S/R letter test (Langston `1585447378729701519`, 2026-12-24 00:01Z).** `S` only when a substitute is put into the slot. `R` only when the absence is typed at the handler and the path stops. Otherwise `P`; a catch that logs and continues is `P`. The consequence (what later code does with it) goes to SINK and R6, never into the letter. `contained` is written only after tracing the value to where it terminates.
- **SINK is the FIRST sink in order along the landing path** (draw 3/4 rulings). A gate is a sink wherever it sits: a value reaching a comparison that decides (a validation, a threshold, a streak compared against a limit) is a `decision` sink even when a durable write follows it; name the decision first, then the durable write.
- **An entry-gate evidence line is a LOG, not a durable write (Langston `1585459897389293690`).** It goes to stdout, is lossy and window-gated, and nothing in the running system reads it. Name it in R6; never give it as SINK. The same holds for any stdout or console output.
- **When a form rule lands mid-run (Langston `1585465971458576556`, §9.4 disposition 1).** Every answer of the class it governs is re-passed under it, or the answers it did not reach are declared un-ruled and the claim is bounded. Applying it only to the answers that differ is not enough: three times a rule has landed mid-run and been applied to the differences alone.
- **An E1 item gets the E1 answer (Langston `1585465971458576556`).** When the callee catches its own errors, answer what its returned value does at the call. A throw that cannot happen is not an answer.

## Also, once per section
After the section's last line, add `R4 out-of-function:` with any effect of the site that travels through a field read in ANOTHER function (which the script cannot list), with `path:line`, or `not enumerated` if you did not look beyond the function. Then `Cannot see:` for anything grep-based reading could not settle.

## Output
Write `<OUT>`: the input file reproduced with every `___` replaced by your answer, nothing else reordered or removed. Edit no other file. No state-changing git commands.
Report back in under 80 words: sections done, blanks left (must be 0), and the count of `UNTRACED` answers.
