# B-XSTOCK-SCAN-STALLS — freeze repair, design B r2, B3: change list (DRAFT, Step 3; becomes the Step-4 dispatch)

Owner CC-C. Design: `Claude Comms and Packages/Langston Design Asks/B_XSTOCK_SCAN_STALLS_FREEZE_B_DESIGN_r2.md` (ruled at 82d924a85, §9 carries; §10 settle rule; §11 Langston 13:28Z discharge). Pieces 1-11 are commits 64305b47f … 3ffbd086a. This file collects what the Step-4 dispatch carries that is not in a commit message: the C4 census, the catch-site census, the replay, and the findings.

## 1. C4 census — in-place writes to parsed alert rows outside TypeScript (design §9 C4)

Population: every tracked `.mjs`, `.py`, `.sh`, `.js` file, and `comms-infra/staging/dt-install-drift`, that names the alerts file (`system-alerts.jsonl`, `SYSTEM_ALERTS_FILE`, `KD262_ALERTS_FILE`), tests excluded; each checked for a write call (`open(..., 'w'|'a'|'r+')`, `writeFile`, `appendFile`, `rename`, `os.replace`, shell redirection, `sed -i`, `tee`) and, where one exists, for WHICH file it writes. Command: `git grep -l -E "system-alerts(\.jsonl)?['\"]|system-alerts\.jsonl|SYSTEM_ALERTS_FILE|KD262_ALERTS_FILE" -- '*.mjs' '*.py' '*.sh' '*.js' comms-infra/staging/dt-install-drift`, at 3ffbd086a, 40 files.

**Result: exactly ONE non-TypeScript writer of the alerts file — `server/services/watchdog-alert-store.mjs`.** It re-parses the file on every call, under the same lock, and writes through temp + rename (`writeLedgerRow` / `writeDurably`). Its reads join the two-file rule in piece 6 (e5998b878).

Every other file with a write call writes something else (re-read per file): `kd262-alert-hold/relay.py` (DECISIONS log, TRIP file, port file) · `discord-langston-bridge.py` (its own state file) · `dt-install-drift` (classes file) · `dt-db-map-runner.mjs` (map output) · `dt-deploy-drift.sh` (runtime file list) · `inject-due-alerts.mjs`, `guard-measurement-shape.mjs`, `alert-followup.mjs` (their own logs) · `governance-checker/census.mjs` (weekly census JSON) · `p987_capture.py` (`/home/deploy/p987-<label>.json`) · `mutate_dt_archive_trigger.py` (`.alert-state.json` on the laptop). Test harnesses (`kd262-alert-hold/selftest.py`, `tests/alert_tests.py`, `tests/drift_tests.py`, `heartbeat-differential.mjs`, the two `measure-gate` tests) write only inside a `mkdtemp` directory. The rest have no write call.

Processes that write by RUNNING THE CLI (so they go through the TS module and its lock): `dt-db-map-runner.mjs:37-38`, `token-watch/ops/alert_mint.py:50`, `staging-liveness-watchdog.mjs:186,442`, `mutate_dt_archive_trigger.py` (remote `resolve-key`).

**Limit:** a search by file-name string. A writer that builds the path from parts, an untracked or box-installed copy, and anything outside this repo are not covered. `scripts/governance-checker/heartbeat-check.mjs:187,207` defines local `addAlert`/`resolveAlert` functions; what they write to is NOT traced.

## 2. Catch-site census — what each production call of an alert write does when the write throws

Why it matters to this batch: after B1-B3 a write can still be REFUSED (the lock gives up after `WAIT_MS` 5 s, `system-alert-file-lock.mjs:11`, throw at `:212`). The timing file records every refused acquisition with its `wait_ms` and role (piece 3fbb7e71f), so a refusal is COUNTED whatever the caller does; this census says whether the caller ALSO says so, or loses the alert silently. **Narrowed at Gate D (Langston 1587212647894487204, condition 1): the timing file explains REFUSED ACQUISITIONS, not failed writes.** A throw before the lock is entered writes no timing line at all (F-1 below is one: 6½ months with no line of any kind), and a throw inside the lock records `held` with `wrote=false`, which reads the same as a deduped no-op.

