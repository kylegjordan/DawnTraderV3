# OBJ-4 LOUD stratum, chunk L2, SETTLED

Code: pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded. Readers: A (`OBJ4_L2_READER_A.md`) then B blind from the site (`OBJ4_L2_READER_B.md`, its own diff appended). OLD settled each disagreement at the code (Langston r4 (c)); the losing reading is kept verbatim. The class and evidence for every AGREE row are reader A's row, which B matched.

**Rethrow rows** (the class rests on an upward walk under brief rule (b)) carry **`walked by reader search alone`** (Langston ruling `1585194203175190552`, LOUD clause). The compiler-built caller walk passed its positive control at function level (`restoreOpenTradeRecord` → `routes.ts:12481` via the destructure at `:12480`, inside the handler registered at `:12477`); the re-walk of these rows ran 2026-12-23 (OBJ4_REWALK_RUN1.md) and its result is recorded beside each row.

| id | site | settled class | verdict | walk | note |
|---|---|---|---|---|---|
| L21 | AEE:1160 | LOUD | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: confirmed up to the anonymous placer callback (W4); last hop reader-only |  |
| L22 | AEE:2550 | SILENT | AGREE | own body (rule a or the handler itself) |  |
| L23 | AEE:6074 | LOUD | AGREE | own body (rule a or the handler itself) |  |
| L24 | AEE:8326 | COUNTED | AGREE (COUNTED) | own body (rule a or the handler itself) | B's diff adds A's reach: `FEE_UNPRICED` is `RESTORE_GLOBAL` (promotion-outcome-class.ts:114) and 20 consecutive passes raise `addAlert` (AEE:6999-7012, :7016-7022) — outside the handler, so other effects. |
| L25 | AEE:9135 | LOG-ONLY | AGREE | own body (rule a or the handler itself) |  |
| L26 | services/active-session-reset.ts:288 | LOG-ONLY | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees; in-function handler (W2) |  |
| L27 | services/execution/position-close-latch.ts:104 | LOG-ONLY | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees |  |
| L28 | services/guardrail-policy.ts:188 | LOG-ONLY | AGREE (LOG-ONLY) | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees | Second path `reloadRules` (guardrail-policy.ts:197-199): UNREACHED-ASSERTED, `git grep -n reloadRules -- server shared scripts` at the pin, tests included, returns only the definition :197. Both readers found the same independently (A: "`reloadRules` has no other reference (searched `reloadRules`)"). Reader search, not script silence. A public method with no caller: candidate dead code, carried to this batch's findings list (§9.4 disposition 1). |
| L29 | services/guardrail-settings.ts:222 | LOG-ONLY | RULED: LOG-ONLY (A) | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees | Settled at the brief, not a line: rule (b) stops the walk at a handler that does not rethrow, and item 3 puts what a handler's return value triggers under OTHER EFFECTS. The terminal handlers (trade-safety.ts:768-772, active-dispatch.ts:277-281, AEE:9134-9138, guardrail-settings.ts:272-276, SO:2405-2410) each log only; trade-safety.ts:769 is the same handler both readers classed LOG-ONLY at L38. Other effects, kept: the refusal code reaches `recordBlock` (trade-safety.ts:959-962, :908-911; reader routes.ts:8683), and the settings null can become `money_held_unavailable` in promotion (AEE:7168-7173), which can alert after 20 passes (AEE:6999-7022). The class definition is not changed after the sample (P-4). Losing reading (B, verbatim): "COUNTED (strongest downstream) | callers: trade-safety.ts:768 caught :769-772, returns code `MONEY_HELD_UNAVAILABLE`, counted by `recordBlock` trade-safety.ts:962, :908-911 (rtbMetricsService.recordBlock; reader routes.ts:8683)." |
| L30 | services/guardrail-settings.ts:273 | LOG-ONLY | AGREE (LOG-ONLY) | own body (rule a or the handler itself) | Other effects (B's diff, accepting A): the `money_held_unavailable` cause can raise the 20-pass alert (AEE:6999-7022). |
| L31 | services/live-pricing-adapter.ts:1224 | COUNTED-NO-READER | AGREE | own body (rule a or the handler itself) |  |
| L32 | services/price-cache.ts:482 | LOG-ONLY | AGREE | own body (rule a or the handler itself) |  |
| L33 | services/price-cache.ts:708 | COUNTED | AGREE | own body (rule a or the handler itself) |  |
| L34 | services/price-cache.ts:814 | COUNTED | AGREE | own body (rule a or the handler itself) |  |
| L35 | services/rtb-refresh-service.ts:457 | LOG-ONLY | AGREE | own body (rule a or the handler itself) |  |
| L36 | SO:618 (handler is the .then rejection arm at :623-626, not a catch keyword) | COUNTED | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees |  |
| L37 | SO:2406 | LOG-ONLY | AGREE | own body (rule a or the handler itself) |  |
| L38 | services/trade-safety.ts:769 | LOG-ONLY | AGREE | own body (rule a or the handler itself) |  |
| L39 | services/trailing-exit-controller.ts:1471 | LOG-ONLY | AGREE | own body (rule a or the handler itself) |  |
| L40 | storage.ts:4432 | LOG-ONLY | AGREE | own body (rule a or the handler itself) |  |
| L41 | storage.ts:5266 | LOG-ONLY | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees |  |

21 rows · AGREE 20 · RULED 1 · walked by reader search alone 7, all 7 re-walked 2026-12-23: 6 confirmed all the way, 1 up to an anonymous callback (L21).
