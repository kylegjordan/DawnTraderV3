# B-ENTRY-GATE increment E — STEP 4 CHANGE LIST (the refresh acts only on a usable ask)

owner: CC-B (NEW Claude) · batch `B-ENTRY-GATE` (`#1224`), increment E (sub_batch) · Step 2 CLEARED by Langston `1585506550217445407` at `b6a723b76`; pre-audit `Scope Files/B_ENTRY_GATE_INC_E_PRE_AUDIT.md` (r4 at `b900a31ea`).

## What changed, and why (plain)
The RTB refresh reads a live ask for each queued plan, then asks the retirement decision whether that ask can be acted on. An ask can be fresh when it is read and stale by the time it is decided (`ask_expired`). Before E, the decision said "no price" but four consumers in the same block still used the ask. After E, every consumer that acts on the price uses only the ask the decision ruled usable. The shadow archive, which only measures, keeps writing and now records why the decision ruled as it did.

## Files
| file | change | plan item |
|---|---|---|
| `server/core/rtb/rtb-price-retirement.ts` | NEW exports `usableAsk(ask, decision)` (the ok ask when the action is `inside` or `hold_breach`, else `null`; gated on the ACTION, never a reason string, C-1) and `unusableReason(ask, decision)` (the decision's own `unpriced` reason, else the ask's). `hold_breach` usable is LEFT INTENTIONALLY (P1). | P1 |
| `server/core/rtb/ready_to_buy_service.ts` | import both; `const _rpUse = usableAsk(_rpAsk, _rp.decision)` after the shadow call; `_rpPriced`, `_tallyPricedHour`, the re-price gate (`if (_rpUse)`), its `ask:` and its log line read `_rpUse`; the shadow call keeps `if (_rpAsk.ok)`; the shadow row gains `reason: decision.action === 'inside' ? null : decision.reason`. `_tallyPriceOutcome` and the retire branch untouched. | P2, Δ7 |
| `server/tests/unit/b-entry-gate-inc-e.test.ts` | NEW, 14 tests: the predicate over all four actions, four `unpriced` reasons (one invented, proving C-1) and `ok:false`; the case E exists for end to end through `decideRetirement` (fresh at read, expired at decide ⇒ not usable) with its control; a source fence bounded by two asserted anchors: exactly one `_rpAsk.ok` read after the decision (the shadow), the three acting sites on `_rpUse`, the shadow row's `reason`. | P3 |
| `server/tests/unit/b-entry-gate-priced-pass.test.ts:65`, `b-entry-gate-reprice.test.ts:103`, `b-entry-gate-inc-b.test.ts:96` | the three existing fences that pinned `_rpAsk` at those sites now pin `_rpUse`. `priced-pass.test.ts:22` (the stamp) unchanged, as P3 requires. | P3 |

## Proof
- Mutation, each against the new file (revert one site, run, restore): tally back to `_rpAsk.ok` → 2 fail; `_rpPriced` back to `_rpAsk` → 2 fail; re-price gate back to `_rpAsk.ok` → 2 fail in the new file, 3 across the four fence files (`b-entry-gate-reprice.test.ts` P6 also fails; Langston's count, re-run 2026-12-24); shadow `reason` removed → 1 fail; predicate widened to "anything but retire" → 5 fail.
- Entry-gate + RTB refresh files: 14 files, 211 passed (before the new file); new file 14/14.
- `check-tsc-baseline` 313 = 313; `mutation-anchor-check --ci` 0 findings (the new fence uses string anchors asserted present, not registered harness anchors); `db-helper-retire/validate` OK.

## Not changed, stated
- No migration, no setting, no threshold (KD-207 r4: outcome-neutral for calibration; populations move, see P6 / A-10).
- P4: no new log line. The EntryWindow skip line now names `ask_expired` / `stop_not_finite` when it fires.
- P5 deploy placement and the incremental capture are Step 6/7 obligations; the `DEPLOY_WINDOWS` `until_event` amend waits for PM's post after the release window.
- Reach of the action gate, stated: an `ok` ask on a class outside `RETIREMENT_PASSES_REQUIRED` (decision `unpriced:class_unsupported`) is now not usable either. Today both live classes are in the table, so no live pass moves; a future class enters the table to be priced (C-1, one rule).
- `unusableReason` for `ok:false` returns the same reason as before (the decision carries the ask's own reason); the `not_usable_<action>` arm is unreachable today (only `retire`, which returns before the consumers).

## STEP 4 — PROCEED (Langston `1585522300919218359`, at `1a486f38f`)
He re-ran the nine source-fence assertions at both refs (9/9 at `1a486f38f`, 8/9 fail at `b6a723b76`) and measured the `class_unsupported` reach (only `crypto_spot` and `xstock_spot` in `rtb_signals` and with a promotion max-age row). Test counts, tsc and anchors discharge at CI, not at his review. One item, no change to E: `hold_breach` can still delete an xStock plan on pass 1 through the NetEV gate; recorded on `#1224` (RUNNING_ISSUES, 2026-12-24 entry) with the measurement owed before Step 10. Standing: the P5 `until_event` amend before Step 6. Step 5 gates on a finished run containing `1a486f38f`.
