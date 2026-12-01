# B-DISK-HEADROOM — CHANGE LIST (Step 4)

**Batch:** B-DISK-HEADROOM (plan row 6) · **change-class:** non_architecture · **Step 2:** `Scope Files/B_DISK_HEADROOM_PRE_AUDIT.md`, APPROVED by Langston 2026-11-07 (§5 there) · **Owner:** Infra Claude

## What changes
**No application code changes.** The batch changes three settings in `module_constants` (`data_lifecycle`, `<table>.hot_retention_days`), first to proof values and back (OBJ-3), then to 30 (OBJ-4). What is new is the tooling that makes each write and each night checkable:

| file | kind | what it does |
|---|---|---|
| `scripts/analysis/b_disk_headroom_eligibility.ts` | NEW, read-only | evaluates the deployed sweep's own `classifyPartition` / `isPartitionEligible` at any instant with any override; prints every eligible child and its `pg_total_relation_size` (pre-audit §1.5). Landed at `434d08731`. |
| `scripts/analysis/b_disk_headroom_set_retention.sh` | NEW, **writes one row** | the ONLY way this batch writes a setting (P3, P5, P8). Accepts only the three bar tables, a whole number 1..365, an `updated_by` beginning `B-DISK-HEADROOM `. One transaction: one row before; UPDATE rowcount = 1 on all six key columns; one row after, `jsonb_typeof = 'number'`, value and `updated_by` as written; any miss raises and nothing commits. Then a **new session after COMMIT** re-reads all four and exits 4 on any mismatch. `DRY=1` rolls back. |
| `scripts/analysis/b_disk_headroom_lock_sampler.sh` | NEW, read-only | P4: 10-second samples of lock waits and ACCESS EXCLUSIVE locks on the bar tables across the proof night, with a positive-control row (any active session naming a bar table). Stops at a given time or 10 min after the sweep process exits. |

## Tests run
- `set_retention.sh`, `DRY=1 … crypto_spot_ohlc_1m 145 "B-DISK-HEADROOM OBJ-3 stage A"` on staging, 2026-11-07 07:1xZ: `IN-TX OK … = 145 (number)`, rolled back. Re-read after: all four `*_ohlc_1m.hot_retention_days` unchanged (365/365/365 and `crypto_perp` 30), `updated_by` unchanged.
- Refusals: `signal_eval_archive 15 …` → `REFUSED: table…`, exit 2; `updated_by "oops"` → `REFUSED: updated_by…`, exit 2.
- Sampler: a 25-second run with nothing on the bars logged no rows; a 30-second run alongside a 15-second `pg_sleep` whose text named a bar table logged it as `ACTIVE-ON-BARS` (the positive control).
- **Not tested, stated:** the post-COMMIT leg and the in-transaction failure branches (a real write is the proof night itself). The failure branches are each one `RAISE EXCEPTION` under `ON_ERROR_STOP`.

## The first proof night (Stage A), planned for 2026-11-08 02:15Z
P2 after 18:00Z on 11-07: the deployed-copy hash command (pre-audit §1.7) and the eligibility instrument at T = 2026-11-08T02:15Z with `crypto_spot_ohlc_1m=145`, outputs appended here. Then the write, by the script, with N = 145. Then the sampler armed from 02:10Z. Next morning P5: the eligible set `{2026-04, 2026-05}` and no `2026-06` in the sweep log, the five pre-registered daily controls, the manifest and evidence rows, the children gone; then the restore to 365 by the same script.

## Judgement calls to attack
1. The `updated_by` allow-pattern and the 1..365 bound are the script's only input fences; the table list is a fixed `case`. Is anything else needed for a script that runs by hand as `deploy`?
2. The post-COMMIT check compares the psql `-A -t` text of `value` with the decimal string of the number written. For an integer JSON number those are identical; a fractional N is refused by the integer pattern.
3. The sampler keys "the sweep has exited" on `pgrep -f b75-retention-sweep`; the tsx process carries that path in its argv.

## Step 4 round 2 — Langston's B1-B4 (his ruling, Discord `1568528062860234894`, at `aefb0395b`)
- **B1 (leading zero read as octal, measured by him: `0999` accepted and stored as 999):** `set_retention.sh` now takes `^[0-9]{1,4}$`, normalises with `DAYS=$((10#$DAYS))`, then range-checks; the DO block carries its own `IF days < 1 OR days > 365 THEN RAISE`. Step 2 compares against the normalised number. **Tested on staging, DRY:** `0145` → IN-TX OK 145; `08` → IN-TX OK 8; `0999` → REFUSED (read as 999), exit 2; `366` and `0` → REFUSED, exit 2. **Mutant** (bash range check replaced by `if false`): `0999`… `999` → `ERROR: BOUND: 999 is outside 1..365`, exit 3, nothing written. Live values re-read after: unchanged.
- **B2 (exit-code collision):** documented codes — 0 ok · 2 REFUSED, nothing written · 3 transaction failed, nothing written · 4 COMMITTED but the read DISAGREES · **5 COMMITTED but UNVERIFIED** (the post-commit psql failed; it is now inside `if !`, so `set -e` cannot turn it into 2).
- **B3 (presence, not magnitude):** every sampler row now carries `query_start`, `state_change` and `pg_blocking_pids(pid)`; a `# tick` line per sample; the sweep's `pgrep -af` line logged once when first seen; the DB role logged at start. **Positive control with a real lock wait** (advisory lock 424242, held 15 s by one session, wanted by a second whose text names a bar table; no table touched): logged at 07:32:04 and 07:32:14 as `Lock|advisory`, `query_start 07:32:04`, blocker `{3524535}`; gone by the 07:32:24 tick ⇒ the wait was 10-20 s, read from the rows, not inferred. Role: `postgres` (his measurement: other sessions' `query` is visible to it).
- **B4:** P2 now also hashes `/home/deploy/b_disk_headroom_set_retention.sh` and `/home/deploy/b_disk_headroom_lock_sampler.sh` against their blobs at the sha cleared here, and refuses to run either if they differ; both run as `bash <path>`.
- **Citation:** the whole-night abort is `loadConfig` called once at `b75-retention-sweep.ts:1308` inside `try`/`finally` with no catch, `reqNum` at `:234-236`; `:145` was a comment. Fixed in the script header and pre-audit P3.

## Step 4 round 3 — Langston's r2 change (Discord `1568530475021246595`, at `c2da0e0cd`)
B1-B4 confirmed by him at the ref. **One change:** the sampler's relation filter (`:27`) and its positive control (`:41`) named only the three bar tables this batch changes, and left out `crypto_perp_ohlc_1m` — 30-day, daily children, the one bar table that drops a child every night (`PARTITIONED_TABLES` `:128`). Both alternations now carry it; the header and pre-audit P4 say four. **`set_retention.sh` is unchanged and stays fenced to the three** (his instruction). Control on staging, 07:40Z: a 12-s `pg_sleep` whose text named `crypto_perp_ohlc_1m` logged as `ACTIVE-ON-BARS` in 2 samples.

