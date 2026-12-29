# B-ENTRY-GATE increment D — Step 4 change list

**Change class** `sub_batch`. Owner CC-B, parent issue #1224. Review the increment-D implementation diff from shared base `046e5a3aeade73ac9a503e8215e20393ba868863` to the exact review head named in the dispatch.

**Step 2** `Claude Comms and Packages/Scope Files/B_ENTRY_GATE_INC_D_PRE_AUDIT.md`, exact approved ref `2a5a3a27a15d67d8a596cf84bafa565561f8c2ea`, blob `f0254011b64c6d1e646017a3b4a9c3d8c2644705`. Coltrane approved at 2026-11-25 12:35:49Z and cleared the two protected instrumentation seams below. Scope approval `44893c07e1ae694bd7bcaf4826194c1d501f354b`.

| Sub-batch document | Disposition at this code review |
| --- | --- |
| Scope | **Present**, `Claude Comms and Packages/Scope Files/B_ENTRY_GATE_SCOPE_INC_D.md`. Exact Step 4 ref `c24ca16fa` carries the same blob at `B_ENTRY_GATE_INC_D_SCOPE.md`. |
| Pre-audit | **Present**, exact reviewed blob at the path above. |
| Completion report | **Absent**, the parent report is open and this increment has no staged evidence to close. |
| `BATCH_CATALOG.md` | **Present**, existing Entry Gate entry. Update on increment close. |
| `PHASE_HISTORY.md` | **Present**, increment-D entry owed after deploy and verification. |
| `SYSTEM_MANUAL.md` | **Present**, Entry Gate §19.0 is affected by the new evidence instruments. Update at Step 10. |
| `SYSTEM_IMPACT_MAP.md` | **Present**, code touches Central Clock and RTB observation seams. Update at Step 10. |
| `CHANGES_AND_FIXES.md` | **Judged N/A**, supplemental measurement under an already tracked batch. |
| `RUNNING_ISSUES.md` | **Present**, #1224 records this increment and the open historical proof. |
| `POST_AUDIT_ROADMAP.md` | **Judged N/A**, #1224 and the active sprint already home the work. |
| `DELETED_COMPONENTS_LOG.md` | **Judged N/A**, no existing capability or data removed. |
| `ADJUSTMENT_FRAMEWORK.md` | **Judged N/A**, observation only. |
| `PHASE_19_PLAN.md` | **Judged N/A**, no in-flight row for this batch. |
| `SPRINT_TO_LIVE_PLAN.md` | **Present**, item 2 and #1224. |
| Shared `MEMORY.md`, owner `MEMORY_CC_B.md`, reviewer `MEMORY.md` | **Present**, owner position up to Step 2 on shared. Record verified disposition at later boundary. |
| Session task list | **Present**, CC-B Entry Gate. Other sessions N/A. |
| Open deployment window | **Present on the Step-2 review ref** as row 59. Keep review-only until Nov 26 Phase A handoff. |

## Modified, protected modules under #1076

- `server/services/central-clock.ts` — `LOCKED MODULE — HANDLE WITH CARE`, Directive 8.8.4-A4.R10R-4. Same five existing subscribers in the same order. Existing 60-tick health output remains a separate control.
- `server/services/rtb-refresh-service.ts` — `LOCKED MODULE — HANDLE WITH CARE`, same directive. The existing cadence, busy decision, buckets, paper/live work, and ACT metric inputs/thresholds remain in place. The callback passes the actual clock event to retain the emitted time and number.

Before, the independent clock emission and refresh decision:

```ts
this.emit('tick', tick);

centralClock.subscribe('RTBRefreshService', (tick: ClockTick) => {
  this.onTick(tick.tickNumber);
});
private onTick(tickNumber: number): void {
  if (tickNumber % this.MICRO_CYCLE_INTERVAL !== 0) return;
  if (this.isRefreshing) {
```

After:

```ts
observeEntryGateClock(tick.tickNumber, tick.timestamp);
this.emit('tick', tick);

centralClock.subscribe('RTBRefreshService', (tick: ClockTick) => {
  this.onTick(tick);
});
private onTick({ tickNumber, timestamp }: ClockTick): void {
  if (tickNumber % this.MICRO_CYCLE_INTERVAL !== 0) return;
  observeEntryGateRefresh(tickNumber, timestamp, this.isRefreshing);
  if (this.isRefreshing) {
```

New observer, one query at the start of a started cycle. At most one is in flight, and a missed sample never turns into a zero. SQL takes one statement snapshot of both classes and both active statuses.

```sql
SELECT (EXTRACT(EPOCH FROM statement_timestamp()) * 1000)::double precision AS observed_at,
       COUNT(*) FILTER (WHERE asset_class = 'crypto_spot')::int AS crypto,
       COUNT(*) FILTER (WHERE asset_class = 'xstock_spot')::int AS xstock
FROM rtb_signals
WHERE mode = 'paper' AND status IN ('active', 'reconfirmed')
  AND asset_class IN ('crypto_spot', 'xstock_spot')
```

Step 4 r4 requires the database statement timestamp to fall between the app's query start time and response. The verifier applies the pre-registered maximum to both wall-clock and monotonic tick-to-response time. A difference above 2 ms between the app durations makes the sample unusable. The 2 ms covers millisecond rounding and the adjacent clock reads. We apply no offset adjustment to the database timestamp. A statement measured 199 ms after a tick with an app response at 18 ms fails even under a 200 ms bound.

