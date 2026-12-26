# OBJ-2 class A — chunk Q05 settled (method r4 + amendment 1)

Pin `8c8b46bf6`. Inputs `inputs/Q05.tsv` (18 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q05_READER_B.md`; diff `python OBJ2_DIFF.py Q05`. Every DISAGREE settled by me at the pin; losing reading verbatim.

## Counts
| class | rows |
|---|---|
| AGREE | 12 (A074-A080, A086, A088-A091) |
| WILDCARD-only difference (counted apart) | 1 (A081: both RECLASS-C logged on the tallied legs; reader B adds a silent w1 on `absent`) |
| DISAGREE, settled for A | **0** |
| DISAGREE, settled for B | **4** (A082, A083, A084, A087) |
| **UNREADABLE live-key leg, out of the A:B denominator** (Langston 1586415509199523880 item 2) | **1** (A085; A083 restored, Langston 1586424724697649218 correction 1) |
| DISAGREE, settled for neither | 0 |

**Running total (Q01-Q05), as re-cut under amendment 2 and correction 1:** 1 for A : 23 for B over 24 scored disagreements; 1 unreadable (A085). *(Was 1 : 24 over 25 — the two undeployed legs were scored; that was a wrong-population error on the headline figure.)*

## Settled rows
| id | lead | reader B | settled | basis at the pin |
|---|---|---|---|---|
| A082 | A-CONFIRMED ("enclosing catch supplies no value") | RECLASS-C logged | **RECLASS-C logged (for B)** | The catch at `ready_to_buy_service.ts:1241-1244` logs and leaves the re-price null; the pass then uses the refreshed or stored economics (`:1279-1282`), and for maker plans the SQE's `:357` branch never reads the setting, so the row is reconfirmed on stored values. The catch supplies no value itself, but the path goes on with a stored one. |
| A083 | RECLASS-C logged | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED (for B)** — restored to the denominator: the key is unseeded at the pin as well as at the deployed sha, by design (`plan-age-limit.ts:8`, `b-entry-gate-plan-age.test.ts:37-39`, ADJUSTMENT_FRAMEWORK KD-34), so the zero is an ordinary state like A203, not an undeployed leg (Langston 1586424724697649218 correction 1) | Absent row: `plan-age-limit.ts:19` returns `'off'` and the promotion goes on with the stale-plan limit skipped, logged once (`:1898-1903`). A skipped gate is NFC, the class used for A004 and A015-A019. **By design:** the B-ENTRY-GATE close has the stale-plan limit OFF, and there is no live row. Class records the behaviour; intent goes to the write-up. |
| A084 | RECLASS-C logged | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED (for B)** | **Basis corrected:** `:1923` reads `entry_gate.promotion_price_max_age_ms` (the P7 priced-pass gate), not a second plan-age read. Absent: `:1928-1933` logs `PRICE_AGE_GATE_OFF` once and the priced-pass requirement is skipped. A throw refuses (`:1924-1926`), so the least safe is the skipped gate. Live leg STAMPED (2 live rows; file changed in the gap). |
| A085 | RECLASS-C logged | NOT-FAIL-CLOSED | **UNREADABLE live-key leg — not scored** (code path reads NFC as below) | Absent: `:2211` skipped, `:2224` returns `off` after a once-per-key warn; the cap is 0 so it never fires (`:2036`) and a refused row is deleted, not parked. Skipped cap = NFC. |
| A087 | RECLASS-C both | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED (for B)** | Absent: `:2899` is false and the re-entry cooldown is skipped silently; throw: `:2946-2947` warns and the queue write proceeds. The comment calls it churn hygiene, not a safety gate; mechanically it is a skipped gate. |

## A method caveat this chunk exposed (for Langston)
**The pin is ahead of what staging runs.** Staging runs `bf656884c` (deployed 2026-12-07); B-RTB-PROMOTION-RETRY-STORM (`e940b9585`, 2026-12-04 Step 3) is on the branch at the pin and **not** in the deployed sha (`git merge-base --is-ancestor` false). So `rtb_promotion` has no live rows because its migration has not run, not because a row was lost. The live-key read classifies the deployed table against pinned code; where the two differ, "absent today" can mean "not yet deployed". Each settle names this where it applies; A085's class is unchanged (the code path is the same once deployed, and the row's absence behaviour is what is classed).

## Spot-checks (amendment 1)
- A078-A080 (agreement, RECLASS-C logged): same `:1241` catch family as A082. Holds.
- A091 (`index.ts:525`, boot): NOT RE-READ.

## Losing readings, verbatim
| A082 | A-CONFIRMED | `core/rtb/ready_to_buy_service.ts:1232` `worseSideFrac: getCachedNumberRequired('entry_gate', 'entry_window_worse_side_frac',` ; `services/module-constants-service.ts:498` `throw new Error(` | throws; enclosing catch at :1241 supplies no value | REACHED: services/rtb-refresh-service.ts:536 .. index.ts:511 |
| A083 | RECLASS-C | `core/rtb/ready_to_buy_service.ts:1891` `_p11Limit = getCachedConstant('entry_gate', 'rtb_plan_max_age_ms', { exchange: '*', assetClass: _p11Class ?? '…` ; `core/rtb/ready_to_buy_service.ts:1898` `if (_p11 === 'off') {` ; `core/rtb/ready_to_buy_service.ts:1902` `console.log('[B-ENTRY-GATE][P11][PLAN_AGE_LIMIT_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entr…` | logged once; gate off | REACHED: services/active-execution-engine.ts:7399 .. index.ts:620 |
| A084 | RECLASS-C | `core/rtb/ready_to_buy_service.ts:1923` `_p7Limit = getCachedConstant('entry_gate', 'promotion_price_max_age_ms', { exchange: '*', assetClass: _p11Clas…` ; `core/rtb/ready_to_buy_service.ts:1928` `if (_p7Limit === undefined) {` ; `core/rtb/ready_to_buy_service.ts:1932` `console.log('[B-ENTRY-GATE][P7][PRICE_AGE_GATE_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entry…` | logged once; gate off | REACHED: services/active-execution-engine.ts:7399 .. index.ts:620 |
| A085 | RECLASS-C | `core/rtb/ready_to_buy_service.ts:2207` `raw = getCachedConstant('rtb_promotion', name, { exchange: '*', assetClass: cls ?? '*', strategy: '*', regime:…` ; `core/rtb/ready_to_buy_service.ts:2211` `if (raw !== undefined) {` ; `core/rtb/ready_to_buy_service.ts:2220` `? 'a refused or capped row is DELETED instead of parked (the pre-batch behaviour)'` | logged once; feature off | REACHED: core/rtb/ready_to_buy_service.ts:1950 .. index.ts:620 |
| A087 | RECLASS-C | `core/rtb/ready_to_buy_service.ts:2897` `const _cooldownMin = getCachedConstant<number>('exit_integrity', 'post_stop_reentry_cooldown_minutes',` ; `core/rtb/ready_to_buy_service.ts:2899` `if (typeof _cooldownMin === 'number' && Number.isFinite(_cooldownMin) && _cooldownMin > 0) {` ; `core/rtb/ready_to_buy_service.ts:2947` `console.warn('[P19-B8.5][REENTRY_COOLDOWN] guard errored (queue proceeds — churn hygiene, not a safety gate):'…` | absent row is silent, throw is logged; cooldown not applied | REACHED: services/signal-orchestrator.ts:1793 .. index.ts:620 |
