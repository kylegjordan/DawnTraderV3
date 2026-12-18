# B-XSTOCK-VOLUME-CARRY — P1 bounded read sheet

**#1268 / KD-148 / row 19a · Step 2 · draft for INFRA confirmation · 2026-12-18.** This is an offline proposal. It reserves no staging time and authorizes no commands. Basis: Coltrane 16:20:56Z at `05dd95008`, amendment A2 `4389277bd` (CI `50337625266`, all four jobs green), coordination `1583517593212428479`. Return on affirmative INFRA disposition for this exact sheet, fresh PM and affected-owner checks, and exact published window protection. Replay Step 6 and the dated DB Size Relief returns keep priority.

## 1. Owner conditions

| Owner evidence | Disposition for this sheet |
| --- | --- |
| ANALYST `1583535619534229595` | Scoped compatibility CLEAR. #707 capture, flush and retention take precedence. Shared `8bc0e6f90` protects the proposed span. ANALYST records the Dec 16 start missed and therefore no incumbent Dec 21 grading or Dec 26 verdict. Carry the protection and recheck actual #707 state with ANALYST and INFRA before the slot. |
| NEW `1583535958018498723` | Planning CLEAR. Entry Gate D still held at the read and no slot booked. Latest observed build `bf656884c` / restart 730 is context, never the Dec 21 pin. A compatible pre-window deployment needs a fresh verified warm baseline. A protected Entry Gate or Replay staging action takes precedence. |
| INFRA `1583535715394789417` | HOLD on booking/evidence. Confirm log route and read budget, one `dt-sql` statement at a time as `dt_reader`, exact retained paper trade and B74 manifest projections, pool and competing jobs. INFRA described a graded overlap. Preserve #707 protection under either description and obtain the joint current status. |
| PM reply to `1583517593212428479` | Candidate only. Return for a fresh window decision before registration. |
| OLD | Dec 21 has no DB Size Relief checkpoint. Preserve Dec 30 and Dec 31 and later dated returns. Replay Step 6 still needs Entry Gate parent close, exact shared aggregate and a permitted PM slot. |

## 2. Timing and execution envelope

All times UTC on **2026-12-21**, candidate only. Before **14:25** the approved Step 2 register must carry `until_event` through the readout, `expected_by=21:30`, `review_by=2026-12-22T12:00:00Z`. No hold on someone else's staging may be created by this proposal.

- **14:25–14:30 preflight/start pin.** OLD and INFRA verify the reader is available and the fresh pool check passes. Validate no competing capture/flush/retention, approved staging transitions, P10 hourly reads, row 19b reviewer return or separately cleared 19c operation. Record UTC/build/boot/policy and stdout cursor described below. Take one approved settings projection here only if allowed and the live effective-settings witness is available.
- **[14:30:00,21:00:00) cohort.** Paper xStock spot and crypto spot over the same interpretation of UTC. Passive existing sources only. No polling, study workload or commands during the cohort. Leave existing hourly rotations and jobs alone.
- **21:00–21:05 end pin.** Repeat the pool/non-interference and boot/settings check and record the stdout endpoint. Check the actual hourly rotation completion. Offset/anchor pins before and after a moving log must agree on the content being captured. If rotation, flush or another priority operation overruns the boundary, hold the affected read and keep partial evidence. Under separately confirmed config authority, repeat the same settings projection by 21:05.
- **21:15–21:30 readout.** After the 21:12 P10 owner read has actually returned and INFRA gives a fresh green resource check, run the stdout projection followed by serial database reads. S1→S2→S3 order below. Use `dt-sql --status` and the existing pool observation, avoiding an extra connection for the status check. Require zero waiting callers at the latest pool sample, no current timeouts/sustained waits or competing database/IO operation, and each affected owner to confirm no overlap. If those conditions cannot be established, defer. Proposed deadlines: log projection ends by 21:21, database reads start by 21:22, no new statement after 21:24, final sanitized receipt by 21:30. Treat these as ceilings, never as capacity reservations.

**Database budget:** one serial `dt-sql --csv` call per SELECT from the authorized staging shell, SQL on stdin, guarded `dt_reader` only. S1 is one call (max 256 unique position/trade pairs), S2 one call (257-row sentinel), S3 one call (103-row sentinel). Optional S0 at each pin is one call only under explicit owner approval. Total maximum five statements for the slot, three absent S0. Proposed per-call success budget 20 seconds including connection, no repeated calls. Rely on embedded verified TLS and the installed server-side 60-second SQL timeout. Do not forcibly terminate a running `dt-sql` call to enforce the proposed budget, since that can put the reader in ambiguous lock. On over-budget, refusal, lock, busy signal, failed query, rising pool queue or a competing owner operation, issue no further query. Close/defer with the observed reason. INFRA owns any recovery from a reader lock. No statement reaches an archive object, external venue or raw price/outcome data.

