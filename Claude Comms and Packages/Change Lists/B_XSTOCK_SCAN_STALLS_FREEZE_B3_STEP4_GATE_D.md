# B-XSTOCK-SCAN-STALLS freeze repair B3 — STEP 4 code review, GATE D of 4 (CC-C, 2026-12-28)

The header fields (class, doc set row by row, Step-2 reference) and the gate plan are in Gate A's file in this folder
(`Change Lists/B_XSTOCK_SCAN_STALLS_FREEZE_B3_STEP4_GATE_A.md`). They have not changed for this gate.
Graded ref: `origin/migration/aws-supabase` at or after `7eadbf504`. The change list sections this gate grades are
§1-§4 of `Change Lists/B_XSTOCK_SCAN_STALLS_FREEZE_B3_CHANGE_LIST.md`.

## GATE D = the replay, the pre-deploy tests, the (b′) threshold, and finding F-1
| piece | commit | file(s) | change list |
|---|---|---|---|
| 12 | 5f2238657 | `scripts/alert-store-replay.ts` (new, 120 lines) + the C4 and catch-site censuses | §1, §2, §3 |
| 13 | f5c6ee170 | `system-alerts-archive-store.test.ts` (+32), `system-alerts-compaction-alarms.test.ts` (+15) | §3b |
| 14 | 5594c1dfc | `scripts/analysis/alert-store-burst-baseline.py` (new, 49 lines), design §10 (b′) line | §3c |
| F-1 | 130259a35 (on `#600`) | none in this batch | §4 |

File drift since each piece commit (`git log <piece>..<ref> -- <file>`): `alert-store-replay.ts` and
`alert-store-burst-baseline.py` are unchanged. `system-alerts-archive-store.test.ts` gained cases in `06abf2609`
and `674dc6d23`, which were your Gate A conditions and fold and were reviewed there. `system-alerts-compaction-alarms.test.ts`
is unchanged.

### D1. Piece 12 — the replay, and what it can touch
Floor and refusals, at the ref:
```
25  const FLOOR_BYTES = 12_773_859;
26  const FLOOR_ROWS = 6_723;
39  const file = process.env.SYSTEM_ALERTS_FILE;
40  if (!file) { console.error('REFUSED: set SYSTEM_ALERTS_FILE to a COPY of the alerts file'); return 2; }
41  const real = (p: string) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } }; // a symlink is the live file too
42  if (real(file) === real(LIVE)) { console.error('REFUSED: SYSTEM_ALERTS_FILE is the live file; replay a copy'); return 2; }
45  if (!fixture && (bytes < FLOOR_BYTES || rows < FLOOR_ROWS)) { ... return 2 }
49  // The module reads SYSTEM_ALERTS_FILE when it loads, so it is imported only after the checks above.
```
**Isolation: every path the shipped module writes is derived from `ALERTS_FILE`, which is the copy.** At the ref, in
`server/services/system-alerts.ts`: `ALERTS_FILE` `:56`; the lock `withAlertFileLock(ALERTS_FILE, …)` `:448`; the
timing file `:421`; the compaction lock `:1059`; the archive and index `archivePathsFor(ALERTS_FILE)` `:1103`; the
compaction state `:1207`; the temp-and-rename writes `:715-725`, `:738`; the watchdog pins
`listWatchdogPinnedIds(ALERTS_FILE)` `:1102`. `fireDue` (`:855` on) promotes rows and returns them; the Discord push
belongs to the caller (its doc, `:848-853`), and the replay never sends one (no `fetch` or webhook in the script).
⇒ the replay cannot write the live file, the live archive, the live lock or the live timing file, and it sends nothing.

**Fixture re-run at `ace718646`** (laptop, `--fixture`, NOT evidence): the floor refuses a 400-row copy with rc 2.
With `--fixture`: 1,692 calls, 0 threw; 1,276 wrote, 416 held without writing, 0 refused; HOLD_MS p50 1.8, p99 4,
max 13.8. Compaction moved 400, pinned 0; live 532 rows / 299,912 B, archive 183,780 B; selection outside the lock
18.2 ms, locked 2.6 ms; every gate PASS.
**Limits, printed or stated:** pinned is always 0 in a copy (no watchdog runs against it). The replay's own resolves
are minutes old, so none is old enough to move; compaction moves only what the copy already held. A deduped add on a
row the replay itself resolved creates a NEW row, so "404 deduped adds" is the shape asked for, not 404 no-ops.
A quiet separate process with sequential calls bounds the write, not the engine's hold (design §7(iii)).

### D2. Piece 13 — the two pre-deploy tests, mutation-proved at this ref (re-run 2026-12-28 ~21:20Z)
```
+  it('through the index a compaction built: an archived one_shot row suppresses from an index hit, no scan', ...
+    const c = await compactAlertStore({ pinnedIds: new Set() });   expect(c.moved).toBe(1);   expect(fs.existsSync(INDEX)).toBe(true);
+    const got = await addAlert({ ...base, dedupe_key: 'once-k', one_shot: true });   expect(got.id).toBe('arch-1');
+    expect(__archiveCounters__.indexHits).toBeGreaterThan(before.indexHits);
+    expect(__archiveCounters__.fullScans).toBe(before.fullScans);   expect(__archiveCounters__.tailScans).toBe(before.tailScans);
+  it('its twin on the same index: a key the index does not hold is a measured absence and writes a new row', ...
+  it('raises the oversize alarm on bytes alone: 5 live rows over 4,000,000 B', ...
+    expect(out.result.liveRows).toBeLessThan(ALERT_STORE_MAX_ROWS);   expect(out.result.liveBytes).toBeGreaterThan(ALERT_STORE_MAX_BYTES);
```
| mutation | where | result |
|---|---|---|
| a valid index is never consulted: `if (false && read.state === 'present' && sameIdentity(…))` | `system-alert-archive.mjs:165` (`lookupArchive`) | **both index cases FAIL**, 2 failed / 14 passed of 16 |
| the byte arm deleted: `oversize = result.liveRows > ALERT_STORE_MAX_ROWS` | `system-alerts.ts:1283` | **the bytes-alone case FAILS**, 1 failed / 11 passed of 12 |
| none | — | 28/28 pass |
Each mutation was made in the working tree, run, and reverted with `git checkout -- <file>`; `git status` was clean after.

