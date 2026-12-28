# B-MEASUREMENT-BUILD-STAMP — STEP 4 CHANGE LIST (code review at the graded ref)

**Owner:** NEW Claude (CC-B). **Reviewer:** Langston. **Ref:** `origin/migration/aws-supabase` at `6d66b97fd` (contains every commit below).
**Two gates, two dispatches** (one gate per invocation): **GATE A** = Part A (identity, boot rows, stamps, migration: P-1..P-7). **GATE B** = Part B (counter segments and shutdown flush: P-8, P-8a) plus the one finding in §B.4.

## DISPATCH HEADER

| field | value |
|---|---|
| **i. DECLARED CHANGE-CLASS** | `change-class: architecture` (scope header, `B_MEASUREMENT_BUILD_STAMP_SCOPE.md`) |
| **ii. DOC SET (architecture)** | SCOPE — **present**, `Claude Comms and Packages/Scope Files/B_MEASUREMENT_BUILD_STAMP_SCOPE.md` (r1 `dc15cbe83`). PRE_AUDIT — **present**, `Claude Comms and Packages/Scope Files/B_MEASUREMENT_BUILD_STAMP_PRE_AUDIT.md` (PROCEED, last touched `b8008bf71`). COMPLETION_REPORT — **absent** (Step 11). BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP — **absent**, owed at Step 10 (all REQUIRED for this class). PHASE_19_PLAN / shared MEMORY + MEMORY_CC_B / your MEMORY — owed at Step 10. Task list CC_B — owed at Step 10. |
| **iii. STEP-2 REFERENCE** | `Claude Comms and Packages/Scope Files/B_MEASUREMENT_BUILD_STAMP_PRE_AUDIT.md`, Step-2 PROCEED folded at `433004432`. Its §0 items 5-9 are Step-3 amendments that you rule on here. |