**Pool witness:** at each preflight/end/readout entry, inspect the latest two same-boot complete `[B-DB-POOL-GUARD][POOL_MINUTE_V2] pool=dawntrader_main` flushes from the admitted stdout tail or an already approved owner receipt. Each must be within the preceding three minutes with `waiting=0`, `acquire_timeouts=0` and no contention finding from INFRA. A missing/stale flush or ambiguous status holds the read. The reader's own BUSY/LOCKED verdict is final for this attempt.

## 3. Serving identity and log evidence

**Boundary identity.** At both pins, use the existing staging OS/read-only route as `deploy`. Record host kernel boot ID from `/proc/sys/kernel/random/boot_id`, filtered `pm2 jlist` for exactly one `dawntrader` (name, pid, status, `pm_uptime`, `restart_time` only), and the serving build from the existing verified deploy witness: `/home/deploy/dawntrader/dist/BUILD_SHA` plus dated `/home/deploy/dawntrader-deploy.record`. Corroborate that process against the deployed SHA and restart, cross-check `/home/deploy/.pm2/pm2.log` and the app clone reflog for the interval through readout. Collect only selected fields and matching time span. A build file, status line or empty event slice alone cannot prove the binding. Record ACTIVE paper mode and prove the same effective warmed settings at both ends with an independently authorized, same-process settings witness and bounded change history. The repo boot marker `[B72][INIT_OK]` establishes warmup reach only. Optional S0 supplies a stored-row digest and update stamps, not a loaded-cache witness. If no approved warm witness/config continuity exists, hold the decision-grade P1 slot and return for a separately reviewed method. Do not read an environment or return `pm2 jlist` raw. No auth, new endpoint, setting change, restart or reload is in scope.

**Source.** `ecosystem.config.cjs` fixes PM2 stdout to `/var/log/dawntrader/out.log` and the timestamp prefix to `YYYY-MM-DD HH:mm:ss Z`. Under the existing authorized log read as `deploy`, name only this active path and `/var/log/dawntrader/out__2026-12-21_*.log[.gz]` from the directory inventory. Include the same-day predecessor even if its name implies earlier contents. Re-select by the line's content UTC. If the read moves to the next UTC date or requires an older unlisted slice, stop for a replacement authorization. Keep one version per basename and use a plain/compressed transition only if its decompressed content is verified as the same slice. Confirm the installed rule against `comms-infra/staging/logrotate-dawntrader-app.conf` and the hourly timer. Up to seven days/60 rotations is a nominal limit. Copytruncate and same-inode shrink can lose a tail.

**Projection and limits.** One read at a time, low-priority I/O (`nice -n 10`, idle I/O priority if applicable), no server-side temporary copy, no broad diagnostic dump. Pin stdout device/inode/size and stable complete-line fingerprints with a 1 MiB maximum tail at each boundary, before/after any read. Record existing rotation service status and successful rotate times from 14:25 through the actual readout, then confirm file list/head/tail against those events. At readout, stream only the source spans needed for the start and end anchors and all intervening content; maximum eight content slices and 1.5 GiB total decoded bytes, delay between chunks to cap throughput at 8 MiB/s, maximum 240 seconds or 21:21, whichever comes first. If a necessary byte range, decompressed length, file list, identity, parse or limit check fails, mark the span unknown and stop. No privilege expansion, new log consumer or periodic polling. INFRA must confirm the cap is acceptable and feasible before a read; a smaller cap is allowed only if same coverage is demonstrable.

- For cohort membership, first match prefix `^([0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}) ([+-][0-9]{2}:[0-9]{2}) `, normalize the offset to UTC, and full-match the remaining complete line to the receipt selector below. The writer emits the receipt after successful creation and the dedup loser returns before it. This receipt is multi-mode. S1 must corroborate mode/class/original trade ID. Parse no raw symbols from unrelated messages. The exact marker with malformed fields or a boundary parse error is unknown, not silently dropped.

```text
\[AJ10\.3\]\[OPEN_POSITION_OK\] positionId=(?<position>[0-9A-Fa-f]{8}(?:-[0-9A-Fa-f]{4}){3}-[0-9A-Fa-f]{12}) \| symbol=(?<symbol>[A-Za-z0-9._:/-]{1,48}) \| tradeId=(?<trade>[0-9A-Fa-f]{8}(?:-[0-9A-Fa-f]{4}){3}-[0-9A-Fa-f]{12})(?: \| makerAuditVersion=1 \| makerAuditRole=pending_maker \| mode=paper \| assetClass=(?<class>crypto_spot|xstock_spot) \| makerPlacedAtMs=(?<placed>[0-9]{13}|unknown))?
```

