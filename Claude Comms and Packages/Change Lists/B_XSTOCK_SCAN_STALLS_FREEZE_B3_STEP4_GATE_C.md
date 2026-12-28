# B-XSTOCK-SCAN-STALLS freeze repair B3 — STEP 4 code review, GATE C of 4 (CC-C, 2026-12-28)

Header fields (class, doc set row by row, Step-2 reference) and the gate plan: Gate A's file, same folder
(also at the ref: Change Lists/B_XSTOCK_SCAN_STALLS_FREEZE_B3_STEP4_GATE_A.md). Unchanged for this gate.
Graded ref: origin/migration/aws-supabase at or after 08f706062 (batch code head: Gate B C-2 test and nits (i), (ii)).
None of the six Gate C files changed after its own piece commit (checked with git log per file), so each piece's
diff is the code at the ref.

## GATE C = the readers moved to the two-file rule
The rule (design B r2 §1, your ruling C4): read the archive FIRST and the live file second, keep the LAST row per
id, so a live row always wins and an archived row is still found. An archive that is absent (before the first
compaction) is skipped; one that exists but cannot be read is never answered as a live-only result.

| piece | commit | file(s) | reader |
|---|---|---|---|
| 5 | 152d0016e | server/routes.ts (+42 -9) | GET /api/system-alerts?archive=1, POST /api/system-alerts/:id/acknowledge |
| 6 | e5998b878 | server/services/watchdog-alert-store.mjs (+33 -3), test (+111) | the watchdog's own store (your ruling C1) |
| 8 | 130fc0b52 | comms-infra/discord/discord-langston-bridge.py (+7 -1) | the alert lane's live-row read (C4) |
| 9 | 82e0ac3f9 | comms-infra/discord/alert_lane_daily_read.py (+15 -1) | the daily lane reader |
| 10 | 8a8518629 | server/scripts/w20c/extract.ts, scripts/symbol-class-cutover-read.py | two whole-history readers |
| 11 | 3ffbd086a | scripts/alert-timing-read.py (new), system-alerts.ts (comment) | the lock-timing read; your 13:28Z discharge |

### C1. piece 5 — routes (server/routes.ts)
```
+      const includeArchive = req.query.archive === '1';
+      try {
+        entries = state || category
+          ? listAlerts({ state, category, includeArchive })
+          : listAlerts({ includeArchive }).filter((a) => a.state === 'active' || a.state === 'scheduled');
+      } catch (err) {
+        if (err instanceof AlertArchiveUnreadable) {
+          res.status(503).json({ ok: false, error: 'Could not determine the full history', ... });
```
Acknowledge on an id that is not live:
```
-        res.status(404).json({ ok: false, error: 'Alert not found', id });
+        const archived = findArchivedAlert(id);
+        if (archived.kind === 'found') { res.json({ ok: true, archived: true, alert: archived.row, message: ... }); return; }
+        if (archived.kind === 'indeterminate') { res.status(503).json({ ok: false, id, error: 'Could not determine', ... }); return; }
+        res.status(404).json({ ok: false, error: 'Alert not found (live file and archive)', id });
```
An archived row is resolved, so 200 with `archived: true` is the same no-op `ackAlert` already gives a live resolved
row. `findArchivedAlert` raises the archive-unreadable page itself (Gate A). No route test existed before or after;
both branches delegate to functions covered in system-alerts-compaction-alarms.test.ts. Route behaviour is a Step 7
check (`dt-api GET /api/system-alerts?archive=1&state=resolved`).

### C2. piece 6 — the watchdog store (watchdog-alert-store.mjs)
```
+function archivedRow(ledger, query, onUnreadable) {
+  const found = lookupArchive(ledger, query);
+  if (found.kind === 'indeterminate') {
+    if (onUnreadable === 'throw') throw new Error(`Could not determine ${what}`);
+    console.warn(`[WATCHDOG_STORE][ARCHIVE_UNREADABLE] treating ${what} as absent`);
+    return undefined;
+  }
+  return found.kind === 'found' ? found.row : undefined;
+}
```
Used at three sites only, each a place where a live miss would otherwise decide something:
```
-    let row = head.matchedId ? byId.get(head.matchedId)?.row : exact;
+    let row = head.matchedId ? byId.get(head.matchedId)?.row ?? archivedRow(ledger, { id: head.matchedId }, 'throw') : exact;
...
+      if (!row && info) row = archivedRow(ledger, { key }, 'pass');
...
-    const matched = byId.get(head.matchedId);
+    const live = byId.get(head.matchedId);
+    const matched = live ?? (() => { const row = archivedRow(ledger, { id: head.matchedId }, 'throw'); return row && { row }; })();
```
Read-only: an archived row is never written back, and `writeLedgerRow` keeps live spans only. A new attempt's own id
is never looked up, so posting a new alert never depends on the archive. The pinned match is the second fence
behind Gate B's compaction pin (listWatchdogPinnedIds). A non-info key needs an unresolved receipt row, every
archived row is resolved, so the archive is not read for it. Tests: 6 new; mutation (both fallbacks removed) fails 4.

### C3. piece 8 — the alert lane's live-row read (discord-langston-bridge.py)
```
-    cmd = "grep -F " + " ".join(pats) + " /var/log/dawntrader/system-alerts.jsonl"
+    archive = "/var/log/dawntrader/system-alerts.archive.jsonl"
+    cmd = ("f=; [ -e %s ] && f=%s; grep -h -F " % (archive, archive)) + " ".join(pats) + \
+        " $f /var/log/dawntrader/system-alerts.jsonl"
```
`alert_lane.parse_live_rows` keeps the last row per id and skips a line that does not parse. grep exit 2 (archive
present but unreadable) reaches the existing `returncode not in (0, 1)` check, which reports every row unreadable,
and the lane escalates. Proved on staging as deploy with a mode-000 file: rc=2. Installing on Helsinki is CC-INFRA's.

