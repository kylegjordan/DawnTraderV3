# B-TRADE-RECORD-RETENTION — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Owner:** CC-A · **Date:** 2026-12-28 · **change-class:** architecture (Langston ruled it stays, `1587110162781708299`) · **Scope:** `B_TRADE_RECORD_RETENTION_SCOPE.md` r2 §0 (Step 1 PROCEED, C-1..C-3 folded) · **Row:** 1e, `#1122`
**Read ref:** `origin/migration/aws-supabase` at `b34703667`. **Live reads:** staging, `dt-sql` as `dt_reader`, 2026-12-28 14:35Z.

---

## 0. PREVIOUSLY STATED vs NOW

> **PREVIOUSLY STATED: `vts_open_trades` is 52 MB across 41,591 rows (leg-1 migration, 2026-07-30; scope §0.4 cost note). NOW: 358 MB (375,349,248 B) across 306,417 rows (306,142 closed, 275 open). REASON: five months of VTS growth; PM corrected it at Step 1 (`1587112453697835121`), re-read here.**
> **PREVIOUSLY STATED: 152,741 closed rows, 7,887 past 90 days (`#1122`, 2026-09-30). NOW: 306,142 closed, 151,060 past 90 days, 0 past 365 days. REASON: three months of further closes; the oldest closed row is still 2026-05-11 00:06:25Z.**
> **PREVIOUSLY STATED (r1 §1): first irreversible loss ≈ 2026-08-09. NOW: no loss is possible before 2027-05-11, and from then rows are archived before delete. REASON: leg 1 (365 days) and `#599` (archive-before-delete); already retired in the scope header.**

---

## 1. THE SIX SOURCES — which were read

| # | source | read | what it gave |
|---|---|---|---|
| 1 | code at the ref | yes | the export path (§2.1), the entry points and the five-question census (§2.2), the comment census (§2.3) |
| 2 | runtime + database | yes | §2.4: the two window values, the counts, the manifest, the nightly sweep log |
| 3 | System Impact Map | yes | scope §0.1a (Langston-checked, repaired `b34703667`); nothing further found here |
| 4 | System Manual | yes | scope §0.1a; `SM:18` current, the four snapshot keys unrecorded |
| 5 | batch reports + ledger | yes | §2.5 |
| 6 | `bridge/canonical/` | consulted at r1 (scope §6, provenance) for the boot deleter's B79.0g-tx origin; **no coverage of the archive lane**, which post-dates the corpus. Not re-read: this close-out changes no behaviour. |

---

## 2. THE AUDIT

### 2.1 OBJ-5 — does the archive copy carry every column? (C-3: read the export, not §4.5)
The chain, at the ref:
- `server/scripts/b75-retention-sweep.ts:271` — the `vts_open_trades` spec: `archive: true`, `extraPredicate: 'closed = true'`, **no `exactCursorTieBreakerColumn`**.
- `:1896` `sweepPlainTables` → for each present day in the eligible range, `:1959` `deps.archiveObject(...)` = `archiveB75Object` (`:731`).
- `:789` `archiveB75Object` → `deps.exportPartition(...)` = `server/services/data-archive/partition-exporter.ts:144`.
- With no tie-breaker column the exporter takes the plain branch: **`SELECT *, <ts>::text AS <cursor> FROM <table> WHERE <ts> >= $1 AND <ts> < $2 AND (closed = true)`** (`partition-exporter.ts:321` first page, `:330` later pages, `:354` the equal-timestamp group), then removes only its own cursor column (`:365`) and writes **`JSON.stringify(row)`** per line (`:373`).
- **So the copy carries every column of the row**, typed columns and the `context` jsonb alike — PRESENCE. **Representation limits (from the reader, re-derived §2.6):** values go through the driver and `JSON.stringify` (`:373`), not database text, so timestamps keep **millisecond** precision (sub-millisecond digits drop), numerics are text, and `context` is parsed and re-serialized. `maker_deadline` is `timestamp` without zone (`2026-07-01-p19-b7-2c-pending-maker.sql:32`), so its archived instant is read as process-local time; staging runs UTC (`date +%Z` → `UTC`, `TZ` unset for `deploy`), so it is exact today and would shift only if that changed. None of this touches the entry-policy pair (`chosen_entry_mode` text, `entry_fee_rate` numeric-as-text).
- The delete runs only when every present day's manifest row is verified or active (the gate described at `b75-retention-sweep.ts:1929-1934`; refusal at `:1966-1969` and `:1978`).
- **§4.5's source-count match is a ROW property and is not cited for this.**

