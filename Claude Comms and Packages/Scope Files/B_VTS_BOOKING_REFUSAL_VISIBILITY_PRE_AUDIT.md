# B-VTS-BOOKING-REFUSAL-VISIBILITY — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture (kept from the scope; the reader census below asks Langston to confirm, §A9)
batch: row 3b, `#1130` · owner CC-C (ANALYST Claude) · scope r0.3 at `d0b674788` (approved, Langston `1586512917657034875` on `eb4e47f12`, board Review = Approved)
revision: **r0.9** — **STEP 2 CLEARED** (Langston `1586524983394566247`, covering `6811cc181..129731727`; class `non_architecture` stands) with four conditions, folded here: C-1 (P3 seam), C-2 (P4 xStock initializer), C-3 (P8 governance set + the GOVERNANCE_EXCEPTIONS open row), C-4 (citations quoted with their text).
previous revision: **r0.8** — Langston's delta ruling `1586523439940898859` (r0.5+r0.6 stand) adds two folds: FOLD-1 the rolling Signals Rejected label (P6), FOLD-2 a freshness assertion on the last-cycle snapshot (§D.3, Step 7).
previous revision: **r0.7** — Langston's PM-concurrence ruling `1586521959687127194` (the later ruling; it governs over the r0.4 clearance) adds two items, folded here: the Cross-Cutting Runtime State registry read for `twinOutcomes` (§A10) and a stated mutual-exclusion check for the schedulers that reach `maybeOpenTwin` against the per-cycle counters (§A5b).
previous revision: **r0.6** — Langston Step-2 CLEARED r0.4 (`1586521294357266503`) with one binding condition, folded here: `quantSignalsRejected`/`patternSignalsRejected` in the census and the identity; his two notes folded (P3).
previous revision: **r0.5** — PM step check `1586519354793791575` folded: ledger search (§A11), per-hop census (§A5a), audit-aids rows for every changed component (§B), System Impact Map read per component (§A10). The census overturned one r0.4 statement (§0, §D.4).
previous revision: **r0.4** — Langston Step-2 send-back `1586518280942919902` folded (BLOCKER: two settings reads in the twin; three corrections; census gap; denominator labelling). Class ruled to stand.
ref audited: `e9a47d969` (`origin/migration/aws-supabase`, clean tree) unless a line says otherwise
PM order (`1586491247747670157`): Steps 1 and 2 offline. **No code, deploy, staging read or database read in this step**; every database or staging read is listed in §D as a post-release item.

---

## 0. PREVIOUSLY STATED vs NOW

- **PREVIOUSLY STATED: six booking refusals (one set for both lanes). NOW: crypto six; xStock nine fixed reasons plus the open `level_rebase_*` family. REASON:** Langston BLOCKER-1 on r0.1, re-derived from the call sites at `34cd39943` and again at `e9a47d969` (§A2).
- **PREVIOUSLY STATED: ten twin outcomes. NOW: twelve non-opening outcomes plus `twin_disabled` (thirteen non-opens), and the opened path. REASON:** Langston BLOCKER-2; the first count was read off a code comment rather than the branches (§A4).
- **PREVIOUSLY STATED (sprint row 3b cell): "the five reasons" and "the two twin refusals". NOW: the counts above. REASON:** the row text predates B-ENTRY-GATE (`entry_window`, `#1224`), the `#1250` P5 rebase family and the depth refusals; updated in this commit (Langston condition 4).
- **PREVIOUSLY STATED (r0.4 §D.4): a restart inside the observation window empties the crypto rolling-24h window. NOW: false — the window is restart-durable. Each cycle's snapshot is appended to `logs/vts_eval_history/<UTC date>.json` (`persistVtsEvalSnapshot`, `vts-runner.ts:429-446`) and reloaded on module load (`hydrateVtsEvalHistory`, `:397-427`, called `:454`); `dt-deploy` runs `git reset --hard` (`scripts/dt-deploy.sh:512`) and `logs/` is ignored (`.gitignore:35`), so a deploy leaves it. The real hazard is the opposite one: for 24 h after the deploy the crypto window MIXES old-build snapshots (refusals in `conditionsNotMet`, no `twinOutcomes`) with new-build ones. The xStock lifetime counters are the in-memory ones and DO reset on restart (`scanner.ts:951`). REASON:** PM step-check census (item 2).
- **PREVIOUSLY STATED (r0.3 §A4/P3): one settings read can throw inside the twin. NOW: two — `resolveTwinEnabled` at `vts-runner.ts:5496` (every attempt) and the entry window at `:5543`; the helper wraps every reachable settings read, as a rule. REASON:** Langston Step-2 BLOCKER `1586518280942919902`.
- **PREVIOUSLY STATED (r0.3 §B line 1): xStock adds four fixed literals. NOW: three; the union is nine fixed literals plus the rebase prefix. REASON:** Langston correction 3.
- **PREVIOUSLY STATED (scope §7): the `DEPLOY_WINDOWS.jsonl` open row is filed in the Step 2 commit. NOW: drafted in full here (§D.4), filed after PM's release-done post, and it gates Step 6. REASON:** PM `1586509694355243019`, then Langston's amendment `1586514260048093439` (the two-part precedent of rows 115 and 52a).
- **PREVIOUSLY STATED (scope OBJ-4 criterion): the Setup Nulls Section Total moves toward 100% after OBJ-1. NOW: struck; replaced by the conservation identity (§A7, §D). REASON:** Langston condition 5: the refusals leave numerator and denominator together, so the share is blind to them.
- **PREVIOUSLY STATED (scope OBJ-4): paper/live cells read "not applicable". NOW: booking refusals read "NOT INSTRUMENTED — not counted on this path yet, row 8a (`#1083`)"; twin outcomes read "not applicable: the twin exists only on the VTS". REASON:** Langston conditions 2 and 7.
- **PREVIOUSLY STATED (scope OBJ-3): `bookingRefusals` filled "by each lane at its refusal sites". NOW: derived at the endpoint from the one count each lane already keeps, through one typed membership rule. REASON:** Langston's two-homes item (§A6, plan P3).

---

## A. THE AUDIT

### A1. Crypto: how a booking refusal is counted and archived today

**Code, at the ref.** `generatePhase10Signal` refuses an entry booking with `setNullReason(<reason>)` then `return null` at five sites. Lines are relative to the block starting `vts-runner.ts:2480` and confirmed by `sed`: `maker_marketable_dropped`, `taker_no_entry_ask`, `refuseTakerBooking`'s `ask_at_or_through_target` / `ask_at_or_through_stop` (`entry-booking.ts:31-36`), `entryWindowRefusalAt`'s `entry_window` (`entry-window.ts:15,34`), and `booked_price_invalid`. That is six literals over five sites. **Crypto has no depth, rebase or stop-distance refusal at booking.**

The caller (`vts-runner.ts:6141-6151`) reads the reason and calls `classifyVtsNullReason`. The table it reads, `VTS_POST_SIGNAL_STAGE` (`:1003-1009`), holds six keys and none of them is a booking reason. So each refusal takes the strategy-null branch:
- `byStrategy[k].nulls++`;
- `quantStrategyNulls` / `patternStrategyNulls`;
- `nullReasons.conditionsNotMet++`;
- `nullReasonDetail[reason]++` (`:6211-6220`).

It is archived with `rejectStage: 'strategy_internal'` and `gateDecision.gate = mappedStage` (`:6165-6168`).

**Three neighbours of the booking refusals that are NOT price refusals** (surfaced by the fresh reader, re-derived at the ref):
- **Open-path failures with no reason set:** the unresolved-asset-class return before the pending-maker block (`:2474-2475`) and the `PERSIST_FAIL` return when the `vts_open_trades` insert fails (`:2738-2745`) both `return null` without `setNullReason`. The caller reads whatever the process-global slot holds; the tracker counts a stale slot as `misattributed` but still uses it. These are not booking refusals, so they stay out of the union (P1) and are named on the KNOWN-INCOMPLETE line (P2).
- **Missing settings throw past the counters:** the entry-window read (`:2541`, `getCachedNumberRequired`) and the maker deadline (`:2596`, `resolveMakerMaxPendingMs`) throw on an absent row. The throw is caught by the per-pair `catch` (`:6411` `} catch (error) {`; the warn at `:6412` `console.warn(\`[11.0E.1][VTS] Strategy execution failed …`), which only warns: no counter, no archive row, and **the pair's remaining strategies are skipped for that cycle.** Fail-hard on an absent DB row is the rule (no hard-coded fallback); what is missing is a count of it. Out of scope: §A12 item 2.
- The pre-booking gates (`reentry_cooldown`, `strong_trend_lane_conflict`, `price_past_stop`, `price_past_target`, `:2347-2415`) are also filed as strategy nulls. Scope §6 call 3 already keeps them out; they are on the KNOWN-INCOMPLETE line.

**Provenance (Tier 1).**
- The table: `6ca9d874d`, B-SIZING-DEC-RESTORE 2d FINDING-3. The doc comment at `:995-1002` says, verbatim: *"one table for both … Anything absent from the table is a true strategy null"*.
- The test that fences it: `server/tests/unit/b-sizing-inc2d-vts-null-reason.test.ts`. Its line-27 case asserts only `conditions_not_met`, `''`, `constructor` and `toString` as true nulls, so OBJ-1 needs no change to it, only additions.
- **Disposition (2): relevant, needs updating to today's intent.**

