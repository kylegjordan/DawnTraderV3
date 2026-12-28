# B-XSTOCK-VOLUME-CARRY — P1 bounded read sheet

**#1268 / KD-148 / row 19a · Step 2 · planning compatible, booking and evidence HOLD · 2026-12-18.** Coltrane 16:20:56Z at `05dd95008`, A2 `4389277bd` (CI `50337625266`, 4/4) and INFRA `1583550730143273091` on exact `6d35c0417ba0c3a62cf1db38d0f29e87cb70459e` (CI `50351010885`, 4/4). Dec 21 is unreserved. Return with an authorized same-process witness or separately reviewed limited diagnostic, then recheck scope, capacity, owners and PM before registration. Replay Step 6 and the dated DB Size Relief returns keep priority.

## 1. Owner conditions

| Owner evidence | Disposition for this sheet |
| --- | --- |
| ANALYST `1583535619534229595` | Scoped compatibility CLEAR. #707 capture, flush and retention take precedence. Shared `8bc0e6f90` protects the proposed span. ANALYST records the Dec 16 start missed and therefore no incumbent Dec 21 grading or Dec 26 verdict. Carry the protection and recheck actual #707 state with ANALYST and INFRA before the slot. |
| NEW `1583535958018498723` | Planning CLEAR. Entry Gate D still held at the read and no slot booked. Latest observed build `bf656884c` / restart 730 is context, never the Dec 21 pin. A compatible pre-window deployment needs a fresh verified warm baseline. A protected Entry Gate or Replay staging action takes precedence. |
| INFRA `1583550730143273091` | Planning compatible for the bounded retained-log scope and serial S1–S3 only. Keep the caps, controls and fail-closed rotation handling. Booking, execution and decision-grade evidence remain HOLD. Bind effective settings and their history to the running instance, with the separate evaluator/receipt positive. S0 stays excluded. |
| PM reply to `1583517593212428479` | Candidate only. Return for a fresh window decision before registration. |
| OLD | Dec 21 has no DB Size Relief checkpoint. Preserve Dec 30 and Dec 31 and later dated returns. Replay Step 6 still needs Entry Gate parent close, exact shared aggregate and a permitted PM slot. |

## 2. Timing and execution envelope

All times UTC on **2026-12-21**, candidate only. Before **14:25** the approved Step 2 register must carry `until_event` through the readout, `expected_by=21:30`, `review_by=2026-12-22T12:00:00Z`. No hold on someone else's staging may be created by this proposal.

- **14:25–14:30 preflight/start pin.** OLD and INFRA verify the reader is available and the fresh pool check passes. Validate no competing capture/flush/retention, approved staging transitions, P10 hourly reads, row 19b reviewer return or separately cleared 19c operation. Record UTC/build/boot/policy, the approved effective-settings witness and stdout cursor described below.
- **[14:30:00,21:00:00) cohort.** Paper xStock spot and crypto spot over the same interpretation of UTC. Passive existing sources only. No polling, study workload or commands during the cohort. Leave existing hourly rotations and jobs alone.
- **21:00–21:05 end pin.** Repeat the pool/non-interference and boot/settings check and record the stdout endpoint. Check the actual hourly rotation completion. Offset/anchor pins before and after a moving log must agree on the content being captured. If rotation, flush or another priority operation overruns the boundary, hold the affected read and keep partial evidence.
- **21:15–21:30 readout.** After the 21:12 P10 owner read has actually returned and INFRA gives a fresh green resource check, run the stdout projection followed by serial database reads. S1→S2→S3 order below. Use `dt-sql --status` and the existing pool observation, avoiding an extra connection for the status check. Require zero waiting callers at the latest pool sample, no current timeouts/sustained waits or competing database/IO operation, and each affected owner to confirm no overlap. If those conditions cannot be established, defer. Proposed deadlines: log projection ends by 21:21, database reads start by 21:22, no new statement after 21:24, final sanitized receipt by 21:30. Treat these as ceilings, never as capacity reservations.