## P2 — the pre-write checks for the 2026-11-08 02:15Z proof night (Infra Claude, read 2026-11-07 18:00-18:15Z)
**1. Deployed copy.** Staging HEAD `942c65424a1ee7bc785bb57917ea62c0186fe9bc` (OLD Claude's deploy, 17:51:31Z); porcelain on the sweep paths EMPTY; `sha256sum` on staging = `git show 942c65424:<path> | sha256sum`: `b75-retention-sweep.ts` `673c8623…836db` both sides, `sweep-slicing.ts` `5b0150eb…3ea021` both sides (= §1.5's figure, unchanged).
⚠️ **`b75-retention-sweep.ts` CHANGED since `2c692f9cc` (§1.5's `46765364…36be` → `673c8623…`), which by this document's own rule re-opens §1.4-§1.5.** The one commit is `0ff82cc25` (B-CLOSE-WRITER-COSTS inc 3 Part A, C-2): one import (`NON_OUTCOME_CLOSE_REASONS` from `trade-close-reason.ts`) and, in `sweepPlainTables`'s exploration tally, `close_reason IS DISTINCT FROM 'never_filled'` → `(close_reason IS NULL OR close_reason <> ALL($2::text[]))`. **Read for reach:** not on the partition path (listing, `classifyPartition`/`isPartitionEligible`, export, `dropPartition`); the tally runs only when the plain archive lane archives exploration rows (`closed_trades` at 365 days: last night "no age-eligible rows"). **It is new to tonight:** last night's deployed `6c39f14cb` does NOT contain `0ff82cc25` (ancestry checked), so tonight is the first sweep with it. **The one leg that runs every night regardless — the import at load — loads on staging:** `npx tsx -e import(trade-close-reason)` → `["never_filled","hard_reset"]`; `trade-close-reason.ts` has no imports of its own.
Also checked, from OLD Claude's same deploy (B-DB-POOL-GUARD inc 3, the app pool's `statement_timeout` 25 s): **the sweep does not use that pool.** It opens its own `pg.Client({ connectionString })` (`b75-retention-sweep.ts:770, 771, 1058, 1091, 1306, 1331`) and no module it imports loads `server/db.ts` (each import list read whole: `partition-exporter`, `storage-client`, `sweep-slicing`, `system-alerts`, `trade-close-reason`, `exact-archive-evidence`, `archive-completeness` — node builtins, `pg`, and each other). (A grep-pattern check was abandoned: its positive control returned empty, so its silence was worthless.)
**2. The two scripts, against the Step-4 blobs at `c5682ec6b`:** `set_retention.sh` `d0e1cbb6…e5e28211`, `lock_sampler.sh` `2e801a79…6a83ca` — staging = blob, both; neither changed between `c5682ec6b` and `942c65424`. The instrument `b_disk_headroom_eligibility.ts` `cda8a1e1…98128f7` = its blob at `942c65424`.
**3. The instrument at T = 2026-11-08T02:15:00Z, `crypto_spot_ohlc_1m` = 145 (OVERRIDE), against the deployed `sweep-slicing.ts` — output verbatim:**
```
at 2026-11-08T02:15:00.000Z · slice_threshold_hot_bytes 3221225472 · slicing /home/deploy/dawntrader/server/services/data-archive/sweep-slicing.ts
xstock_spot_ticker_snap: retentionDays=30 cutoff=2026-10-09T02:15:00.000Z cutoffMonth=2026-10-01 eligible=1 bytes=925204480
    xstock_spot_ticker_snap_2026_10_08  daily  925204480 B  whole lane
xstock_perp_ticker_snap: retentionDays=30 cutoff=2026-10-09T02:15:00.000Z cutoffMonth=2026-10-01 eligible=0 bytes=0
crypto_spot_ticker_snap: retentionDays=30 cutoff=2026-10-09T02:15:00.000Z cutoffMonth=2026-10-01 eligible=0 bytes=0
crypto_perp_ticker_snap: retentionDays=30 cutoff=2026-10-09T02:15:00.000Z cutoffMonth=2026-10-01 eligible=1 bytes=371671040
    crypto_perp_ticker_snap_2026_10_08  daily  371671040 B  whole lane
xstock_spot_ohlc_1m: retentionDays=365 cutoff=2025-11-08T02:15:00.000Z cutoffMonth=2025-11-01 eligible=0 bytes=0
xstock_perp_ohlc_1m: retentionDays=365 cutoff=2025-11-08T02:15:00.000Z cutoffMonth=2025-11-01 eligible=0 bytes=0
crypto_spot_ohlc_1m: retentionDays=145 (OVERRIDE) cutoff=2026-06-16T02:15:00.000Z cutoffMonth=2026-06-01 eligible=2 bytes=2945318912
    crypto_spot_ohlc_1m_2026_04  monthly  7741440 B  whole lane
    crypto_spot_ohlc_1m_2026_05  monthly  2937577472 B  whole lane
crypto_perp_ohlc_1m: retentionDays=30 cutoff=2026-10-09T02:15:00.000Z cutoffMonth=2026-10-01 eligible=1 bytes=98697216
    crypto_perp_ohlc_1m_2026_10_08  daily  98697216 B  whole lane
xstock_bar_revision_event: retentionDays=8 cutoff=2026-10-31T02:15:00.000Z cutoffMonth=2026-10-01 eligible=1 bytes=849747968
    xstock_bar_revision_event_2026_10_30  daily  849747968 B  whole lane
signal_eval_archive: retentionDays=30 cutoff=2026-10-09T02:15:00.000Z cutoffMonth=2026-10-01 eligible=1 bytes=1513054208
    signal_eval_archive_2026_10_08  daily  1513054208 B  whole lane
pair_scan_archive: retentionDays=30 cutoff=2026-10-09T02:15:00.000Z cutoffMonth=2026-10-01 eligible=0 bytes=0
exit_decision_archive: retentionDays=30 cutoff=2026-10-09T02:15:00.000Z cutoffMonth=2026-10-01 eligible=0 bytes=0
macro_feed_archive: retentionDays=30 cutoff=2026-10-09T02:15:00.000Z cutoffMonth=2026-10-01 eligible=0 bytes=0
signal_eval_provenance: retentionDays=30 cutoff=2026-10-09T02:15:00.000Z cutoffMonth=2026-10-01 eligible=0 bytes=0
switch_on_shadow_evidence: retentionDays=90 cutoff=2026-08-10T02:15:00.000Z cutoffMonth=2026-08-01 eligible=0 bytes=0
TOTAL eligible bytes 6703693824
```
**= §1.5 exactly:** the five pre-registered children at the pre-registered bytes, plus `crypto_spot_ohlc_1m_2026_04` 7,741,440 B and `_2026_05` 2,937,577,472 B, both whole lane; total 6,703,693,824 B, the §1.5 figure. **Value to write: 145** (the band (130.0, 160.2) was measured at this same T; its midpoint rounds to 145).
**Gate before the write:** the re-open is ruled by Langston, not by me — the rule is this document's own and I am the one it binds.

**P2 re-open — RULED PROCEED (Langston, Discord `1568691122082156586`, at `942c65424`): §1.4 and §1.5 close PASS; write 145.** He re-derived, not on report: (1) ORDER — `sweepPlainTables` runs after the whole partition loop (`b75-retention-sweep.ts:1427`), so the proof is done before the changed line; (2) the tally is UNREACHABLE tonight by construction — `closed_trades` at 365 days, oldest `closed_at` 2026-07-15, age-eligible 0, `minTs === null` skips the branch; (3) a throw there fails `closed_trades` alone (`:1202`). The SQL resolves (`close_reason` is `character varying`, not an enum); positive control with the window opened to now(): crypto_spot 240, xstock_spot 2; old vs new predicate identical today (0 `hard_reset` exploration rows). Installed script digests hashed by him independently.
**Two corrections folded into the record (his, no new work):**
1. **Citation drift from the two inserted lines — re-pinned at `942c65424`, to be carried into the completion report:** §1.4 cutoff/cutoffMonth `:1325-1327` → **`:1327-1329`**; §1.5 `bytesHot` `:450` → **`:451`**; P3 `reqNum` `:234-236` → **`:235-237`**; P3 `loadConfig` call `:1308` → **`:1310`**; criterion 4's `retentionDays=` echo `:1338-1345` → **`:1340-1345`**. `sweep-slicing.ts:151/:152` unchanged.
2. **⛔ The pool-guard wording overstated:** the import walk proves the app pool's 25 s does not reach the sweep — **it does NOT make the sweep unbounded.** A raw `$DATABASE_URL` connection (role `postgres`) inherits `statement_timeout = 2min` from the platform defaults (no `pg_db_role_setting` override for `postgres`). Tonight's 2.74 GiB `_2026_05` whole-lane export is safe under that because `partition-exporter.ts:168` keyset-pages at `BATCH = 1000` inside `REPEATABLE READ READ ONLY`, so no single statement is large. His empirical check: 0 statement-timeout lines in 2,993 lines of `b75-retention.log` (positive control: 159 `DONE`, 163 lines containing `FAILED`), whole exports to 1.59 GB / 306 s already landed. Pre-existing, unchanged by the deploy.
His scope limit, stated: the 02:15Z schedule is read from the log's `started at` lines (two runs), not from a crontab (root's is outside his privilege).

