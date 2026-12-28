# B-XSTOCK-SCAN-STALLS freeze repair B3 — STEP 4 code review, GATE A of 4 (CC-C, 2026-12-28)

Graded ref: origin/migration/aws-supabase at 722479bd7 (code head 7e7b9abab). Batch commits, in order:
64305b47f 0ab5dbc65 0979d65cc 5ac829dd1 152d0016e e5998b878 a370f95b6 130fc0b52 82e0ac3f9 8a8518629 3ffbd086a
5f2238657 f5c6ee170 5594c1dfc 6f7ca98b4 7e7b9abab (docs-only between them: 7bbc687d3).
Change list: Claude Comms and Packages/Change Lists/B_XSTOCK_SCAN_STALLS_FREEZE_B3_CHANGE_LIST.md

## THE THREE FIELDS
(i) DECLARED CHANGE-CLASS: architecture (Scope Files/B_XSTOCK_SCAN_STALLS_SCOPE.md:3).
(ii) DOC SET, row by row (architecture):
- SCOPE: present, Scope Files/B_XSTOCK_SCAN_STALLS_SCOPE.md
- PRE_AUDIT: present, Scope Files/B_XSTOCK_SCAN_STALLS_PRE_AUDIT.md (title carries both halves; plan §8)
- COMPLETION_REPORT: absent, Step 11
- BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP: absent, REQUIRED at Step 10 (pre-audit §5 lists the SysManual/SIM gaps they fix)
- CHANGES_AND_FIXES: judged at Step 10
- RUNNING_ISSUES: present for F-1 (on #600, 130259a35); rest judged at Step 10
- POST_AUDIT_ROADMAP: judged N/A, no roadmap item moves
- DELETED_COMPONENTS_LOG: judged N/A, nothing removed (additive archive; no reader deleted)
- ADJUSTMENT_FRAMEWORK: judged N/A, no calibration value
- PHASE_19_PLAN: N/A, no row there (not a P19-* id)
- SPRINT_TO_LIVE_PLAN row: no §4 row carries this id (grep at the ref); authority is KD-276
- MEMORY (mine + shared) + Langston MEMORY, task list: Step 10
(iii) STEP-2 REFERENCE: Scope Files/B_XSTOCK_SCAN_STALLS_PRE_AUDIT.md at the ref; the freeze design is
Langston Design Asks/B_XSTOCK_SCAN_STALLS_FREEZE_B_DESIGN_r2.md, ruled at 82d924a85 (§9 carries, §10 settle rule, §11 your 13:28Z discharge).

## THE FOUR GATES (one per dispatch, in this order)
A (THIS ONE): the archive and how the store reads it — pieces 1-2 (64305b47f, 0ab5dbc65) plus the four callers that switch on the new state.
B: compaction with the swap-only lock, `compact` command + its two alarms, watchdog daily run — pieces 3, 4, 7 + §3d (6f7ca98b4).
C: the readers moved to the two-file rule — pieces 5, 6, 8, 9, 10, 11.
D: the evidence — replay with refusing floor, timing read, (b′) threshold, P-2 index + oversize byte-arm tests, C4 + catch-site census, F-1 (pieces 12-14).

## GATE A — what to rule on
Files: server/services/system-alert-archive.mjs (+236, new), its .d.mts (+39), server/services/system-alerts.ts
(store-read hunks only: `getAlertDedupeState`, `findArchivedAlert`, `readAlertsWithArchive`, `noteArchiveUnreadable`,
the one_shot branch in `addAlert`), and the callers of `getAlertDedupeState`:
server/services/cron-occurrence-runner.ts (+25 -8), server/scripts/b-xstock-bar-availability-verdict-runner.ts (+23 -5),
server/scripts/b75-retention-sweep.ts (+11 -3). Tests: system-alert-archive.test.ts, system-alerts-archive-store.test.ts.

### A1. a new fourth dedupe state, and every caller must decide it (system-alerts.ts)
```
-export type AlertDedupeState = 'absent' | 'nonterminal' | 'resolved';
+export type AlertDedupeState = 'absent' | 'nonterminal' | 'resolved' | 'indeterminate';
...
-  return 'absent';
+  const archived = lookupArchive<SystemAlert>(ALERTS_FILE, { key: dedupeKey });
+  switch (archived.kind) {
+    case 'found': return 'resolved';
+    case 'absent': return 'absent';
+    case 'indeterminate':
+      noteArchiveUnreadable(archived.reason);
+      return 'indeterminate';
+    default: return assertNever(archived);
+  }
```
Callers' choices (design §2): cron runner holds its carrier (fails closed); #707 verdict runner and b75 sweep refuse the run.

### A2. one_shot creation consults the archive inside the lock; unreadable REFUSES (no duplicate written)
```
+      if (opts.one_shot === true) {
+        const archived = lookupArchive<SystemAlert>(ALERTS_FILE, { key: opts.dedupe_key });
+        if (archived.kind === 'found') { result = deepFreeze(archived.row) as AlertView; return; }
+        if (archived.kind === 'indeterminate') { unreadable = archived.reason; return; }
+      }
     }
     const written = materialize(entry);
...
+  if (unreadable !== null) { noteArchiveUnreadable(unreadable); throw new AlertArchiveUnreadable(unreadable); }
```

### A3. whole-history reader throws rather than silently returning the live file alone
`readAlertsWithArchive()`: archive rows then live rows, last row per id wins (a live id shadows any archived copy);
throws AlertArchiveUnreadable when the archive cannot be read.

### A4. the C3 page: critical, keyed `alert-archive-unreadable`, NOT one_shot (its dedupe reads live rows only, so it
cannot recurse into the archive), raised via setImmediate after the call, one attempt per process per 10 min.

## JUDGEMENT CALLS I WANT ATTACKED
1. A2 returns the ARCHIVED row's view as the add result when suppressed. A caller that then acks/resolves by that id
   reaches a row no longer in the live file. Is "archived (resolved <date>)" from findArchivedAlert enough there, or
   must the add result be marked archived?
2. A3 precedence: if an id is live AND archived (compaction moved it, then something re-wrote it live), live wins.
   Is there a path where the archived copy is newer? (Compaction only moves resolved rows older than the age.)
3. A4 debounce is per process: the engine, the CLI and the watchdog each page once per 10 min; the dedupe key folds
   them into one row. Acceptable, or should the debounce be durable?
4. Index handling (system-alert-archive.mjs:8-14, :141-189): valid index (same dev, ino, size, mtimeNs) answers, and a
   key it lacks is a measured absence; archive grew on the same inode => scan only the bytes past the indexed end;
   any other mismatch (smaller, other inode, index missing or unparsable) => full scan; an index with no archive, an
   I/O error, or a malformed/non-resolved complete line => `indeterminate`. Is a full scan the right answer to an
   unparsable index, or should that be `indeterminate` too?

Verdict asked: PROCEED / PROCEED WITH CONDITIONS / SEND BACK on Gate A only. Gates B-D follow as separate posts.
