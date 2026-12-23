# OBJ-4 LOUD stratum: every L row against the counter rule (Langston condition 4)

Code: pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded (checkout `pin101m`, `git rev-parse --short HEAD` = `8c8b46bf6`). Written 2026-12-23 by OLD.

**Why this file exists.** Langston, 13:16Z (`1585284904692748450`), item 4: L33 is COUNTED-NO-READER, as L08 is, *"the label turns on whether a durable counter exists that a reader could query"*, with a condition: *"enumerate every L row whose class rests on that distinction before re-classing, not only L33/L34/L36."* The rule's earlier statement (`1585231530907799643`, recorded in `B_MECHANICS_AUDIT_PRE_AUDIT.md`): *COUNTED requires a reader that consumes the counter's VALUE as data (a response payload, a decision, a persisted row, an alert threshold); a console or log line is not a reader.* The L33/L34/L36 re-class was applied under that ruling before this enumeration existed. This file supplies the set it should have rested on. **Ruled 2026-12-23 (Langston `1585304501135483021`): condition 4 discharged.** (1) reading (i): L10 → COUNTED-NO-READER, nothing else moves; (2) the two no-value-reader labels do not rank, L36 stays LOG-ONLY; (3) Group D does not move. Recorded in the pre-audit and applied to `OBJ4_L1_SETTLED.md` L10. The text below is as written before the ruling. **As written, it re-classes nothing.** It finds two rows where the rule and a settled class disagree, and one row family the two statements of the rule read differently. Those three go to Langston.

**Inputs.** A counter census of all 41 rows from a helper reading the pin (columns: counter write, scope, non-test reads, handler lines). Every reader claim this table rests on was then re-derived by OLD at the pin, with the commands below. A row's class is decided from the handler body (rule a), or for a rethrow from the terminal handler (rule b). What a handler's return value later triggers is OTHER EFFECTS: L29's ruling, *"rule (b) stops the walk at a handler that does not rethrow, and item 3 puts what a handler's return value triggers under OTHER EFFECTS"* (`OBJ4_L2_SETTLED.md`, L29).

## The enumeration

Group A: the class rests on the counter distinction, and the settled class matches the rule.

| id | settled | counter the handler writes | its reader at the pin | under the rule |
|---|---|---|---|---|
| L08 | COUNTED-NO-READER | terminal `.catch` (signal-orchestrator.ts:1793) → `queueFailureCount++` (ready_to_buy_service.ts:589) | getter `getQueueFailureStats` (:603); non-test references: the declaration and the comment at :581 only | COUNTED-NO-READER |
| L11 | COUNTED | via its batch-1 rethrow, terminal catch historic-signal-generator.ts:209-211 `errorCount++` | returned (:227) → `routes.ts:18002` response message and body | COUNTED (response payload) |
| L12 | COUNTED | same terminal catch, `errorCount++` | same, `routes.ts:18002` | COUNTED |
| L24 | COUNTED | handler records `recordOpenFailed` (rtb-metrics-service.ts:245-246) and a REFUSED audit row (AEE:585) | `getSummary` → `routes.ts:8683` `const summary = rtbMetricsService.getSummary();`; audit rows counted at storage.ts:4789 → routes | COUNTED (payload, persisted row) |
| L31 | COUNTED-NO-READER | `keyRefusalCounts` Map (live-pricing-adapter.ts:1227-1228) | non-test references: the field (:415) and the two write lines only; the value is read once, in the write, to decide whether to print | COUNTED-NO-READER (a read that only decides whether to log is part of the log) |
| L33 | COUNTED-NO-READER (ruled) | `ineligible++` (price-cache.ts:711), accumulated at rest-write-keys.ts:159 | only the flush line (rest-write-keys.ts:168-172), reset at :181 | COUNTED-NO-READER |
| L34 | COUNTED-NO-READER (ruled) | `refused++` (price-cache.ts:816), function local | returned in the census string (:822) → one log line (:390) | COUNTED-NO-READER |

Group B: the class rests on the counter distinction, and the rule and the settled class disagree. **Two rows. Neither is re-classed here.**