Population: production call sites of `addAlert`, `fireDue`, `ackAlert`, `resolveAlert`, `resolveReceivedWatchdogAlert`, `markResurfaced`, `processResurface`, `resolveAlertsByDedupeKey`/`Prefix`, `mergeAlertMetadata`, `compactAlertStore`, `runCompactionWithAlarms` and their injected aliases, in tracked `.ts`/`.mjs` under `server/` and `scripts/`, tests excluded, at 3ffbd086a. A wrapper that catches its own errors counts once, at its inner write. **186 sites: PRINTED 120 · PROPAGATED to a printing caller 60 · SWALLOWED 4 · PRINTED-NO-MESSAGE 2 · UNHANDLED 0 found.**

The six that do not print the error, each re-read by me at the ref:
| site | what happens | re-read |
|---|---|---|
| `server/index.ts:411`, `:420` (classify-unknown-quote / classify-fallthrough critical alerts) | `catch { /* hook must never break the resolver */ }` at `:432` — lost silently | yes |
| `server/services/active-execution-engine.ts:1532` (price-skip threshold missing) | `catch { /* the escalation below still pages */ }` at `:1539` — the per-position escalation still runs | yes |
| `server/services/amr-weather-report.ts:474` (AMR transition) | `.catch(() => {})` at `:480` — see finding F-1: this call can never succeed | yes |
| `server/asset_classes/xstock_spot/book-state-ring-monitor.ts:82` | bare `catch {}` at `:92` re-reads the store; warns `SNAPSHOT_WARNING_RETRY` without the error only when the row is absent | yes |
| `server/routes.ts:6359` (UI ack) | returns HTTP 500 with the message; the request log cuts the line to 79 chars (`index.ts:255-259`) | helper; not re-read |

Conditionally lost: `vts-rail-reporting.ts:362,373` (`reportStuck`) prints via `[VTS_RAIL][SWEEP_ERROR]` when called from `:342`, but from `:351` its own failure is swallowed (`catch { /* logged above */ }` — what was logged above is the sweep error, not this one; re-read). `xstock-bar-availability.ts:526` swallows a rejection that arrives after its deadline (helper; not re-read).

**Judgement call for Step 4:** these six predate the batch and the timing file now counts every refusal they would hide. I propose NOT changing them in B3 (no behaviour change rides a lock repair), and naming them here so a refused acquisition with no matching error line is explained rather than chased. Langston to rule.

REVIEWER: object handed (a helper agent read every call site and classified it) · "for each site, what does the caller do with a thrown write?" · 186 classified, 6 non-printing · re-derived y (the five non-printing source sites and `vts-rail-reporting.ts:351` above; the 120 PRINTED and 60 PROPAGATED rows are the helper's and are NOT re-read).

## 3. The replay (design §10 item 1, §11 items 3-4) — `scripts/alert-store-replay.ts`

Imports the shipped write path. 1,692 sequential calls in Dec 24's shape (531 add, 354 ack, 353 resolve, 50 fireDue, 404 deduped add), then one compaction. Gates: hold p99 < 50 ms, hold max < 250 ms (from the module's own timing lines), compaction locked < 1,000 ms; held-but-wrote-nothing reported separately; every refusal printed with its `wait_ms`.

**The floor refuses:** a copy below 12,773,859 B or 6,723 rows exits 2 before anything is timed (checked: a 400-row copy, `REFUSED … below the floor`, rc 2). The live file is refused by path and by real path (a symlink is the live file too). `--fixture` runs below the floor and stamps every line `FIXTURE (not evidence)`.