### C4. piece 9 — the daily lane reader (alert_lane_daily_read.py)
`--alerts-archive <copy>` is read first, the live copy second, into one list for `last_rows`. A `--since` older than
7 days with no archive copy is REFUSED (exit 2, horizon named). Manual tool; no scheduler runs it (repo and the
Helsinki crontab/systemd checked).

### C5. piece 10 — two whole-history readers
```
+for path in ([ARCHIVE] if os.path.exists(ARCHIVE) else []) + [PATH]:
+    for raw in open(path, encoding='utf-8', errors='replace'):
```
Same shape in `w20c/extract.ts` POOL_CHECK_PY. An archive that exists but cannot be opened raises: in
symbol-class-cutover-read.py that is before the COUNT line (header: no COUNT = did not finish); in POOL_CHECK_PY the
script fails, which readPoolRows already treats as a reason. Ran on staging (no archive yet): POOL-FAMILY 565, COUNT
ids=6740. Tests: t-w20c-extract 67/67, symbol-class-cutover-read 4/4.

### C6. piece 11 — the lock-timing read (scripts/alert-timing-read.py) and the role comment
`holds` = criterion (a), the engine's (role=index.js) hold_ms, nearest-rank p50/p90/p99/max, no-op holds apart.
`bursts` = criterion (b′), per minute and role: attempted / landed / no-op / threw; wait_ms beside every refusal. An
absent timing file REFUSES (exit 2); COUNT line names the host. The system-alerts.ts comment now says `role`
separates processes, not writers (dispatcher and CLI share "system-alerts.ts") and that the watchdog store's
acquisitions are not recorded. Tested on a synthetic 14-line file.

## Census at the ref (fresh, 2026-12-28 ~20:45Z, `git grep` for `system-alerts.jsonl|system-alerts.archive`, tests,
docs and governance excluded): 26 files.
- Moved to the two-file rule in this gate: routes (via listAlerts / findArchivedAlert), watchdog-alert-store,
  discord-langston-bridge, alert_lane_daily_read, w20c/extract, symbol-class-cutover-read.
- Archive-aware by construction: system-alerts.ts (Gate A), alert-store-replay.ts (Gate D).
- Read open or due rows only, unchanged by design (design r2 §1 "Readers that do not change", cited lines):
  inject-due-alerts.mjs, due-alerts.py, alert-followup.mjs, dt-deploy-drift.sh, dt-install-drift,
  staging-liveness-watchdog.mjs, ohlc-batch-writer.ts (a comment), kd262-alert-hold/relay.py.
- One-off evidence scripts, re-run against live + archive if re-run (design r2 §1 row): kd266/f1-grade.py,
  kd266/burst-drift-join.py, p987_capture.py, money_held_log_check.mjs.
- alert-store-burst-baseline.py (Gate D, piece 14): its header says to extend it to the archive after compaction.
- Test fixtures for the drift readers above: comms-infra/staging/tests/drift_tests.py (writes a fake live file),
  scripts/analysis/test-deploy-drift-parse-capture.sh (a stub case on the name).
- Text only: client/src/pages/system-alerts.tsx (a comment and a label), governance-checker/census.mjs (an alert
  body string), .claude/hooks/guard-measurement-shape.mjs (comments) and its two measure-gate tests (command strings
  used as shape fixtures).
Limit: a name search. A path built from parts, or a reader that takes the file as an argument without naming it, is
not covered.

## Judgement calls to attack
1. **The watchdog store's 'pass' arm raises no durable page.** On an unreadable archive the info-key lookup logs
   `[WATCHDOG_STORE][ARCHIVE_UNREADABLE]` and posts the info row (a possible duplicate). It cannot call
   `noteArchiveUnreadable` (that lives in system-alerts.ts; this is a plain .mjs module both processes load). Same
   class as your Gate B nit (i). I judged it acceptable because any TypeScript reader that reaches the archive on the
   same file raises the page, and the 'throw' arms refuse. Is a page from this store owed?
2. **The Python readers skip an unparsable archive line silently** (symbol-class-cutover-read, POOL_CHECK_PY, the
   bridge's parse). The TypeScript readers refuse a bad complete line. These readers had the same tolerance on the
   live file before this change. A torn final segment is safe to skip (every row in it is still live, Gate B B2),
   but a corrupt mid-file line would make their counts short without saying so. Keep the old tolerance, or make the
   two count readers refuse on a bad complete archive line?
3. **piece 9's 7-day horizon is a heuristic, not a bound.** It refuses a `--since` older than 7 days without the
   archive copy. A marker inside the window that names an alert resolved more than 7 days earlier would still read
   as unjoined. I judged that rare (the lane writes markers on fresh alerts). The alternative is to require
   `--alerts-archive` on every run once an archive exists.
4. **`?archive=1` with no `?state` returns no archived rows**, because the default filter keeps active and
   scheduled rows and every archived row is resolved. Harmless, but the parameter does nothing on its own. Keep it
   consistent with the existing filter, or make `archive=1` imply `state=resolved`?

Verdict asked: PROCEED / PROCEED WITH CONDITIONS / SEND BACK on Gate C only.
