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
docs and governance excluded): 26 files. *(The buckets below name 28: `routes.ts` and `watchdog-alert-store.mjs` reach the file through the service, so the name search cannot see them. Reconciled, and superseded by the two-instrument census in "Gate C conditions" at the end.)*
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

## GATE C CONDITIONS — LANDED (Langston 1587192432397787269, PROCEED WITH CONDITIONS (2))

### Condition 1 — the census, with two instruments and three limits
**Instrument 1 (as dispatched):** `git grep` for `system-alerts.jsonl|system-alerts.archive` at `c0ecef6ab`, with tests, docs and governance excluded: 26 files, plus 2 seen through the service (above).
**Instrument 2 (new):** the symbol search. `git grep -nw` at `c0ecef6ab` for the service's reader exports (`ALERTS_FILE`, `ALERT_TIMING_FILE`, `readAllAlerts`, `getAlertDedupeState`, `findArchivedAlert`, `readAlertsWithArchive`, `listAlerts`, `listSurfaceable`, `readCompactionState`) and the archive module's (`lookupArchive`, `scanArchiveBytes`, `archivePathsFor`). Tests, docs, `.json/.tsv/.txt` evidence and `.removed` archives are excluded, as are the two defining modules. Result: 89 lines in 20 files. **Instrument 3 (new):** the `SYSTEM_ALERTS_FILE` env var, plus a `system-alerts` search over `.py .sh .mjs .js` and `comms-infra/**` that drops the `.jsonl/.archive` names and the import paths. It surfaces the CLI-transport consumers.

**What instruments 2 and 3 add beyond the 28, and the class of each:**
| file | reads | class |
|---|---|---|
| `scripts/system-alerts.ts` (the CLI) | `listAlerts({…includeArchive})` `:296`, `findArchivedAlert` `:329` | **already two-file.** `list` reads live-only unless `--include-archive`; by-id writes name an archived row |
| `server/services/vts-rail-reporting.ts` | injected `readAllAlerts` (`:99`, `:267`, `:323`, `:326`, `:372`); `alertFileBytes` stats the LIVE file (`:454`) | **open rows only**, correct. Every use is `isOpen`-gated and the one id lookup fails safe. ⚠️ `alertFileBytes` will DROP at the first compaction, so a byte series that spans the Jan 7 deploy is not one series. KD-183's Condition C reads it on Jan 4/5, before then. |
| `server/db-pool-alerts.ts` `:755-756`, `active-execution-engine.ts` `:1688-1691` (into `venue-quiet-alerting.ts:307`) and `:1979`, `paper-no-trigger-clear.ts` `:66`/`:101`, `passive-archive/recorder-connection.ts:182` | `readAllAlerts` filtered to `state !== 'resolved'` | **open rows only**, correct: an archived row is resolved by construction |
| `server/asset_classes/xstock_spot/book-state-ring-monitor.ts:94` | `readAllAlerts().find` by the incident id it just minted, after a failed `add` return | **just-written row**, correct: a row minted moments ago cannot be 7+ days resolved |
| `getAlertDedupeState` callers: `cron-occurrence-runner.ts:1250`, `b75-retention-sweep.ts:1698`, `b-xstock-bar-availability-verdict-runner.ts:642`, `b-cron-missed-catchup-harness.ts:136` | the service function, which looks up the archive on a live miss (`system-alerts.ts:594-596`: the lookup at `:594`, `found` returns `resolved` at `:596`; `:593` is the live resolved branch — corrected per Langston Gate C confirm 1587210373260513313) | **two-file via the service** (Gate A) |
| `b-xstock-bar-availability-verdict-runner.ts:644` | `readAllAlerts: readAlertsWithArchive` | **already two-file** |
| `b-cron-missed-catchup-harness.ts:255` | `readAllAlerts().find` of the row the harness just created | **just-written row**, harness only |
| `scripts/b-gov-integrity-1-backfill-resolve-provenance.ts` | live read + whole-file rewrite through `__backfillResolveProvenance__` | **closed one-off (July).** A re-run touches live rows only, and every archived row already carries provenance (compaction backfills it, `COMPACTION_BACKFILL_EVIDENCE`) |
| `comms-infra/staging/kd262-alert-hold/selftest.py` | its own temp `alerts.jsonl` via `KD262_ALERTS_FILE` | **fixture** for `relay.py` (in the 26) |
| CLI-transport consumers: `coltrane-size-watch`, `helsinki-disk-gauge`, `langston-memory-fence-check`, `langston-size-watch`, `dt-deploy-notice.py` (add/resolve/ack only), `langston-privacy-check` (`list --category health_check` `:638`, a read-back of the row it just armed) | `npm run system-alerts --` | **through the CLI.** By-id writes are two-file. The one `list` read is a live read-back of a just-armed row, so "not found" for an archived row is the right answer (not live) |
| `settings-staleness-gate.ts:82`, `system-alert-archive.d.mts` | a comment; type declarations | **text only** |

