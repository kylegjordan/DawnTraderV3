# OBJ-5 second-reader draw 1 — scoring (seed 20261224, 10 per class)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Draw: `obj5_draw.py`, files `DRAW1_READER_INPUT.md` (what the second reader got) and `DRAW1_FIRST_READER_KEY.md` (the first readers' lines). Second reader's answers: `DRAW1_SECOND_READER.md` (one fresh reader, barred from the fills and the key; every answer carries a `why:` line). Rule (OBJ5_RULED_RUN §4, registered before any fill): an item is an ERROR when the second reader reaches a different arm letter, a different first sink or a different R6 **and the difference is confirmed at the code** — confirmed meaning the code shows the FIRST reader wrong (a second-reader slip leaves the first answer standing). On R5, arm against `diverted`/`unreachable` scores as a different arm (Langston `1585410883654516827`). Per class: 0 errors stands · 1 patch + widen to 20 (seed `202612242`) · more re-runs that class by another method.

Back-references resolved before scoring: D28 (`as …:3147`, C09) resolves to `catch …:3781: console.error (…:3790); remaining strategies and the NetEV filter skipped; signals already pushed returned (…:3793)`; D29 (C02) resolves to `R: rest of this symbol's strategies skipped …`.

## Five scoring questions the rule's text does not settle (put to Langston BEFORE any class is acted on)

- **(a) A `none to function boundary` throw.** The brief says *"say so and name where it lands through R3 (`→ R3`)"* and gives the arm as *"what that handler does"*. First readers wrote the LANDING handler's letter (D02 `R` at the per-position catch); the second wrote `T` and then the same handler. Items: D02, D06 (D03, D09 carry both). Proposed: the same when both name the same landing handler and its action.
- **(b) R5 `diverted` against `unreachable`.** Both say the absent input does not take the exit; Langston's rule scores arm-vs-not-taken only. Items: D51, D56 (first wrote `unreachable`, code shows `diverted` is right: the exit is reached when the input is present), D54, D58 (the reverse: second wrong). R6 then differs, because the first readers gave the drawn exit's R6 (`nothing`) and the second gave the R6 of the exit actually taken. Proposed: a form slip, not an error; the R6 of a not-taken exit is not scored.
- **(c) SINK / R6 on a read both readers answer `none`** (the absent input does not change the line). Items: D36, D39 (first `R6: nothing`, second `counter` for the unconditional strategy-null count), D37 (first `log`, second `nothing`, the line is not reached on a refused claim), D40 (first a durable sink + `row`, second `contained`). Proposed: not scored, since neither reader says the absence reaches the line.
- **(d) A back-reference target that carries no arm letter** (D28: the resolved text describes a refusal without writing `R`). Proposed: scored on what it describes.
- **(e) An import line with no call** (D23: first `none: import statement only`, second `P: … the call is at …:797`). Proposed: the same.

## Per item

| item | class | verdict | note |
|---|---|---|---|
| D01 | R1 | match | |
| D02 | R1 | (a) | same landing handler `…:4722`, same sink and R6 |
| D03 | R1 | match | both `T`; first sink `…:4723` on the monitor path in both |
| D04 | R1 | **ERROR (proposed)** | `_birthPriced`'s catch returns `{ok:false, reason:'ask_read_threw…'}` (signal-orchestrator.ts:402-403): a substituted value, `S`; first wrote `P` and `R6: nothing at the catch`. The SQE then takes `skip_price_refused` (signal_quality_evaluator.ts:357). **The P/S line is fine here — Langston to rule.** |
| D05 | R1 | not confirmed | second names `recordXstockFrictionCycle` (scanner.ts:729) as the first sink, ahead of the eval at :952; the store writes `-1` for every pair (friction-sample-store.ts:112-113) into an in-memory store. Whether that `-1` reaches a gate is UNTRACED, so the first reader's :952 stands. |
| D06 | R1 | (a) | first `→ R3 … R: refused as OTHER`, second `T → R3`; sinks `…:7422` (classify) / `…:7428` (finalize), one chain |
| D07 | R1 | match | |
| D08 | R1 | match | |
| D09 | R1 | **ERROR** | first sink `…:7437` (the promotion-attempt row); the outcome reaches `classifyOpenOutcome` (`…:7422`) and the durable `finalizePromotion` (`…:7428`) first (active-execution-engine.ts:7420-7437) |
| D10 | R1 | match | |
| D11 | R2 | not confirmed | first sink the ablation record (`…:2161`, durable), second the clamp (`…:2134`). The clamp is arithmetic, not a gate; the first reader's first durable sink stands. |
| D12 | R2 | match | |
| D13 | R2 | match | |
| D14 | R2 | not confirmed | second points at :700 (the assignment) then the filter-row branch at :706; first at :823 (passiveLearning reaches the batch filter). :706 chooses a config row, not a gate; first stands. |
| D15 | R2 | match | `…:7422`/`…:7428` one chain, R6 the same |
| D16 | R2 | match | |
| D17 | R2 | match (second slip) | `_sameClassCount` stays undefined and is passed unchanged; the gate skips its slot cap (amr-gates.ts:167): `P`, as the first reader wrote; second's `S` is the slip |
| D18 | R2 | match | |
| D19 | R2 | match | |
| D20 | R2 | match | |
| D21 | R3 | match | test caller |
| D22 | R3 | match | test caller |
| D23 | R3 | (e) | import line, no call, in both |
| D24 | R3 | match | test caller |
| D25 | R3 | match | test caller |
| D26 | R3 | **ERROR** | both name the same landing: runCycle's catch (scanner.ts:1156-1160) sets lastError, counts and logs, abandoning the cycle: `R`. First wrote `P`. |
| D27 | R3 | match | test caller |
| D28 | R3 | (d) | resolved text describes `R`; second `R`, same handler |
| D29 | R3 | match | after resolution |
| D30 | R3 | match | test caller |
| D31 | R4a | **ERROR** | the read is the guard `if (decision.newStopPrice !== undefined …)` (active-execution-engine.ts:5340): absent, the stop update is skipped and the existing stop held, `R`. First wrote `none:` while describing the skip. |
| D32 | R4a | match | |
| D33 | R4a | match | |
| D34 | R4a | match | |
| D35 | R4a | match (second slip) | first's R6 includes the in-memory refusal streak (`…:5595`); second omits it |
| D36 | R4a | (c) | |
| D37 | R4a | (c) | |
| D38 | R4a | match | |
| D39 | R4a | (c) | |
| D40 | R4a | (c) | |
| D41 | R4b | match | |
| D42 | R4b | match | |
| D43 | R4b | match | |
| D44 | R4b | match | |
| D45 | R4b | not confirmed | second: a skipped position is never closed, so the post-commit delete is not reached (`R`); the same holds for any position that does not close this cycle, so the absence does not itself change this read. First's `none` stands. |
| D46 | R4b | match | first `P` (count not incremented), second `none` (diagnostics only); same sink (routes.ts:8276) and R6 |
| D47 | R4b | match | |
| D48 | R4b | match | |
| D49 | R4b | match | |
| D50 | R4b | **ERROR** | `getQueueFailureStats` has no non-test caller (ready_to_buy_service.ts:603-605), so the read changes no arm: `none`. First wrote `R` and an in-memory counter as R6. |
| D51 | R5 | (b) | first `unreachable`, code shows `diverted` (the exit is reached with a bid present) |
| D52 | R5 | match | first `R` (the LQ continue is a refusal), second `S` for the upstream DBS-as-0; both say the exit is taken only below LQ_MIN |
| D53 | R5 | match | |
| D54 | R5 | (b) | second's `unreachable` is the slip |
| D55 | R5 | match | |
| D56 | R5 | (b) | first `unreachable`, code shows `diverted` |
| D57 | R5 | match | conditional in both: a too-old tick diverts at :76, a fresher one can reach :80 on the yardstick test, which sigma does not decide |
| D58 | R5 | (b) | second's `unreachable` is the slip |
| D59 | R5 | match | both `diverted`, both take :812 |
| D60 | R5 | match | |