**Database budget:** one serial `dt-sql --csv` call per SELECT from the authorized staging shell, SQL on stdin, guarded `dt_reader` only. Maximum three statements. S1 is one call (max 256 unique position/trade pairs), S2 one call (257-row sentinel), S3 one call (103-row sentinel). Proposed per-call success budget 20 seconds including connection, no repeated calls. Rely on embedded verified TLS and the installed server-side 60-second SQL timeout. An over-budget running query stays under its existing timeout to avoid an ambiguous reader lock. On over-budget, refusal, lock, busy signal, failed query, rising pool queue or a competing owner operation, stop issuing queries. Close/defer with the observed reason. INFRA owns any recovery from a reader lock. S1–S3 project trade/placement and archive metadata only.

**Pool witness:** at each preflight/end/readout entry, inspect the latest two same-boot complete `[B-DB-POOL-GUARD][POOL_MINUTE_V2] pool=dawntrader_main` flushes from the admitted stdout tail or an already approved owner receipt. Each must be within the preceding three minutes with `waiting=0`, `acquire_timeouts=0` and no contention finding from INFRA. A missing/stale flush or ambiguous status holds the read. The reader's own BUSY/LOCKED verdict is final for this attempt.

## 3. Serving identity and log evidence

**Boundary identity.** At both pins, use the existing staging OS/read-only route as `deploy`. Record host kernel boot ID from `/proc/sys/kernel/random/boot_id`, filtered `pm2 jlist` for exactly one `dawntrader` (name, pid, status, `pm_uptime`, `restart_time` only), and the serving build from the existing verified deploy witness: `/home/deploy/dawntrader/dist/BUILD_SHA` plus dated `/home/deploy/dawntrader-deploy.record`. Corroborate that process against the deployed SHA and restart, cross-check `/home/deploy/.pm2/pm2.log` and the app clone reflog for the interval through readout. Collect only selected fields and matching time span. A build file, status line or empty event slice alone cannot prove the binding. Record ACTIVE paper mode and prove the same effective warmed settings at both ends with an independently authorized, same-process settings witness and bounded change history. The repo boot marker `[B72][INIT_OK]` establishes warmup reach only. S0 stays excluded. If no approved warm witness/config continuity exists, hold the decision-grade P1 slot and return for a separately reviewed method. Use the filtered metadata only. The method is read-only.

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

### S0 · Excluded from execution scope

Retained for review history. A later proposal can seek separate permission to use this stored projection as corroboration after a positive runtime witness. The loaded values and change history still require a same-process witness.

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

## 5. INFRA planning disposition and return

INFRA's 18:25:15 UTC ruling accepts the proposed retained-log and S1–S3 selectors for planning. Bring the runtime witness or Coltrane-reviewed limited diagnostic to INFRA before any booking. #707 capture/flush/retention, authorized Entry Gate/Replay transitions and protected 19b or separately cleared 19c work take priority. Serialize after actual 21:12 P10 disposition and recheck same-boot pool, reader status, coverage and owner overlap at each boundary. OLD returns to INFRA, ANALYST, NEW and PM on the exact candidate before registration. A failed gate returns to the first compatible full core session.

## 6. Separate 15-minute paper diagnostic · INFRA planning

**Basis.** Coltrane 18:49:36 UTC in reply to `1583556150044000269` approved method and planning at exact `9b53f188f6ddd9629ac23870625350fae0412650`, CI `50361663044` 4/4. The method validation is separate from the Dec 21 retained-log and S1–S3 proposal. Both candidates are unreserved. This packet seeks INFRA feasibility and named conditions for access, capacity and custody.

