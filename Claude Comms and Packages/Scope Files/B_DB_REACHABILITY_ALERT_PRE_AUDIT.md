# B-DB-REACHABILITY-ALERT — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

> **Batch:** B-DB-REACHABILITY-ALERT (`#1217`, `SPRINT_TO_LIVE_PLAN` row 59g4, CC-B pre-sprint list item 2c, started under KD-185).
> **change-class: non_architecture** (unchanged from scope r2).
> **Step:** 2 of 11. Scope r2 approved by Langston (Discord msg `1578333255726538863`). Every code cite is at `origin/migration/aws-supabase` @ `e939087a3` unless stated.
> **Owner:** CC-B (NEW Claude). **Deploy:** none before B-ENTRY-GATE closes (KD-87/KD-185).

---

## 0. PREVIOUSLY STATED vs NOW (read first)

| # | PREVIOUSLY STATED (scope r2) | NOW | REASON |
|---|---|---|---|
| D-1 | `healthMonitor.start()` at `server/index.ts:1609`, inside the 41F-C try/catch at `:1612`; `startProductionDbPoolAlerts` at `:672` (cited at `d6476a9fc`) | `healthMonitor.start()` at `server/index.ts:1650`, try/catch `:1616–1653` (catch `:1653`); `startProductionDbPoolAlerts` at `:742` | Lines moved between `d6476a9fc` and `e939087a3` (other sessions' commits above them); the code at each site is unchanged. |
| D-2 | §1: "1 isolated failure in 24 days" is the false-positive population N must survive | That failure (11-11) is a **pool acquire timeout** (`timeout exceeded when trying to connect`), which this design classifies **inconclusive** — it neither counts nor resets (F-3). Counted-class failures outside 11-16: **0** | Re-reading the error text against pg-pool 3.7.0's two messages for its one `connectionTimeoutMillis` (F-3). It does not change N; it changes what N is defending against. |
| D-3 | OBJ-2 error classes: refused / authentication / TLS / connect timeout / pool acquire timeout / query timeout / other | Adds **terminated** (`Connection terminated unexpectedly` — the server dropped an open connection); **pool acquire timeout moves out of the counted set** to inconclusive | F-3: a dropped connection mid-query is a database-side failure the scope's list had no slot for; an acquire timeout is the pool, not the database. |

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
| query timeout | pg client `:545` `Query read timeout`; SQLSTATE `57014` (server `statement_timeout` 25 s) | yes |
| terminated | `Connection terminated unexpectedly` | yes (**new vs scope**, D-3) |
| other | anything else, `code` recorded | yes (fail-closed: an unknown failure counts) |
| **pool acquire timeout** | `isAcquireTimeout` | **inconclusive — neither counts nor resets**, but still published so the probe is never blind |

**F-4 — Thresholds hold the 1-minute bar and the false-positive base.** With 5 s beats and N = 3 consecutive counted failures (completion order): refused completes immediately → 3rd at ≈10 s; connect timeout (10 s) → ≈20 s; query timeout (client 30 s) → ≈40 s. All inside the scope's one-minute bar. False-positive base: ≈27 days × 17,280 beats/day ≈ 466k beats with **0** counted-class failures outside the 11-16 outage (D-2). M = 6 consecutive good probes (≈30 s) clears. **P-4.**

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

**F-10 — Deletion-time state-write census (§9.5(a-ii)): not triggered.** Nothing is removed. `checkDBHealth`'s return value and its log line are unchanged; the publish is additive.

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

Each changes the shared dispatcher or adds a second delivery path for every family — beyond this batch's scope (§6: no change to shared alert plumbing). **Disposition: decision required — proposal to PM for Kyle's list:** *"critical alert rows promote within a minute"*, owner to be slotted. This batch states the latency in the row's body and the System Manual note (P-6, P-7).

---

## 6. Implementation plan (each item back-references its finding)

| # | item | from |
|---|---|---|
| **P-1** | New `server/db-reachability-probe.ts` — no imports; `publishProbe(r)`, `subscribeProbe(fn) → unsubscribe`, `lastProbe()`; a subscriber that throws is caught and logged once, never propagated into the heartbeat. `checkDBHealth` calls `publishProbe({ok:true, queryMs, at})` after the query returns and `publishProbe({ok:false, error, at})` in the catch. Return value and log unchanged. | F-1, F-2, F-5, Q5 |
| **P-2** | `classifyDbError(err)` in `db-pool-alerts.ts` (the family classifies on receipt; that module already imports `./db-pool-instrument` at `:4`, so the probe module stays import-free) → `refused | authentication | tls | connect_timeout | query_timeout | terminated | other | acquire_timeout`, the last reusing the exported `isAcquireTimeout` (`db-pool-instrument.ts:158`; no copy of its match). | F-3, D-3 |
| **P-3** | `clear(what, key, patch?)`: when a `patch` is given and the row is promoted, run `deps.merge(row.id, patch)` **before** `deps.resolveByKey(key)`. Existing callers pass nothing → unchanged behaviour. | F-6 |
| **P-4** | The family (`db-unreachable:<label>`, critical; title *"Database not answering on <label>"*): counted failure → `failRun++`, `okRun = 0`; at `failRun === N` `raiseLevel` with body (error class, first error text + time, the symptom cross-reference line, the delivery-latency line, the in-process limit) and metadata `{error_class, first_error, first_fail_at, failed_beats}`; further counted failures fold `failed_beats`/`last_error`. Good probe → `okRun++`, `failRun = 0`; at `okRun === M` with the key open, `clear` with a patch `{first_ok_at, span_ms (from cur.first_fail_at), failed_beats}`. Inconclusive → no counter change. `db-unreachable:<label>` and `db-unreachable:blind` seeded into `known` at start. | F-3, F-4, F-6, OBJ-1/2/3/5 |
| **P-5** | Blind timer (30 s, unref'd) in the family: STALE bound 2 min measured from family start or from the last published result. Body cases: *"never reported"* (no result since start), *"stale"* (results stopped), *"switched off"* (`ENGINE_HEALTH_MONITOR_ENABLED === 'false'`, minted once at start). Clears on the next result (non-disabled cases). | F-7, OBJ-4 |
| **P-6** | Production wiring: `startProductionDbPoolAlerts` passes `probe: { subscribe: subscribeProbe, last: lastProbe, disabled: () => process.env.ENGINE_HEALTH_MONITOR_ENABLED === 'false' }`. Module header records the inherited limit and the delivery latency. | F-7, F-8, OBJ-5 |
| **P-7** | Tests (vitest, the existing `db-pool-alerts` fake-deps harness): N−1 counted failures → no row; N → one critical row with class + first error; N+k → folds; acquire timeout between failures neither counts nor resets; latency-only `ok:false` publish → good probe, no row; M good → deferred clear, then patch-before-resolve writes span; unpromoted row → clear deferred; blind: never-reported, stale, switched-off, resume clears; subscriber throw does not reach the heartbeat; `classifyDbError` table, one case per class. **Mutation check:** each threshold test fails when N or M is moved by one. | F-1 … F-8 |
| **P-8** | Governance at Step 10 (OBJ-7): System Impact Map §9.6 + `db.ts` row (new key, feeder, publisher module, limit); System Manual §15 Database row (paging rule, latency, limit — closes the F-source-4 silence); `RUNNING_ISSUES` `#1217`; plan row 59g4; `BATCH_CATALOG`; Langston's `MEMORY.md`; Tier-1 per class. `DEPLOY_WINDOWS.jsonl` open row lands in this Step-2 commit. | OBJ-7 |
| **P-9** | `UNAUDITED`: none. Every plan item maps to a finding above. | — |

**Out of scope, unchanged from r2:** trading posture while the database is down (`#1260`, 2d); the existing B-DB-POOL-GUARD families and their monitor-connection timeouts; the health monitor's simulated recovery; any out-of-process liveness watch.

---

## 7. Observation (pre-registered in scope r2, restated unchanged)

After deploy: **7 days of normal operation with 0 `db-unreachable:*` rows** other than a real outage. A fire while the database is answering is a **FAIL** and reopens OBJ-1. A `db-unreachable:blind` row with the monitor enabled is also a FAIL (P-5).

---

## 8. Review record

- `REVIEWER`: none spawned at this step. **NOT RE-READ** by a fresh reader: F-3 (the two-message split of `connectionTimeoutMillis`, a mechanism claim) and F-5 (the `75e114fe` comparison, a single-minute observation, not a rate). Both cite the line / row they rest on.

---

## 9. Plain-language summary

The database went silent for a stretch on November 16 and nothing told anyone it was the database. The health monitor already pings the database every five seconds; this batch makes three failed pings in a row raise one critical alert that says "database not answering" and names why (refused, timed out, dropped, and so on), clears it after half a minute of good pings with how long it lasted, and raises a separate warning if the pinging itself stops. A full connection queue is treated as "can't tell", not "down", so a busy app does not cry wolf. The alert still reaches Discord on the existing 15-minute delivery cycle — making critical alerts faster would change delivery for every alert, so that goes to Kyle as a proposal rather than being slipped in here.
