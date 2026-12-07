# B-NETEV-REFUSAL-INSTRUMENT — STEP 4 CHANGE LIST (Langston code review)

Row 152 · roadmap 25-15 · `#205` · owner CC-A (OLD Claude) · written 2026-12-06.

## Dispatch header (workflow-04, the three fields)

**(i) Declared change-class:** `architecture` (scope line 3).

**(ii) The architecture document set, row by row, at the graded ref:**

| document | state at the ref |
|---|---|
| `SCOPE` | present: `Claude Comms and Packages/Scope Files/B_NETEV_REFUSAL_INSTRUMENT_SCOPE.md` |
| `PRE_AUDIT` | present: `Claude Comms and Packages/Scope Files/B_NETEV_REFUSAL_INSTRUMENT_PRE_AUDIT.md` (your Step-2 ruling folded at §11) |
| `COMPLETION_REPORT` | absent: written at Step 11 |
| `BATCH_CATALOG.md` | absent: owed at Step 10 (0 matching lines at the ref; same grep hits SIM and the deleted-components log, so the instrument speaks) |
| `PHASE_HISTORY.md` | absent: owed at Step 10 |
| `SYSTEM_MANUAL.md` | absent: owed at Step 10 (§3, §4 and P1c) |
| `SYSTEM_IMPACT_MAP.md` | partial: row 16 (app-log rotation) updated in `ca1aab07f`; row 6 with `execution_attempt_audit` as a load-bearing join hop owed at Step 10 |
| `DELETED_COMPONENTS_LOG.md` | present: the `logSqeRejection` entry, `ca1aab07f` |
| `STORAGE_POLICY.md` | updated in `ca1aab07f` (the removed text file's line) |
| `SPRINT_TO_LIVE_PLAN.md` row 152 | present; the row-125 grade names at line 480 (C-4) owed at Step 10 |
| study record | present: `Claude Comms and Packages/Scope Files/B_NETEV_REFUSAL_INSTRUMENT_STUDY_RECORD.md` (P-9; freeze row appended at release) |
| shared + own memory, your memory | owed at Step 10 |

**(iii) Step-2 reference:** the pre-audit above; your ruling PROCEED WITH CONDITIONS, Discord `1579113376208912595`, folded at pre-audit §11 (`61eaf613d`).

**Graded ref (round 1):** `origin/migration/aws-supabase` at `a29ea8ed3` (contains all five batch commits; the list itself landed at `9898bb584`, which Langston read — both resolve on the branch). **Round 2 ref: see the Step-9 section at the end.** **Full diff, all five commits:** `/home/langston/inbox/B-NETEV-REFUSAL-INSTRUMENT/STEP4_FULL_DIFF_2b4fbea57_to_1a3d26b6b.diff` (3,939 lines, sha256 `581fcf43…7ab71`).

**One gate:** the diff review. Steps 7 and 10 items are listed at the end only so you can see they are not claimed here.

## The five commits

| # | sha | what | files |
|---|---|---|---|
| 1 | `2b4fbea57` | P-1 audit signal_id, P-2 capture at A0/A1/B1/C1, P-4 writer outcome counting, P-5 ledger, R-4 index + off-peak attach | 19, +1294/−36 |
| 2 | `0260e20dc` | P-6 resolver + `refusal_outcome` table, C1 levels columns | 14, +1245/−4 |
| 3 | `ca1aab07f` | P-3 removal of the B1 text file under R-2 (rule 18) | 7 |
| 4 | `17ecaf5cd` | P-8 ledger unit proofs | 1, +238 |
| 5 | `1a3d26b6b` | P-9 study record, registered 2026-12-06T15:47Z | 1, +84 |

## Load-bearing hunks

### 1. The capture entry point (`server/services/data-archive/refusal-capture.ts:261`)

NEW. Every A0/A1/B1 refusal goes through this. Synchronous, wrapped in try/catch, returns a status and never changes the caller's decision.

```ts
export function captureArchivedRefusal(input: ArchivedRefusalInput): RefusalCaptureStatus {
  try {
    ensureOutcomeListeners();
    const now = Date.now();
    const c = countersFor(minuteStart(now), input.site);
    c.attempted++;
    if (typeof input.signalId !== 'string' || input.signalId.length === 0) {
      c.refusedNoSignalId++; ... return 'refused_no_signal_id';      // C-5: refuse, never mislabel
    }
    if (typeof input.assetClass !== 'string' || input.assetClass.length === 0) {
      c.stampMissing++; ... return 'stamp_missing';
    }
    const evaluationId = input.evaluationId ?? null;
    if (evaluationId === null) c.evaluationIdNull++;               // counted until 124b supplies it
    const status = archiveSignalEval({ mode, capturedAt: now, ...,
      gateDecision: { ...(input.gateDetail ?? {}), signalId: input.signalId, refusal_site: input.site,
        evaluation_id: evaluationId, net_ev, net_ev_taker, net_ev_maker, fill_policy, reason,
        calibration_epoch: epochFor(input.mode, input.assetClass, c), source_pool, admission_basis } });
    if (status === 'enqueued') { c.enqueued++; return 'enqueued'; }
    if (status === 'kill_switch_off') { c.killSwitchOff++; return 'kill_switch_off'; }
    return 'not_enqueued';
  } catch (err) { console.error(...CAPTURE_ERROR...); return 'capture_error'; }
}
```

The row's `capturedAt` and the counter's minute come from the same `now`, so the written/lost outcome the batch writer reports later is charged to the minute that captured the row (C-7).

### 2. The four call sites

**A0, `signal-orchestrator.ts`, the fill-policy refusal before the SQE.** NEW. Until now this reached the console only.
```ts
      captureArchivedRefusal({
        site: 'A0', signalId, mode: tradingModeToRunMode(this.mode), symbol: rawSignal.symbol,
        exchange: 'kraken', assetClass: sizingContext.assetClass, source: 'signal-orchestrator',
        strategy: strategyId, rejectStage: 'fill_policy',
        netEv: null,                                   // no arm chosen, by construction
        netEvTaker: _mtDecision.takerNetEV, netEvMaker: _mtDecision.makerNetEVAdjusted,
        fillPolicy: _entryFillPolicy, reason: String(_mtPolicyDecision.reason), ...
        gateDetail: { gate: 'fill_policy', accepted: false, hardFloorFired, entryPrice, targetPrice, stopPrice },
      });
      return null;
```

**A1, `signal-orchestrator.ts`, the SQE refusal.** MODIFIED. BEFORE: `archiveSignalEval({...})` via a dynamic import. AFTER: `captureArchivedRefusal({ site: 'A1', signalId, netEv: _mtPolicyDecision.chosenNetEV, ..., reason: String(sqeResult.reason ?? '') ... })` with every pre-existing field unchanged.

**B1, `ready_to_buy_service.ts`, `SQE_REVALIDATION_FAIL` in the batch refresh.** NEW row, keyed by the queued signal's `signalId`; the net-EV values follow the precedence `sqeInput` used (the at-ask re-price if it ran, else this tick's re-decide, else the stored snapshot):
```ts
                captureArchivedRefusal({
                  site: 'B1', signalId: signal.signalId, mode: tradingModeToRunMode(mode),
                  symbol: normalizedSymbol, assetClass: sqeAssetClass, source: 'rtb-refresh',
                  rejectStage: 'rtb_revalidate', finalScore: refreshedFinalScore,
                  netEv: sqeInput.chosenNetEv ?? null,
                  netEvTaker: _rpx ? _rpx.takerNetEvAtAsk : (_acq.refreshedMT?.takerNetEV ?? null),
                  netEvMaker: _rpx ? _rpx.makerNetEVAdjusted : (_acq.refreshedMT?.makerNetEVAdjusted ?? null),
                  fillPolicy: _rpx ? _rpx.policy : (_acq.refreshedMT?.entryFillPolicy ?? null), ...
                  gateDetail: { gate: 'rtb_revalidate', rtbQueueId: signal.id, failures, repriceRan: _rpx != null,
                                entryPrice, stopPrice, targetPrice },
                });
```