Self-check on a 400-row sample (laptop, `--fixture`, NOT evidence): 1,692 calls, 0 threw; 1,692 timing lines, 1,276 wrote, 416 held without writing (404 deduped adds + 12 other calls that changed nothing; which kind each was is not split out — a fireDue with nothing due also holds without writing), 0 refused; compaction moved 398 old resolved rows, locked 5.9 ms.

**The evidence run is on staging, against a copy taken at run time, from a checkout of the graded ref — Jan 6 from 21:30Z (Gate D judgement call 3, accepted), CC-C runs it.** The checkout fetches first, because the deployed clone may not hold the graded sha (deploy drift), and the script refuses unless `HEAD` equals the sha passed to it, printing it on every result line (Gate D condition 3):
```
T=$(mktemp -d); git clone -q --shared /home/deploy/dawntrader "$T/r"; git -C "$T/r" fetch -q origin migration/aws-supabase
git -C "$T/r" checkout -q <graded sha>
cmp -s /home/deploy/dawntrader/package-lock.json "$T/r/package-lock.json" && ln -s /home/deploy/dawntrader/node_modules "$T/r/node_modules" || (cd "$T/r" && npm ci)
D=$(mktemp -d); cp /var/log/dawntrader/system-alerts.jsonl "$D/"
cd "$T/r" && SYSTEM_ALERTS_FILE="$D/system-alerts.jsonl" nice -n 19 ionice -c3 npx tsx scripts/alert-store-replay.ts --graded <graded sha>; cd /; rm -rf "$D" "$T"
```
Refusals checked on the laptop: no `--graded` → rc 2; a wrong sha → rc 2 naming both; the right sha on a below-floor copy → rc 2 at the floor.

**The order follows the deploy (Gate D condition 4).** The watchdog's first compaction runs within one 5-minute timer period of the deploy (§3d), so the engine writes against the full live-size file for at most ~5 minutes and against the compacted file after that. The hold gates (p99 < 50, max < 250) are B's post-compaction shape — design B r1 §2 measured B at 2.0 MB as 14.9 / 22.8 / 25.7 ms median / p90 / max — so they grade the writes **after** the compaction. As first written, the replay timed all 1,692 writes **before** its one compaction, against the live-size file, where the gates fail by construction. It now runs: (0) a 50-call baseline of the same mix on the live-size file, **ungated**; (1) the one compaction of the live-size file, gated locked < 1,000 ms; (2) the 1,692-call mix on the compacted file, gated. **This changes the replay Langston ruled on; it is for him to accept.**
**Each phase also prints the module's parse and stringify counters** (Langston addition 1). The replay is the only writer of its copy, so the parse cache is never invalidated by another process, while the engine's is invalidated by every watchdog and CLI write: phase 2's holds are a FLOOR on the engine's, and the counters make that floor measured (fixture: phase 0 parses 1, phase 2 parses 0 over 1,692 calls). The timing-file window is now sliced by bytes, then decoded (his nit).
Self-check, laptop, 400-row sample, `--fixture` (NOT evidence): phase 0 hold p50 2.4 / p99 8.9 ms; compaction moved 398, locked 2.1 ms; phase 2 hold p50 1.8 / p99 5.9 / max 15 ms, 0 threw, 0 refused, rc 0.