## Modified, independent opportunity census and storage result

`signal-orchestrator.ts` census reads the selected strategies independently of detector output, the canonical first pattern consumer before pattern scanning, and the list of actual inner-hybrid outputs before processing. Pattern children enroll separately before the processing loop and share a parent count. The active portfolio explicitly stamps its origin. The oracle rejects a legacy paper crypto scan or an unexpected class or mode.

```ts
if (entryGateScan) {
  plannedDirect = new Map();
  for (const strategy of activeStrategies) {
    const evaluation = planEntryGateEvaluation(entryGateScan, symbol, strategy, 'direct');
    if (evaluation) plannedDirect.set(strategy, evaluation);
  }
}
// At each watched detector, only the existing branch has the planned ID.
observeEntryGateEvaluation(evaluation, 'detector_enter');
```

The existing target gate emits its actual verdict. Its pass or refusal remains separate from the fire-and-forget RTB call. `queueSQESignal` logs the upsert attempt immediately before storage and then the actual returned row. It logs explicit pre-storage return reasons. The existing caller rejection logs an RTB service error without rewriting the earlier write result.

```ts
observeEntryGateEvaluation(evaluation, 'upsert_attempt');
let signal: RtbSignal;
try {
  signal = await storage.upsertRtbSignal(insertData);
} catch (error) {
  if (evaluation) {
    const sqlState = classifyEntryGateUpsertError(error);
    observeEntryGateEvaluation(evaluation, sqlState ? 'upsert_failed' : 'upsert_unconfirmed', { sqlState });
  }
  throw error;
}
```

The next event requires a returned row ID. A reissue can retain the existing storage signal ID, so the measurement does not infer insert versus conflict update from that ID.

Step 4 r4 duplicates the reached seams in later terminal records. Its transient progress stays within the evidence context and never joins persisted trade or queue fields. The verifier reconciles each terminal declaration with the earlier events.

```ts
case 'evaluation_end':
  terminal = { targetVerdict: progress.targetVerdict, rtbCalls: progress.rtbCalls };
  break;
case 'rtb_error':
case 'rtb_refused':
case 'rtb_returned':
  terminal = { upsertOutcome: progress.upsertOutcome };
  break;
```

## New, bounded collection and offline verifier

- `entry-gate-evidence.ts` enqueues scalar records, caps the queue at 2,048, drains batches up to 64 outside tick dispatch, and marks loss under the affected session. Data is off by default. The approved Step-6 deploy may add only its registered observation values to `ENTRY_GATE_EVIDENCE_WINDOWS_UTC`. The existing PM2 launcher reads `.env` at process start. Inspect the registered values before the deploy and verify the running process and bound markers after it.
- A registered session covers its UTC clock ticks in `[start,end)` plus surrounding continuity markers. The P8 population comprises scans whose start is in the same interval, with all their eligible opportunities and terminal completions through 21:15Z. Record the exact boundary definition and maximum allowed DB statement lag before collection. The runtime does not enable diagnostics outside the configured session, and each session has a bounded drain.
- The clock's two window markers carry the scan sequence before the session and after its terminal cutoff. The verifier reconciles their difference to the entire contiguous scan sequence to detect complete loss of a first or last allocated scan. The anchors share stdout with the scan records, so collection still requires the complete log objects and the enrollment-path checks.
- `scripts/analysis/b-entry-gate-inc-d.mjs` takes a four-session JSON registration and the collected stdout paths in chronological rotation order. It checks the server's existing timestamped Central Clock health and lifecycle lines, distinct process identity, cycle and snapshot coverage, per-class medians, and legal per-ID evaluation sequences. An unconfirmed upsert fails the evidence cohort. Missing strategy gate outcomes are reported as insufficient based on the judged counts. A same-ID Strong Bull Trend commit is required across the four sessions.
- Artifact collection each day needs the complete rotated and live stdout paths through the guard and drain. Record the actual serving build/restart before and after each session and hash each captured artifact. `build` in the verifier's input identifies the independently verified serving build. The runtime process ID comes from the evidence records and must be pinned to the same running process before the session.

## Checks and attacks for the reviewer