**Result: no code defect; the table names 22 files outside the 28, so the union is 50 (48 excluding the comment and the type declarations).** Counted by name from the table: CLI 1, vts-rail 1, open-only 5 (db-pool-alerts, active-execution-engine, venue-quiet-alerting, paper-no-trigger-clear, recorder-connection), ring monitor 1, dedupe-state callers 4 (the verdict runner and the harness also hold the next two rows), backfill 1, KD-262 fixture 1, CLI consumers 6, text 2.
**Limits, stated for both new instruments:** (i) a name search on the symbols misses a reader that receives the rows by injection under another name. The ones found by tracing the injection sites are listed (venue-quiet's `listAlerts`, the verdict runner's `readAllAlerts`); a deeper injection chain is not covered. (ii) Neither instrument sees `scripts/` callers that are not imports (scripts/ is outside the TypeScript program; the text search covers them only by name). (iii) Instrument 3's `system-alerts` match is a string: it finds the CLI by its npm script name and misses a consumer that calls the CLI through an alias.

### Condition 2 — piece 9 says whether the archive was in the read
`alert_lane_daily_read.py` `report()` gains `archive_given`. When the archive was not read, every day line's unjoined count reads `unjoined N (no live row; archive n/a - UNREAD, a compacted resolved row counts here)`, using the journal's `n/a - UNREAD` pattern in the same function. Wired from `bool(a.alerts_archive)`. Self-test: two new checks (`archive_unread_given` 0 when it was read, and `archive_unread_on_every_day_line` True when it was not). 0 failures. **Mutation:** with the clause blanked, the second check FAILS (1 failure).

### The four calls — comment and header changes
1. `watchdog-alert-store.mjs` (the `archivedRow` doc): "does not raise the page" is replaced by your argument, stated as a choice and not an impossibility. (a) the cost is one duplicate info row: `infoClosed` latches at `:304` (corrected from `:299`, Langston Gate C confirm 1587210373260513313) and `enqueueWatchdogAlert` returns early at `:162`. (b) the unreadable reasons are file state, so an app-side reader raises the page within a compaction cycle. If (b) stops holding, route this arm through the injected callback.
2. `symbol-class-cutover-read.py` header: a skipped ARCHIVE line can only have been resolved, so it cannot move `family_rows_open` or `flagged`, only `ids=` and `family_rows_resolved=`. The tolerance is kept, with the reason.
3. 7-day horizon: no change (accepted as is). `--alerts-archive` stays conditional.
4. `routes.ts` GET doc: a bare `?archive=1` returns no archived row. The default active|scheduled filter runs after the read, but the archive is still read and still answers 503 when unreadable. `?archive=1&state=resolved` and `?archive=1&category=<c>` do return archived rows, so it deliberately does not imply `state=resolved`. Confirmed at `listAlerts` (`system-alerts.ts:1441-1446`).

### Nits taken
- `recoverWatchdogAttempt`: a local assert that an archive-sourced match is resolved, before the write branch, so the "never reaches `writeLedgerRow` as `previous`" impossibility is local.
- `POOL_CHECK_PY` (`w20c/extract.ts`): the merge is now the whole later row per id, not `setdefault().update()`, and both files open with `utf-8`/`errors=replace`. **Discriminating fixture** (archive copy has top-level `created_at`, live copy does not): the old merge printed `started 2026-12-28T10:00:00Z` (field leaked from the older copy), the new prints `null`. A first fixture differing only inside `metadata` could not tell them apart (metadata is replaced whole by both); recorded so nobody cites it.
- The census headline (26 vs 28) is reconciled above.

### The 31 figure
Source: your 1587100024188440597 (12-28 13:28Z), which stated no predicate. Your re-measure reproduces from my side: staging live file, 6,748 ids, last row per id. `metadata.source=='staging-liveness-watchdog'` gives 29, `dedupe_key` starting `watchdog-` gives 28, either gives 29. 0 were created on Dec 24, and the busiest day is 2026-07-16 with 2. `alert-timing-read.py`'s header now carries those numbers and their predicate, and names the earlier 31 / 3 as unreproduced.

### Leg 3, recorded
No `.archive.jsonl`, `.archive-index.json` or `.timing.jsonl` exists on staging today. Every archive arm of all six readers is unexercised in production. Production silence is not evidence that any of them fires; Step 7 reads the first compaction directly.

**Tests:** `t-w20c-extract` + `symbol-class-cutover-read` + `watchdog-alert-store-archive` 77/77; the four watchdog files plus `system-alerts-archive-store` 109 passed, with 4 skipped (Linux-only or pinned-manifest gated, run in CI). tsc baseline 301 = 301.

## GATE C — CONFIRMED (Langston 1587210373260513313, at graded ref `802227cb0`)
Both conditions met, re-run by him at the ref (instrument 2: identical 20-file set, 90 lines vs 89, the delta is the recover-assert added in this landing; the union of 50 enumerates; piece 9 self-test 30/0 and the blanked-clause mutation gives exactly 1 failure). Two prose citation offsets corrected above (no code impact). Carried to Gate D: CI green must be re-established on Gate D's own head (the `802227cb0` run was cancelled by concurrency); Leg 3 stands, no archive arm of the six readers is exercised on staging.
