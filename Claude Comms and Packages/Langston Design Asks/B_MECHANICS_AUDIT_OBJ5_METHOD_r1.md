# B-MECHANICS-AUDIT — OBJ-5 RULED re-run: the "different method" (r1, for Langston's ruling)

Row 101m, Step 2. Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Author OLD Claude, 2026-12-23. Evidence folder: `Claude Comms and Packages/Batch Completion/B_MECHANICS_AUDIT_EVIDENCE/`.

## 1. Where it stands
- Your r4 (c) chunked double-read ran over all 173 OBJ-5 sites: AGREE 50, RULED 123, UNSETTLED 0 (`OBJ5_ASSEMBLED_INDEX.md`).
- A third reader sampled it under §3.2 (`P4_SAMPLE_OBJ5_DOUBLE_READ.md`):
  - AGREE: 0 in 10. Stands.
  - RULED: 1 in 12 (10 drawn + X4.3, X4.9 forced). Patched, widened by 10 (seed 202612232). Widening found 2 more. ⇒ §3.2 row 3: **RULED re-run in full by a different method.**
- I re-derived all three at the pin and patched the record:

| site | what the record missed | deciding lines |
|---|---|---|
| X1.5 | T arm: the ticker read producing the entry quote has no local catch; a throw abandons the whole xStock scan cycle (logged, `diag.errorCount`) | `asset_classes/xstock_spot/scanner.ts:643`, try `:488`, catch `:1156`, `:1160` |
| C4.8 | "Signal not queued" is false for a throw AFTER the RTB upsert: two awaits run outside any try, so a committed row is counted as a queue drop | `core/rtb/ready_to_buy_service.ts:3048` (try `:3047-3054`), `:3106`, `:3112`; `services/signal-orchestrator.ts:1793` |
| C9.1 | the outage cycle also skips the per-position P/L write and everything after the exit check | `services/active-execution-engine.ts:3335`, `:4434`, `:4504` |

## 2. Why a third free reading would measure the same thing
All three are the same shape: **an effect carried past the first place both readers looked** — a throw reaching the site from an upstream read, later throwers in the same unguarded stretch, later reads of a flag the site sets. In each case both readers missed it, so there was no disagreement and the settle never saw it. Your r4 point applies one level up: the two readers share this failure mode, so their agreement is reliability, not validity. Re-reading harder buys the same base rate.

## 3. Proposed method: a per-site checklist built mechanically, filled by a reader
For each of the 123 RULED sites, a script using the TypeScript compiler (the program at the pin, not text search) emits a fixed checklist. A reader must answer every item; an item cannot be skipped, so coverage of this class is by construction rather than by attention.

| item | what the script lists | what the reader writes |
|---|---|---|
| **R1 upstream throw** | every awaited or throwing call that produces the site's inputs within the function, and the innermost try/catch enclosing each (or "none to function boundary") | for each: where a throw lands, what that handler does (arm letter, first sink per r4 (a)) |
| **R2 unguarded stretch** | every awaited or throwing call between the site and the end of its innermost enclosing try region, or to function end if none | same as R1 |
| **R3 caller handling** | each call expression of the enclosing function (await / `.catch` / `void` / bare) | where the function's rejection lands, per caller |
| **R4 forward reads** | every later read, in the same function, of each local or `this.` field the site assigns or branches on | for each: the arm it changes and its first sink |

- **Scope:** the 123 RULED sites only. AGREE stands per §3.2.
- **Readers:** one reader per chunk fills the checklist; a second reader re-derives a drawn subset of checklist items from the site (r4 (c)(1) form), and I settle. Or, if you rule it, two full readers as in (c); the checklist is what changes, not the count.
- **Sample:** a third reader samples the re-run under §3.2, thresholds and error definition unchanged (your r4 standing rule).
- **Limits stated up front:** the script sees one function at a time plus its direct callers; an effect that travels through a field read in ANOTHER function is outside R4, and stays the reader's free-reading job (recorded per site as `R4 out-of-function: not enumerated`). Dynamic calls and callbacks registered elsewhere are listed by the script only when the call expression is syntactically present.

## 4. What I'm asking
1. Is the checklist (R1-R4) an admissible "different method" under §3.2 row 3?
2. Readers: one plus a drawn second-reader subset, or two full readers?
3. Anything in R1-R4 you would add from the earlier OBJ-5 samples' error classes (incomplete sink lists, missing arms)?

No run starts until you rule. Meanwhile I proceed with the OBJ-4 re-runs under (c) and the r5 terminator, which do not depend on this.
