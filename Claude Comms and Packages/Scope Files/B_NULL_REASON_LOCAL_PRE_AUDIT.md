# B-NULL-REASON-LOCAL — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture
Plan: `SPRINT_TO_LIVE_PLAN` row **52a** · Issue `#1178` · Owner: CC-B (NEW Claude) · Reviewer: Langston
Scope: `B_NULL_REASON_LOCAL_SCOPE.md` r0.3 (Step 1 PROCEED `1586382389444354140`, FINDING-1..3 and Q-1..Q-3 folded at `67ff9e167`)
Status: **r0.2 — Step 2, OFFLINE (fresh-reader r1 claim-only and r2 object round folded)** (PM `1586356940131274823`: Steps 1 and 2 only, no code, no staging reads). Staging reads are listed as OWED in §7 with what each waits for. The `DEPLOY_WINDOWS.jsonl` open row (Langston FINDING-2, gates Step 2) is filed after PM's release-done post (KD-273: no new open rows until then), in a follow-up Step-2 commit.
Read at: `origin/migration/aws-supabase` @ `67ff9e167` (every `path:line` below is at that ref; `vts-runner.ts`, `signal-orchestrator.ts`, `active-funnel-tracker.ts` and the tracker are byte-identical to Langston's graded ref `0aac0aa10`, his `cmp`).

---

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | Scope r0: "14 null returns after `:2298`, 12 set a reason" | **15, 13 set a reason** (`:2463`, `:2732` set none) | October's figures carried over; re-enumerated (scope r0.1, Langston confirmed line for line) |
| 2 | Scope r0: "166 call sites" (October), r0.1: "175" | **152 `setNullReason` calls** (153 word-bounded matches, one a comment at `strategies/orb.ts:6`) | 175 counted `resetNullReason(` as a substring (scope r0.2, Langston confirmed) |
| 3 | Scope r0: "a token recorded at each reset and set" | **a token bound to the writer's execution context** | Langston FINDING-1: 15 request-driven detect calls write without ever resetting, so a reset-stamped token reads zero by construction against them |
| 4 | Scope r0.2: "four files" changed | **five places**: the four files plus `vts-runner.ts:3262` (a comment) | Langston FINDING-3, folded into OBJ-1 |
| 5 | Scope §1a: "a possible second crypto VTS cycle (inferred, not observed)" | **the code admits it**: the first cycle runs with no in-flight guard (§5 A6) | read at the ref; still not observed running |

## 1. The six sources — which I read

| # | source | read? |
|---|---|---|
| 1 | the code at the ref | ✅ — tracker, the three readers, every writer group, the counter surface, both fences, the boot smoke test |
| 2 | runtime logs and database | ❌ **OWED** (§7) — PM: no staging reads in Steps 1-2 |
| 3 | `SYSTEM_IMPACT_MAP.md` | ✅ `:1928` (tracker), `:4125` (the active-path read, B-FILTER-DIAG-STANDARDIZE), `:1908` (per-lane aggregates), `:2406` (signal-eval archiver) |
| 4 | `SYSTEM_MANUAL.md` | ✅ `:13957-13967` (the decline taxonomy and its invariant) |
| 5 | batch reports and the ledger | ✅ `RUNNING_ISSUES` `#1178` `:11272`, `#395` `:3168`, `#102` `:945`, `#220` `:2994`; `B_FILTER_DIAG_STANDARDIZE_*` via history; `BATCH_CATALOG`/`PHASE_HISTORY` (no Batch 31 entry) |
| 6 | `bridge/canonical/` | ✅ `git grep -il "null.reason"` → no coverage (scope §3) |

## 2. AUDIT

### A1. The tracker — one slot, three functions, no context
`server/utils/null-reason-tracker.ts:7-19`: `let _currentNullReason = 'unknown'`; `setNullReason` assigns, `getNullReason` returns, `resetNullReason` assigns `'unknown'`. Header `:1-6` (four claims, all inexact today: "safe ONLY because the VTS evaluation pipeline is strictly serial", "for-of loops with awaited generatePhase10Signal calls", "If … concurrent (Promise.all, worker threads)", "Safe in single-threaded Node.js — reset before each detect call, read after null return"). Introduced `bd5b2ccf3` (2026-03-26), the only commit on the file (`history.mjs`: 1 commit, unattributed).
**Consumers of the module (code search, §8):** 14 files reference `setNullReason`, 9 reference each of `getNullReason`/`resetNullReason` (imports included). Readers outside tests: `vts-runner.ts` (1 read, `:6122`), `signal-orchestrator.ts` (18), `xstock_spot/eval-cycle.ts` (1), `server/index.ts` (boot smoke test), `server/scripts/w20c/real-deps.ts` (replay harness, separate process).

### A2. Writers and the contexts they run in — entry points enumerated first (§9.5(a-ii))
Every detector call site outside tests, grouped by what drives it (helper census, re-derived on the four load-bearing rows; `routes.ts:566-569` mounts the routes):

| # | call sites | driver | resets / reads? | live per code |
|---|---|---|---|---|
| a | `vts-runner.ts:1932` → `callStrategyDetect` (`:1527`, 18 detect lines `:1564-1616`) | crypto VTS cycle: boot (`index.ts:440` → `boot_orchestrator.ts:110/126`), interval `vts-runner.ts:6485-6513`, `routes/vts.ts:539/655/823` | yes `:6108`/`:6122` (**the await-spanning read**) | live |
| b | `eval-cycle.ts:614` → `callStrategyDetect` | xStock scanner on the central clock (`index.ts:1049` → `scanner.ts:235`) | yes `:606`/`:655`, synchronous | live |
| c | `signal-orchestrator.ts:3197-3707` (8 quant, 9 pattern, ORB) | `setInterval` `:504` + first call `:500` | yes, 18 pairs, synchronous | live while an engine runs |
| d | `routes.ts:10823-10847` (9) | `POST /reb-2-12F/strategy-health` (`:10708`) | **neither** | live (authenticated) |
| e | `routes.ts:14741-14743` (3) | `POST /strategies/test` (`:14671`) | **neither** | live |
| f | `active-scan-diagnostic.ts:464-466` (3) | `GET /active-engine/diagnostics/scan` (`routes.ts:13297`, admin/owner; 45 s cache) | **neither** | live |
| g | `stage-b-validator.ts:293-350` (8) | `POST /strategies/validate-stageb` (`routes.ts:14818`) | **neither** | live |
| h | `strategy-validator.ts:248/297/346/384` | `POST /strategies/validate` (`routes.ts:14772`) | **neither** | live |
| i | `historic-signal-generator.ts:291-295` | `POST /backfill/signals` (`routes.ts:17966`) | **neither** | live |
| j | `scripts/w20c/real-deps.ts:131` | replay harness (`vitest.w20c.config.ts`) | yes | not in the server |

Outside the server: `scripts/analysis/silent-strategy-adaptive-flow-pattern-replay.mjs:54,113-115` resets, detects and reads in its own process (offline analysis; not a writer into the server's slot). Plus `vts-runner.ts`'s own direct writes: `:1587` inside the shared `callStrategyDetect` (`:1527`, so it also runs for the xStock lane and the replay harness), and `:1661`, `:2034-2541` inside `generatePhase10Signal` and the boot smoke test (`index.ts:36`).
**What this means for the instrument (Q-3, Langston's sensitivity point):** rows d-i are live and write the slot with no reset and no read. Any of them running while the crypto VTS is inside its await can leave its reason for the VTS to read. **Whether they are actually called on staging, and how often, is OWED (O-2)** — they are request-driven (operator pages and admin tools), so their rate is the instrument's sensitivity to this class. Rows b and c run on their own clocks and leave their last reason in the slot after a synchronous read; they are the other writer class.

### A3. The crypto VTS read and where the reason goes
`vts-runner.ts:6108` reset → `:6111` `await generatePhase10Signal(…)` → `:6122` `getNullReason()`. Exactly one reset and one read in the file (Langston). The reason feeds `classifyVtsNullReason` (`:1004`), the archived reject record (`:6138-6147`, `rejectStage`/`reason`), and the counters on both branches — post-signal rejections `:6156-6182`, true strategy nulls `:6183-6207`. A crossed reason can also flip which branch runs (round-3 reader), so it can move counts between "rejected" and "nulls". It changes no trade, gate or ranking: every use after `:6122` is a counter or an archive write.

### A4. The counter surface — in memory, rolling 24 hours
`vtsEvalCounters` is built per cycle (`vts-runner.ts:5681`, `nullReasonDetail` `:5716`), pushed to `vtsEvalHistory`, and rolled up by `getVTSEvalRolling24h()` (`:452-598`, prunes to 24 h at `:452-455`); the server reads it at `routes/vts.ts:1499-1502` (roll-up plus `getLastVTSCycleSnapshot`, `:604`) for the VTS Filter Diagnostics payload. **Each cycle's snapshot is ALSO written to disk**, one JSON array per UTC day at `logs/vts_eval_history/<date>.json` (`persistVtsEvalSnapshot` `:425-442`, called at `:6421`; Batch 22 HF7), and yesterday's and today's files are reloaded on start (`hydrateVtsEvalHistory` `:393-423`, run at `:450`). The folder is managed by the disk-file tiering job (`data-archive/disk-file-tiering.ts:53`, hot days from `data_lifecycle.disk_file_hot_days`), so day files outlive the 24 h view. **So a counter field added to the snapshot is carried per cycle and per day with no new record** — the 7-day window is read from the day files (P4). The folder has no per-folder key (`disk-file-tiering.ts:53`), so the global `disk_file_hot_days` applies, seeded at 35 (`drizzle/migrations/2026-11-04-b-disk-file-tiering.sql:43`), and a file moves only when its name-day is older than that (`:85-90`): a 7-day window plus one extension stays on disk unless the live value differs (O-4 confirms it). **The record is not loss-proof:** an unparseable day file is restarted from `[]` and overwritten (`:433-438`), the write is not atomic, a persist failure only warns (`:440`), and a cycle that throws before `:6421` saves nothing. So the denominator `nullReasonReads` is read from the same files as the count: a lost snapshot loses both together, and a low read count is caught by OBJ-3's floor rather than read as a quiet week.

### A5. The existing capability check — async context storage
Two uses in the repo, neither in the running server: `server/scripts/w20c/throwing-db.ts:7-21` (carries a replay row id into promises and timers, test harness) and `scripts/analysis/row124b-loop-time-probe.mjs:49,63` (a timing probe). **Nothing in the server runtime uses it today**, so the instrument introduces the first server use. Node's built-in `node:async_hooks` module, no new dependency.

### A6. Concurrency the code admits (out-of-scope findings, §6)
- **Crypto VTS:** `startAutonomousSimulation` (`vts-runner.ts:6451`) checks only `isAutonomousRunning`, which is set after the awaited first cycle (`:6477` → `:6483`); the first cycle neither checks nor sets `vtsCycleInFlight` (only interval ticks do, `:6495-6511`). Two start calls while stopped can run two first cycles at once, and each then creates an interval; the second overwrites `autonomousLoopInterval` (`:6485`), so the first interval is orphaned from `stop` (the shared `vtsCycleInFlight` still keeps their ticks from overlapping each other). Start callers: boot (`boot_orchestrator.ts:110,126`), `routes/vts.ts:543`, and `vts-runner.ts:6669`. Provenance: the ordering is `763da50c1` (2026-04-07, *"Fix 16: VTS boot circular dependency + autonomous flag timing"*); the tick guard is "ITEM-4 O1" (2026-06-09). Not in the ledger (searched `RUNNING_ISSUES`, SIM, System Manual for `Fix 16B`, `vtsCycleInFlight`, overlap).
- **Signal orchestrator:** `evaluateMarket` checks only `isRunning` (`signal-orchestrator.ts:2317-2320`); the interval at `:504` awaits nothing across ticks, so a tick longer than the interval can overlap the next. Not in the ledger.
For this batch: a second evaluation context of either kind is caught by the instrument as foreign (correct — its writes are crossed). Neither changes the plan.

### A7. Async-context inheritance — the instrument's blind spot
A context entered around `:6111` is inherited by anything scheduled from inside it. Inside `generatePhase10Signal` the helper found fire-and-forget work (`emitAblationRecord` `:3138`, `recordCorrelationSkip` `:2988-3024`, `logSkippedSignal` `:2033+`, `archiveSignalEval` `:3174`) and two lazily started permanent intervals (`module-constants-service.ts:552`, `price-cache.ts:288-298`) that would carry the VTS context for the process lifetime if first started inside it. **None reaches a detector or `setNullReason`** (text filter plus a spot check of each callee — not a full transitive trace). So no current path makes a foreign write look like the VTS's own. The residual is stated, not closed: a future change that starts detector-reaching work from inside the VTS evaluation would be invisible to the instrument. P2 records this in the tracker's comment.

### A8. The two fences the change must keep green
- **Orchestrator wiring fence** (`server/tests/unit/b-filter-diag-standardize-wiring-fence.test.ts:59-60`) counts `resetNullReason()` and `recordActiveStrategyNull(` **as text across the whole file, comments included**, and asserts they are equal. OBJ-1's new comment at `signal-orchestrator.ts:31` must therefore contain **neither the literal `resetNullReason()` nor `recordActiveStrategyNull(`** (both are counted as text, `:59-60`; today 18 and 18).
- **Import-hygiene fence** (`b79-0n-hygiene-null-reason-import-hygiene.test.ts`) asserts that a file with a code reference to `setNullReason`/`getNullReason`/`resetNullReason` imports it (`HELPER_NAMES`, `:34`); it strips comments first. **It does not cover the two new exports**; tsc does.
- **DI-carry fence** (`b-vts-crypto-di-carry.test.ts:55`) requires `generatePhase10Signal(pair.symbol, … pairPropagatedDbs, pair.di)` **on one line**. P3's wrapper must leave that call text on a single line.
- **Trade-record joinability fence** (`b-trade-record-joinability.test.ts:136-144`) slices `generatePhase10Signal` from `gate: 'admitted',` to the first `},` and requires `signalId: tradeId,` inside it. **The `vts-runner.ts:3262` comment sits inside that slice**, so its rewrite must not contain `},`. The same comment also cites `:2565` and `:2727` (`:2727` is now a `console.error(`); OBJ-1 replaces all three line cites with names. That comment belongs to row 114 (`B-TRADE-RECORD-JOINABILITY`, mine, parked, in §6's overlap).
- **Boot smoke test** (`server/index.ts:33-46`): set → get → reset → exit on mismatch. The tracker's existing three signatures stay unchanged, so it still passes.

### A9. Governance documents that are stale on this point (Step 10)
- SIM `:1928` "Blast radius: LOW (diagnostic only)" — the VTS reason also feeds the archived reject stage (A3).
- SIM `:4126` (B-FILTER-DIAG-STANDARDIZE) — *"If active evaluation is ever parallelised, this read AND the VTS's read at `vts-runner.ts:4863` both silently mis-attribute"*: the VTS read already spans an await, and `:4863` is now `:6122`. Same wrong fact as comment (2). Its neighbour `:4125` also points at a stale `SIM:1434` (the tracker row is now `:1928`).
- System Manual `:13957-13967` — states the invariant correctly, silent that the crypto VTS read breaks it.

## 3. PLAN — each item points at its finding

| # | item | from | files |
|---|---|---|---|
| **P1** | **OBJ-1 comments.** Rewrite tracker header `:1-6`, `active-funnel-tracker.ts:415-421`, `signal-orchestrator.ts:31`, and the `vts-runner.ts:3259-3265` comment (all three of its line cites, by name; no `},` in it, A8) to say: safe only when no `await` lies between reset and read; the crypto VTS read is the known exception, measured by this batch (`#1178`), fixed by `B-NULL-REASON-RETURN-VALUE`; reads cited by function name, not line number. **The orchestrator comment must not contain the literal `resetNullReason()`** (A8). | A1, A9, scope FINDING-3 | 4 files, comment lines only |
| **P2** | **Tracker: record the writer's context.** Add a module-level `AsyncLocalStorage<symbol>`; `setNullReason` stores the current store value (or `undefined`) beside the reason; `resetNullReason` stores the same. **The VTS's reset moves INSIDE the context** (P3), so a decline that sets no reason (`:2463`, `:2732`, `callStrategyDetect`'s default at `:1619`, or any detector null with no `set`) reads back `unknown` written by the VTS's own token — **not crossed**. Without this, the reset at `:6108` (outside the context) would leave `undefined` as the last writer and every silent decline would count as crossed (round-2 reader). New exports: `runWithNullReasonContext(token, fn)` (enter the context) and `readNullReasonWithProvenance(token)` → `{ reason, crossed }`, where `crossed` is true when the last write's context is not `token`. The three existing signatures and behaviour are unchanged (A8). The header gains the inheritance limit (A7). | A1, A5, A7 | `null-reason-tracker.ts` |
| **P3** | **The crypto VTS read.** At `:6108-6122`: create one token per evaluation; inside `runWithNullReasonContext(token, …)` call `resetNullReason()` then `generatePhase10Signal` (the call's text stays on one line, A8 DI-carry fence); read with `readNullReasonWithProvenance(token)`; the `reason` it returns is exactly what `getNullReason()` returns today, so every downstream use (A3) is unchanged. On `crossed`: increment `vtsEvalCounters.nullReasonCrossed`, and log one line `[B-NULL-REASON-LOCAL][CROSSED]` with symbol, strategy, the reason read, and the writer context if one was set. Also count every read in `vtsEvalCounters.nullReasonReads` (the denominator, Langston Q-2). | A3, A4, scope OBJ-2 | `vts-runner.ts`, `virtual-trade.interface.ts` (two optional counter fields), the per-cycle initializer (`:5681`, zeros) and the 24 h roll-up (initial object `:460-496` and the summing loop `:498-594`, with `?? 0` because snapshots already on disk lack the fields) |
| **P4** | **The 7-day window is read from the existing day files** (A4): the two new fields ride every per-cycle snapshot into `logs/vts_eval_history/<date>.json`, so Step 7 sums `nullReasonReads` and `nullReasonCrossed` over the seven day files. No new log line or table. Whether the tiering job moves any of those seven files out of the hot folder before the window ends is OWED (O-4); if it does, Step 7 reads each day file before it moves. | A4 | none beyond P3 |
| **P5** | **Tests (OBJ-2(a)).** Unit tests on the tracker: (i) **no-reset foreign writer** sets the slot during an awaited call inside the context → `crossed` true (positive control, Langston FINDING-1); (ii) resetting foreign writer → `crossed` true; (iii) same-context writes only → `crossed` false (negative control); (iv) the VTS's own detector write after a foreign write → `crossed` false (the last write wins, which is the value read); **(vi) reset inside the context and no write at all → reason `unknown`, `crossed` false (the silent-decline case, round-2 reader)**; (v) the three legacy functions behave exactly as before; (vii) the roll-up sums the two fields and treats a snapshot without them as 0. Both fences in A8 run unchanged. | A7, A8 | new `server/tests/unit/b-null-reason-local-crossed.test.ts` |
| **P6** | **Filter Diagnostics visibility.** `routes/vts.ts:1499-1500` already returns the roll-up; the two new optional fields ride it. No UI change (the main Dashboard and AI pages are off-limits; the VTS Filter Diagnostics panel shows unknown fields only if wired — **not wired here**; Step 7 reads the API payload and the log). | A4 | none beyond P3 |
| **P7** | **Window row** in `DEPLOY_WINDOWS.jsonl`: `open`, `review_by` set, `until_event` = the build that serves 52a plus 7 days, extend once if the read count is below the floor set from O-1. Filed after PM's release-done post (KD-273). | scope FINDING-2, OBJ-3 | `1-system-manual/DEPLOY_WINDOWS.jsonl` |

**The OBJ-3 read-count floor** is set here once O-1 is known: half the measured daily crypto VTS read count × 7. Recorded in this file before the window opens.

## 4. What does NOT change (fence for Step 4)
No trade, gate, threshold, ranking, sizing or reason value changes. The orchestrator's and xStock's reads, the request-driven writers, and the tracker's three existing functions keep their behaviour. No database change, no migration, no new setting.

## 5. Calibration-epoch declaration
Not a row carrying the KD-207 r4 per-item rule. **outcome-neutral**: no stream's outcomes, fills or labels change; the reason value read is unchanged by construction (P3).

## 6. Out-of-scope findings — dispositions (§9.4)

**F-A — two crypto VTS first cycles can run at once (A6).** Symptom-level, read in code, not observed. **DISPOSITION: decision required — ask PM to slot an investigation on Kyle's list** (Kyle 2026-10-19: no new batch without his agreement). Not folded here: this batch measures crossed reasons and does not change VTS control flow.
**F-B — the signal orchestrator has no per-tick in-flight guard (A6).** Symptom-level, read in code; whether ticks ever overlap is unmeasured, and whether an overlap could double an open is not traced. **DISPOSITION: decision required — same ask to PM**, flagged as the more consequential of the two because it is the active paper path.
**F-C — SIM `:4126` repeats the wrong safety fact (A9).** **DISPOSITION: folded into this batch** (Step 10 SIM update).

## 7. OWED (staging reads, each waits for PM clearance after the release)

| # | read | why | waits for |
|---|---|---|---|
| O-1 | crypto VTS reads per day at `:6122` (from the 24 h roll-up's null totals on the VTS Filter Diagnostics payload, via `dt-api`) | sets the OBJ-3 read-count floor | PM clearance after release-done |
| O-2 | how often routes d-i are called (access log lines for those paths, `tail -c`, nice/ionice) | the instrument's sensitivity to the no-reset writer class (Q-3) | same |
| O-3 | the build staging serves, and which build will carry 52a | the window's `until_event` | release-done + KD-185 order |
| O-4 | the live `data_lifecycle.disk_file_hot_days` (seeded 35; no per-folder key) and the day files present in `logs/vts_eval_history/` | whether the seven day files stay readable through the window (P4) | same |

## 8. AUDIT AIDS RUN

Ref for every run: working tree at `67ff9e167813577a834367a5d0d008ef0f4ac196` (`git rev-parse HEAD`, tree clean apart from the untracked `.claude/launch.json`, which no aid reads).
- **Code search** — `node scripts/crew-tooling/code-refs.mjs setNullReason --file server/utils/null-reason-tracker.ts` (and the same for `getNullReason`, `resetNullReason`). Header: `tool code-refs.mjs 1.0, ts 5.6.3, program_files 1513`. Results: `setNullReason` 166 refs in 14 files (strategies 96, `strategy-engine.ts` 47, `vts-runner.ts` 20, `index.ts` 2, tracker 1); `getNullReason` 37 refs in 9 files; `resetNullReason` 37 in 9. Every reader file followed into A1; every writer file into A2. Test files: not relevant to runtime contexts (they run in their own process).
- **Census** — `node scripts/crew-tooling/census.mjs --symbol setNullReason --file server/utils/null-reason-tracker.ts`. Header, as printed: `CENSUS setNullReason at 67ff9e167 (working tree)`. Result: 165 uses in 14 files, all 14 reached (through `index.ts:995`'s dynamic import of `vts-runner.ts`), **entry points touching the target: 0**. The zero is because detectors are reached through callers, not scheduled directly — the entry-point enumeration in A2 was done by reading those callers, not from this run. Quoted "cannot see": *raw SQL strings; string-keyed access; dynamic import with a computed path; JavaScript anywhere (scripts/ holds most of it); TypeScript outside both tsconfig includes; routes reached by HTTP string; systemd units and cron on a host; entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers).* ⚠️ The census does not state that it excludes `scripts/`; it does (written here per the skill).
- **History** — `node scripts/crew-tooling/history.mjs <path> --ref origin/migration/aws-supabase` on the four changed files: tracker 1 commit (unattributed `bd5b2ccf3`), cited by `#395` and `#1178`; `active-funnel-tracker.ts` 13 commits, 9 batches, cited by `#682`, `#921`, `#1178`, `#1278`; `vts-runner.ts` 332 commits, 92 batches; `signal-orchestrator.ts` 230 commits, 72 batches. Quoted "not covered": *batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path; phase-scoped sub-batch ids.* Followed: the `B-FILTER-DIAG-STANDARDIZE` documents (source of comments 2 and 3) and the four issues above.
- **Blind-spot lines:**
  1. *Two value lists agreeing* — N/A: no enum or literal list changes; the two new counter fields are additive.
  2. *Literal copies of a list* — compared by hand: the orchestrator fence's textual `resetNullReason()` count (A8) is a literal copy of the call list; P1 keeps the literal out of the comment.
  3. *Properties and fields* — `vtsEvalCounters.nullReasonReads`/`nullReasonCrossed` and the `VTSEvalSnapshot` interface: checked by hand that the roll-up (`:470-598`) sums named fields explicitly, so P3 adds both there too.
  4. *Sibling producers of one label or panel* — the VTS Filter Diagnostics payload has one producer (`routes/vts.ts:1499`); the xStock and active funnels are separate and untouched.
  5. *What a site means* — the denominator counts reads at `:6122` (every null result), not evaluations; stated in P3 and OBJ-3.
  6. *Error paths* — P3's read sits inside the existing `if (!result)` branch; a throw inside `generatePhase10Signal` leaves the existing catch path unchanged and counts no read.
  7. *A library's own behaviour* — `AsyncLocalStorage` propagation across `await` and into timers is Node's documented behaviour (A7 relies on it); the positive control in P5 exercises the await case directly.
  8. *Files outside the TypeScript programs* — `scripts/` searched with `git grep` for the three functions: one hit, `scripts/analysis/silent-strategy-adaptive-flow-pattern-replay.mjs` (its own process; A2), plus two prose mentions in `scripts/inventory/items_v3.json`. (The round-1 reader found the `.mjs` after my first search wrongly reported none.)

## 9. Fresh-reader record
- REVIEWER r1: claim-only (C1 the read changes no decision; C2 nothing scheduled inside the evaluation reaches a detector; C3 the no-reset writers and the writer list; C4 the fences that pin comment text; C5 counters in memory only; C6 the two concurrency gaps) · what other states are consistent · **2 hits, both re-derived at the ref (`cb6bada35`):** (a) C5 WRONG — per-cycle snapshots are persisted to day files and reloaded (A4 and P4 rewritten; the planned log line dropped); (b) C4 incomplete — the joinability fence slices across the `:3262` comment (A8 added), and that comment's other two cites are stale too (P1 widened). Also folded: the `scripts/analysis` `.mjs` writer my `scripts/` search missed (A2, blind-spot 8). C1, C2, C3 first half and C6 corroborated, with the reader's limits stated (text search, not a transitive trace) — not cited as support.
- REVIEWER r2: object (this document r0.1, every citation at `cb6bada35`) · what is wrong, stale or missing · **10 hits, all re-derived:** (1) **design** — the reset outside the context would count every silent decline as crossed: the reset moves inside (P2, P3) and P5 gains the no-write case; (2) a fourth fence, DI-carry `:55` (A8, P3); (3) import fence covers only the three old names (A8); (4) orchestrator fence also counts `recordActiveStrategyNull(` (A8); (5) a second `AsyncLocalStorage` use in `scripts/analysis` (A5); (6) `:1587` is in `callStrategyDetect`, not `generatePhase10Signal` (A2); (7) tiering answered from code, global key 35 days (A4, O-4); (8) the day files are not loss-proof (A4, OBJ-3 floor carries it); (9) F-A orphaned interval and the third start caller (A6); (10) SIM line is `:4126`, and `:4125` has a stale `:1434` (A9). Also: roll-up needs explicit edits with `?? 0` (P3, P5). Not checked by r2: the §8 tool outputs, A2 row f gating.
- Loop: r2 was the object round. A third round reads r0.2 before dispatch.

## Plain-language summary

The audit confirmed the plan with two adjustments. First, the counter has to remember which part of the system wrote the note, not just when it was last cleared, because several operator tools write it without ever clearing it. The counter now tags each write with who made it. Second, the VTS already saves its per-cycle figures to a file for each day, so the two new numbers ride along in those files and a full week can be added up without building anything new. Nothing about trading changes: the VTS records exactly the same reason as today, plus a tally of how often that reason came from somewhere else. Two things turned up outside this batch: the crypto VTS can, in principle, start two of its first cycles at once, and the signal orchestrator has no guard against one evaluation overlapping the next. Both go to PM to put on Kyle's list for a look.