**Result:** leg 3's premise was that pre-leg-2 rows would be deleted with no copy (r1 `:93-95`: *"If (B) is chosen, a BACKFILL of already-closed rows is mandatory"*). `#599` delivered r1's option (A) instead: the whole table is archived before delete. **⇒ leg 3 is WITHDRAWN (disposition 5), citing `partition-exporter.ts:321/:330/:354/:373` and `b75-retention-sweep.ts:271`. UNOBSERVED: the lane has never archived this table (§2.4, manifest 0 rows); the first eligible day is 2027-05-11.**
**Measured, not a finding:** `chosen_entry_mode` / `entry_fee_rate` are set on 37,719 of 306,142 closed rows (none before 2026-07, a minority in every month since). The archive carries whatever the row holds, null included; why most VTS rows carry no entry mode is not this batch's question and is not investigated here.
*(Fresh-reader record: §2.6.)*

### 2.2 Entry points first, then the census at every hop (§9.5(a), (a-ii)) — added at PM's step check `1587119103855042573`
**ENTRY POINTS, enumerated before the trace.** What can start the only code that deletes from `vts_open_trades`:
- **Repo, code and config only** (`git grep "b75-retention-run\|b75-retention-sweep\|b75-retention"` over `server shared scripts client package.json comms-infra` and `*.sh/*.service/*.timer/*.cron`, archive and evidence folders excluded): the launcher `server/scripts/b75-retention-run.sh` (kernel flock on `/tmp/b75-retention-sweep.lock`: the path default is `:15`, the flock itself `:17-18`; `exec npx tsx server/scripts/b75-retention-sweep.ts`, `:33`). The sweep **refuses direct invocation** (`b75-retention-sweep.ts:2281`, "invoke through server/scripts/b75-retention-run.sh"). Its documented schedule is the comment at `:31`. **No production module imports the sweep** (`git grep "from '.*b75-retention-sweep"` over the path set above, tests excluded → 0. With tests included it returns three test files, all `from '../../scripts/b75-retention-sweep.js'`: `b-b75-script-test-harness.test.ts:24` and `:162` (dynamic), `b-xstock-bar-availability-sweep-hold.test.ts:22`, `b-xstock-snapshot-retention.test.ts:48` — Langston `1587153828048933097` correction 1; control: the same file's own `PLAIN_RETENTION_TABLES` uses at `:385`, `:1884` are found by the spec grep). Every other hit is a comment, a log path (`logrotate-dawntrader-app.conf:62`), the archival-health reader (`b-storage-archival-health.ts:133`), or a script that borrows the **same lock** to stay out of the sweep's way (`b-netev-refusal-index-attach-run.sh:14`, an index attach, not a deleter of this table).
- **Staging, live** (2026-12-28): root crontab line 5, `15 2 * * * su - deploy -c "cd /home/deploy/dawntrader && server/scripts/b75-retention-run.sh" >> /var/log/dawntrader/b75-retention.log`. Control: the same read returns the root crontab's other b75 lines (cold rotator, liveness, audit) and 14 non-empty lines in total. `deploy`'s crontab: no matching line. `/etc/cron.d`: four files, none naming b75 or the sweep. `systemctl list-timers --all`: no b75 or retention timer.
- **⇒ exactly ONE starter: the root cron at 02:15 UTC, through the launcher's lock.** A hand run is refused unless `B75_SWEEP_LOCK_HELD=1` (the refusal at `:2281`). That gate is an environment variable the launcher exports (`run.sh:23`), not the flock, so a person who sets it by hand runs the deleter with no lock held, and `run.sh:29-30` runs `$B75_SWEEP_TEST_EXEC` under `NODE_ENV=test`. Both are human-only, the same class as manual SQL (Langston `1587153828048933097` correction 4). One scheduler, so no mutual-exclusion check is owed beyond the lock itself.

**THE CENSUS AT THE TABLE**, repo-wide, tests excluded, at the ref:
| question | members | how found |
|---|---|---|
| who **creates**? | **exactly one:** `vts-trade-persistence.ts:191` (`INSERT INTO vts_open_trades`) | literal grep; runtime-named `INSERT INTO ${…}` sites checked by hand (`archive-batch-writer.ts:341`, `outcome-corpus-ledger.ts:322`, `refusal-capture.ts:492`, `xstock-snapshot-upsert.ts:60/:82`, `perpfeed-gate-test.ts:77`) — none takes this table: the table name appears as a string literal only in the sweep spec (`:271`) and comments (`git grep` for the quoted name) |
| who **reads**? | the census's raw-SQL readers, §3 | census `--table` |
| who **mutates**? | **one module:** `vts-trade-persistence.ts:252`, `:264`, `:299`, `:342` (`UPDATE vts_open_trades`); no runtime-named `UPDATE ${…}` site exists at all. Three migrations also alter it — `2026-05-20-b-new-36-vts-open-trades-state.sql:51`, `2026-12-07-b-epoch-parity-fence-a2-shadow-source.sql:74`, `:81` and its rollback `:18` — and none sets `closed_at`, so §2.6 holds (Langston `1587153828048933097` correction 2) | same two greps |
| who **DELETES**? | **exactly one:** the plain-archive lane, `b75-retention-sweep.ts:2027` (`DELETE FROM ${spec.table}`), reaching this table only through the spec at `:271`. The other two runtime-named deletes name their own tables: `context-bridge-log-ttl.ts:475` (`SOURCE_TABLE = 'context_bridge_log'`, `:45`) and `xstock-snapshot-retention.ts:245` (the xStock snapshot tables). A rollback migration can drop the table (`2026-05-10-b79-0g-vts-open-trades-rollback.sql:8`); it is a manual file, not a scheduled deleter. `sweepClosedOpenTrades` has zero live references (code search below; survives only in `_archive/deleted-code/` and two test assertions that it is gone, `b-trade-tier-register.test.ts:61,:63`) | literal + runtime-named greps |
| who **schedules**? | **exactly one:** the root cron above | entry points |
**This batch changes none of these**: P6 is a comment; the rest is documents.
`NOT RE-READ`: **"exactly one deleter", "exactly one creator" and "exactly one starter" are absence claims and were NOT routed to a fresh reader** (§2.6's reader took a different claim). Each carries its control above; Langston is the pass on them.

### 2.3 OBJ-4 — comments that name the deleter (census at the ref)
`git grep -n -i "sweepClosedOpenTrades\|boot GC\|boot-time GC\|GC_SWEEP\|closed_gc_retention" origin/migration/aws-supabase -- server shared scripts client drizzle ':!*.test.ts'`:
| site | states | action |
|---|---|---|
| `server/services/vts-runner.ts:3643` | "hard-DELETEd by the boot GC with no archive leg" | **stale — fix (OBJ-4)** |
| `server/index.ts:1017-1024` | the removal, "SOLE deleter" | correct, leave |
| `server/services/vts-trade-persistence.ts:229-232` | archived-then-removed by the plain-archive lane | correct, leave |
| `server/scripts/b75-retention-sweep.ts:271` | the live spec | correct |
| migrations `2026-05-10-b79-0g-tx-data-lifecycle-seed.sql:13`, `2026-06-01-f-now-calibration-state.sql:26`, `2026-07-30-…-leg1-extend-gc-window.sql:11,17,33,54-55` | the boot deleter, as it was when each ran | **leave as written:** an applied migration is a dated record of what it did. (The runner's `_migrations.checksum` column is declared, `scripts/db-migrate.ts:69`, and never written, so an edit would not break anything; it would rewrite history.) |
| `2026-07-30-…-leg1-extend-gc-window.sql` "EXPIRY / §13 HOME" block | 365 is temporary, tied to leg 3 | superseded by OBJ-5/OBJ-6; recorded in the report, file left as written |

### 2.4 Runtime and database (staging, 2026-12-28 14:35Z)
- `module_constants`: `vts_open_trades.closed_gc_retention_days` = 365 (updated 2026-07-29T23:58:42Z, `b-trade-record-retention-leg1`); `closed_trades.hot_retention_days` = 365 (2026-08-06, `b-trade-tier-register`).
- `vts_open_trades`: 306,142 closed, 275 open, oldest closed 2026-05-11 00:06:25Z, 151,060 past 90 days, **0 past 365 days**. `closed_trades`: 2,840 closed, oldest 2026-07-15.
- `data_archive_manifest`: **0 rows for `vts_open_trades` and `closed_trades`**. Positive control: the same `group by source_table, tier` returns other tables (`signal_eval_archive` 221 warm, `exit_decision_archive` 6 warm + 1 cold); 8,026 rows in total.
- Nightly sweep log `/var/log/dawntrader/b75-retention.log` (122 plain-archive lines; last write 2026-12-28 02:26): `[B75 sweep][plain-archive] vts_open_trades: no age-eligible rows — nothing to archive` then `deleted 0 rows older than 2025-12-28T00:00:00.000Z (retentionDays=365, day-floored archive lane)`; same pair for `closed_trades`.
- These are the Step-7 point reads; re-run identically after Step 3. No deploy, so the settings, the oldest closed row, the past-365 zero and the manifest absence must be unchanged; the row counts are live gauges and move with trading (Langston, Step 8, 1587139210224078921).

### 2.5 Ledger and reports (§9.5(b-ii))
- `#599` RESOLVED 2026-08-06 by `B-TRADE-TIER-REGISTER` (RI:103) — the mechanism this close-out documents.
- `#1122` (this row), its C1-C4; C4 settled (NEW Claude, 2026-09-30).
- `#617` (alternates → trade linking id): **superseded 2026-12-23 into `B-TRADE-RECORD-JOINABILITY`, row 114, CC-B** (RI:2518). Stated in the report, not closed by it.
- `#619` (skip-marked data seeds): OPEN; stated, not closed.
- `2403bd231` (CC-B, 2026-09-28): corrected five records to 365/archive-before-delete; the §C rewrite starts from it.
- Leg-2 commits (`f202f1b10`, `745d5b68d`, `d3ba03b47`, `ffe875921`) lead with "Retention leg 2:", not the batch id, so the history aid lists them unattributed and the checker never graded them. Recorded in the report; no re-commit.
- **A second hot-window reader (for OBJ-6), found in the census:** the joinability rule from `B-TRADE-RECORD-JOINABILITY` (`2026-12-24-b-trade-record-joinability.sql`, quoted at `server/asset_classes/xstock_spot/eval-cycle.ts:336-341`) reads a missing parent row as "refused" only when younger than this table's retention, and as "refused or swept, indistinguishable" when older. A shorter window widens the ambiguous band; it breaks nothing. Added to the Kyle question as context.

### 2.6 Fresh reader on OBJ-5 (claim-only)
One reader, claim only (the archive copy carries every column and nothing is deleted uncopied). Its hits, each re-derived at `b34703667`:
- **Representation, not presence** — re-derived: `partition-exporter.ts:373` `JSON.stringify(row)`; no `setTypeParser` anywhere in `server/` (`git grep`, 0 hits; control: the exporter's own `JSON.stringify` found); `maker_deadline timestamp` at the migration `:32`; staging timezone UTC. **Folded into §2.1 as stated limits.**
- **The delete re-evaluates its predicate rather than deleting the exported ids** — re-derived: `b75-retention-sweep.ts:2024-2033`. A row could be deleted uncopied only by entering an already-exported day after export, which needs `closed_at` set into the past. **Closed by census (Langston, Step 2):** the four `UPDATE vts_open_trades` sites are `:252` (maker fill), `:264` (close), `:299`/`:342` (weekend suspend/unsuspend), and the only `closed_at` assignment for this table anywhere in the repo is `vts-trade-persistence.ts:266`, always `NOW()`; `:299`/`:342` touch `state` and `updated_at` only. No app writer can produce the case; migration or manual SQL is outside this batch's reach (below).
- **When no day is eligible the DELETE still runs** — it then matches nothing, because its predicate is the eligibility predicate (the nightly `deleted 0 rows` line, §2.4). No action.
- **Verification is row count + checksum, not a column comparison** — consistent with §4.5 being a row property (C-3). Recorded as a limit.
- Out of reach for it, and for this batch: server-side jobs or triggers, manual SQL.
REVIEWER: claim-only · what other states are consistent with the export objects · 4 alternatives, 1 folded as limits, 1 closed by census, 2 no action · re-derived y

---

## 3. AUDIT AIDS RUN
Tree clean (`git status --porcelain --untracked-files=no` empty) at `b34703667290911c34ba170a7f093b2211dd0383`.
- **Code search:** `node scripts/crew-tooling/code-refs.mjs sweepClosedOpenTrades` (ref by hand: `b34703667`, clean tree; 1,550 program files, ts 5.6.3). Result: `"error": "no top-level declaration of \"sweepClosedOpenTrades\" found"` (lowercase as `code-refs.mjs:86` emits it; corrected 2026-12-28). Followed: the symbol is deleted, and its absence is the point of §2.2; the `git grep` there is the instrument that can see the text the code search cannot. **Its `unresolved_surfaces`, verbatim:**
  - "raw SQL strings (table and column names in sql`...` or text queries)"
  - "string-keyed access (obj[name], route strings, config keys, JSON)"
  - "dynamic import() with a computed path, require() of a computed path"
  - "JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files: none is in either TypeScript program. scripts/ holds most of the JavaScript, including the crew tooling itself"
  - "TypeScript outside both tsconfig includes (client/src, shared, server): scripts/ is the largest (about 40 files), then docs/, e2e/, tests/, types/, chaplet/, diagnostics/ and the root config files (drizzle, vite, vitest, playwright, tailwind); and server/legacy and build output, excluded"
- **Census:** `node scripts/crew-tooling/census.mjs --table vts_open_trades` → header `CENSUS vts_open_trades at b34703667 (working tree)`; "no pgTable declaration … reached only by raw SQL"; 110 raw-SQL lines. Followed: the deleter, creator and mutators (§2.2), the joinability reader (§2.5). Not relevant, with reason: the readers in `routes.ts`, `routes/vts.ts`, `factor-replay-core.ts`, `excursion-job.ts`, `asset-name-resolver.ts`, `vts-rail-reporting.ts`, `exit-strategy-replay-service.ts` and the `scripts/analysis/` queries read rows; none deletes, and none is changed by a comment fix or a documents-only edit. Cannot-see line as printed: "Not type-checked; includes comments; misses a table name built at runtime" (the sweep builds `${spec.table}` at runtime, which is why §2.2 reads the spec list directly).
- **History:** `node scripts/crew-tooling/history.mjs server/services/vts-runner.ts --ref origin/migration/aws-supabase` → `HISTORY … (b34703667290; no fetch performed): 336 commits, 183 attributed to 94 batches, 153 unattributed`; the four leg-2 commits are among the unattributed (§2.5). **Its `not covered` line, verbatim:** "batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path; phase-scoped sub-batch ids (e.g. P19-B8.5l): the parent-document fallback matches only B<number> ids; ledger rows are matched by BASENAME, so a duplicated basename (index.ts, types.ts, friction.ts and others) cites every file of that name; former names are proven by one rename (paper-portfolio-manager.ts); multi-hop renames are not tested"
- **Close-out matrix:** run at Step 10.
- ⚠️ The census does not see `scripts/`-only TypeScript programs; stated here by hand.

**The eight blind-spot lines:**
1. Two value lists agreeing (type vs database enum, or a literal list): **N/A** — no value list is changed.
2. Literal copies of a list: **checked by hand** — `PLAIN_RETENTION_TABLES` (`b75-retention-sweep.ts:266-306`) against `STORAGE_POLICY` §9A/§9B is exactly the C-2 enumeration in OBJ-1's proof.
3. Properties and fields: **checked by hand** — the four snapshot keys at `vts-runner.ts:3640-3662`, named in the docs by OBJ-7.
4. Sibling producers of one label or panel: **N/A** — no label or panel touched.
5. What a site means (before or after a filter; empty vs failed read): **checked** — the sweep's "no age-eligible rows" line is the empty case, distinguished from a failure by its own `deleted 0 … retentionDays=365` line; the manifest zero has a positive control (§2.4).
6. Error paths: **N/A** — no code path changes (comment only).
7. A library's own behaviour: **N/A** — `JSON.stringify` of a `pg` row is relied on only for column PRESENCE (§2.1).
8. Files outside the TypeScript programs (`scripts/`): **checked** — `git grep` in §2.2/§2.3 covers `scripts/`; the analysis queries read only.

---

## 4. THE PLAN (each item points at its finding)

| # | item | from |
|---|---|---|
| P1 | `STORAGE_POLICY.md` §C: replace the r1 body (`:225-229`) with the live mechanism (sole deleter = plain-archive lane, started only by the root cron at 02:15 UTC (§2.2), 365-day hot window, archive before delete, the never-exercised limit, first eligible 2027-05-11); heading no longer "the live risk"; keep CC-B's banner content as the opening. | OBJ-1, §2.2 (entry points + census), §2.4 |
| P2 | `STORAGE_POLICY.md` §3: add a `vts_open_trades` row — mechanism and window **live-read, basis pending Kyle (OBJ-6)** until he answers. | OBJ-1, C-1 |
| P3 | `STORAGE_POLICY.md` §9A: add rows for `vts_open_trades`, `closed_trades`, `refusal_capture_ledger`, `refusal_outcome`, `correlation_skip_daily` (the last marked **not yet deployed**), each with the registered-≠-exercised note; proof = the enumeration over every `archive: true` member of `PLAIN_RETENTION_TABLES`. `outcome_corpus_capture_ledger` is CC-B's at row 103 Step 10 (taken, `1587112669800829074`); until it lands the enumeration names it as the one known exception, owned elsewhere. | OBJ-1, C-2, §3 line 2 |
| P4 | `PHASE_19_PLAN.md:163` ("HARD-DELETED at 90 days … first irreversible loss ≈ 2026-08-09") and `:176` ("2. THEN THE STORAGE FIX"): close both in place, pointing at the report; no present-tense date. **Widened at Step 2 (Langston `1587120967086379050`, change 1).** | OBJ-2 |
| P5 | Scope §1 banner: already done (`85d0a78ae`). | OBJ-3 |
| P6 | `vts-runner.ts:3642-3644`: comment rewritten to the live state (the sweep archives the row whole before delete; this snapshot copy predates that and is kept for the exit-decision record). **Comment lines only.** | OBJ-4, §2.3 |
| P7 | Leg 3 withdrawn (disposition 5) with the §2.1 citations, labelled UNOBSERVED; move card `PVTI_lAHODmulEM4BfQP4zg1X8Mc` to Complete with a link to the report. | OBJ-5 |
| P8 | OBJ-6 waits on Kyle (via PM, `1587112312819556535`); when he answers, P2's basis is filled. If the batch reaches Step 11 first, it closes with OBJ-6 carried as a named open item and `c5cf4a87` stays until his answer. | OBJ-6 |
| P9 | Governance set (Step 10): System Impact Map `:2980`, `:2984`, `:2990` ("5 functions … `sweepClosedOpenTrades`"), `:2994` rewritten and the four snapshot keys added; `SYSTEM_IMPACT_MAP:100` and its twin `RUNNING_ISSUES:618` re-attribute the closed-shadow-row reap to the plain-archive lane (the reap point survives; re-attribution, not deletion — Langston change 2); `RUNNING_ISSUES:2532` (`#619`'s instance) stops citing the removed function (non-blocking 5); the tier ledger names `SPRINT_TO_LIVE_PLAN.md` (row 1e, `:250`), with `PHASE_19_PLAN` judged separately since P4 is a content fix (non-blocking 4); System Manual exit-decision archive row (`:12371`) names the four keys; `BATCH_CATALOG`, `PHASE_HISTORY`, `CHANGES_AND_FIXES`, `RUNNING_ISSUES` (`#1122` closed on the cited close; `#617` → row 114, `#619` stated), plan row 1e, memory. | OBJ-7, scope §0.1a |
| — | **Step 5 still runs: the comment takes CI (seven jobs). No deploy** (comment only; no `DEPLOY_WINDOWS` row owed — Step 7 is a point re-read, not a window, Langston non-blocking 6). Step 7 = re-run §2.4. | §0.4 |

No item here lacks an audit finding; nothing is flagged UNAUDITED.

---

**Step 2 ruling:** PROCEED, Langston `1587120967086379050`, with P4 and P9 widened (folded above).

## 5. PLAIN-LANGUAGE SUMMARY
The audit confirms the July and August work is live and doing what it should. Practice-trade records stay in the main database for a year, and the nightly job copies each record in full to long-term storage before it removes anything. That copy includes every field, so the planned backfill (leg 3) isn't needed and is withdrawn. It is labelled unproven in practice, because no record has been old enough to move yet. The first will be on May 11, 2027. The plan is documents plus one code comment: correct the storage policy, the old plan line, the System Impact Map and the System Manual, and add the archive entries Langston found missing. No release is needed. The one open question, how long to keep these records, is with Kyle.
