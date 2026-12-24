# B-EXCURSION-RECORD (row 104) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. Goes into the System Manual, the System Impact Map, `STORAGE_POLICY` and `ADJUSTMENT_FRAMEWORK` only after 104 is live and its Step 7 read is done (pre-audit P8).** Written offline 2026-12-24 at PM's request. Code cited at `origin/migration/aws-supabase` (commits `15c32adac`, `8c8b46bf6`, `a416b091c`, `83483024b`). Change-class: **architecture**. ⚠️ Pre-audit marks P8's `STORAGE_POLICY` and `ADJUSTMENT_FRAMEWORK` text `UNAUDITED`: read both documents' current text before landing §3 and §4.

## 1. System Manual — new section beside §18.0.1 (price side)

**The excursion record (B-EXCURSION-RECORD, row 104, live <DEPLOY SHA, DATE>).** One row per closed trade, per lane (`trade_excursion_record`, unique `(lane, trade_id)`), recording how far price went for and against the trade during its life: maximum favourable and adverse excursion, first passage against the stop written at open (adverse checked first, 168 h horizon), and reach on a fixed R grid (`r104-v1`). It **collects data and sets no trading number**; rows 129/130 consume it.
- **Two columns per figure.** The **raw** column is the printed bar path, on row `3n`'s printed-with-age basis. The **sided** column applies the side a counterparty fills and is a **lower bound on reachability**. **§18.0.1, the third case, as a resolution:** a recorded price path is neither a midpoint estimate nor a transactable side. The sided column is the §18.0.1-compliant recorded figure; the raw column is the print. **A level, gate or fit reads the sided column.**
- **Three biases, all pointing the same way (an unseen minute can hold an unseen stop touch), carried as fields so a study can control for them:** the book spread (snapshot p50/p90 and a snap-bid bound; a sided favourable that a p90 spread would swallow refuses `bound_exceeds_signal`), bar coverage (coverage fields, and `stop_untouched_low_coverage` below a versioned class cut, crypto 0.20 and xStock 0.12 at r104-v1), and the tie-break (an ambiguous bar that touches both sides goes to `mfe_if_favourable_first`, flagged per level).
- **Readers clause:** a reader reports the sided pair as a lower bound, never the raw alone; rows 129/130 report the raw/sided bracket and, per class and per session, the share refused; a fit reports both p90 and median. Off-session xStock refuses on about three symbols in four, so the record is thinnest exactly where the spread bias is largest.
- **Population:** trades inside the hot horizon; older history gets no row. xStock rows carry the projection-generation range and a revision digest.

## 2. System Impact Map — new component entry

### Excursion record job (`B-EXCURSION-RECORD`, row 104; live <DEPLOY SHA, DATE>)
- **Files:** `server/services/excursion/excursion-compute.ts` (pure), `excursion-job.ts`, `excursion-cron.ts`; registered in `cron-registry.ts` and `server/index.ts`.
- **Schedule:** the eighth node-cron job, `excursion_record_cron`, hourly at :17 UTC, max lag 60 min; runs through the shared occurrence runner (B-CRON-MISSED-CATCHUP lane), so a refused run fails its occurrence. Run deadline 5 min, yielding to the event loop between symbol batches; each statement bounded by the pool's 25 s / 30 s limits.
- **Reads:** closed trades in the hot horizon (paper and VTS lanes), bars grouped by symbol, book-spread snapshots. **Writes:** `trade_excursion_record` (ONE writer: this job; first-pass insert, second pass completes pending rows). Each run's counts land on its `scheduled_job_occurrences.metadata` row (`outcome`, `trades_read`, `rows_written`, `rows_completed`, `rows_pending`, `rows_refused`, `symbols_read`, `life_figures_changed`, `statement_ms_total`, `deadline_hit`, `horizon_message`).
- **Also changed:** `vts_open_trades.filled_at` (nullable, no default), set by `markPendingMakerFilled` when a pending maker fills; the never-written `mfe`/`mae` schema lines and the `avgMFE`/`avgMAE` averages removed (DELETED_COMPONENTS_LOG, `15c32adac`).
- **Downstream:** no gate, ranking, sizing or exit reads it. Readers: rows 129/130 (studies), under the readers clause.
- **Blast radius:** LOW for trading (telemetry only); MEDIUM for the database pool (an hourly job sharing it, bounded by the deadline).

## 3. `STORAGE_POLICY` — the new table's retention
Proposed (pre-audit P8): long retention, the table is small (one row per closed trade per lane). Confirm against the policy's tier rules before landing.

## 4. `ADJUSTMENT_FRAMEWORK` — the readers clause where calibration reads it
One paragraph pointing at §1's readers clause: any calibration reading the excursion record reads the sided column, reports the raw/sided bracket and the refused share per class and session.

## 5. Other Step 10 rows already known
- `#976` cross-reference: paper `metadata.spread` is 0.001 on every row, so the record's spread comes from book snapshots, not trade metadata.
- P7b (the column drop) is a later deploy with its own pre-flight: read-only `dt-sql` emptiness count plus a `git grep` reader/writer census at that deploy's sha.
- MASTER_PLAN through PM.