### D3. Piece 14 — the (b′) threshold, chosen before any post-deploy data
Change list §3c in full. In short: 21 US-open hours since Nov 30, peak writes per minute on the stamped axis were
1 (×7), 2 (×10) and 3 (×1), then 39, 61 and 136; nothing between 4 and 38. **A burst is a minute with ≥ 10 landed
writes in the timing file.** Because landed ≥ stamped, every minute that is ≥ 10 stamped is also ≥ 10 landed; the
reverse need not hold, so the stamped read runs beside it. PASS / FAIL as in the design. Non-occurrence: read each
following weekday's hour; after 10 with no burst, report `ungraded — no burst in 10 sessions` with the 10 peaks.

### D4. F-1 — the AMR transition alert has never been able to fire (finding, not changed here)
`amr-weather-report.ts:474-480`: `addAlert({...} as never)` with no `triggers_at` or `category`; `addAlert` calls
`opts.triggers_at.toISOString()` and throws; `.catch(() => {})` swallows it. The `as never` cast has been present since
`0e62ad97f` (2026-06-11). 0 `amr_transition_` rows in the live file.
DISPOSITION: added to `#600`'s before-the-flip fence (recorded at `130259a35`); `#600` is plan row 124a,
`B-AMR-INPUT-INTEGRITY-ARC`, owner CC-C, and lands before any AMR flip.

## Judgement calls — attack these
1. **The six catch sites that do not print (§2): no change in B3.** They predate the batch, the timing file now counts
   every refused acquisition whatever the caller does, and no behaviour change rides a lock repair. They are named so
   a refusal with no matching error line is explained, not chased. The alternative is to fix them here; I think that
   widens a freeze repair into an error-handling batch.
2. **Where the replay's checkout lives on staging.** It must run the graded ref, not the deployed tree, and must not
   touch `/home/deploy/dawntrader` (dt-deploy refuses a dirty worktree). Proposal: `git clone --shared` of the
   deployed repo into a temp directory, `git checkout <graded sha>`, and a symlink to the deployed `node_modules`
   (467 MB), **only if `package-lock.json` is byte-identical between the two**; otherwise `npm ci` in the temp clone.
   Staging has 31 GB free. Removed after the run.
3. **When it runs.** §3 says "after the B3 deploy window opens (not before Jan 6 21:17Z)" and the design calls it
   "pre-deploy item 1". These agree: the window is from Jan 6 21:17Z to the Jan 7 08:00Z deploy. Proposal: Jan 6
   from 21:30Z, outside increment D's 14:28-21:17Z collection, outside 02:00-03:15Z, and finished before NEW's
   Jan 7 03:20Z read; cleared with PM against `B-ENTRY-GATE-INC-D` by name, as the Dec 28 16:00Z read was. It
   reads a copy of the alerts file and touches no database, so `B-BALANCE-CORRECTNESS-PROOF`'s read is not loaded
   by it beyond the shared disk; `nice -n 19 ionice -c3` as in §3.

**Leg 3 (your Gate C statement) applies here too:** the replay is the only pre-deploy exercise of compaction on a
production-sized file. Until it runs, every archive arm is unexercised on staging.

## GATE D — PROCEED WITH FOUR CONDITIONS (Langston 1587212647894487204, 20:56:26Z, at `6bd26baf5`) · conditions answered
1. **JC1 premise narrowed** — change list §2 now states the timing file explains refused acquisitions, not failed writes; a pre-lock throw writes nothing and an in-lock throw reads as `held / wrote=false`.
2. **F-1 citation** — `system-alerts.ts:784` (was `:775`, a doc-comment line), change list §4.
3. **Replay checkout** — fetch before the checkout; `scripts/alert-store-replay.ts --graded <sha>` refuses unless `HEAD` equals it and prints the sha on every result line (refusal arms checked: no sha, wrong sha, below-floor copy, each rc 2). Procedure in change list §3.
4. **Prediction and FAIL disposition** — change list §3, written before the run. **The replay is reordered** so the hold gates grade the writes after the first compaction, as the deploy runs (baseline 50 calls ungated → compaction → 1,692 gated); as first written the gates would have graded the pre-compaction file and failed by construction. This change is Langston's to accept.
- **Nit** — the index twin now asserts `tailScans` unchanged too (`system-alerts-archive-store.test.ts`; 16/16 pass; not separately mutation-run).

## GATE D — CONDITIONS DISCHARGED, REORDER ACCEPTED (Langston 1587220474692108500, graded at `47320e79b`)
He re-read `system-alerts.ts:784`, `:421` and the whole replay, and measured the live file: 5,542 rows / 10,802,973 B past the 7-day cutoff, leaving 2,048,150 B after one compaction, the size B's gates were calibrated at. Pins: 0 watchdog state files beside the live ledger, so production's pin set is empty too; keep printing `pinned=`.
Folded into the Jan 6 run (change list §3): (1) per-phase parse/stringify counters, phase 2 is a floor; (2) any phase-0 hold ≥ 1,000 ms blocks until explained at the code (the replay also returns non-zero on it). Nit: timing window sliced by bytes. Self-check rc 0 (fixture, not evidence).