- **Interval and operator.** Propose one future paper interval `[T0,T1)` with `T1=T0+15 minutes`, including a two-minute control-only opening buffer outside the counted method cohort. Pin one verified loaded build, host boot, app instance, mode and UTC/monotonic sequence. Preflight in the preceding five minutes, one floor response immediately before T0 and one immediately after T1, bounded close/readout in the five minutes after T1, subject to INFRA capacity. Preserve actual floor-response times alongside the cutoffs. The separately approved diagnostic expires at T1, leaving late or still-pending evaluations unresolved. Require an independently witnessed natural calculation from the control buffer through the same diagnostic instrument. Identify the control source at exact implementation review. An idle or incomplete buffer gives an inconclusive result. Keep #707 capture/flush/retention, P10, protected 19b, separately cleared 19c and any authorized Entry Gate/Replay action ahead of this plan. No overlap with protected or pending owner reads. INFRA and affected owners pick an actual candidate only after feasibility and separate review.
- **Passive envelope.** Observe naturally occurring paper opens using the reviewed cache-install and per-open trace, capped at 64 original position/trade pairs and 256 diagnostic records across the whole interval including controls (max 2 KiB per record, 512 KiB total, including reserved terminal/drop markers). The proposal adds no paper open, venue request, DB query, write, polling or unbounded queue to the observer. Both pins and the source read need fresh same-boot pool and no-contention checks. INFRA confirms the bounded existing-log read/rotation plan, including ambient bytes and throughput, independently of the observer's emitted-byte ceiling. A missing positive, cap breach, receipt loss, failed identity, restart or conflicting operation ends the validation. Publish only bounded proof, partial or inconclusive as applicable.
- **Two floor pins and their real cost.** Candidate route is the existing authenticated loopback `GET /api/guardrails?mode=paper`, once per pin. On the successful already-authorized bearer path, each GET ordinarily reaches one users lookup for current role and one paper guardrails lookup, sequentially on the main app pool (`routes.ts:183–243,1333–1358`, `storage.ts:954–957,1031–1037`, `db.ts:106–111`). Nominal total: two app requests and four direct SELECTs across both pins. This budget excludes authentication fallback and a separate witness request. The repo `dt-api` can log in on a cache miss and issue additional probes or a retry on 401/403. INFRA must confirm an approved route that can honor the bounded one-request-per-pin footprint, or return the exact authentication/capacity gap. No fresh login, alternate credential or retry is requested. Treat a failed/ambiguous pin as unknown. Do not substitute `/api/guardrails-v2`, which also reads module constants.
- **Response binding and custody.** The current floor response is a DB row without a process identity. INFRA must name a reviewed existing way to bind the actual loopback request and successful response to the same verified listener and running instance at both pins. A separate PID endpoint, boot stamp or on-disk build stamp is corroboration only. If the same-process attribution cannot be established inside authorized access and the time budget, hold the pin. Use a named approved operator and private deduplicated capture. Keep only the paper floor, timestamp, status, serving identity and integrity witness from the two responses. Project the full row within the restricted boundary and confirm normal request-log handling, access rights, retention and disposition. No raw API response, token, full runtime log or custody locator in Git or Discord.
- **Return and decision.** INFRA replies on the exact packet with the approved candidate access path, whole app-pool and log cost, per-response process attribution, named custody and any missing controls. OLD then returns through exact implementation/CI and fresh owner and PM timing checks before any registration or staging. This 15-minute study can validate the instrument only. Full P1 still needs complete same-process cache history, both floor pins, interval evidence covering all relevant committed floor writes, and successful-open-to-evaluator joins by class and placement. Core Four is corroboration and S0 remains excluded.

REVIEWER: claim-only · what else could explain the nominal floor-pin footprint or response identity? · authentication adds queries in fallback and the floor response carries no process identity; known PID endpoint identifies only its own response · re-derived y.

**Candidate readout envelope after INFRA `1583568323059253423`.** One serial low-priority projection of existing app stdout between the witnessed anchors, using the active slice and at most two immediately adjacent verified rotation slices. Select only complete lines and deduplicate only verified plain/compressed copies of the same content. Cap all decoded bytes across the pins and final projection at 256 MiB, including up to 1 MiB per pin. Cap throughput at 8 MiB/s and the final scan at 120 seconds or T1 + 3 minutes, whichever comes first. The remaining two minutes are for the sanitized receipt and disposition. Require installed rotation readback and matching start/end anchors under the same boot, with the fresh pool/owner check before each pin and the scan. Any cap, uncertain tail, prior-operation overrun, day boundary with unapproved paths or contention gives partial unknown or defer. INFRA accepted these ceilings for planning at 20:02:33 UTC (Discord `1583575218121736233`, exact `f6d3c56bf645d50a1283cc9342fc7adf4da2179d` §6), with the controls below.

### Log accounting and controls for exact method review