| id | settled | what the pin shows | the two readings |
|---|---|---|---|
| **L10** | COUNTED-NO-READER (ruled; was COUNTED, **re-classed by Langston's condition-4 ruling `1585304501135483021`**; the next line records the ruling as it then stood) | The counter with a reader (`openFailedTotal`, read by `getSummary` → `routes.ts:8683`) is written by the **caller**: venue-validate.ts:152-156 catches, classifies and **returns** `{ outcome: 'rejected' }` with no log and no count. AEE:8203-8206 then does `if (_venueCheck.outcome === 'rejected') { … rtbMetricsService.recordOpenFailed(…) }`. That is the return-value consequence L29's ruling puts under OTHER EFFECTS. The terminal handlers that do count are friction-divergence-evaluator.ts:117-121 `_evalSkips++` (mirror read) and :198-201 `_evalErrors++`. Both are read only by `getDivergenceStats` (:66), which has **no caller** at the pin. | (i) Apply L29's rule: L10 is COUNTED-NO-READER (its strongest terminal handler counts with no reader). (ii) Keep L10 COUNTED, as `1585231530907799643` stated: then a return value's consequence counts, and L29 and L38 (same `recordBlock` → `getSummary` → `routes.ts:8683` reach, trade-safety.ts:908-911) become COUNTED too. Either way, one of {L10} or {L29, L38} moves. |
| **L36** | LOG-ONLY (ruled) | A pure rethrow. Its counting terminal handler, SO:2746-2755, does `patternEvalErrors++`, a function local read only in the template at :2761. That is the same shape as L34 (a function local read only into a log line), which is COUNTED-NO-READER. | If a pure rethrow takes the strongest outcome downstream (rule b) and COUNTED-NO-READER ranks above LOG-ONLY, L36 is COUNTED-NO-READER. If the ruling meant the evidence-stream terminus governs, L36 stays LOG-ONLY and L34's distinction from it needs stating. The brief has no written order between COUNTED-NO-READER and LOG-ONLY. |

Group C: a counter exists, but the class rests on rule (a) or (b), not on the distinction. The settled class holds under either reading of Group B, unless (ii) above is chosen; the rows marked † would then move with L29 and L38.

| id | settled | why the counter does not decide it |
|---|---|---|
| L01 | LOG-ONLY (handled arm, rule a) | The handled arm (active-dispatch.ts:278-281) writes no counter. The pass-through arm's `_dispatchErrors++` (:300) has a route reader (`routes.ts:13349`) and is recorded as the other arm. |
| L20 | LOG-ONLY (handled arm, rule a) | The handled arm writes no counter; the pass-through `attempt` is backoff control (Group D). |
| L29 † | LOG-ONLY (ruled) | Every terminal handler logs only; `recordBlock` is a return-value consequence. |
| L30 | LOG-ONLY | Handled arm: no counter. Downstream `restoredGlobal` (logged) and the promotion streak (alert at 20) are consequences of the null it returns. |
| L32 | LOG-ONLY | The handler (price-cache.ts:482-486) warns and `continue`s; it writes no counter. Skipping `written.push` makes the ledger list the spelling as `missing` (rest-write-keys.ts:156, cleared at :176), read only into the flush line. Followed as a consequence it is COUNTED-NO-READER, never COUNTED. |
| L35 | LOG-ONLY | The handler (rtb-refresh-service.ts:457-459) only warns. After it, the member is recorded as class `unknown` by `recordSideAgeAttempt` (:493-511), whose cells (level-basis.ts:928, :939) are read by `getSideAgeRows` → `routes.ts:7743`. That is code after the handler in the same function, not the handler's body. Followed, it would be COUNTED. |
| L38 † | LOG-ONLY | The handled arm returns `{ ok: false, code: 'MONEY_HELD_UNAVAILABLE' }`; the caller's `recordBlock` counts it (trade-safety.ts:908-911). |
| L40 | LOG-ONLY | The handled arm returns `{ created: false }`; the caller records `DUP_POSITION` (AEE:8940). |

Group D: the "counter" is a retry or streak control variable, read as a decision inside its own mechanism. **The two statements of the rule read these differently.** `1585231530907799643` lists *a decision* as a value-reader; `1585284904692748450` asks for *a durable counter a reader could query*.

| id | settled | variable | read by |
|---|---|---|---|
| L14, L15, L17 | LOG-ONLY | `job.retryCount` on the in-memory queue job (operation-queue.ts:165), lifetime the job | `if (job.retryCount === 0)` (:164), which decides the single retry |
| L19 | LOUD (on other grounds) | `attempt` in withBootRetry (db-boot-wait.ts:117, :84) | backoff delay |
| L20 | as Group C | same | same |
| L39 | LOG-ONLY | `attempt` loop counter (trailing-exit-controller.ts:1466) and the `failures` array (:1547) | retry test and delay; `failures.length` (:1561) decides the aggregate throw |
| L21, L23 | LOUD (on other grounds) | `_closeRefusalStreak` Map (AEE:5595-5596) | `streak === 1` decides the alert (:5601), an alert threshold in the ruling's own list |

OLD's reading, for Langston to rule: none of these is a counter in the rule's sense. Each counts attempts to bound its own retry or alert, lives no longer than that mechanism, and has no reader that could query it. The class stays on the terminal handler. L19, L21 and L23 are LOUD on other grounds either way. L14, L15, L17 and L39 are the rows that would move if "a decision" alone made a counter COUNTED.

Group E: no counter in the handler or its terminal handler (17 rows): L02, L03, L04, L05, L06, L07, L09, L13, L16, L18, L22, L25, L26, L27, L28, L37, L41. Their class does not rest on the distinction. L22's pass-through arm writes an active-trade-log row (AEE:2568 area), which is a record, not a counter; its SILENT class rests on the handled arm, which assigns a local (AEE:2551-2552).

**Total:** A 7, B 2, C 8, D 7 (L14, L15, L17, L19, L21, L23, L39), E 17; 7 + 2 + 8 + 7 + 17 = 41. L20 is listed in D's table for completeness and counted once, in C.

## What would move, and what would not

- Under (i) for L10: **L10 COUNTED → COUNTED-NO-READER**; nothing else moves. **(Ruled (i), `1585304501135483021`: applied in `OBJ4_L1_SETTLED.md` row L10.)**
- Under (ii): **L29 and L38 LOG-ONLY → COUNTED**, and L29's losing reading (reader B's COUNTED) becomes the settled one; L35 and L40 would also need re-reading, as consequences of the same kind.
- L36: COUNTED-NO-READER or LOG-ONLY, depending on the order he states.
- Group D: no row moves under OLD's reading; L14, L15, L17, L39 move to COUNTED if a decision read alone suffices.
- L33 and L34 stand under every reading, and so do L08, L11, L12, L24 and L31.