### A2. xStock: how a booking refusal is counted and archived today

Seven `_xRefuseBooking(` callers plus one inline block, at `e9a47d969`. The literal at each call site was read from the code, not from the table:

| site | reason emitted |
|---|---|
| inline `eval-cycle.ts:1072-1089` | `maker_marketable_dropped` (archive gate **`maker_marketable`**) |
| `:1138` | `taker_no_entry_ask` |
| `:1146` | `taker_entry_size_short` / `taker_entry_size_unknown` |
| `:1163` | `refuseTakerBooking` → `ask_at_or_through_target` / `_stop` |
| `:1170` | `entry_window` |
| `:1179` | `` `level_rebase_${_xRb.reason}` `` — `RebaseOutcome` is `RebaseResult \| { ok: false; reason: string }` (`server/core/trading/level-rebase.ts:59`); today's literals `invalid_inputs`, `plan_not_long`, `non_finite_rebase`, `rebased_not_long` (`:177/:178/:222/:223`) |
| `:1185` | `stop_distance_at_fill` |
| `:1212` | `booked_price_invalid` |

**What `_xRefuseBooking` (`:1110-1134`) does with each:**
- increments `signalsRejectedBySQE` (a legacy label; the VTS has no SQE; scope call 4 leaves it alone), the lane's rejected count and `byStrategy.rejected`;
- writes `nullReasonAggregate[reason]` and the lane aggregate;
- archives with `rejectStage 'tcl'`, `gate 'entry_ask'`, and the plan's stop and target attached.

**The lifetime merge** is per key (`scanner.ts:1043-1044`), so a new reason reaches the lifetime map with no code change. **Provenance:** `8a-P4c` 3b (P9, C8; J4; Langston r1 FINDING-1 + RIDER-A), which built `_xRefuseBooking` as "ONE refusal path for every entry-booking reason" (`:1107-1108`). **Disposition (1): correct as is.** The batch reads its count and adds no write.

### A3. The two lanes disagree on the archived gate label (Langston Step-2 item 1)

Under OBJ-1, crypto's booking rows would land as `stage='tcl', gate='tcl'`, while xStock rows carry `gate='entry_ask'`, or `'maker_marketable'` for the marketable drop. Crypto's `tcl` also holds `max_open_trades` and the three cap reasons. **So stage alone cannot tell a booking refusal from a capacity refusal, and a lane-parity read keyed on `gate` would mis-group crypto.**

**Decision: the table carries the gate as well as the stage.**
- The six existing keys keep `gate = stage`, so their behaviour is unchanged.
- Crypto's booking reasons get xStock's labels by reason: `maker_marketable_dropped` → `maker_marketable`; the other five → `entry_ask`.
- This is plan P1.

### A4. Twins: every non-opening outcome of `maybeOpenTwin` (`vts-runner.ts:5483-5583`)

There is one function and two callers: crypto `vts-runner.ts:2762` and xStock `eval-cycle.ts:1491`. Code search returns exactly those two uses plus the import at `eval-cycle.ts:65`. Census shows one entry point reaching it: the VTS loop's `setInterval` (`:6512`) via `vtsService.start()` (`:6585`). The xStock eval cycle shows `NOT REACHED` by resolvable import because it is loaded by string; see §B.

| # | outcome | where | today |
|---|---|---|---|
| 1 | chosen trade missing | `:5486-5489` early return | `console.warn`, no count |
| 2 | `twin_disabled` | `planTwin` `pending-maker-logic.ts:211` | silent (comment `:5530`) |
| 3 | `policy_forbidden` | `:212`, `:216` | log |
| 4 | `alternate_inadmissible` | `:219` | log |
| 5 | `marketable_maker` | `:229` | log — **UNREACHABLE today** (see below) |
| 6 | `degenerate_fallback` | `:231` | log |
| 7 | `no_entry_ask` | `:235` | log |
| 8 | `chosen_leg_unpriced` | `:238` | `console.error` |
| 9 | `ask_at_or_through_target` / 10 `_stop` | `:5536-5540` | log |
| 11 | `entry_window` | `:5543-5546` (reads `getCachedNumberRequired('entry_gate', …)` inside the try) | log |
| 12 | `booked_price_invalid` | `:5550-5552` | `console.error` |
| 13 | **failure** | `catch (twinErr)` `:5580-5583` → `TWIN_FAIL` | `console.error`, no count |
| — | opened | `TWIN_OPENED` `:5579` | log |

**A maker twin cannot be planned today, so rows 5 and the maker deadline are unreachable.** `twinMode` is `'maker'` only when `!pendingMaker && decisionChosenMode === 'taker'` (`pending-maker-logic.ts:221-223`), and that exact case already returned `policy_forbidden` at `:215-217` (B-CLASS-LEG-FILL-MODE: *"recreating it as a twin would violate policy"*). So `marketable_maker` (`:229`) never fires, and `makerMaxPendingMs()` (the thunk at `vts-runner.ts:5508`) is never called inside `maybeOpenTwin`. **Every twin that opens today is a taker twin.** The counter still carries the key (harmless; the record would show zero). The unreachable branch is out of scope: §A12 item 3.