- The existing #1161 subscriber enrollment test remains untouched. A deterministic runtime fixture emits through Central Clock, holds the diagnostic read across refresh ticks, then rejects it. Compare actual delivered IDs, bucket/mode work, the refresh's busy outcome and a positive ACT pool decision with the observer off.
- The reconciliation fixture deletes an aligned clock tick and its cycle/snapshot together, deletes a whole evaluation trace with and without its census, deletes an entire first or last scan, and suppresses or reorders storage events. All fail against the actual verifier. An independent per-scan count captured at the pre-processing nomination seam survives loss of the per-ID rows. The boundary-control test captures the runtime anchors while starting scans before, inside and at the end of the window. The fixtures also check correct two-class counts, a missing versus explicit zero, mode/class identity, pattern child counts, genuine upsert refusal and post-commit failure.
- The focused RTB service fixture exercises the actual one-call/zero-upsert class refusal, acknowledged upsert before later failure, known SQL rejection and ambiguous transport/unknown completion. The independent PostgreSQL fixture uses an isolated copy of the real migrated RTB table and separate connections for the writer, observer and independent reader. It distinguishes an insert, a status transition, excluded rows and a conflict reissue. This requires the CI test database.
- The fixture accepts only the existing Vitest localhost database URL. Its one URL read and three connection constructors are enrolled under its exact path in the B-DB-HELPER-RETIRE typed exclusions and surface baseline. CI run `45619609332` exposed the missing fixture enrollment by failing the existing validator before the Vitest job step.
- Attack the prospective scan boundary, the census independence in each lane, what a PostgreSQL result can establish after a lost acknowledgement, and the residual shared-process timing cost. Controlled ACT equivalence does not measure the timing cost on staging under load. Pin the live timing bounds before observation and invalidate a session if they fail.
- **NOT RE-READ** before the prospective sessions: real lane populations, arrival volume under staging load, the registered-build timing distribution, and the four-session Strong Bull Trend carrier.
- **REVIEWER:** claim-only · what other states fit a complete opportunity census and equivalent timed refresh? · HIT: deleting both an opportunity's census and all its outcomes previously passed; the SQL count may see a commit after tick emission · re-derived y. The scan roster detects the combined deletion. The queue result represents the PostgreSQL statement time inside the registered lag bound, which can differ from exact tick-time membership. Inner-hybrid coverage begins with the output array the implementation actually dispatches.
- **REVIEWER:** claim-only · can a whole first or last allocated scan disappear inside valid window anchors? · CLEAN on the scoped claim · re-derived y. The two boundary-deletion mutations passed on `20bd25da9` and fail with the anchor comparison.
- **Coltrane Step 4 CHANGES**, `497533ac292f4c4a0f897e0de0e7aee9004a0913`, 2026-11-25 13:23:14Z. Removing the target-refusal line, removing the upsert attempt plus its confirmed or unconfirmed result, and an impossible database/app timing pair passed r3. R4 rejects those changes against the real verifier. The intact fixture includes a genuine pre-upsert error and still distinguishes it from a successful write followed by an error.
- **REVIEWER:** claim-only · can reached seams or a physical statement bound still be misread? · HIT: a preliminary r4 accepted a statement before query start and an inconsistent wall/monotonic pair · re-derived y. Exact timing now brackets the raw statement timestamp, bounds both full durations, and rejects both mutations. Deleting individual trace records in the passing fixture did not bypass the terminal declarations.

## Classification warning and ruling — 2026-11-25

Governance warning `bbfdec6e-848e-4d6a-9526-0839c00b110e` graded `1d9a033298e5bbb61019d133c883872d169d73c3`. Both scope filenames matched `B-ENTRY-GATE`, and the checker selected the first parsed header after sorting. The increment scope sorted first and supplied `sub_batch` for the parent key. In the exact increment-D diff only `server/services/signal-orchestrator.ts` matched the engine-path heuristic. Removing that path in the replay stopped the warning while the parent still graded as `sub_batch`. The canonical parent `architecture` scope selected before the increment scope first landed, at `6eef3f113b5ce37f6cdb13b53b32540a0a17f351`.

**Coltrane CLASS AND DOC SET PROCEED**, 14:18:33Z on exact `c24ca16faeb0d11a7dfe4d1e37d31754f89c6183` (dispatch `1575152694870548624`). D remains a `sub_batch` for observation under the `architecture` parent #1224. The existing target gate and upsert remain the decision and write sites. Update `SYSTEM_MANUAL.md` §19.0 and `SYSTEM_IMPACT_MAP.md` for the instruments at Step 10 and reconcile `BATCH_CATALOG.md` and `PHASE_HISTORY.md`. Completion evidence remains due. The Step 6 gates and the parent Step 11 historical P6/P8 and December 1 P7 dispositions still apply.

Coltrane approved renaming the increment scope byte-for-byte to `B_ENTRY_GATE_SCOPE_INC_D.md`. The canonical `B_ENTRY_GATE_SCOPE.md` now sorts first, preserving required architecture-document grading for the parent. Preserve the warning for checker-owned clearance after grading the corrected shared ref.

- **REVIEWER:** claim-only · what changes could coexist with supplemental instrumentation in core paths? · HIT: the scope filename also changes the parent checker grade, and enabled observation leaves timing and database load to measure · re-derived y.

## Step 6 sequencing ruling — 2026-12-17

Coltrane at 14:48:45Z approved the sequence for a one-use D-only staging slot after the separate P7 read is sealed and independently graded (request `1583133017801621647`). The 14:51:21Z follow-up added the row 9j exclusion controls and a deploy-tool prerequisite (request `1583133818142072998`). The exact candidate, placement, slot and execution still require their own clearances.