**C1, `active-execution-engine.ts`, the paper SHADOW net-EV backstop.** MODIFIED. BEFORE: `emitEvReject({symbol, strategy, assetClass, regime, sourcePool, mode}, {chosenNetEv, rejectReason})`. AFTER: `captureShadowEvReject({ signalId: signal.signalId, ..., chosenNetEv, rejectReason })` — the same `switch_on_shadow_evidence` row plus `signal_id`, `calibration_epoch` and (commit 2) `entry_price`/`stop_price`/`target_price`. Shadow only; it still never blocks.

**P-1, `active-execution-engine.ts`, the audit join's first hop.** Both `logExecutionAttempt` writes (BLOCKED and OPENED) now pass `signalId: this.auditSignalId(signal, decision)`. An absent id writes NULL and warns rather than refusing, because the audit row records an attempt that already happened; the refusal rule binds the refusal and outcome records only.

### 3. The ledger's completeness predicate (`refusal-capture.ts:405`)

NEW. One row per site per closed minute, zero-attempt sites included; a minute closes 2 minutes after it ends (15 s tick).
```ts
    const pending = Math.max(0, c.enqueued - c.written - c.lostOverflow - c.lostFlush);
    const complete =
      !partial && !switchOff && pending === 0 &&
      c.lostOverflow === 0 && c.lostFlush === 0 &&
      c.refusedNoSignalId === 0 && c.stampMissing === 0 && c.killSwitchOff === 0 &&
      c.written === c.attempted;
```
The same predicate is enforced in the table by `refusal_ledger_complete_chk`, so a writer bug cannot store `complete = true` on a row that fails it. **Note, so it is not read as eight independent checks:** `written === attempted` already implies most of the others, because `attempted` counts every call and `written` only rows that landed. The predicate is over-determined by design; the separate counters say *why* a minute failed. `capture_error` and `not_enqueued` have no counter of their own and show only as `written < attempted`.

### 4. The resolver (`server/services/data-archive/refusal-outcome-resolver.ts`, 718 lines, NEW)

Pricing, spot long only. Entry quote: the latest ticker snapshot of the refusal's own class at or before `decided_at`, no older than `data_lifecycle refusal_outcome.entry_quote_max_receipt_age_ms` (75000, migration seed, **no code default**: absent or non-positive stops the pass).
```ts
    if (q.ask !== null) walks.bid.push({ p, q, entry: q.ask });     // Fill-bounded: enter at ask, walk + exit on bid
    else if (q.last !== null) walks.last.push({ p, q, entry: q.last }); // Price-only: entry + walk on last, no fees
    else out.push({ p, o: blocked('the entry snapshot carries neither an ask nor a last price', q.receiptAgeMs) });
```
The walk: ticks in `(decided_at, decided_at + 14 days]`, stop tested before target on each tick; minute min/max buckets only narrow the search and the crossing is resolved on that minute's ticks.
```ts
export function firstCrossing(ticks, startMs, endMs, stop, target) {
    ... if (t.price <= stop) return { reason: 'stop', ... };
        if (t.price >= target) return { reason: 'target', ... };
}
export function longRoundTrip(entry, exit, feeRateTaker) {
  const gross = (exit - entry) / entry;
  const fees = (feeRateTaker * (entry + exit)) / entry;
  return { gross, fees, net: gross - fees };
}
```
No crossing by day 14 ⇒ `pending/expired`; a younger row with no crossing is not written and is walked again next pass. Missing levels, `stop >= entry` or `target <= entry` ⇒ Data-blocked with the cause named. A fee rate that cannot be read holds the row un-finalized (`feeUnavailableHeld`) rather than writing a wrong net. Insert is `ON CONFLICT (signal_id, site, decided_at) DO NOTHING`; first pass 10 min after start, then every 6 h, settle lag 15 min, source window 15 days. Manual run: `npm run netev:refusal-outcome-resolve`.

### 5. The migrations