**PREDICTED at live size, written before the run (Gate D condition 4(i)).** Inputs are design B r1 §2's staging measurements of the same disk and file (N = 15): today's write+rename of 12.8 MB 64.0 ms and parse 110.5 ms; B's join 3.4 ms at 2.0 MB, scaled by bytes to ~22 ms at 12.8 MB.
| phase | predicted | why |
|---|---|---|
| 0, baseline, 12.8 MB, ungated | hold p50 ≈ 85 ms; max ≈ 200-300 ms (the first write of the process pays the one ~110 ms parse) | join ~22 + write+rename ~64; deduped adds hold without writing and sit low |
| 1, compaction locked | ≈ 50-250 ms | the lock holds only re-read, byte-compare and two renames (§4 change); 187.7-222.7 ms pre-change |
| 2, mix, ~2.0-2.2 MB | hold p50 ≈ 15 ms, p99 ≈ 30 ms, max ≈ 60-120 ms | B's 14.9 / 22.8 / 25.7 ms; the file grows ~0.2 MB by 531 small rows; max covers the first post-compaction parse and garbage collection over 1,692 calls |
Langston's linear estimate (p99 ≈ 170 ms at 43× my fixture's size) is a pre-compaction figure: it is phase 0's, and my 85 ms p50 / 200-300 ms max sits beside it.

**WHAT A FAIL MEANS, decided now (Gate D condition 4(ii)).**
- **Phase 2 p99 ≥ 50 ms, phase 2 max ≥ 250 ms, compaction locked ≥ 1,000 ms, or any call threw: a B3 BLOCKER.** The Jan 7 deploy does not go. I post the full distribution and the timing lines, and the batch returns to Step 9 with Langston. A near miss is a fail; there is no "close enough".
- **Phase 0 is ungated:** a high figure there is the backlog compaction exists to remove, and it lasts at most ~5 minutes after the deploy. **But a phase-0 hold p50 above 170 ms (twice the prediction), or any phase-0 hold of 1,000 ms or more (Langston, Gate D ruling 1587220474692108500 addition 2: in those ~5 real minutes the engine has concurrent writers and the lock gives up at 5,000 ms), blocks until it is explained at the code,** because it would mean B1/B2 do not remove the read and stringify costs as designed, even if compaction hides it. Explained and harmless needs Langston's ruling.
- **One run.** It is rerun only if the run itself was invalid (a floor or sha refusal, or a crash before the verdict), never because a number was bad.
Limit, printed on every result: a quiet separate process with sequential calls bounds the write, not the engine's hold (§7(iii)).

## 3b. Pre-deploy items 2 and 4 (design §10) — tests, each shown failing under a mutation

- **Item 2, P-2 through the new index** (`system-alerts-archive-store.test.ts`): the earlier P-2 cases write the archive by hand with no index, so they reach it by a full scan. Two new cases run a real `compactAlertStore` (moves the row, builds the index), then `addAlert(..., one_shot: true)`: the archived row suppresses re-creation from an INDEX HIT with no full or tail scan; its twin (a key the index does not hold) is a measured absence and writes a new row. Mutation: index never consulted (`if (false)` at the valid-index branch of `lookupArchive`) ⇒ both fail. 14/14 pass unmutated.
- **Item 4, the oversize alarm** (`system-alerts-compaction-alarms.test.ts`): the existing case raises it on rows (2,501). New case: 5 live rows over 4,000,000 B ⇒ raised on BYTES alone (`liveRows` < 2,500). Mutation: byte arm deleted from `system-alerts.ts` (`oversize = liveRows > MAX_ROWS`) ⇒ it fails. 12/12 pass unmutated.

## 3c. (b′) — the burst threshold and the non-occurrence branch, written before the Step 4 dispatch (design §10 (b′))

**Measured** (`scripts/analysis/alert-store-burst-baseline.py`, run on staging 2026-12-28 ~17:10Z, first day 2026-11-30, whole live file: 6,744 ids, 16,084 stamped writes; no archive exists before B3). For each weekday's US-open hour [14:30, 15:30)Z, alert-store writes per minute on the **visible axis**: one per `created_at`, one per distinct `fired_at` instant, one per `resolved_at`, one per `acknowledged_at` that differs from its `resolved_at` (a resolve stamps both from one `now`; checked on today's burst rows, equal to the ms).
- **Peak minute per hour, 21 hours:** 1 ×7, 2 ×10, 3 ×1 — then **39, 61, 136**. No hour peaks between 4 and 38.
- The three bursts are engine writes in one alert family, `no-trigger-vts-*`: 11-30 14:45 (61) and 12-28 14:47 (39) are self-clears by `vts-exit-monitor` at the open; 12-25 14:56 (136) is a mint wave.
- **Burst hours: 3 of 21 (14 %).**
- ⚠️ **The visible axis under-counts the timing file:** re-surfaces, metadata merges and no-op holds write without a stamp. So the timing file's per-minute counts are at least the visible ones, not equal to them.