1. Finish the P7 disposition on its existing evidence. KD-125 leaves historical P6/P8 unproved and requires the prospective D evidence for parent closure. PM must obtain and record a one-use D qualification slot under Kyle’s authority, with OLD’s explicit release, ANALYST’s Phase B handoff and fresh clearance from the affected owners. Row 9j and the later KD-185 queue stay held through parent closure.
2. Verify the serving SHA before constructing the candidate. At the last verification the app served `bf656884c`, restart 730. The reviewed D code at `c24ca16fa` is absent there and its manifest lacks five entries carried by that serving build. On shared `9d5587d8c`, all 597 common descendants of those two builds contain the row 9j implementation landing `e940b9585`. The first shared first-parent join, `7b70a4343`, carries the 9j migration and promotion-park code. The migration drops `missed_refreshes`, which the serving fallback still declares.
3. Add only the reviewed D instrumentation and any necessary reviewed adaptations to the serving baseline. Verify runtime, settings, dependencies and migration parity for candidate and fallback. Prove 9j and later held changes absent in ancestry and content. Rerun the observer-off, stalled-read and rejected-read controls for subscriber order, busy skips, bucket and mode work and the ACT decision. Rerun the opportunity-to-write controls through the adapted orchestrator and RTB paths. After exact review, four green CI jobs and approved placement, make the isolated candidate reachable from shared via a two-parent integration whose tree matches the shared parent byte-for-byte. Independently verify the landed ancestry and tree equality. Use the isolated candidate SHA as the staging target.
4. Before cutover, PM and INFRA must settle authorization for the reviewed deploy tool and obtain a passing live drift read. INFRA reported `PENDING-STALE` at 14:49Z. Coltrane verified the #1004 replacement at `a59b27f40` and reported 93 sandbox tests passed. Recheck the live applied-migration ledger and schema for candidate and fallback, and check protected windows. Register D under its own window ID because the existing `B-ENTRY-GATE` row covers P7. Pre-register four complete xStock regular sessions, with matching paper crypto bounds and terminal drain through 21:15Z each day.
5. Pin the running candidate and process before collection. Retain complete log rotations and continuity anchors for each session. Step 7 reads P6’s whole-queue counts by class, including explicit zeros and reconciliation of eligible ticks and busy skips. It also reads P8’s opportunity IDs through terminal outcomes, including the same-ID Strong Bull Trend commit control. Carry incomplete evidence as such. Step 8 independently verifies both criteria before the parent Step 11 disposition. The parent stays open if this proof or the one-use authority is unavailable.

**Step 6 successor read, 19:50 UTC.** INFRA's receipt `1583209819454574694` records the separately approved installation of `a59b27f4000cecda90788c639924b553037d29d1` and a live drift PASS at `19:50:14.591969Z`, invocation `58d65736b94b4d31b2c94db1ced29a6a`. The reviewed tool blob hashes to `7edd35d4258ff7b6d3bd69653963e3c6d1398aaa407b93c3ee2a2aa10ceb2a89`, matching INFRA's installed hash. Exact CI `49151482295` is four jobs green. INFRA's pre/postflight records `bf656884c`, PID 1798845, restart 730, with the same process start and deploy record. This supersedes the earlier `PENDING-STALE` preflight read. Recheck installed-tool drift at the actual D slot. INFRA reported `5926aea4` as still unacknowledged, with separate ledger disposition outside the tool-only window.

**Step 6 placement candidate, 20:04 UTC.** PM's documentation landed at `3bf98aecb73ae392f0fbc61a5ddafb8e85c6c99b`, exact shared CI `50140872389` four jobs green. Isolated candidate `fa43992b7a908c3888b824260e9d8e415c04e6cd` takes that ref as its first parent and qualified D target `34d525709010c4af970b4d816f418478d45cb8a2` as its second parent. Its tree and the shared parent's tree each equal `40f06186d76c25ef6f4ef5ef38c30e4e926d1327`. The first-parent diff is empty. The D ancestry check passes on the candidate and fails on the unmodified shared parent. The candidate is on migration and review refs only. Exact CI `50145543566`, independent topology review and shared placement approval are the next gates. Recheck the live shared parent and recut on any intervening write. Any cleared staging slot targets the isolated D commit.

**Protected window.** PM notice `1583207473399996488` and the `P19-B-DROUGHT-2` row at `3bf98aecb` protect the row 124b capacity census on Dec 18, 14:30–15:30 UTC, from DawnTrader deploys and restarts. An otherwise eligible deploy before 14:30 UTC must name the window in its preflight. Check the current register when selecting a D slot.

**Coltrane topology PASS, 20:23:02 UTC** (dispatch `1583217612798558303`). Coltrane independently verified both parent identities, the identical tree and empty first-parent diff, and the deploy ancestry exit codes `0` for the placement candidate and `1` for the then-current shared head. Placement CI `50145543566` subsequently passed all four jobs while origin still pointed to the reviewed first parent. Request `1583219592120111227` records the remaining shared placement approval. Recheck shared immediately before placing. The live slot and every remaining staging prerequisite are separate gates.

**Shared placement landed** under PM's 20:38 UTC clearance (receipt `1583222902982181056`). The guarded push fast-forwarded `3bf98aecb73ae392f0fbc61a5ddafb8e85c6c99b` to the exact reviewed `fa43992b7a908c3888b824260e9d8e415c04e6cd`. After fetching origin, the two ordered parents, first-parent tree equality and D ancestry were independently checked again. Shared CI `50152981332` gates the next repository writer. D Step 6 remains at the one-use staging prerequisite and protected-slot boundary.

**Step 6 staging hold, Dec 17 20:44 UTC.** OLD's read `1583223499957342310` found 231 of 231 expected migrations among 234 ledger rows. Two extras matched the shared allowlist. The third, the applied #1263 telemetry-column migration, was absent from both exact manifests and outside that allowlist. The installed deploy check would stop on the unmatched name with a clean checkout. It would stop earlier on the runtime-read predictive-learning config modification. The epoch ledger was absent. INFRA and the calibration owner owe a disposition that preserves the actual config bytes and proves runtime fidelity and checkout cleanliness. ANALYST's Phase B clearance `1583223168623976459` applies to the original pair.

