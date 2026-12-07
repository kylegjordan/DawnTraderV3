# DawnTrader — Storage & Retention Policy (canonical reference)

> **Purpose (Kyle directive 2026-07-08).** The single canonical statement of how DawnTrader stores, tiers, retains, and preserves data. The System Manual + SYSTEM_IMPACT_MAP describe the *implementation*; THIS file is the *policy* — the rules, retention windows, and the hot→warm→cold path — kept separately so it can be referenced without digging through architecture docs. If policy and implementation ever disagree, that's a bug — reconcile them.
>
> **Governing directive (Kyle 2026-05-06):** *"We don't ever drop data, especially not now when we're not sure what data is going to be valuable and when."* Every retention boundary is **move-not-delete** — data moves to progressively cheaper storage as it ages; it is **never deleted** (the two documented exceptions are small derived-telemetry tables, below).

---

## 1. The three tiers

| Tier | Where | Retrieval speed | Cost / GB-month | Role |
|---|---|---|---|---|
| **HOT** | Supabase Postgres disk (live SQL) | milliseconds | ~$0.125 | queryable by the live system |
| **WARM** | Supabase Storage (`dt-archive` bucket, JSONL.gz) | seconds | ~$0.021 | recent-history, fast to rehydrate |
| **COLD** | Backblaze B2 (`dt-archive-cold` bucket, JSONL.gz) | seconds | ~$0.006 | **indefinite — never deleted** |

Data flows **one direction only: HOT → WARM → COLD.** At each boundary the object is exported, uploaded, **download-verified (checksum match)**, and only then removed from the tier above — so a crash can never lose data. The `data_archive_manifest` table is the single source of truth for "what exists, in which tier, where."

## 2. The lifecycle path (how long in each tier)

