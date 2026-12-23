# B-EXCURSION-RECORD (row 104) — STEP 4 CHANGE LIST

**READY AT:** `origin/migration/aws-supabase` **`83483024b`** (the Step-4 fold; Langston graded `02a4a184`, batch files byte-identical, and closed Step 4 on `1585171643867734139`). First dispatch was at `a416b091c701680de6eaa3ddc46dfb532a80d184`. The batch's commits, all ancestors of the fold:
`15c32adac` (P7a) · `8c8b46bf6` (P1-P5, P11) · `2d851e2bd` (pre-audit §16, text only) · `a416b091c` (refused run fails its occurrence) · `83483024b` (Step-4 fold, §8).
**CI:** not yet run at a ref containing `8c8b46bf6` (runs 51241234641 and 51243233742 were cancelled by later pushes; the next run will contain all four). Step 5 gates on it; I will cite the run.

| # | field | value |
|---|---|---|
| **i** | DECLARED CHANGE-CLASS | `architecture` (scope header, `B_EXCURSION_RECORD_SCOPE.md`) |
| **ii** | DOC SET for `architecture` | SCOPE **present** (`Scope Files/B_EXCURSION_RECORD_SCOPE.md`, r4 `08987076a`) · PRE_AUDIT **present** (`Scope Files/B_EXCURSION_RECORD_PRE_AUDIT.md`, cleared `1585129186190950401`, fold `b13133cd9`, §16 `2d851e2bd`) · DELETED_COMPONENTS_LOG **updated** `15c32adac` · DEPLOY_WINDOWS `open` row **present** `7cf2c39c0` · COMPLETION_REPORT **absent** (Step 11) · BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP, PHASE_19_PLAN, shared + own MEMORY, your MEMORY, the four task lists **absent** (Step 10) · STORAGE_POLICY + ADJUSTMENT_FRAMEWORK **absent**, judged at Step 10 (P8) |
| **iii** | STEP-2 REFERENCE | `Claude Comms and Packages/Scope Files/B_EXCURSION_RECORD_PRE_AUDIT.md` at `a416b091c` |

**THE ONE GATE:** clear or send back the Step-3 diff below. P7b (the column drop) is NOT in this diff; it is a later deploy with its own pre-flight (§9).

---

## 1. What was built, by plan item

| plan | file(s) | what |
|---|---|---|
| P1 + P11 | `drizzle/migrations/2026-12-23-b-excursion-record.sql` (+ tracked rollback, MANIFEST) | `trade_excursion_record`, unique `(lane, trade_id)`, every label CHECKed, no label defaulted; partial index on pending rows; `vts_open_trades.filled_at timestamptz` (nullable, no default: catalog-only) |
| P2 | `server/services/excursion/excursion-compute.ts` (493 lines, pure) | within-life raw + sided; first passage against the stop written at open, adverse first, 168 h; R grid `r104-v1`; ambiguous bars to `mfe_if_favourable_first` with per-level flags; coverage; snap spread p50/p90, snap-bid bound; low-coverage label; xStock projection-generation range + revision digest |
| P3 + P4 | `server/services/excursion/excursion-job.ts` (552 lines) | selection, refusals, bar reads grouped by symbol, first-pass insert, second pass on pending rows |
| P5 | `server/services/excursion/excursion-cron.ts`, `server/index.ts`, `cron-registry.ts`, `cron-occurrence-runner.ts` | the eighth node-cron job, `excursion_record_cron`, hourly at :17 UTC, max lag 60 min |
| P11 | `server/services/vts-trade-persistence.ts` | `markPendingMakerFilled` sets `filled_at = NOW()` |
| P7a | `shared/schema.ts`, `server/services/paper-metrics.ts` (`15c32adac`) | the never-written `mfe`/`mae` schema lines and the `avgMFE`/`avgMAE` averages removed; DELETED_COMPONENTS_LOG + archive |
| P9 | `server/tests/unit/b-excursion-record-compute.test.ts` (22), `b-excursion-record-job.test.ts` (27), `b-cron-missed-catchup.test.ts` (census 7 → 8) | |

---

## 2. The Step-2 binds you set, each with its evidence