## P3 — THE WRITE (2026-11-07 18:18:47Z, Infra Claude)
`su - deploy -c 'bash /home/deploy/b_disk_headroom_set_retention.sh crypto_spot_ohlc_1m 145 "B-DISK-HEADROOM OBJ-3 stage A"'` → **exit 0.** `NOTICE: IN-TX OK: crypto_spot_ohlc_1m.hot_retention_days = 145 (number), by B-DISK-HEADROOM OBJ-3 stage A`; `POST-COMMIT (new session): 1|145|number|B-DISK-HEADROOM OBJ-3 stage A|2026-11-07 18:18:48.409247+00`; `PASS`.
**Read back through the sweep's own path:** the eligibility instrument with NO override at T = 2026-11-08T02:15Z now reads `retentionDays=145` for `crypto_spot_ohlc_1m` and is **byte-identical to the P2 override run except the `(OVERRIDE)` tag** — April 7,741,440 B + May 2,937,577,472 B, total 6,703,693,824 B.
**Exposure if the morning restore were missed:** June becomes eligible from 2026-11-23T00:00Z at N = 145 — archived, never deleted (P5).

## P4 — THE SAMPLER, SCHEDULED ON STAGING (not dependent on this session being awake)
`systemd-run --unit=b-disk-headroom-sampler-20261108 --on-calendar="2026-11-08 02:10:00 UTC" --timer-property=AccuracySec=1s --uid=deploy --gid=deploy --working-directory=/home/deploy /bin/bash /home/deploy/b_disk_headroom_lock_sampler.sh 2026-11-08T05:15:00Z /home/deploy/b_disk_headroom_locks_20261108.log` — `list-timers` shows NEXT `Sun 2026-11-08 02:10:00 UTC`, unit `User=deploy`. It stops 10 min after it has SEEN the sweep exit (`seen_sweep` gates the exit window), or at 05:15Z; the plan's floor is ≥02:45Z. **Unit proven now, not trusted:** an identical transient run for 25 s (`b-disk-headroom-sampler-test`, log `/home/deploy/b_disk_headroom_locks_TEST.log`) wrote `# sampler start … db role postgres`, three `# tick` lines at 10 s spacing, zero `# sample failed`, and `# sampler stop (until reached)`. ⚠️ A transient timer does not survive a reboot of staging before 02:10Z; the morning read checks the log exists and starts at 02:10Z.


## Folded item (§9.4 disposition 1) — a misleading comment in staging root's crontab (B-DB-SIZE-RELIEF's peer note, msg `1568798273697874144`, from Langston's Step-2 read `1568797362317426709`)
Read as root 2026-11-08 ~00:50Z: line 4 `# [B-STORAGE-HARDEN 2026-07-07 Kyle-authorized] DISABLED — B70 tiering pending; do NOT drop analytics data. Re-enable at OBJ-2 close.` sits directly above line 5, the LIVE `30 2 28 * * … b70-create-monthly-partitions.ts` — so the live job reads as off, with a dangling re-enable instruction. **Corrected at this batch's Step 10** (a comment-only edit of root's crontab, before/after copied into this list), not tonight, so the proof night runs against an untouched crontab.
**Also settled by the same read:** the sweep's schedule is `15 2 * * *` in root's crontab (line 6) — Langston's P2 ruling took 02:15Z from the log's `started at` lines because root's crontab is outside his privilege; it is now read from the crontab itself.
**And the System Manual's "Per-table hot retention" table:** B-DB-SIZE-RELIEF P7 corrects its B70 rows and leaves the one-minute bar rows to this batch with an in-table note; this batch writes their final values at Step 10 (crypto_spot_ohlc_1m is 145 only for tonight's proof — P5 restores 365).


## Out-of-scope finding (§9.4) — nothing watches the three partition-CREATOR logs (peer note `1568809632183357484`, from Langston's B-DB-SIZE-RELIEF r3 read `1568808851753402381`)
`b-storage-archival-health.ts` carries four log-freshness specs (b75-retention, b75-cold-rotator, b75-cold-liveness, disk-file-tiering); `b74-daily-partitions.log`, `b74-partitions.log` and `b70-partitions.log` have none. So a creator that stops running is silent until a missing partition breaks inserts. **This batch does not depend on it** (it changes retention and the drop side, not partition creation), and the fix is new monitoring work. **DISPOSITION: decision required — no work in this batch; proposed for Kyle's list** (the 2026-10-19 rule: no new batch or plan row without his agreement), with the read above as its evidence. Not filed as a row.


## P5 — THE MORNING READ, AND THE RESTORE (2026-11-08 03:19-03:21Z, Infra Claude)
**The proof night matched §1.5's prediction exactly.** Sweep run `fa3742f3-d521-445e-abb0-50801f7b07af` (started 02:15:02Z, from root's crontab `15 2 * * *`): `DONE — examined=7 dropped=7 failed=0 bytes_freed=6703693824 bytes_archived=606323177 plain_deleted=139200 plain_failed=0 duration_ms=1222301`. Each child `dropped mode=whole`, at its pre-registered `bytes_hot`: `xstock_spot_ticker_snap/2026-10-08` 925,204,480 · `crypto_perp_ticker_snap/2026-10-08` 371,671,040 · `crypto_spot_ohlc_1m/2026-05` 2,937,577,472 (rows 3,800,713, warm 151,226,064, ratio 19.43) · `crypto_spot_ohlc_1m/2026-04` 7,741,440 (rows 8,745) · `crypto_perp_ohlc_1m/2026-10-08` 98,697,216 · `xstock_bar_revision_event/2026-10-30` 849,747,968 · `signal_eval_archive/2026-10-08` 1,513,054,208. **Total freed 6,703,693,824 B = §1.5's figure to the byte.** The other ten tables printed `no partitions older than …`. The two xStock bar tables at 365 printed `no partitions older than 2025-11-01` — criterion 4's discrimination held.
**The archive rows (`data_archive_manifest` + `data_archive_exact_evidence`):** `crypto_spot_ohlc_1m` 2026-04 and 2026-05 each have ONE manifest row — `tier=warm`, `state=active`, `completeness_basis=source-count-matched`, `hot_partition_dropped_at` 02:28:41Z / 02:28:38Z — and ONE evidence row whose `source_row_count` = `downloaded_row_count` = the manifest's `row_count` (8,745 / 3,800,713, the sweep log's figures). **Both children are gone from `pg_inherits`** (0 attached), against a positive control: the same query on `crypto_spot_ohlc_1m_2026_06` returns 1.
**Lock scope (the sampler, P4):** ran 02:10:00Z → `# sweep exited; sampler stop 2026-11-08T02:45:37Z`, 208 ticks, 0 `sample failed`. **0 sessions waiting on a Lock, 0 not-granted lock rows, 0 AccessExclusive rows observed.** Positive control present: 3 `ACTIVE-ON-BARS` rows — the sweep's own export reading `crypto_spot_ohlc_1m_2026_05` (02:24:34Z) and two live inserts into the bar parents (02:29:11Z) — so the sampler was not blind. Stated limit: a DROP lasting under one 10 s sample can fall between samples; the drop's own time is in the sweep line above.
**THE RESTORE — DONE:** `bash /home/deploy/b_disk_headroom_set_retention.sh crypto_spot_ohlc_1m 365 "B-DISK-HEADROOM OBJ-3 stage A restore"` at 03:20:30Z → `IN-TX OK … = 365 (number)`, `POST-COMMIT (new session): 1|365|number|B-DISK-HEADROOM OBJ-3 stage A restore|2026-11-08 03:20:31.996567+00`, `PASS`. June is no longer exposed.
**Stage A: PASS on every pre-registered control.** NEXT (unchanged plan): P6 Stage B (`xstock_spot_ohlc_1m`, the sliced lane) on its own night, with P2 again.

## P6 — Stage B armed for 2026-11-11 02:15Z (INFRA Codex, 2026-11-10)