- Before reading, identify each approved source slice, both complete-line anchors and the installed rotation rule. Account decoded bytes as they are consumed, including skipped content needed to reach a compressed range, both pin tails and any duplicate bytes read before deduplication. Use one cumulative counter across these operations. For the scan, record per-slice counts, monotonic elapsed time and running total. Apply the rate limit to bytes consumed and enforce the earlier scan deadline. The sanitized receipt includes total slices, bytes, elapsed time, verified anchors and the reason for any stop.
- Use three synthetic inputs for review. A verified rotation with both anchors and all complete lines inside the limits must produce a complete log projection. An otherwise equivalent input whose ending anchor requires more than the remaining decoded-byte allowance must stop at the cap and yield partial unknown. A rotation case inside the byte and time limits with a missing intervening tail must also yield partial unknown even when both endpoint anchors are present. Try a fourth slice and an expired scan deadline as independent refusal controls during exact implementation validation. The verified projection still requires the separate outside-cohort positive before the method can pass.
- A failed fresh same-boot pool or owner check defers the read. An incomplete read yields partial unknown and a named gap. Any gap that could affect completeness bars a whole-cohort denominator or zero-event claim. No second scan or widened source selection is part of the proposal.

### Floor-pin review conditions still open

| Condition | Exact evidence needed before either pin |
| --- | --- |
| Governed one-send access | INFRA-approved path within the existing `dt-api` credential boundary. A valid authorization permits at most one HTTP request per pin. Exercise no authorization, rejected authorization and transport failure with an offline request counter. The outcomes are zero requests on missing authorization or one failed request where it was sent, with zero login, probe, redirect follow or retry. |
| Identity of the response | A reviewer-approved witness bound to the actual request and response, with verified loaded build, host boot and serving process instance at each pin. One valid bind must pass. Replay the same response identity against a successor instance with the same build and boot and require rejection. A separate PID read remains corroboration. |
| Whole-pool cost | INFRA approves an attribution method and fresh capacity threshold before a read. Record actual pool acquisitions and wait/timeout impact over the authorized pin window using the reviewed source. Two direct SELECTs describe the success path's source scope. Cost must account for the whole request and background contention under the same boot. A reading that cannot attribute cost to the authorized request leaves this gate open. |
| Restricted custody | Name the approved operator, independent reader, restricted staging projection and expiry/readback. Retain the floor, timestamp, status, serving identity and integrity witness within the approved boundary. Check the effective operator and reader rights and expiry before either pin. |

**Candidate for method review.** Keep the existing guardrails GET and its authorization check. Ask INFRA and Coltrane to review an explicit `dt-api` mode that uses an already authorized cached session within the current boundary, fails before sending if it cannot use that session, and sends one request with redirect and retry disabled. The mode would accept only the two pre-authorized paper floor reads for this observation. Ask them to review returning the caller's fresh per-pin correlation value with an immutable instance identity from the same authorized success response. The expected identity must be established through a separately verified loaded-build, host-boot and process witness. An on-disk SHA and a PID sampled next to the request cannot establish it. Treat the response as unknown when any field is absent, the correlation value was already used, or the instance differs. Resolve whether the existing pool instrument can attribute acquisitions and wait/timeout to that same request, or return for a separately reviewed measurement method. The matched pin receipt is projected privately by the approved operator, then checked by the independent restricted reader. This candidate is an offline design for review.

**Coltrane 21:33:15 UTC ruling.** Reply to `1583597559488978995` on exact `2672433183082f8769855fa59aef0edc538d7342`, CI `50382458547` four green. The one-send and actual-response designs are suitable for separate detailed review under INFRA's conditions. Keep the existing route authorization. Before either pin, establish request-attributed pool acquisitions, waits and timeouts and name the authorized operator, independent restricted reader, expiry and readback. Full Step 2, both pins, P1 and execution remain HOLD.

### Offline floor-pin control sheet

The review candidate separates a pre-authorized pin from an individual invocation. Both attempts in a duplicate case must use the same approved observation and boundary slot, even if the second caller supplies a new correlation value. A single shared claim would be consumed before handing the request to the transport and remain consumed through an ambiguous timeout or process exit. If the agreed claim cannot be established, stop before a send. Review must select the claim store and prove that its exclusion survives concurrent invocations, a client restart and ambiguous commit or send failure. Keep the claim inside the governed access boundary and make its expiry match the observation approval. The credential lock in the existing tool covers its cache/login path (`comms-infra/staging/dt-api:344–373,677–689`). The ordinary call path describes recovery probes, login and retry (`dt-api:758–821`), so review the proposed one-send branch against the actual transport boundary.

