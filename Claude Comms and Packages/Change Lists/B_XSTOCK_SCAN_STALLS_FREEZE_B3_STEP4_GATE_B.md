# B-XSTOCK-SCAN-STALLS freeze repair B3 — STEP 4 code review, GATE B of 4 (CC-C, 2026-12-28)

Header fields (class, doc set row by row, Step-2 reference) and the gate plan: Gate A's file, same folder
(also at the ref: Change Lists/B_XSTOCK_SCAN_STALLS_FREEZE_B3_STEP4_GATE_A.md). Unchanged for this gate.
Graded ref: origin/migration/aws-supabase at or after 06abf2609 (code head; Gate A folds landed there, line numbers
below are at that ref).

## GATE B = compaction, its two alarms, and the watchdog's daily run
Pieces 3 (0979d65cc), 4 (5ac829dd1), 7 (a370f95b6) and the deploy steps §3d (6f7ca98b4, change list).
Files: server/services/system-alerts.ts (`compactAlertStore`, `takeCompactionLock`, `runCompactionWithAlarms`,
the `alert-store-compactor` actor row), scripts/system-alerts.ts (+72 -9: `compact`, `list --include-archive`,
archived answers on by-id writes), server/scripts/staging-liveness-watchdog.mjs (+57). Tests:
system-alerts-compaction.test.ts, system-alerts-compaction-alarms.test.ts, watchdog-compaction-schedule.test.ts.

### B1. the swap-only lock (design §4, your ruling §9)
OUTSIDE the store lock: select resolved rows older than 7 days (age anchor = resolved_at, else the latest stamp the
row carries; rows with no provenance get the `provenance-unknown-pre-F3b` backfill in the ARCHIVED copy only), skip
ids a watchdog state file names (pinned), append the lines to the archive + fsync file + fsync dir, rebuild the full
index from the fsynced archive into a temp file. INSIDE the lock only:
```
+      const current = readAllAlerts();
+      for (const row of current) {
+        const sel = selectedLine.get(row.id);
+        if (sel !== undefined && (lineOf.get(row) ?? JSON.stringify(row)) === sel) { moved++; continue; }
+        if (sel !== undefined) changedAfterSelection++;
+        kept.push(row);
+      }
+      if (indexTmp) fs.renameSync(indexTmp, index);
+      if (moved > 0) writeAllAlertsAtomic(kept);
```
A row changed after selection (byte-different line) stays live and goes next time. Crash anywhere ⇒ every row in
live, archive or both; readers take the last row per id.

### B2. torn archive tail, cut before the append (single-flight lock held)
```
+      const { end } = scanArchiveBytes(buf, 0); // throws AlertArchiveUnreadable on a bad complete line ⇒ refuse
+      if (end < buf.length) { tornBytesTruncated = buf.length - end; fs.truncateSync(archive, end); }
```
Census at the ref (grep for `archive.jsonl` / `archivePathsFor`, tests excluded): the only WRITER of the alerts
archive is `compactAlertStore`; readers are the archive module, w20c extract, symbol-class-cutover-read.py,
alert_lane_daily_read.py, discord-langston-bridge.py. (`langston_queue.py`'s `.archive.jsonl` is its own queue file,
a different object.) Limit: a name search; a path built from parts is not covered.

### B3. single-flight across processes: O_EXCL lock file `<alerts>.compact.lock` holding {pid, at, role}; a holder
whose pid is dead (kill(pid,0) ⇒ ESRCH) is broken once; a live, unreadable or pid-less holder ⇒ CompactionInFlight
(CLI exit 3; the watchdog logs "another compaction holds the lock; skipped").

### B4. the two alarms (design §5), written by the CLI process after the compaction, never inside a store write
- stale: before compacting, if the last success (or the first attempt, if none ever succeeded) is > 48 h old ⇒ warning
  `alert-store-compaction-stale`; a successful run resolves it with the run id as evidence.