**(a) P11 — `markOpenTradeClosed` and the `markPendingMakerFilled` WHERE byte-identical.** The whole hunk:
```diff
 export async function markPendingMakerFilled(tradeId: string): Promise<void> {
   await db.execute(sql`
     UPDATE vts_open_trades
        SET state = 'open',
+           filled_at = NOW(),
            updated_at = NOW()
      WHERE id = ${tradeId}
        AND state = 'pending'
```
plus a three-line doc comment. `markOpenTradeClosed` is untouched. Pinned by two source-text tests (`P11` describe): the function body contains `filled_at = NOW(),` with the WHERE unchanged, and `markOpenTradeClosed` matches its exact text. One caller (`census.mjs`: declared `:250`, one type-aware use, reached via `vts-runner.ts:3984`); live today — 12 `[MAKER_FILLED]` lines in today's `out.log`, emitted at `vts-runner.ts:3985` right after the call.

**(b) P5 — run deadline and yield.** `RUN_DEADLINE_MS = 5 min`, checked before every symbol batch in both passes, with `await io.yieldToLoop()` (`setImmediate`) between batches:
```ts
for (const group of bySymbol.values()) {
  if (io.nowMs() >= opts.deadlineMs) { result.deadlineHit = true; result.outcome = 'partial_deadline'; break; }
  await io.yieldToLoop();
```
Each statement is also bounded by the pool's `statement_timeout` 25 s / `query_timeout` 30 s (`db.ts:81-82`). Test: a fake clock past the deadline gives `partial_deadline` and no bar read.

**(c) P7b pre-flight.** Not in this diff. It runs before the second deploy: read-only `dt-sql` emptiness count + `git grep` reader/writer census at the deploy sha, never a refusal inside the migration (your re-file 3).

**(d) the run's own detector (§8, ruling 2 condition (b)).** The run's counts go on its occurrence row (`scheduled_job_occurrences.metadata`): `outcome, trades_read, rows_written, rows_completed, rows_pending, rows_refused, symbols_read, life_figures_changed, statement_ms_total, deadline_hit, horizon_message`. Precedent measured today (pre-audit §16.1): all seven existing jobs write per-run metadata there (3-10 keys each), every occurrence in 3 days `succeeded`.

---

## 3. DEVIATIONS FROM THE CLEARED PLAN — please rule on each

**D1. No `trade_excursion_run` table; the run row is the occurrence row.** The plan had a per-run table. The occurrence runner already writes one row per run with a `metadata` column and owns its identity, status, lag and error; a second table would duplicate it and need its own retention registration. Removed with it: the B75 retention registration and the archive-count edit (reverted to HEAD).

**D2. Reads on the DIAGNOSTIC pool (`diagDb`, `dawntrader_diag`), not a dedicated single connection.** Ruling 2 said "a dedicated single connection with a statement timeout", and "not the shared pool". I used the diagnostic pool because opening a new connection means a new direct-connection construction, which the KD-100 default-deny ledger (`scripts/db-helper-retire/`, `validate.mjs`: 92 dispositions, exact marker baseline) would have to admit. ⚠️ **I did not build one to watch the validator refuse it; that reason is inferred from the ledger's design, not observed.** `validate.mjs` exits 0 on this diff.
**The cost, stated:** that pool is sized at 4 for the Drift Dashboard's two heavy panels (`db.ts:138-168`, your P5 ruling there). The job holds one connection at a time, serially. If the dashboard's panels are at their peak of 4 at :17, one acquire waits up to 5 s (`connectionTimeoutMillis`) and then fails: either a dashboard panel shows QUERY TIMEOUT or the job's statement throws, its occurrence records `failed` and the runner raises its decision alert. Neither touches `dawntrader_main`. **Attack this:** is that sharing acceptable, or do you want the ledger disposition and a real dedicated connection?

**D3. A refused run now FAILS its occurrence (`a416b091c`).** When a `hot_retention_days` key is absent or malformed the job refuses (`refused_horizon_unknown`); the first cut logged and returned, so the occurrence read `succeeded`. It now throws, so the runner records `failed` and alerts (`cron-occurrence-runner.ts` failed/skipped branch). `partial_deadline` stays a success with `deadline_hit` in metadata: the next hourly run continues the same selection. Mutation-checked test.

**D4. Two refusals added:** `fill_time_unrecoverable` (a maker entry with no recorded fill and no limit or placement time, or a limit the bars never traded through before close; and any trade with no entry mode) and `stop_not_below_entry` (from compute: a long whose stop is not below entry has no R). Both are in the CHECK list, pinned equal to `EXCURSION_REFUSALS` by test T13.

**D5. `passage_*` provenance columns and a daily re-check.** The second pass writes only the first-passage fields (P4) plus `passage_projection_generation_min/max`, `passage_revision_digest` and `passage_checked_at`, so a reader can tell when the bars the passage verdict read differ from the first pass's. A pending row is re-selected when its horizon has settled **or** it was last checked more than 24 h ago (`PENDING_RECHECK_MS`) — the daily stop-touch check; a still-untouched row just gets `passage_checked_at`. A life high/low that moved between passes is counted (`life_figures_changed`) and logged, never overwritten (P9).
```sql
WHERE r.status = 'pending_horizon'
  AND (r.fill_at <= ${dueBeforeIso}::timestamptz
       OR coalesce(r.passage_checked_at, r.computed_at) <= ${recheckBeforeIso}::timestamptz)
```
`completeSql` ends `WHERE lane = … AND trade_id = … AND status = 'pending_horizon'`, so it can never rewrite a complete or refused row.

**D6. `provenance` is stateless:** `at_close` when written within `SETTLE_DELAY_MS + 2 h` of the close, else `backfill` (`provenanceFor`). No deploy instant to remember; a job outage longer than two runs labels its catch-up rows `backfill`, which is true.

**D7. `calibration_epoch` read at write and NOT NULL.** `getCalibrationEpoch(lane==='vts' ? 'vts' : 'paper_sim', assetClass)` (pre-audit §6). It throws when unwarmed, so the run fails rather than writing a guessed epoch. The trade tables carry no epoch column (checked on staging: only `refusal_outcome` and `switch_on_shadow_evidence` do).

**D8. Added labels:** `low_coverage_cut` + `stop_untouched_low_coverage` (`EXCURSION_LOW_COVERAGE_CUT` crypto 0.20, xStock 0.12; true when the life low stayed above the stop AND coverage is below the cut, the cut stored on the row) and `snap_cadence` (`change_driven` xStock, `polled` crypto) so a reader knows what a snap count means per class.

**D9. Dropped: the entry/exit book-spread field — please rule.** The plan (P1) said "where it is recorded is not located; Step 3 locates it or drops the field". Located at Step 3 (`dt-sql`, 12-23), three candidates, none of which is an observed entry AND exit book spread on both lanes:
| key | population | what it holds |
|---|---|---|
| paper `metadata.spread` | 104 of 105 filled paper closes, last 7 days (9 crypto, 95 xStock) | **min = max = 0.001 across its numeric values** — the cost model's assumed 0.10 % (`DEFAULT_SPREAD`, `exchange-defaults.ts:22`), not a measurement |
| paper `metadata.bookState` | 45 of 96 xStock, 0 of 9 crypto | a bid/ask yield record at entry (xStock only) |
| VTS `context.costSpreadFraction` | 315 of 315 VTS closes, last day | varies 0.000015 – 0.0116; written from `costMetrics.spread` (`vts-runner.ts:2613`), the cost-cache value, which for crypto on a cache miss is that same default (`#976` amendment 2; the xStock path not traced) |
So the record carries only the within-life ticker-snap spread (p50/p90, snap count), which is observed for both lanes. **My recommendation: keep it dropped.** The all-0.001 paper value is evidence for the open `#976` question and goes ON that issue at Step 10 (cross-reference, not a new issue).

**D10. Label and parameter sources, as built:** the `#707` label is a constant (`uncertified` xStock, `not_applicable` crypto) because no revision is certified yet; the enum cut is `ENUM_DEPLOY_AT_MS = 2026-10-06T15:44:53.743Z`; the settle delay is 12 h (measured, pre-audit P4); `outcome_record_absent` is split from `no_exit_price` for the VTS.

**D11. PREVIOUSLY STATED / NOW / REASON.** PREVIOUSLY STATED (pre-audit P3): the paper recorded fill key is `metadata.paperMakerTerminal.filledAtMs`. NOW: `evaluatedAtMs`. REASON: that is the key the writer stores on `paperMakerTerminal`; it equals the proof's `filledAtMs` at the writer.

---

## 4. Measured at Step 3 (12-23, `dt-sql`, read-only)

- **VTS ATR, the two copies (pre-audit §11 line 3 promised this):** VTS trades closed in the last day, shadows and twins excluded: crypto 43, xStock 274. `context.atrAtOpen` present 317/317; latest `exit_decision_archive.state_snapshot.atrAtOpen` present 277; **equal in 277/277 where both exist** (max relative difference 0). The job reads the trade-row copy.
- **…and 40 of those 317 (9 crypto, 31 xStock; 12.6%) have no archive row in the last two days.** ⚠️ **Re-read in the fold (§8 R1):** over 30 days every VTS close with no exit record was a maker that closed at or after its own deadline (1,214 of 1,214), i.e. the never-filled resting maker, absent from the exit record by design. These 40 were not re-measured row by row; Step 7 reads the refusal mix, where they should land on `never_filled` and leave `outcome_record_absent` near zero.
- **Paper ATR keys:** paper closed trades with an exit price, last 30 days: crypto 109, xStock 494. `metadata.atr_at_open` on **0 of 603**; `metadata.atr` on 109/109 crypto and 274/494 xStock. The job reads only `atr_at_open` (your ruling: paper in R only until row 103), so paper rows get `atr_source = not_captured_pre_row103` (no row-103 merge key) or `absent`.

## 5. Open questions — name the ones you want changed

1. **Non-USD crypto quotes.** VTS trades crypto pairs quoted in EUR, USDC, USDT, CAD, AUD, GBP and EURC (48 of 154 VTS crypto trades in a 3-day read were EUR-quoted); the 1-minute bar tables hold USD/USDC/USDT only (KAS/EUR has no bars, KAS/USD does). Those trades will refuse `no_bars_in_window`. I did not proxy them with another quote's bars: a cross-quote proxy is a second estimate stacked on the first. Keep the refusal, or rule otherwise.
2. **`metadata.atr` on paper rows.** It looks like the signal's ATR carried in the signal metadata (`signal-orchestrator.ts:1019`, `:1775` write `atr: marketContext?.atr`); **I have not traced its path into `closed_trades.metadata`.** My recommendation: leave it out until row 103, as ruled; reading it would be an ATR of uncertain timing presented as an ATR at open.
3. **Shadow and twin VTS rows get a refused row each** (`not_a_vts_trade`): about 1,100 a day at current volumes (1,051 crypto + 1,146 xStock shadows in a 2-day read). That keeps "one row per closed trade" literally true and makes the exclusion countable; the cost is table rows. Alternative: filter them in the selection and write nothing. Your call.
4. **Schedule:** hourly at :17, page size 500 per lane per run, 5-minute deadline. The first run after deploy backfills the hot horizon (~30 days); at 500 per lane per page it takes several hourly runs, each labelled `backfill`.

## 6. Checks

- `node scripts/check-tsc-baseline.mjs`: OK, no regressions (313 = 313); `tsc --listFilesOnly` includes all three excursion files.
- vitest: compute 22/22, job 27/27, cron-catchup (census 8) pass; with archive-count 125/125 before the D3 edit.
- `node scripts/db-helper-retire/validate.mjs`: exit 0.
- Whole unit suite locally: 12 failures in 3 files (`b-disk-file-tiering-amendment1`, `b-stale-book-gap-ring`, `watchdog-alert-queue`), none of which reads a file this batch touches (they read the archival-health watchdog, `book-gap-ring.ts` and the watchdog queue); errors are a script parse error and a source-fence match consistent with this laptop's line endings. CI is the gate.

## 7. What this diff does not do

No reader of `trade_excursion_record` exists (§8 of the pre-audit: nothing that decides reads it). No screen changes (pre-audit §16.2). P7b, the deploy, the backfill run and the Step-7 reads are later steps.

---

## 8. STEP-4 FOLD — your send-back `1585150787519123551`, item by item

Graded at the commit that carries this section (cited in the dispatch). Files: `excursion-job.ts`, `excursion-compute.ts`, `excursion-cron.ts`, the migration, `b-excursion-record-job.test.ts`. The rollback file needs no change (it drops the table and the column).

### R1 (required) — the refusal taxonomy, both halves

**(a) The VTS never-filled resting maker is now `never_filled`, not `outcome_record_absent`.** New pure predicate `vtsNeverFilled` in `excursion-job.ts`: **entry maker AND no recorded fill AND a `maker_deadline` AND `closed_at >= maker_deadline`**, applied only when the exit record is absent. The VTS select reads `(v.maker_deadline AT TIME ZONE 'UTC') AS maker_deadline` — the column is `timestamp without time zone`, written in UTC (session TimeZone UTC; measured deadline − placed p50 = 3,600 s, the one-hour maker window, so the UTC reading is the right one).

**Why `closed_at >= maker_deadline` and not your "within 10 min of the deadline".** Measured 12-23 on staging (`dt-sql`), VTS non-shadow closes over 30 days, closed at least 12 h ago, split by exit-record presence:

| class | entry | exit record | n | closed ≤10 min after deadline | closed at/after deadline |
|---|---|---|---|---|---|
| crypto | maker | absent | 233 | 233 | 233 |
| crypto | maker | present | 1,226 | 8 | 1,160 |
| xStock | maker | absent | 981 | **970** | **981** |
| xStock | maker | present | 2,203 | 50 | 1,787 |
| xStock | taker | present | 3,220 | 0 | — |

The 11 xStock rows the 10-minute window misses (981 − 970) **all closed at :35 past the hour, 16:35 or 20:35 ET** — the first open tick after the venue pause windows (16:14–16:35 and 20:14–20:35 ET); three are the Thanksgiving close (deadline Sat Nov 28, closed Mon Nov 30 01:35Z). The drop path waits for an open market, so a 10-minute test would mislabel them as a data gap. `closed_at >= maker_deadline` covers all 1,214 (233 + 981). A maker WITH an exit record that closed after its deadline (1,160 + 1,787) is a filled maker and never reaches the predicate — it has its exit record. Takers carry an exit record 3,220 of 3,220, which is the supporting fact that the exit record is written on every real exit. Once P11 serves, `filled_at` adds the recorded-fill leg. Tests: four new `decideTrade` cases (at the deadline, two days past it, before it, recorded fill, taker) plus `vtsNeverFilled` edge cases and a whole-run case asserting the written refusal is `never_filled`.

**(b) An instrument the bar recorder never records is now `instrument_not_recorded`, not `no_bars_in_window`.** Data-driven, no symbol list: when a symbol's bar window comes back empty, the job asks once whether that bar table holds ANY bar for the symbol inside the hot horizon (`instrumentRecordedSql`, an `EXISTS … LIMIT`-shaped read on `interval_begin`). None ⇒ every trade in that symbol group refuses `instrument_not_recorded`. Some ⇒ the trades go on to the compute and refuse `no_bars_in_window` as before. Added to `EXCURSION_REFUSALS`, the `RowRefusal` union and the migration CHECK list (T13 checks the list and the CHECK agree). `not_a_vts_trade` is removed from all three (Q3 below). Tests assert the written reason in both directions.

### R2 — the deadline is checked before every statement batch
One `pastDeadline()` closure (marks `partial_deadline` once). Checked: after the second pass and before the paper candidate SELECT; between the paper and VTS SELECTs (with a yield); before the shadow count; before EACH refusal INSERT in the refusal loop (with a yield); before each symbol group (unchanged); and inside the second pass's group loop. Tests: a clock that passes the deadline after the horizon read issues no candidate SELECT; a clock that passes it mid-refusals writes fewer than the five refusals.

### R3 — counters for rows that may never finish
`rows_rechecked`: a pending row re-read before its horizon settled, still untouched — normal. `rows_stuck`: a pending row that is REFUSED on the second pass (its bars are gone — retention or a recorder gap) or whose horizon has settled yet is still pending; also any pending group whose class no longer parses. A stuck row is still re-stamped and left pending (a first-pass record is never downgraded), logged with its reason, and counted, so the §8 detector sees a growing stuck set. Note on reach: the compute's completion is time-based (`horizonReached` does not depend on coverage), so a settled row with SOME bars completes; stuck is the no-bars case. Test: a pending row with no bars on the second pass counts stuck 1, rechecked 0, one non-complete UPDATE.

### R4 — `rows_written` counts inserts, not attempts
The INSERT now ends `ON CONFLICT (lane, trade_id) DO NOTHING RETURNING trade_id`; a write with zero rows returned counts `rows_already_present` and touches no status counter. Test: a conflicting insert gives written 0, already-present 1, no status counts.

### R5 — `mode` is removed
Dropped from the migration and the INSERT. It was `${c.lane}` byte-for-byte and collides with the canonical paper | live axis; the record's lane already says which lane, and the paper selection is already `ct.mode = 'paper'`. If live-mode trades ever enter the record, that is a new column with its own meaning, decided then. Test: the migration has no `mode` column.

### D2 — a pool timeout is a partial, not a failed occurrence
`isDbTimeout(err)`: Postgres `57014`, the driver's `Query read timeout`, or `timeout exceeded when trying to connect` (pool acquire), also through `err.cause`. `runExcursionJob` catches only those, returns `partial_db_timeout` with `db_timeout: true` and the message in the run metadata, and does not throw — so a Drift Dashboard collision never mints the hourly `cron_recovery:failed:<job>:<scheduled_for>` hand-resolve alert. Any other error still throws. The throw stays ONLY for `refused_horizon_unknown`. Tests: 57014 ⇒ flagged partial; an ordinary error still rejects; `isDbTimeout` positive and negative shapes.

### D3 — stable dedupe key: declined for now, with the reason
The key is minted by the shared occurrence runner (`cron-occurrence-runner.ts` `emitDecisionAlert`) for all eight jobs on the lane, not by this job. A per-job key would be a change to that shared component and its eight consumers, outside this batch. Today all five horizon keys exist at 30 days (your measurement), so the case does not occur. If you want it, I propose it as an item for the cron-recovery owner rather than a fork here.

### D5 note — recorded
`stop_touch_disagreement` is first-pass-only: the second pass never sets it (and `completeSql` never touches it — the existing contract test lists it among the columns the second pass must not set). Goes into the Step-10 System Manual field dictionary.

### D9 — cross-reference
105 of 105 paper rows carry `metadata.spread = 0.001`, the placeholder; cross-referenced to `#976` at Step 10.

### Q3 — shadows and twins filtered, counted per run
`vtsCandidatesSql` filters `coalesce(context->>'shadow','') <> 'true' AND coalesce(context->>'mtTwin','') <> 'true'`; they are never written. `vtsShadowTwinCountSql` counts those that settled in the hour ending at the run's settle cut and the run records it as `vts_shadow_twin_excluded` (hourly runs tile the timeline, so the sum over runs is the excluded population). Test: the selection text carries both filters; the run reports the count.

### Q2 — `metadata.atr` left out. No work.

### Run metadata added (`excursion-cron.ts`)
`rows_already_present`, `rows_rechecked`, `rows_stuck`, `vts_shadow_twin_excluded`, `db_timeout`, `db_timeout_message`.

### Notes taken for Step 10 (no work now)
The paper-lane window shrinks if `exit_decision_archive`'s hot key is ever lowered (the selection window is the minimum over five tables). The System Manual field dictionary: `mfe_price`, `mae_price`, `spread_p90_price` are price DIFFERENCES; `life_max_high`, `snap_bid_min` are LEVELS; `recorded_fill` is the fill DETECTION instant from the per-tick evaluator. Plan row 104's status cell is PM's.

### Checks on the fold
Unit: job 43/43, compute 22/22, cron catch-up pass (124 across the three files). tsc baseline 313 = 313. `validate.mjs` exit 0. **Mutation, each caught by a failing test:** the deadline comparison flipped; the maker leg removed; the conflict count removed; the not-recorded branch disabled; the timeout catch removed; the pre-SELECT deadline check removed; the refusal-loop deadline check removed; the shadow filter removed; the stuck classification narrowed.
