# B-DB-REACHABILITY-ALERT — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

> **Batch:** B-DB-REACHABILITY-ALERT (`#1217`, `SPRINT_TO_LIVE_PLAN` row 59g4, CC-B pre-sprint list item 2c, started under KD-185).
> **change-class: non_architecture** (unchanged from scope r2).
> **Step:** 2 of 11, **r3** (folds Langston's r2 CHANGES-NEEDED, Discord `1578364915461136538`: blocking B-2 fold cadence, B-3 re-entrancy, amendments (a)-(c) → F-15, F-16, P-4, P-7). r2 folded his r1 CHANGES-NEEDED `1578361182312472627` (B-1, A-1..A-3, N-1..N-3, F-11). Scope r2 approved by Langston (Discord msg `1578333255726538863`). Every code cite is at `origin/migration/aws-supabase` @ `e939087a3` unless stated.
> **Owner:** CC-B (NEW Claude). **Deploy:** none before B-ENTRY-GATE closes (KD-87/KD-185).

---

## 0. PREVIOUSLY STATED vs NOW (read first)

| # | PREVIOUSLY STATED (scope r2) | NOW | REASON |
|---|---|---|---|
| D-1 | `healthMonitor.start()` at `server/index.ts:1609`, inside the 41F-C try/catch at `:1612`; `startProductionDbPoolAlerts` at `:672` (cited at `d6476a9fc`) | `healthMonitor.start()` at `server/index.ts:1650`, try/catch `:1616–1653` (catch `:1653`); `startProductionDbPoolAlerts` at `:742` | Lines moved between `d6476a9fc` and `e939087a3` (other sessions' commits above them); the code at each site is unchanged. |
| D-2 | §1: "1 isolated failure in 24 days" is the false-positive population N must survive | That failure (11-11) is a **pool acquire timeout** (`timeout exceeded when trying to connect`), which this design classifies **inconclusive** — it neither counts nor resets (F-3). Counted-class failures outside 11-16: **0** | Re-reading the error text against pg-pool 3.7.0's two messages for its one `connectionTimeoutMillis` (F-3). It does not change N; it changes what N is defending against. |
| D-3 | OBJ-2 error classes: refused / authentication / TLS / connect timeout / pool acquire timeout / query timeout / other | Adds **terminated** (`Connection terminated unexpectedly` — the server dropped an open connection); **pool acquire timeout moves out of the counted set** to inconclusive | F-3: a dropped connection mid-query is a database-side failure the scope's list had no slot for. An acquire timeout is not proof of either state — during a real outage it is a **secondary symptom** (F-11), so it neither counts nor resets. |
| D-4 | pre-audit r1 F-4: refused → 3rd counted failure at ≈10 s; query timeout bound = client 30 s → ≈40 s | refused **measured +20 s** on 11-16 (04:20:43, 04:20:48, 04:21:03 — out-of-order completion); up-but-hanging server bound = server `statement_timeout` **25 s → ≈35 s**; the 30 s client path only when the server cannot cancel | Langston A-2: `db.ts:53-63` puts `statement_timeout` (25 s) below `query_timeout` (30 s) deliberately. Both numbers stay inside the one-minute bar; no decision changes. |
| D-5 | pre-audit r1 F-3 framing: "an acquire timeout is the pool, not the database" | not orthogonal: **70 of 718** probe failures (9.7 %) in the 11-16 outage were acquire timeouts | F-11 (Langston's measurement, `error__2026-11-17`). The inconclusive rule becomes load-bearing and is fenced (P-7). |

---

## 1. Sources read (the six) and what each answered

| # | source | read | what it answered |
|---|---|---|---|
| 1 | **Code at the ref** | `server/services/health-monitor.ts` (`:179`, `:252–275`, `:289–320`, `:608–640`), `server/db-pool-alerts.ts` (`:31–44`, `:234–300`, `:329–452`, `:538–562`), `server/db.ts` (`:32–130`), `server/db-pool-instrument.ts` (`isAcquireTimeout`), `server/services/system-alerts.ts` (`:120–133`, `:550`, `:577`, `:747`, `:771`, `:807`, `:860`, `:907`), `server/index.ts` (`:736–746`, `:1616–1653`); `node_modules` pg 8.13.1 / pg-pool 3.7.0 error sites | F-1 … F-9 |
| 2 | **Runtime logs + DB** | the 27 rotated `out.log` files + `error.log` on staging (scope §1a census, 11-07 → 12-03); the `system-alerts.jsonl` row `75e114fe` | F-3, F-5, Q1 |
| 3 | **System Impact Map** | §9.6 (`:1032`, the B-DB-POOL-GUARD family) and the `db.ts` row (`:1496`) | F-6; the new key's upstream (health monitor) and downstream (dispatcher, crew hook) are not on the map yet — OBJ-7 adds them |
| 4 | **System Manual** | Chapter 7 §15 (`:7951`), Database row (`:7972`) | The Database row states no paging rule for "not answering" — **a silence, flagged** (governance gap, closed by OBJ-7) |
| 5 | **Ledger** | `RUNNING_ISSUES` `#1217` (`:11520`), `#1239` (B-DB-POOL-GUARD), `#1260` (2d); `BATCH_CATALOG` B-DB-POOL-GUARD; `B_DB_POOL_GUARD` completion record | No prior decision that the database should *not* page; B-DB-POOL-GUARD's header states the in-process limit this batch inherits; `#1260` owns posture (out of scope) |
| 6 | **`bridge/canonical/`** | `git grep -i "checkDBHealth\|41F-C\|health monitor"` at the ref: 5 hits; read `Phase_8_Implementation_History.md:421` | **No coverage of the database probe.** The Phase 8 "Engine Health Monitor" entry lists position count, cycle timestamps, exit evaluation and price-source statistics — nothing on the database. Recorded as a finding: the probe's intent is `INFERRED-FROM-CODE` (it times one `SELECT 1` per beat and reports `ok`). |

---

## 2. Entry points — enumerated FIRST, repo-wide (tests excluded)

| what | entry points | count |
|---|---|---|
| Health monitor heartbeat | `healthMonitor.start()` only at `server/index.ts:1650` (inside the 41F-C try/catch `:1616–1653`); `start()` runs one beat (`health-monitor.ts:266`) then `setInterval` (`:269`) | **exactly one** |
| `checkDBHealth` | one definition `:608`, one call `:313` inside `performHeartbeat` (`:289`) | **exactly one** |
| DB-pool alert families | `startProductionDbPoolAlerts` only at `server/index.ts:742`; `startDbPoolAlerts` only at `db-pool-alerts.ts:554` | **exactly one each** |
| Alert promotion | `system-alerts-dispatcher.timer` (systemd, staging): `OnBootSec=2min`, `OnUnitActiveSec=15min`, `Persistent=true` → `fireDue` | **exactly one** |

⇒ One probe, one probe caller, one family starter, one promoter. No mutual-exclusion question arises.

---

## 3. Findings (the audit)

**F-1 — The probe's catch is the only signal that the database did not answer; `ok:false` is not.** `checkDBHealth` (`:608`) runs `db.execute('SELECT 1')` (`:614`); `ok = queryTime < 1000` (`:618`), so a database that answered slowly also returns `ok:false`. The catch (`:631`) is the only path where the query threw. **Plan items P-1, P-2.**

**F-2 — Beats overlap; results arrive in completion order.** `setInterval` (`:269`) has no in-flight guard; `performHeartbeat` awaits a `Promise.all` of nine checks (`:313` is one). A hung beat does not stop the next one from starting 5 s later. The publication seam sits *inside* `checkDBHealth`, so a slow sibling check does not delay the database result. **P-1, P-4 (arithmetic).**

**F-3 — pg-pool 3.7.0 uses ONE setting for TWO different failures, and the error text tells them apart.** `connectionTimeoutMillis: 10_000` (`db.ts`, constructor) bounds both (a) waiting for a free slot in a full pool → `timeout exceeded when trying to connect` (what `isAcquireTimeout` in `db-pool-instrument.ts` matches), and (b) opening a new connection to a server that does not complete the handshake → `Connection terminated due to connection timeout` (pg-pool `:247`). (a) is the pool; (b) is the database. The scope census's single isolated failure (11-11) is (a). **Classification table (P-2):**

| class | matched by | counts as "not answering"? |
|---|---|---|
| refused | `code === 'ECONNREFUSED'` | yes |
| authentication | SQLSTATE `28P01` / `28000` | yes |
| TLS | TLS error codes / messages from the socket layer | yes |
| connect timeout | pg-pool `:247` message; `ETIMEDOUT` | yes |
| query timeout | pg client `:545` `Query read timeout`; SQLSTATE `57014` (server `statement_timeout` 25 s — **no instance in the record**: 11-16 produced 0 `57014`, so this arm has no positive control) | yes |
| terminated | `Connection terminated unexpectedly` | yes (**new vs scope**, D-3) |
| other | anything else, `code` recorded | yes (fail-closed: an unknown failure counts) |
| **pool acquire timeout** | `isAcquireTimeout` | **inconclusive — neither counts nor resets**, but still published so the probe is never blind |

**F-4 — Thresholds hold the 1-minute bar and the false-positive base.** With 5 s beats and N = 3 consecutive counted failures (completion order): refused completes immediately → computed 3rd at ≈10 s, **measured +20 s on 11-16** (two beats' results published out of order in a three-result pile-up at 04:21:08 — a measured instance of F-2's completion-order seam, D-4); connect timeout (10 s) → ≈20 s; an up-but-hanging server is bounded by the server `statement_timeout` (25 s, below the 30 s client `query_timeout` by design, `db.ts:53-63`) → ≈35 s, and the 30 s client path → ≈40 s only when the server cannot cancel. All inside the scope's one-minute bar. **False-positive base: outside 11-16 the error logs read hold exactly one probe failure (11-11, the D-2 window), and it is inconclusive-class (D-2)** — positive control: the same log family holds the 718 11-16 probe failures (F-11, Langston's count), so the zero is readable, not a dark log. (The ≈466k-beat denominator assumes a continuous beat and does not carry the argument.) M = 6 consecutive good probes (≈30 s) clears. **P-4.**

**F-5 — Q1: the existing monitor connection is noisier than the app-pool probe, so it is not the feed.** The B-DB-POOL-GUARD monitor `pg.Client` (`dawntrader_pool_monitor`, `db-pool-alerts.ts` ≈`:490–510`; 3 s connect, 2 s statement, 2.5 s query timeout) costs no new connection, but row `75e114fe` fired 2026-11-20 22:38:51Z with `Query read timeout` on that reader while the app probe logged **0** failures in the same minute. Loosening its timeouts would change B-DB-POOL-GUARD (out of scope, §6). A new dedicated connection costs Supabase connection budget for a gain F-3's classification already buys (a full pool reads inconclusive, not down). **Decision: keep the app-pool probe.** **Residual, stated:** an outage that *hangs* while the pool is saturated is detected only once the hung clients time out (≤30 s query timeout), not at the first beat. **P-1.**

**F-6 — The family shape already exists; this batch reuses it and patches one gap.** `startDbPoolAlerts` (`:247`) keeps `known` (`:265`, seeded from open rows `:266`), `pending` (`:272`), `mint` (`:273`), deferred `clear` (`:279–287`: a row not yet promoted is not resolved; the clear retries each pass) and `raiseLevel` (`:291`: re-fire folds into the open row via `deps.merge`). **Gap:** `clear` resolves without writing anything, and `mergeAlertMetadata` (`system-alerts.ts:907`) returns null on a resolved row — so OBJ-3's span cannot be written after the resolve. **P-3** adds an optional patch argument that merges first, then resolves.

**F-7 — OBJ-4's blind check cannot live in the heartbeat, and the family module is already the right host.** The heartbeat never runs when disabled (`:179`, return ≈`:252`) or when `start()` throws (caught at `index.ts:1653`). `startDbPoolAlerts` already owns unref'd timers (`:329`, `:353`, `:382`, `:449`; unref `:452`) and is started at `index.ts:742`, outside the 41F-C block. Measured boot gap between the two starts: 1–2 s; worst single-beat result latency ≈40 s (F-4). **P-5.**

**F-8 — Delivery: critical rows always deliver, but only on the dispatcher's 15-minute promotion.** `shouldDeliverToDiscord` (`system-alerts.ts:120–133`) always delivers warning and critical. Promotion is `fireDue` on the 15-minute timer (§2); on 11-16 the first row waited ≈10 min (04:21:04 → 04:30:56). See §5 (OBJ-6 ruling). **P-7.**

**F-9 — Alert-row census for `db-unreachable:*` (§9.5(a)).**

| question | who | where |
|---|---|---|
| WRITES | the new family's `addAlert` (via `mint`/`raiseLevel`) | `db-pool-alerts.ts` (new) → `system-alerts.ts` `addAlert` |
| READS | family `openRow` (`readAllAlerts`, `:545`); dispatcher `fireDue`; `listAlerts` / `listSurfaceable`; `getAlertDedupeState` (addAlert dedupe); crew `inject-due-alerts` hook and `scripts/due-alerts.py` | as named |
| MUTATES | `mergeAlertMetadata` (fold + the P-3 clear patch) `:907`; `fireDue` promotion (`fired_at`) `:550`; `markResurfaced` `:771` via `processResurface` `:807` (`computeResurfaceStale` `:747`); `ackAlert` `:577` (CLI); `__backfillResolveProvenance__` (one-off) | `system-alerts.ts` |
| DELETES | **none** — `system-alerts.ts` has no prune; rows end by resolve (`resolveAlertsByDedupeKey` `:860` from the family, or the CLI) | — |
| SCHEDULES | dispatcher timer; the family's new blind timer (P-5); the health-monitor `setInterval` `:269` (the feed) | as named |

**Probe-publication census:** one writer (`checkDBHealth`, via P-1), one reader (the family subscriber, P-4). Stated as exactly one each.

**F-11 — The class mix inside the motivating outage (Langston's measurement, folded).** 11-16 04:20:43 → 05:20:25, 718 probe publications: **647 refused · 70 acquire timeout · 1 `Query read timeout`** (`error__2026-11-17`). The pool filled with clients that could not connect, so waiters got the queue message — the acquire timeout is a secondary symptom of a real outage, arriving 1–2 per minute throughout. Two consequences: (1) the inconclusive-neither-counts-nor-resets rule is **load-bearing** — it is the only reason a hang-type outage still reaches N — so it is fenced by test (P-7); (2) inconclusive publications are **counted into the row metadata** (`inconclusive_beats`), so an all-inconclusive stretch during a real outage (the one silent-miss shape) is visible afterwards (P-4). **P-4, P-7.**

**F-12 — `clear` defers and must be retried; an equality trigger loses the retry (Langston B-1, blocking).** `clear` (`db-pool-alerts.ts:279-287`) returns early when the row is open and `fired_at` is null; its comment at `:277` states the contract — *the key stays in `known` and the clear is retried each pass*. Every existing call site (`:307`, `:317`, `:363`, `:372`, `:391`, `:415`, `:433`) sits in a recurring callback guarded by a **persisting state** condition plus `known.has(key)`. An `okRun === M` trigger fires once: on a short outage (fire ≈20 s, clear 30 s after recovery) the row is not yet promoted by the 15-minute dispatcher, the clear defers, `okRun` passes M, and the row **never resolves** — the span patch is lost and the next outage folds into a stale open row. **Fix: the module's own idiom, `okRun >= M && known.has(key)`** (self-limiting: `clear` deletes the key from `known` on the resolving pass). **P-4, P-7.**

**F-13 — Stale in-flight results after recovery (Langston A-3).** With no in-flight guard (F-2) and a 25–30 s hang class, results describing the pre-recovery database land up to ≈30 s after recovery, each resetting `okRun`; three stale counted results in a row would re-fire a key the database has already come back from. **Fix: the publication carries the beat START time, and the family discards any result whose beat started before the newest beat-start it has seen.** **P-1, P-4, P-7.**

**F-14 — The blind row's trigger paths (Langston N-1).** `healthMonitor.start()` has exactly one caller (`index.ts:1650`) and `healthMonitor.stop()` has **zero** callers repo-wide, so P-5's "stale" case can be reached only by an event-loop stall or the `index.ts:1652` catch. That is why §7 treats a blind row with the monitor on as a FAIL — and why the blind row's **silence is not proof it works**; P-7's tests are its only positive control. **P-5.**

**F-10 — Deletion-time state-write census (§9.5(a-ii)): not triggered.** Nothing is removed. `checkDBHealth`'s return value and its log line are unchanged; the publish is additive.

**F-15 — Every `openRow` and `merge` is a whole-file read (and, for `merge`, a whole-file rewrite) on the engine event loop (Langston B-2).** Production `openRow` is `sa.readAllAlerts().find(...)` (`db-pool-alerts.ts:545`) — an uncached read and per-line parse of the whole alert file. `merge` is `mergeAlertMetadata` (`system-alerts.ts:907-927`): under the lock it re-reads every row, then `writeAllAlertsAtomic(all)` rewrites the whole file. The module avoids this on purpose: `known` is read once at start *"so the 25 s and 60 s loops do not re-read the alert file each pass"* (`db-pool-alerts.ts:262-264`). Langston measured on staging (file 9,750,205 B / 4,964 rows, 3 runs): read+parse 76 / 76 / 106 ms, serialise 70 / 64 / 76 ms, write not measured — **NOT RE-READ** by me. The r2 plan folded on every counted failure and every inconclusive beat (≈700 folds over an 11-16-shaped hour, each ≈140-180 ms blocking before the write), and the file only grows (F-9: no deleter). **⇒ P-4:** counters accumulate in family state and are folded at a bounded cadence (the module's own 25 s floor, `IDLE_IN_TX_POLL_MS`, `:89`) plus once at the clear; the deferred-clear retry is bounded to the same cadence.

**F-16 — The subscriber is re-entrant; the beat-start gate orders but does not serialise (Langston B-3).** Beats overlap (F-2) and three results arrived together at 04:21:08 on 11-16 (D-4). The P-4 handler is async with file I/O between `openRow` and `merge`/`mint`, so two results 100 ms apart can interleave across those awaits and race the counters, `pending` and `known`. **⇒ P-4:** the consumer runs as a single-flight promise chain (each result handled after the previous one settles); P-7 fences it with two results delivered in one tick.

---

## 4. Answers to the scope's Step-2 questions

| Q | answer | finding |
|---|---|---|
| **Q1 probe source** | Keep the health monitor's 5 s app-pool probe; classify the catch; a pool acquire timeout is inconclusive. No new connection. | F-3, F-5 |
| **Q2 N and M** | N = 3 consecutive counted failures; M = 6 consecutive good probes. Arithmetic in F-4. | F-4 |
| **Q3 dispatcher bypass** | Not in this batch — §5. | F-8 |
| **Q4 code home** | A new family inside `startDbPoolAlerts`, enabled by an optional `probe` field on `MonitorOptions` that only production passes; reuses `known`/`mint`/`raiseLevel`/`clear`. No second copy. | F-6, F-7 |
| **Q5 the seam** | A new import-free module `server/db-reachability-probe.ts` (`publishProbe` / `subscribeProbe` / `lastProbe`). `checkDBHealth` publishes `{ok:false, error}` from its catch and `{ok:true, queryMs}` whenever the query returned — **including** the latency-only `ok:false` case, which is therefore a good probe and never a failure. | F-1, F-2 |

---

## 5. OBJ-6 ruling — no dispatcher bypass in this batch; a proposal to Kyle's list

The scope booked this as a scheduled review at Step 2 (§9.4 disposition 4). Blast radius of each way to make a critical row reach Discord faster:

| option | what it changes | blast radius |
|---|---|---|
| (a) the app posts to Discord directly | a second pusher beside the dispatcher | a webhook secret inside the app process; two delivery paths to keep consistent (dedupe, resolve, resurface) |
| (b) a systemd `.path` trigger on the alert file | every write triggers a dispatcher run | every family, every scheduled row, every metadata fold wakes the dispatcher |
| (c) a 1-minute global timer | the shared promotion cadence | changes every family's latency and the deferred-clear noise (more short rows promoted and paged) |

Each changes the shared dispatcher or adds a second delivery path for every family — beyond this batch's scope (§6: no change to shared alert plumbing). **Disposition: decision required — proposal to PM for Kyle's list:** *"critical alert rows promote within a minute"*, owner to be slotted. This batch states the latency in the row's body and the System Manual note (P-6, P-7). **Added to the proposal (Langston N-3):** the 15-minute promotion is not only a delivery-latency cost — it is what creates the deferred-clear complexity in F-12; a one-minute promotion would shrink both.

---

## 6. Implementation plan (each item back-references its finding)

| # | item | from |
|---|---|---|
| **P-1** | New `server/db-reachability-probe.ts` — no imports; `publishProbe(r)`, `subscribeProbe(fn) → unsubscribe`, `lastProbe()`; a subscriber that throws is caught and logged once, never propagated into the heartbeat. `checkDBHealth` captures `beatStartedAt = Date.now()` **before** `db.execute` and calls `publishProbe({ok:true, queryMs, at: beatStartedAt})` after the query returns and `publishProbe({ok:false, error, at: beatStartedAt})` in the catch — **`at` is the beat-start clock, never the publication clock** (F-13). Return value and log unchanged. | F-1, F-2, F-5, F-13, Q5 |
| **P-2** | `classifyDbError(err)` in `db-pool-alerts.ts` (the family classifies on receipt; that module already imports `./db-pool-instrument` at `:4`, so the probe module stays import-free) → `refused | authentication | tls | connect_timeout | query_timeout | terminated | other | acquire_timeout`, the last reusing the exported `isAcquireTimeout` (`db-pool-instrument.ts:158`; no copy of its match). | F-3, D-3 |
| **P-3** | `clear(what, key, patch?)`: when a `patch` is given and the row is promoted, run `deps.merge(row.id, patch)` **before** `deps.resolveByKey(key)`. Existing callers pass nothing → unchanged behaviour. | F-6 |
| **P-4** | The family (`db-unreachable:<label>`, critical; title *"Database not answering on <label>"*). **Serialised:** every published result is appended to a single-flight promise chain, so one result is fully handled (including its file I/O) before the next starts (F-16). **Stale-result gate:** a result whose `at` (beat start) is older than the newest beat-start already seen is discarded and counted `discarded_beats++` (F-13, amendment (c)). Counted failure → `failRun++`, `okRun = 0`; at `failRun === N` `raiseLevel` with body (error class, first error text + time, the symptom cross-reference line, the delivery-latency line, the in-process limit) and metadata `{error_class, first_error, first_fail_at, failed_beats, inconclusive_beats, discarded_beats}`. **Counters live in family state, not the row (F-15):** further counted failures, inconclusive beats (F-11) and discards only update `failed_beats` / `inconclusive_beats` / `discarded_beats` / `last_error` in memory; they are folded into the open row by `deps.merge` **at most once per 25 s** (the module's `IDLE_IN_TX_POLL_MS` floor), plus once at the clear. Good probe → `okRun++`, `failRun = 0`; **when `okRun` first reaches M, latch `firstOkAt`** (A-1); **at `okRun >= M && known.has(key)`** (F-12), `clear` with a patch `{first_ok_at, span_ms, failed_beats, inconclusive_beats, discarded_beats}`; a deferred clear (row not yet promoted) is **retried at most once per 25 s**, not per probe (F-15). **`span_ms = firstOkAt − first_fail_at` only when this process set `first_fail_at`**; on a row inherited from an earlier process the patch carries `span_inherited: true` and no `span_ms` (amendment (b) — otherwise the gap between processes is silently added). A counted failure resets the latch. **Seeding is the module's conditional form** — `if (deps.openRow(k)) known.add(k)` for `db-unreachable:<label>` and `db-unreachable:blind`, the same loop as `:266` (amendment (a)), not an unconditional add. | F-3, F-4, F-6, F-11, F-12, F-13, F-15, F-16, OBJ-1/2/3/5 |
| **P-5** | Blind timer (30 s, unref'd) in the family: STALE bound 2 min measured from family start or from the last published result. Body cases: *"never reported"* (no result since start), *"stale"* (results stopped), *"switched off"* (`ENGINE_HEALTH_MONITOR_ENABLED === 'false'`, minted once at start). Clears on the next result (non-disabled cases). | F-7, OBJ-4 |
| **P-6** | Production wiring: `startProductionDbPoolAlerts` passes `probe: { subscribe: subscribeProbe, last: lastProbe, disabled: () => process.env.ENGINE_HEALTH_MONITOR_ENABLED === 'false' }`. Module header records the inherited limit and the delivery latency. | F-7, F-8, OBJ-5 |
| **P-7** | Tests (vitest, the existing `db-pool-alerts` fake-deps harness): N−1 counted failures → no row; N → one critical row with class + first error; N+k → folds; **acquire timeout between failures neither counts nor resets — fenced (F-11: mutating it to count, or to reset, fails a test)**; inconclusive beats fold `inconclusive_beats`; latency-only `ok:false` publish → good probe, no row; M good → patch-before-resolve writes span; **unpromoted row → clear deferred → row promoted → resolved on a LATER good probe, with `span_ms` from the latched `firstOkAt`, not the retry pass (F-12, A-1)**; **a stale in-flight failure (beat started before recovery) landing after recovery is discarded and does not reset `okRun` or re-fire (F-13)**; blind: never-reported, stale, switched-off, resume clears; subscriber throw does not reach the heartbeat; `classifyDbError` table, one case per class. **r3 cases:** two results delivered in one tick are handled in order with no interleave (F-16 — fails if the chain is removed); N+k failures and inconclusive beats inside 25 s produce **one** merge, not one per beat (F-15 — counts `deps.merge` calls); a deferred clear retries at most once per 25 s; an inherited open row (seeded at start) clears with `span_inherited: true` and no `span_ms`; a discarded stale result increments `discarded_beats`. **Mutation check:** each threshold test fails when N or M is moved by one; the retry test fails if `>=` is reverted to `===`; the cadence test fails if the fold runs per beat. | F-1 … F-8, F-11 … F-13, F-15, F-16 |
| **P-8** | Governance at Step 10 (OBJ-7): System Impact Map §9.6 + `db.ts` row (new key, feeder, publisher module, limit) **+ the Cross-Cutting Runtime State, Singletons & Liveness Registry** (`lastProbe()` and the subscriber set are new module-level mutable state — Langston N-2); System Manual §15 Database row (paging rule, latency, limit — closes the F-source-4 silence); `RUNNING_ISSUES` `#1217`; plan row 59g4; `BATCH_CATALOG`; Langston's `MEMORY.md`; Tier-1 per class. `DEPLOY_WINDOWS.jsonl` open row lands in this Step-2 commit. | OBJ-7 |
| **P-9** | `UNAUDITED`: none. Every plan item maps to a finding above. | — |

**Out of scope, unchanged from r2:** trading posture while the database is down (`#1260`, 2d); the existing B-DB-POOL-GUARD families and their monitor-connection timeouts; the health monitor's simulated recovery; any out-of-process liveness watch.

---

## 7. Observation (pre-registered in scope r2, restated unchanged)

After deploy: **7 days of normal operation with 0 `db-unreachable:*` rows** other than a real outage. A fire while the database is answering is a **FAIL** and reopens OBJ-1. A `db-unreachable:blind` row with the monitor enabled is also a FAIL (P-5). ⚠️ **The blind row's silence over the window is NOT evidence that it works** — it has no natural trigger path (F-14); its positive control is the P-7 test set.

---

## 8. Review record

- r1 `REVIEWER`: none spawned. **NOT RE-READ** by a fresh reader: F-3 and F-5. Both cite the line / row they rest on.
- **Langston Step-2 r1 (`1578361182312472627`): CHANGES-NEEDED.** F-3 and F-5 independently re-read and confirmed at `9175184d9` (F-5 stronger: 0 app-probe failures on all of 11-20). Folded in r2: **B-1** blocking (equality clear edge) → F-12, P-4, P-7; **A-1** latch `first_ok_at` → P-4, P-7; **A-2** query-timeout bound + measured +20 s → D-4, F-3 table, F-4; **A-3** beat-start clock → F-13, P-1, P-4, P-7; class mix → D-5, F-11, P-4, P-7; **N-1** → F-14, §7; **N-2** → P-8; **N-3** → §5.
- r2 new claims routed to no reader: **NOT RE-READ** — F-11's counts and D-4's measured +20 s are Langston's measurements, carried as he stated them, not re-derived by me.
- **Langston Step-2 r2 (`1578364915461136538`): CHANGES-NEEDED (narrow r3).** B-1, A-1, A-3, D-4, F-11, N-1..N-3 confirmed landed. Folded in r3: **B-2** whole-file read/rewrite per beat → F-15, P-4 (fold at most once per 25 s + at clear; clear retry bounded), P-7; **B-3** re-entrant subscriber → F-16, P-4 (single-flight chain), P-7; **(a)** conditional seed → P-4; **(b)** inherited-row span → P-4, P-7; **(c)** `discarded_beats` → P-4, P-7. I re-read at `31a123f96` the two mechanisms F-15 rests on (`db-pool-alerts.ts:545` openRow, `:262-266` the read-once rationale; `system-alerts.ts:907-927` the whole-file merge). **NOT RE-READ:** F-15's timings (Langston's staging measurement).
- His §13 find (alert store 9.75 MB / 4,964 rows, no prune, so every `openRow`/`merge` anywhere is O(file)): input to F-15 here; otherwise a retention proposal for Kyle's list via PM, **not placed** — DISPOSITION: decision required, proposal to PM.
- **Langston Step-2 r3 (`1578369340648980562`, at `8fcd3595f`): PROCEED to Step 3 with three conditions he checks at Step 4.** **C-1:** the fold adds its deltas onto the row's counters (an inherited 400 + 3 = 403), subtracts them from family state only after a merge that returned a row, keeps them when the merge throws or the row is gone, and preserves `first_fail_at` / `first_error`. **C-2:** the 25 s `IDLE_IN_TX_POLL_MS` gate sits before every `openRow`, not only before `merge`. **C-3:** the `openRow` cite is `:545`, not `:544` (fixed at lines 99 and 160) and this line records the ruling.

---

## 9. Plain-language summary

The database went silent for a stretch on November 16 and nothing told anyone it was the database. The health monitor already pings the database every five seconds; this batch makes three failed pings in a row raise one critical alert that says "database not answering" and names why (refused, timed out, dropped, and so on), clears it after half a minute of good pings with how long it lasted, and raises a separate warning if the pinging itself stops. A full connection queue is treated as "can't tell", not "down", so a busy app does not cry wolf. The alert still reaches Discord on the existing 15-minute delivery cycle — making critical alerts faster would change delivery for every alert, so that goes to Kyle as a proposal rather than being slipped in here.