- oversize: after a successful run, live > 2,500 rows OR > 4,000,000 B ⇒ warning `alert-store-oversize`; a run under
  both resolves it. Sizing = about twice the first compaction's 1,202 rows / 2,013,813 B (design §5 measurement).
- The resolving actor is `alert-store-compactor` (machine row, new): resolveAlert refuses `staging-liveness-watchdog`
  outside its receipt path.
- An unreadable compaction-state file THROWS (never read as fresh).

### B5. the watchdog's daily run (staging-liveness-watchdog.mjs)
```
+export const COMPACT_QUIET_UTC_MINUTES = [[120, 195], [870, 1260]];   // 02:00-03:15Z, 14:30-21:00Z
+  if (quiet) return { run: false, reason: 'quiet window' };
+  if (lastLaunchMs !== null && nowMs - lastLaunchMs < COMPACT_MIN_GAP_MS) return { run: false, reason: 'ran within 24 h' };
+  if (elapsedMs > COMPACT_MAX_START_ELAPSED_MS) return { run: false, reason: `checks took ...` };   // 45 s
```
The launch is stamped BEFORE the child starts; the child is node + tsx directly (so the 120 s SIGTERM reaches the
process doing the work, not npm); 45 s + 120 s = 165 s under the unit's TimeoutStartSec=180. It never throws into
the watchdog run. §3d measured: no launch file on staging (first run = "never"), the unit runs the repo file in place,
its timer fires every 5 min, watchdog run time Dec 21-28 (2,216 runs) p50 0 s / p99 1 s / max 8 s, 0 over 45 s.
⇒ a deploy Jan 7 08:00-~14:20Z is followed within 5 min by the first compaction; leg (c) PASS = the `compact:` line's
locked < 1,000 ms.

### B6. your Gate A answer 2, re-tested here: compaction never appends a non-resolved row
- Selection: `if (row.state !== 'resolved') continue;` (system-alerts.ts:1120) is the first test on every live row;
  the provenance backfill (`backfillProvenance`, evidence `provenance-unknown-pre-F3b`) adds provenance fields only.
- Read side: `scanArchiveBytes` throws AlertArchiveUnreadable on any complete line whose state is not resolved
  (system-alert-archive.mjs:78-79), and `rowAt` re-checks on every index hit (:133). So a non-resolved line that
  somehow landed turns every lookup indeterminate (refuse), never an answer.
- The one case where an id sits in BOTH files: a row selected as resolved whose live line changed before the swap
  (`changedAfterSelection`) — its resolved copy is already appended, the live row stays. Readers take live first
  (getAlertDedupeState reads live, then the archive only for an absent key; readAlertsWithArchive drops any archived id
  that is live (system-alerts.ts:634); findArchivedAlert is reached only when no live row has the id). The next compaction appends
  it again if it is still resolved and old; the index keeps the last line per id. A crash after the append and
  before the swap leaves the same shape.

## JUDGEMENT CALLS I WANT ATTACKED
1. B1 compares the whole serialized LINE. A no-op re-write that re-serializes a row with identical content but
   different key order or whitespace would read as "changed" and keep it live another day. Harmless (it goes next
   run), but is byte-identity the comparison you ruled, or row-content identity?
2. B3 pid-reuse: a dead compaction's pid reused by an unrelated live process reads as a live holder, so every run
   skips until the 48 h stale alarm fires and a human clears the lock. Fail-closed with an alarm: acceptable, or
   should the holder carry a boot id / start time?
3. B5 stamps the launch before the child; a child killed at 120 s on day 1 means the next try is ≥ 24 h later and the
   stale alarm at 48 h. Is a 24 h retry after a kill right, or should a FAILED launch allow a retry sooner?
4. B4: the stale check runs before compacting and writes an alert into the store being compacted (outside the
   compaction lock, before compactAlertStore takes it). Any ordering hazard you see there?

Verdict asked: PROCEED / PROCEED WITH CONDITIONS / SEND BACK on Gate B only.