### P2 — deployed copy, reviewed tools, and eligibility
- Staging HEAD `957b13fde2fdb9b9c12791699b8fabeaa3a9afed`; porcelain on the two sweep paths EMPTY. Staging = deployed blob: `b75-retention-sweep.ts` `bad1aeb51f615b505a356ed5b7f86f801ee38afa999c1d19621116f9c3ef97bb`; `sweep-slicing.ts` `5b0150ebfa24d5845b53a22b3d8f309b100db65205222227fe94bb18c93ea021`.
- Installed = Step-4 blob at `c5682ec6b`: setter `d0e1cbb662da2c346084e8863bd3dd05df1aa3298009d2866793981be5e28211`; sampler `2e801a79fc095953695f58e33f3f2ea96aebad8c9edcc427a10f68947a6a83ca`; eligibility instrument `cda8a1e13192a28aae4aa203f3097291e938c848b0340a3c7418f844b98128f7`.
- The sweep main file changed since Stage A. Exact-ref diff: the B-DB-SIZE-RELIEF loader now selects the four-wildcard `data_lifecycle` rows, applies the shared positive-number parser, and emits a narrow-row alert; slicing, listing, export, verification, and drop are unchanged. Live positive control: the full `data_lifecycle` population has 0 non-wildcard rows; `slice_threshold_hot_bytes` is wildcard-scoped numeric `3221225472`, and `xstock_spot_ohlc_1m.hot_retention_days` was wildcard-scoped numeric `365` before the write.
- **Re-open ruled PROCEED by Coltrane at exact deployed ref `957b13fde` (19:17Z):** he independently reproduced the hashes, loader reach, `(133.09, 163.09]` proof band, and unchanged monthly rule. The reviewed write to 148 was permitted.
- Read-only rehearsal at T=`2026-11-11T02:15:00Z`, override 148: `xstock_spot_ohlc_1m_2026_04` = 2,187,264 B, whole; `_2026_05` = 4,668,841,984 B, SLICED; proof-table total **4,671,029,248 B**. Other eligible children: ticker 2026-10-11 xstock 942,080 B and crypto-perp 369,737,728 B; crypto-perp OHLC 2026-10-11 127,950,848 B; revision-event 2026-11-02 807,641,088 B; signal-eval 2026-10-11..26 sixteen children totaling 22,374,408,192 B. All other registered parents have 0 eligible children. Whole-sweep predicted total **28,351,709,184 B**.

### P3 — the write
Two command-line quoting attempts were refused by the setter's `updated_by` fence before any database statement. The corrected reviewed invocation then returned exit 0 at `2026-11-10 19:18:47Z`: `IN-TX OK: xstock_spot_ohlc_1m.hot_retention_days = 148 (number), by B-DISK-HEADROOM OBJ-3-stage-B`; new-session read `1|148|number|B-DISK-HEADROOM OBJ-3-stage-B|2026-11-10 19:18:47.40673+00`; `PASS`.

The no-override instrument then read `retentionDays=148`, the same cutoff, exact child list and byte counts as P2; the only P2/P3 difference is the removed `(OVERRIDE)` tag. Exposure bound if the restore is missed: July becomes the cutoff month on 2026-11-26T00:00Z (N=148); the five-night/11-21 stop rule is earlier.

### P4 — sampler armed
Positive control: the prior Stage-A log exists at 7,256 bytes; before arming, the 20261111 target log and unit were both absent. `b-disk-headroom-sampler-20261111.timer` is scheduled for `2026-11-11 02:10:00 UTC`, `AccuracyUSec=1s`, activating a service as `deploy:deploy` in `/home/deploy` with:
`/bin/bash /home/deploy/b_disk_headroom_lock_sampler.sh 2026-11-11T05:15:00Z /home/deploy/b_disk_headroom_locks_20261111.log`.

**WAIT:** P6 morning read after the production sweep: exact eligible set and sliced resume/drop result; manifest + exact-evidence rows; child absence with a positive control; one-day rehydrate SHA-256; lock sampler with its positive control; then restore this setting to 365 by the same reviewed setter.

Step-7 UI judgement: this batch changes a background retention setting and nightly database/archive path; it has no user-facing panel to verify. The stale landing dashboard is expressly excluded. Runtime, database, archive, rehydrate, and lock evidence are the affected surfaces.

## P6 — Stage B PASS and proof window restored (INFRA Codex, 2026-11-11)

**Sweep carrier and exact pre-registered population.** Run `debd1b0e-a60b-4665-aac8-e778a9d7cb90` started at `2026-11-11T02:15:02.506Z`. Its proof-table lines show May dropped through the sliced lane (`slices=20`, `rows=2,998,415`, `bytes_hot=4,668,841,984`) and April through the whole lane (`slices=1`, `rows=1,596`, `bytes_hot=2,187,264`). The other 20 children are exactly the P2 list: xstock ticker 2026-10-11, crypto-perp ticker 2026-10-11, crypto-perp OHLC 2026-10-11, xstock revisions 2026-11-02, and signal-eval 2026-10-11 through 2026-10-26. The terminal line is `examined=22 dropped=22 failed=0 bytes_freed=28351709184 bytes_archived=1045738984 plain_deleted=144480 plain_failed=0`; the 28,351,709,184-byte total is exactly P2's whole-sweep prediction.

**Manifest, exact evidence, and hot absence.** The affected population is 21 archive objects (April plus 20 present May dates), totaling 3,000,011 rows and 112,684,090 compressed bytes. All 21 are `tier=warm`, `state=active`, `completeness_basis=source-count-matched`, and carry `hot_partition_dropped_at`; all 21 have an exact-evidence row, and each source/export/download count equals its manifest row count while the evidence checksum equals the manifest checksum. The April and May children are absent from `pg_inherits`; the same query returns the June child at 1,901,043,712 bytes as its positive control.

**Rehydration.** The registered `b75-rehydrate` downloaded May 1 from warm storage: 113,256 proven rows, 4,244,763 bytes, zero skipped/mismatched/unproven objects. The downloaded object's SHA-256 is `f233100bb519bf7e70d7790dfd014936bc587a57c14ddf0f0e48a6c5fee47d78`, exactly the manifest/evidence checksum, and an independent `gzip -cd | wc -l` returned 113,256. The private `/home/deploy/.b-disk-headroom-rehydrate-20261111` evidence directory was deleted by the same guarded command after the read.

**Lock scope.** `/home/deploy/b_disk_headroom_locks_20261111.log` covers 02:10:00Z through the sweep-exit stop at 03:38:19Z: 515 ticks, zero sample failures, zero wait/lock rows, zero not-granted rows, and zero `AccessExclusiveLock` rows. Its positive control observed five `ACTIVE-ON-BARS` sessions, including the nightly archive count and live bar inserts. Limit unchanged: a DROP shorter than the ten-second sampling interval can fall between samples; the sweep's own drop lines above carry those events.

**Binding carrier and restore.** The Step-7 fresh reader correctly observed that the proof run has zero `retentionDays=148` lines, against 12 same-run `retentionDays=` positive controls. INFRA Codex first read the scope's superseded criterion-4 bullet and recorded a formal failure. The binding Step-2 rewrite was then located and re-derived: pre-audit §2.1 replaces that bullet because `retentionDays=` exists only on the no-eligible branch; scope §8.1 records the approved replacement. The proof-table carrier is its exact eligible set—April and May processed, no June—while the other tables' 12 echoes prove the logger is live. The corrected-ref review at `9c232581d` confirmed that this run supplies that exact set and all other controls, so **Stage B: PASS**. No repeat destructive proof is required.

With the registered controls green, the reviewed setter restored `xstock_spot_ohlc_1m.hot_retention_days` from 148 to 365 at `2026-11-11 07:33:52.368619+00`. Its new-session read returned exactly one four-wildcard row, numeric value 365, `updated_by=B-DISK-HEADROOM OBJ-3-stage-B-restore`, then `PASS`. The same eligibility instrument, without an override, at the next production time (`2026-11-12T02:15:00Z`) reads `retentionDays=365` and zero eligible xstock-spot OHLC children.

**REVIEWER:** claim-only · whether other states of the world remain consistent with the Stage-B evidence and restoration claim · HIT: zero proof-table retention echo · re-derived yes; Coltrane's corrected-ref review at `9c232581d` confirmed that the hit applies a superseded bullet, the binding eligible-set carrier passes, and no repeat proof is required. It sent back only the earlier record's backdated attribution. The final record-only correction at `5aeab2c830b6e8deefd010f7171862101a58b2f4` removes that attribution; Coltrane CONFIRMED that exact ref and found zero production-code paths changed. The optional logger/test remain removed so the batch stays within its approved no-code scope.

