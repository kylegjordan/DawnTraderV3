OBJ-2 class A, chunk Q20, reader B. Pin `8c8b46bf6` (checkout HEAD confirmed `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`). All 11 rows are stratum DS direct reads, so the service accessors in the brief's resolution section are not used here (I did not re-check that section against the service). Deploy-gap marks: A313, A315, A319, A320, A322, A323 are `file_at_deployed=changed / STAMPED`; A314 and A321 are `changed / UNPARSED`; A316, A317, A318 are `same / READABLE`. Classes below are from the pin only. Live keys: all 58 `data_lifecycle` rows, and the `database_monitor` and `xstock_bar_availability` rows these sites read, are `(*,*,*,*)`, so no row has a w1 or w2 case. Invocations are as recorded in `OBJ2_D_CENSUS.txt` lines 131-137.

| id | verdict | failure | per-failure | await | mark | partial | first use | evidence |
|---|---|---|---|---|---|---|---|---|
| A313 | A-CONFIRMED | throw | absent=n/a (zero rows is the normal pass result, not a missing setting); throw=A; wildcard=n/a (selects non-`*` rows only) | await | - | - | - | See E313 |
| A314 | A-CONFIRMED | absent+throw | absent=A; throw=A; wildcard=n/a (all four dimensions pinned) | await | - | - | - | See E314 |
| A315 | A-CONFIRMED | absent+throw | absent=A; throw=A; wildcard=none live (query pins no dimension) | await | - | - | - | See E315 |
| A316 | A-CONFIRMED | absent+throw | absent=A; throw=A; wildcard=n/a (all four dimensions pinned) | await | - | - | - | See E316 |
| A317 | A-CONFIRMED | absent+throw | absent=A; throw=A; wildcard=none live (query pins no dimension) | await | - | - | - | See E317 |
| A318 | A-CONFIRMED | absent+throw | absent=A (required keys; optional per-table override, see E318); throw=A; wildcard=none live (query pins no dimension) | await | - | - | - | See E318 |
| A319 | RECLASS-C | absent | absent=C (literal 0); throw=A; wildcard=n/a | await | silent | - | - | See E319 |
| A320 | RECLASS-C | absent | absent=C (literal 0); throw=A; wildcard=n/a | await | silent | - | - | See E320 |
| A321 | A-CONFIRMED | absent+throw | absent=A; throw=A; wildcard=n/a | await | - | - | - | See E321 |
| A322 | RECLASS-C | absent | absent=C (literal 0); throw=A; wildcard=n/a | await | silent | - | - | See E322 |
| A323 | A-CONFIRMED | absent+throw | absent=A; throw=A; wildcard=n/a | await | - | - | - | See E323 |

## Evidence

**E313** `server/scripts/b75-retention-sweep.ts:330-336`: `const narrow = await client.query(\`SELECT constant_name FROM module_constants WHERE module_name = 'data_lifecycle' AND (exchange IS DISTINCT FROM '*' OR asset_class IS DISTINCT FROM '*' OR strategy IS DISTINCT FROM '*' OR regime IS DISTINCT FROM '*') ...`.
- Use: `:337-338` `const narrowNames = ...; if (narrowNames.length > 0) {` warns and raises a warning alert; else `resolveSweepAlerts(...)`. The names are also passed to `parseXstockSnapshotLifecycleConfig` (`:389`), which refuses narrow snapshot keys (`xstock-snapshot-policy.ts:84-88`).
- If all `data_lifecycle` rows were missing, this returns zero rows and the next read (`:357`) refuses.
- Throw walk: `loadConfig` has no catch. `runSweep` `:2294-2298` is `try { cfg = await loadConfig(ctl); } finally { await ctl.end(); }`. It goes up through `runRetentionSweepCliBody` and `runRetentionSweepCli` (no catch) to `runRetentionSweepProcess` `:2412-2424`: `catch (err) { console.error('[B75 sweep] fatal:', err); await deps.raiseAlert('B75 retention sweep CRASHED', ..., 'critical', ...); deps.exit(1); }`. It refuses, alerts and exits non-zero.
- `raiseSweepAlert` `:1548` and `resolveSweepAlerts` swallow only their own alert-store errors.
- Only other importers found are two unit tests.
- Entry: root cron 02:15 through `b75-retention-run.sh`.

**E314** `b75-retention-sweep.ts:357-360`: `SELECT constant_name, value FROM module_constants WHERE ${DATA_LIFECYCLE_SCOPE_SQL}` (`hot-horizon.ts:25-26` pins all four to `*`).
- Absent: `reqStr` `:364-368` throws for `warm_bucket` and `warm_prefix`. `reqNum` `:371-377` (through `parseLifecycleNumber`, `hot-horizon.ts:30-32`) throws for every partitioned and plain table retention (`:381-387`) and for `slice_threshold_hot_bytes` (`:396`).
- `parseXstockSnapshotLifecycleConfig` (`xstock-snapshot-policy.ts:91-110`) throws on a missing snapshot key or mutation flag.
- Throw path is as E313. The sweep does nothing when this fails.