- Retain only UTC, file ordinal and digest, position/trade IDs, symbol and the positive creation-time maker fields. Capture competing markers `[DUP-OPEN-RACE]` (count only, outside denominator), `[#1073][MAKER_PLACEMENT_AUDIT_MISSING]` / `[...AUDIT_FAILED]` (keyed coverage warnings), and aggregate `[B8.2][divergence]` and settings stale/failure markers only for diagnostic context. A branch log with no position ID cannot supply a P1 numerator. Pending-at-read and `chosen_entry_mode` alone are not creation-time classification.
- Compare preflight/end anchors, file identity, expected rotation events and the first/last parsed content UTC of every slice. Reject a missing slice, unmatched boundary fingerprint, ambiguous duplicate (keep both provenance records), corrupt gzip, a midread shrink, or a discontinuity. S2 is an independent list of possible create rows including orphans. Compare it to every joined receipt and explicitly record expected exclusions and unmatched IDs. A time-contiguous stream plus S2 cannot by itself prove a copytruncate loss was impossible. Unless an independent same-population creation witness covers the affected boundary, mark any unresolved rotation exposure as a coverage gap and withhold a whole-cohort or zero claim. The candidate may return partial, reconciled denominators with named gaps if authorized. No expanded scan to repair a gap.
- Known positive and removed-receipt controls follow A2: run the same join instrument on an independently known calculation outside the counted cohort in the approved boundary buffers [14:25,14:30) or [21:00,21:05), and remove one source receipt in a local test copy. Both per-open outcome attribution and the removed receipt remaining unknown are required. If neither buffer contains a known positive or the present build cannot join an evaluator outcome, preserve the successful-creation result separately and present a paper-only diagnostic proposal for Coltrane. No extra lookback without its own approval. Raw rows stay within the approved private evidence sink. Git and Discord receive sanitized row counts, file digests, cutoff, class/placement totals, gaps and control outcomes only.

## 4. Exact queries for approval

Instances must be captured in the approved read window. Commands below are read-sheet proposals. No added joins, lookbacks, second batches or settings retrieval by another credential without reviewed scope. One approved SELECT per call.

### S0 · Optional persisted settings check, only after separate permission and positive runtime witness

Run the same literal SELECT once per boundary. Resolve candidates locally by the deployed resolver precedence (module constants code `:409–444`) and hash canonical sorted effective values and row timestamps. A missing, conflicting, stale, unwitnessed or changed effective value holds P1. This is a stored corroboration of the exact four friction knobs and paper floor, never proof of a warm process or historical constancy by itself. INFRA must approve this projection or name an equivalent authorized receipt before any use.

```sql
SELECT jsonb_build_object(
  'friction', (
    SELECT jsonb_agg(to_jsonb(k) ORDER BY k.exchange, k.asset_class, k.constant_name)
    FROM (
      SELECT exchange, asset_class, constant_name, value, updated_at
      FROM public.module_constants
      WHERE module_name = 'friction_divergence'
        AND exchange IN ('kraken', '*') AND asset_class IN ('crypto_spot', 'xstock_spot', '*')
        AND strategy = '*' AND regime = '*'
        AND constant_name IN ('max_divergence_bps', 'min_notional_delta_max', 'min_reanchor_interval_ms', 'impact_k')
    ) AS k
  ),
  'paper_floor', (
    SELECT jsonb_agg(to_jsonb(g) ORDER BY g.id)
    FROM (
      SELECT id, low_price_min_position_notional, last_updated
      FROM public.guardrails_v2
      WHERE mode = 'paper'
      ORDER BY id
      LIMIT 2
    ) AS g
  )
) AS stored_check;
```

Expect a bounded list of at most 24 knob candidates and exactly one paper floor. Any missing required resolution or a second floor row fails the check. The warmed xStock quote limit is held for the P4 work and is outside this P1 projection.

### S1 · Retained paper placement/closed-trade projection

Replace the single JSON `[]` literal only. Assemble at most 256 distinct pairs prior to login from the exact parsed receipts, with both IDs validating as UUID-shaped ASCII strings. Permit one pre-approved outside-cohort control within the cap. No substitution of arbitrary SQL, symbols or paths. Sort and deduplicate validated pairs; retain duplicate and conflict dispositions separately. If input is empty, do not call S1. If oversized or malformed, stop and preserve coverage unknown. Joins are on the two indexed primary keys, not a search inside the full JSON column.

