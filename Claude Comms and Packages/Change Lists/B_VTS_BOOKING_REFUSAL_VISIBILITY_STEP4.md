# B-VTS-BOOKING-REFUSAL-VISIBILITY (#1130, row 3b) — STEP 4 CHANGE LIST

**READY AT:** code `140656e78` + tsc baseline sync `d14dd3db2` on `origin/migration/aws-supabase` (this change list is the commit after them).
**Owner:** CC-C (ANALYST Claude). Offline under PM's order: no deploy, no staging or database read, stop before Step 6.

## DISPATCH HEADER (workflow-04 three fields)
| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `non_architecture` (scope header line 7) |
| ii | DOC SET, ROW BY ROW | SCOPE — **present** `Scope Files/B_VTS_BOOKING_REFUSAL_VISIBILITY_SCOPE.md` · PRE_AUDIT — **present** `Scope Files/B_VTS_BOOKING_REFUSAL_VISIBILITY_PRE_AUDIT.md` · COMPLETION_REPORT — **absent** (Step 11) · BATCH_CATALOG — **absent** (Step 10) · PHASE_HISTORY — **absent** (Step 10) · SYSTEM_MANUAL — judged **applicable** (the post-signal classification of six reasons changes what "strategy null" means) → Step 10 · SYSTEM_IMPACT_MAP — judged **applicable** (new module, two endpoint fields, panel sections) → Step 10 · SPRINT_TO_LIVE_PLAN row 3b — **required at close** · RUNNING_ISSUES #1130 — Step 10 · DEPLOY_WINDOWS row §D.4 — filed at Step 6 (after release-done) · GOVERNANCE_EXCEPTIONS §D.5 — filed at Step 6 |
| iii | STEP-2 REFERENCE | pre-audit r0.9 + FOLD-3 at `910b53bea` (Langston cleared r0.7 1586524983394566247; cleared at ba8b1f0a1, 1586526327723266059) |

## FILES — `git show --stat 140656e78` (15) + `d14dd3db2` (1)
NEW `shared/vts-booking-visibility.ts` (types) · NEW `server/core/trading/vts-booking-refusal.ts` (registry, merge, builder) · `server/services/vts-runner.ts` · `server/asset_classes/xstock_spot/eval-cycle.ts` · `…/scanner.ts` · `server/routes/vts.ts` · `server/routes.ts` · `server/types/virtual-trade.interface.ts` · NEW `client/src/components/vts/vts-booking-refusal-sections.tsx` · `…/vts-filter-diagnostics-panel.tsx` · `…/vts-shared.tsx` · tests: NEW `server/tests/unit/b-vts-booking-refusal-visibility.test.ts`, NEW `client/src/components/vts/vts-booking-refusal-sections.test.tsx`, `b-sizing-inc2d-vts-null-reason.test.ts`, `b-price-side-8a-p4c-inc3b-entries.test.ts` · `.tsc-baseline.json` (d14dd3db2).

## LOAD-BEARING HUNKS

### P1 — one typed registry (new `vts-booking-refusal.ts`)
`VtsBookingRefusalFixed` (9 literals) + `` `level_rebase_${string}` ``; `VTS_BOOKING_REFUSAL_LABELS satisfies Record<…>`; compile-time closure `const _vtsBookingUnionIsClosed: string extends VtsBookingRefusalReason ? never : true = true`; `bookingRefusalGate` (`maker_marketable` | `entry_ask`). Crypto booking returns call `refuseVtsBooking(reason)` (typed `setNullReason`); xStock `_xRefuseBooking(reason: VtsBookingRefusalReason, …)` and the inline marketable block use the typed literal.

### P2 — classification table (vts-runner.ts, `classifyVtsNullReason`)
```ts
const VTS_CRYPTO_BOOKING_REFUSALS: readonly VtsBookingRefusalFixed[] = [
  'maker_marketable_dropped','taker_no_entry_ask','ask_at_or_through_target',
  'ask_at_or_through_stop','entry_window','booked_price_invalid'];
const VTS_POST_SIGNAL_STAGE = new Map<string,{stage;gate}>([
  ['net_ev_rejected', { stage: 'sqe', gate: 'sqe' }],
  ['duplicate_position', { stage: 'tcl', gate: 'tcl' }], … (six rows: gate = stage, unchanged)
  ...VTS_CRYPTO_BOOKING_REFUSALS.map((r) => [r, { stage: 'tcl', gate: bookingRefusalGate(r) }]),
]);
```
The archive's `gateDecision.gate` now comes from the table (`mappedGate`), so a booking refusal (`maker_marketable`|`entry_ask`) stays distinguishable from a capacity refusal (`tcl`). A KNOWN-INCOMPLETE comment names the pre-booking gates and reasonless returns still filed as nulls (scope §6 call 3).