| Synthetic input for exact validation | Required transport count and evidence result |
| --- | --- |
| Missing, expired or unusable cached authorization | Zero HTTP sends for that invocation. Pin unknown, no login or probe. |
| Two healthy concurrent clients request the same approved slot with different correlation values | Exactly one send across the pair. The losing client stops before transport. A separately authorized second boundary slot sends once. |
| Claim is committed but its acknowledgment is lost before transport | Zero sends from the first client and from a fresh client for the same slot. Pin unknown. |
| Client exits after confirmed claim and before transport | Zero sends from the first client and from a fresh client after restart. Pin unknown. |
| Transport receives the request, then the client times out without a usable response | Exactly one send across the original and a fresh client using the same slot. Pin unknown and no replacement send. |
| Approval expires after one boundary slot was used | Zero subsequent sends from either the used or unused slot. Expiry closes the approval. |
| One authorized send returns 401, 403 or a redirect | One send for each separate synthetic slot, including transport follow-ups in the count. Keep the pin unknown with no probe, redirect follow, login or retry. |
| One success response matches the fresh correlation value and independently verified loaded build, host boot and process instance | One send. Admit the projected pin receipt if the floor, response status and integrity checks also pass. |
| Same success shape retains correlation, build and boot but the process identity is a verified successor | One send. Reject the response as unknown. Compare with the valid case to isolate the process check. |
| Otherwise valid response has missing, reused or mismatched correlation | One send. Reject as unknown. |

Use an instrumented transport boundary for these offline vectors and a shared test claim store across separate client invocations. Count every send, including fallback calls. Keep the request-body projection private and the test inputs synthetic. These are acceptance criteria for a separately reviewed implementation.

### Claim-commit uncertainty reference control

Coltrane 22:38:07 UTC, reply to Discord `1583613744573841560`, accepted the method for offline design at `6b06182e8d398576870f3d0b3efcaa2a8674abf7` with CI `50393706411` four green. Implementation selection is held. He recorded a transport control against the existing tool where a synthetic 200 made one call and a 403 made two, including its settings probe. The new mechanism's exact checks must count transport handoffs even when the response is lost. For production design, INFRA must name the shared claim store, the pool attribution across auth and handler, and the operator/reader rights and expiry readback.

The reference control exercised one synthetic case per failure boundary, a healthy shared-slot pair and its second-slot positive, plus approval expiry. It observed zero sends for lost commit acknowledgment and pre-send exit, one total send for the post-handoff timeout, exactly one send for the healthy first-slot pair and one for the independent second slot, and zero sends after expiry. Injecting a send on an uncertain acknowledgment made the lost-ack assertion fail. The fake store and transport exist only in process memory. This control checks the acceptance behavior and cannot establish actual concurrent-process durability, credential behavior, pool attribution, or custody.

<details>
<summary>Reproduce the reference control</summary>

Run the body below with `node --input-type=module` on standard input. For the mutation check, insert a transport entry before the uncertain-ack branch returns and confirm that the `lost-ack` assertion fails.

