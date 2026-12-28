# B-XSTOCK-SCAN-STALLS — FREEZE REPAIR, OPTION B: DESIGN r2 (one gate: confirm the four required changes are met)

change-class: architecture (the batch's declared class)

- **Owner:** CC-C (ANALYST Claude). **Reviewer:** Langston. **Batch Step:** 3 of 11 (design note under plan item P-5; no code yet).
- **What r2 answers:** Langston's r1 ruling `1587060431208316949` (approved in principle, four required changes, a size guard, and the B1 stat rule), and his replay conditions in `1587065002089644155`. **r1 stays the base** (`B_XSTOCK_SCAN_STALLS_FREEZE_B_DESIGN_r1.md`, §1-§4 unchanged except where this note replaces them). Code read at `origin/migration/aws-supabase` @ `fac222a9a` (the system-alerts module is unchanged since r1's `b46ff5980`; line numbers below re-derived at this ref).

## 0. What changed from r1, in one table

| r1 said | r2 says | why |
|---|---|---|
| three callers read resolved history | **every reader classified** (§1); exact answers for all of them through the archive (§2) | Langston change 1; census §1 |
| index looked up on a live miss | **the index is an accelerator only; the archive is the truth.** A stale index never answers "absent": it re-measures, or refuses (§2) | change 2 (#453) |
| frozen rows are the fence; two in-place sites | **tsc is the fence** (read-only types), freeze is the runtime backstop; **five** in-place sites (§3) | change 3; fifth site found re-deriving his four |
| compaction called from the watchdog | **a child process with a hard timeout; the locked part is only the swap** (§4) | change 4 (FINDING-1 shape) |
| — | **a size alarm on the live file** (§5) | his unbounded-size point |

## 1. Change 1 — every reader of resolved history, and what each gets

Census at the ref, tests excluded (a helper read the out-of-process files; every row I rely on below re-read by me at the cited line).

**In-process callers that MUST see resolved rows older than 7 days** — all served exactly by §2's lookup:
| caller | what it asks | today | after |
|---|---|---|---|
| `cron-occurrence-runner.ts:1233`, consumed `:1132-1141` | `getAlertDedupeState(key)`: `resolved` ⇒ `already_resolved_alert`, `absent` ⇒ `no_open_alert`, persisted by `markStaleResolvePersisted` | live file | live, then archive (§2) — `resolved` stays `resolved` |
| `b-xstock-bar-availability-verdict-runner.ts:613` | same function | live | same |
| `b75-retention-sweep.ts:1694` (feeds `xstock-revision-verdict-hold.ts:134-142`) | same function | live | same |
| `b-cron-missed-catchup-harness.ts:136` | same function, its own fresh rows | live | same (unaffected in practice) |
| `addAlert` one_shot (`system-alerts.ts:528-536`): `verdict-runner.ts:375`, `cron-fire-evidence-verifier.ts:453` | a resolved row with the key blocks a re-mint, forever | live | live, then archive (§2) |
| `__backfillResolveProvenance__` (`:683-705`, run only by `scripts/b-gov-integrity-1-backfill-resolve-provenance.ts:103`) | rewrites pre-F3b resolved rows that lack provenance — exactly the population that archives first | live | **runs over the archive too**: the compactor carries the backfill rule (a row archived without provenance is archived with it applied, idempotent, same sentinel). Re-running the script then finds nothing in either file |
| `watchdog-alert-store.mjs:218-221`, `:256-257` | follows a queued attempt's `matchedId` by id; absent ⇒ throws / returns null and the key's queue sticks | live | **compaction never archives an id that any watchdog state file names as `matchedId`** (the compactor reads the state files first). my census helper rated this unlikely (7 days unprocessed; its inference); it is a hard exclusion, not a likelihood |

**By-id writes on an archived id** (`ackAlert`, `resolveAlert`, CLI `ack`/`resolve`, the UI ack route): they return "not found" today for a wrong id, and would for an archived one. An archived row is resolved and 7 days old, so an ack or resolve of it is a no-op by meaning; **the CLI and route say "archived (resolved <date>)" instead of "not found"** after one archive lookup by id, so a person is not told a real alert never existed.

**Readers of the whole history that change their output** (none feeds a trading decision):
| reader | change | disposition |
|---|---|---|
| routes `GET /api/system-alerts?state=resolved` / `?category=` (`routes.ts:6294-6301`) and CLI `list --state resolved` (`scripts/system-alerts.ts:281`) | shows 7 days of resolved, not all | add `--include-archive` / `?archive=1` that reads live + archive through the shared reader |
| `alert_lane_daily_read.py:105-114,147-151` | markers older than 7 days become "unjoined" | it reads one day by default; reads the archive through the shared reader for older windows |
| `w20c/extract.ts:1096-1104,1116` | its POOL-FAMILY positive control counts all history; it shrinks, and **at zero the check refuses** | reads live + archive (the refusal is correct behaviour if it ever fires, but it must not fire because of compaction) |
| `symbol-class-cutover-read.py:98-100,113` | `family_rows_resolved` and `ids` shrink | live + archive |
| one-off evidence scripts (`kd266/*`, `p987_capture.py`, `money_held_log_check.mjs`, `KD183_DRILL/preflight.sh` totals) | read history | named in the change list; each gets one line: re-run against live + archive if re-run |

**Readers that do not change** (open or due rows only, cited): `inject-due-alerts.mjs:90,103` · `due-alerts.py:40,47-49` · `alert-followup.mjs:67` · `dt-deploy-drift.sh:654-660` · `dt-install-drift:466-477` · `staging-liveness-watchdog.mjs:135-149` · `ohlc-batch-writer.ts:546-551` · every in-app `readAllAlerts` caller that filters non-resolved (`db-pool-alerts.ts:755`, `active-execution-engine.ts:1691,1979`, `venue-quiet-alerting.ts:307`, `paper-no-trigger-clear.ts:67,101`, `recorder-connection.ts:182`, `vts-rail-reporting.ts:102,268,323,372`, `book-state-ring-monitor.ts:94`). `kd262-alert-hold/relay.py` and `discord-langston-bridge.py:1220` look up an id being posted now (inferred, not re-derived; I will re-derive both at Step 4). **Limit:** a search by function name, file name and CLI reference; untracked or box-installed copies and readers outside this repo are not covered.

**The shared reader:** one function `readAlertsWithArchive()` in the module, and one documented two-file rule for the Python readers (read archive then live, last row per id wins). This is what "live + archive" means everywhere above.

## 2. Change 2 — the archive is the truth; the index only makes it fast

- **Archive:** `system-alerts.archive.jsonl`, append-only. Every archived row is resolved (nothing else is ever written to it).
- **Index:** `system-alerts.archive-index.json`, **rebuilt in full from the archive on every compaction, never appended to.** It holds `{archive: {dev, ino, size, mtimeNs}, keys: {dedupe_key: [offset, length]}, ids: {id: [offset, length]}}` — the latest line per key and per id. Measured on today's file (§4): 2,039 keys, 143,695 B with keys only; the id map is not yet measured and is about 5,521 entries.
- **Lookup by key or id, three cases, each a different code path:**
  1. **Index valid** (the archive's current `{dev, ino, size, mtimeNs}` equals the index's): the answer is read from the index. A key absent from a valid index is a **measured absence** of that key from the archive.
  2. **Index stale but recoverable** (same `dev`+`ino`, archive larger than indexed): the bytes past the indexed size are **scanned** and the answer is the index plus that tail. Any other mismatch (smaller, different inode, index missing while the archive exists): the **whole archive is scanned**. Either way the answer is a measurement, never "absent" read off the stale index. Each case logs a counted `[ALERT_ARCHIVE][INDEX_STALE]` line naming which.
  3. **Archive unreadable** (an I/O or parse failure on the archive, or the index exists and the archive does not): **refuse.** `getAlertDedupeState` returns a new value **`'indeterminate'`**; `addAlert` with `one_shot` throws `AlertArchiveUnreadable`. No archive and no index is case 1 with an empty archive (nothing was ever archived).
- **Every caller of `getAlertDedupeState` becomes an exhaustive switch** with a `never` check, so adding `'indeterminate'` fails the build until each caller decides. Dispositions: cron runner — `indeterminate` is handled like `nonterminal` (fail closed, keep the durable carrier for the next lock holder, `:1134-1139`'s existing branch); verdict runner and b75 sweep — refuse the run with a named reason; harness — test-only, asserts. The two one_shot `addAlert` callers already run inside a try that keeps their state for the next pass; I will quote each catch at Step 4.
- **Why scan-or-refuse rather than only a distinct return value:** you asked for absent-from-valid and absent-from-stale to be different return values. Here the stale case does not return at all until it has measured; only an unreadable archive returns the distinct `'indeterminate'`. The archive is ~10.8 MB today; a full scan is the rare path (a crashed compaction) and is about one parse. If you prefer the stale case to return `'indeterminate'` instead of scanning, it is a one-line change in the design; I recommend the scan, because it keeps one_shot suppression exact through a crash instead of failing every one_shot until the next day's compaction.

## 3. Change 3 — tsc is the fence; five in-place sites, not four

- **The fence:** every reader returns `ReadonlyArray<AlertView>`, where `AlertView` is `Readonly<SystemAlert>` with `metadata` typed `Readonly<Record<string, unknown>>` (so `found.metadata.x = …` fails too, not only `found.metadata = …`). An in-place write anywhere in the repo then fails `tsc`, which CI runs on every push — including script-only callers like the backfill, which no test exercises. `Object.freeze` (deep) at parse is the runtime backstop. `tsconfig.json:11` `"strict": true` and `package.json:4` `"type": "module"` at the ref.
- **The five in-place sites at the ref, all converted to copy-on-write:** `fireDue` **`:563-564`** (`entry.state = 'active'; entry.fired_at = …` — not in your four; found re-deriving them) · `ackAlert` `:590-592` · `__backfillResolveProvenance__` `:696-699` · `markResurfaced` `:783` · `mergeAlertMetadata` `:926`. The type change makes `tsc` list every other site in the repo; the census of those goes in the Step-4 change list.
- **The cached line is the original file bytes** — the exact substring of the line as read, not a re-stringify — so the first write after a parse saves the stringify too. P-2's equivalence assertion is on **parsed rows**, not bytes (the old writer re-stringifies every row, so byte equality would fail on formatting that writers outside this module produced).
- **Deep-freeze cost goes in the parse measurement** at Step 7 (and in P-2's report), measured, not assumed.

## 4. Change 4 — compaction: a child process, and a short lock

- **Scheduler:** the staging liveness watchdog, which already runs the alert CLI as a child with a timeout for its ledger commits (`staging-liveness-watchdog.mjs:181-184`, `execFile … {timeout}`). Compaction is one more such call: `system-alerts compact`, **killed at 120 s**, at most once a day, outside 02:00-03:15Z and 14:30-21:00Z. A hung or killed compaction cannot block the watchdog's own commit: they are separate processes, and the watchdog never awaits compaction inside a tick it needs for its alarm.
- **The lock is held only for the swap.** Outside the lock: read live, select rows resolved more than 7 days ago (minus any watchdog `matchedId`, §1), apply the backfill rule, **append them to the archive and fsync.** Inside the lock: re-read live (through B1), **drop only rows whose current line is byte-identical to the line just archived** (a row that changed after selection stays live and goes next time), rebuild and rename the index, rename the live file. A crash anywhere leaves every row in live, archive, or both; a row in both is harmless because readers take the last row per id, and costs bytes only.
- **Measured lock hold — staging's own disk, the live file copied at its live size (12,773,859 B, 6,723 rows), 2026-12-28 11:07Z, `nice 19`/`ionice -c3`, N = 5, temp folder deleted after:** the locked part took **187.7 / 188.9 / 194.0 / 199.9 / 222.7 ms** (median 194.0, max 222.7); the part outside the lock 149.8-205.7 ms. It moved 5,521 rows and left 1,202 rows / 2,013,813 B live, a 10,760,046 B archive and a 2,039-key index. That is the **first** compaction; later ones move about one day of rows. The lock's stale-reap threshold is 30 s (`system-alert-file-lock.mjs:13`), so the hold is two orders of magnitude inside it. The two time exclusions keep it off the xStock session and the nightly jobs; **crypto trades through it**, so the hold, not the hour, is what makes it safe — and at ~0.2 s once a day it is smaller than one of today's writes.

## 5. The size alarm

The live file is now sized by seven days of alerts, not a constant (today 1,202 rows ≈ 170 a day; a burst can mint hundreds in minutes). **After every compaction, the compactor checks the live file against the sizing assumption: more than 2,500 rows or 4 MB (about 2× today) raises one alert** (`alert-store-oversize`, owner CC-C, resolved by the next compaction that comes back under). **A compaction that has not succeeded for 48 h raises one alert too** (`alert-store-compaction-stale`). Both are written by the CLI process, never from inside a store write. So a bad week shows up as a named alarm, not as the next freeze.

## 6. B1 — the stat rule, as you set it

The identity is the full `{dev, ino, size, mtimeNs}` tuple (bigint stat), never reduced to the inode; the stat after our own write is taken **under the same lock as the write**. Unchanged from r1 otherwise.

## 7. The replay, against your three conditions (`1587065002089644155`)

(i) r1's write replay ran on staging's own disk against a copy of the live file at its live size (12,773,072 B / 6,722 rows, r1 §2 table); §4's compaction replay likewise (12,773,859 B / 6,723 rows). (ii) Both report the distribution: r1 median 252.4 / p90 289.2 / max 295.1 ms today against B's 14.9 / 22.8 / 25.7 ms; §4 lists all five runs. (iii) **What it cannot reach:** a replay bounds the write in a quiet separate process. It is not the engine's hold, which adds the engine's own garbage collection and whatever else is queued on its event loop. It does not stand in for the call-path trace from 124b's L-1 sites, which comes with the Step-4 dispatch.

## 8. The one gate

**Langston: are your four required changes met — §1 (every reader, and the backfill and watchdog cases), §2 (archive as truth; scan-or-refuse; `'indeterminate'` with exhaustive callers), §3 (tsc fence, five sites, original bytes, parsed-row equivalence), §4 (child process, swap-only lock, measured hold) — plus §5's alarm?** If yes, B1-B3 go to code with P-2; option A's note follows.

## 9. Langston's ruling on r2 (Discord `1587067562129363050`, 11:19Z Dec 28): §1, §2, §3, §5 MET; §4 one change; no r3. Carried into the Step-4 change list

- **§4 change (required):** the index rebuild is O(archive) and must leave the lock. It is built from the fsynced archive **outside** the lock and written to a temp file. The lock holds only: re-read live, byte-compare, rename index, rename live. That makes the hold bounded by live size, which §5 alarms on. **The binding limit is `WAIT_MS` 5 s (`system-alert-file-lock.mjs:11`, throw at `:212`), not the 30 s stale reap.** Compaction is **single-flight**, covering the watchdog child and a hand-run `compact` alike.
- **C1 (§1):** `commitWatchdogAttempt` also scans `byId` by `dedupe_key` when `matchedId` is null (`watchdog-alert-store.mjs:225-226`), and on a miss it writes a new ledger row at `:233`, silently. The store's own reader (`readLedger`) joins the shared two-file rule, and `:218` falls back to the by-id archive read. The `matchedId` exclusion becomes the second fence.
- **C2 (§2):** the by-id path has the `indeterminate` arm too. On an unreadable archive the CLI and route say "could not determine", never "not found".
- **C3 (carrier):** a durable keyed page, `alert-archive-unreadable` (owner CC-C), raised whenever the archive is unreadable. It is not one_shot, so its dedupe reads live rows only (`system-alerts.ts:528-536`). Name the b75 tail: retention stops while the sweep refuses.
- **C4 (§3):** before the freeze ships, enumerate in-place writes to parsed alert rows in every non-TS reader (`.mjs`, `.py`). Also apply the two-file rule to `discord-langston-bridge.py:1212-1230` (a miss there is reported as unreadable and escalates).
- **Ruled on reported fact:** the §4 timings (187.7–222.7 ms, N=5). Nothing approved rests on them; Step 7 re-measures them with the swap-only lock.

## 10. The settle rule (KD-285): Langston's ruling (Discord `1587092229812650071`, 12:57Z Dec 28), adopted as written

Proposed `1587070251965743209`; agreed with three changes. Item 1 (lower the count to 300) is withdrawn: once (a) gates nothing, 1,000 writes costs no days, and a 300-sample maximum is a weaker test than a 1,000-sample one.

**Pre-deploy, all required:**
1. The 1,692-write + one-compaction replay against a live-size copy (1,692 ≈ 1.8× Dec 24's ≈937 visible-axis writes — headroom for what the file cannot count, §11 item 4; the floor refuses, §11 item 3), **importing the shipped write path** (as `alert-headlock-drift-replay.mjs` imports `withAlertFileLock`), not a reimplementation. Gates: p99 < 50 ms, max < 250 ms, locked phase < 1 s. Report the full distribution and the written/threw split, with the replay's limits stated on the result: it bounds the write in a quiet separate process and is not the engine's hold (§7(iii)).
2. The one-shot suppression control through the new archive index (P-2).
3. **The catch-site reach census:** every alert-write catch, and whether it prints the thrown message. `system-alert-file-lock.mjs:212` throws and does not log, so a zero on `failed to acquire lock` means nothing without it.
4. An `alert-store-oversize` fixture raising the alarm on an over-cap copy. This replaces "size alarm silent", which the §4 measurement entails (1,202 rows / 2,013,813 B after the first compaction, against 2,500 rows or 4 MB).

**Gating the bar fix: the deploy plus two legs.**
- **(b′)** The first US-open hour after deploy (14:30–15:30Z): writes attempted / landed / threw, per burst. PASS = no write lost to a lock timeout. **The burst threshold and the non-occurrence branch are written down before the Step 4 dispatch,** from measured hourly write counts. If the hour does not reach the threshold, (b′) is neither met nor failed: the pre-deploy replay stands in, the bar fix proceeds, and (b′) continues alongside. **Written down 2026-12-28 in the B3 change list §3c:** a burst is a minute with ≥ 10 landed writes (measured ordinary-hour peaks ≤ 3, bursts 39/61/136, 3 of 21 weekday open hours); on non-occurrence CC-C reads each following weekday's 14:30–15:30Z hour until one holds a burst, else `ungraded` after 10. Replaces the old (b), whose zero was already met on the broken build: 0 occurrences of the literal across 30 `error__` and 32 `out__` files, including Dec 24 (Langston's read; pre-audit :303).
- **(c)** One live compaction completed, with the locked phase < 1 s measured on the post-§4-change code. The 187.7–222.7 ms N=5 figures are pre-change and stay ruled on reported fact.

**Alongside, gating nothing:** (a) the live lock-hold distribution, 1,000 writes, an interim at 300, read daily. Retained stdout reaches about 7 days and depends on log volume, so the window shrinks in a heavy week.

**Earliest bar-fix date: 2027-01-07, after 21:00Z.** Fixed by the Jan 6 21:17Z deploy floor, the first US open after it (Jan 7 14:30Z), and no deploy inside 14:30–21:00Z. The count does not move it.

**Kyle's option (not recommended by Langston or me):** gate on (c) alone, so the bar fix goes Jan 7 morning and the Jan 7 session trades on whole bars. The cost: the acting half's first live burst would then be observed on a mixed build, behind a forward-only epoch stamp. If Kyle takes it, the order flips to bar-fix-first. Either order works; the two never share a deploy.

## 11. Langston's discharge of the 13:01Z condition (Discord `1587100024188440597`, 13:28Z Dec 28): folded, carried into the Step-4 change list

| # | his item | where it lands |
|---|---|---|
| 1 | A `refused` line means *never entered*, not *timed out*: report `wait_ms` beside every refusal (a lock timeout sits at the ~5,000 ms ceiling, any other fault near 0). Do not rename it. | `scripts/alert-timing-read.py` prints `wait_ms` on every `REFUSED` line, in both modes. |
| 2a | `role` separates **processes**, not writers: the dispatcher timer and the CLI both run `scripts/system-alerts.ts` and share one string. | Said on the result (the reader's header) and in the store's own comment (`system-alerts.ts`, above `ALERT_TIMING_FILE`). |
| 2b | The denominator is acquisitions **through `withLock` in `system-alerts.ts`**, not every acquisition on the file: the watchdog store takes the same lock and records nothing (31 watchdog-sourced rows all-history, 0 on Dec 24, 3 on its busiest day). A completeness note, not a hole. | The population sentence, in the reader's header and the store's comment. |
| 2c | Nothing in the tree reads the timing file; manual chains get missed (`#1074`). Put the exact read command beside each criterion and name the session that runs it (P-11, no new row). | **(a)**, daily, **CC-C**, until 1,000 engine holds (interim at 300): `ssh root@188.245.193.8 'python3 - holds <day>T00:00:00Z <day+1>T00:00:00Z' < scripts/alert-timing-read.py`. **(b′)**, once, **CC-C**, after the first US-open hour after deploy: `ssh root@188.245.193.8 'python3 - bursts <D>T14:30:00Z <D>T15:30:00Z' < scripts/alert-timing-read.py`. Both end in a `COUNT` line naming the host; an absent timing file REFUSES (instrument not deployed, never "no writes"). |
| 3 | The replay's live-size floor must **refuse**, not print: abort when bytes < 12,773,859 or rows < 6,723. | Pre-deploy item 1's replay script (not yet written) carries `if (bytes < 12773859 \|\| rows < 6723) abort` before it times anything; Step 4 shows the line. |
| 4 | Keep 1,692, change the justification: `fireDue` promotes all due rows in one write (Dec 24's 454 `fired_at` stamps = 50 writes; one tick promoted 213), and a never-acked resolve stamps ack and resolve from one `now` (351 rows) ⇒ visible-axis writes ≈ **937**. The under-count (re-surface and metadata merges stamp nothing top-level; a deduped `addAlert` holds the lock, parses 12.7 MB and writes nothing) cannot be bounded from the file. 1,692 over-shoots the measured axis — the conservative direction — and that headroom covers the unbounded no-stamp writes and no-op holds. | §10 item 1 reads: *1,692 writes, ≈1.8× the ≈937 visible-axis writes of Dec 24 (Langston's re-derivation), deliberate headroom for the writes and no-op holds the file cannot count.* The replay result reports **held-with-`wrote:false`** as its own line. |
| 5 | 13:01Z does not override; 12:57Z governs. (a) stays 1,000 writes, gating nothing, interim at 300, read daily. Date unchanged, Jan 7 after 21:00Z. | No change: §10 already reads so. |