**THE THRESHOLD.** A burst is **a minute with ≥ 10 landed writes** (`held`, `wrote=true`), summed over roles, in `alert-timing-read.py bursts` for the hour. 10 sits above every ordinary-hour peak (≤ 3) by more than 3× and below every measured burst (≥ 39) by ~4×. Because landed ≥ visible, any minute that would read ≥ 10 visibly also reads ≥ 10 in the timing file. The reverse need not hold: an ordinary minute could reach 10 landed on unstamped writes. ⇒ **beside the timing read, CC-C runs `alert-store-burst-baseline.py` with that day as its first day and reports the hour's visible peak minute; a timing-file burst whose visible peak is < 10 is reported as such** (it still grades, since it is a real burst at the lock).

**PASS / FAIL** (unchanged from the design): over every burst minute in the hour, **PASS = no write lost to a lock timeout** (no `refused` line whose `wait_ms` sits at the ~5,000 ms ceiling). **FAIL = any such refusal.** A `refused` line far below the ceiling is a different fault: it is reported by itself and neither passes nor fails (b′).

**NON-OCCURRENCE** (the likely case: 18 of 21 measured hours had no burst). If the Jan 7 14:30–15:30Z hour has no minute ≥ 10 landed, (b′) is **neither met nor failed**. The pre-deploy replay (§3) stands in, the bar fix proceeds, and (b′) continues alongside: **CC-C reads each following weekday's 14:30–15:30Z hour with the same command, and the first hour that holds a burst grades it.** If 10 weekday hours pass without one, (b′) is reported `ungraded — no burst in 10 sessions`, with the 10 per-hour peaks, and the replay remains the only evidence of burst behaviour.

**Not established:** the visible-to-landed ratio in an ordinary minute (no timing file exists before deploy). And whether `no-trigger-vts-*` stays the burst family after B3; the threshold does not depend on which family it is.

## 3d. Deploy steps — PM's two questions (`1587149771607511172`, 16:46Z Dec 28), answered before the Step 4 dispatch

**(1) How the first compaction runs on Jan 7: nothing has to force it.** At the ref (`server/scripts/staging-liveness-watchdog.mjs`): `compactionDecision` (`:412-418`) runs compaction unless the minute is in a quiet window (`COMPACT_QUIET_UTC_MINUTES` `:410`, 02:00-03:15Z and 14:30-21:00Z), the last launch is under 24 h old (`COMPACT_MIN_GAP_MS` `:406`), or the run's checks took over 45 s (`:408`). The last launch is read from `COMPACT_LAUNCH_FILE` (`:404`, default `/home/deploy/.dawntrader-watchdog-state.json.compact-launch.json`); a missing file is "never run" (`readLastCompactLaunchMs`, `:421-426`, ENOENT is silent). Measured on staging 2026-12-28 ~17:25Z:
- the launch file does not exist (`ls -l /home/deploy/.dawntrader-watchdog-state.json*` lists only the state file, 198 B);
- `dawntrader-watchdog.service` runs the repo file in place (`ExecStart=/usr/bin/node /home/deploy/dawntrader/server/scripts/staging-liveness-watchdog.mjs`, `TimeoutStartSec=180`), so `dt-deploy`'s reset is the install; its timer fires every 5 min (`OnUnitActiveSec=5min`);
- the compaction child's launcher exists (`/home/deploy/dawntrader/node_modules/tsx/dist/cli.mjs`, 120,402 B);
- the watchdog's own run time, 2,216 runs Dec 21-28 from the journal's Starting/Finished pairs (second resolution): p50 0 s, p99 1 s, max 8 s (Dec 28 14:47:55Z, the drill freeze), 0 over the 45 s limit.

