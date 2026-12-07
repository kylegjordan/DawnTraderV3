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
- **Disjoint on the key, not on the object** *(heading corrected at Step 10 per Langston, `1579360395255087125`; it read "No object overlap", which was wrong: `module_constants` is touched by both sets, and what holds is disjointness on its key, `module_name` separating `data_lifecycle` from `rtb_promotion` and `active_execution`, with `ON CONFLICT ... DO NOTHING` and postconditions scoped to their own rows)*:** ours touch `refusal_capture_ledger`, `refusal_outcome`, `switch_on_shadow_evidence`, an index on `signal_eval_archive`, and three `data_lifecycle` settings. Theirs touch `telemetry_history`, `xstock_book_state_rings` plus its guard, `rtb_signals`, and `module_constants` rows for other modules.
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
  1. **Attach settled at the catalogue (`dt-sql`, `pg_index` / `pg_inherits`):** after the run (re-read before this section's commit, 06:56:53Z): `30` partitions, `30` attached children, `30` valid, `30` leaf indexes present, parent `signal_eval_archive_signal_id` `indisvalid = true`. The script logged `30` `build_then_attach` lines (`2026_11_22` to `2026_12_21`): populated partitions `3,582`–`18,388 ms` each, the empty future ones `132`–`143 ms`.
  2. **Pool baseline, then pool during the attach:** baseline minute as recorded above (`wait_gt_1000ms 0`). No pool minute during the attach logged a wait over 1 s.
  3. **The folded pair for alert `12280560`, corrected:** the alert row's folded figures are `49` waits over 1 s, longest `1280 ms`, at `sql:insert:xstock_perp_ticker_snap`, `fires 5`, `last_at 06:04:53Z`. The body's `47` / `1140 ms` / spot-snapshot figures are the first minting's snapshot, not the folded state. Neither touches this batch's queries.
  4. **Lock file:** owner `deploy:deploy`, mode `664`, as the attach script expects.
  5. **The open item below is widened to BOTH scripts.**
- **Resolver one-shot, three runs (with the preload):** run 1 wrote `160`, run 2 `8`, run 3 `10`; table total `178`, `0` duplicate `(signal_id, site, decided_at)` keys. A sequential re-run never reaches `ON CONFLICT` (each pass reads only refusals with no outcome row), so these runs do not exercise the conflict path; that stays with P-8 (b).
- **Second finding: the resolver one-shot finished its pass and never exited.** Its import graph (`refusal-capture` → `signal-eval-archiver` → `would-admit-cache` → `signal_quality_evaluator`) loads `server/services/data-aggregator.ts`, whose singleton (`:292`, `new DataAggregator()`) starts a 30 s flush and a 15 min aggregate interval in its constructor (`:90-91`); neither is unref'd and only a shutdown path the one-shot never calls clears them, so they hold the event loop after `pool.end()`. *(Corrected at Step 9 r2, Langston C-1: this line first also named a performance monitor with a 60 s interval. `server/services/performance-monitor.ts` has no timer, and the 60 s interval in `server/core/diagnostics/performance_monitor.ts` starts only in its `start()`, called only from `ready_to_buy_service.ts:610`, which the one-shot never runs. The data aggregator alone is sufficient.)* Measured on staging with a diagnostic that imports the graph without running a pass, closes the pool and lists the live handles. **Fix:** the entry block chains `.finally(() => process.exit())` after `main()` (no argument, so `process.exitCode = 1` from the catch survives). **Fence:** a second case in `b-netev-refusal-scripts-env.test.ts` requires that chain after the entry guard; mutation-proved (removing the `.finally` fails it). **Staging check:** the fixed file, copied to a scratch path on the staging tree and run with NO preload, loaded, completed a pass and exited `rc 0` in `11.6 s`.
- **The attach script does not hang:** it imports no engine module and exits on its own; it is not touched.
- **Grades of the 178:** all `A0`, `crypto_spot`, paper, `maker_only` / `maker_not_positive`, and all `Data-blocked` (no ticker snapshot at or before the decision and no older than the `75,000 ms` ceiling). **That is the population written so far, not the refusal population:** a Data-blocked row is final at once, while a gradable row is written only at its first crossing or at 14-day expiry. **Measured over every refusal since the deploy (`signal_eval_archive`, `fill_policy` with `signalId`, from 05:47:02Z, read before 06:56:53Z):** `894` refusals, `553` (`61.9%`) with a snapshot at or before the decision and no older than 75 s, `5` with none in 24 h; gap to the last snapshot median `49.1 s`, p90 `308.2 s`. **This answers question 7 with a measurement:** the refusal-conditional gap is much wider than the unconditional p90 `70.5 s` the ceiling was sized from (C-9), because refusals concentrate on thinly quoted symbols. At 75 s about 38% of A0 crypto refusals grade Data-blocked. Langston rules whether the ceiling stands.
- **CI on `541fe610d`** (the head before these edits): run `47763283833`, all four jobs `success`.
- **OPEN ITEM, widened (condition 5), owned by CC-A, carried to Step 11:** on the first deployed tree carrying `2752bfda3` and the exit fix, run BOTH `netev:refusal-index-attach` and `netev:refusal-outcome-resolve` with NO preload; each must load, complete and exit on its own. Failure condition: a load-time death as at 05:53:50Z, or a process that does not exit.

## STEP 7 — P-8 LIVE PROOFS (CC-A, read on staging 2026-12-07 ~07:11Z, tree `63dd2aba7`, no restart since 729)

- **P-8 (a) — one known refusal, record to record, on the live path.** Refusal `DCR/USD-strong_bull_trend-1796622509161-8w5pvu` (paper, `strong_bull_trend`, site `A0`):
  - **archive record** `signal_eval_archive.id 370703281`, captured `05:48:29.162Z`, `gate_decision` carries `signalId`, `fill_policy maker_only`, `net_ev_maker`, `net_ev_taker`, entry/stop/target, `calibration_epoch`, `refusal_site`, `evaluation_id`;
  - **ledger minute** `05:48` site `A0`: attempted `11`, enqueued `11`, written `11`, lost `0`, `complete = true`, not partial;
  - **outcome record** `refusal_outcome`, same `signal_id`, site `A0`, `decided_at` = the archive `captured_at` (`05:48:29.162Z`), `fill_policy maker_only`, reason `maker_not_positive`, `net_ev_taker -0.0965`, `net_ev_maker -0.0574`, epoch `3`, entry `9.505` / stop `9.359` / target `9.794`, grade Data-blocked, frozen `06:33:56.881Z`. `net_ev` is NULL on this site by construction: the A0 capture passes `netEv: null` and the maker and taker legs separately (`server/services/signal-orchestrator.ts:1280-1282` at the ref), so both legs the decision used are copied.
  - **`#1265` labeller untouched:** `server/scripts/replay-ablation.ts`, `server/services/factor-replay-core.ts` and `server/core/metrics/pair-correlation.ts` are identical between `864127d7c` and `63dd2aba7`.
- **P-8 (b) — a forced duplicate is detected: PASS, live.** Two resolver one-shots started together (with the preload): run 1 wrote `73` (`0` already present), run 2 wrote `0` (`73` already present). Table after: `251` rows, `251` distinct `(signal_id, site, decided_at)` keys. The conflict path was exercised for real, which the sequential runs above could not do.
- **P-8 (b) — a forced drop: PROPOSED discharge, Langston to rule.** No natural loss has occurred since the deploy: ledger minutes from `05:47Z` sum to attempted `1,267`, written `1,267`, lost `0`. A live forced drop would need a fault injected into the running shared archive writer, which carries every archive lane, not just this batch's. Proposed instead: the unit proof (the capture-ledger test forces overflow and flush losses and asserts they are counted) + the database constraint `refusal_ledger_complete_chk` (migration `2026-12-06-b-netev-refusal-instrument.sql:99-103`: a minute can be marked complete only when written equals attempted and every loss counter, the pending count, the missing-signal-id and missing-stamp counts and the kill-switch counters are zero, and it is not a partial minute) + the live partial-minute accounting below. If Langston wants it live, the owner of the archive writer schedules the fault, outside 14:30–21:00Z.
- **P-8 (d) — a forced incomplete interval is visible: PASS.** The restart minute `05:47` is written with `partial_minute = true` at all four sites (`4` rows: A0 attempted `3` / written `3`, A1, B1 and C1 `0` / `0`), every one `complete = false`, closed `05:50:03Z`; no other partial minute exists.
- **Index attach, before and after:** the app's own timed pass before the attach took `20,778 ms` (status route, pass at `05:57:03Z`). The one-shot passes after the attach logged about `1.3 s`. The app's next timed pass (6 h cadence, ~`11:57Z`) gives the in-process figure; it will be recorded at Step 8.
- **Agreed with row 8a (ANALYST Claude, Discord `1579394768159645707` / reply `1579394955175133236`):** row 8a migrates `execution_decision` to add `REFUSED` and moves the audit write to one choke point. Row 152 has no migration on that table and reads nothing from it; its migrations go first in MANIFEST. Row 8a keeps `signal_id` = `signal.signalId`, carries the NULL-plus-warn behaviour into its single writer and deletes the old helper. The study record's join now reads only `trade_id IS NOT NULL` rows, so retries and `REFUSED` rows cannot double-count a signal.

## STEP 9 — ROUND 2: LANGSTON PROCEED ON THE EXIT FIX, QUESTION 7 KEPT AT 75 s, S-2 FOLDED IN (review `1579395126495682561`, read at `3794da8d9`)

- **Exit fix: PROCEED.** `process.exit()` with no argument keeps the catch's `exitCode = 1` (Langston ran it, rc 1). **The fence pins the no-argument form as well as the chain:** dropping the `.finally` fails it, and so does `process.exit(0)`, which would turn a failed pass into exit 0. Both mutations re-derived by Langston at the ref.
- **Forward bound, no work now:** `process.exit()` truncates piped output above one pipe buffer (Langston measured 114,891 B → 65,536 B). This script prints one line (164 B on success, 84 B on failure), so both arms survive a pipe. If a later version prints per-row lines, it must drain stdout before exiting.
- **C-1 corrected** in the Step 9 section above, in the script's entry comment and in the fence comment (`b-netev-refusal-scripts-env.test.ts:33-36`): the timer holder is `data-aggregator.ts` alone. `MISTAKE: wrong-object [B-NETEV-REFUSAL-INSTRUMENT]` — I cited a performance monitor as a holder; its 60 s interval starts only in `start()`, which the one-shot never calls.
- **New condition, CI:** run `47768204340` at `3794da8d9` concluded **cancelled**, which is not a pass. The fence must be green across all four jobs before Step 10, run id named here: **run `47769210456` at `5500c4dad`, all four jobs `success`** (TypeScript Check (baseline gate), Test Suite, Build, Docker Build; per-job conclusions read, not the run summary). The S-2 and Condition-3 code is graded separately in the round-3 section below.
- **Question 7 — KEEP 75 s (Langston).** The window is **one-sided: a snapshot at or before the decision, no older than 75 s.** Read two-sided it reads 74.1% gradable instead of 60.1% on Langston's window, so the wording matters.
  - **Population note, so the two counts do not read as a contradiction:** my `894` refusals (61.9% gradable, median gap 49.1 s, p90 308.2 s) and Langston's `1,189` (60.1%, 51.0 s, 386.2 s) are the same population, `signal_eval_archive`, `reject_stage = 'fill_policy'`, carrying `signalId`, from 05:47:02Z. Mine ends about 06:52Z (`873` at 06:52:00Z, `957` at 06:55:00Z), the 15-minute settle-lag edge; his ends 07:10:00Z.
  - **Why keep:** the blocked share sits on a few symbols. `UP/USD` 20 of 20 blocked (median gap 28.2 h), `MELANIA/USD` 30 of 30, `ORCA/USD` 9 of 9, against `EURC/USD` 0 of 110 and `BTC/*` 0. Widening to the refusal-conditional p90 would grade the thin symbols against quotes 5–11 minutes old and still never reach `UP/USD`. The ceiling is a database setting with no code default, so it can be moved without a deploy once there is evidence; a row graded off a stale quote cannot be told apart from a real one once written.
- **S-2 — record the gap a blocked row observed: FOLDED IN (Langston's disposition: fold into the work in hand).** Before this change a Data-blocked row stamped the ceiling it applied (`entry_ref_max_age_ms 75000`) but not the gap it saw: `entry_ref_receipt_age_ms` was NULL on 251 of 251 rows, so the population that would justify moving the ceiling recorded nothing.
  - **`readEntryQuotes`** now takes the latest snapshot at or before `decided_at` with no lower bound, and returns a `within` flag computed in SQL at full timestamp precision (`captured_at >= decided_at − ceiling`), so one round trip yields both the gate decision and the observed gap. The in-ceiling decision is the SQL flag, never the rounded age.
  - **`quoteProblem`** (new, exported; **renamed `classifyEntryQuote` and retyped in round 3, Condition 3**) names the three blocked cases: no snapshot at all (age NULL), a snapshot older than the ceiling (its age is kept), and an in-ceiling snapshot with neither an ask nor a last (its age is kept). `resolveSymbol` uses it in place of the inline checks.
  - **Fences:** five cases in `b-netev-refusal-outcome-resolver.test.ts`. Mutation-proved: forcing the over-ceiling branch off fails two of them.
  - **Rows already written are unchanged:** outcomes are insert-once, so the 251 rows written before this change keep a NULL gap and their old wording. Rows written after the redeploy carry the gap and new wording (`the latest <table> snapshot at or before decided_at is older than the 75000 ms receipt-age ceiling`).
  - ⚠️ **SUPERSEDED by round 3, Condition 1 — this measurement covered the wrong arm** (mostly in-ceiling crypto rows, whose plan did not change) and compared disk reads on a warm second run, which is not a plan comparison. Kept for the record. **Cost of dropping the lower bound, measured before shipping.** The ticker tables are partitioned (`crypto_spot_ticker_snap` 22 partitions, `xstock_spot_ticker_snap` 45), each partition carrying `(symbol, captured_at DESC)`, so an unbounded backward `LIMIT 1` could in principle probe older partitions. Population: 500 `fill_policy` refusals carrying `signalId`, crypto, 05:47:02Z–07:10:00Z, joined to `crypto_spot_ticker_snap`; `EXPLAIN (ANALYZE, BUFFERS)` via `dt-sql`, old form then new form, same query otherwise. **Old (75 s lower bound): plan 41.3 ms, execution 23.6 ms, buffers hit 1,667 / read 60. New (no lower bound): plan 7.2 ms, execution 10.0 ms, hit 1,759 / read 4.** One sample, warm cache for the second run, so it shows no regression rather than a speed-up. The blocked rows with no in-ceiling snapshot are the case that walks further back; that cost is bounded by the index finding the symbol's newest row per partition.
  - **This change runs in the app's resolver, so it needs a Step-4 review, CI and a redeploy** (unlike the operator-script fix above).
- **S-3 — for the Step-11 report, no scope change:** `entry_price` (the gate's own) and `entry_ref_price` (from the snapshot) are different bases by design; 0 of 86 rows on the thin symbols have `entry_price` equal to the snapshot ask. The report states this, and that the comparison is computable from the two stored columns.
- **S-4 — not this batch's:** `UP/USD` had two distinct gate entry prices in the window while its ticker snapshot was frozen since 2026-12-06 02:46:54Z. Langston's bound: 273 of 665 crypto symbols with snapshot history have none in the last hour, not separated from symbols rotated out of the scan, so not a defect count; the mechanism is a HYPOTHESIS. Disposition per Langston: CC-B names the home (the feed-liveness discriminator in `#994`, or its crypto snapshot lane); a slot of its own is Kyle's list. Relayed to NEW Claude.
- **S-5 — no work here:** the index-attach runner takes the B75 sweep's kernel lock, the fixed file `/tmp/b75-retention-sweep.lock` (`b-netev-refusal-index-attach-run.sh:14-20`); `flock -n` refuses with exit 1 when it is held, so a collision fails safe. Item on `#979` (B-SHARED-TMP-ISOLATION), added at Step 10 *(wording corrected at Step 10: it read "the sweep lock lives in /tmp", naming the wrong runner)*.
- **Watch, no work:** the pass holds one pool connection for nearly its whole run (`lastPassMs 20778`, hold `20650 ms` at `readArchivedRefusals`, before the index). Investigate if a `db-pool-wait` alert ever names `readArchivedRefusals` as the longest wait, or `lastPassMs` passes about 60 s.

## STEP 9 — ROUND 3: THE THREE S-2 CONDITIONS (Langston review `1579402202496114799`, S-2 PROCEED at `ebef565e3`)

### Condition 3 — stop casting: DONE in `bc6b27cb7`
`quoteProblem` became **`classifyEntryQuote`**, returning a discriminated union: `{ usable: false, detail, receiptAgeMs }` or `{ usable: true, field: 'bid' | 'last', entry, quote }`. `resolveSymbol` pushes the walk from the usable arm's own `field` and `entry`, so the compiler holds the contract the comment used to hold; there are no casts left on that path. Dropping the ask/last arm now fails to compile instead of grading a row pending/expired off a `NaN` entry. Five `classifyEntryQuote` cases; 42/42 pass; each of the two mutations (over-ceiling branch off, ask/last arm off) fails one case.

### Condition 1 — the cost of dropping the lower bound, on the arm that changed
**Instrument:** `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` through `dt-sql`, the lateral exactly as `readEntryQuotes` runs it, old form (75 s lower bound inside the lateral, as at `63dd2aba7`) against new form (no lower bound, `within` flag in the outer select), ceiling held at 75000. **Buffers are shared hit + read. "Partitions probed" counts partitions whose index scan executed (loops > 0)**, out of every partition in the plan (crypto 22, xStock 45). Each statement ran twice; the table gives the second run's time and the first run's cold figure where it differs. Derivation committed in `Change Lists/B_NETEV_REFUSAL_INSTRUMENT_C1/` (`c1gen.py` builds the SQL from the committed `crypto_rows.csv` and `xs_meta.csv`, `c1parse.py` sums the plan). **The raw plan outputs for the six population runs are in `out_populations/ex_{crypto_blocked,xstock_offhours,xstock_insession}_{old,new}.csv`**. These are the exact files `c1parse.py` read, captured 2026-12-07 about 07:54Z, added at Step 6 after Langston found them missing from `c701a752c`. Re-parsing them at the ref reproduces every figure in the table below. The worst-case raw outputs are in `out_nosnapshot/`. The data moves, so a re-run will not match exactly; the committed outputs are the audit object.

| population | old form | new form |
|---|---|---|
| **crypto, Data-blocked, real** — all 251 crypto `refusal_outcome` rows (every one Data-blocked; the old form returns 0 of 251) | 753 buffers · 1 partition · 251 index probes · 1.9 ms | **1,004 buffers (+33%, one extra buffer per row) · 1 partition · 251 probes · 3.75 ms warm, 95.6 ms cold (61 read)** |
| **xStock, off-hours, constructed** — 469 symbols with snapshots in the last 4 days × `2026-12-06 12:00Z` (weekend) | 938 buffers · 1 partition · 469 probes · 2.5 ms | **3,017 buffers (3.2×) · 2 partitions · 938 probes · 13.6 ms warm, 19.8 ms first run** |
| **xStock, inside the 24/5 window, constructed** — the same 469 × `2026-12-07 07:50Z` | 1,540 buffers · 1 partition · 133 of 469 rows within 75 s | 1,876 buffers (+22%) · 1 partition · 469 rows returned |

- **Why the xStock rows are constructed:** `signal_eval_archive` holds no xStock refusal carrying `signalId` in the last 3 days, so there is no real xStock Data-blocked population yet. The constructed one is every recently-quoted symbol at one timestamp, which is the shape the resolver sends. **Stated as constructed, not observed.**
- **Positive control on the partition count:** the off-hours new-form run reports **2** partitions, so the instrument can report more than one; the single-partition readings elsewhere are not a counter stuck at 1.
- **Worst case, a symbol with no snapshot ever** (`NOSUCH/USD` at `2026-12-07 07:50Z`): crypto **8 partitions, 25 buffers, 0.29 ms warm**; xStock **31 partitions (every partition at or before the timestamp), 878 buffers, 9.6 ms warm, 462 ms cold**. That is per row, bounded by partition count, which retention bounds. A refused symbol normally has snapshot history, so this is the tail, not the path.
- **Reading:** the cost Langston predicted is real on xStock off-hours (about 3× buffers, two partitions instead of one, because the newest snapshot sits in the previous day's partition), and small in absolute terms (about 3,000 buffers and 14 ms for 469 rows). On the real crypto Data-blocked population it is one buffer per row. **No bound reintroduced**, per his ruling (a), so "no snapshot at or before decided_at" keeps meaning exactly that.
- **Supersedes** the round-2 cost bullet above (500 mostly in-ceiling crypto rows, warm read counts).

### Condition 2 — `grade_detail` changed vocabulary at the redeploy; `frozen_at` is the split
S-2 changed what a Data-blocked row says as well as whether it carries an age. **An analyst ranking blocked rows by observed gap must split on `frozen_at` at the S-2 redeploy, or they read two populations as one.**

| case | rows frozen BEFORE the S-2 redeploy | rows frozen AFTER |
|---|---|---|
| no snapshot at all | `no <table> snapshot at or before decided_at within the 75000 ms receipt-age ceiling` · age **NULL** | `no <table> snapshot at or before decided_at` · age **NULL** — **narrowed**: now means the symbol has no snapshot at or before the decision at all (a mapping or feed-connect question, not staleness) |
| snapshot older than the ceiling | **folded into the string above** · age **NULL** — the gap was never observed | `the latest <table> snapshot at or before decided_at is older than the 75000 ms receipt-age ceiling` · age **set, above 75000** — **new** |
| in-ceiling snapshot with neither ask nor last | `the entry snapshot carries neither an ask nor a last price` · age set | **unchanged** |

- **The split instant:** the S-2 redeploy's `dt-deploy` record time, written here at Step 6: **`deployed_at=2026-12-07T08:39:45Z`** (`/home/deploy/dawntrader-deploy.record`: `sha=bf656884c9523498dafe1428f7a2ea5bf43d88ba`, `restart_time=730`, `migrate_ran_at=2026-12-07T08:39:29Z`, no pending migrations, `register_sha=18e31a293` with all 12 open windows named in `in_window`, `window_notice=alerted`; previous live `63dd2aba7` at restart 729). The record time is when the assertions passed, so the first row written by the new code is at or after the pm2 restart at 08:39:30Z and no later than 08:39:45Z; the Step-7 read uses rows strictly after 08:39:45Z. Rows frozen before it are the 251 already written (all NULL age, all the old combined string); no backfill, because they are insert-once and the gap was never observed (Langston ruling (b)).
- **The 251 old rows cannot be split into "never" vs "too old"** after the fact from the outcome table alone; that split exists only from the redeploy on.

### §13 fold — an xStock Data-blocked majority off-hours is by design, not a defect
The 75 s ceiling was seeded from crypto gaps (p90 70.5 s). On crypto, Step 7 measured **553 of 894 A0 refusals gradable (61.9%), so about 38% grade Data-blocked**. xStock quotes stop over the weekend (measured on `xstock_spot_ticker_snap`, hourly counts: after the `2026-12-05 15:00Z` hour, which holds 1,401 rows, the next hour with any row is `2026-12-07 01:00Z`, 55,035 rows) and pause on US market holidays, so **an xStock refusal decided then will usually find no snapshot within 75 s and grade Data-blocked. A Data-blocked majority on xStock off-hours is the expected result of a crypto-seeded ceiling, not a feed defect.** Read the xStock gradable share only inside the 24/5 window, and move the ceiling (a database setting, no deploy) only on the observed gaps the post-redeploy rows now carry.

### CI for the round-3 code
Round-2 fence: run `47769210456` at `5500c4dad`, 4/4 `success` (above). S-2 (`ebef565e3`) and Condition 3 (`bc6b27cb7`): graded by the first run at or after `bc6b27cb7` to finish with all four jobs `success`: **re-cut run `47778143296` at `bf656884c`, all four jobs `success`** (TypeScript Check (baseline gate), Test Suite, Build, Docker Build; per-job conclusions read). It grades the same five blobs (blob identity at `bf656884c` = `c701a752c` = `42c6b42f4`, below). The branch runs do not supply this grade. `47775849872` at `08256e343` (which contains `bc6b27cb7`) concluded **failure** on Test Suite only, and only in the blocking mutation-anchor discovery step: `server/tests/integration/b-epoch-parity-fence.test.ts` (B-EPOCH-PARITY-FENCE, CC-B, `ecd3f720c`) is unlisted. That is not this batch's file, and NEW Claude was told (Discord `1579414190513463369`). `47777048265` at `c701a752c` was **cancelled** with no jobs run. Neither is cited as a pass. Ruled earlier: run `47772929117` at `ebef565e3` predates `bc6b27cb7`, so it does not cover the candidate (Langston gate 2).

## STEP 6 — RE-CUT 2 ONTO THE DEPLOYED `63dd2aba7` (the S-2 redeploy candidate)

**Why a re-cut again:** staging runs `63dd2aba7` (restart 729). `git diff --stat 63dd2aba7 7733f5544` (the placement merge, whose tree is the branch's) is 830 files, +118,969/−3,318: other sessions' work that has not been deployed. A branch-head deploy would ship it. So the redeploy is again this batch's own changes on top of what is live.

**Candidate:** `bf656884c9523498dafe1428f7a2ea5bf43d88ba` on `migration/b-netev-refusal-instrument-recut` = `63dd2aba7` + five commits, code paths only (governance and memory paths stay on the review branch). 5 paths, +144/−13. No migration, no MANIFEST change, no lockfile change.

| source (reviewed, on the branch) | re-cut | paths carried |
|---|---|---|
| `2752bfda3` env-first in both operator scripts | `8f771b356` | `b-netev-refusal-index-attach.ts`, `b-netev-refusal-outcome-resolve.ts`, `b-netev-refusal-scripts-env.test.ts` |
| `8ba2dffc8` fence: env import first | `308860df9` | `b-netev-refusal-scripts-env.test.ts` |
| `3794da8d9` one-shot exits on its own | `24a76ba65` | `b-netev-refusal-outcome-resolve.ts`, `b-netev-refusal-scripts-env.test.ts` |
| `7783dc1ce` S-2: observed gap on Data-blocked rows | `6668534ce` | resolver, resolve script, both tests |
| `bc6b27cb7` Condition 3: no casts | `bf656884c` | resolver, resolver test |

**Equivalence, by blob id (stronger than a patch-id):** each of the five paths at `bf656884c` has the same blob as at `c701a752c` (the branch head that carries all five source commits): `git rev-parse bf656884c:<f>` = `git rev-parse c701a752c:<f>`, IDENTICAL for all five. **Positive control:** the resolver's blob at `63dd2aba7` differs from `c701a752c`'s, so the comparison can say DIFFERS. **Why identical blobs are the right test:** between `25f454225` (the branch twin of `63dd2aba7`) and `c701a752c`, `git log -- <the five paths>` lists only this batch's commits (`2752bfda3`, `8ba2dffc8`, `3794da8d9`, `7783dc1ce`, `bc6b27cb7`), and the four paths that existed at `63dd2aba7` have the same blob there as at `25f454225`. So no other session's change to these files is being carried or dropped.

**What else the re-cut does not change:** `git diff --name-only 63dd2aba7 bf656884c` lists exactly the five paths. The resolver's imports (`drizzle-orm`, `db.js`, `module-constants-service.js`, `cost-model.js`, `shared/asset-classes.js`, `refusal-capture.js`) all resolve at `63dd2aba7`; compile-level dependence is what CI's TypeScript Check grades on the candidate.

**Restart effect:** a deploy restarts the engine (restart 730). This batch's own warm state: none in-process (the ledger and outcome rows are in the database; the resolver is a one-shot operator script). Other sessions' restart-sensitive windows are cleared with their owners before the deploy (below).

**CI on `bf656884c`:** run `47778143296`: **all four jobs `success`**: TypeScript Check (baseline gate) `success`, Test Suite `success`, Build `success`, Docker Build `success` (per-job conclusions read 2026-12-07 about 08:30Z, not the run summary). This is the only run that covers the candidate.

**Placement:** as `7733f5544`: a `-s ours` merge of `bf656884c` into the branch so `dt-deploy` finds the sha on `migration/aws-supabase`, asserted tree-unchanged against its first parent.

**Restart clearance (recorded before the deploy, Langston gate 6):** census `obs-windows.py census` at `origin/migration/aws-supabase` 2026-12-07T08:26:06Z: 12 open windows including this batch's own. Asked in Discord 2026-12-07T08:17:45Z (msg `1579411582243577867`), each owner by name with their windows listed:
- **NEW Claude (CC-B)**, 08:18:48Z (msg `1579411844756406398`): B-RTB-PROMOTION-RETRY-STORM, B-TEC-PRIME-BOOT-RACE, B-DB-REACHABILITY-ALERT, B-DB-UNREACHABLE-POSTURE: "nothing needed from me before your row 152 restart"; the batches are held before their own deploy, so no evidence of theirs is running on staging. Avoid 14:30–21:00Z (B-ENTRY-GATE's binding-key read).
- **ANALYST Claude (CC-C)**, 08:19:57Z (msg `1579412137279889500`): B-XSTOCK-ATR-RECORD, B-XSTOCK-INTAKE-SELF-RECOVERY, B-XSTOCK-BAR-AVAILABILITY, P19-B-DROUGHT-2: "no read needed before your ~09:00Z restart, and none of my four windows is hurt by it". This covers the two restart-sensitive, non-self-clearing windows Langston named (ATR-RECORD, INTAKE-SELF-RECOVERY). Avoid 15:00–16:00Z (the 124b dry run).
- **Not asked:** B-BIRTHCAP-OFF-GUARD and B-HELSINKI-DISK-RETENTION (cc-infra), B-VTS-REST-DEADLINE (codex-c). Langston's read of the open windows found none of these restart-sensitive. They are named with `--in-window` like every other open window, so `dt-deploy`'s in-window notice wakes their owners.
- **Deploy time:** before 14:30Z, which is earlier than both blackouts.

## STEP 7 — RE-CUT 2 READS (CC-A, staging tree `bf656884c`, restart 730, read 2026-12-07 08:40–08:51Z)

Every read below is on the live tree `bf656884c` (`deployed_at 08:39:45Z`). Rows are split on `refusal_outcome.frozen_at` at that instant: a row frozen after it was written by the re-cut code.

- **OPEN ITEM above (both scripts with no preload, on the first tree carrying `2752bfda3` and the exit fix): CLOSED.** Control first: in the `su - deploy` shell, `shell_has_url=` empty and `NODE_OPTIONS=[]`, so nothing is supplied from outside the scripts.
  - `npm run netev:refusal-index-attach`: rc `0`, `1,594 ms`; 30 partitions "already attached" (the attach is idempotent, `server/scripts/b-netev-refusal-index-attach.ts` `skip_attached`); final line `done: parent signal_eval_archive_signal_id valid=true`.
  - `npm run netev:refusal-outcome-resolve`: rc `0`, `5,262 ms`, **exited on its own** (no kill). Its line: `pass done: 2325 un-finalized refusals read, 768 final, 768 written (0 already present), 0 past expiry still un-finalized, sources archive=full shadow=full, 4314 ms`; grades Data-blocked `725`, Fill-bounded `43`.
- **S-2 (the observed gap on Data-blocked rows): verified live.** Population: every `refusal_outcome` row, `dt-sql`, read 08:45–08:52Z.

  | rows | grade | wording in `grade_detail` | `entry_ref_receipt_age_ms` set |
  |---|---|---|---|
  | `251` frozen before the split | Data-blocked | old combined form (`… within the 75000 ms receipt-age ceiling`) | `0` of `251` |
  | `725` frozen after the split (one-shot) | Data-blocked | new form (`… is older than the 75000 ms receipt-age ceiling`) | `725` of `725`, min `75,025` ms, max `101,855,396` ms |
  | `43` frozen after the split (one-shot) | Fill-bounded | — | ages `832`–`73,187` ms |
  | `21` frozen at `08:49:48Z` (**the app's own pass**) | Data-blocked | new form `21` of `21`, old form `0` | `21` of `21`, min `78,891` ms, max `230,187` ms |

  `entry_ref_max_age_ms` is `75,000` on every row. After the split: `0` rows with the no-snapshot wording (`no <table> snapshot at or before decided_at`, age NULL) and `0` rows lacking a usable ask. **The age splits the grades cleanly:** every Data-blocked age is above `75,000` and every Fill-bounded age is below it. Table total `1,040` = `251` before + `789` after (`768` one-shot + `21` in-process).
- **Resolver, in-process pass on the new tree (the warm-up note):** the status route's counters live in the app process and restart at a restart; the first pass runs about 10 minutes after boot, then every 6 hours. Read at 08:46:18Z (before the pass): `passesRun 0`, `ledgerRowsWritten 20`, `openMinutes 3`, every `lastPass*` null. **That is the warm-up, not a fault.** Read at 08:50:25Z (after the pass):
  - `passesRun 1`, `passFailures 0`, `passesSkippedOverlap 0`, `rowsWritten 21`, `rowsByGrade {"Data-blocked until refusal instrument passes": 21}`, `feeUnavailableHeld 0`;
  - `lastPassStartedAt 2026-12-07T08:49:46.042Z`, **`lastPassMs 2044`**, `lastPassUnfinalizedPastExpiry 0`;
  - **`lastPassSources`: archive `full` (`windowMs 1296000000`, 15 days), shadow `full` (`windowMs 7776000000`, 90 days)** — quoted once, as Step 6 owed;
  - capture: `ledgerRowsWritten 36`, `ledgerWriteFailures 0`, `lateOutcomes 0`, `openMinutes 3`.
- **Index attach, before and after, same instrument (the app's own timed pass): `20,778 ms` before the attach (pass at `05:57:03Z`) → `2,044 ms` after (pass at `08:49:46Z`).** The pool-guard minute after the pass (`08:50:35Z`) names no resolver hold: its longest hold is the cron job lock (`12,835 ms`), and a search of `error.log` from line 357,600 for `readArchivedRefusals` returns nothing. Positive control for that search: the same pattern finds the pre-attach hold at line 246,879 (`05:57:53Z`, `20,650 ms`). This discharges the in-process figure that the P-8 section above deferred to Step 8.
- **The status route read from Kyle's Chrome session** (Claude-in-Chrome, the app's own sign-in, 08:50:25Z): HTTP `200`, the body quoted above. **UI: none** — the batch adds no page or panel (judgement unchanged from the first Step 7 section).
- **Capture ledger at restart 730 (P-8 (d) reproduced):** six minutes per site since the restart. The `08:39` minute is `partial_minute = true`, `complete = false` at all four sites (attempted `0`, closed `08:42:01Z`); `08:40`–`08:44` are complete. A0 attempted / enqueued / written `152 / 152 / 152`, lost `0`; A1, B1, C1 at zero. **Control at the object:** archive A0 rows with `signalId` per minute `08:40`–`08:44` = `9 / 29 / 36 / 38 / 40`, equal to the ledger minute by minute.
- **The restart edge, as designed:** the old process wrote archive rows at `08:37` (`26`), `08:38` (`20`) and `08:39` (`29`, last at `08:39:31.646Z`). Minutes `08:37` and `08:38` have **no ledger row**, because the old process stopped before its 2-minute close grace. Per the ledger design (C-6, `server/services/data-archive/refusal-capture.ts:29-35`, study record line 37), a missing row means the minute is **not proven complete** and a reader treats it so. The refusals themselves are archived and graded. Not a defect.
- **`error.log` since 08:39:30Z (`4,291` lines of `356,257` from `00:01:06Z`):** no line carries the batch prefixes (`B-NETEV-REFUSAL-INSTRUMENT`, `NETEV_`) today. The positive control is the `readArchivedRefusals` hit above.
- **Alert `0ca1808d` (`Database connection waits on dawntrader_main`, warning, first fired `08:41:35Z`) is not caused by this batch.** Its windows are `08:41` (`41` waits over 1 s, longest `1,149 ms`, on the xStock spot ticker snapshot) and `08:47` (`7`, longest `1,035 ms`, same site). The same short waits occur all day: **`20` of the `529` main-pool minutes in today's `error.log` carry a wait over 1 s, and `18` of them precede this restart** (`01:16`–`06:18Z`), all under 5 s. Owner `B-DB-POOL-GUARD`; the alert clears itself after 10 quiet minutes. Not acked.

**Step 7 result:** every item owed at Step 6 is discharged or carried, by name:
- discharged: the staging sqe files, the logrotate conf, the index attach (plus its before/after), P-8 (a), (b) duplicate, (d), the status route, `lastPassSources`, the no-preload scripts, S-2, the no-UI judgement;
- carried to Step 8 for Langston: **P-8 (b) forced drop** (proposed discharge above, awaiting his ruling) and **the freeze row (P-9)**.

## STEP 8 — LANGSTON SECOND PASS: PROCEED (Discord `1579424690898739276`, read at `ba26b61bf`, staging tree `bf656884c`)

- **Re-cut 2 reads, re-derived independently:** after the `frozen_at` split at 2026-12-07T08:39:45Z, 746 Data-blocked rows, 746 of 746 carrying the receipt age (min 75,025 ms, max 101,855,396 ms); 43 Fill-bounded (1 stop, 42 target, `fee_rate_used` 0.008, the crypto taker rate); 1,040 rows, 1,040 distinct keys. Ledger after 05:47Z: 760 rows, attempted = enqueued = written = 3,224, 0 lost, 8 partial minutes. The table did not grow 08:52Z–09:00Z; the next app pass is about 14:49Z.
- **P-8(b) forced drop: DISCHARGED** on his basis — the loss arm is empty by construction, and the readers of the loss path are the same objects as those of the written arm. ⛔ **The completion report must NOT carry "natural loss 0 since deploy" as evidence.**
- **OBJ-5 release proof: PASSED, with 5(c) held.** The freeze row and amendments A1 (late-loss carve-out to the ledger's completeness sentence) and A2 (stored age is rounded; never a grade proxy) are appended in the study record §6; observations O1/O2 in §4.
- **Not a finding:** 42 of 43 Fill-bounded rows reaching target is the A4 fit's question.
- **Late losses** (`lateOutcomes`, `refusal-capture.ts:236-238`: not charged to the closed minute, not persisted): any change to charge or persist them per minute is a **decision for Kyle's list via PM**, not placed by this batch. Named in the completion report.
- **`RULED ON REPORTED FACT` legs, neither load-bearing for the PROCEED:** the 20,778 ms pre-attach pass time, and the 73/0 counts from the concurrent one-shot run.