**E315** `server/scripts/b-disk-file-tiering.ts:69`: `SELECT constant_name, value FROM module_constants WHERE module_name = 'data_lifecycle'`.
- Absent: `str`/`num` `:71-80` throw for `warm_bucket`, `warm_prefix`, `disk_file_hot_days`, `disk_file_run_cap_bytes`, `disk_file_backlog_free_bytes`, `disk_file_free_floor_bytes`.
- The same map is kept as `constants` (`:88`). The per-folder key `disk_file_hot_days_virtual_trades` is read by `specHotDays` (`server/services/data-archive/disk-file-tiering.ts:97-101`): absent gives `'missing_key'`. `planSpecWindows` `:150-154` then warns and skips that folder ("no fallback to disk_file_hot_days"), and the DONE line names it (script `:369-370`). The action does not happen. The interface comment at `:40` says "Absent → the global `disk_file_hot_days`", which the code does not do for a folder that has a `hotDaysKey`. This key has no live row, and I found no seed under `drizzle`; the deployed script does not call `planSpecWindows`.
- Throw walk: `loadConfig` is called at `:312`, inside `try { ... } finally` (`:371-374`: client end, lock unlink). `main().catch` `:377-381`: `log(\`FATAL ...\`); log('DONE moved=0 failed=1 fatal=1'); process.exit(1);`. It refuses, leaves a log record and exits non-zero. The script raises no alert itself; its comments say `archival-health` pages on the DONE line (not read).
- Entry: root cron 02:45.

**E316** `server/scripts/b75-cold-audit.ts:152-157`: `SELECT constant_name, value FROM module_constants WHERE module_name = 'data_lifecycle' AND constant_name = ANY($1::text[]) AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'`.
- Absent: `auditConfigFromMap` `:101-132` throws `REFUSED` for every key (`num`, `strArray`, `cold_bucket`; `coldLimitsFromMap` `cold-limits.ts:17-26`). I saw no default.
- Throw walk: called at `:550`, inside `main`'s try. `catch (err) { failed = true; console.error(\`${TAG} FAILED:\`, err); }` (`:640-642`), then finally prints `DONE ... failed=1` and returns 1. `:654` sets `process.exitCode`. It refuses before the meter or read-back, with no alert from the script on this path.
- Only caller is `:550`.
- Entry: root cron 04:10.

**E317** `server/scripts/b75-cold-liveness.ts:44-50`: `SELECT value FROM module_constants WHERE module_name='data_lifecycle' AND constant_name='cold_bucket' LIMIT 1`, then `if (typeof v !== 'string' || v.length === 0) { throw new Error('missing or non-string data_lifecycle.cold_bucket'); }`.
- Handlers: `finally { await c.end(); }`. In `main` `:93-101`, `catch (err) { ...; console.error(...); await raiseAlert(msg); process.exit(1); }`. The alert is critical, dedupe key `cold-path-liveness` (`:58-72`; `raiseAlert` swallows its own failure and logs it).
- A connect or query failure takes the same path.
- Live row: `cold_bucket,*,*,*,*`.
- Entry: root cron Monday 04:00.

**E318** `server/scripts/b75-cold-rotator.ts:77-81`: `SELECT constant_name, value FROM module_constants WHERE module_name = 'data_lifecycle'`.
- Absent: `reqNum`/`reqStr`/`reqBool` `:83-103` throw, and `coldLimitsFromMap(map, 'B75 rotator')` throws. This covers `default_warm_retention_days`, `cold_rotator_dry_run`, the bucket, prefix and provider strings, the free floor, the limits, the candidate cap and the deadline.
- Optional overrides `<table>.warm_retention_days` (`:109-117`) are harvested only if present. `:73` is `cfg.perTableWarmRetentionDays.get(sourceTable) ?? cfg.warmRetentionDays`. No such per-table row is live (only `default_warm_retention_days`), so the default is today's setting for every table. I treated this as the w2 analogue, not a substitution.
- Throw walk: `:519-523` `try { cfg = await loadConfig(ctl); } finally { await ctl.end(); }`, then `runColdRotatorProcess` `:961-965` `catch (err) { console.error('[B75 rotator] fatal:', err); deps.exit(1); }`. This happens before the lock is taken. It refuses with a log line and non-zero exit, and no alert on this path.
- Entry: root cron, 1st of the month, 03:00.