⇒ **A deploy at or after Jan 7 08:00Z is followed within one timer period (≤ 5 min) by the first compaction.** The watchdog writes the launch file before the child starts (`:438`), so the next one is ≥ 24 h later and outside the quiet windows unless the deploy lands in one. **Deadline: the deploy must land by about 14:20Z**; after 14:30Z the first compaction waits for 21:00Z and the bar fix with it (design §10). **Leg (c) is read from the watchdog's own line:** `journalctl -u dawntrader-watchdog.service --since '<deploy>' | grep 'compact:'` prints `moved=… live=… rows/… B locked=<ms> ms oversize=…` (`:446-447`); PASS = `locked` < 1,000 ms, on the post-§4-change code. **Fallback only** (a `compact: FAILED` line, or no `compact:` line by deploy + 15 min): `npm run system-alerts -- compact --by alert-store-compactor` by hand, as `deploy`, after reading why. It writes no launch file, so the watchdog runs once more on its next eligible tick; the single-flight lock makes a collision exit 3 (`:449`), not a double compaction.

**(2) The Jan 6 re-pricing fits, with room to spare.** It is amendment 6 item 6 of the ATR prediction: `S_n`, the leave-one-out ratio population, its median, the item-2 cut and the per-name bootstrap, priced on the 21 days ending with the Jan 6 session, once NEW's k read (Jan 7 03:20-08:00Z) is in. Script `scripts/analysis/atr-prediction-reprice.py` (dt-sql read only). **Measured 2026-12-28 on staging, window [Dec 8, Dec 29), ten stand-in k values: sql 0.4 s, bootstrap 0.5 s, total 0.9 s.** Controls against Langston's 16:05Z read of the same population: ratio n = 117 (his 117), maker median 0.968 n = 55 (his 0.968, 55), taker 0.992 n = 62 (his 0.992, 62), p10/p90 0.470/2.183 (his 0.472/2.190, a percentile-method difference), cut 1.236 (amendment 6: "1.24 today"), P(PASS | works) ≈ 0.81 (his 0.815). ⇒ the re-pricing is minutes of work once k arrives at ~08:00Z, against a 21:00Z bar-fix floor; the one dependency is NEW's read finishing.

## 4. Findings

### F-1 — the AMR transition alert has never been able to fire
`amr-weather-report.ts:474-480` calls `addAlert({ title, body, severity, dedupe_key, metadata } as never)` — no `triggers_at` and no `category`. `addAlert` reads `opts.triggers_at.toISOString()` (`system-alerts.ts:784`; corrected from `:775`, which is inside the `AddAlertOptions` doc comment — Langston Gate D condition 2), which throws on `undefined`, and the `.catch(() => {})` at `:480` swallows it. The `as never` cast is what hid the missing fields from the type check. History: introduced in `0e62ad97f` (2026-06-11, "B-5 chunks 3+3b+5b (LOCAL): amr-weather-report aggregator …"), cast present from that commit. Population check: 0 rows with `amr_transition_` in the live alerts file (6,701 keyed rows). Not live today: the branch runs only when the AMR flag is `active`, and both classes are `shadow` (`#600`). So it costs nothing now and would page nothing the day the AMR is switched on.
DISPOSITION: added to `#600`'s before-the-flip fence — same file, same fence; recorded on `#600` at `130259a35`. `#600`'s placed home is plan row 124a, `B-AMR-INPUT-INTEGRITY-ARC`, **owner CC-C** (`SPRINT_TO_LIVE_PLAN.md:485`; corrected by NEW Claude, 1587146064903802883 — I had written CC-B), and it must land before any AMR flip.