```sql
WITH keys AS (
  SELECT position_id, trade_id
  FROM jsonb_to_recordset('[]'::jsonb) AS k(position_id varchar, trade_id varchar)
)
SELECT k.position_id, k.trade_id,
       p.id IS NOT NULL AS position_found,
       p.asset_class AS position_class, p.symbol AS position_symbol,
       p.opened_at AS position_opened_at, p.metadata->>'tradeId' AS position_trade_id,
       t.id IS NOT NULL AS trade_found,
       t.asset_class AS trade_class, t.symbol AS trade_symbol, t.opened_at AS trade_opened_at,
       t.record_restored_from_position AS restored,
       t.metadata->'paperMakerPlacement'->>'version' AS placement_version,
       t.metadata->'paperMakerPlacement'->>'tradeId' AS placement_trade_id,
       t.metadata->'paperMakerPlacement'->>'positionId' AS placement_position_id,
       t.metadata->'paperMakerPlacement'->>'mode' AS placement_mode,
       t.metadata->'paperMakerPlacement'->>'assetClass' AS placement_class,
       t.metadata->'paperMakerPlacement'->>'makerPlacedAtMs' AS placement_utc_ms
FROM keys AS k
LEFT JOIN public.active_open_positions AS p
  ON p.id = k.position_id AND p.mode = 'paper' AND p.asset_class IN ('xstock_spot', 'crypto_spot')
LEFT JOIN public.closed_trades AS t
  ON t.id = k.trade_id AND t.mode = 'paper' AND t.asset_class IN ('xstock_spot', 'crypto_spot')
ORDER BY k.position_id, k.trade_id;
```

Classify pending-maker through the creation receipt or a matching original placement stamp. When the exact pinned writer guarantees a pending paper spot placement always has the maker suffix, a well-formed suffix-free receipt that joins to original paper spot creation can classify immediate. A truncated/malformed line or conflicting stamp stays unknown. Close or later fill does not reclassify. Never backfill missing volume or infer an evaluator result.

### S2 · Indexed reverse census for lost-tail check

`opened_at` is a trade-record time and may precede the successful position receipt. Use a five-minute lead-in only for discovery. Compare by original ID and report early/orphan/restore separately. This list cannot independently prove every position creation. Cap 256 admitted comparison rows. The 257th row is an incomplete-coverage sentinel, never an invitation to page.

```sql
SELECT id, opened_at, asset_class, symbol, record_restored_from_position,
       metadata->'paperMakerPlacement'->>'positionId' AS placement_position_id
FROM public.closed_trades
WHERE opened_at >= TIMESTAMPTZ '2026-12-21 14:25:00+00'
  AND opened_at <  TIMESTAMPTZ '2026-12-21 21:00:00+00'
  AND mode = 'paper' AND asset_class IN ('crypto_spot', 'xstock_spot')
ORDER BY opened_at
LIMIT 257;
```

### S3 · Allowlisted B74 manifest metadata

Inventory one source, 51 UTC calendar dates from Nov 1 through Dec 21, warm/cold tiers only. Use source and normalized daily labels from `sweep-slicing.ts:97–114` on the index `(source_table, partition_label, tier)`. Verify the date fields in each returned manifest; duplicate tiers are copies to describe, not extra source sessions. An empty successful query establishes only no matching manifest rows when its source/label positive control is confirmed. No hot-table scan, object locator, download, hash of object payload, quotes or labels. The manifest's verification clock does not supply quote availability at decision time.

```sql
SELECT partition_label, tier, state, date_range_start, date_range_end,
       row_count, archive_schema_version, completeness_basis, created_at, verified_at,
       hot_partition_dropped_at, checksum_algo, checksum
FROM public.data_archive_manifest
WHERE source_table = 'xstock_spot_ticker_snap'
  AND partition_label >= '2026-11-01' AND partition_label < '2026-12-22'
  AND tier IN ('warm', 'cold')
ORDER BY partition_label, tier
LIMIT 103;
```

A 103rd row or incompatible partition label stops interpretation. Dec 21 hot coverage is not expected to appear here under the 30-day B74 policy. Date coverage, retention and checksums from S3 remain manifest metadata only. For the later ceiling decision, absent independent availability or sized-book evidence means a separately reviewed `NO RESULT`.

## 5. Requested INFRA confirmation and return

Please rule on exact log access/bounds and filesystem I/O, S1–S3 primary-key/time/source selectors and serial budget, whether S0 and an already-authorized same-process settings witness can be used, the positive controls, and the P10/#707/19b/19c non-interference conditions. Name any remaining slot or resource gap. OLD will recheck with ANALYST, NEW and PM on the exact candidate before any registration. If any gate fails, retain the first compatible full core session as a new candidate. Nothing here changes staging or the existing observation and deployment holds.