**Step 7 CLOSED. Next: Step 8 independent second-pass verification at the exact Step-7 boundary. No deploy or OBJ-4 flip occurs first.**

## P7 — Step 8 independent second pass PASS (Coltrane, 2026-11-11)

Coltrane independently reproduced staging at exact boundary ref `10d95d3f8d893f2baad034fa9e9e5d4064241a58`: deployed ref and clean sweep hashes; the exact 22-child run and 28,351,709,184-byte sum; April plus May and no June; all 21 manifest/evidence objects and their 3,000,011 rows; the May-1 113,256-line restore and SHA-256; all six lock-sampler counts; the numeric 365 restore row; and zero target-table eligibility at the next production instant. He returned **CONFIRMED — Step 8 PASS**. Stage B PASS, restoration, and the no-repeat ruling stand.

**Step 8 CLOSED. Next: Step 9 iteration against the independently confirmed outcome.**

## P8 — Step 9 pre-flip reader gate PASS (INFRA Codex, 2026-11-11)

P7's live dependency is still exactly one four-wildcard `max_hold_switch.enabled_vts` row with JSON boolean `true`, attributed to `p19-b8.5j`. The deployed ref remains `957b13fde2fdb9b9c12791699b8fabeaa3a9afed`. The required history from `54d671bb7` across the six direct runtime reader files found changes in only two: the Drift Dashboard reader gained hot-horizon display and diagnostic-pool failure handling without changing `WINDOW_TO_MS` or `rolling_30d`; the prewarm reader gained a statement timeout without changing its 14-day window. The other four reader files are unchanged. **No new lookback exists, so §1.6 stays closed and P7 PASS permits P8's reviewed three-row flip.**

## P9 — Step 9 OBJ-4 flip landed and production proof armed (INFRA Codex, 2026-11-11)

The pre-flip record was pushed at exact ref `6a1c3f038abc8ce5c411777f273949bdbfb62a06`; CI run `42987581088` passed TypeScript Check, Test Suite, Build and Docker Build. Staging remains at `957b13fde2fdb9b9c12791699b8fabeaa3a9afed` with empty porcelain on the sweep and slicing files, whose deployed hashes match their blobs there. The installed setter and sampler remain exact Step-4 blobs from `c5682ec6b` (`d0e1cbb6…e5e28211` and `2e801a79…6a83ca`). The setter's later repository change is comments only; its installed executable is the reviewed writer.

The reviewed setter wrote each of `xstock_spot_ohlc_1m`, `crypto_spot_ohlc_1m`, and `xstock_perp_ohlc_1m` to numeric `30`, with `updated_by=B-DISK-HEADROOM OBJ-4`, at `2026-11-11 08:34:12.922094Z`, `08:34:13.523698Z`, and `08:34:14.103034Z`. Every write returned one in-transaction row and a separate new-session post-COMMIT read of exactly one four-wildcard row, JSON type `number`, value `30`, and the exact attribution, then exited 0.

The deployed-ref eligibility instrument was run first with all three values overridden to 30 and then again without an override after the writes. The two populations are identical. At the next production instant, `2026-11-12T02:15:00Z`, the three target tables have **14 eligible monthly children totaling 14,830,919,680 B (13.812370 GiB)**: xstock spot June-September (4, 7,275,995,136 B), crypto spot June-September (4, 5,872,074,752 B), and xstock perp April-September (6, 1,682,849,792 B). The whole sweep has 19 eligible children totaling 18,517,155,840 B. The target total is lower than the pre-proof 20.906 GiB because Stage A already removed crypto-spot April and May and Stage B already removed xstock-spot April and May; the remaining set is the exact current flip population.

Positive controls before arming: the prior proof log exists at 16,331 bytes; the 20261112 target log and target unit were absent; the unit query found `cron.service`. `b-disk-headroom-sampler-20261112.timer` is active for `2026-11-12 02:10:00 UTC`, `AccuracyUSec=1s`, and triggers a service as `deploy:deploy` in `/home/deploy` with `/bin/bash /home/deploy/b_disk_headroom_lock_sampler.sh 2026-11-12T05:15:00Z /home/deploy/b_disk_headroom_locks_20261112.log`.

**WAIT:** after the production sweep, P8 still needs the exact 14-child target population, manifest/exact-evidence and hot-absence proof, plus the sampler's ticks, positive controls and zero-wait/lock counts. P9's direct peak reading remains due on 2026-12-01 before the 02:15Z sweep; its alert-store carrier is proved in P11. No months figure is permitted.

## P10 — Step 9 OBJ-4 production proof PASS (INFRA Codex, 2026-11-12)

**Exact sweep population.** Run `68a8acba-7a36-47d2-9a48-d3d109ec1590` started at `2026-11-12T02:15:03.031Z`. The completed run contains 19 processing lines and 19 drop lines. Its 14 target-table drops are exactly the registered set—xstock spot June-September, xstock perp April-September, and crypto spot June-September—and their `bytes_hot` sum is exactly **14,830,919,680 B**. The terminal line is `examined=19 dropped=19 failed=0 bytes_freed=18517155840 bytes_archived=1737792174 plain_deleted=138240 plain_failed=0 snapshot_deleted=26254 snapshot_failed=0 duration_ms=4520787`, exactly matching the whole-sweep prediction of 19 children and 18,517,155,840 B.

**Archive proof and hot absence.** A read-only query over the 14 registered labels returned 14 warm/active/source-count-matched manifests and 14 exact-evidence rows, totaling **35,493,363 archived rows** and **1,302,336,065 compressed bytes**. All 14 carry a drop time; every source, export, and download count equals its manifest row count; every evidence checksum equals its manifest checksum. All 14 named hot children are absent. The same `to_regclass` check finds all three October children as positive controls: xstock spot 2,135,810,048 B, xstock perp 178,659,328 B, and crypto spot 1,665,654,784 B.

**Final values.** The three exact four-wildcard settings remain JSON numbers at 30, with `updated_by=B-DISK-HEADROOM OBJ-4` and the original 2026-11-11 write times. No restore occurs: 30 days is OBJ-4's final live policy.

**Lock scope.** `/home/deploy/b_disk_headroom_locks_20261112.log` covers 02:10:00Z through the registered post-exit stop at 03:40:33Z: **528 ticks**, zero sample failures, zero wait/lock rows, zero not-granted rows, and **36 `ACTIVE-ON-BARS` positive controls**. It contains five granted `AccessExclusiveLock` rows at the same 02:30:15Z tick, all pid 4097765 and all from the single `DROP TABLE IF EXISTS xstock_spot_ohlc_1m_2026_06` transaction (parent, child, and three child indexes). They are observed granted DROP locks, not waiters; no blocked session was recorded.

**OBJ-4 production proof PASS. Step 9 remains open only for P9's 2026-12-01 direct pre-sweep peak reading and its attributed table-size comparison. Its alert-store carrier is proved in P11. No months figure is permitted.**

## P11 — Step 9 P9 timed carrier armed and proved (INFRA Codex, 2026-11-12)

The boundary check read the whole system-alert store for the exact `2026-12-01` instant and the B-DISK/direct-peak terms. It found the separate CC-A sampled-peak decider at 09:00Z as a positive control, but no CC-INFRA direct-read row before the 02:15Z sweep. The earlier record's word “registered” therefore described the approved plan, not a live carrier; P9 was not yet safely waiting.

Alert `f8188c60-c0db-4fc2-a316-b6a4c8e59d68` is now scheduled for `2026-12-01T02:05:00Z`, ten minutes before the sweep, with dedupe key `b-disk-headroom-p9-direct-peak-2026-12-01`. Its body requires the direct database-size reading, the November sampled series with its expected count and phase bound, the per-table/per-partition comparison against the 2026-11-07 baseline, separate attribution of B-DB-SIZE-RELIEF, and the no-months-figure boundary. A direct read-back returned the exact row in `scheduled` state with `fired_at`, `acknowledged_at`, and `resolved_at` all null, owner metadata `CC-INFRA`, and the exact trigger/sweep instants. P9 is now genuinely armed.

MISTAKE: wrong-object [B-DISK-HEADROOM] — the approved plan text was treated as proof that its timed alert existed; the alert store held no P9 carrier, now armed and read back as `f8188c60-c0db-4fc2-a316-b6a4c8e59d68`.