**Migration-compatible pair proposed, Dec 17 20:49 UTC.** ANALYST retained a fresh seven-of-seven column-shape read in `1583224015559073885`. Joint request `1583224553763508328` asks Coltrane to grade a compatible fallback with the original #1263 forward and ledger-only rollback SQL blobs (`04a1f7a03a0bce070ea6b0443c678b59408b99e2` and `b7f2278ec4ce25d42bfa39ca6312e22fa104b0e8`) and a single canonical manifest entry, then the unchanged 16-path D delta as its child. A read-only reconstruction of OLD's reported 234 names leaves one unmatched on the old pair and zero unmatched or pending on the proposed pair. The proposed manifest has 232 forward names and a corresponding file for each. Removing the forward file fails the migrator's file check, removing the applied name makes the SQL pending, and adding an applied row 9j exposes an unmatched name. The exact proposed tree hashes are `38215c829cbacd7dc9074278f3ab7c222f77409f` for fallback and `dad252d45bd7b239d3df3fe81332a57956d2ba89` for D.

**Requalification.** Preserve the migration ledger and seven columns, and exclude row 9j from both candidate histories and manifests. Obtain exact review and four-job CI for both, then review the tree-neutral ancestry placement after row 99a. Refresh ANALYST Phase B and OLD disposition against both new refs. At the permitted slot verify both refs are reachable, the current ledger and allowlist leave zero unmatched and pending on either ref, schema and runtime config match the agreed state, and the installed tool passes. The distinct P6/P8 registration, protected slot and Kyle's one-use authorization remain required.

**Coltrane rulings, Dec 17.** At 20:53:41 UTC Coltrane approved offline construction and review of the #1263-compatible pair on request `1583224553763508328`. His controls reproduced the old exit 7 and proposed normal match. Injected row 9j restored exit 7. Removing the #1263 ledger row kept the deploy guard green but made the migration pending. Require focused D checks and the PostgreSQL fixture alongside both exact four-job runs. The separate 20:51:47 UTC ruling on `1583224853371166803` holds both legs for #686. ANALYST owns the separately reviewed runtime relocation. INFRA owns custody of the 857-byte v2 prior and staging readback. Both legs must use the same verified external state for the archival reader, scheduled and manual recalibration, backup writer and status route. Missing or stale runtime state must fail closed even with the historical Git blob present. Protect both recalibration callers across the handoff and require unmasked clean porcelain and exact running build and digest on both legs. Qualify final SHAs after the approved runtime delta is pinned. The offline #1263 trees carry the #686 staging hold.

**Owner sequencing.** NEW's handoff `1583226274053361817` requests ANALYST's exact approved #686 delta and return evidence. ANALYST confirmed in `1583226320454684834` that #686 is currently scheduled at P19-B-FEEVIABILITY closeout. PM owns recording Kyle's approval to move it ahead of D. The runtime-state handoff needs separate operational review and authority. The D one-use authorization covers its own cutover only.

**Landed shared CI.** Exact shared run `50152981332` passed TypeScript Check, Test Suite, Build and Docker Build on `fa43992b7a908c3888b824260e9d8e415c04e6cd`. The shared head matched at receipt `1583228526138761317`. Row 99a held the next placement slot after its exact review and CI.

**Dec 17 documentation checkpoint.** Row 99a subsequently landed at `c6f6f7ed78a1858bc81a7fb25cc973015faf38a3`. Exact shared run `50162956097` passed all four jobs, recorded in `1583241914893996204`. PM's documentation successor `6de53ac23827e750ed94c57915b9a957e2f54005` advances the planning and handoff record. Neither shared placement releases a staging slot. Entry Gate D returns on ANALYST's reviewed #686 runtime delta and PM's sequencing disposition, then requalifies both migration-compatible endpoints and their owner and staging gates above.

## Dec 25 release — D's own Step 6 → 7 reads, answering `DEC25_DATE_CHECK.md` §3 (2026-12-24, offline)
Reads at `cb572666b` and the shared branch; no staging read.

**THE GAP FIRST: as the procedure stands, the Dec 25 restart starts D with collection OFF.** `entry-gate-evidence.ts:39` (at `cb572666b`) reads `ENTRY_GATE_EVIDENCE_WINDOWS_UTC` once, at module load, and `parseWindows` (`:15-37`) returns no windows, silently, for an absent value, more than four intervals, any interval not exactly 6.5 h, a non-canonical timestamp, or intervals closer than guard + drain (120 s + 900 s). The release procedure r22 appends only the three `PREDICTIVE_WEIGHTS_*` lines to `.env` at F5 (`ENTRY_GATE` occurs 0 times in it). So unless the evidence line is in `.env` before F6's restart, D serves with no P6/P8 collection and loading it later needs a second restart, which the one-use slot does not give. Nothing in the process logs the parsed windows at start; the first in-process proof is the `window_start` record at the first session's 14:30Z.