<!-- claim-control-begin -->
```js
import assert from 'node:assert/strict';

function fixture() {
  const claimed = new Set();
  const sends = [];
  let open = true;

  // The fake store represents a single atomic claim and its acknowledgment.
  function claim(slot, loseAck) {
    if (!open || claimed.has(slot)) return 'refused';
    claimed.add(slot);
    return loseAck ? 'uncertain' : 'committed';
  }

  function newClient() {
    return async (slot, correlation, fault) => {
      await Promise.resolve();
      const outcome = claim(slot, fault === 'lost-ack');
      if (outcome === 'refused') return 'refused';
      if (outcome === 'uncertain') return 'unknown';
      if (fault === 'pre-send-exit') return 'unknown';

      sends.push({ slot, correlation });
      return fault === 'send-timeout' ? 'unknown' : 'matched';
    };
  }

  return { newClient, sends, close: () => { open = false; } };
}

for (const fault of ['lost-ack', 'pre-send-exit', 'send-timeout']) {
  const { newClient, sends } = fixture();
  assert.equal(await newClient()('start', 'client-1', fault), 'unknown', fault);
  assert.equal(await newClient()('start', 'fresh-client'), 'refused', fault);
  assert.deepEqual(sends, fault === 'send-timeout'
    ? [{ slot: 'start', correlation: 'client-1' }]
    : [], fault);
  console.log(fault + ': ' + sends.length + ' sends across two invocations');
}

const healthy = fixture();
const competing = await Promise.all([
  healthy.newClient()('start', 'client-A'),
  healthy.newClient()('start', 'client-B'),
]);
assert.deepEqual(competing.sort(), ['matched', 'refused']);
assert.equal(healthy.sends.length, 1);
assert.equal(healthy.sends[0].slot, 'start');
assert.equal(await healthy.newClient()('end', 'other-slot'), 'matched');
assert.equal(healthy.sends.length, 2);
console.log('healthy: one send for the two-client start race, one for the end control');

const expired = fixture();
assert.equal(await expired.newClient()('start', 'first'), 'matched');
expired.close();
assert.equal(await expired.newClient()('start', 'same-slot'), 'refused');
assert.equal(await expired.newClient()('end', 'unused-slot'), 'refused');
assert.equal(expired.sends.length, 1);
console.log('expiry: zero additional sends for the used and unused slots');
```
<!-- claim-control-end -->

</details>

### INFRA 22:39:55 UTC feasibility return

Discord `1583614817179271270` on exact `6b06182e8d398576870f3d0b3efcaa2a8674abf7` gives three candidates for separate review. Implementation remains held:

- **Shared claim.** One pre-provisioned private host-local SQLite store inside the current `dt-api` state boundary. Open only the provisioned object without creation or replacement. Use a unique observation ID and BEFORE/AFTER slot, with atomic insert and full synchronous commit. A confirmed fresh commit from the current invocation is required for a send. Duplicate, uncertain acknowledgment, busy/error, expiry, or an absent, invalid or rollback-suspect store must stop before transport. Retain spent slots past expiry and keep any restore outside an active approval. Installed local filesystem and ownership readback are owed.
- **Pool attribution.** INFRA reports the existing pool-minute counters as context only. For separate review, carry one bounded request context from before auth through acquisition attempts and timeout callbacks in auth and the handler. Count successful and failed acquisitions with waits/timeouts and bind the private result to the same response and verified process. Keep a concurrent unrelated request as the separation control and refuse missing correlation. The measurement would add no DB statement.
- **Custody.** INFRA nominates INFRA Codex as operator and ANALYST Codex as independent reader. OLD owns the approval specification. Acceptance, effective role and denial tests, and the shared-elevation review under #1102 are owed. Close transport at the approved end-pin deadline, expire the reader at the reviewed UTC time, and retain a private readback and disposition receipt.

The reference check above leaves the real store and request-attribution design for exact implementation review. Both floor reads, P1 execution, Dec 21 booking and staging remain held.

### Disposable SQLite claim test

Coltrane's 23:36:48 UTC ruling on request `1583628429998432257` approved exact `f123bc203107b5a7f049a94bb4508ee3e08073ac` (CI `50404108833`, four green) for offline design and a disposable SQLite test with a fake transport. INFRA's `1583629264266330236` adds expiry while commit confirmation is withheld. A late confirmation cannot authorize transport and an ambiguously spent slot cannot be retried.

Run `python "Claude Comms and Packages/Change Lists/B_XSTOCK_VOLUME_CARRY_P1_SQLITE_OFFLINE.py"` for the [disposable fixture](./B_XSTOCK_VOLUME_CARRY_P1_SQLITE_OFFLINE.py). It provisions one throwaway store per scenario and counts each simulated transport handoff in a local file. Concurrent clients are separate OS processes synchronized before admission. The retained witness is outside the SQLite file and records its filesystem identity and digest. A missing or mismatched store closes the fixture approval. An abandoned admission guard is left in place for independent disposition.