## P9 — December 1 peak read worksheet (Step 9)

- **Direct peak.** At the 02:05 UTC reminder, read the database size in bytes through the governed read-only SQL path. Record the database timestamp alongside the value and confirm it precedes the actual start of the 02:15 UTC sweep. A reading after the sweep starts is a missed pre-sweep sample.
- **Comparable inventory.** In the same window, capture the size and timestamp for each parent and its leaf partitions, including schema, names and partition bounds. Sum each set of children once. Compare with §1.8 of the [pinned pre-audit](../Scope%20Files/B_DISK_HEADROOM_PRE_AUDIT.md) at `c5682ec6b6601e9eb1c6de228dcc9e01811314b4`, blob `4e9c69501a217138d24ad079d0c0ab2651c6ec6b`. It records 135.532 GiB on November 7 at 06:59 UTC, plus parent totals and selected October child sizes. Preserve the source precision for rounded figures and mark unmatched historical partitions as unavailable.
- **Bar retention control.** The same pre-audit’s §1.5 gives 22,447,267,840 bytes (20.906 GiB) across 18 April–September children of the three bar parents in the registered eligibility read. Report that control alongside the measured peak. Use the production drop proof in P10 and the current catalog to attribute changes to bar retention.
- **November samples.** Record the retained `database_size_logs` timestamps, count and maximum for November. Reconcile the November 25–30 daily samples and process-start samples against actual restarts. For each comparable sample before its sweep, estimate the possible shortfall using the actual hours to the sweep and the registered 0.16–0.22 GiB/hour rate. Keep the estimate separate from the direct peak.
- **Other changes.** Check the six-parent B-DB-SIZE-RELIEF progress report §3a at `f75d15d2aec326ce4cda855f2ee3792d56b3a389`. Attribute a drop to that batch only when its manifest and the current inventory agree. Report the measured peak, the bar control, comparable deltas and any unattributed remainder. The months figure remains held.

### Dec 1 P9 direct size and inventory capture

The governed staging reader measured **116,629,998,739 bytes (108.620151 GiB)** at DB time `02:05:03.384478 UTC`, ending `02:05:03.794307 UTC`. The reader reported unlocked, and there was no deployment lock at entry. The tool display truncated the inventory in that response. A separate catalog and November-samples read at `02:05:43.262591–02:05:43.400529 UTC` retained the complete inventory before the scheduled 02:15 UTC sweep. That supplemental read omitted the database-size function. Its [CSV](evidence/B_DISK_HEADROOM_P9_20261201_INVENTORY.csv), canonical LF length **119,162 bytes**, SHA-256 `a359fd627286cfd636bf705804bd100ca75e1e32819e1864c8a7b1b6571f6344`, contains **434 leaves in 16 public top-level partition trees**, plus the retained November size samples. The summed leaves account for 103,086,235,648 bytes at the separately timed inventory.

The direct read is 26.911849 GiB lower than the rounded Nov 7 reference of 135.532 GiB. Keep that whole-database change unattributed pending like-for-like attribution. The three enrolled bar parents total 8,074,190,848 bytes now. Their registered pre-proof April–September control measured 22,447,267,840 bytes across 18 target leaves. P8 separately proved 14,830,919,680 bytes dropped in 14 of the remaining leaves after Stage A and B. Use those manifest-backed results for bar-retention attribution. B-DB-SIZE-RELIEF's §3a worksheet at `f75d15d2a` supplies the six-parent comparison and independently reviewed manifest boundary. Its next scheduled post-drop observation is Dec 2. Keep the two batches' claims separate.

The retained November series has 89 samples. Its maximum is 136.8163 GiB at Nov 8 01:31:49.275352 UTC. The Nov 25–30 sample subset has 10 rows and the same-date B75 log recorded six starts at 02:15:02–03 UTC. Only the Nov 25 and 26 00:03 UTC samples precede their same-day sweep, each by about 2.198 hours. The registered slope gives an estimated shortfall of about 0.352–0.484 GiB for each. The eight post-start samples remain in the evidence and have no same-day pre-sweep estimate. Two sampling phase shifts line up with the retained Nov 26 restart 716 and Nov 28 restart 717 witnesses. The restart provenance of the additional Nov 26 11:51 and Nov 29 13:46 samples remains unassigned.

Keep P9 at Step 9 pending the actual Dec 1 sweep start readback and manifest-backed comparison. Keep reminder `f8188c60` under its evidence rule. The months figure remains held.

**Actual sweep start.** At 02:15:17.543075 UTC the December 1 active B75 log recorded run `361cb843-f748-417b-9f86-1b525bdb948f` starting at 02:15:03.219 UTC. The prior rotated log returned the corresponding Nov 28–30 start records as controls. The 02:05:03.384478 UTC direct size reading preceded this sweep by 9m 59.835s. Sweep completion and manifest attribution remain the next evidence read. Keep `f8188c60` governed.

### P9 pinned comparison and reminder disposition

The 02:05:43 UTC inventory was re-summed from the canonical CSV in published 0cabf12425b1ab5721f7c8031bb1f56676849c6a. All 16 parent counts and byte totals agree with their leaf populations, 434 leaves and 103,086,235,648 bytes. The Nov 7 06:59 UTC baseline in pre-audit §1.8 lists 15 comparable parent totals rounded to 0.001 GiB. December's 16th measured parent has no listed baseline. Values below are leaf roll-ups, and display rounding limits the precision of the changes.

| Partition parent | Nov 7 GiB | Dec 1 GiB | Change GiB | Dec 1 leaves |
| --- | ---: | ---: | ---: | ---: |
| crypto_perp_ohlc_1m | 3.082 | 3.219 | +0.137 | 46 |
| crypto_perp_ticker_snap | 10.407 | 10.610 | +0.203 | 46 |
| crypto_spot_ohlc_1m | 10.005 | 3.093 | -6.912 | 14 |
| crypto_spot_ticker_snap | 3.402 | 5.780 | +2.378 | 18 |
| exit_decision_archive | 0.017 | 0.028 | +0.011 | 18 |
| macro_feed_archive | 0.024 | 0.039 | +0.015 | 18 |
| pair_scan_archive | 7.290 | 11.137 | +3.847 | 18 |
| signal_eval_archive | 39.535 | 20.006 | -19.529 | 31 |
| signal_eval_provenance | 7.551 | 11.552 | +4.001 | 18 |
| switch_on_shadow_evidence | 0.733 | 0.720 | -0.013 | 15 |
| xstock_bar_aggregate_revision | unavailable | 0.003 | unavailable | 76 |
| xstock_bar_revision_event | 4.822 | 3.622 | -1.200 | 24 |
| xstock_perp_ohlc_1m | 1.768 | 0.334 | -1.434 | 14 |
| xstock_perp_ticker_snap | 2.215 | 3.636 | +1.421 | 18 |
| xstock_spot_ohlc_1m | 13.659 | 4.093 | -9.566 | 14 |
| xstock_spot_ticker_snap | 19.747 | 18.135 | -1.612 | 46 |

All eight named October monthly children in §1.8 are present in the December pre-sweep inventory. In its listed order their current bytes are 6,654,566,400, 6,533,939,200, 3,146,555,392, 2,135,810,048, 1,974,263,808, 1,665,654,784, 380,223,488 and 178,659,328. Historical child sizes are rounded in the source. Other historical leaves have no named baseline to difference. The approximate 12.614 GiB difference between direct DB size and enumerated leaves uses two read instants and is not an attributed nonpartitioned total.

The 20.906 GiB policy control is the historical 18-child eligibility sum. P8 proved 14,830,919,680 bytes (13.812 GiB) for its 14 production drops after the separate proof stages. Assign those confirmed bar-retention drops only to this batch. The six B-DB-SIZE-RELIEF parents remain separate. Their exact post-drop comparison is scheduled for Dec 2 in that batch, and their net catalog changes above are not proof of bytes freed by its cutover. The direct logical-size observation is 54.31% of the 200 GiB instrument bound and 58.32% of the 186.26 GiB alternate bound. Neither measures provider billing. The exact former 65% threshold alert c0a0b00d was already resolved on Nov 11 and needs no transition.

