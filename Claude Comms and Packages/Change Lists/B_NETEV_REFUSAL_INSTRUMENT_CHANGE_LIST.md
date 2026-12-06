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