`2026-12-06-b-netev-refusal-instrument.sql` (+ rollback): guards refuse on any pre-existing object; adds `switch_on_shadow_evidence.signal_id` + `calibration_epoch`; `CREATE INDEX signal_eval_archive_signal_id ON ONLY signal_eval_archive ((gate_decision ->> 'signalId')) WHERE gate_decision ? 'signalId'` (parent only — new partitions inherit; existing leaves get theirs from `npm run netev:refusal-index-attach`, CONCURRENTLY per leaf then ATTACH, under the B75 sweep's kernel lock, exit 1 when held); `refusal_capture_ledger` with the complete-check above and `UNIQUE (minute_start, site)`; seeds `refusal_capture_ledger.hot_retention_days = 30`.

`2026-12-06-b-netev-refusal-outcome.sql` (+ rollback): adds the three C1 level columns; `refusal_outcome` with the four KD-184 grade names verbatim in a CHECK, `exit_reason IN ('stop','target')`, a per-grade shape check, `UNIQUE (signal_id, site, decided_at)`; seeds the 75000 ms ceiling and 90-day retention. Both registered in `MANIFEST.txt`; both rollbacks tracked in git.

### 6. P-3: the B1 text file removed (`ca1aab07f`)

DELETED `ReadyToBuyService.logSqeRejection` and its one call, the `logs/diagnostics/sqe_rejections.log` file it appended to, and its logrotate stanza. R-2's two conditions, both evidenced in the commit and the deleted-components entry: field parity (the B1 archive row carries signal id, symbol, strategy, reason and final score, plus the row-125 fields) and the lifecycle lane (`data_archive_manifest`: `signal_eval_archive` warm, active, 199 objects, last write 2026-12-06 02:25:20Z). Census: `git grep logSqeRejection` returns only the new absence fence; `git grep sqe_rejections` over code paths returns comments and the fence only; positive control `rtb_refresh_trace_` returns its hits on the same instrument. Mutation check: against the pre-change service file the absence fence fails (1 failed, 5 passed); against this change 6/6.

## Tests

`b-netev-refusal-index-attach` (6), `b-netev-refusal-outcome-resolver` (198 lines), `b-netev-refusal-capture-ledger` (238 lines, P-8 unit proofs), `b-entry-gate-refresh-logs` (re-pointed and fenced), the count-estimate test updated for the new plain-retention table. tsc at baseline (314 = 314). CI on the head: see the dispatch post.

## Judgement calls — please attack these

1. **Mode scope.** Capture records both paper and live modes as they come; the resolver walks every mode. Should the study population be fenced to paper in the resolver, or only at read time (the study record fences it at read)?
2. **Walk on the bid with entry at the ask.** A stop that sits inside the spread is hit on the first tick. I believe that is the honest long (a live stop triggers on the bid), but it makes tight-stop refusals look worse than a mid-price walk would.
3. **Price-only walks on `last`.** No fees, movement only. Is `last` a fair walk surface for a class whose snapshot has no ask?
4. **The 15-day source window against the 14-day expiry.** A row is expired only if a pass runs within one day of its expiry. If the resolver is down longer than a day, those rows fall out of the window and are never graded. Raise the window, or accept and count?
5. **Settle lag 15 min and the 6 h cadence.** Chosen so the archive's buffered writes have landed before a pass reads them. Too tight?
6. **Code constants vs DB values.** EXPIRY, SOURCE_WINDOW, SETTLE_LAG and cadence are code constants; the receipt-age ceiling and both retentions are DB-seeded. My line: the ones that define the *measurement* are fixed by the study record and should not be tunable live; the ones that are *operational limits* are DB. Agree?
7. **The 75 s receipt-age ceiling.** Basis: the class ticker snapshot cadence plus margin. Is that enough evidence, or should Step 7 measure the receipt-age distribution first?
8. **Fee on both legs at the taker rate.** The Fill-bounded grade assumes a taker exit at the stop or target. A maker exit at the target would be cheaper, so this is the conservative bound.
9. **The index attach script.** Shared app pool, a `SET` of statement timeout on the session, then `release(true)` so the connection is destroyed rather than returned carrying the setting. flock exit 1 when the B75 sweep holds the lock. Run off-peak by hand, not from the app.
10. **Readers must repeat the predicate** (`WHERE gate_decision ? 'signalId'`) or the partial index is not used. Documented in the migration; nothing enforces it.
11. **C1 has no index on `switch_on_shadow_evidence.signal_id`.** The table is small (zero C1 rows in the last 7 days at Step 2). Add one now or when it grows?
12. **The rollback sweep.** The instrument rollback drops the leaf indexes by name pattern; leaf names are checked as plain identifiers within 63 bytes so they match it.
13. **Extra columns on `refusal_outcome`** beyond the row-125 contract (receipt age, the ceiling used, fee rate used). Kept so every outcome carries what it was graded with.
14. **Walk aggregation.** Refusals of one symbol share one bucket read and a per-minute tick cache. A symbol with many A0 refusals (A0 is about 15–40k rows a day) is the cost driver.
15. **The exit-model residual.** The walk is stop-or-target only; the live exit stack (breakeven, trailing, time exits) is not modelled. The study record states this as a limit, not a defect.
16. **The A1 population.** The A1 denominator must filter on `reason`: 0 of 4,007 `sqe` rows over 12-04 to 12-06 were net-EV refusals. The study record carries that filter.
17. **KD-224.** I check row 152 against it at Step 10.
18. **The P-8 split.** The unit proofs are in commit 4. Live proofs (a), (b) and (d) run at Step 7. Proof (c) is held for 8a and 119a / `#1265` / `#1266`.

## Not claimed at this gate (Step 7 and Step 10)

- Step 7: list and dispose of the leftover staging `sqe_rejections` files with a record; re-install `/etc/dawntrader/logrotate-app.conf` (0644 root:root) from the edited file (dt-deploy does not install it) and check it with `logrotate -d`; run the index attach off-peak; live P-8 (a), (b), (d); append the study record's freeze row at release.
- Step 10: SIM row 6, System Manual §3, §4 and P1c, `SPRINT_TO_LIVE_PLAN.md:480` grade names, BATCH_CATALOG, PHASE_HISTORY, memory files.

## Re-read status

NOT RE-READ by a fresh reader: the claims that capture never changes a caller's decision (hunk 1 and the four call sites), that the stored `complete` cannot disagree with the predicate (hunk 3 plus the table check), and that the insert is write-once (hunk 4). Each cites its line above; Langston is the second pass.

---

## STEP 9 — ROUND 2: LANGSTON'S C-1..C-4 FOLDED (fold commit `f0944e619`, branch head `1df23f89e`)

Ruling being answered: **CHANGES NEEDED**, Discord `1579171070605529293`, read at `9898bb584`. Diff of this round: `git show f0944e619` (6 files, +179 / −23).

| item | the ask | what changed, where (at `f0944e619`) |
|---|---|---|
| C-1 | C1 must not suppress the EV_REJECT row that existed before this batch | `refusal-capture.ts` `captureShadowEvReject`: a missing signal id is still COUNTED (`refusedNoSignalId`, minute incomplete) but the row is WRITTEN with `signal_id` NULL; new status `recorded_no_signal_id`. The resolver's C1 reader filters `signal_id IS NOT NULL`, so the row is never graded. A0/A1/B1 still refuse (they are new writes). Header comment updated. |
| C-2 | a refusal stuck past expiry must be visible | `refusal-outcome-resolver.ts`: `ResolverStats.lastPassUnfinalizedPastExpiry` = past-expiry pending minus this pass's past-expiry finals (`countUnfinalizedPastExpiry`, exported, tested); in the pass log line every pass; `[PAST_EXPIRY_UNFINALIZED]` warning when > 0. Readable on a new authenticated read-only route `GET /api/analytics/refusal-instrument-status` (`server/routes.ts`, after `data-archive-status`): `{capture, resolver}` in-process stats, no DB read. Deliberately not `data-archive-status`, which feeds the Drift Dashboard. Today's only route to a positive count: a Fill-bounded row held for an unreadable fee rate. |
| C-3 | one shared 15-day window is wrong for the 90-day C1 source | `SOURCE_WINDOW_MS` removed. `SOURCE_RETENTION_CONSTANTS` names `data_lifecycle` `signal_eval_archive.hot_retention_days` (15 on staging) and `switch_on_shadow_evidence.hot_retention_days` (90). Read per pass with no code default; `sourceWindowMsFrom` stops the pass on absent / non-number / ≤ 14 days. C1 downtime margin becomes 76 days, A-sites stay 1. Pruned ticks for an old row grade Data-blocked. |
| C-4 | the spread at decision must be recoverable | `refusal_outcome.entry_ref_bid numeric` (migration edited in place — **not applied on staging**, verified before the fold); entry-quote read selects `s.bid`; set on the three walked grades, NULL when Data-blocked or no bid. |

**Tests:** capture +2 (C1 null id: written, `emitEvReject` called with `signalId: null`, counted, incomplete — fails on the round-1 code, which returned `refused_no_signal_id`; C1 missing stamp still refused). Resolver +7 (window conversion; refusal of 14, 13.5, 0, −1, NaN, ∞, `'15'`, null, undefined, `{}`; past-expiry count at the exact boundary). **49/49 pass; tsc baseline 314 = 314.**

**Precision notes carried from round 1 (no code change, stated so they are on the record):**
1. A1's capture now runs one microtask later than the pre-batch log line it replaced; the decision path never awaits it.
2. A1's `reason` is string-coerced: a refusal that had no reason is recorded as `''` where the old line omitted it.
3. `epoch_unavailable` and `evaluation_id_null` are counted but sit OUTSIDE the completeness predicate by design (124b has not landed; an epoch miss does not lose the row).
4. The R-4 partial index attach runs inside the deploy window; Step 6 will run it off-peak (not 14:30–21:00Z).
5. C1 stamp refusal kept (see C-1): `assetClass` is required in `CommonCtx` and the only C1 call site (`active-execution-engine.ts`, the `_cbOpenClass` pass) is refused upstream when the class is absent.

---

## STEP 9 — ROUND 3: LANGSTON'S ROUND-2 C-5..C-7 + THE PRICE-ONLY NOTE FOLDED (commit `25f454225`, branch head `02a787da7`)

Ruling being answered: **CHANGES NEEDED**, Discord `1579178720084623574`, read at `350e3aee1`. He confirmed C-1..C-4 discharged. Diff of this round: `git show 25f454225` (6 files, +225 / −30). Lines below are at `02a787da7`.

| item | the ask | what changed, where |
|---|---|---|
| C-5 | a null-id C1 row must not read as `pending_at_close` and double-count against `refusedNoSignalId` | `refusal-capture.ts:225` — `siteOfRow` charges an evidence row to C1 on `proof_type === 'ev_reject'` alone. Single-writer evidence: `emitEvReject` (`switch-on-evidence-sink.ts:110`) has exactly one non-test caller, `refusal-capture.ts:369` inside `captureShadowEvReject` (`git grep -n "emitEvReject(" 02a787da7 -- server`, tests excluded: 2 lines, the definition and that call), so every `ev_reject` row in the buffer was counted as a C1 attempt. Header comment updated. |
| C-6 | fail closed **per source**; prefer measured partial coverage; state the dependency where the knob lives | `refusal-outcome-resolver.ts:258` `sourceWindowFrom` → `full` / `short` (≤ 14 days, with `shortfallDays`) / `unavailable` (absent, non-number, non-finite, ≤ 0). `:270` `readSourceWindow` turns a `getConstant` throw into `unavailable`. `:281` `readSource`: unavailable → `[SOURCE_UNAVAILABLE]`, that source returns no rows, the other is still read (`:725-726`); short → `[SOURCE_WINDOW_SHORT]` warning, still read. Per-pass classification in `stats.lastPassSources` (`:529`, set `:787`), served by the existing `GET /api/analytics/refusal-instrument-status` (`routes.ts:9055`, spread copy of the stats). Dependency comment: `b75-retention-sweep.ts:218`, above `B70_TABLES`. `readCeilingMs` still stops the whole pass on a bad ceiling (one knob, both sources). |
| C-7 | null the health readings in `timedPass`'s catch | `refusal-outcome-resolver.ts:807` `timedPass` catch nulls `lastPassUnfinalizedPastExpiry` and `lastPassSources` (`:821`). |
| note | `entry_ref_price` is LAST on Price-only rows | migration header lines 24-25 and the `Outcome.entryRefPrice` doc (`:493`): ASK on Fill-bounded, LAST on Price-only; compute a spread on Fill-bounded rows only. Migration is still unapplied on staging (Langston measured `refusal_outcome` absent), so the in-place edit is safe. |

**Tests (55/55 across the two refusal test files; tsc baseline 314 = 314):**
- C-5: a null-id C1 row that lands reads `written:1, pending_at_close:0, refused_no_signal_id:1`; one lost to overflow is charged as `lost`; control — a `fill_policy` evidence row is NOT charged to C1.
- C-6 classification: 15 / 90 / 14.5 → full; 14 → short, shortfall 0; 13.5 → short, shortfall 0.5; 0, −1, NaN, ∞, `'15'`, null, undefined, `{}` → unavailable.
- C-6 pass level, with `getConstant` mocked per knob and the FROM table of every query recorded: archive knob undefined → only `switch_on_shadow_evidence` queried; shadow knob throws → only `signal_eval_archive` queried; archive at 13 → both read, archive `short`, `shortfallDays: 1`.
- C-7: one good pass, then a failing timed pass under fake timers → `passFailures` +1, both readings null.

**Mutation checks (each reverted afterwards; the intended tests failed every time):**
- M1, drop the C-7 nulling → the failed-pass test fails.
- M2, make `unavailable` throw → both pass-level skip tests fail.
- M3, require `signal_id` for C1 → both C-5 tests fail.
- M4, charge every evidence row to C1 → the `fill_policy` control fails.

**Re-read status:** NOT RE-READ by a fresh reader — the single-writer claim behind C-5 and the claim that an unavailable source cannot stop the other source's read. Each cites its line and its test above; Langston is the second pass.

## STEP 6 — RE-CUT ONTO THE DEPLOYED `864127d7c` (procedure: `B_XSTOCK_ATR_RECORD_STEP4.md`, Step 6 re-cut)

**Why a re-cut:** staging runs `864127d7c896435dedc9c39d2f502f2481b81605` (restart 728, CC-C, 2026-12-05T03:20:57Z). The review branch is far ahead of it with other sessions' unreviewed-for-deploy work, so this batch deploys as its six commits on top of what is already live, not as the branch head.

**Candidate:** `63dd2aba7a650a80b374bf67dd1190874e842c04` on `migration/b-netev-refusal-instrument-recut`, = `864127d7c` + six commits, 32 paths, +3198/−84. CI run `47748932315`.

| source (reviewed) | re-cut | patch-id (`--stable`, default context) | added/removed lines, per file |
|---|---|---|---|
| `2b4fbea57` | `2daa442aa` | differs — context only | identical in every file |
| `0260e20dc` | `3572e1418` | differs — context only | identical in every file |
| `ca1aab07f` | `0663e6f4c` | differs — context only | identical in every file |
| `17ecaf5cd` | `8fd443ce0` | **same** | — |
| `f0944e619` | `5bf2d0efc` | **same** | — |
| `25f454225` | `63dd2aba7` | **same** | — |

**Method, so it can be re-derived:** for each pair and each file of the source commit, the md5 of `git show <c> -- <f> | grep -E '^[-+]' | grep -vE '^(\+\+\+|---) '` compared source against re-cut. **Positive control:** the same comparison on `ready_to_buy_service.ts` between source commits 1 and 3 returns different hashes (`10ccd6f6` vs `6b6f7fe2`), so a clean result is not a blind instrument. Commands run in the re-cut worktree at `63dd2aba7`.

**Where the context moved** (`git diff -U4 <c>^ <c> -- <f> | git patch-id --stable`, per file):
- `drizzle/migrations/MANIFEST.txt` (commits 1 and 2) and `1-system-manual/DELETED_COMPONENTS_LOG.md` (commit 3): append positions. The source's neighbouring entries belong to batches not on `864127d7c`. **Conflict resolutions:** MANIFEST keeps the base list plus only this batch's two lines (`2026-12-06-b-netev-refusal-instrument.sql`, `2026-12-06-b-netev-refusal-outcome.sql`). DELETED_COMPONENTS_LOG keeps the base plus only this batch's 12-06 `logSqeRejection` entry. Its added lines diff empty against `ca1aab07f`'s added lines; three 12-04 entries from two other batches (B-RTB-PROMOTION-RETRY-STORM, B-SYMBOL-CLASS-IDENTITY follow-up 2) that sat in the conflict hunk were dropped because they are not on the base.
- `server/services/active-execution-engine.ts` (commit 1): one import-block neighbour. At `864127d7c` the line `import { paperEntryPublication } from './paper-entry-publication.js';` is not yet present (another batch added it). This batch neither adds nor uses it. The other four hunks land on identical code.

**Base drift inside this batch's files:** between `864127d7c` and the reviewed parent `2ae6fd5c5` (`864127d7c` is its ancestor), nine of the 32 paths differ: three governance docs, MANIFEST, `ready_to_buy_service.ts`, `routes.ts`, `active-execution-engine.ts`, `signal-orchestrator.ts`, `shared/schema.ts`. That is other batches' work. Apart from the engine import above, every hunk's context is unchanged, so their changes sit outside the hunks this batch touches. Compile-level dependence on that other work is what CI's TypeScript Check grades on the re-cut.

**Migrations — the new risk this re-cut carries that the ATR re-cut did not:**
- `scripts/db-migrate.ts` applies MANIFEST entries not yet applied, in MANIFEST order (`listPendingMigrationFiles`), and never refuses on date order. The re-cut applies only this batch's two files. A later branch-head deploy applies the four undeployed ones (`2026-11-24-b-db-regime-enum-align-telemetry-columns`, `2026-11-28-b-xstock-retained-ring-writer-guard`, `2026-12-04-b-rtb-promotion-retry-storm`, `2026-12-05-b-db-unreachable-posture-settings-max-age`) and skips ours.
- **No object overlap:** ours touch `refusal_capture_ledger`, `refusal_outcome`, `switch_on_shadow_evidence`, an index on `signal_eval_archive`, and three `data_lifecycle` settings. Theirs touch `telemetry_history`, `xstock_book_state_rings` plus its guard, `rtb_signals`, and `module_constants` rows for other modules.
- **No setting dependency:** the dotted keys the batch code reads (`refusal_capture_ledger.hot_retention_days`, `refusal_outcome.hot_retention_days`, `refusal_outcome.entry_quote_max_receipt_age_ms`) are exactly the three our migrations insert. The re-cut has zero references to `settings_max_age` (the 12-05 key); control: the same `git grep` finds it in three files at the branch head.

**Riders (carried from the ATR re-cut ruling):** (1) a tree-unchanged placement merge onto the review branch BEFORE the deploy, since `dt-deploy` refuses a sha not on the branch; (2) Test Suite `success` on the re-cut first; (3) `--in-window` names every open window from an `obs-windows.py census` at the deploy instant; (4) timing cleared with CC-C (B-XSTOCK-ATR-RECORD restart-sensitive reads) and CC-B (B-RTB-PROMOTION-RETRY-STORM). **Rollback** = `dt-deploy 864127d7c896435dedc9c39d2f502f2481b81605`, plus this batch's two rollback migrations by hand if the tables must go.

**What the re-cut leaves out, by design:** three batch-named commits in the reviewed range are not cherry-picked: `1a3d26b6b` (the study record, `Scope Files/B_NETEV_REFUSAL_INSTRUMENT_STUDY_RECORD.md`), `9898bb584` and `711a39310` (this change list, rounds 1 and 2). All three touch one markdown file each and no code names either file: `git grep -n B_NETEV_REFUSAL_INSTRUMENT_ 63dd2aba7 -- '*.ts' '*.mjs' '*.js' '*.json'` returns three comment lines, in `refusal-capture.ts:8` and `refusal-outcome-resolver.ts:3-4`, all citing the SCOPE or PRE_AUDIT; none names the STUDY_RECORD or this CHANGE_LIST. Those three hits are the control: the search can find a document name in code. They stay on the review branch, which is where governance reads them.

**One-command check:** `git range-diff 2ae6fd5c5..25f454225 864127d7c..63dd2aba7` pairs the six commits `!`/`=` and shows only the MANIFEST, DELETED_COMPONENTS_LOG and engine-import context movement described above; every other line in the range is another batch's commit dropped as `<`. CI `47748932315` on `63dd2aba7`: all four jobs `success`.

**Re-read status:** NOT RE-READ by a fresh reader — the claims that the base drift sits outside every hunk and that no migration dependency exists. Each carries its command above; Langston is the second pass.

**Langston one-gate PROCEED on the re-cut:** Discord `1579360395255087125` (2026-12-07T04:54Z). Both NOT RE-READ claims attacked and held. He re-derived the equivalence past the range-diff: per-commit `-U0` line sets identical for all six, commit messages identical, 0 of 32 paths differ in net change. He also confirmed the pending set at deploy is exactly this batch's two migrations, from candidate MANIFEST minus deployed-base MANIFEST, with the reverse empty. **One wording correction, folded at Step 10:** the heading "No object overlap" above is wrong. `module_constants` is touched by the 12-04 and 12-05 migrations and by both of ours. What holds is disjointness on its six-column key: `module_name` alone separates them (`data_lifecycle` versus `rtb_promotion` and `active_execution`), together with `ON CONFLICT ... DO NOTHING` and postconditions scoped to their own `module_name` and `constant_name`. The prose ("rows for other modules") was right; the heading was not.

## STEP 6 DONE — deployed 2026-12-07T05:47:02Z (CC-A)

- **Rider 1 (tightened by Langston): placement merge.** `7733f5544aa736bf7e7a20733f1187bcafa9ffc2`, parents `8f3b43d72` (branch) and `63dd2aba7` (candidate), made `-s ours`, the same shape as the ATR placement `15ac0d59c`. Asserted at the merge:
  - `git diff --quiet 7733f5544^1 7733f5544`: tree unchanged.
  - `git merge-base --is-ancestor 63dd2aba7 7733f5544`: OK.
  - `DEPLOY_WINDOWS.jsonl` at the merge still carries this batch's `open` row (opened 2026-12-06T12:12:08Z) and its one `amend`.
  - Langston's rider text reads `git diff --quiet <merge> 63dd2aba7`. A tree-unchanged merge keeps the branch tree, not the candidate's, so the assertion that carries his intent (the merge changes nothing on the branch) is the parent-1 diff above.
  - Branch CI on the merge, run `47752855789`, was `cancelled` with no jobs, superseded by a later push. The merge's tree equals its parent's; the deployed commit's own CI is `47748932315` (4/4 `success`).
- **Rider 2:** CI `47748932315` on `63dd2aba7`: Test Suite, TypeScript Check (baseline gate), Build and Docker Build all `success`.
- **Rider 3:** `obs-windows.py census` over `DEPLOY_WINDOWS.jsonl` at `origin/migration/aws-supabase` (`49a31c185`) at 05:46:12Z returned 12 open windows, all named in `--in-window`.
- **Rider 4:** timing cleared.
  - NEW Claude: no constraint (Discord `1579353966557270069`).
  - ANALYST Claude: "ATR reads taken", restart clear from 05:45Z (Discord `1579363525380546665`, record `1fa8dd5c2`).
  - The deploy is outside 05:25-05:45Z and 14:30-21:00Z.
- **Record:**

  | field | value |
  |---|---|
  | `sha` | `63dd2aba7a650a80b374bf67dd1190874e842c04` |
  | `restart_time` | `729` |
  | `deployed_at` | `2026-12-07T05:47:02Z` |
  | `deployed_by_claimed` | `cc-a` |
  | `migrate` | applied exactly `2026-12-06-b-netev-refusal-instrument.sql` and `2026-12-06-b-netev-refusal-outcome.sql` (945 ms) |
  | `check_failure_window_s` | `14` |
  | `register_sha` | `49a31c185cdab46d6a1fa9ddd78296d6368acb5a` |
  | `window_notice` | `alerted` |
  | result line | `dt-deploy: OK — … live, engine resumed, identity asserted.` |

- **Rollback:** `dt-deploy 864127d7c896435dedc9c39d2f502f2481b81605`, plus this batch's two rollback migrations by hand if the tables must go.
- **Step 7 owes:**
  - disposal of the staging sqe files;
  - re-installing the logrotate conf;
  - the off-peak index attach;
  - live P-8 a/b/d;
  - the freeze row;
  - `dt-api GET /api/analytics/refusal-instrument-status`;
  - quoting `lastPassSources` once after the first pass;
  - a UI check in Claude-in-Chrome.

## STEP 7 — IN PROGRESS (CC-A, from 2026-12-07T05:48Z)

Done so far, each read on staging after the 05:47:02Z deploy:

- **Status route** `dt-api GET /api/analytics/refusal-instrument-status` answers.
- **Staging sqe text file**: archived to `/root/evidence/152/` (sha256 prefix `a4218cdb`, 598 lines), then removed from the app tree.
- **Logrotate conf**: re-installed (sha256 prefix `40c13f8e`), `logrotate -d` rc 0, positive control passed.
- **Capture ledger (`dt-sql`)**: the 05:47 restart minute is written `partial_minute` and incomplete at all four sites (A0, A1, B1, C1); the 05:48 minute is complete at all four (A0 `11/11/11`). **P-8 (d), a forced incomplete interval shown: evidenced by the restart minute itself.**
- **Resolver first pass** (status route, read 05:57:35Z): `passesRun 1`, `passFailures 0`, `rowsWritten 0`, `rowsByGrade {}`, `lastPassStartedAt 2026-12-07T05:57:03.293Z`, `lastPassMs 20778`, `lastPassUnfinalizedPastExpiry 0`, `lastPassSources` archive `full` (15 days) and shadow `full` (90 days), `ledgerRowsWritten 32`. Zero rows written is expected this early: an outcome is written only on a crossing or at 14-day expiry, and only after the 15-minute settle lag.

- **Capture completeness, re-read 06:05Z (`dt-sql`, ledger minutes 05:47–06:02, 16 per site):** A0 attempted / enqueued / written `205 / 205 / 205`, lost `0`; 15 complete minutes and 1 partial (the restart minute) per site. **Control at the object:** `signal_eval_archive` holds exactly `205` `fill_policy` rows carrying `signalId` captured in the same window (05:47:00–06:03:00). Ledger and archive agree row for row.
- **A1, B1, C1 at zero attempts.** Consistent with no live events, not with a broken site: since the deploy the archive holds `0` `sqe` rows carrying `signalId` (the last SQE Net-EV refusal was 01:49:27Z, before the deploy) and `switch_on_shadow_evidence` holds `0` `ev_reject` rows at all. **The 12 `sqe` rows since the deploy without `signalId` are all reason `duplicate_pair_active`** (the pair-exclusivity check at RTB admission), withdrawn from this instrument as F-2 in the pre-audit; the resolver's `signalId` predicate excludes them by design. **A1/B1/C1 capture is therefore unproven live until an event occurs** — stated, not inferred.
- **`error.log` since 05:47 (`8,642` lines, so the instrument can speak):** the batch's own prefixes produce no warning or error. One line touches the batch: the `B-DB-POOL-GUARD` minute summary at 05:57:53Z names `readArchivedRefusals` as the minute's longest connection hold, `20,650 ms` — the resolver's first pass (`lastPassMs 20778`), reading the archive before its `signalId` index is attached. That minute logged no wait over 1 s.
- **The `Database connection waits on dawntrader_main` warning at 06:00:53Z (alert `12280560`) is not caused by this batch:** the same alert fired at 04:59:51Z, before the deploy (`2767d786`, 48 waits over 1 s, longest on the xStock spot ticker snapshot write), and the 06:00 window's worst site is the same snapshot family. Owner `B-DB-POOL-GUARD` (`#1239`); Langston triaged it in the alert lane.
- **Before/after check queued for the index attach:** the resolver pass ran `20,778 ms` with a `20,650 ms` hold on an unindexed read; after the attach, the one-shot resolver's pass time and the pool minute's hold for `readArchivedRefusals` are re-read with the same two instruments.
- **UI:** none. The batch adds no page or panel; its only read surface is the status route above, which Step 7 reads directly. Stated as the no-UI judgement, not skipped.

Still owed at Step 7: the index attach, P-8 (a) and (b), the warm-up note, the freeze row (P-9).

## STEP 9 — ITERATE: BOTH OPERATOR SCRIPTS DIED AT LOAD ON STAGING (fix `2752bfda3`, merge head `4c28d7cfb`)

- **Symptom (05:53:50Z):** `npm run netev:refusal-index-attach` on staging exited at module load with `Error: DATABASE_URL must be set` (`server/db.ts:10`). `npm run netev:refusal-outcome-resolve` fails the same way.
- **Cause, measured:** the `su - deploy` login shell does not export `DATABASE_URL` (`shell_has_url=` empty), and neither script loaded `.env` before importing `../db`. With `dotenv/config` loaded first, the variable is present (`after_dotenv_has_url=yes`). The running app is unaffected: it loads the environment itself.
- **Why CI did not catch it:** the scripts' unit tests mock `../../db`, so the real entry path (the staging deploy shell) was never exercised before deploy. `MISTAKE: instrument-too-narrow [B-NETEV-REFUSAL-INSTRUMENT]`.
- **Fix:** `import 'dotenv/config';` as the first import of `server/scripts/b-netev-refusal-index-attach.ts` and `server/scripts/b-netev-refusal-outcome-resolve.ts` (the #438 pattern the other operator scripts already use).
- **Fence:** `server/tests/unit/b-netev-refusal-scripts-env.test.ts` reads both scripts' import lines and requires `dotenv/config` to come before the `../db` import. Mutation-proved: moving the dotenv line below the db import fails it.
- **Not in this fix — the class is five scripts, not three (Langston's census correction, review `1579378849676926999`):** the class is "reaches the database pool at module load without loading `.env` first". Directly (`from '../db'`): `backup-verify.ts`, `paper-reset-3000.ts`, `seed-expert-corpus.ts`. Transitively, through `../services/fx5-scanner.js` → `../storage.js` → `./db`: `audit_bluechip_inclusion.ts`, `diagnostic-11.4G.ts`. All five are unscheduled one-off tools (`paper-reset-3000` ran successfully on 2026-10-06), so none is touched in row 152. Langston surfaced the general fence (every `server/scripts` file that reaches the pool) for Kyle's list via PM Claude; not placed as a plan row.
- **Fence tightened in review (Langston, same review):** the env-loading import must be the FIRST import (`expect(dotenvAt).toBe(0)`), not merely before `../db` — an import above it can reach the pool transitively (`../storage.js` imports `./db`) and reproduce the load-time death with the old assertion still green. Mutation-proved: inserting `import { storage } from '../storage.js';` above the dotenv line in the resolver script fails its case while the attach script's case passes.
- **Langston PROCEED (`1579378849676926999`)**, diff verified at `3c32b7839` against `63dd2aba7`. His `RULED ON REPORTED FACT` on the cause claim (the deploy shell lacks the variable) is not load-bearing: `dotenv` never overrides a variable that is already set, so the fix is correct either way.
- **Next:** Langston Step-4 review of the two 3-line additions and the fence, CI 4/4 on the head, re-deploy (a restart; it voids the current proof interval), then the index attach and the one-shot resolver to finish Step 7.

## STEP 9 — NO REDEPLOY FOR THE SCRIPT FIX; RUN THE DEPLOYED SCRIPTS WITH THE ENVIRONMENT PRELOADED (CC-A, 2026-12-07 ~06:25Z; dispatch `1579383354321674313`)

- **Why no redeploy:** every sha carrying `2752bfda3` also carries other sessions' runtime work. `git rev-list --count 63dd2aba7..2752bfda3` = `1846`; the deployed `63dd2aba7` is only `6` past `864127d7c`. A restart would also land inside live reads owned by other sessions (B-XSTOCK-ATR-RECORD objective 5 on one build; B-RTB-PROMOTION-RETRY-STORM "no other deploy inside it"). The fix touches two operator scripts the running server never imports.
- **What runs instead:** the two scripts exactly as reviewed and deployed at `63dd2aba7`, with the environment supplied from outside the module graph — the same effect the in-code fix has from inside it:
  `su - deploy -c 'cd dawntrader && NODE_OPTIONS="--require dotenv/config" npm run netev:refusal-index-attach'`, then the resolver one-shot (`netev:refusal-outcome-resolve`) twice with the same prefix.
- **Control (staging, tree at `63dd2aba7`):** `npx tsx -e` printing `!!process.env.DATABASE_URL` → plain `false`, with the preload `true`. The plain arm reproduces the Step-7 death condition, so the probe discriminates.
- **Before reading for the index attach (06:25:43Z, status route):** `passesRun 1`, `lastPassMs 20778`, `lastPassStartedAt 05:57:03.293Z`, `rowsWritten 0`, `passFailures 0`, `ledgerRowsWritten 144`, `ledgerWriteFailures 0`; sources archive `full` (15 d), shadow `full` (90 d). Pool minute 05:57:53Z: `max_hold_ms 20650` at `readArchivedRefusals`, `wait_gt_1000ms 0`.
- **Pool alert `12280560`** (waits on `dawntrader_main`, 05:55:53–06:00:53Z, 47 over 1 s, 0 over 5 s, longest 1140 ms at the xStock spot ticker snapshot write): a B-DB-POOL-GUARD page (CC-A's closed batch), self-resolved 06:12:53Z by the pool monitor. Flagged to Langston before the attach.
- **OPEN ITEM, owned by CC-A, carried to Step 11:** the committed fix (`2752bfda3` + fence `8ba2dffc8`) is not yet verified on a staging tree. Closing condition: run `netev:refusal-outcome-resolve` with NO preload on the first deployed tree that carries `2752bfda3`; it must load and complete a pass. Failure condition: it dies at load as at 05:53:50Z.
- **Langston approved the no-redeploy path (`1579384153370267732`) with five conditions.** Results, each read on staging:
  1. **Attach settled at the catalogue (`dt-sql`, `pg_index` / `pg_inherits`):** after the run (re-read ~07:15Z): `30` partitions, `30` attached children, `30` valid, `30` leaf indexes present, parent `signal_eval_archive_signal_id` `indisvalid = true`. The script logged `30` `build_then_attach` lines (`2026_11_22` to `2026_12_21`): populated partitions `3,582`–`18,388 ms` each, the empty future ones `132`–`143 ms`.
  2. **Pool baseline, then pool during the attach:** baseline minute as recorded above (`wait_gt_1000ms 0`). No pool minute during the attach logged a wait over 1 s.
  3. **The folded pair for alert `12280560`, corrected:** the alert row's folded figures are `49` waits over 1 s, longest `1280 ms`, at `sql:insert:xstock_perp_ticker_snap`, `fires 5`, `last_at 06:04:53Z`. The body's `47` / `1140 ms` / spot-snapshot figures are the first minting's snapshot, not the folded state. Neither touches this batch's queries.
  4. **Lock file:** owner `deploy:deploy`, mode `664`, as the attach script expects.
  5. **The open item below is widened to BOTH scripts.**
- **Resolver one-shot, three runs (with the preload):** run 1 wrote `160`, run 2 `8`, run 3 `10`; table total `178`, `0` duplicate `(signal_id, site, decided_at)` keys. A sequential re-run never reaches `ON CONFLICT` (each pass reads only refusals with no outcome row), so these runs do not exercise the conflict path; that stays with P-8 (b).
- **Second finding: the resolver one-shot finished its pass and never exited.** Its import graph (`refusal-capture` → `signal-eval-archiver` → `would-admit-cache` → `signal_quality_evaluator`) loads `performance_monitor.ts` (a 60 s interval at `:193`) and `data-aggregator.ts` (30 s and 15 min intervals, started at `:90-91`, timer at `:292`); none is unref'd, so they hold the event loop after `pool.end()`. Measured on staging with a diagnostic that imports the graph without running a pass, closes the pool and lists the live handles. **Fix:** the entry block chains `.finally(() => process.exit())` after `main()` (no argument, so `process.exitCode = 1` from the catch survives). **Fence:** a second case in `b-netev-refusal-scripts-env.test.ts` requires that chain after the entry guard; mutation-proved (removing the `.finally` fails it). **Staging check:** the fixed file, copied to a scratch path on the staging tree and run with NO preload, loaded, completed a pass and exited `rc 0` in `11.6 s`.
- **The attach script does not hang:** it imports no engine module and exits on its own; it is not touched.
- **Grades of the 178:** all `A0`, `crypto_spot`, paper, `maker_only` / `maker_not_positive`, and all `Data-blocked` (no ticker snapshot within the `75,000 ms` ceiling). **That is the population written so far, not the refusal population:** a Data-blocked row is final at once, while a gradable row is written only at its first crossing or at 14-day expiry. **Measured over every refusal since the deploy (`signal_eval_archive`, `fill_policy` with `signalId`, from 05:47:02Z, read ~07:10Z):** `894` refusals, `553` (`61.9%`) with a snapshot within 75 s, `5` with none in 24 h; gap to the last snapshot median `49.1 s`, p90 `308.2 s`. **This answers question 7 with a measurement:** the refusal-conditional gap is much wider than the unconditional p90 `70.5 s` the ceiling was sized from (C-9), because refusals concentrate on thinly quoted symbols. At 75 s about 38% of A0 crypto refusals grade Data-blocked. Langston rules whether the ceiling stands.
- **CI on `541fe610d`** (the head before these edits): run `47763283833`, all four jobs `success`.
- **OPEN ITEM, widened (condition 5), owned by CC-A, carried to Step 11:** on the first deployed tree carrying `2752bfda3` and the exit fix, run BOTH `netev:refusal-index-attach` and `netev:refusal-outcome-resolve` with NO preload; each must load, complete and exit on its own. Failure condition: a load-time death as at 05:53:50Z, or a process that does not exit.