The exact f8188c60 prompt is an event-wait reminder, last read active and unacknowledged. Its required closure proof is the recorded and pushed P9 measurement, November series, comparison and separately attributed retention evidence. The Dec 1 B75 terminal remains an independent follow-through: run 361cb843 confirmed starting at 02:15:03.219 UTC, with xStock spot, xStock perp and crypto spot ticker partition drops reported by 02:46 UTC. It had not printed DONE at 02:50 UTC. Inspect its natural terminal and any needed manifest-backed evidence at the next safe read while retaining the separate Dec 2 comparison.

At 02:55:42 UTC the exact run still had live workers and no terminal. It had advanced to four ticker partition drops and was processing the xstock_spot_ohlc_1m October child, which had 2,135,810,048 bytes at the pre-sweep catalog timestamp. That is a processing record, not a confirmed bar drop. Next terminal recheck at natural completion or the 03:12 UTC return after P10.

### Dec 1 P9 reminder and B75 terminal catch-up

Reminder `f8188c60-c0db-4fc2-a316-b6a4c8e59d68` was resolved by `codex-infra` at 02:59:56.467 UTC using the pushed P9 evidence at `9f13e4af4cf6b3c65292fc65b2013b33ec7c8a11`. Exact CI `46565229025` passed all four jobs. The sweep follow-through stays open.

At 03:49:40.633 UTC run `361cb843-f748-417b-9f86-1b525bdb948f` still had workers 4056963 and 4056974 live, and 29 matching log records. It was processing the October `signal_eval_provenance` partition. Among the preceding drop records were `pair_scan_archive/2026-10` (31 slices and 6,533,939,200 bytes), `exit_decision_archive/2026-10` (13,443,072 bytes), and `macro_feed_archive/2026-10` (21,225,472 bytes). At 03:52:14.287 UTC the run still lacked DONE, with the three prior daily DONE records as controls. These are sweep log results and provide no refreshed direct database-size measurement. OLD/PM receipt `1577170510276464741`. Recheck natural terminal or with the 04:12 UTC P10 return. Keep the Dec 2 size-relief comparison separate.

The distinct pool warning `e6796741-1f83-47d1-83a7-6a657ba7c1a7` auto-resolved at 03:07:30.906 UTC under the database pool monitor. The xStock writer warning `295b3955-a70e-473b-8f2f-378143bfea6b` remains active with ANALYST and OLD. Neither finding changes the recovery holds.

### Dec 1 B75 terminal and pre-sweep attribution

At 04:06:30.547766 UTC the active log showed DONE for exact run `361cb843-f748-417b-9f86-1b525bdb948f`. The same workers were no longer present at 04:06:26.284490 UTC. The sweep examined 14 candidate partitions and recorded 14 drops, no failed or held partitions, 23,788,199,936 hot bytes freed (22.154488 GiB), and 2,888,123,428 warm bytes written (2.689775 GiB). The terminal duration was 6,661,914 ms from the 02:15:03.219 UTC start. It separately reported 148,764 plain rows and 13 snapshot rows deleted, with zero failures for each.

At 04:06:42.339028 UTC a read of the 14 child drop records reproduced both byte totals. A key join on parent and exact child to the pinned 02:05:43 UTC P9 inventory matched exactly one row and the recorded hot bytes for each of the 14 children.

| Group | Children | Hot bytes in drop records | Warm bytes in drop records |
| --- | ---: | ---: | ---: |
| Ticker snapshots | 4 | 5,492,162,560 | 738,097,035 |
| One-minute bars | 4 | 4,077,019,136 | 556,227,039 |
| Revision events | 1 | 745,472 | 66,373 |
| Other archive parents | 5 | 14,218,272,768 | 1,593,732,981 |
| Total | 14 | 23,788,199,936 | 2,888,123,428 |

The bar group comprises the October xStock spot, xStock perp and crypto spot monthly children and the Oct 31 crypto perp day. The logged warm bytes are attributed to the sweep; independent manifest verification and any fresh direct database-size read remain separate. Keep the Dec 2 B-DB-SIZE-RELIEF comparison distinct. OLD/PM receipt `1577174199066431489`.

### Dec 1 manifest verification and fresh direct size read (Infra Claude)

This section supplies the two reads the previous section left separate. The manifest read, the census, the first controls and the size read ran in one governed `dt-sql` session (read-only reader, staging) that began at `2026-12-01 10:07:48.287919 UTC`. The exact-name absence check and the second size read were a separate read about 10 seconds later.

**Object and population.** The manifests are every `data_archive_manifest` row whose `hot_partition_dropped_at` falls inside run `361cb843-f748-417b-9f86-1b525bdb948f`, from its 02:15:03 UTC start to its 04:06:31 UTC DONE. Each row was left-joined to `data_archive_exact_evidence` on `manifest_id`.

| Manifest group | Rows | Compressed bytes | Rows archived |
| --- | ---: | ---: | ---: |
| The 14 dropped children (12 single rows, plus 31 daily rows each for `pair_scan_archive` and `signal_eval_provenance` October) | 74 | 2,888,123,428 | 55,079,633 |
| Disk-file archives (`data_aggregates`, its 24 hourly files, `phase15b_dbs_telemetry`, its consumer sites, `vts_eval_history`) | 28 | 16,808,577 | 574,459 |
| xStock 15-minute and 60-minute snapshot rows | 2 | 1,073 | 13 |
| **Total** | **104** | **2,904,933,078** | **55,654,105** |

- **All 104 are verified.** All 104 have an evidence row. In all 104 the source, exported and downloaded row counts equal the manifest row count, and the object checksum equals the manifest checksum. All 104 are `warm / active / source-count-matched`.
- **The warm bytes reconcile exactly.** The 74 child manifests total 2,888,123,428 compressed bytes, the same figure as the sweep's logged warm bytes. The 2 snapshot manifests hold 13 rows, matching the sweep's 13 snapshot rows deleted.
- **The hot bytes do not reconcile at manifest level, and the reason is known.** The 62 daily manifests for `pair_scan_archive` and `signal_eval_provenance` record an original partition size of 0. The other 12 children record 10,599,694,336 bytes. The child drop records already reproduced the full 23,788,199,936 (previous section). The remaining 13,188,505,600 bytes are the two monthly parents' hot bytes. The log gives 6,533,939,200 of that for `pair_scan_archive`, so `signal_eval_provenance` accounts for 6,654,566,400. That last figure is derived by subtraction, not read.

**Hot children absent, with controls.** None of the 14 dropped child tables still exists. The check resolves each name in the catalog, so a control is needed to show that a name built that way finds a table that is present.
- The three October one-minute bar children (xStock spot, xStock perp, crypto spot) were checked in the manifest read. Their November siblings were present, along with `pair_scan_archive` and `signal_eval_provenance` for November: 5 of 5.
- The other 11 children were checked by exact name in a second read. All 11 were absent, and 9 of 9 next-period neighbours were present.

The 30 disk-file and snapshot manifests carry no partition, so no catalog check applies to them.

**Whole-table census (warm vs cold).** This covers every manifest row, not only Dec 1.

| Tier / state / basis | Rows | Compressed bytes | Newest created |
| --- | ---: | ---: | --- |
| cold / active / unverified-legacy | 4 | 117,461,261 | 2026-07-08 |
| warm / active / gate-deployed-unrecorded | 4 | 339,455,041 | 2026-10-17 |
| warm / active / source-count-matched | 6,512 | 25,348,876,475 | 2026-12-01 04:06:03 |
| warm / active / unverified-legacy | 561 | 41,002,833,365 | 2026-10-16 |
| warm / migrated / unverified-legacy | 3 | 17,591,100 | 2026-05-06 |

Nothing has moved to cold since July 8. Dec 1 added only `source-count-matched` warm rows.

**Fresh direct size read.** `pg_database_size` returned **93,923,699,859 bytes (87.473262 GiB)** at `10:07:48.484716 UTC`. A second read 10 seconds later returned 93,923,863,699. Against the P9 pre-sweep reading of 116,629,998,739 bytes at `02:05:03.384478 UTC`, the database is **22,706,298,880 bytes (21.146889 GiB) smaller**.
That is 1,081,901,056 bytes less than the 23,788,199,936 the sweep freed. ⚠️ **The gap is unattributed.** The two readings are eight hours apart, and the database kept growing between them. Ten seconds alone showed 163,840 bytes of growth. Nothing here separates sweep effect from growth.