**E319** `server/scripts/b-xstock-bar-availability-capacity-gate.ts:536-539`: `(SELECT value FROM module_constants WHERE module_name='database_monitor' AND constant_name='plan_cap_mb' AND ${WILDCARD_SCOPE_SQL} LIMIT 1) AS plan_cap_mb` (scope pins all four, `:140`).
- Absent gives SQL NULL. `num` (`:479-481`) is `const parsed = Number(value ?? 0);`, so a literal 0 is used: `:862` `planCapMb: num(meta?.plan_cap_mb)` and `:890` `planCapMb: num(meta.plan_cap_mb)` (written into the verdict JSON as the governed value).
- Effect: `:357` ceiling is 0; `governedCapacityConstants` (`:406`) and `capacityAdmission` are false; `classifyPartialVerdict` gives `fail`. So the gate does not pass, and `failedChecks` names those checks. No message says the row is missing, and `num` emits nothing. The runner stores the verdict as an alert.
- Throw walk: the query is at `:529` through `budgetedQuery`. The inner catch `:715-720` is `ROLLBACK; if (!(error instanceof InconclusiveRead)) throw error; stopped = error;`. Outer `finally { await client.end(); }`. `main().catch` `:934-936` sets exit code 1 (fatal). The runner turns that into `no-verdict` and a warning alert.
- If `InconclusiveRead` hits the meta leg itself, `meta` stays null, `meta`-leg checks are not graded, `governedCapacity` is null and the verdict is `inconclusive`: no pass, and the 0 is not used in a graded check.
- Entry: spawned by `b-xstock-bar-availability-verdict-runner.ts:576` (cron 00:15, when no verdict exists for the window). Hand run is documented at gate header `:8-11`.

**E320** `:540-543`: the same shape for `database_monitor.critical_threshold_pct`. Uses: `:863` `criticalThreshold: num(meta?.critical_threshold_pct)` and `:891`. Absent gives 0, so ceiling 0 and `governedCapacityConstants` / `capacityAdmission` fail. Handlers and entry as E319.

**E321** `:544-547`: `xstock_bar_revision_event.hot_retention_days` under `DATA_LIFECYCLE_SCOPE_SQL`.
- Use `:561-565`: `const revisionHotRetentionDays = parseLifecycleNumber(meta.revision_hot_retention_days); if (revisionHotRetentionDays === null) { throw new Error('governed xStock revision hot retention is absent or invalid'); }`.
- Handlers: `:715-719` rethrows (not an `InconclusiveRead`), then `:722-723` client end, then `main().catch` exits 1 with no verdict JSON. The runner raises its `produced NO verdict` warning alert.
- Query throw as E319.

**E322** `:548-552`: `xstock_bar_availability.venue_session_max_gap_seconds`, scope pinned.
- Use `:560`: `venueSessionMaxGapSeconds = num(meta.venue_session_max_gap_seconds);`. Absent gives 0.
- The 0 goes into `isCompleteVenueSession(..., venueSessionMaxGapSeconds)` (`:787`), so sessions fail continuity; into `governedCapacityConstants` (`:408`, `:864`), which fails; and into the verdict's `governedCapacity.venueSessionMaxGapSeconds` (`:893`).
- The gate does not pass, but a literal stands in for the value and nothing reports it as missing. Handlers and entry as E319.

**E323** `:553-557`: `(SELECT value #>> '{}' ... constant_name='graded_window_start' ... LIMIT 1) AS graded_window_start`.
- Use `:566-569`: `governedWindowStart = new Date(String(meta.graded_window_start)); if (!Number.isFinite(governedWindowStart.getTime())) { throw new Error('governed xStock graded_window_start is absent or invalid'); }`. Handlers as E321.
- The `?? args.windowStart` at `:726` applies only when the meta leg was stopped by `InconclusiveRead`. In that case `observedAt` is null, the reported window is null and no `meta` check is graded, so it is not classed as a substitution.
- The verdict runner reads the same key first in a separate process (`verdict-runner.ts:525-531`, `:406`) and throws if it is missing, so on the cron path the gate would not be spawned. I did not mark DOMINATED-BY because that is a different process and the gate is also documented for hand runs.

## Cannot see
- Whether any script differs in behaviour at the deployed ref `bf6568...` (A313-A315 and A319-A323 files are marked changed); I read the pin only, apart from checking two points in the deployed tiering and sweep scripts.
- The pin's sweep requires `hot_retention_days` for `correlation_skip_daily`, `execution_attempt_audit` and `outcome_corpus_capture_ledger`. None of the three is in the live-keys file, and none is in the deployed sweep script. This affects the per-key reading of A314 after deploy, not its class.
- Whether A319, A320 and A322 should count as fail-closed: the gate does refuse to pass, through a failed check named `governedCapacityConstants`, but by way of a literal 0 and without saying the row is missing. I applied the brief's literal-substitution rule.
- Whether `archival-health` or any other monitor pages on the tiering, cold-audit or rotator failures; I did not read it.
- Hand runs by an operator, beyond what the script headers document.