**Proposed sessions (four complete xStock regular sessions, 14:30-21:00Z, crypto on the same bounds):** Dec 29 (Tue), Dec 30, Dec 31, **Jan 6 (Wed)**. ~~Jan 2~~ is a Saturday (corrected the same turn). Not Dec 28, Jan 4 or Jan 5: the `B-XSTOCK-INTAKE-SELF-RECOVERY` drill runs 14:30-15:30Z inside each of those sessions; Jan 1 is a market holiday. The clean set holds a no-deploy span from Dec 29 14:28Z to Jan 6 21:17Z. The alternative is Dec 28-31, four consecutive sessions with the drill hour confounding Dec 28's first hour; that is PM's and Langston's call. Value for the clean set:
`2026-12-29T14:30:00Z/2026-12-29T21:00:00Z,2026-12-30T14:30:00Z/2026-12-30T21:00:00Z,2026-12-31T14:30:00Z/2026-12-31T21:00:00Z,2027-01-06T14:30:00Z/2027-01-06T21:00:00Z`.
It needs (a) D's own `DEPLOY_WINDOWS` row filed before 20:00Z today (PM's freeze), (b) the line added to the procedure's F5 and re-reviewed by Langston, (c) PM's slotting. No other deploy may land inside the chosen span (E waits for D's window to close, E pre-audit P5).

**Runs on Dec 25 (no xStock price needed):**
1. Before F6: the `.env` evidence line equals the value above byte for byte, and the same value passes `parseWindows`' own rule offline (four intervals, each 6.5 h, canonical, separated by more than guard + drain). A value that fails parses to "off" with no error.
2. After F6: serving `buildSha` = `cb572666b`, the new pid, `pm_uptime` and restart count; that pid is the process collection pins to (D sequencing item 5).
3. Zero `[B-ENTRY-GATE-D]` lines on Dec 25 (no window covers it). This is a negative with no positive control, so it shows only that nothing fires outside a window, not that collection works.
4. The crypto paper refresh and RTB lines keep emitting on the new build through the slot (the instrumented path runs without error). Crypto load only.
5. Retention: stdout keeps about 7 days (E pre-audit P5), so each session's rotated and live logs are copied and hashed the evening of the session, never left to the end.

**Waits until the sessions (prices return Dec 28 01:00Z):** everything P6 and P8 counts — the whole-queue counts by class with explicit zeros, eligible ticks and busy skips, opportunity IDs through terminal outcomes, and the same-ID Strong Bull Trend commit control. The live timing bounds are pinned on Dec 28 under xStock load (an observation-only read, no collection). Dec 25's crypto-only timing understates the load and is not the pin.


## PRE-REGISTRATION — D's sessions, n-floor, loss rule and reporting (Langston R2 C3, C4 and items 4-5, `1585621940868087819` / `1585622583100047454`; written 2026-12-24 before F6, unamendable after it)
**Settled set (PM + Langston R2):** S1 Dec 29, S2 Dec 30, S3 Dec 31, S4 Jan 6, each `14:30:00Z ≤ t < 21:00:00Z`, guard 120 s, drain 900 s. Dec 28-31 is excluded by the drill preflight (Langston item 1), not by preference. **S1-S3 are holiday-week thin tape; S4 is the only normal-tape session** (Langston's measured comparator: xStock paper opens per session Dec 1-18 mean 22.3; Dec 21-23 = 17, 12, 7; fill object, a lower bound on queue traffic). P8's population is paper crypto scans (`startEntryGateScan`, `:229`), so the xStock alignment buys ambient load, not the measured object.

**1. A session COUNTS (is COMPLETE) only if every one of these holds; otherwise it is INCOMPLETE and its cause is named:**
- (a) **one process**: the same pid, `buildSha` = **`cb572666b` only**, and an unchanged restart count from the guard start (14:28:00Z) to the end of collection (**21:17:00Z**, see the span note below). *(Amended before F6, Langston `1585627331748433921` edit 1: the fallback `5a7f8cb1e` carries no D instrument at all — `entry-gate-evidence.ts` is not in its tree — so it can never satisfy (b). If the fallback serves at any point in the span, every session from that point is INCOMPLETE (instrument absent) and the one-use slot is spent: reported to Kyle as a **lost slot**, never a pass or a fail.)*
- (b) **the window loaded in that process**: D's own records appear inside the session carrying `window` = the session's start. *(This is in-process proof from D's own output, independent of OLD's C2 readback, which Langston item 3 shows `/proc/<pid>/environ` cannot provide for a dotenv value.)* No D record at all in a session = INCOMPLETE (instrument absent), never "zero events";
- (c) **tick continuity (P6)**: every aligned Central Clock tick from guard start (14:28:00Z) to the end of collection (21:17:00Z) is present with no sequence gap or reset, the preceding and succeeding aligned ticks are present, and the `HEALTH` continuity anchors are present;
- (d) **no deploy** named against this window, and no emergency restart, inside the session;
- (e) **the artifact is captured the same evening**: that session's live and rotated out-logs copied and hashed by 23:59Z the same day, the copy's first and last timestamps covering 14:28:00Z-21:17:00Z, with cross-rotation checksum continuity (retention is a file/size budget, ~7 days today, Langston item 7 — so the same-evening copy is mandatory, not margin).
**Span note (Langston edit 2, before F6):** collection runs while `at < end + drain + guard` = **21:17:00Z**; `window_end` fires at the first aligned tick with `at >= end + drain`, i.e. at or after 21:15:00Z, and aligned ticks are every 15 s (`ENTRY_GATE_REFRESH_TICKS = 15` on the 1,000 ms Central Clock), so `window_end` can land up to 14 s after 21:15:00Z. A copy that stops at 21:15:00Z can therefore lack the drain-closure record; every bound in (a), (c) and (e) is 21:17:00Z for that reason.

⚠️ A **loss record** (`recordLoss`, buffer at `MAX_BUFFERED_RECORDS`) does NOT make the session incomplete for the load legs (it is what they measure), but it makes that session's **completeness** legs INCOMPLETE, since a dropped record is a hole in the census.

**2. Minimum sample — the n-floor, per leg:**
- **Completeness legs** (whole-queue counts by class with explicit zeros; every eligible tick reconciled to one started cycle or one busy skip; every watched P8 ID joined to exactly one terminal outcome; storage-boundary joins with no missing, duplicate, extra, out-of-order, cross-mode or cross-class event): **floor = 3 complete sessions of 4.** PASS = at least 3 complete sessions AND zero unexplained mismatches in every complete session. **FAIL = any unexplained mismatch in any complete session** (one counter-example falsifies a completeness claim whatever n is). Fewer than 3 complete = **INCOMPLETE, never pass or fail** → to Kyle. *Why 3:* one lost session must not void an unamendable set whose claim a single complete session can already falsify; two would let one session-specific artifact be half the evidence.
- **Load legs** (`cycle_busy`, `snapshot_missing` with `missing_clock_anchor` / `observer_busy`, the `recordLoss` drop path, `MAX_BUFFERED_RECORDS` pressure): **graded on S4 (Jan 6) ALONE**, stratified by the record's `window` field (Langston item 5). S4 lost, or S4 returning zero for a load leg = **UNEXERCISED → to Kyle as such, never a pass.** It cannot be repaired without another slot. **But a load record in S1-S3 IS an exercise of that path** (Langston wording fix (i)): if one fires on thin tape and not on Jan 6, the label is **"not exercised on normal tape"**, with the thin-tape occurrences reported — not UNEXERCISED flat.
- **The coupling, accepted and stated now (Langston):** a load event on S4 makes S4's completeness legs INCOMPLETE (the loss rule above), leaving exactly 3 sessions — the floor with zero slack. So if a load leg fires on Jan 6 **and** any of S1-S3 is incomplete, the completeness read goes to Kyle as INCOMPLETE.
- **Exercise rule for every leg:** a leg whose population across the complete sessions it is graded on is zero (for example no nonempty xStock queue count, or no Strong Bull Trend commit) is **UNEXERCISED**, never PASS. A Strong Bull Trend commit claim needs its own confirmed same-ID commit; a watched-strategy commit claim needs its own confirmed result.
- **Timing bound (P6 snapshot tie):** pre-registered from the Dec 28 pin read (below) and pushed before 14:28:00Z Dec 29; a snapshot not tied within it is reported unusable for that cycle, and a busy observer on a started cycle is a missed snapshot.

**3. What happens when a session is lost:** it is recorded INCOMPLETE with its cause and its partial records reported, but it is **never replaced, re-run or moved** — the `.env` value is one-use and the set is fixed after F6; any new date is a new slot with Kyle. A deploy forced inside the span (`--in-window` naming D's row) makes **every later session a mixed build, so INCOMPLETE**; sessions before it still count. Below the floor, the read goes to Kyle with the options (a fresh window set at the next release), never a softened criterion.

**4. Reporting (C4): per session, never pooled.** The session key is the record's `window` field, which is the session start as an **epoch-millisecond number, not an ISO string**: S1 `1798554600000`, S2 `1798641000000`, S3 `1798727400000`, S4 `1799245800000` (Langston's parse of the exact value on staging's interpreter). P6's class census covers **the two classes the snapshot names** (`crypto_spot`, `xstock_spot`, hardcoded in its query): co-extensive with `rtb_signals` today (both paper), but it would not see a new class (Langston wording fix (ii)). One row per session — complete/incomplete + cause; ticks expected/present; started cycles, busy skips, missed snapshots; per-class median queue counts with explicit zeros; P8 eligible evaluations per strategy and terminal outcomes; join mismatches; loss records. The verdict for a completeness leg is the **conjunction** "every complete session passed", not a pooled rate. Jan 6 is labelled the only normal-tape session in the table and in the verdict.

**5. The Dec 28 timing-pin read moves after the drill (Langston item 4).** It runs **16:00:00Z-16:30:00Z on Dec 28** — after the drill hour (14:30-15:30Z) and outside the pool gates' [14:11, 15:25Z] range — as an observation-only read with no collection, and only with PM's clearance like any staging read. If it cannot run then, the bound is set from the next available non-drill read before 14:28:00Z Dec 29, and if none exists S1's snapshot-tie leg is reported against no pre-registered bound (UNUSABLE), never a bound chosen afterwards.

**6. Carried for the procedure (OLD's, not mine to edit):** ~~F0/F3 read **17** open windows~~ — **WRONG.** With D's row filed the register holds **18 `WINDOW` lines** (census, all by name); the one the 17 missed was `B-ENTRY-GATE-INC-E` (opened 03:12:40Z). Passing all 18 names to `check --now 2026-12-25T09:00:00Z` exits 0 (a stale name is accepted: the membership test is state-independent). **But the count that drives `check`'s exit 5 is a different number:** `check` names only windows OPEN at `--now` (`scripts/obs-windows.py:263`, the `unnamed` open-state filter), and at 2026-12-25T09:00Z `B-TOKEN-WATCH-FOLLOWUP-MEMORY` (register row filed 11:15:00Z Dec 24, `review_by` 15:00:00Z Dec 24) is STALE, so `check` exits 5 naming **17** and `census` reports **1 stale**. *(Corrected before F6, Langston `1585635883732963549`: the earlier "exits 5 naming 18 … 0 stale" was measured before 15:00:00Z Dec 24.)* That slot ended 13:15Z Dec 24 and may be closed before T0, so T0 may legitimately see 17 `WINDOW` lines, all open. *(Langston `1585640320803274783`: it was closed at 12:20:00Z Dec 24, so T0 sees 17 `WINDOW` lines, all open. A carried 18-name list now exits **7**, not 5: a `close` removes a name, while `stale` keeps it valid. That is why the list is rebuilt at T0.)* **Rule for T0: rebuild the `--in-window` list from the parser at T0 and pass NAMES (every `WINDOW` name, the safe superset), never a count.**

**7. A drill restart must miss every session (Langston, added to D's window row).** After a non-VOID drill, the drill row requires ONE planned graceful restart before its D3 `[INTAKE-TALLY]` read. That restart must fall outside 14:28:00Z-21:17:00Z of any session and before the next guard start, on the same build with the `.env` line untouched. After Dec 28 that is easy; a Jan 4 or Jan 5 run puts it a day from S4.

## Timing bound (P6 snapshot tie): outcome under PRE-REGISTRATION item 5, recorded 2026-12-29 before 14:28:00Z (CC-B; NOT YET REVIEWED, for Coltrane)

This records an outcome the pre-registration already defines. It does not amend the pre-registration.

1. **The Dec 28 16:00-16:30Z timing-pin read did not run.** Evidence: my session's tool calls 15:55-16:35Z Dec 28 contain no such read; no commit, Discord post or scratch file records one or a bound. Staging's `dt-sql` log (`/var/lib/dt-sql/log.jsonl`) shows 66 log lines (calls by the shared `deploy` user) in 16:00-16:29Z, but it records no SQL text or session, so it cannot attribute them, and no output from any of them became a bound. PM found no post either (PM cross-session, Dec 29).
2. **PM cleared the item-5 fallback** (one observation-only read before 13:30Z Dec 29) and left the judgement to me: if such a bound would mislead, record UNUSABLE.
3. **Decision: no fallback bound. S1's snapshot-tie leg is UNUSABLE**, as item 5 says ("reported against no pre-registered bound (UNUSABLE), never a bound chosen afterwards"). Why a fallback would mislead:
   - The quantity tied is `observedAt - at`: the database `statement_timestamp()` of `readEntryGateQueueSnapshot` minus the Central Clock tick (`server/core/observability/entry-gate-evidence.ts:117-163` at `cb572666b`). It contains the app's own event-loop delay, its `diagDb` pool acquisition, the network hop, and the staging-host/database clock offset.
   - A crew read through `dt-sql` runs on its own new TLS connection, outside the app process. It sees none of the app's event-loop or pool-acquire delay and adds its own login time. It measures a different object.
   - The only time left is outside the US session (about 10:30-13:30Z Tuesday), when pool load is lower than the 16:00Z slot. The live pool wait reached 1,180 ms max during the Dec 29 03:26Z read alone. A bound from a quiet hour would make loaded-hour snapshots read as untied for a reason the bound itself caused.
   - The method for the pin read was never written down. Choosing the method and the number now would be choosing the instrument after the pre-registration.
4. **S2, S3 and S4.** Item 5 names only S1. Items 2 and 5 provide no later bound, and any bound set after S1 runs would be set with S1's data visible, so it would be "chosen afterwards". I therefore read S2-S4's snapshot-tie leg as also having no pre-registered bound. **This reading is for Coltrane to rule on, not settled.**
5. **What is still reported:** every `snapshot` record's raw `observedAt - at`, `elapsedMs` and `monotonicElapsedMs`, per session, descriptively, with no tie verdict; `snapshot_missing` reasons (`observer_busy`, `missing_clock_anchor`, `query_failed`, `invalid_result`) are counted as pre-registered, since a busy observer on a started cycle is a missed snapshot regardless of any bound. The other legs are unaffected.

### Dec 29 S11 reviewer ruling and capture custody

Coltrane ruled at **13:10:22Z**, on request `1587457254993690699` at exact `df7bb8145016080224d48cc8a5600249f58677c7`: **P6 snapshot tie is UNUSABLE for S1–S4.** The original missed-pin session trace remains unverified. Record raw snapshot timings and `snapshot_missing` reasons per session. Leave the snapshot tie and tick-tied queue medians ungraded. Apply the registered controls to tick and cycle reconciliation, P8 and the S4 load legs. The verifier at `scripts/analysis/b-entry-gate-inc-d.mjs:286` requires a positive configured bound. A run with an invented bound cannot supply these grades.

The read-only D-2 collection is scheduled on the CC-B Windows host for Dec 29–31 and Jan 6. `DawnTrader-CCB-IncrementD-S11-pre` pins the process at 14:27:35Z, `-witness` checks the first in-process record at 14:29:35Z, and `-capture` pins the process after 21:17Z before copying the live and rotated stdout sources. Its durable working directory is `C:\Users\kyleg\DawnTrader-evidence\entry-gate-inc-d\`, with per-date source inventories, source and local file checksums, a separate D-record index and exact capture receipt. A 4,096-byte read of live stdout passed source SHA-256 and byte-length readback, and a local two-file fixture exercised the rotation boundary index. The first registered session and its same-evening production receipt are still owed. Any missing witness or receipt must be reconciled from the captured sources before grading.