## Count, as proposed (a)-(e) not errors

| class | errors | per the rule |
|---|---|---|
| R1 | 2 (D04 proposed, D09) | re-run by another method — 1 (patch + widen to 20) if Langston rules D04 a P/S boundary call |
| R2 | 0 | stands |
| R3 | 1 (D26) | patch + widen to 20 |
| R4a | 1 (D31) | patch + widen to 20 (5, re-run, if (c) is scored) |
| R4b | 1 (D50) | patch + widen to 20 |
| R5 | 0 | stands (2, re-run, if (b) is scored) |

Nothing is patched or widened until Langston rules (a)-(e) and D04.

## Langston's rulings (`1585437295727607880`, code re-read at the pin) and what was done

**Discriminator:** a letter difference is FORM when the two readers lettered different objects and their prose agrees about the code; it is an ERROR when they lettered the same object and the code, or the answer's own prose, shows the first letter wrong. Where a letter and prose disagree the letter governs; with no letter, the description does.

- (a) accepted as form (D02, D06). (b) **rejected:** `diverted` and `unreachable` are different arm answers under the base rule, so **D51 and D56 are errors** (both first readers named the diverting line in their own prose and wrote the stronger claim); D54/D58 stand as second-reader slips; the R6 half is not scored. (c) accepted for the ladder, not as endorsement: D36/D37/D39/D40 SINK/R6 marked `unscored (arm none)` in the fills. (d) accepted. (e) accepted.
- **D26 overturned:** `evaluateXstockPairForVTS` catches its whole body (eval-cycle.ts:365 try, :1496-1499 catch), so the rejection never reaches scanner.ts:1156. The first reader stands. R3 = 0.
- **D04 is an error, written `R`:** `{ok:false, reason}` is a typed negative the SQE branches on (sqe.ts:357), tallies (:389) and logs (:394). R6 corrected to match.
- **D09, D31, D50 confirmed independently.**

| class | errors | per the registered rule |
|---|---|---|
| R1 | 2 (D04, D09) | re-run in full by another method |
| R2 | 0 | stands, but on my reads alone: third reader before it is called clean |
| R3 | 0 | stands (D26 Langston's read, nine items mine): third reader likewise |
| R4a | 1 (D31) | patched, widened to 20 |
| R4b | 1 (D50) | patched, widened to 20 |
| R5 | 2 (D51, D56) | re-run in full by another method |

**Done, before any widening:** the brief carries the form rules (`OBJ5_CHECKLIST_READER_BRIEF.md`, "Form rules from draw 1"); the fills are patched at D04, D09, D31, D50, D51, D56 and the D28 target (C09 N12#2 :3147 now lettered `R`), each tagged `[draw 1 patch, Langston 1585437295727607880]`; D36/D37/D39/D40 are tagged unscored. **Widening:** `obj5_draw.py --widen 20261224 10 R4a,R4b`, seed `202612242`: it re-creates draw 1, removes its 60 items, and draws 10 new R4a and 10 new R4b items (`DRAW2_WIDEN_READER_INPUT.md`, key `DRAW2_WIDEN_FIRST_READER_KEY.md`; 0 of 20 overlap draw 1, control: draw 1 against itself 60 of 60). Draw 1 re-run from the patched fills reproduces `DRAW1_READER_INPUT.md` byte for byte; its key differs on exactly the 10 patched drawn items.