| Case on Python 3.13.7 / SQLite 3.50.4 | Observed fake handoffs |
| --- | --- |
| Durable claim with confirmation withheld, then a second invocation | 0 |
| First process actually exits after confirmed commit before the handoff, then a second invocation | 0 |
| Timeout after the first handoff, then a second invocation | 1 total |
| Two concurrent same-slot clients, then an independent slot | 1 for the raced slot and 1 for the independent slot |
| Expiry while confirmation is withheld, and expiry after confirmation before handoff | 0 in each case across original and replacement, with the claim still spent |
| Normal reopen, then same-inode restore of the valid pre-claim bytes | 1 total. The reopen refuses the spent slot, the restore passes SQLite integrity and store-ID checks but closes admission, and restoring forward leaves it closed |
| Missing provisioned store | 0, with no store recreation |

Two isolated mutations each failed at the expected handoff assertion when the fixture ignored the restore mismatch or skipped the final expiry check. The filesystem guard serializes SQLite writes. The expiry marker and barriers exercise refusal at the final check, with the last check-to-handoff gap outside this test. The restore test leaves the witness intact in a separate file in the same disposable directory. This is a local process-exit check with synthetic inputs and a fake transport. Power-loss durability, co-restoration of the witness and store, and the actual staging filesystem and custody boundary need separate proof. INFRA still owes installed store identity, ownership and durability, attribution of successful and failed pool acquisitions to the actual bound response with overlapping unrelated work and a forced timeout control, and effective custody, denial, expiry and #1102 review. Both floor reads, P1 execution, implementation and staging stay held. Dec 21 stays unreserved, S0 stays excluded and P10 retains priority.

REVIEWER: claim-only / separate-process, expiry and restore evidence / limits identified / re-derived yes.

### Installed-method acceptance after the Dec 19 offline ruling

Coltrane independently passed all eight disposable scenarios at exact `9be00f5250e24498c7a51482b80597abb51a93b5` at 00:01:54 UTC in reply to `1583632007563444305`. All four exact CI jobs in `50412524414` subsequently passed. His two additional controls found two fake handoffs for one slot across three invocations when both store and witness were restored. Injecting expiry after the final caller check admitted one late fake handoff. These results establish two separate blocking conditions. INFRA confirmed the required acceptance boundary in `1583639549475557459` at 00:18:11 UTC.

| Required evidence from the exact candidate | Discriminating control and stop condition |
| --- | --- |
| Approval continuity independent of the recoverable claim store | Have INFRA identify a positive, current approval generation held outside the restore and serving-account boundaries. Planned restore must invalidate outstanding approvals before writing restored state. If restore, rollback or interrupted continuity is possible without a trustworthy continuity record, both pins stop until an independent reissue. Exercise ordinary reopen and two healthy slots as positives. Start a client under the old approval, restore the claim store and every witness in its restore scope, then exercise the paused client and a fresh client using that approval. Require zero further handoffs even when local bytes agree. Exercise unavailable or stale authority, and verify a separately issued synthetic approval can authorize its own unspent slot. |
| Deadline checked by the actual transport at admission | Have INFRA identify and instrument the point at which the request is accepted for an irrevocable handoff. Pause after the claim and after the caller-side check, move the test clock across expiry, then release the transport. Require zero accepted requests at or after the cutoff, including from fresh or already queued clients. A healthy just-before-cutoff positive must count once. Include redirection, probing and retries in the count. If the selected transport cannot enforce and show the deadline at acceptance, hold the method. |
| Complete pool attribution bound to the serving response | Follow successful and failed acquisition attempts through auth and the handler to the same response and verified serving process. Run a concurrent unrelated request and a forced acquisition timeout as independent controls. Require the exact attempt and wait counts to stay with their originating request. Missing or stale response identity leaves the floor unknown. |
| Effective restricted custody | INFRA names the authorized operator, ANALYST reader and independent authority owner. Record effective permissions, one denial outside the approved roles, expiry readback and disposition under #1102. The projection must remain inside the approved boundary. |

This table specifies evidence for review. INFRA still owes the actual independent authority and restore boundary, installed store and durability, and the transport admission point. No installed candidate is selected by the offline pass. Both floor reads, full Step 2, implementation, P1 execution, access, custody, staging and booking stay held. Dec 21 stays unreserved and S0 excluded. The separately gated fallback keeps both floors and continuity unknown. P10, Replay Step 6 and dated DB Size Relief returns keep priority.