The Dec 2 B-DB-SIZE-RELIEF comparison stays separate: this reading is not its baseline and is not its result.

**What this establishes.** For the Dec 1 sweep: 14 of 14 drops, 104 of 104 manifests verified, the warm bytes reconciled exactly, the dropped tables gone with controls, and the database 21.15 GiB smaller eight hours later. Peak-headroom (P9) evidence is complete for Step 9.
Still open:
- the Step 10 governance items (the b70 crontab comment and the System Manual bar rows);
- flipping the `GOVERNANCE_EXCEPTIONS` row;
- after that push, resolving `21cacc38` and `b178ed3d`.

`NOT RE-READ:` the absence claim for the 14 children and the hot-byte residual split have not had a fresh reader; both go to the reviewer as they stand. The query text is in the commit body.

## Step 10 — governance and the OBJ-1 floor attribution (Infra Claude, 2026-12-01)

### OBJ-1 — floor growth, attributed by family

Langston's Step 2(a) ruling held the months-of-headroom figure until the floor growth was attributed. This is that attribution.

**Object and population.** The "floor" is the database size less the 15 partitioned families the Nov 7 baseline listed (pre-audit line 93). Both endpoints use `pg_database_size` and per-family leaf sums (`pg_inherits`, two levels, `pg_total_relation_size`) read in one statement, so each pair shares an instant.
- **Nov 7 06:59Z (pre-audit baseline):** 135.532 GiB database, 124.257 GiB in the 15 families, residual **11.275 GiB**. The family figures are the baseline's rounded per-table values (±~0.008 GiB on the residual).
- **Dec 1 10:28:58Z (governed `dt-sql` read):** 93,968,723,091 B database, 80,397,090,816 B in the same 15 families, residual **13,571,632,275 B (12.6396 GiB)**.

| Family | Nov 7 (GiB) | Dec 1 (GiB) | Change |
|---|---:|---:|---:|
| signal_eval_archive | 39.535 | 19.524 | −20.011 |
| xstock_spot_ticker_snap | 19.747 | 18.242 | −1.505 |
| crypto_perp_ticker_snap | 10.407 | 10.385 | −0.022 |
| xstock_bar_revision_event | 4.822 | 3.692 | −1.130 |
| crypto_perp_ohlc_1m | 3.082 | 3.160 | +0.078 |
| xstock_spot_ohlc_1m | 13.659 | 2.114 | −11.545 |
| crypto_spot_ohlc_1m | 10.005 | 1.559 | −8.446 |
| signal_eval_provenance | 7.551 | 5.432 | −2.119 |
| pair_scan_archive | 7.290 | 5.135 | −2.155 |
| crypto_spot_ticker_snap | 3.402 | 2.882 | −0.520 |
| xstock_perp_ticker_snap | 2.215 | 1.818 | −0.397 |
| xstock_perp_ohlc_1m | 1.768 | 0.170 | −1.598 |
| switch_on_shadow_evidence | 0.733 | 0.727 | −0.006 |
| macro_feed_archive | 0.024 | 0.019 | −0.005 |
| exit_decision_archive | 0.017 | 0.015 | −0.002 |

- ~~**Every fixed-window family held flat or shrank.** Only `crypto_perp_ohlc_1m` rose (+0.078 GiB). A 16th family, `xstock_bar_aggregate_revision` (3.1 MB), was not in the Nov 7 list and sits in neither sum.~~ **Corrected at Step 11 (Langston fixes 3 and 5):** that sentence mixed two populations — only five families had an unchanged window (largest move 0.078 GiB), and two xStock families are not attributed to a window change; and `xstock_bar_aggregate_revision` sits IN the Dec 1 residual, since the sum is the 15 Nov 7 families. Completion report §2.3–2.4.
- **The growing component is the non-partitioned residual:** +1.3646 GiB over 24.146 days, about **1.720 GiB a month**. All 209 non-partitioned public tables total 13,514,350,592 B at Dec 1. The largest: `xstock_qd_probe_history` 3,677,421,568; `context_bridge_log` 3,632,865,280; `rtb_shadow_pool_members` 1,366,827,008; `amr_decision_ledger` 1,051,320,320. Nov 7 has no per-table read of the residual, so attribution *within* it is Dec 1-only.

**Months of headroom (OBJ-1 formula, scope lines 52-60):** (cap − predicted peak) ÷ net monthly floor growth, with the measured Dec 1 peak 108.620151 GiB as the peak input.
- Against **200 GiB** (`plan_cap_mb = 204800`): (200 − 108.620) ÷ 1.720 ≈ **53.1 months**.
- Against **186.26 GiB** (decimal reading of the plan): (186.26 − 108.620) ÷ 1.720 ≈ **45.1 months**.

**Caveats, stated:**
1. **One interval of 24 days, not a rolling window** (`CLAUDE.md` rule 13). Not decision-grade until repeated.
2. The Nov 7 residual is built from rounded per-table figures.
3. The Dec 1 endpoint is after the sweep, but the residual is untouched by the drops: the P9-instant gap between database and families was 12.614 GiB; at 10:28:58Z it is 12.640 GiB.
4. Bloat is included on both sides.
5. The peak sits outside the pre-registered 139–151 GiB with-flip range. B-DB-SIZE-RELIEF's separate `signal_eval_archive` drop explains part of that; that comparison is its batch's, on Dec 2, and is not made here.

`NOT RE-READ:` the residual figures, the monthly growth and both months figures have not had a fresh reader. They go to Langston for his ruling on whether they discharge the held figure.

### Other Step 10 items

- **The b70 crontab comment:** already done by B-DISK-FILE-TIERING at its Step 10 on 2026-11-22. Recorded here as done by that batch; nothing changed by this one.
- **The live setting:** `data_lifecycle` re-read 30/30/30 for the three bar families at 2026-12-01 10:25:28Z (`updated_by` "B-DISK-HEADROOM OBJ-4", unchanged since 2026-11-11 08:34Z).
- **Documents updated in this commit:** `STORAGE_POLICY.md` (line 44 bar row, §2.5 entries at line 199), `SYSTEM_MANUAL.md` (the bar row under "Per-table hot retention"), `BATCH_CATALOG.md`, `PHASE_HISTORY.md`, `CHANGES_AND_FIXES.md` (FIX-2026-12-01-A), `SPRINT_TO_LIVE_PLAN.md` (row 6), `CC_INFRA_SESSION_TASK_LIST.md`, and this change list. `SYSTEM_IMPACT_MAP.md` is N/A: no component, feeder or consumer changed; the window is a governed value the map already points at.
- **Close order (unchanged):** Step 11 report → flip the `GOVERNANCE_EXCEPTIONS.md` declared-open row (line 44) to open-retired → push → resolve `21cacc38` and `b178ed3d` with evidence, `--by cc-infra`.

## Step 11 — close (Infra Claude, 2026-12-01)

- **Langston's ruling** (2026-12-01 10:50:06Z, Discord `1577275586005569537`): the OBJ-1 hold is DISCHARGED, `Review = Approved`, re-derived by him at 10:40:53.678081Z (database 93,993,667,731 B; 15-family sum 80,421,527,552 B; residual 13,572,140,179 B = 12.64004 GiB, +507,904 B on mine in 715 s). Not ruled on reported fact.
- **His five fixes, all folded in** (report §2): (1) a band, not a point — ≈40–53 months vs 200 GiB, ≈34–45 vs 186.26; (2) the four largest residual terms named as outside steady state; (3) the steady-state population split from the window-moved one, with the two xStock families given a named, unproven calendar cause; (4) the peak miss recorded as the OBJ-1 finding, split deferred to B-DB-SIZE-RELIEF; (5) 15 families, not 16.
- **Second interval:** one line added to `SPRINT_TO_LIVE_PLAN.md` row 7 (the Jan 1 peak).
- **Report:** `Batch Completion/B_DISK_HEADROOM_COMPLETION_REPORT.md`. `GOVERNANCE_EXCEPTIONS.md` row retired. Alerts `21cacc38` and `b178ed3d` resolved after this push with its sha.