## Commands (all at the pin, in `pin101m`)

```
git rev-parse --short HEAD                                   # 8c8b46bf6
git grep -n -w getDivergenceStats -- server client shared scripts
  server/services/friction-divergence-evaluator.ts:66:export function getDivergenceStats(): {
git grep -n -w getXstockActiveDispatchStats -- server        # positive control for the same search
  server/routes.ts:13342 (dynamic import) and :13349 `stats: getXstockActiveDispatchStats(),`, plus tests
git grep -n -w getQueueFailureStats -- server client shared ':!server/tests' ':!*.test.ts'
  ready_to_buy_service.ts:581 (comment), :603 (declaration)
git grep -n -w getSideAgeRows -- (same)                      # routes.ts:4 import, :7743 call
git grep -n -w keyRefusalCounts -- (same)                    # live-pricing-adapter.ts:415, :1227, :1228
sed -n 8192,8212p server/services/active-execution-engine.ts # the 'rejected' branch and recordOpenFailed
sed -n 146,160p server/services/execution/venue-validate.ts  # the catch returns an outcome
sed -n 185,202p server/services/friction-divergence-evaluator.ts; awk for try/catch lines (:95 :114 :117 :153 :198)
sed -n 158,176p server/utils/operation-queue.ts; sed -n 150,185p server/services/market-data/rest-write-keys.ts
sed -n 480,496p and 706,714p server/services/price-cache.ts; sed -n 455,464p and 490,500p server/services/rtb-refresh-service.ts
sed -n 926,940p server/core/calculations/level-basis.ts; sed -n 2744,2762p server/services/signal-orchestrator.ts
sed -n 906,912p server/services/trade-safety.ts; sed -n 298,301p server/asset_classes/xstock_spot/active-dispatch.ts
sed -n 8683p, 18002p, 7743p server/routes.ts
```

**Cannot see.** A reader reaching a getter by a computed name or through an `any` receiver would not show in these greps; the census of `any`-receiver calls (`anycalls.json`, OBJ4_REWALK_RUN1, every member call on an `any` receiver in the root file set) holds neither `getDivergenceStats` nor `getQueueFailureStats` (0 matches each; control: `getPortfolioMetrics`, U84's known instance, 1 match). A computed name (`x[k]()`) is outside that census too. The census lines marked "area" in the helper's table are a few lines approximate and are not cited above. `scripts/` was searched for `getDivergenceStats` only.