**Commits (all lead `B-MEASUREMENT-BUILD-STAMP`):** `43f97136c` P-1/P-3 · `c09956eea` P-2 crypto half + P-4 · `da591f605` P-5 · `525bee966` CI fix (test dropped a shared table) · `05dd39c95` P-6a · `5e069ba44` A-2.8 writer list · `79ff9ef25` P-6 · `4d6269f55` CI fix (cron fence) · `53bee0429` P-7 · `12d9399af` restore-writer fence · `268515b22` P-8/P-8a · `b8008bf71` pre-audit lines · `6d66b97fd` P-12 route test.
**Untracked files:** none in the change set (`git status --porcelain` shows only `.claude/launch.json`, never committed).
**CI:** run `52379872427` at `268515b22` — 7/7 green per job. `6d66b97fd` (test only) is pushed; its run is pending.
**P-11 (decision path reads nothing new):** at the ref, the batch's names (`writer_boot`, `process_boots`, `process-identity`, `bootId`, `buildSha`, `boot-segment-store`, `shutdown-flush-registry`) appear in the decision modules (signal orchestrator, SQE, RTB, execution engine, sizing, exits) only as INSERT column lists stamping the row (`rtb-shadow-store.ts:125,137`, `exit-strategy-replay-service.ts:575,581`). Every reader of `writer_boot_id` is the bar-availability gate script, the cold rotator's proof, the exact-archive evidence and `xstock-bar-availability.ts:254-279` (#707's own boot column, which predates this batch). The importers of `process-identity` outside those are display/diagnostic writers (`routes/health.ts`, `routes/calibration.ts`, `level-basis-funnel-writer.ts`, `kraken-price-source-diagnostics.ts`, `obj5-reconnect-host.ts`) and `cost-environment-writer.ts` (records the build). **No decision reads a build or a boot.**

---

## PART A — GATE A: IDENTITY, BOOT ROWS, STAMPS, MIGRATION (P-1..P-7)

### A.1 NEW `server/core/process-identity.ts` (P-1) — one reader of the build define
```ts
declare const __DAWNTRADER_BUILD_SHA__: string | undefined;
const BUILD_SHA_SHAPE = /^[0-9a-f]{40}$/;
export function parseBuildSha(raw: unknown): string | null {
  return typeof raw === 'string' && BUILD_SHA_SHAPE.test(raw) ? raw : null;
}
function definedBuildSha(): unknown {
  return typeof __DAWNTRADER_BUILD_SHA__ === 'undefined' ? undefined : __DAWNTRADER_BUILD_SHA__;
}
export const buildSha: string | null = parseBuildSha(definedBuildSha());
export const bootId: string = randomUUID();
export const pid: number = process.pid;
export const processStartedAt: string = new Date(Math.round(performance.timeOrigin)).toISOString();
export function requireBuildSha(writer: string): string {
  if (buildSha === null) throw new BuildIdentityUnavailableError(writer);
  return buildSha;
}
```
Malformed define → `null`, never a guessed value. `requireBuildSha` refuses for writers whose record is meaningless without a build (cost-environment snapshots, A-2.6).

### A.2 NEW `server/core/script-identity.ts` (P-3) — the checkout identity for `tsx` scripts (§0 item 3)
`captureCheckout()` runs `git rev-parse HEAD` then `git status --porcelain` ONCE at module load; a failed or malformed HEAD returns `{ ok:false, reason }`; `scriptIdentity(name)` throws `ScriptIdentityUnavailableError` on that. Shares `bootId`/`processStartedAt` with `process-identity.ts` (one boot id per process — P-6a unified the earlier separate mint). The exact-archive evidence reader refuses a dirty tree (`exact-archive-evidence.ts`, test `script-identity.test.ts`).

### A.3 P-4 — every in-process build reader on the one module
The build readers of pre-audit A-1.1 moved off `dist/BUILD_SHA` / per-file reads onto `process-identity.ts` (`c09956eea`, eight files): `routes/health.ts:48`, `routes/calibration.ts:15-31`, `cost-environment-writer.ts:36`, `level-basis-funnel-writer.ts:57`, `kraken-price-source-diagnostics.ts:337`, `obj5-reconnect-host.ts:15`, `crypto-recorder-boot-record.ts`, `exact-archive-evidence.ts` (script half). Example (`level-basis-funnel-writer.ts`):
```diff
-    buildSha: readBuildShaFromDisk(),
+    buildSha: processBuildSha, // B-MEASUREMENT-BUILD-STAMP P-4: the running bundle's build, not the file on disk
```
**Behaviour change to attack:** the disk file named the build ON DISK, which after a deploy is the NEW build while the OLD process still serves; the define names the build that is RUNNING. That is the point of the batch, but it is a change in what four diagnostic surfaces report during a deploy overlap.

### A.4 P-5 — migration `drizzle/migrations/2026-12-28-b-measurement-build-stamp.sql` (+ rollback, MANIFEST)
```sql
CREATE TABLE IF NOT EXISTS process_boots (
  boot_id uuid PRIMARY KEY, build_sha text, pid integer NOT NULL,
  process_started_at timestamptz NOT NULL, kind text NOT NULL, dirty boolean,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT process_boots_build_sha_shape CHECK (build_sha IS NULL OR build_sha ~ '^[0-9a-f]{40}$'),
  CONSTRAINT process_boots_kind_shape CHECK (kind = 'server' OR kind ~ '^script:[a-z0-9][a-z0-9._-]*$'),
  CONSTRAINT process_boots_dirty_for_scripts CHECK ((kind = 'server') = (dirty IS NULL)),
  CONSTRAINT process_boots_pid_positive CHECK (pid > 0)
);
```
Then one transaction PER TABLE, each `SET LOCAL lock_timeout = '5s'; ALTER TABLE <t> ADD COLUMN IF NOT EXISTS writer_boot_id uuid;` (nullable, no default — a metadata-only change, no rewrite), over the 28 `ADDED_TABLES` in `server/core/build-stamp-population.ts`, plus a post-condition (`:311-315`) that every added PARENT table carries the column and the three `CARRIED_TABLES` already carry `writer_boot_id uuid`. **Corrected after Gate A (Langston `1587215481193111756`):** the child-partition check is not in the migration; it is `b-measurement-build-stamp-db.test.ts:42-50`, with a positive control (at least one child exists). The population list is ONE TS constant that the migration's order, the integration test (`b-measurement-build-stamp-db.test.ts`) and the unit test (`build-stamp-population.test.ts`) all check against. Rollback drops the function, then the columns, then the table.
**Attack:** the per-table `lock_timeout 5s` means a busy table makes THAT statement fail and the migration stop part-way, leaving earlier tables altered. It is re-runnable (`IF NOT EXISTS`), so the recovery is "run it again", but the failure is not atomic across tables by design (A-2.3: one global transaction would hold 28 table locks behind the busiest one).

### A.5 P-6a — `server/core/process-boot-record.ts`: the boot row writer
```ts
const BOOT_INSERT_SQL =
  'INSERT INTO process_boots (boot_id, build_sha, pid, process_started_at, kind, dirty) ' +
  'VALUES ($1::uuid, $2, $3, $4::timestamptz, $5, $6) ON CONFLICT (boot_id) DO NOTHING';
export async function recordProcessBoot(row, opts: { retry: boolean }): Promise<'written'|'retrying'|'failed'> {
  try { await deps.insert(row); deps.log(...'boot row written'...); return 'written'; }
  catch (e) { /* log loudly; addAlert dedupe `process-boot-record-failed:<bootId>` (warning);
                 server: retryAfter(60 s) until it lands, then resolveAlert(evidence 'written on retry N');
                 script: no retry, the alert stands */ }
}
```
`server/index.ts:992-995` — not awaited, never throws:
```ts
const { recordProcessBoot, reportServerBuildIdentity, serverBootRow } = await import('./core/process-boot-record');
const bootRow = serverBootRow();
void recordProcessBoot(bootRow, { retry: true });
void reportServerBuildIdentity(bootRow);
```
`reportServerBuildIdentity`: build present → resolves `process-boot-build-unknown:server`; build absent → raises it (one warning, self-clearing on the next boot that has a build). Actor `process-boot-record` added to `ALERT_ACTORS` as `machine` (`system-alerts.ts:267`). The retry dependency is named `retryAfter`, not `schedule` (`4d6269f55`: the cron fence counts any `.schedule(`).

### A.6 P-6 — every writer of a population table stamps `writer_boot_id` (`79ff9ef25`)
Writers per table are listed in pre-audit A-2.8 (`5e069ba44`). Representative hunks:
```diff
// rtb-shadow-store.ts:125,137
-      sqe_verdict, sqe_reject_reason, closed, opened_at, created_at
+      sqe_verdict, sqe_reject_reason, closed, opened_at, created_at, writer_boot_id
-      false, NOW(), NOW()
+      false, NOW(), NOW(), ${writerBootId}::uuid
// storage.ts createClosedTrade: drizzle insert gains writerBootId: processBootId
// ohlc-batch-writer.ts:1242 (ON CONFLICT arm)
+          writerBootId: sql`EXCLUDED.writer_boot_id`,
// archive-batch-writer.ts: central stamp — WRITER_BOOT_ID_COLUMN appended to every archive batch insert
// b75-cold-rotator.ts:311-317,347: copies writer_boot_id warm->cold and PROVES it:
+                AND cold.writer_boot_id IS NOT DISTINCT FROM warm.writer_boot_id
```
Tests: `b-measurement-build-stamp-writers.test.ts` (statement-text checks per writer incl. the cold copy and its proof; createClosedTrade stamp; archive central stamp; the archive-evidence boot row is written FIRST and its failure refuses the evidence; xStock bars NOT stamped).

### A.7 P-7 — `writer_boot(uuid) RETURNS process_boots` (STABLE, PARALLEL SAFE), not a view (§0 item 7)
```sql
CREATE OR REPLACE FUNCTION writer_boot(p_boot_id uuid) RETURNS process_boots
  LANGUAGE sql STABLE PARALLEL SAFE
  AS $fn$ SELECT * FROM process_boots WHERE boot_id = p_boot_id $fn$;
```
Study form: `(writer_boot(writer_boot_id)).build_sha`; `.boot_id IS NULL` = no boot row, kept apart from `build_sha IS NULL` = a boot with no build. Tested on real PostgreSQL in the integration test.

### A.8 JUDGEMENT CALLS — PLEASE RULE (Gate A)
1. **§0 item 5 — the stamp is never NULL from an app writer.** The plan said a missing identity writes NULL + alert; as built, the stamp is always the process boot id (exists from import), and what can be missing is the BUILD behind it (`process_boots.build_sha` NULL + the build-unknown warning). Reason: a NULL stamp would also drop pid/start, and make an unknown build indistinguishable from a missed writer in the P-9 read.
2. **§0 item 6 — `xstock_spot_ohlc_1m` is NOT stamped here** (KD-284: its only writer is #707's database function; redefining it is out of #707's release). P-9 excludes it by name; it joins P-2's xStock half after #707 serves. Meanwhile each row is traceable through its winning revision's event row, which carries the bar writer's boot id (A-2.8). **This is the A-2.8 residual.**
3. **§0 item 7 — function, not a view** (a view over 27 tables, several partitioned, would make every later `DROP/ALTER COLUMN` on them fail until the view is dropped).
4. **The evidence-path refusal.** `exact-archive-evidence.ts` writes the script's boot row BEFORE the evidence row and REFUSES the evidence if the boot row fails — the one place a boot-row failure blocks a write, because that evidence's whole job is to name the code that produced it.
5. **The ohlc `EXCLUDED` arm.** On conflict the bar row takes the NEW writer's boot — the stamp names the LAST writer, consistent with the row's other columns being the last writer's.
6. **The cold copy keeps the warm stamp** — the cold row is the warm row moved, so it names the process that WROTE the record, not the rotator; the proof makes a mismatch fail the rotation.
7. **The cron-fence rename** (`schedule` → `retryAfter`) — the fence is right; the name was the problem.

---

## PART B — GATE B: COUNTER SEGMENTS AND THE SHUTDOWN FLUSH (P-8, P-8a)

### B.1 NEW `server/core/observability/boot-segment-store.ts` (P-8) — one store, both trackers
Each process writes only `logs/<tracker>-segments/<bootId>.json`; every other file is frozen input. At module load `fold(true)`; every 60 s `tick()` re-folds when the inputs changed (`stamp()` = legacy mtime + every other segment's mtime), then writes the live segment. **Getters read memory only** (`view`, `keys`, `startedAt`).
```ts
view(key: string): R | undefined {          // base (folded) + live (this boot)
  const b = this.base.get(key); const l = this.live.get(key);
  if (!b && !l) return undefined;
  const out = this.spec.blank(); if (b) this.spec.add(out, b); if (l) this.spec.add(out, l); return out;
}
fold(merge) {
  // legacy pre-P-8 file: folded IN PLACE as a row, never written (§0 item 8)
  const legacy = this.read(this.spec.legacyPath);
  if (legacy) rows.set(`legacy:${...}`, { bootId: null, ..., counts: legacy.stats });
  // build-<sha|unknown>.json: one row per boot; then <bootId>.json segments override by bootId
  ...
  if (merge && Number.isFinite(saved) && this.now() - saved > FROZEN_AFTER_MS) segmentsToMerge.push({ file, row });
}
private read(file) { /* ENOENT -> null; unreadable -> QUARANTINE; keySchema mismatch -> QUARANTINE */ }
```
`mergeFrozen` writes `build-<sha>.json` via tmp+rename, then unlinks the merged segments (a failed unlink is harmless: rows are keyed by bootId). Frozen = `savedAt` older than 120 s.

### B.2 The two trackers (`active-funnel-tracker.ts`, `guard-eval-tracker.ts`)
Their own normalisers run on every row (A-3.5, test *"its own normaliser runs on every segment"*). Both register a shutdown flush:
```ts
reloadCheckpointFromDisk(); // active-funnel-tracker.ts:373 -> _store.fold(true)
const _ckptTimer = setInterval(() => _store.tick(), 60_000);
if (typeof _ckptTimer.unref === 'function') _ckptTimer.unref();
registerShutdownFlush('active-funnel-tracker', () => _store.writeLive());   // :378
```

### B.3 NEW `server/core/observability/shutdown-flush-registry.ts` (P-8a) + `server/index.ts:1826,1842`
```ts
export function flushCounterCheckpoints(log = ...): string[] {
  const failed: string[] = [];
  for (const [name, flush] of _flushes) {
    try { flush(); } catch (err) { failed.push(name); try { log(`[shutdown-flush] ${name} ... FAILED — up to 60 s of its counts are lost:`, err); } catch {} }
  }
  return failed;
}
```
Called synchronously immediately before `process.exit(0)` (`:1826`) and before `process.exit(1)` in the catch (`:1842`) — §0 item 1 (the scope's position lost up to 5 s of counts behind the awaited ring flush, and the catch path skipped it).

### B.4 JUDGEMENT CALLS — PLEASE RULE (Gate B)
1. **§0 item 8 — the pre-P-8 file is folded in place, never moved.** During a deploy overlap the OLD process keeps rewriting it every 60 s and at its exit; moving it would double-count every pre-release count. Tests: *"the pre-P-8 file of the same schema is folded and NEVER written"*, *"a late write … by an overlapping OLD-code process"*.
2. **§0 item 9 — a normalizer sample can now stamp a segment's start** (both guard-eval writers go through the store). Moves the reported start earlier only on a fresh install whose first count is a normalizer sample.
3. **FINDING, proposed disposition 1 (fold into this batch) — your ruling decides it.** The checkpoint folders are `path.join(process.cwd(), 'logs', …)` (`guard-eval-tracker.ts:119-120`, `active-funnel-tracker.ts:316-317`), the fold and the 60 s timer start AT MODULE LOAD, and the strategy files import `guard-eval-tracker` (17 non-test files reference it at the ref, ten of them strategies, e.g. `strategies/orb.ts`, `support-bounce.ts`). So a `tsx` script run from the app folder that imports a strategy (a replay) **folds the server's segments at load and, if it runs past 60 s with guard evals, writes its own segment into the server's folder** — its counts then show in the live server's guard-eval totals. **Pre-existing, and P-8 makes it no worse:** before P-8 the same script OVERWROTE the server's single checkpoint file with its own cumulative. After P-8 its segment carries `buildSha: null` (no define under `tsx`) and merges into `build-unknown.json`, so it is SEPARABLE but still summed into the view. A second, much smaller effect: two processes running `fold(true)` within the same few milliseconds can lose a segment in the read-modify-write of `build-<sha>.json` (needs a segment to cross the 120 s line between the two reads; one PM2 server process makes this a script-vs-server case only).
   **Proposed fix (P-8b, small):** only the server process persists or merges segments — `server/index.ts` marks the process as the server before the trackers load (or the store checks an explicit server flag set at boot), and a non-server process folds read-only and never writes or merges. That removes both effects. **Not yet established:** which staging cron scripts import a strategy (the crontab is not in the repo); I have not read it, so I do not claim one does today.
4. **The P-12 route test** is at the tracker level (`6d66b97fd`): the getters the routes call, with `readFileSync/readdirSync/statSync/existsSync` spied — mutation-proved (a getter calling `fs.existsSync` fails it).
5. **What P-8 does not do:** counts from a SIGKILL (no shutdown flush) lose up to 60 s, as before.

---

## GATE A — RULED PROCEED (Langston `1587215481193111756`), FOLDS
All seven §A.8 rulings stand; §A.4 agreed. Folded before Gate B:
1. **The fold (P-9 had no constant).** `build-stamp-population.ts` now holds `NOT_STAMPED_TABLES` (table → reason; `xstock_spot_ohlc_1m` only), `P9_READ_TABLES` (stamped minus not-stamped) and `buildP9ReadSql(since, writeTimeColumn)`, which refuses unless its column map covers exactly `P9_READ_TABLES`. The writers test fences each `NOT_STAMPED_TABLES` entry as unstamped and a COVERAGE test requires a writer proof for exactly `P9_READ_TABLES` (mutation-checked: dropping one table's proof fails it). The P-9 write-time columns are supplied at Step 7, after R-6 confirms each.
2. **Minor (a):** `script-identity.ts` runs `git` with `cwd: CHECKOUT_ROOT`, resolved from its own file (`import.meta.url`), never `process.cwd()`. Only `tsx` scripts import it (the server never does).
3. **Minor (b):** `public.writer_boot(uuid) RETURNS public.process_boots … FROM public.process_boots`; the comment and the rollback's `DROP` are qualified too.
4. **Minor (c):** the boot-record-failed alert body says the key is per boot, so a restart loop raises one per restart.
Also: `build-stamp-population.test.ts` normalises CRLF when it reads the migration (a Windows checkout failed it locally; CI was never affected).

## GATE B — RULED PROCEED (Langston `1587219964463554621`, read at `527682e32`), FOLDS
§B.1-§B.3 as written; §0 item 8 accepted with its boundary; §0 item 9 accepted; §B.4(3) disposition 1 (fold), scope widened (14 import sites; `server/scripts/w20c/real-deps.ts:29`; no staging cron reaches a tracker at import depth 2, Langston read root's crontab; depth 3+ not traced). KD-285 ACKED, `NO HOLD`.
1. **C-1 (P-8b):** `server/core/process-role.ts` (a process-global flag; `markServerProcess` / `isServerProcess`), set by `server/server-process-marker.ts`, which `server/index.ts` imports right after the TLS boot gate. `BootSegmentStore` writes its segment, merges frozen segments and quarantines a file only when `isWriter()` (default `isServerProcess`, read at call time); any other process folds read-only and logs once. Not derived from the build sha. Bundle checked: the trackers are lazy `__esm` inits and the marker runs before `init_routes()`.
2. **C-2:** `resetForTest()` throws unless `NODE_ENV === 'test'` or `VITEST` (the `core/metrics/regime-phase.ts:311` shape), and deletes nothing when it refuses.
3. **C-3:** the legacy file is never quarantined: an unreadable or other-schema legacy file is logged and skipped in place on every fold. Quarantine stays for segments and merged files.
4. **C-4 (Step 10, owed):** dated amendment to `RUNNING_ISSUES` #373's note that `resetGuardEvalStats()` has zero callers.
Tests: a non-server store folds the server's counts and leaves the folder byte-for-byte as it was; the same inputs in the server merge, quarantine and write (control); the default role follows the marker; reset refuses outside vitest; a source fence pins the import order. Mutation-checked: defaulting the role to writer fails the role test; removing the legacy skip fails the legacy test. Every test that loads a tracker passes (153/153); tsc 301 = 301.
**Nit (guard-eval `_normalise` never discards a junk key) — DISPOSITION: folded into this batch** (Langston `gate B fold check`: my earlier disposition rested on a false premise; this batch's P-8 does touch `guard-eval-tracker.ts`, and a conditional future trigger is not a home). `_normalise` now returns null, with a loud log, for a key that is not `<strategy>::<registered asset class>` (`isValidAssetClass`, which refuses inherited names) or a body that is not an object; test-only seam `_normaliseGuardEvalBucketForTest`; the test covers two kept shapes and six discarded ones. Residual, stated: a bucket the live process recorded under a class that is not registered would be dropped (logged) at the next boot's fold. **What carries the class side is the signature, not a count:** both key-minting entry points, `recordGuardEval` (`guard-eval-tracker.ts:177`) and `recordNormalizerAtr` (`:219`), declare `assetClass: AssetClass`, so tsc enforces it at every site, present and future. The count, measured at `dbc7bd8d6`: **21** — 8 `recordGuardEval` sites in `strategy-engine.ts` (`:314 :460 :598 :711 :813 :923 :1027 :1652`) plus one in each of ten strategy files = 18, plus 3 `recordNormalizerAtr` (`eval-cycle.ts:798`, `signal-orchestrator.ts:1675`, `vts-runner.ts:2120`), the second key-minting entry point. *(Correction: commit `dbc7bd8d6` and an earlier revision of this line said 23; that figure is withdrawn, Langston fold check 3 — he logged it as his retraction.)* **Residual, second half (Langston C):** when the discard fires, that segment's start stamp still folds (`boot-segment-store.ts` sets `started` outside the counts loop), so `getGuardEvalStartedAt()` keeps the old window start while that window's counts are gone — the #373 wipe-detection stamp reads healthy, and the loud log is the only carrier. Carried to the completion report's residual.
**Gate B fold check (Langston, at `26ff17260`): PROCEED on C-1, C-2, C-3.** The bundle-order leg is ruled on reported fact, so it moves to Step 7 and is measured on the running build: the server's own `logs/<name>-segments/<bootId>.json` present with the live process's boot id, for each tracker, AND zero `not the server process` lines for either tracker in that boot's log.
**Gate B fold check 2 (Langston, at `0fcf97ee8`):** nit discharged on its stated scope; an ARRAY body passed both normalisers (`typeof [] === 'object'`). Folded: guard-eval refuses `Array.isArray(raw)` (a seventh discarded shape in its test); the active funnel's normaliser no longer spreads an array's index keys into a bucket (a known key with an array body folds as a blank bucket; new test). Both mutation-checked. The bundle-order leg is not ruled; it is measured at Step 7.
**Fold check 3 (Langston, at `dbc7bd8d6`): PROCEED on the code.** Folded: the funnel's non-record-body branch now logs loudly (the test asserts the log line), and guard-eval's dead `typeof` re-check behind the guard is removed. The writer count is corrected back to 21 (above). Note recorded: in the funnel array test only the index-key assertion discriminates; `signalsGenerated === 0` holds under both arms.