**A missing setting lands in row 13, from TWO reachable reads** (r0.3 said one; Langston's BLOCKER, re-derived at the ref):
- `resolveTwinEnabled(tradeAssetClass)` in `planTwin`'s argument list (`vts-runner.ts:5496`), which is `getCachedNumberRequired('maker_taker','twin_enabled', classKey(assetClass)) === 1` (`maker-taker-config.ts:78-80`). It runs on **every** twin attempt, so it is the common case.
- the taker twin's entry-window read (`:5543`), reached only past three gates.

Both use the fail-hard getter, which throws a plain `Error` on an absent row (`module-constants-service.ts:497-500`). Everything else in the `planTwin` call (`:5497-5515`) is `input.*` or a constant; `makerMaxPendingMs` is the unreachable one. Without the first site wrapped, an absent `twin_enabled` row would be filed `failed:other`, and "the twin switch is unreadable" would be indistinguishable from `twin_disabled`; the attempts identity would still balance, so it could not catch it. **A plain `Error` cannot be told apart by type, and matching its message would be a matching-name check.** So the plan classifies it by WHERE it threw (P3).

**Provenance (Tier 1).**
- The twin: P19-B7.2c, extracted to the shared `maybeOpenTwin` by P19-B7.2d (`127c6d845`, "wire maker/taker decision + pending/twin lifecycle into the xStock VTS lane (#434)").
- The planTwin skips: B-CLASS-LEG-FILL-MODE and 8a-P4c.
- The post-plan refusals: 8a-P4c 3b and B-ENTRY-GATE.
- None of them was built with a counter. `#1130` (Langston, 8a-P4c 3b Step-4 r2) is the ruling that this is a rule-24 outcome (2), unaddressed.
- **Disposition (2).**

### A5. The rolling-24h trap (crypto) — a fixed field list silently drops new keys

The crypto panel reads `vtsEvaluation` from `getVTSEvalRolling24h()` (`vts-runner.ts:456`). That aggregator adds fields one by one; `nullReasonDetail` is merged per key at `:569-573` and `gridTags` at `:520-523`.

**Precedent, my own: F-G-1 `0a176ad2a`.** Verbatim: *"the rolling-24h aggregator is a FIXED LIST of explicit field additions, so those keys would have been present in the per-cycle snapshot and ABSENT from the rolling window the route serves."* **Any new counter must be one record with one generic per-key merge in both the crypto rolling aggregator and the xStock lifetime merge (`scanner.ts:1046-1050` shape), or it reaches the cycle snapshot and never the tab.** Plan P2 and P4.

### A5a. Census at every hop — who writes, mutates, deletes or resets, and schedules each store this batch changes (PM step check item 2)

| store | writes / mutates | deletes or resets | schedules work against it | readers |
|---|---|---|---|---|
| crypto per-cycle `vtsEvalCounters` (incl. `nullReasonDetail`, `nullReasons`, `byStrategy`, strategy nulls, `signalsRejected`; new `twinOutcomes`) | created fresh per cycle as a local (`let vtsEvalCounters`, `vts-runner.ts:5693`) inside `runPhase10SimulationCycle` (`:5606`); incremented only inside that function and the helpers it passes the object to (`maybeOpenTwin` gets it via the new `outcomes` input) | **reset = a new object each cycle; nothing else resets it** | `runPhase10SimulationCycle` has **exactly two callers**: the first cycle in `startAutonomousSimulation` (`:6504`, run BEFORE the interval exists) and the `setInterval` tick (`:6529`), which skips when `vtsCycleInFlight` is set (`:6522-6527`). The two cannot overlap by construction. | the snapshot push at `:6443-6444` |
| crypto rolling-24h `vtsEvalHistory` | **exactly one in-cycle writer**: `vtsEvalHistory.push(evalSnapshot)` `:6444`; plus the boot hydrate `:414` | pruned to 24 h on write (`:6447`) and on read (`:459`); **no other delete**. Disk: day files are never deleted by the runner; the tiering job moves files older than 35 days off disk (System Impact Map 9d) | the same cycle (write); boot (hydrate) | `getVTSEvalRolling24h` (`:456`; `getLastVTSEvalCounters` `:607` is an alias with no external caller) and `getLastVTSCycleSnapshot` (`:612-615`, the last cycle) — **exactly one external reader of each: `server/routes/vts.ts:1499-1502`** (census prints that file "NOT REACHED by import" because `routes.ts:21138` loads it with `await import('./routes/vts.js')`; read by hand) |
| crypto disk history `logs/vts_eval_history/<date>.json` | **exactly one writer**: `persistVtsEvalSnapshot` `:429-446` (read-modify-write of the whole day file per cycle) | the tiering job (35-day move, System Impact Map 9d); a deploy does not touch it (above) | the cycle; the daily tiering job `45 2 * * *` | the hydrate `:397-427`; the Drift Dashboard reader per 9d |
| xStock per-cycle `cycleCounters` (incl. `nullReasonAggregate`) | built per cycle (`eval-cycle.ts:309`); `nullReasonAggregate` increments at `:576/:656/:705/:810/:912/:961/:1013/:1072/:1116` (the last is `_xRefuseBooking`) | replaced each cycle (`scanner.ts:950` stores the last one) | **one scheduler**: the central-clock subscription `scanner.ts:235` | `lastCycleEvalCounters` → `routes.ts:7874` |
| xStock lifetime `evalCountersLifetime` | **exactly one writer**: created at `scanner.ts:952-985`, merged at `:986-1050` | **reset only by a process restart** (comment `:951`); no code path nulls it after creation (only the initial `null` at `:194`) | the same clock subscription | **exactly one reader**: `routes.ts:7329` (→ `:7688`, `:7771`) |
| `signal_eval_archive.reject_stage` | the archiver write site `signal-eval-archiver.ts:552` | the kill switch drops `pre_filter`/`strategy_internal` when off (`:504-512`); retention is by partition (System Impact Map data-archive row 10) | fire-and-forget per refusal | §A8 |

### A5b. Mutual-exclusion check — the schedulers that reach `maybeOpenTwin`, against the per-cycle counters (Langston `1586521959687127194`; skill: two or more schedulers over one component)

`maybeOpenTwin` has **exactly two callers** (`vts-runner.ts:2762`, crypto; `eval-cycle.ts:1491`, xStock), reached by **three** scheduler paths:

| path | what makes it exclusive (or not) | line |
|---|---|---|
| crypto first cycle | `startAutonomousSimulation` **awaits** the first `runPhase10SimulationCycle()` to completion before `isAutonomousRunning` is set and before the interval is created — it cannot overlap the interval | `vts-runner.ts:6504` `await runPhase10SimulationCycle();`, then `:6510` `isAutonomousRunning = true;`, interval created `:6512` `autonomousLoopInterval = setInterval(async () => {` |
| crypto interval | skips the tick when `vtsCycleInFlight` is set; set before, cleared in `finally` | `:6522-6539` |
| xStock clock subscription | one subscription (`scanner.ts:235`) guarded by `isScanning` (`:301`) — **but NOT exclusive by design: after the 25 s hard timeout the guard is force-cleared while the timed-out cycle keeps draining, and the comment accepts a concurrent next cycle** (*"Concurrent next-cycle is acceptable — counters merge cleanly via in-memory accumulator"*) | `scanner.ts:314-329` |

**What that means for the counters this batch adds:**
1. **Crypto vs crypto: exclusive.** One `vtsEvalCounters` object per cycle, one cycle at a time.
2. **Crypto vs xStock: concurrent, disjoint.** Different schedulers, different counter objects (`vtsEvalCounters` vs the xStock `cycleCounters`, `scanner.ts:741`).
3. **xStock vs xStock: can overlap after a timeout, and stays correct because each cycle owns its counters:** `cycleCounters` is created per `runCycle` (`scanner.ts:741`) and passed down; the lifetime merge (`:952-1050`) contains **no `await`**, so each cycle's merge runs to completion before another can start. A drained timed-out cycle merges its own counts once — no double count, no loss. `lastCycleEvalCounters` (`:950`) is last-writer-wins and can be overwritten out of order; **pre-existing, unchanged by this batch**, and it affects only the xStock "last cycle" column.
⇒ **Binding constraint on P3 (no new exclusion needed):** `maybeOpenTwin`'s `outcomes` input is always the caller's **cycle-local** counter object — never a module-level accumulator. P3's test adds one case: two concurrent calls with distinct `outcomes` objects; each object receives only its own outcome.

**Consequence for the plan:** OBJ-1's new snapshots and the old ones coexist on disk for 24 h. P4's generic merge must treat an absent `twinOutcomes` as empty (old snapshots carry none), and the Step-7 read counts only from the first snapshot written by the deployed build. **Consequence for §D.4:** the window is anchored to the deploy and a restart does not reset it.

### A6. Two homes for one count (Langston Step-2 item 2)

After OBJ-1, both lanes already count every booking refusal in exactly one map: crypto `nullReasonDetail` (`:6195`, now the post-signal branch), and xStock `nullReasonAggregate`. A second, separately written `bookingRefusals` counter would be two homes that can drift.

**Decision: no second counter.** `bookingRefusals` is **derived at the endpoint** from the existing map through one exported membership rule, so there is one count and one membership decision. The membership rule is made **closed by the type checker**, not by a list someone remembers (P1):
- a union type `VtsBookingRefusalReason` of the fixed literals plus the template literal `` `level_rebase_${string}` ``;
- both lanes' refusal funnels take `reason: VtsBookingRefusalReason`, so a new refusal reason that is not in the union **does not compile**;
- `isVtsBookingRefusalReason(r)` is generated from the same union, through a `satisfies Record<…, true>` map plus the prefix. The prefix is **imported from the existing SSOT `LEVEL_REBASE_REASON_PREFIX`** (`server/services/promotion-outcome-class.ts:95`), not re-typed, per Langston. `LEVEL_REBASE_ROW_REASONS` (`:96`) is the **row-reason** set (two of the four, already prefixed), not a label source for all four: a rebase key is labelled from the prefix plus its raw suffix.

### A7. The panel and the Section Total (BLOCKER-3)

The Setup Nulls Section Total (`vts-filter-diagnostics-panel.tsx:1668-1683`) sums `conditionsNotMet + adxGuard + Σ groupDefs keys over nullReasonDetail` over `totalStratNulls`. The intent, from B-NEW-11 (2026-05-13; carried into this file by the P19-B8.1 extraction `9cdd61d7c`), in the comment at `:1663-1667`, verbatim: *">100% indicates a reason is being double-counted or a pre-eval skip leaked into the section; <100% indicates uncategorized nulls."* The code's amber test is separate, at `:1674`: `sectionPct > 100 || (totalStratNulls > 0 && sectionPct < 95)`.

Today, crypto's booking refusals are **mis**categorized, not uncategorized: each increments `nullReasons.conditionsNotMet` (`vts-runner.ts:6218`), a displayed row inside the Section Total, **and** `quantStrategyNulls`/`patternStrategyNulls` (`:6213-6217`), which make `totalStratNulls` (`panel:1566`). On crypto the panel's `conditionsNotMet` IS this counter (`:6218` → the snapshot → `panel:1631`); the `conditions_not_met` aggregate that `B_SIZING_DEC_RESTORE_PRE_AUDIT.md:681` names is the **xStock** envelope (`routes.ts:7690`). That is why B-NEW-11's drift row never saw them. After OBJ-1 they leave numerator and denominator together, so the share goes from S/T to (S−X)/(T−X): unchanged only when S = T, and moved **away** from 100% otherwise. **The Section Total is structurally blind to this defect; on a lane already drifting, a correct fix can newly light its <95% amber** (Langston condition 5). The verification is therefore the conservation identity, not the share (§D). A "Booking refusals" group placed inside `groupDefs` would push it past 100%, so the new section sits outside it (OBJ-4), with the lane's rejected count as its denominator. That denominator already resolves on both lanes: crypto's snapshot carries `signalsRejected` itself; the xStock endpoint emits it from the lane rejected counts (`routes.ts:7675`, lifetime) and from `signalsRejectedBySQE` (`:7871`, last cycle).

**The two new sections answer `#596` jointly, never alone:** an entry booking refusal kills the whole pair before `maybeOpenTwin` is reached; a twin refusal kills one leg of a pair that opened. No Step-7 read may present either section alone as the representativeness answer.

**Crypto carries none of xStock's extra refusals (three fixed literals plus the `level_rebase_*` family)** (`level_rebase_*`, `stop_distance_at_fill`, `taker_entry_size_short`/`_unknown`). Their homes were xStock work (`#1250` P5 rebase; row 2 increment B depth). Whether crypto should carry them is NOT established here: it is a parity question, not folded (§A12 item 4).

**All six tabs fetch the same endpoint whatever the mode:**
- `CryptoFilterDiagnosticsTab` (`vts-tabs.tsx:158-177`) queries `/api/vts/filter-diagnostics` and passes `modeTail` only to the panel. Paper uses it at `paper-trading.tsx:38-39`, live at `live-trading.tsx:41-42`.

**So paper and live receive the real VTS counts, and OBJ-4 must withhold them on purpose on the `modeTail` render branch** (Langston condition 3). The paper and live cell text is two states, never `0` and never `--`: **booking refusals: "NOT INSTRUMENTED — not counted on this path yet, row 8a (`#1083`)"** (Langston conditions 2 and 7: paper does refuse at booking, B-ENTRY-GATE's worse-side window and the xStock stale-fill block); **twin outcomes: "not applicable: the twin exists only on the VTS"** (true; condition 7). The active path does refuse bookings (`active-execution-engine.ts:8410`); row 8a (`SPRINT_TO_LIVE_PLAN.md:301`, mine, parked at Step 5) is where they become durable. **The binding clause is Kyle's,** quoted at `vts-filter-diagnostics-panel.tsx:343-349`: the data may come from different tables and scanners, but he still wants to see the same tracked metrics.

### A8. Who reads `reject_stage` — the reader census (Langston condition 2)

**Method.** I ran `grep -rn "reject_stage\|rejectStage" server client/src shared` with tests excluded, plus `census --table signal_eval_archive`: 80 raw-SQL lines, mostly `scripts/analysis/*.sql` one-off reads.

**Runtime readers that change behaviour with the stage:**
- **`signal-eval-archiver.ts:507-512` — the pre-filter kill switch.** When `signalEvalPreFilterEnabled` is off, rows at `pre_filter` or `strategy_internal` are dropped. After OBJ-1, crypto booking rows at `tcl` **survive that switch.** The direction is correct, since xStock's already do. Volume is bounded by the booking-refusal rate. Its live value is a post-release read (§D.2).
- `refusal-outcome-resolver.ts:323-337` reads only `fill_policy`, `sqe` and `rtb_revalidate`, so it is **not affected**: the plan restages crypto booking rows to `tcl`, never `sqe`. (A VTS `sqe` row carrying a `signalId` would be picked up there; P2 keeps that out by construction, and P2's test asserts no booking reason maps to `sqe`.) `ready_to_buy_service.ts:1662` writes its own stage and is not affected.

**Analysis consumer that changes with the stage:**
- **`server/scripts/w20c/extract-sql.ts:17`, T-W20C-SCALAR-LEG (row 107, CC-B):** `ARM_SQL = CASE WHEN reject_stage = 'strategy_internal' THEN 'no_fire' ELSE 'fired' END`. Its downstream consumer `server/scripts/w20c/replay.ts:220-222` (`liveDecision`) keeps a reason only for `no_fire` rows. After OBJ-1, crypto booking refusals move from `no_fire` to `fired`, and their reason drops out of the replay. That is more correct, since the strategy did fire, but **a window that straddles OBJ-1's deploy pools two definitions.** Row 107's own pre-audit ruling already bounds every window to one deploy interval (row 107 cell: *"window bounded to one deploy interval"*), and its registered window (the Dec 23-24 captures) predates any OBJ-1 deploy. I tell CC-B once (§E).

**Open windows** (`python scripts/obs-windows.py census < 1-system-manual/DEPLOY_WINDOWS.jsonl`, register last touched at `9bae2ecaa`): 17 `WINDOW` lines, one of them `STALE` (B-WORKFLOW-TRIM). None reads `reject_stage` or the VTS strategy-null counters:
- B-ORCH-BAR-TIME reads the **paper** decline partition;
- B-VTS-CRYPTO-DI-CARRY reads VTS **opens**, which OBJ-1 does not change;
- B-VTS-REPLAY-GAPS reads VTS learning records.

**This census covers the repository.** A hand read kept outside it is invisible to it, and I state that rather than claim absence.

### A9. Change-class check

The only runtime consumer whose behaviour changes is the archive kill switch, and only when that switch is off, keeping rows it used to drop. The only analysis consumer, W20C, is bounded by its own one-deploy-interval rule. No trading decision reads `reject_stage` or these counters: code search found zero readers of `classifyVtsNullReason` outside the loop and its test. **Recommendation: `non_architecture` stands on the `6ca9d874d` precedent. Langston rules.**

### A10. Architecture documents (sources 3, 4) — the System Impact Map read per changed component

| component (System Impact Map row) | upstream | shared state | background execution | blast radius (the map's, then mine) |
|---|---|---|---|---|
| **crypto VTS null-reason classification** — `classifyVtsNullReason` / `VTS_POST_SIGNAL_STAGE` (**no row: gap, closes at Step 10**) | the reason string set by `setNullReason` in `generatePhase10Signal` and the booking path (`vts-runner.ts:2507-2553`) | `vtsEvalCounters` (per cycle) and the archive row's `reject_stage`/`gate_decision` | the VTS cycle (§A5a) | not stated; mine: LOW for trading (no decision reads it), the archive kill switch keeps `tcl` rows it used to drop when off (§A8), and W20C's arm moves (§A8) |
| **VTS byStrategy Counters** (`:1927`) | the cycle's per-strategy increments | rolling-24h window, **"Persisted to `logs/vts_eval_history/`"** | the cycle; boot hydrate | map: LOW (observability only); mine: agrees — the By Strategy columns move at deploy (§B line 3) |
| **twin lifecycle** — `maybeOpenTwin` (`:136`, P19-B7.2d note) | `planTwin` (pure), `resolveTwinEnabled` and the entry-window setting (two fail-hard reads, §A4) | none today; OBJ-2 adds `twinOutcomes` on the per-cycle counters | called from the crypto cycle (`vts-runner.ts:2762`) and the xStock cycle (`eval-cycle.ts:1491`) | map: names the shared seam, silent on counting (**gap, Step 10**); mine: LOW — counting only, the catch still swallows exactly as today |
| **xStock eval cycle booking refusals** — `_xRefuseBooking` (no row of its own; inside the xStock lane rows) | the gate checks at `eval-cycle.ts:1086-1212` | `cycleCounters.nullReasonAggregate` → lifetime merge | the central-clock subscription | not stated; mine: LOW — no change to what is refused or counted; only the archived `gate` value is unchanged (xStock already writes it) |
| **`/api/vts/filter-diagnostics`** (inside the Filter Diagnostics UI row `:1918`) | `getVTSEvalRolling24h`, `getLastVTSCycleSnapshot` | the rolling window | request-driven | map: LOW (UI only) |
| **`/api/xstocks/filter-diagnostics`** (`:1920`) | the map says null reasons are *"Populated from `signal_eval_archive` aggregations"*; **the code serves them from the in-memory lifetime and last-cycle counters (`routes.ts:7688`, `:7771`, `:7874`)** | `evalCountersLifetime`, `lastCycleEvalCounters` | request-driven | map: LOW. **The map row is stale on the null-reason source: corrected at Step 10.** |
| **Filter Diagnostics UI** (`:1918`) | both endpoints, through `vts-tabs.tsx:163/177` and `xstocks-tab.tsx:253/327` | none | none | map: LOW (UI only) |
| **signal eval archiver** (data-archive row 6, `:2406`) | the VTS refusal archive calls | the archive partitions | fire-and-forget | map: per its row; mine: more `tcl` rows retained only while the kill switch is off |
| **`twinOutcomes` and the eval counters as shared runtime state** — the **Cross-Cutting Runtime State, Singletons & Liveness Registry** (`SYSTEM_IMPACT_MAP.md:67`) | the twin outcomes (P3) | crypto: module-level `vtsEvalHistory` (`vts-runner.ts:391`) + its disk files; xStock: the scanner singleton's `diag.evalCountersLifetime` / `lastCycleEvalCounters`. The per-cycle objects are function-local and are not shared state | the crypto cycle and the xStock clock (§A5b) | **the registry has NO row for any of these** — none of `vtsEvalHistory`, `vtsEvalCounters`, `evalCountersLifetime` appears in the registry (lines 67-194: 0 lines; control: the same range returns 4 lines for its own `S19`/`S32` ids). The whole map has two hits, both history notes outside the registry (`:3217` B79.0m.b2, `:3226` B-DIAG-387). Mine: mode-invariant (VTS telemetry, neither paper nor live), restart behaviour differs by class (crypto durable, xStock resets). **Gap: Step 10 adds a registry row** (ID, state and lines, holds, keying, verdict, readers/writers) |
| **app-file tiering** (row 9d, `:2674`) | — (read only here: it moves `logs/vts_eval_history` day files) | the day files | daily | unchanged by this batch; listed because it is the only deleter of the disk history |

- B-DIAG-387 (`:3225-3241`) is the recipe for surfacing a new reject reason; this batch follows it.
- **System Manual:** `:614` covers lane parity and is silent on the reject-stage table and on twin outcome counting. **Gap; closes at Step 10.** No contradiction with the scope.

### A11. Ledger and provenance (sources 5, 6)

- **Ledger search, by symbol and by component** (`grep` over `1-system-manual/BATCH_CATALOG.md` and the 410 files in `Claude Comms and Packages/Batch Completion/`, at `6811cc181`; positive control: `Setup Nulls` returns 3 catalog lines and 3 reports):
  - `classifyVtsNullReason`, `VTS_POST_SIGNAL_STAGE`, `_xRefuseBooking`, "booking refus": **0 catalog, 0 reports** — the table and the xStock refuser have no batch record by name (the classifier's origin is B-SIZING-DEC-RESTORE, found through history, §B).
  - **Batch 38** (`d8dcd448`, catalog `:127`, `BATCHES_36-39_COMPLETION_REPORT.md:63-73`): built the three-layer taxonomy — **Setup Nulls, Routing/Path Failures and Post-Signal Rejections as distinct UI sections.** That is the original intent OBJ-1 restores: a refusal after a signal exists is a post-signal rejection, not a setup null.
  - **Batch 31** (`BATCH_31_COMPLETION_REPORT.md:18-24`): added `nullReasonDetail` and its 24 h merge. Per-key by design; P5 derives from it.
  - **Batch 22 HF7** (`33c8225f`, catalog `:108`): disk persistence of the rolling window (§A5a, §0).
  - **Batch 79.0m.b2** (`evalCountersLifetime`): the xStock lifetime accumulator; its follow-up moved the endpoint's null reasons from broken archive queries to that in-memory accumulator — the code says so itself at `routes.ts:7220-7231` (*"Source of truth for these aggregates is now the in-memory `lt` lifetime accumulator"*), so the System Impact Map row `:1920` is stale (§A10).
  - **P19-B7.2d** (catalog `:426`, completion report OBJ-3): extracted the shared `maybeOpenTwin`; counts nothing.
  - **8a-P3 progress report** (`:43`, `:129`, `:255-261`): counted `TWIN_SKIPPED reason=marketable_maker` and maker twins OPENED (70 in one slice) in **September**. **That does not contradict §A4:** the maker branch went dead on **2026-10-15** at `40b438847` (B-CLASS-LEG-FILL-MODE, the commit that added `policy_forbidden`). It dates §A12 item 3.
  - F-G-1 (`getVTSEvalRolling24h`, §A5) and P19-B8.1/B8.4b (the panel extraction) — followed in §A5 and §B.
- `RUNNING_ISSUES` `#1130` (`:10918`) is this batch.
- `#938` is the N/A-rendered-as-zero precedent; `#934` is the VPG row precedent. Both are behind OBJ-4's cell rule.
- `#482` concerns the review queue and does not bear on this batch.
- `DELETED_COMPONENTS_LOG` has two entries citing the panel, both P19-B8.4c and B-DB-POOL-GUARD display components; neither is touched.
- `bridge/canonical/` covers the VTS runner only (`DawnTrader_System_Architecture_Execution_Flow.md:187,556,819`; `Current_State_Reference.md:118,296`). **It has no coverage of null reasons, twins or booking refusals.** That absence is recorded as a finding: there is no pre-governance intent to reconcile.

### A12. Out-of-scope finds — declared dispositions (§9.4)

1. **Crypto booking-refusal archive rows carry no stop or target.** The caller archives with `buildBarProvenance(ohlcData)` and the comment *"forming bar only — detect returned null, no stop/target yet"* (`:6175-6176`), yet a booking refusal did have levels. xStock attaches them (`eval-cycle.ts:1124-1126`).
   `DISPOSITION: decision required — no work, on #1130` (recorded there as a proposal for Kyle's list; it changes what generatePhase10Signal returns, which is wider than this scope).
2. **Crypto missing settings at booking throw past every counter and skip the pair's remaining strategies** (§A1, `vts-runner.ts:2541`, `:2596`, `:6411` `} catch (error) {`). Counting it would widen this batch beyond the scope Kyle slotted.
   `DISPOSITION: decision required — no work, on #1130` (recorded there as a proposal for Kyle's list; Langston may rule it into OBJ-2's shape if he reads it as the same visibility class).
3. **`planTwin`'s maker-twin branch is unreachable** (`pending-maker-logic.ts:215-231`, §A4): a remnant from before B-CLASS-LEG-FILL-MODE forbade maker twins. Rule 18 says delete it or place the deletion; removing it changes `planTwin`'s type and eight test files.
   `DISPOSITION: decision required — no work, on #1130` (proposal for Kyle's list as a rule-18 removal; P3 counts whatever fires, so this batch does not depend on it).
4. **Crypto lacks xStock's extra booking refusals** (three fixed literals plus the rebase family) (§A7). `DISPOSITION: decision required — no work, on #1130` (a parity proposal to PM for Kyle's list; Langston line (b)).
**Items 1-4 are four proposals for Kyle's list, via PM; none is folded.**

5. **The legacy `signalsRejectedBySQE` label on the VTS:** scope call 4 stands. `DISPOSITION: no work — withdrawn, citing scope §6 call 4 (Langston-approved).`

---

## B. AUDIT AIDS RUN

Recorded ref for code search: `git rev-parse HEAD` = `5562b56f01bd4b9157b38ae5350eb38bf8ceee3b` on a clean tree (the symbols' lines are unchanged at `e9a47d969`; re-pinned by `sed` there). Census and history at `e9a47d969`. **r0.5 rows** (PM item 3): code search and census at `git rev-parse HEAD` = `6811cc181df8fc468de6342bc6f927b698039e5a`, tree clean except the untracked `.claude/launch.json` (census prints a bare sha because it ignores untracked files).

| component | command | header / result | hits followed |
|---|---|---|---|
| `VTS_POST_SIGNAL_STAGE` | `node scripts/crew-tooling/code-refs.mjs VTS_POST_SIGNAL_STAGE` | ts 5.6.3, 1523 program files; decl `vts-runner.ts:1003`; 2 refs, 1 file | `:1015` the only use, inside `classifyVtsNullReason`; followed (§A1). **Exactly one reader.** |
| `classifyVtsNullReason` | `code-refs.mjs classifyVtsNullReason` · `census.mjs --symbol classifyVtsNullReason --file server/services/vts-runner.ts` | `CENSUS classifyVtsNullReason at e9a47d969 (working tree)`; 7 uses, 2 files; entry points `[setInterval] vts-runner.ts:6512`, `[start] :6585` | `:6151` the one runtime caller (§A1); 6 test uses in `b-sizing-inc2d-vts-null-reason.test.ts` (kept, extended). **Exactly one runtime caller.** |
| `maybeOpenTwin` | `code-refs.mjs maybeOpenTwin` · `census.mjs --symbol maybeOpenTwin --file server/services/vts-runner.ts` | `CENSUS maybeOpenTwin at e9a47d969 (working tree)`; 3 uses, 2 files; same two entry points | `vts-runner.ts:2762`, `eval-cycle.ts:1491` + import `:65` (§A4). **Exactly two callers.** `eval-cycle.ts` "NOT REACHED": it is loaded by a string-keyed import from the xStock scanner; the census says it cannot see that, and the caller was read directly. |
| `planTwin` | `code-refs.mjs planTwin` | 34 refs, 8 files: 1 runtime use (`vts-runner.ts:5495`), 32 test uses | runtime use followed (§A4); tests not relevant to counting (they assert plan output, which is unchanged) |
| `signal_eval_archive` | `census.mjs --table signal_eval_archive` | `CENSUS signal_eval_archive at e9a47d969 (working tree)`; no pgTable (raw SQL only); 80 lines | runtime reader `server/services/data-archive/refusal-outcome-resolver.ts:323` (not affected, §A8); `server/services/data-archive/hot-horizon.ts:8` is a comment; `server/scripts/w20c/extract-sql.ts` followed (§A8); `scripts/analysis/*.sql` are past one-off reads with absolute windows, not relevant. **Object confirmed from its write site** `signal-eval-archiver.ts:552` (`reject_stage: input.rejectStage`). |

**r0.5 additional rows — every component the batch changes now has both aids, or a line saying why a tool cannot reach it:**

| component | command | header / result | hits followed |
|---|---|---|---|
| `VTS_POST_SIGNAL_STAGE` (census) | `node scripts/crew-tooling/census.mjs --symbol VTS_POST_SIGNAL_STAGE` | `CENSUS VTS_POST_SIGNAL_STAGE at 6811cc181 (working tree)`; declared `vts-runner.ts:1003`; 1 use in 1 file; reached via `server/index.ts:1008`; entry points `[setInterval] vts-runner.ts:6512`, `[start] :6585` | the one use `:1015` (§A1); entry points = the VTS cycle chain (§A5a) |
| `planTwin` (census) | `census.mjs --symbol planTwin` | `CENSUS planTwin at 6811cc181 (working tree)`; declared `pending-maker-logic.ts:181`; 33 uses in 8 files; 2 reached (`pending-maker-logic.ts`, `vts-runner.ts`), 6 not reached = the six test files; 0 entry points | the runtime use `vts-runner.ts:5495` (§A4); six test files assert plan output, which is unchanged — not relevant. **`planTwin` itself is not edited**; it is in the table because OBJ-2 counts its outputs |
| `getVTSEvalRolling24h` | `code-refs.mjs getVTSEvalRolling24h` · `census.mjs --symbol getVTSEvalRolling24h` | `CENSUS getVTSEvalRolling24h at 6811cc181 (working tree)`; declared `vts-runner.ts:456`; 2 uses in 2 files; `routes/vts.ts` NOT REACHED by import; same two entry points | `routes/vts.ts:1499-1500` (the endpoint; reached through `routes.ts:21138`'s `await import`, read by hand); `vts-runner.ts:608` (alias). §A5a |
| `_xRefuseBooking` | `code-refs.mjs _xRefuseBooking`; `census.mjs --symbol _xRefuseBooking` | **both refused: `ERROR: code-refs: no top-level declaration of "_xRefuseBooking" found`** — it is a local closure (`const _xRefuseBooking = …`, `eval-cycle.ts:1110`) | **hand read:** `grep -n _xRefuseBooking server/asset_classes/xstock_spot/eval-cycle.ts` → the declaration and seven callers `:1138/:1146/:1163/:1170/:1179/:1185/:1212` (Langston re-derived the same seven); no use outside the closure's scope |
| the panel, `FilterDiagnosticsPanel` | `code-refs.mjs FilterDiagnosticsPanel` · `census.mjs --symbol FilterDiagnosticsPanel` | `CENSUS FilterDiagnosticsPanel at 6811cc181 (working tree)`; declared `vts-filter-diagnostics-panel.tsx:307`; 4 uses in 3 files; all 3 files NOT REACHED (client code: no server start file imports it); 0 entry points | `vts-tabs.tsx` and `xstocks-tab.tsx` are the two renderers (§A7, condition 3); reach is the browser bundle, which the census cannot see. (The name `VtsFilterDiagnosticsPanel` was tried first and refused — no such declaration.) |
| the two endpoints | **no symbol to search: both are anonymous route handlers** (`app.get('/api/xstocks/filter-diagnostics', …)` in `server/routes.ts`; the VTS router in `server/routes/vts.ts`) — census "cannot see: routes reached by HTTP string" | hand read: `routes/vts.ts:1499-1502` (crypto: rolling + last cycle); `routes.ts:7329`, `:7675`, `:7688`, `:7771` (xStock lifetime) and `:7871-7890` (xStock last cycle) |
| the xStock lifetime merge | **no symbol: it is a block inside the scanner's cycle method** | hand read: `scanner.ts:950-1050` (§A5a — one writer, one reader, restart-only reset) |
| the counter fields (`nullReasonDetail`, `nullReasonAggregate`, `byStrategy`, strategy nulls, `signalsRejected`, new `twinOutcomes`) | **properties: the symbol modes take top-level declarations only** (blind-spot class 3) | hand grep, §B line 3 and §A5a |

**History** (`node scripts/crew-tooling/history.mjs <path> --ref origin/migration/aws-supabase`, all at `e9a47d969bba`, "no fetch performed"):
- `vts-runner.ts`: 334 commits, 93 batches.
- `eval-cycle.ts`: 83 commits, 43 batches.
- `scanner.ts`: 55 commits, 24 batches.
- `routes/vts.ts`: 47 commits, 10 batches.
- `routes.ts`: 851 commits, 119 batches.
- `virtual-trade.interface.ts`: 15 commits, 3 batches.
- `vts-filter-diagnostics-panel.tsx`: 37 commits, 12 batches.

Followed: B-SIZING-DEC-RESTORE (`6ca9d874d`), F-G-1 (`0a176ad2a`, §A5), B-FILTER-DIAG-STANDARDIZE, B-NEW-11 (`a6da4aaec`), `#934`/`#938`, P19-B7.2c/d, 8a-P4c 3b. Its printed "not covered" line, quoted: *"batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path; phase-scoped sub-batch ids"*.

**Census and code-search "cannot see" lines, quoted from the run:**
- raw SQL strings;
- string-keyed access (obj[name], route strings, config keys, JSON);
- dynamic import() with a computed path;
- JavaScript (.mjs/.js/.cjs) and shell, Python and systemd files;
- TypeScript outside both tsconfig includes (**`scripts/` is the largest**);
- routes reached by HTTP string;
- systemd units and cron on a host but not in this repo;
- entry points not using .start / setInterval / cron.

⚠️ **`scripts/` exclusion, stated by me because the census does not print it as a gap of this run:** `scripts/analysis/*.sql` and `scripts/kd183/*` were reached only by the raw-SQL text leg and by hand grep.

**The eight blind-spot lines:**
1. **Two value lists agreeing:** the crypto booking literals (§A1) against the xStock call-site literals (§A2) against the new union (P1), compared by hand. The union has **nine fixed literals plus the prefix**: crypto's six are a subset of xStock's nine, and the extras are three (`taker_entry_size_short`, `taker_entry_size_unknown`, `stop_distance_at_fill`). (§A7's "four extra" counts `level_rebase_*` as one.) The test in P1 asserts each lane's literal set is in the union.
2. **Literal copies of a list:** the four rebase literals exist once, in `level-rebase.ts:177-223`, and are mirrored in `promotion-outcome-class.ts:96` (`LEVEL_REBASE_ROW_REASONS`, 2 of the 4, by design). The plan imports both and adds no copy.
3. **Properties and fields:** `nullReasonDetail`, `nullReasonAggregate`, `conditionsNotMet`, `quantStrategyNulls`, `signalsRejected` and `signalsRejectedBySQE` were grepped by hand. Readers: `routes.ts`, `vts-runner.ts`, `virtual-trade.interface.ts`, the panel, and xStock `eval-cycle.ts`/`scanner.ts`. **No reader outside those files.** r0.6 adds the pool-split rejected pair (Langston condition, `1586521294357266503`): `quantSignalsRejected`/`patternSignalsRejected` (`vts-runner.ts:6189`, post-signal branch) rise by X split by pool, exactly as `quant/patternStrategyNulls` fall; displayed at `panel:1012-1013` (last cycle) and `:1480-1481` (rolling). `byStrategyNullReasons` and the pool-keyed `nullReasonDetail` maps are written identically in both branches and correctly do not move. r0.4 adds the three per-strategy counters OBJ-1 also moves on crypto (census gap, Langston): `byStrategy[k].nulls` (`vts-runner.ts:6212`, down) and `.preRejectionSignals`/`.rejected` (`:6186` onward, up). Readers, all display: the By Strategy table (`panel:1519-1521`, totals `:1529-1546`) and `client/src/pages/machine-learning.tsx:962`. **At the deploy, each strategy's Nulls column drops and its Pre-Rejection and Rejected columns rise by that strategy's booking refusals**; signals and trades do not move. xStock's `byStrategy.rejected` already counts them (`_xRefuseBooking`), so it does not move.
4. **Sibling producers of one label or panel:** the panel's other producer for paper/live is none for these rows, because the same endpoint feeds all six tabs (§A7). The xStock marketable drop is a sibling producer outside `_xRefuseBooking` (§A2) and is included.
5. **What a site MEANS:** `nullReasonDetail` holds BOTH branches (`:6196` and `:6220`), so "in `nullReasonDetail`" does not mean "a strategy null" (BLOCKER-3). `signalsRejectedBySQE` on xStock counts VTS rejections, not SQE.
6. **Error paths:** the `TWIN_FAIL` catch (§A4) and the archive `try/catch` that swallows silently (`:6181-6183`). The second is unchanged; an archive failure is not a booking refusal.
7. **A library's own behaviour:** `Object.entries` over a counter map. `classifyVtsNullReason` uses `Map.get`, so `constructor` and `toString` are already fenced by the test at line 27. The new `isVtsBookingRefusalReason` uses a null-prototype record or `Map`, never `in`.
8. **Files outside the TypeScript programs (`scripts/`):** `scripts/analysis/*.sql` (past reads, absolute windows, not re-run) and `server/scripts/w20c/extract-sql.ts`, which is inside the server program and is followed in §A8.

---

## C. THE PLAN — each item names the finding it falls out of

| # | item | falls out of | proof (unit, offline) |
|---|---|---|---|
| **P1** | New `server/core/trading/vts-booking-refusal.ts`: the `VtsBookingRefusalReason` union, the label map `satisfies Record<fixed literal, label>`, `isVtsBookingRefusalReason()` (prefix imported from `promotion-outcome-class.ts:95`) and `bookingRefusalGate(reason)` → `'maker_marketable' \| 'entry_ask'`. `_xRefuseBooking`'s parameter becomes `reason: VtsBookingRefusalReason`. The inline marketable block is left as is but its literal is typed. On crypto, a tiny `refuseVtsBooking(reason)` wraps `setNullReason` at the five sites. | A2, A3, A6, blind-spot 1-2 | the test asserts every crypto and xStock literal is a member, `level_rebase_anything` is a member, and `conditions_not_met`/`constructor`/`max_open_trades` are not; a `// @ts-expect-error` line proves a non-member reason fails to compile (mutation proof by the compiler) |
| **P2** | OBJ-1: `VTS_POST_SIGNAL_STAGE` values become `{ stage, gate }`. (No booking reason maps to `sqe`; asserted.) The six existing keys keep `gate = stage`. Crypto's six booking reasons are added with `stage 'tcl'` and `gate = bookingRefusalGate(reason)`. The caller archives `gate` from the table, not from `mappedStage`. A doc-comment **KNOWN-INCOMPLETE** line names what is still absent (the pre-booking gates `price_past_stop`, `reentry_cooldown` and the rest of `vts-runner.ts:2041-2459`; the reasonless open-path returns `:2474`, `:2744`; the settings throws to `:6411`) and their home, "a proposal for Kyle's list, scope §6 call 3" (Langston condition 1). | A1, A3, A9 | extends `b-sizing-inc2d-vts-null-reason.test.ts`: the six classify `{post-signal, tcl, gate}`; the CONTROL case for the existing six adds `gate === stage`; mutation: delete one row ⇒ its case fails |
| **P3** | OBJ-2: `MaybeOpenTwinInput` gains `outcomes: Record<string, number>` (the caller's per-cycle counters record `twinOutcomes`). `maybeOpenTwin` writes `attempted` on entry, then exactly one of: `opened`, `skip:<reason>` for outcomes 1 and 3-12, `disabled` for outcome 2 (`twin_disabled`), `failed:settings_unresolved`, `failed:other`. **The settings classification is by site, as a rule, not a count: every settings read reachable inside `maybeOpenTwin` goes through one local helper** that rethrows a module-private `TwinSettingsUnresolved` carrying the cause; the catch tests `instanceof`. No message matching. The name follows the existing settings-throw convention `ENTRY_GATE_SETTINGS_UNRESOLVED_PREFIX` (`promotion-outcome-class.ts:99`, written at `active-execution-engine.ts:8260`, read as the global-vs-row discriminator at `:139-140`), so a later cross-path read can join the paper entry-gate settings failure and the twin's. Today that is `:5496` (`resolveTwinEnabled`) and `:5543` (entry window); the unreachable maker-deadline thunk also goes through it, so re-enabling a maker twin needs no second change. **C-1 (Langston, binding):** the crypto call `:2762` sits inside `generatePhase10Signal` (`:1630`), not inside `runPhase10SimulationCycle` where `vtsEvalCounters` lives (`:5693`); the handle is the existing `counters?: any` parameter (`:1638`), passed at the single call site `:6128`. So (a) `generatePhase10Signal`'s parameter is tightened off `any` to the counters type, so the compiler carries the object, and (b) the seam normalises `const out = input.outcomes ?? {}` before the single `try` (`:5484`), so an absent `outcomes` can never throw into `TWIN_FAIL` and stop a twin that opens today. | A4 (BLOCKER r0.3) | a test drives every reachable non-open (all except `marketable_maker`, which the test asserts unreachable through `planTwin`) and the open through `maybeOpenTwin` with stubbed collaborators, **including a thrown missing setting from EACH site (`twin_enabled` and the entry window), each asserted to land in `failed:settings_unresolved`, never `failed:other` or `disabled`**, and asserts **attempted = opened + Σskip + disabled + Σfailed** over the whole matrix; mutation: drop one increment ⇒ the identity fails; **C-1 case:** `outcomes` absent ⇒ the twin still opens, the count is lost, nothing throws |
| **P4** | `twinOutcomes` rides the existing windows: one generic per-key merge in `getVTSEvalRolling24h` (`gridTags` shape, `:520-523`), in the per-cycle reset (`:5728` shape), and in the xStock lifetime merge (`scanner.ts:1046-1050` shape). Types are declared on `VTSEvalSnapshot` (optional, because the restart-durable disk history holds snapshots written before the deploy that carry no `twinOutcomes`) and the xStock counters interface. **C-2 (Langston, binding):** the xStock lifetime object is CREATED from a hardcoded field list (`scanner.ts:953-985`, warned at `:977` *"THIS LITERAL AND THE KEY LIST … are both hardcoded"*); P4 adds `twinOutcomes: {}` to that initializer AND the merge guard, as `gridTags` does. | A5, A5a | a test feeds two snapshots (one old-shape, with no `twinOutcomes`) and reads the rolling result; a key present in one snapshot only survives; **C-2:** the proof also covers the xStock path — a fresh lifetime (initializer) plus two merged cycles carry `twinOutcomes` |
| **P5** | OBJ-3: both endpoints add `bookingRefusals: { byReason, total, denominator }`. It is **derived** from the merged `nullReasonDetail` (crypto rolling + last cycle) and `nullReasonAggregate` (xStock lifetime + last cycle) through `isVtsBookingRefusalReason`; the denominator is that lane's rejected count. They also add `twinOutcomes`. **No second counter.** | A6, A7 | a route-level unit test builds a counters object with booking, cap and null reasons and asserts only booking keys appear, the total is their sum, and an unseen `level_rebase_new_reason` key is included |
| **P6** | OBJ-4: the panel adds a **Booking refusals** section and a **Twin outcomes** section, both outside the Setup Nulls table and outside `groupDefs`. Keys are labelled from P1's map, and an unknown key shows under its raw name. Each section shows its own denominator and share, and a one-line note that the two answer `#596` together. **Render branch on `modeTail`:** paper/live render booking refusals as "NOT INSTRUMENTED — not counted on this path yet, row 8a (`#1083`)" and twin outcomes as "not applicable: the twin exists only on the VTS", with a comment saying the VTS data is present in the payload and withheld on purpose. **FOLD-1 (Langston `1586523439940898859`):** the rolling row at `vts-filter-diagnostics-panel.tsx:1479` is labelled *"Signals Rejected (Net EV Below Floor) (since process start …)"*, but it renders `quantSignalsRejected`/`patternSignalsRejected`/`signalsRejected` — every post-signal refusal, which after OBJ-1 includes the six booking refusals — from the restart-durable 24 h window. The Net-EV-only count is a different field (`rejectedReasons.netEvBelowFloor`, `:1791`). P6 relabels `:1479` to match the last-cycle table's own label (`:1011`, *"Post-Signal Rejections"*) with the window named: *"Post-Signal Rejections (rolling 24 h — a signal fired, then was refused)"*. **FOLD-3 (Langston `1586526327723266059`):** the same table's two other window notes read the same 24 h aggregate (summed in one loop over `vtsEvalHistory`, `vts-runner.ts:503`) and are also false: `:1467` Total Strategy Evaluations *"(since process start — in-memory, resets on PM2 restart)"* and `:1473` True Strategy Nulls *"(since process start — …)"*. P6 relabels both to *"rolling 24 h"* in the same edit. | A7, BLOCKER-3, conditions 2, 3, 7 | a component test renders with `modeTail` null/'paper'/'live' and asserts the numbers on VTS, the two texts on paper/live, never `0` or `--` there; plus the **conservation test**: one fixture cycle run before and after OBJ-1's table change gives Δ`conditionsNotMet` = −X, Δ(quant+pattern strategy nulls) = −X, Δ`signalsRejected` = +X, Δ`quantSignalsRejected` + Δ`patternSignalsRejected` = +X (pool-split, each pool's share equal to its strategy-null fall), and per strategy Δ`byStrategy[k].nulls` = −Xₖ, Δ`.preRejectionSignals` = +Xₖ, Δ`.rejected` = +Xₖ (Σ Xₖ = X), X = the Booking refusals total, and `nullReasonDetail` keys unchanged. **The section note names its denominator's composition:** crypto `signalsRejected` = the table's post-signal reasons (six today, twelve after OBJ-1); xStock `signalsRejectedBySQE` = five write sites (`eval-cycle.ts:805/908/947/1068/1112`), two of them booking. The conservation test also asserts the relabelled rolling rows (`:1473` and `:1479`): its label no longer names the EV floor and its cells carry the Δ`signalsRejected` = +X leg. |
| **P7** | Sprint row 3b's cell text: "the five reasons" and "the two twin refusals" corrected to the measured counts (condition 4). **Done in this Step-2 commit.** | §0 | — |
| **P8** | Step 10 governance: System Impact Map, a new entry for the classifier table and twin outcomes (gap A10); System Manual, the reject-stage table rule beside `:614` (gap A10); the **Cross-Cutting Runtime State registry row** (required by the registry's own charter, §A10); the xStock endpoint row `:1920` corrected; `#1130` closure; **`SPRINT_TO_LIVE_PLAN.md` row 3b status and report link (close-time, distinct from P7's text fix); `BATCH_CATALOG.md` and `PHASE_HISTORY.md`** (both required for `non_architecture`, `config.mjs:141`); the change list and judgement calls. **C-3 (Langston):** Step 7 reads 24-30 h after the deploy, so the batch sits on a progress report and the checker's required `completion_report` row (glob `/COMPLETION\|COMPLETE/i`, `config.mjs:116`; `DEADLINE_HOURS = 4`, `:233`) cannot be met in that time ⇒ a declared-`open` row in `GOVERNANCE_EXCEPTIONS.md` is drafted in §D.5 and filed at Step 6 beside the §D.4 window row. | A10, C-3 | — |

**No item is UNAUDITED.**

REVIEWER: claim-only · three mechanism claims (crypto booking refusals filed as strategy nulls and no others; twin settings throws land in the catch and nothing is counted; only the archiver switch and W20C read the stage) · hits: (1) reasonless open-path returns and settings throws to `:6411`, (2) maker twin unreachable so the deadline thunk never runs, (3) `w20c/replay.ts` consumes the arm and the resolver would take a `sqe` row with a `signalId` · re-derived y (each read at `e9a47d969`; folded into §A1, §A4, §A8, §A12 items 2-3, P2, P3).

---

## D. DEFERRED READS AND THE WINDOW ROW (after PM's release-done post; PM told first)

1. **Baseline, before OBJ-1:** a `dt-sql` count of crypto `signal_eval_archive` rows by `gate_decision->>'reason'` for crypto's six booking reasons at `reject_stage = 'strategy_internal'` over the last 7 complete UTC days. The control is the xStock count at `tcl`/`entry_ask` over the same days. **Positive control:** the same query for `conditions_not_met` must return non-zero first.
2. **`signalEvalPreFilterEnabled` live value** (the `getArchiveConfig` source row), so the kill-switch effect in §A8 is stated, not assumed.
3. **API snapshot before deploy:** `dt-api GET /api/vts/filter-diagnostics` and `/api/xstocks/filter-diagnostics`, recording crypto's `conditionsNotMet`, strategy nulls, `signalsRejected` and `nullReasonDetail`. **FOLD-2 (Langston `1586523439940898859`): the post-deploy read first asserts `lastCycleVtsEval.timestamp` is later than the deploy time** — the hydrate pushes disk snapshots before any cycle runs (`vts-runner.ts:414`, first cycle `:6504`), so until the first new-build cycle completes, or indefinitely if the VTS fails to start, `getLastVTSCycleSnapshot` (`:612-615`) serves the newest pre-deploy snapshot with no null to show it; `routes/vts.ts:1502` returns the snapshot whole, so this read reaches it for Step 7's before/after.
4. ⛔ **`DEPLOY_WINDOWS.jsonl` open row — DRAFTED HERE, FILED AFTER PM's RELEASE-DONE POST, AND IT GATES STEP 6: NO DEPLOY OF THIS CODE WITHOUT IT.** (PM `1586509694355243019`; Langston amendment `1586514260048093439`, the two-part precedent of `B_VPNL_WRITER_BOUND_PRE_AUDIT.md:218` and `B_NULL_REASON_LOCAL_PRE_AUDIT.md:100`.) The register cannot hold "owed" (a `hold` needs a landing sha and blocks nothing, `obs-windows.py:181-182`), and nothing in `dt-deploy` checks that the deploying batch has a row of its own, so this sentence is the only carrier. `until_event` is an event, never a resolved date; the three placeholders become real `YYYY-MM-DDTHH:MM:SSZ` values at Step 6 (the parser refuses anything else):
   `{"type": "open", "batch": "B-VTS-BOOKING-REFUSAL-VISIBILITY", "owner": "cc-c", "opened_at": "<deploy time>", "until_event": "24 h of VTS cycles written by the deployed build have accumulated, so the restart-durable crypto rolling-24h window holds no pre-deploy snapshot, and all six Filter Diagnostics tabs have been read once in Chrome against it; a later deploy inside the window restarts the 24 h", "expected_by": "<deploy + 30 h>", "review_by": "<deploy + 72 h>", "disturbs": "a deploy inside the window mixes a third build into the window; the xStock lifetime counters reset on any restart", "detail": "row 3b Step 7: conservation identity and the six-tab read (pre-audit section D)"}`
5. **Drafted GOVERNANCE_EXCEPTIONS open row (C-3), filed at Step 6 beside the window row:** batch `B-VTS-BOOKING-REFUSAL-VISIBILITY`, owner CC-C, declared `open` from the deploy until the Step-7 read converts the progress report to the completion report; reason: the Step-7 read needs 24 h of new-build cycles (§D.4), longer than the checker's 4 h deadline for the required completion report. The exact row grammar is copied from the file's current open rows at Step 6, not drafted from memory.

**Step 7 (stated now, before data):**
- PASS: on crypto VTS the six reasons appear under Booking refusals and no longer in `conditionsNotMet` or the strategy-null counts, the quant/pattern Signals Rejected cells rise by the same pool split, with the conservation identity holding against the §D.3 snapshot shape (`nullReasonDetail` keys unchanged; `signalsRejected` up by the section total over a like window); the Section Total share is reported but NOT graded; xStock shows its nine plus any `level_rebase_*`; twin attempts equal opened plus all non-opens on both lanes; paper/live show the row-8a text.
- FAIL: any of those does not hold, a booking key shows on paper/live as a number, the rolling row still reads "Net EV Below Floor", or the last-cycle snapshot's timestamp is not later than the deploy.

---

### D-RESULTS — §D.1-§D.3 read 2026-12-27 11:4xZ (ANALYST slot 5, after PM's release-done 1586682503610245264; serving build `cb572666b`, live 09:12:44Z). §D.4 and §D.5 stay drafted until Step 6.

**§D.1 baseline — `signal_eval_archive`, 7 complete UTC days 2026-12-20 00:00Z → 2026-12-27 00:00Z, by `asset_class, mode, source, reject_stage, gate_decision->>'reason', ->>'gate'`** (`dt-sql`, one statement, nice 19):

| class | mode / source | stage | reason | gate label | rows |
|---|---|---|---|---|---:|
| crypto | vts / vts-runner | strategy_internal | `maker_marketable_dropped` | strategy_internal | 908 (147 symbols) |
| crypto | vts / vts-runner | strategy_internal | the other five crypto literals (`taker_no_entry_ask`, `ask_at_or_through_target`, `ask_at_or_through_stop`, `entry_window`, `booked_price_invalid`) | — | **0 each** |
| xStock (control) | vts / vts-runner | tcl | `taker_no_entry_ask` 985 · `maker_marketable_dropped` 98 · `stop_distance_at_fill` 27 · `entry_window` 22 · `taker_entry_size_unknown` 13 · `ask_at_or_through_stop` 1 | `entry_ask`, except `maker_marketable` for the dropped maker | 1,146 |
| not this batch | paper_sim / rtb-refresh, active-execution-engine | rtb_price, entry_fill | `ask_at_or_through_*`, `stop_distance_at_fill`, `entry_window` | rtb_price, entry_fill | crypto 96, xStock 219 |

- **Positive control, deviation stated:** §D.1 named `conditions_not_met` as the control. **It returns zero rows: that literal is not an archived reason.** `conditions_not_met` is the generic slot; each strategy null is archived under its specific reason. Control used instead, same day, same filter shape (crypto, 2026-12-26): `range_not_found` 19,164, `price_position` 18,494, `breakout_fail` 17,638 at `vts / strategy_internal`. So the instrument does see strategy-internal rows, and `maker_marketable_dropped`'s 908 shows the booking-refusal path archives there. **The five zeros are measured zeros on a path proven to write, not a blind read.** The paper rows at `rtb_price`/`entry_fill` share literals with the VTS booking reasons and are a different lane; Step 7 filters on `mode = 'vts'`.
- A3 confirmed at the archive: xStock's dropped-maker row is gated `maker_marketable`, every other xStock booking row `entry_ask`; crypto's carries the stage name `strategy_internal`.

**§D.2 — the kill switch:** `module_constants` `data_archive / * / * / * / * / b70_signal_eval_pre_filter_capture = true` (updated 2026-05-04 22:26:36Z, `b70-data-archive`), read by `archive-config.ts:85-88`. **The switch is ON**, so pre-filter and strategy-internal rows are archived today and §A8's "booking rows at `tcl` survive the switch" changes nothing at the current value; it matters only if the switch is turned off.

**§D.3 — API snapshot before deploy** (`dt-api GET`, both HTTP 200, 2026-12-27 11:46:33Z):
- **Crypto `/api/vts/filter-diagnostics`, rolling-24h `vtsEvaluation`:** `signalsRejected` 0 · `quantStrategyNulls` 49,130 · `patternStrategyNulls` 39,986 · `nullReasons.conditionsNotMet` 68,732 · `nullReasonDetail` 20 keys, including `maker_marketable_dropped` 10 (the largest: `range_not_found` 19,656, `price_position` 14,524, `breakout_fail` 13,227). `lastCycleVtsEval.timestamp` 1798371939433 (11:45:39Z): 26 quant / 33 pattern nulls, `conditionsNotMet` 37, no booking key.
- ⚠️ **The rolling 24 h holds 10 `maker_marketable_dropped`; the archive holds 59 on 12-26 alone.** The window spans the 09:12:44Z restart and hydrates from disk (§0), so the two are different populations. Not compared, and Step 7's conservation identity is graded within the API window only.
- **xStock `/api/xstocks/filter-diagnostics`:** every counter 0, `nullReasonDetail` empty. Two reasons, both expected: the xStock lifetime counters reset on the 09:12:44Z restart (`scanner.ts:951`), and Sunday is outside the 24/5 window. **So xStock has no pre-deploy snapshot with content; Step 7 reads xStock on a weekday, after a restart-free stretch.**
- Raw JSON kept in the session scratchpad, not the repo (27,850 B and 80,779 B); the fields above are the record.

## E. ONE NOTE TO ANOTHER SESSION

CC-B (row 107) is told once that OBJ-1 moves crypto booking refusals from W20C's `no_fire` arm to `fired` at its deploy (§A8). Their one-deploy-interval rule already covers it. This is information they do not have; no thread follows.

---

## F. PLAIN-LANGUAGE SUMMARY

The audit confirmed the problem and settled four design points:
- **Crypto:** the last-moment booking refusals are mislabelled as "the strategy found nothing". They get relabelled as refusals, with the same tag xStock already uses.
- **One count, not two:** the counts for the tab come from the tally each lane already keeps, through one shared list of what counts as a booking refusal. The type checker enforces that list, so a new refusal reason cannot be added and silently missed.
- **Twins:** all of them are counted, including one where a missing setting quietly stops them. That case is identified by where it happened, not by matching an error message.
- **Wiring:** the new numbers are wired into the 24-hour rollup properly, avoiding a trap I hit once before.

Only one existing study reads the moved label, and its own rules already keep its windows on one side of a deploy.

The plan is eight items, each tied to a finding. Database reads and the window entry wait for Sunday's release.