- **HOT for the table's `hot_retention_days`** (see §3), then the month's (or day's) partition is moved to WARM.
- **WARM for `default_warm_retention_days` = 365 days** (from when it landed in warm), then moved to COLD.
- **COLD indefinitely** — the permanent keep-forever archive; nothing is ever removed.

So a given day's data (for a 90-day-hot table) lives: ~90 days HOT → the following ~365 days WARM → COLD forever after (~15 months after creation it reaches cold). **Nothing is deleted at any hop.**

**Rehydration:** any archived data is retrievable via `b75-rehydrate.ts` (warm = fast, cold = slightly slower). The manifest tells the rehydrator where each partition lives. ⛔ **Before a large COLD restore, read §4.6 first: the cold account has a daily download cap that a real restore exceeds, and hitting it looks exactly like broken backups.**

## 2.5 ★ THE 30-DAY DEFAULT RULE (Kyle directive 2026-08-17 — the standing retention policy)

**"Unless there is a specific reason why we need more than thirty days of data, we will only maintain a rolling thirty days of data in the hot tier. Everything else will be migrated on a daily basis into warm storage."** (Kyle, verbatim.)

Operationally: **30-day rolling hot is the DEFAULT for every table.** A hot window above 30 days is an EXCEPTION that must carry its **specific documented reason in the §3 table** — a reader that genuinely queries hot history beyond 30 days, named with its lookback (rule 29: object + population). An exception without a documented reason is a policy violation: cut it to 30. **The retention-equals-window INVARIANT (Langston derivation, 2026-08-17): hot retention ≥ the deepest reader window is SAFE AT EQUALITY — the sweep's whole-partition drop rule guarantees the oldest surviving partition begins at or below the window floor — but the invariant is valid ONLY while the partition key IS the column the reader filters on (true for all eight partitioned tables today: `interval_begin`/`captured_at`). The first reader that filters on a non-partition-key timestamp, or widens past 30 days, breaks the equality and requires the retention bump BEFORE it ships.** Daily partitioning (the Wave-D cutover pattern) is the enabling mechanism — monthly-era tables convert (#688) so the rolling window actually moves daily instead of in month chunks. Move-not-delete is unchanged: warm→cold preserves everything indefinitely.

**Status at the rule's adoption (2026-08-17):** `signal_eval_archive` mid-cut (90→75 staged→30, P19-B-PERPFEED OBJ-7a); `pair_scan_archive` + `signal_eval_provenance` **Kyle-decided 90→30 same day** (executing via a temporary ≤17-day step so July-and-older tiers immediately, then the permanent 30); **THE §2.5 REVIEW TABLE IS COMPLETE (2026-08-17, Langston-confirmed all dispositions):** every table decided — the B70 analytics family + both new-decided pairs at 30; the four OHLC tables at 30 (ruling (C)); `closed_trades` the one documented 365 exception; `context_bridge_log` below-default at 14. `switch_on_shadow_evidence`: **DECIDED 2026-08-17 late UTC (recorded in the same evening's commit; the earlier 08-18 stamp was a midnight-crossing error, corrected per Langston's nit) — the second documented exception (90 d, armed expiry `ce1884b5`; see its §3 row). THE REVIEW TABLE IS FULLY COMPLETE: zero open items.** **The four `*_ohlc_1m` tables: RULED 30 (Langston (C), 2026-08-17 — the three existing tables' §3 row + the born-30 crypto_perp row both below; the flip executes after the #685 deploy proves the family tierable, and its action list includes the §9 catalogue line — a third site listing the live 365 that moves in the same action).** **The SAME same-action list binds the analytics flips (Langston, 2026-08-17 late): §9A already lists signal_eval_archive at 90 while live is 75, and the two born-30 crypto_perp tables are absent from §9A entirely — both §9A corrections ride the 2026-08-18 flip action, or §9 becomes a fourth drifting site.** `closed_trades` (365) + `context_bridge_log` (14) reviewed in the same pass.

## 3. Per-table retention (`module_constants.data_lifecycle`)

| Table(s) | Kind | HOT retention | Then |
|---|---|---|---|
| `xstock_spot_ticker_snap` | bid/ask quote stream (**DAILY-partitioned** from 2026-08-01 — true rolling-30 hot window; Wave D OBJ-3) | **30 d** | WARM → COLD |
| `xstock_perp_ticker_snap`, `crypto_spot_ticker_snap` | bid/ask quote stream (monthly-partitioned until 2026-12-01, DAILY from then — B-DB-SIZE-RELIEF OBJ-4, `DAILY_PARTITION_CUTOVERS`; November and earlier stay monthly and age out under the sweep) | **30 d** (reaffirmed by migration, B-DB-SIZE-RELIEF OBJ-1) | WARM → COLD |
| `crypto_perp_ohlc_1m`, `crypto_perp_ticker_snap` (P19-B-PERPFEED OBJ-2 — born daily-partitioned; **CAPTURE LIVE 2026-08-19T21:22Z (Kyle-directed switch-on): the §4 gate was satisfied first — first live recompute reported 184 members (of 300 venue instruments: 16 equity, 20 dated, 4 inverse, 76 unclassified-refused) + ≈19.5 GB/month resident at the 10s pacing; `crypto_perp_capture_enabled` flipped true (read-back, updated_by cc-analyst-kyle-switch-on-20260819) + activated via a sanctioned dt-deploy restart at the same sha; **OBJ-2 EVIDENCE — LANDED ROWS, count(*) on the table (corrected 2026-08-20 at Langston's Step-4: the original line here claimed "first flushes verified (184 rows/flush, 368k-bar REST backfill)" and that claim was REFUTED — its instrument was the archiver's SCAN counter, i.e. write ATTEMPTS, while every flush was in fact throwing on the missing UNIQUE constraint (#704); zero rows had landed): after the #704 fix, `crypto_perp_ohlc_1m` count(*) = **368,000 rows / 184 distinct symbols** (2026-08-20T12:28Z) and `crypto_perp_ticker_snap` = 926,775 rows / 184 symbols**) | crypto-perp price bars + quote/funding/OI snapshots | **30 d from birth** | WARM → COLD |
| `xstock_spot_ohlc_1m`, `xstock_perp_ohlc_1m`, `crypto_spot_ohlc_1m` | 1-minute price bars (➕ 2026-10-02: an 8-byte `arrived_at` column on all four bar tables, `B-OHLC-WRITE-ORDER` — ≈ 1.31 GB at the live 365/365/365/30-day windows and 693,245 bars a day, ≈ 166 MB once the 30-day ruling executes; `F_G_1_REOPEN_PRE_AUDIT.md` §3) | **30 d RULED (Langston (C), 2026-08-17 — the §2.5 default applies, no exception; deepest reader = the dashboard rolling_30d, safe at equality per the invariant above); EXECUTED 2026-11-11 08:34Z by B-DISK-HEADROOM OBJ-4 (`data_lifecycle` rows `updated_by` "B-DISK-HEADROOM OBJ-4"; re-read 30/30/30 on 2026-12-01 10:25Z); the first production sweep under it, 2026-12-01 02:15Z, dropped the three October children with 104/104 manifests verified (`B_DISK_HEADROOM_CHANGE_LIST.md`). Read the live value from `data_lifecycle`, never from this row** | WARM → COLD |
| `xstock_spot_ohlc_15m_snapshot`, `xstock_spot_ohlc_60m_snapshot` | derived xStock decision-bar snapshots (plain tables with ranked per-symbol floors) | **30 complete UTC days plus newest 240 / 60 rows per symbol** | exact-day B75 archive → WARM → COLD; proven-key delete only |
| `signal_eval_archive` | trading-analysis records | **15 d — B-DB-SIZE-RELIEF OBJ-1 (Kyle KD-60, 2026-11-06), by migration with its rollback in git, deployed `957b13fde` 2026-11-11 (live horizon read back 15 on 2026-11-15).** The floor of 15 is the consumer audit's: `scripts/b4-regime-parity.ts` reads exactly 14 days. Daily-partitioned since 2026-09-01. *(Was 30 d final from 2026-08-18, `p19-b-perpfeed-obj7a-step2-final-30`.)* | WARM → COLD |
| `pair_scan_archive`, `signal_eval_provenance` | trading-analysis records | **30 d — PERMANENT, RESTORED 2026-08-19T08:1xZ (alert `c5ad11d1` discharged with read-back; the 17-d staged step did its job — the 08-19 sweep tiered July-and-older: pair_scan May 2.6 GB + provenance June 3.0 GB + the daily backlogs, all verified)** Key reaffirmed by migration at 30 (B-DB-SIZE-RELIEF OBJ-1). **Monthly-partitioned until 2026-12-01, DAILY from then (B-DB-SIZE-RELIEF OBJ-4; absorbs `#688`).** | WARM → COLD |
| `exit_decision_archive`, `macro_feed_archive` | trading-analysis records | **30 d — PERMANENT, RESTORED 2026-08-19T08:1xZ (alert `c5ad11d1` discharged with read-back, same action as its siblings; Langston's 30-d confirmation 2026-08-17 stands — deepest recurring reader = the dashboard rolling_30d on the partition key, safe at equality)** Key reaffirmed by migration at 30 (B-DB-SIZE-RELIEF OBJ-1). **Monthly-partitioned until 2026-12-01, DAILY from then (B-DB-SIZE-RELIEF OBJ-4; absorbs `#688`).** | WARM → COLD *(B-STORAGE-HARDEN Wave C — previously DROP-only, now preserved)* |
| `switch_on_shadow_evidence` (B-EVIDENCE-SINK, 2026-07-14) | the 3 switch-on behavioral proofs extracted from rotating stdout (FINALSCORE_SHADOW verdict / EV_REJECT rate-numerator / maker-taker pick+haircut snapshot; §5.5) — proof_type-discriminated | **90 d — the §2.5 DOCUMENTED EXCEPTION (Langston-confirmed 2026-08-18): zero code readers; the ACTIVE switch-on debugging arc consults the proofs era-deep (142 MB / 582,714 rows spanning the whole 07-14→now era, measured). The honest 30-day counterfactual: frees ZERO today (the table's first monthly partition is not whole-partition-eligible until ~08-30) and ~70 MB then — rehydrate friction is the real cost, evidence loss is not (warm→cold preserves either way). EXPIRY IS ARMED, not intended: self-rescheduling review alert `ce1884b5` (2026-09-15, owner CC-C) — the exception never outlives its reason silently** ➕ **REASON AND COUNTERFACTUAL REWRITTEN 2026-11-06 (CC-C, owner; Langston, Discord `1568399977204686940`, re-derived at the queue and the DB): the switch-on arc above is no longer the operative reason.** The review chain re-affirmed it twice — `ce1884b5` → `7c75e0ad` (resolved 2026-10-16 by CC-C, *"arc-still-active: spread_blown arming"*) → **`9399c9ed`, scheduled 2026-11-14T14:00Z, the live review (never ack — an ack kills the chain)** — but that 10-16 reason named NO reader or lookback, which §2.5's test requires. **Named readers, measured 2026-11-06:** (a) `B-XSTOCK-FEE-CONTRACT` (CC-B, CLOSED 2026-10-02) — `scripts/analysis/b_xstock_fee_contract_deploy_baselines.sql` and ten committed query files in `Batch Completion/B_XSTOCK_FEE_CONTRACT_EVIDENCE/`, one pinned to 2026-09-18..22 (`p8_q5.sql:12`, inside the 2026_09 partition): frozen evidence of a closed batch, re-runnable from WARM after rehydrate; (b) **`B-XSTOCK-BID-TRIGGER-RELAND` (row 2, CC-C, owner's statement): it does NOT read this sink** — none of its 12 scope files, its change lists or its reports reference the table (same grep finds the fee-contract files, positive control); its `spread_blown` arming reads were on the position and trade tables. ⇒ **No live reader holds a lookback beyond 30 days.** **Counterfactual, re-measured:** 749 MB hot (2026_08 114 MB, 2026_09 205 MB, 2026_10 363 MB, 2026_11 67 MB) and 3,294,443 rows — the ~70 MB / 582,714-row figure above understates by ~4.5×. At 30 days the next sweep tiers 2026_08 + 2026_09 = 319 MB / ~~1,233,887~~ **1,242,334 rows** (direct `count(*)` where `captured_at < 2026-10-01`, 445,814 + 796,520, Langston, stable across two reads; my figure was a subtraction of counts taken minutes apart — at the 11-14 review quote a direct count), and 2026_10 becomes whole-partition-eligible on 11-30, so it tiers in the first days of December. No evidence is lost: export→verify→drop, then COLD at 365 d (§4). **Decision path:** the value flip 90 → 30 is decided at the `9399c9ed` review on 11-14 on the readers named here, and carried as the `switch_on_shadow_evidence` disposition in `B-DB-SIZE-RELIEF` (OLD Claude, KD-60) — no migration lands before that review. | WARM → COLD *(registered in the b75 sweep + b70 partition self-heal like its B70 siblings)* |
| `closed_trades` (plain-lane: export→warm then age-DELETE at the window) | the core trade-outcome record | **365 d — the §2.5 DOCUMENTED EXCEPTION (confirmed 2026-08-17): reader class not enumerated; multi-month hot reads observed at the Phase-25 calibration workstream, which queries the full active-era cohort (from the 2026-07-14 switch-on, unbounded-growing — 34 days and counting)** | WARM → COLD |
| `cost_environment_snapshots` (`B-COST-ENV-CAPTURE`, KD-142, live 2026-12-04 at `789108a17`; plain lane, `archive: true` in `PLAIN_RETENTION_TABLES`: export→warm, proven, then age-DELETE) | cost-environment history — one row per asset class every 5 min (fees, spread percentiles, slippage, mode, build sha; ~576 rows/day) | **30 d** (the §2.5 default; key `cost_environment_snapshots.hot_retention_days`). ⚠️ A missing key aborts the WHOLE sweep. First deletion at the 2027-01-04T02:15Z sweep, proof pre-registered on alert `4a698c60` | WARM → COLD |
| `refusal_capture_ledger` (`B-NETEV-REFUSAL-INSTRUMENT`, row 152, live 2026-12-07 at `bf656884c`; plain lane, `archive: true` in `PLAIN_RETENTION_TABLES`: export→warm, proven, then age-DELETE) | capture-completeness record — one row per paper Net-EV refusal site per closed minute (attempted / enqueued / written / lost); the only record of whether a minute's refusal capture was complete | **30 d** (the §2.5 default; key `refusal_capture_ledger.hot_retention_days`, seeded by the batch's migration). ⚠️ A missing key aborts the WHOLE sweep | WARM → COLD |
| `refusal_outcome` (`B-NETEV-REFUSAL-INSTRUMENT`, row 152, live 2026-12-07 at `bf656884c`; plain lane, `archive: true`) | the frozen outcome grade of each paper Net-EV refusal (Fill-bounded / Price-only / Data-blocked / pending/expired), insert-once | **90 d — ABOVE the §2.5 default, basis stated:** the source refusal rows leave the live database at 15 days (`signal_eval_archive`), so past that this table is the only hot record of what each refusal would have done; 90 matches `switch_on_shadow_evidence`. Key `refusal_outcome.hot_retention_days`, seeded by the batch's migration; reviewed with that migration at Langston's Step 4. ⚠️ A missing key aborts the WHOLE sweep | WARM → COLD |
| `context_bridge_log` | dev/telemetry | **14 d** (below the §2.5 default — a ceiling-default, not a floor; nothing to justify) | WARM → COLD |
| `warm objects (all)` | — | (n/a) | **365 d in WARM** → COLD |

**The documented delete-exceptions** (small derived-telemetry, not preservation-worthy — explicitly allowed to delete):
- `xstock_qd_probe_history` — batched age-DELETE + VACUUM at its retention (no cold-offload).
- ~~`cluster_bus_event`~~ — **the table was DROPPED 2026-10-10** (`B-CLUSTER-BUS-PERSIST-DISPOSITION`, row 2a0c, `#1159`; deployed in `ad01f5339`): the cluster bus is in-memory only, so there is nothing to retain. Its retention entry and seed went with it; the 2026-10-11 02:15Z sweep printed no line for it and failed nothing.
- `context_bridge_log`'s in-hot TTL portion + `amr_decision_ledger` (90-day in-service prune, deliberately not swept — the shadow-week evidence substrate).

## 4. What preserves the data (the machinery)

- **`b75-retention-sweep.ts`** (cron `15 2 * * *`): the single retention owner. The checked-in `b75-retention-run.sh` launcher and the TypeScript body share one kernel `flock`; direct unmarked invocation refuses, so cron and manual runs cannot overlap. Partitioned lanes export each eligible HOT partition → WARM and drop only after verification. The xStock snapshot lane freezes one complete day and ranked per-symbol population, uploads/downloads canonical full-row JSONL, proves counts + ordered-key digest + full-row digest + checksum, then deletes only those proven keys; a mismatch or lock timeout leaves the source intact.
- **`b75-cold-rotator.ts`** (cron `0 3 1 * *`): table-agnostic WARM → COLD rotation at 365 d. **Since B-DISK-FILE-TIERING (2026-11-22) it streams:** each object is downloaded to a private `0700` temp folder, uploaded with `uploadColdFile` (memory stays at a few chunks whatever the size), and the warm copy is deleted only after the upload is attested. It **refuses an object** unless the disk has twice the object's size plus `data_lifecycle.disk_file_free_floor_bytes` free (the same floor the tiering job uses, because it is the same disk). ⚠️ **`verified_at` means the B2 attestation time, not an end-to-end read-back:** the row records `b2-sha1-attested` (B2 re-read the SHA-1 and length it was sent). Our own read-back is the cold audit below, paged at 90 days.
- **`b75-cold-liveness.ts`** (cron `0 4 * * 1`): weekly cold round-trip canary — a dead-key detector so the cold credentials can't silently rot between real rotations. The canary HIDES its object afterwards (the narrow key cannot delete); the bucket's lifecycle rules remove hidden versions under `_liveness/` and `_proof/` after one day, and a version-count ceiling (`cold_meter_liveness_max_versions`, 2) pages if they stop doing so.
- **`b-disk-file-tiering.ts`** (cron `45 2 * * *`, log `/var/log/dawntrader/disk-file-tiering.log`): moves dated app files older than `disk_file_hot_days` (35) from the staging disk to WARM, and after 365 days on to COLD. Five folders: `logs/phase15b_dbs_telemetry` and its `consumer_sites` subfolder, `logs/vts_eval_history`, `logs/data_aggregates` (the `passive_*` files) and `logs/data_aggregates/hourly`, plus the dated `diagnostic-reports` traces. Each run moves at most `disk_file_run_cap_bytes` (2 GiB), lifts that cap while free space is under `disk_file_backlog_free_bytes` (15 GiB), and stops before free space would fall below `disk_file_free_floor_bytes` (5 GiB). A file is removed from the disk only after its warm copy is proven.
- **`b75-cold-audit.ts`** (cron `10 4 * * *`, log `/var/log/dawntrader/b75-cold-audit.log`): OUR read-back of cold objects — a few per run (`cold_readback_max_objects_per_run` 10, `cold_readback_daily_bytes` 500 MB), each object re-read at most every `cold_readback_min_interval_days` (30); it pages when any cold object has gone unread for `cold_readback_max_age_days` (90) or the audit has stalled `cold_readback_stall_days` (3).
- **`b75-cold-proof.ts`** (hand-run only): the end-to-end round trip of a test object through the cold store, used to prove a key or rule change. Writes under `_proof/`, which the lifecycle rules clear.
- **`b-storage-archival-health.ts`** (cron `0 5 * * *`): watchdog that fires a §10.5 alert if any sweep goes stale or reports failures — and (Wave D) a daily-partition **forward-coverage check** that alerts if the furthest-provisioned daily partition is < 4 days ahead (or none exist at/after cutover). Runs in its own process so a dead daily creator can't vouch for itself.
- **`b74-create-daily-partitions.ts`** (cron `0 1 * * *`, Wave D): pre-creates `xstock_spot_ticker_snap_YYYY_MM_DD` daily partitions for a 14-day forward window (self-heals the current day; skips pre-cutover days). The monthly creator (`b74-create-monthly-partitions.ts`) EXCLUDES the daily-partitioned table at/after the 2026-08-01 cutover so the two never overlap.
- **`database-monitor.ts`** (in-app, 24h): fires a §10.5 alert when logical DB size crosses 65% (warning) / 80% (critical) of the 200 GB Supabase plan cap.
- **`b70-create-monthly-partitions.ts`** (cron `30 2 28 * *`) + `b74-create-monthly-partitions.ts`: pre-create forward partitions.

**Retired / paused (do not resurrect):** `b70-retention-sweep.ts` was **DELETED** (B-STORAGE-HARDEN Wave C, rule 18) — it was DROP-only and violated the never-drop directive; the B70 tables now tier through the B75 sweep instead.

## 4.5 ★ Is an archive copy complete? (`B-B75-EXPORT-COMPLETENESS`, 2026-10-17, `#1195`)

**The window:** copies made **2026-05-06 → 2026-10-16** may be missing rows *inside* each day. The B75 exporter skipped the rest of any group of rows sharing one timestamp at a page boundary, and nothing counted the source, so a short copy verified and its original was dropped.
- **Measured:** `crypto_perp_ohlc_1m` archived exactly 240,000 of 264,960 rows on 27 nights.
- `signal_eval_archive` was about 2.1% short on the replayed day, and the ticker snapshots 0.1-0.3%.
- The other tables' shortfall is unknowable, because the sources are gone.

**Kyle's decision, 2026-10-17 (option 3): RECOVER NOTHING; RECORD THE GAPS EVERYWHERE.**

**The record — `data_archive_manifest.completeness_basis` on every copy:**

| value | meaning |
|---|---|
| `source-count-matched` | **proven**: a stored evidence row shows source = exported = downloaded; xStock snapshot objects additionally require the same ordered-key and canonical full-row digests at the frozen selector identity |
| `gate-deployed-unrecorded` | exported under the count gate (from `b678ef0f6`, 2026-10-16) but before the count was stored — not proven |
| `unverified-legacy` | exported in the window above — rows may be missing (568 copies) |
| `unrecorded` | a writer that did not stamp — a defect; blocks every delete |

**What `source-count-matched` does NOT mean:** that the table held everything it should have. It proves the copy matches the table as it stood at export time.
**The deletion rule:** nothing is dropped or deleted unless its copy is proven. A rehydrate prints each copy's basis and writes a `.completeness.json` beside it.

## 4.6 ★ The cold store (B2) — keys, lifecycle rules, restoring (B-DISK-FILE-TIERING, 2026-11-22)

- **One narrow key does the work.** The app uses key `…0003` (`dawntrader-app-cold-narrow`), which can only list, read and write in `dt-archive-cold` — it cannot delete. The older wide key `…0001` is retired to `/root/b2-wide-key.retired`; deleting it at Backblaze waits on Kyle's yes.
- **Lifecycle rules (bucket revision 4)** delete hidden versions after one day under `_liveness/` and `_proof/` only. Nothing else in the bucket expires: COLD is still keep-forever.
- **Leftover objects.** If a failed run ever leaves an object we decide to keep, its id goes in `data_lifecycle.cold_residue_kept_file_ids` (seeded `[]`), so the checks stop reporting it.
- **Downloads cost money above 1 GB a day.** Steady state is about 0.62 GB a day of that free allowance (the cold audit plus the weekly canary). ⚠️ **Nothing measures the whole account's daily download, so this is a design figure, not a meter.** Storage is alerted (`cold_meter_warn_bytes`, 100 GB) but uncapped.
- ⛔ **BEFORE A REAL RESTORE: Kyle raises the Backblaze daily download cap, and puts it back afterwards.** A real restore pulls far more than 1 GB, and hitting the cap fails mid-restore in a way that reads as "the backups are broken" when they are not.
- **If we ever need the delete code back** (removed under rule 18 at `78d25acf1`): `git show 78d25acf1^:<path>` restores it, and it runs with the existing key. It was removed because nothing in normal flow may delete from cold.

## 5. Capacity + the disk ceiling

- Supabase Pro disk **auto-expands** at ~90% usage (+50% per step) and **never shrinks**; the practical auto-expand ceiling is **200 GB** (`database_monitor.plan_cap_mb = 204800`). Logical data is measured against this cap; the tiering keeps hot data moving off so logical size stays well under it.
- The #1 hot consumer is `xstock_spot_ticker_snap` (~63 GB/mo at the pre-Wave-D 1-tick/~1.8s capture) — reduced in Wave D two ways: OBJ-3's rolling-30 daily partitioning (~2× structural) + OBJ-4's slower quote-snapshot cadence (4000 ms ≈ ~3×), ~6× combined. This slows the quote SNAPSHOTS, NOT the price bars (see §6).

## 5.5 Operational logs — ROTATE-and-discard, NOT tiered (the ONE deliberate exception to never-drop, and why)

**The never-drop / move-not-delete directive governs BUSINESS DATA** (signals, provenance, trades, market-data tables) — the data whose future value we can't yet predict. It does **NOT** govern **operational process logs** (the app's pm2 stdout/stderr: `health_engine latency=1ms`, event-loop metrics, broadcast lines, debug traces). Those are operational noise, not analysable business data, and the correct universal policy for them is **rotate-and-discard**, not cold-archive — archiving gigabytes of `latency=1ms` lines to cold storage forever would spend the tiering machinery (and disk) on noise.

- **Machinery (since B-DISK-FILE-TIERING, 2026-11-22; replaced `pm2-logrotate`, which was added by B-OPS-PM2-LOG #499 2026-07-13 and is now uninstalled):** a system `logrotate` run by the hourly `dawntrader-logrotate.timer`, config `/etc/dawntrader/logrotate-app.conf`, state `/var/lib/logrotate/dawntrader-app.status`.
  - `error.log`: daily, or sooner at 2 GB; **30 kept**.
  - `out.log`: daily, or sooner at 1 GB; **60 kept and none older than 7 days**.
  - `disk-file-tiering.log` and `b75-retention.log`: monthly, 12 kept. (`sqe_rejections.log` and its 10 MB / 5-kept rule were removed 2026-12-06 by B-NETEV-REFUSAL-INSTRUMENT P-3: the file's writer is gone, and a B1 refusal's durable record is its `signal_eval_archive` row, which the B75 lifecycle lane keeps.)
  - Archives are named `error__YYYY-MM-DD_HH-MM-SS.log` (the same form as before, so existing readers still work) and compressed one rotation late. ⚠️ **The name is the rotation time, so the daily `error__D` file holds day D-1.**
  Bounded, self-managing; it replaced an ungoverned 22.4 GB unrotated `out.log` (the exact "never trimmed / never archived" failure). This is a GOVERNED retention stream, not an accumulator.
- **The valuable signals INSIDE the log stream are NOT discarded** — they are EXTRACTED to a dedicated durable store that the rotator never reaps: the **switch-on behavioral evidence** (FINALSCORE_SHADOW verdicts, EV_REJECT rate, maker-pick-rate) lands in a dedicated evidence sink — the **`switch_on_shadow_evidence` table (B-EVIDENCE-SINK, 2026-07-14, §3)**, retained 90d-hot then tiered — which the rotator never reaps. Rotation discards the operational firehose; the extracted evidence persists. So "valuable → retained, noise → rotated" holds at the line level, not just the file level.
- **Rule of thumb:** if it's a structured record you might re-analyse or calibrate from → a DB table under §3 (never-drop, tiered). If it's process/debug console output → rotate-and-discard here. When a log line turns out to be evidence, route it to a table/sink (never leave it only in the rotated firehose).

## 6. Important distinctions (avoid these traps)

- **A restored or rebuilt server needs the database root certificate before the app starts.** The app connects to the database only over verified TLS and refuses to boot without the pinned root at `/etc/dawntrader/supabase-ca.crt` (`root:deploy`, `0640`, valid until 2031-04-26). A database restore does not carry it, because it lives on the server, not in the database. Procedure, logs and rollback order: `REPO_TOPOLOGY_AND_SYNC_RUNBOOK.md`, "Database transport" (B-DB-POOL-GUARD r4, 2026-11-21).
- **Quote snapshots ≠ price bars.** `xstock_spot_ticker_snap` is the raw bid/ask *quote* stream (feeds spread, order-book depth, price-freshness). The strategies' **decision bars (15-min / 60-min / 240-min) are rolled up from `xstock_spot_ohlc_1m`** (a separate WebSocket-fed 1-minute table). Reducing quote-snapshot capture does NOT affect the decision bars.
- **The 15-second freshness gate ≠ the 15-minute decision bar.** `xstock_fill_safety.active_fill_max_age_ms = 15000` (15 s) is how fresh the *latest quote* must be for an active fill. The 15-minute bar is the *evaluation timeframe*. Unrelated.
- **Freshness gates are per-asset-class** (`fill_depth_gate.warmth_max_age_ms`: crypto_spot = 5 s, xstock_spot = 15 s — resolved most-specific-wins; NOT a duplicate).

## 7. Tunable knobs (all DB-governed, no code change)

- Per-table HOT window: `data_lifecycle.<table>.hot_retention_days`.
- WARM→COLD window: `data_lifecycle.default_warm_retention_days` (global today; **can be made per-table if we want a table to reach cold sooner** — e.g. sending a rarely-re-read table straight-ish to cold. Cost delta is pennies; the reason to keep a warm window is faster rehydrate for re-analysis/calibration).
- Capture cadence (xStock/crypto ticker): `passive_archive.b74_ticker_snapshot_min_interval_ms`.
- Disk alarm thresholds: `database_monitor.{plan_cap_mb, warning_threshold_pct, critical_threshold_pct}`.
- App-file tiering and the cold store: `data_lifecycle.disk_file_*` (hot days, run cap, backlog line, free floor), `cold_readback_*` (the audit), `cold_meter_*` (the meters), `cold_rotator_*` and `cold_upload_setup_ms` / `cold_body_min_bytes_per_s` (run limits). Every one is required: a missing row stops the job rather than falling back to a default.

## 7.5 Crew-status snapshots (B-CREW-STATUS, 2026-08-07) — business data, NON-DB substrate

> **RETIRED 2026-11-05 (B-STATUS-BOARD OBJ-6, CC-A; rule 18).** The writer is deleted (six files, `DELETED_COMPONENTS_LOG.md` 2026-11-05 entry); its scheduled task had been disabled since 2026-08-26, so the last snapshot month is `2026-08`. **Fate of the snapshots: KEPT AS HISTORY, never deleted** — the classification below still holds (they are the only time-series of two sources that mutate in place), and the store no longer grows: 18 MB on the laptop (`du -sh`, 2026-11-05). The page that replaces it, the status board, derives its state from the plan on every checker run and keeps no snapshots. **The cold hand-off below is now a ONE-TIME copy of a closed store, not a growing tier; it stays with `#670`, owner Infra Claude.**

| Store | Location | Bound | Tier path |
|---|---|---|---|
| Crew-status snapshots | laptop `~/.claude/crew-status-archive/` (the "+ Helsinki mirror" this cell named does not exist: Langston searched `/srv /opt /var/lib /var/log /home /root /mnt` to depth 3 on 2026-11-05 and found none; corrected at the retirement) | ~10 KB per CHANGE (not per cycle); measured basis ~50 changes/day ⇒ ~180 MB/yr raw, ~18 MB/yr gzipped | HOT: current month, uncompressed · WARM: monthly `.jsonl.gz`, verified by content-conservation before the source is unlinked · COLD: **owed — routes into the EXISTING archive system, see below** |

**Why this is business data and not an operational log (§5.5).** The obvious reading — "derived,
so its inputs are the record" — is **false, and was refuted by the batch's own source census**:
two of its six sources, the **delivery board** and the **system-alerts queue**, mutate in place
with **no history**. A past board state is unrecoverable from anywhere else. These snapshots are
therefore the ONLY time-series of those two sources — a primary record, before the written
summaries even enter the argument. That is §5.5's own predicate ("a structured record you might
re-analyse from → never-drop, tiered"), independent of Kyle's directive to retain them.
**Not theoretical:** on 2026-08-06 a single option-list mutation silently cleared the Owner field
on **27 board cards**, and recovery depended on an ad-hoc listing captured an hour earlier by
luck. This store is that luck made systematic.

**★ SUBSTRATE DIFFERS FROM §1 ON PURPOSE — do not "fix" this into the database.** Hot and warm
live on disk, not Supabase, because `#660` projects the plan cap breaching ~2026-09-19; adding
rows there now works directly against the session fighting that. **COLD is owed and does NOT
mean inventing a parallel archive** (Kyle, 2026-08-07: *"We have an archive system outside of
Langston where we store all of our data"*): the disk tiers are a **staging post**, and the
hand-off routes into the existing B2 cold tier this policy already defines. Gate: the B2
credentials live on **staging**, not Helsinki. Home: `RUNNING_ISSUES` **#670**. Owner: Infra
Claude. **Until that lands, warm-on-disk grows unbounded — acknowledged here rather than
becoming an unowned monotonic store, which is the F.2 failure class this policy documents.**

## 7.6 token-watch — the study's own file store, NON-DB (B-TOKEN-WATCH-STORAGE, 2026-11-06, `#1132`)
token-watch keeps files on the staging box, not database rows, so none of §3's table rules apply. Its tiers:
| tier | where | what | how long |
|---|---|---|---|
| hot | `/var/lib/token-watch` | births (never deleted), observations, dead, state, study, the `due/` schedule | births forever; bulky raw payload 1 day (`BULKY_HOT_DAYS`); the working index 90 days; a spent `due/` bucket 7 days after the follow-up reads past it (`DUE_SPENT_HOT_DAYS`); a line a bounded follow-up run re-files into the next hour leaves the bucket it was read from as soon as the forward copy is written and synced and the cursor is past it (temp file + sync + rename, under the run lock; any mismatch keeps the bucket whole and the run exits 1), so the 7-day margin no longer holds a copy of every deferral |
| cold (on box, transit) | `/var/lib/token-watch/cold/` | each day's raw payload, gzip-compressed by the 04:37Z tier run | until the next 05:30Z off-box run, once over an hour old |
| cold (off box) | B2 `dt-archive-cold/token-watch/cold/` | the same archives, uploaded, read back by file id and sha-checked before the local copy is removed | kept, all versions; the key cannot delete |
| spend journals (closed months) | hot `state/spend-journal-<month>.jsonl` → on-box `cold/spend-journal-<month>.jsonl.gz` → B2 as above | each month's budget journal (~260-290 MB raw) | hot until the month is closed AND `budget._drain_closed_months` has folded it to its full size; then `tier.tier_closed_journals` gzips it, reads the WHOLE copy back (length + sha256 equal to the source) and only then removes the hot file; a short journal waits, then pages; an existing cold file is never overwritten (B-TOKEN-WATCH-FOLLOWUP-MEMORY OBJ-7). First run: Aug/Sep/Oct uploaded 2026-11-16 (348,380 / 13,738,555 / 14,956,491 B compressed) |
**Caps:** 8 GiB hard cap, 6 GiB warn line, checked daily (store-watch) and hourly (feed-watch). **Move, never drop:** nothing leaves the box until its off-box copy is verified. Details: `SYSTEM_IMPACT_MAP.md` Layer 9 "token-watch".

## 8. Change log (policy-level)
- **2026-12-04 (B-COST-ENV-CAPTURE, KD-142):** `cost_environment_snapshots` added at the 30-day default in the plain archive lane (§3, §9.A); first export-and-delete is the 2027-01-04T02:15Z sweep, proof pre-registered on alert `4a698c60`.
- **2026-12-04 (B-TOKEN-WATCH-FOLLOWUP-MEMORY, Step 9 reopen):** §7.6's `due/` row gains the re-file trim: a bounded follow-up run removes each line it re-filed into the next hour from the bucket it read it from, once the forward copy is durable and the cursor is past it. Before this, every deferral sat in the 7-day spent margin about 13 times a day (one copy per hourly run), which took the store over its 8 GiB cap on 2026-12-04.
- **2026-12-04 (B-TOKEN-WATCH-FOLLOWUP-MEMORY, OBJ-7):** §7.6 gains the closed-month spend journals: they no longer stay on the box forever — once fully folded, each is compressed, read back whole and sha-checked, then moved off box with the other token-watch archives. Aug/Sep/Oct 2026 moved 2026-11-16.
- **2026-11-22 (B-DISK-FILE-TIERING):** five app-file folders and the diagnostic traces now tier disk → WARM at 35 days → COLD at 365 (§4); the cold rotator streams and refuses without free space; a daily cold read-back audit was added; the cold store moved to a narrow no-delete key with lifecycle rules (§4.6); `pm2-logrotate` was replaced by an hourly system `logrotate` with longer `error.log` retention (§5.5); F.1 and F.2 updated.
- **2026-11-12 (B-XSTOCK-SNAPSHOT-RETENTION, `#1194`):** both xStock snapshot stores added to the policy at 30 complete UTC days plus 240/60 per-symbol floors; one kernel-locked B75 ranked-day lane now proves exact counts, ordered keys, full rows and checksum before proven-key delete. Initial exercise: 211 verified objects / 2,737,186 rows.
- **2026-11-06 (B-TOKEN-WATCH-STORAGE, `#1132`):** §7.6 added — token-watch's own file store: hot / on-box cold / off-box cold to B2 `dt-archive-cold/token-watch/`, the 8 GiB cap and 6 GiB warn line.
- **2026-11-05 (B-STATUS-BOARD OBJ-6):** §7.5 marked retired — the crew-status writer is deleted; its 18 MB of snapshots are kept as history and stop growing; `#670` becomes a one-time cold copy.
- **2026-08-07 (B-CREW-STATUS):** §7.5 added — crew-status snapshots classified as business data (Langston ruling) on a deliberately non-DB substrate; cold hand-off into the existing archive owed and homed.
- **2026-05-06 (B75):** tiered hot/warm/cold + the never-drop directive established.
- **2026-07-08 (B-STORAGE-HARDEN Wave A):** cold tier activated + archival-health/disk alarms wired.
- **2026-07-08 (Wave C):** the 5 B70 analytics tables moved from DROP-only to hot→warm→cold tiering (#430); `b70-retention-sweep` deleted.
- **2026-07-08 (Wave D — OBJ-3 LANDED):** `xstock_spot_ticker_snap` transitioned from MONTHLY to DAILY RANGE partitions at a 2026-08-01 month-boundary cutover (transition-forward — the ~63 GB live table is never repartitioned; July + earlier stay monthly and age out) so the hot window is reclaimable one DAY at a time (true rolling ~30 d) instead of whole months. New daily partition creator (`b74-create-daily-partitions.ts`, cron `0 1 * * *`, 14-day look-ahead); the monthly creator excludes the table at/after cutover; the retention sweep parses daily-first; an independent forward-coverage watchdog alerts if the runway thins. Bounded proof: a synthetic daily partition tiered hot→warm→drop-after-verify. Also fixed #438 (the b74 creators' missing `dotenv` — the monthly creator cron had been silently failing). **OBJ-4 (capture cadence, `b74_ticker_snapshot_min_interval_ms`): flipped + live-measured per-symbol during RTH; crew-consensus value = 4000 ms (~1 capture/4.3 s, ~3× cut — 8000 was measured but pushed 61 genuine symbols past the 15 s freshness gate vs 4000's 10, so it was stepped down). Combined with OBJ-3's rolling-30, ~6× total hot reduction. Throttle is bootstrap-cached → a change needs an app restart. ✅ Kyle CONFIRMED 4000 (2026-07-08), conditioned on a weekly opportunity-loss monitor (B-XSTOCK-FRESHNESS-MONITOR). The ~10 freshness-affected names are mid/high-volume tokens with occasional native tail-pauses (fresh on median), NOT thin tokens; new thin listings are gated by native slowness at any cadence (#440), not by this setting.**

> Maintained alongside the B-STORAGE-HARDEN batch + any future storage/retention change. Update this file whenever a retention window, tier boundary, tunable, or the machinery changes.

---

## 9. ★★ THE CATALOGUE — WHAT IS STORED, AND WHETHER IT IS ACTUALLY SWEPT (`B-STORAGE-CATALOG` part 1, 2026-07-28, CC-A)

> **Kyle's directive:** *"we need to catalog everything that we're storing and where it can be found."* **Measured at the read sites, not inherited.** Registries: `server/scripts/b75-retention-sweep.ts` (`B74_TABLES` / `B70_TABLES` / `PLAIN_RETENTION_TABLES`); tiering ground-truth: the `data_archive_manifest` table; windows: `module_constants.data_lifecycle.*` (31 rows, read live).

### ★★ THE RULE THIS CATALOGUE EXISTS TO MAKE UNMISSABLE
**A RETENTION KEY IS NOT TIERING. THEY ARE TWO SEPARATE ACTS.** A table can hold a perfectly good `hot_retention_days` (or equivalent) **and still be registered in NO sweep** — in which case the key describes an intention nobody executes, or worse, a DELETE that no archive precedes. **⇒ To answer "is X safe?", check BOTH: (a) does it have a window, and (b) is its name in one of the three registries below.** Answering only (a) is the trap that produced the trade-record finding.

### A. ARCHIVED **then** dropped or proven-key deleted — ⚠️ generic copies made 2026-05-06 → 2026-10-16 are NOT proven complete (§4.5); since `B-B75-EXPORT-COMPLETENESS` every new copy is proven before its original is removed
**Market data (`B74_TABLES`)** — partitioned, exported to warm, verified, then dropped:
`xstock_spot_ticker_snap` (30 d) · `xstock_perp_ticker_snap` (30 d) · `crypto_spot_ticker_snap` (30 d) · `xstock_spot_ohlc_1m` (30 d, executed 2026-11-11, B-DISK-HEADROOM OBJ-4) · `xstock_perp_ohlc_1m` (30 d, same) · `crypto_spot_ohlc_1m` (30 d, same) · `crypto_perp_ohlc_1m` + `crypto_perp_ticker_snap` (30 d from birth — land with the P19-B-PERPFEED migration)
**Analytics (`B70_TABLES`)** — same export→warm→verify→drop path (moved off DROP-only at Wave C, #430):
`signal_eval_archive` (**15 d** — B-DB-SIZE-RELIEF OBJ-1, 2026-11-11; was 30 d from 2026-08-18) · `pair_scan_archive`, `exit_decision_archive`, `macro_feed_archive`, `signal_eval_provenance` (**30 d — PERMANENT, restored 2026-08-19 after the sweep tiered the backlog; `c5ad11d1` discharged; daily-partitioned from 2026-12-01, B-DB-SIZE-RELIEF OBJ-4**) · `switch_on_shadow_evidence` (90 d — the documented exception, expiry alert chain `ce1884b5` → `7c75e0ad` → `9399c9ed`; held at 90 d by Langston on 2026-11-14, Discord `1568400531662049472`)

**Derived xStock snapshots (ranked plain-table lane)** — `xstock_spot_ohlc_15m_snapshot` (30 complete UTC days + newest 240 rows/symbol) · `xstock_spot_ohlc_60m_snapshot` (30 complete UTC days + newest 60 rows/symbol). The first exercise produced 100 / 111 source-count-matched objects containing 2,163,663 / 573,523 rows; these are the exercised proof, not merely registered settings.

**Cost-environment history (plain archive lane)** — `cost_environment_snapshots` (30 d, `PLAIN_RETENTION_TABLES` with `archive: true`; `B-COST-ENV-CAPTURE`, 2026-12-04). ⚠️ **Registered, not yet exercised:** its first export-and-delete is the 2027-01-04T02:15Z sweep (alert `4a698c60`); until that proof lands, read §E's rule — registered ≠ exercised.

### B. DELETED with **no** archive step (1 table)
`xstock_qd_probe_history` (90 d) — `PLAIN_RETENTION_TABLES`: a batched age-`DELETE` + `VACUUM`, **no export**. Deliberate (a small derived-telemetry table not worth partitioning) — **recorded here so it is a known, chosen loss rather than a discovered one.**

### C. ★★ DELETED BY A **SEPARATE** MECHANISM THE SWEEP DOES NOT KNOW ABOUT — the live risk
✅ **SUPERSEDED — CORRECTED 2026-09-28 (CC-B): this section describes the state BEFORE `B-TRADE-TIER-REGISTER`.** the 90-day hard delete was FIXED: `data_lifecycle.vts_open_trades.closed_gc_retention_days` 90 -> 365 on 2026-07-30 (`cdc1c3cad`), then `B-TRADE-TIER-REGISTER` (2026-08-06, deployed `8e529f73f`) removed the boot-time deleter and made the nightly retention sweep the ONLY deleter of `vts_open_trades` AND `closed_trades`, 365-day hot window, archive-before-delete. MEASURED 2026-09-28: both windows read 365 in `module_constants`; oldest closed VTS row 2026-05-11 (149,353 closed rows), oldest paper close 2026-07-15 (913 rows); the sweep log reports `deleted 0 rows ... retentionDays=365` for both tables every night. First rows eligible: 2027-05-11. ⚠️ Honest limit: the archive-before-delete path has never run on these tables in production (manifest holds 0 rows for them), so it is a code property, not an observed one.

**`vts_open_trades` — 90 d, HARD DELETE, NO ARCHIVE, and it is in NONE of the three registries above.**
- Mechanism: `vts-trade-persistence.ts sweepClosedOpenTrades()` — `DELETE FROM vts_open_trades WHERE closed = true AND closed_at < NOW() - retentionDays`, window `data_lifecycle.vts_open_trades.closed_gc_retention_days` = **90** (read live).
- ★ **It runs at BOOT** (called from `server/index.ts` after rehydrate) — and with **537 process restarts**, boot is frequent, so this is not a once-a-month job.
- ★★ **NOTHING HAS BEEN LOST YET — measured, not assumed:** every logged run reports **`swept=0`** (`[B79.0g-tx][GC_SWEEP] retention=90d swept=0`, sampled across 2026-07-27→28). Oldest surviving row is **2026-05-11**, and DB persistence itself began at the `2026-05-10-b79-0g-vts-open-trades.sql` migration — **so 05-11 is a START date, not a retention edge.**
- ⚠️ **FIRST IRREVERSIBLE LOSS ≈ 2026-08-09.** **The OUTCOME survives** (`exit_decision_archive` carries `pnl_pct` + `r_multiple` at 100%, warm **and** cold). **What dies is the ENTRY SIDE + the join key:** `position_size`, `quantity`, `stop_loss`, `take_profit`, `signal_type`, `pool`, `chosen_entry_mode`, `entry_fee_rate`, `maker_limit_price`, `maker_deadline`, `calibration_state`, `opened_at`, raw `context`.
- **Langston's scoping steer (adopt it — it makes the fix small):** protect the fields with a **NAMED CONSUMER**, not everything that disappears. Named: `chosen_entry_mode` + `entry_fee_rate` (**★ THE maker-vs-taker entry-policy record — these two are the genuinely unrecoverable pair; nothing else preserves them for the VTS corpus**) and the `pool` tag. ⚠️ **CORRECTED 2026-07-30 (Langston Step-4): an earlier version of this sentence credited `maker_limit_price` with that work. IT DOES NOT DO IT — `maker_limit_price` is a COPY of `entry_price` (both writers set `makerLimitPrice: entryPrice`; a maker fills AT its limit and `entry_price` is never rewritten), and `entry_price` is already archived, so it is RECOVERABLE. It is retained only to keep the archived row self-contained and as a coherence check if a future writer ever diverges limit from entry. `maker_deadline` IS unrecoverable — it is `openedAt + resolveMakerMaxPendingMs()` and that knob is tunable, so once it moves the patience budget an order worked under is gone.** Sizing ranks lower: `netPnl`/`r_multiple`/`dollarValue` survive, so outcomes reconstruct without `position_size`.

### D. Its own TTL, outside the sweep
`context_bridge_log` (14 d) — `context-bridge-log-ttl.ts`. **Is** tiered (present in the manifest, warm **and** cold) — ⚠️ **but the script has never been scheduled** (its 6 manifest rows came from manual runs; `#169`, Infra Claude), so the table is not currently being aged out.

### E. ⚠️ REGISTERED ≠ EXERCISED — read the manifest before believing coverage
At the 2026-11-12 live read, `data_archive_manifest` held **6,300 objects across 24 distinct source identifiers** (database tables plus registered disk-file families). The xStock snapshot families are exercised: 100 fifteen-minute objects / 2,163,663 rows and 111 sixty-minute objects / 573,523 rows, all source-count-matched. This is the difference between "configured" and "proven": every coverage claim cites its manifest population, not only a lifecycle setting.

### F. NON-TABLE STORES — log directories, file stores and state files (catalogue part 1, remainder, 2026-07-28)

⚠️ **FIRST, A DISTINCTION THAT MUST NOT BE BLURRED: these live on the STAGING BOX filesystem. They have NOTHING to do with the `Database disk CRITICAL: 81.4% of 200 GB plan cap` alert, which is the Supabase DB.** Two different disks, two different risks. **Measured staging disk: 75 G total, 33 G used — 45%, comfortable.**

**F.1 — PROCESS LOGS: `/var/log/dawntrader`, BOUNDED.** *(Updated 2026-11-22, B-DISK-FILE-TIERING; the 2026-07-28 reading was `pm2-logrotate`, 15 G, 14 rotations.)* Rotation is now the system `logrotate` in §5.5. Expected steady state: `error.log` about 0.36 GB over 30 days, `out.log` about 1.6 GB over 7 days (both compressed). **Not a growth risk.** ⚠️ **The live `out.log` still spans only hours, so any investigation older than that must use the rotated `out__*` / `error__*` files** — a `grep` of the live file returning nothing is an artifact of the window, not evidence of absence. `error__*` now reaches back about 30 days, `out__*` about 7.

**F.2 — APP-LOCAL FILE STORES: `/home/deploy/dawntrader/logs/*` ≈ 6 G, and these are NOT bounded by anything.** Daily files, retained from inception, **no pruning, no tier, and NOT covered by any section of this policy before today:**

| store | size | files | span |
|---|---|---|---|
| `phase15b_dbs_telemetry` | **4.9 G** | 105 | 2026-04-15 → |
| `vts_eval_history` | 594 M | 119 | 2026-03-30 → |
| `data_aggregates` | 525 M | 121 | → 2026-07-28 |
| `virtual_trades` | 33 M | 119 | 2026-03-31 → |
| `predictive_adjustments` | 2.3 M | 120 | 2026-03-30 → |
| `fx5_state` | 22 M | 1 | rolling `window_24h.json` (self-bounding) |

★ **UPDATE 2026-11-22 (B-DISK-FILE-TIERING): three of these stores now tier** — `phase15b_dbs_telemetry`, `vts_eval_history` and `data_aggregates` move to WARM after 35 days and to COLD after 365 (§4). The table above is the 2026-07-28 reading. **`virtual_trades` and `predictive_adjustments` are deliberately NOT tiered**, for the load-bearing reason below (`#174`).
★ **NOT an emergency and explicitly not filed as a defect** — ~6 G on a disk at 45% with 40 G free buys a long runway. **It is a POLICY GAP: an entire class of store that grows monotonically and that this document did not previously acknowledge.** The honest disposition is that these need a retention decision *before* the runway matters, not after.
★★ **TWO OF THESE ARE LOAD-BEARING, so do NOT prune them casually:** `virtual_trades` is the population the settings-adjustment routine READS (last 30 files, HYBRID-filtered — see `RUNNING_ISSUES` #174), and `predictive_adjustments` is what it WRITES. **A naive "delete files older than N days" on `virtual_trades` silently changes what that routine computes on.** `phase15b_dbs_telemetry` is the 4.9 G outlier and the obvious first candidate — **Phase 15b is long past, so its consumer set should be established before it is trimmed, not assumed.**

### F.3 — xStock revision-event evidence and verdict-aware retention (`B-XSTOCK-BAR-AVAILABILITY`, 2026-11-24)

The xStock revision-event store is the exact post-cutover record of which OHLC revision was reader-visible by a decision; the final-row table cannot substitute for it. Normal B75 hot→warm retention still applies, but an overlapping partition is held while the governed xStock availability window has no stored verdict. The hold has a three-partition hard cap, raises its own warning, and releases after the verdict exists; it never deletes or rewrites source evidence to manufacture a grade. R2prime expects one held night on 2026-12-09 and retains two runner-failure nights of margin.

## Delete-only exemptions (each carries its predicate, not just its verdict)

- **`xstock_qd_probe_history`** (P19-B5c plain lane, 90d delete-only, no archive) — **exempt from move-not-delete BECAUSE it is derived telemetry reconstructible from the probes’ sources**; deleting it destroys no primary record (Langston-ruled at the B-TRADE-TIER-REGISTER Step-1, 2026-08-06). Any table that is a PRIMARY record does not qualify for this shelf — the trade tables were moved OFF delete-only by that same batch.