### P3 — twin outcomes (vts-runner.ts `maybeOpenTwin`)
```ts
export async function maybeOpenTwin(input, deps: TwinDeps = LIVE_TWIN_DEPS) {
  const out = input.outcomes ?? {};                 // C-1: before the try
  count('attempted');
  try { … each return counts exactly one: skip:chosen_missing | disabled | skip:<planTwin reason>
        | skip:<refuseTakerBooking> | skip:entry_window | skip:booked_price_invalid ; then
        await deps.persistTwin(twinTrade); … log TWIN_OPENED; count('opened');
  } catch (e) { count(e instanceof TwinSettingsUnresolved ? 'failed:settings_unresolved' : 'failed:other'); … }
```
Settings reads (`twin_enabled`, `maker_max_pending_ms`, `entry_window_worse_side_frac`) go through `twinSetting()`, so a throw is classified by SITE, never by message. `LIVE_TWIN_DEPS.persistTwin` is the previous inline insert block moved verbatim (insertOpenTrade, stamp copy, `openVirtualTrades.set(twinTrade.id, …)`; `twinTrade.id === twinId`, and the planTwin overlay carries no `id` — `pending-maker-logic.ts` overlay fields read).

### P4 — one merge, both windows
`addTwinOutcomes(into, from)` in the new module (absent record adds nothing; non-finite skipped). Crypto rolling loop: `if (snap.twinOutcomes) addTwinOutcomes((aggregated.twinOutcomes ??= {}), snap.twinOutcomes);`. xStock lifetime: the same call after the gridTags merge. The hard-coded lifetime initializer and `makeEmptyXstockCycleCounters` both carry `twinOutcomes: {}` (C-2). Test seam `_setVtsEvalHistoryForTest` (precedent `_vtsVenuePauseNowForTest`).

### P5 — endpoints
crypto `/api/vts/filter-diagnostics` (v1.7→**v1.8**): `...buildVtsBookingVisibility('rolling_24h', {reasons: nullReasonDetail, rejected: signalsRejected, twinOutcomes}, lastCycle…)`. xStock `/api/xstocks/filter-diagnostics` (v2.2→**v2.3**): `'since_process_start'`, `lt.nullReasonAggregate` / `ec.nullReasonAggregate`, `rejected` = `vtsEvaluation.signalsRejected` / `ec.signalsRejectedBySQE`. Derived from maps already counted — no second counter. A null window gives `windowed: null`, never zeros.

### P6 — panel + conservation
`BookingRefusalAndTwinSections` mounted outside the Setup Nulls total, on every tab; paper/live render `NOT INSTRUMENTED — not counted on this path yet, row 8a (#1083)` and `not applicable: the twin exists only on the VTS`. The per-evaluation null-counting block is moved verbatim into exported `countVtsNullOutcome` (53/53 lines identical after whitespace strip, `vtsEvalCounters`→`counters`); the cycle calls it once per null evaluation.

## JUDGEMENT CALLS — PLEASE ATTACK THESE
1. **Window labels are lane-aware.** The xStock tab mounts the same panel with lifetime counts, so the three relabelled rows read the server's `window` (fallback by class for an older build). A hard-coded "rolling 24 h" would be false on xStock. **The card subtitle "24-Hour Rolling — …" is still false on xStock (pre-existing) and I did NOT change it** — out of scope; say if you want it folded.
2. **Labels travel in the payload; types live in `shared/`.** The client cannot import server code, and a second client-side label table would be a copy.
3. **The closure check is in the module, not a test**, because `tsconfig` excludes `*.test.ts`, so a `@ts-expect-error` in a test is never type-checked.
4. **The `countVtsNullOutcome` extraction** is a move for testability inside the batch's own P6 (conservation by behaviour, not by source text). Verbatim, verified line for line.
5. **tsc 309 → 301, baseline synced at `d14dd3db2`.** The −8 is `quantPatternDetected`/`quantPatternNoDetection`: written on the snapshot, never declared (TS2561 ×2, TS2551 ×6 in vts-runner). Declaring them on `VTSEvalSnapshot` clears them by cross-file propagation. My first push left the baseline unsynced and the guard refused other sessions' pushes until d14dd3db2 (NEW Claude flagged it).
6. **`opened` is counted after the TWIN_OPENED log**, so a throw between `persistTwin` and the count would book `failed:other` for a twin that exists. The code between them is two template strings and a `console.log`; I judged it not worth a second try block.

## TESTS
- `b-vts-booking-refusal-visibility.test.ts` (39): P1 registry. P3 17-case outcome matrix via the `TwinDeps` stub, plus the identity check, concurrency (25 parallel), and `outcomes: undefined` still opening the twin. P4 merge, the xStock initializer, and the crypto rolling window with one pre-deploy snapshot beside one carrying the record. P5 builder. **P6 conservation**: a fixture cycle run under the BEFORE table (booking rows removed) and the AFTER table:
  - Δ conditionsNotMet = −X, Δ strategy nulls = −X, Δ signalsRejected = +X;
  - the pool split holds per pool;
  - per strategy: nulls −Xₖ, preRejection +Xₖ, rejected +Xₖ, with ΣXₖ = X (X = 7);
  - reason maps unchanged; the Net-EV count unchanged (control).
- `vts-booking-refusal-sections.test.tsx` (8, jsdom): the VTS numbers and share; the paper/live states, with the VTS counts present in the payload and absent from the card; the xStock window; the older-build state; the mismatch flag; the three relabelled rows on both lanes.
- 64 test files touching the changed code: **1072 pass**. Mutation: changing the settings classification to `failed:other` fails exactly the 2 settings cases.
- One red, local only: the Central Clock census test walks a gitignored `.claude/worktrees` copy (5 subscribers in the repo, 8 in that copy). It does not run in CI.