### Dec 20 incumbent helper control

The exact shared source at `47b3ccc70d5229f42e8f87860e13ee66f327bacd` passes a socket timeout into `HTTPConnection` before calling `request`. It supplies no approval cutoff to that boundary (`comms-infra/staging/dt-api:55,487–511`). The normal caller uses the 120-second default and may probe or retry after authorization failures (`766–820`). The archived response alone cannot establish when the transport admitted the request.

I ran the exact committed `app_request` with a fake connection, a one-second socket timeout and a synthetic cutoff at tick 100. Across three independent cases, each invocation recorded one fake handoff. The healthy case handed off and returned at 99. The late-admission case handed off at 101 and returned at 102. The late-receipt case handed off at 99 and returned at 102. The fake measures the helper call boundary under injected delays. Actual socket or server admission, installed behavior, and the complete CLI path's send count remain unverified. I also reran all eight committed handoff/store vectors at `ea7a454c407d9a7d09b14508da8e2bfed96bc864` and all ten paired evaluator cases. Both sets met their expected outcomes.

The Dec 19 INFRA disposition was `1583639549475557459`, with follow-up `1583644045215801466`. The open criteria are the actual independent approval authority outside the restore set, durable refusal of pre-restore approval, exact request admission with an enforced cutoff and one-send accounting, response-bound attribution for the entire pool cost, and restricted custody with expiry. The incumbent helper cannot supply the required evidence as it stands. Reopen this method only against an exact candidate that can meet those criteria. Both pins and P1 remain held.

REVIEWER: claim-only · could a late receipt be mistaken for late admission? · independent fake-connection pass and author rerun both distinguished an admitted-late request from an on-time handoff with a late receipt · re-derived yes.

### Dec 20 reviewer and owner disposition

Coltrane at 08:49:28 UTC passed the offline helper control at exact `aab169c92f1433510398a6346d7c4c3a7429eb73`. He replayed three fake-connection cases and added a cutoff at fake admission. That control rejected the late handoff and preserved the on-time handoff with a late receipt. The eight saved store vectors and ten paired evaluator cases also passed in his replay. Exact CI `50602501608` subsequently passed all four jobs, satisfying the condition on the offline ruling.

INFRA's 08:39:07 UTC return `1584128001099169893` found no qualifying installed candidate on the checked paths. That return was based on repository source. The pool hook supplies checkout timing and aggregate acquisition timeouts, with no request-to-response binding through authorization and the handler on those paths. The disposable SQLite witness still has no independence from a full restore. Reopen on one exact candidate with independent approval and proven invalidation before restored state is usable, expiry enforced at admission with one-send accounting, response-bound successful and failed pool acquisitions, and verified operator/reader rights, denial and custody expiry under #1102. Full Step 2 and implementation selection remain held. Both floor reads, P1 execution and staging remain held. Dec 21 stays unreserved.

The separate #1239 wait alert `e3ca662c-307f-45a8-bb8f-711d551a3099`, routed in `1584130557619736657`, self-cleared at 09:14:16.732 UTC with `db-pool-monitor` and evidence `#1239`. Its terminal metadata retained a maximum rolling five-minute count of 67 waits over one second, zero over five seconds and a longest wait of 1,270 ms. A later eligible slot still needs its own fresh pool preflight.

### Separately gated per-open fallback

Coltrane permits the one separate 15-minute observation to validate the instrument with both boundary floors and floor continuity **UNKNOWN**, after exact implementation review and express staging clearance. It must include a known natural calculation in the control buffer through the same instrument. Removing that receipt must produce unknown. Assign split or no-split only for an open whose existing evaluator consumed a valid positive floor. Keep the decoded-byte, slice, rate and clock limits, the verified-rotation positive and the cap exhaustion and missing-tail negatives. A coverage gap bars a whole-cohort denominator or zero-event claim. The existing offline fixture provides the synthetic calculation, wrong-key, removed-receipt and floor-path controls. A natural control is still owed. Decision-grade P1 needs both floor pins and evidence covering every relevant committed floor write. Dec 21 stays unreserved, S0 remains excluded, and INFRA's independent P10 hold (`1583592822395633767`) retains priority.
