# B-DB-REACHABILITY-ALERT — SCOPE (r2)

change-class: non_architecture

**Batch:** `B-DB-REACHABILITY-ALERT` · **Issue:** `#1217` · **Owner:** NEW Claude (CC-B) · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 59g4, CC-B pre-sprint item 2c (§0a) · **Written:** 2026-12-04, Step 1. **r2:** folds Langston's PROCEED conditions C-1…C-4 (msg `1578333255726538863`); withdrawal ruled unavailable (§7).
**Placement:** Kyle KD-94 (2026-11-16, un-parked: *CC-B pre-sprint item 2c, after item 2b*) · **Start:** Kyle KD-185 (2026-12-03: Step 1 for 2c *as room allows*). **No code deploys before B-ENTRY-GATE closes** (KD-87/KD-185 deploy hold).
**Why the change-class is non_architecture:** it adds one alert family to an existing in-process monitor and changes nothing on the trading path, the boot order or any decision. The System Impact Map and the System Manual are both judged APPLICABLE (§6) — the class decides which documents are required, not whether these two apply.

---

## 0. PREVIOUSLY STATED vs NOW (read first)

**PREVIOUSLY STATED (`#1217`, 2026-10-18):** *"a database outage reaches no one through the alert lane — only logs and the health monitor's status read."*
**NOW:** since `B-DB-POOL-GUARD` increment 3b P4 (`885f1a314`, 2026-11-07) an outage DOES put rows in the alert lane — **19 rows during the 2026-11-16 outage** (§1) — but **not one of them says the database stopped answering.** They name its symptoms: archive writers "failing PERMANENTLY", a monitor "blind", a pool "acquire timed out", cron claims unavailable. The one check that measured the cause exactly — the health monitor's 5-second `SELECT 1`, which logged 718 accurate `ECONNREFUSED` failures across the outage — pages nothing.
**REASON:** alerts added by `B-DB-POOL-GUARD` after `#1217` was filed. **The objective is unchanged (tell the operator the database is down, in those words, and tell him when it is back); the premise is narrower.**

---

## 1. The problem, measured

**The 2026-11-16 outage (the measured case):** the database refused connections from about 04:20:40 to 05:20:28 UTC.

**(a) What the health monitor saw — the population and the positive control.** Census of every `error__*.log.gz` in `/var/log/dawntrader` (**27 rotated files, 2026-11-07 → 2026-12-03**) plus the current `error.log` — **718 / 1 / 0** below — for the health monitor's DB-failure line `[41F-C][CHECK] Error checking DB:` (`server/services/health-monitor.ts:632`):
| file | lines | content |
|---|---|---|
| `error__2026-11-17_00-00-00.log.gz` (holds 11-16) | **718** | `ECONNREFUSED`, first 04:20:43, last 05:20:25 — the outage span to within 3 s at each end |
| `error__2026-11-12_00-00-00.log.gz` (holds 11-11) | **1** | 19:05:21 `timeout exceeded when trying to connect` — one isolated beat |
| the other 25 files + current `error.log` | **0** | — |
⇒ **The probe's catch discriminates:** it fired continuously through the one real outage and once, alone, in the rest of the 27-file window. That single isolated failure is the false-positive population any threshold must survive (§3 OBJ-1).

**(b) What the alert lane got.** Every `system-alerts.jsonl` row created 04:20:40 → 05:21 (4,961 rows read whole, merged by id; **19** in the window):
- **16 created 04:20:40 → 04:25:25, all promoted together at 04:30:56** by the 15-minute dispatcher — the operator's first push was ~10 minutes after the outage began, as a burst of 16.
- **Symptom families:** 8 archive-writer `*-writer-permanent-*` (critical); 4 xStock bar/fill rows; 3 `cron_recovery:claim_unavailable:*`; `book-state-ring-snapshot-failing`; `cron_verifier_blind:*`.
- **The two database-flavoured rows, and why neither is the page:**
  - `d7adc92e` `db-pool-idle-in-tx:blind` (warning), created 04:21:04, promoted 04:30:56, resolved 05:20:38 — **it tracked the outage span**, but its title is *"Idle-transaction monitor is blind on dawntrader_main"* (a monitor fault) and its body carries *"Query read timeout"*, not the refusal. **And it is not a reliable database-down signal:** `75e114fe`, same key, fired 2026-11-20 22:39:35 and resolved 3 s later on a day the health monitor's probe logged **zero** failures — it also fires on its own reader's blips.
  - `b9891e11` `db-pool-acquire-timeout:dawntrader_main` (warning) — *"Database connection acquire timed out"*: true about the pool, silent on the cause, and an INCIDENT a person must resolve, so it does not say when the database came back.

**Mechanism, at `origin/migration/aws-supabase` (`d6476a9fc`):**
1. `health-monitor.ts` beats every 5 s (`:177`), enabled unless `ENGINE_HEALTH_MONITOR_ENABLED === 'false'` (`:179`); each beat runs `checkDBHealth()` inside its `Promise.all` (`:313`). Started at `server/index.ts:1609`.
2. `checkDBHealth` (`:608`) runs `SELECT 1` through the app pool; ok under 1000 ms, slow over 500 ms; its catch logs `:632` and returns `ok:false`. ⚠️ **`ok:false` has TWO sources, and only one is "not answering":** the catch (`:632`, the query threw) and the success path's latency test (`:618`, `ok = queryTime < 1000` — the database answered, slowly). **The census in (a) counts the catch population only**; the success path logs nothing, so how often the latency leg alone set `ok:false` is **unmeasurable from the logs** and there is no "answered slowly" class in the record. **No `addAlert`/`createAlert` anywhere in the file: 0 matches** (control: the same `git grep` returns 8 `addAlert` lines in `server/db-pool-alerts.ts`).
3. So the result reaches the heartbeat ring and the UI status panel, and nothing else.

**NOT ESTABLISHED, stated:** whether an outage that ALSO crashes or wedges the app is covered — it is not, by anything in-process (§4 OBJ-5); whether Supabase's own status page paged anyone on 11-16 (outside our lane).

---

## 2. Architectural read (Step 1.a)

- **System Impact Map §9.6 (System Health Monitor, 3-tier):** lists the three files and the 5-second heartbeat; *"Blast Radius: LOW — monitoring only, no control actions."* **Silent on the DB probe and on the fact that nothing it measures pages.** ⇒ governance gap, content update at Step 10.
- **System Manual Chapter 7 §15 (Health Monitor, Phase 41F-C):** the Monitored Components table has *"Database | `SELECT 1` probe | Query time <1s"*; the recovery framework is simulated (RISK-046). **Silent on paging.** ⇒ content update at Step 10 (one row note + the new family). *(No contradiction with the scope: the manual describes what the probe measures; this batch adds who is told.)*
- **System Impact Map, `B-DB-POOL-GUARD` OBJ-5 family:** the five keys + `:blind` keys in `server/db-pool-alerts.ts` (header `:7-24`), with its stated limit: *"this module lives inside the process it watches, so it cannot report a crash the app never recovers from."* The new key inherits that limit and says so.

**Alert-lane entry points (census, at the ref):**
| lane | writes to | survives a DB outage? | use here? |
|---|---|---|---|
| `server/services/system-alerts.ts` `addAlert` (`:496`) → `ALERTS_FILE` (`:50`, `/var/log/dawntrader/system-alerts.jsonl`) | a local file | **yes** — no DB in the path | **YES** |
| the dispatcher `scripts/system-alerts.ts` → `fireDue` (`:228` → `system-alerts.ts:550`) | promotes `scheduled` → `active`, pushes | **yes** — separate process, file-based | yes (unchanged) |
| `AlertsService.createAlert` (operator alerts table, `#1255`) | the database | **no** | **NO** — it is the thing that is down |
⇒ **The design must use the file lane only** (the `AlertDeps` shape `db-pool-alerts.ts:31-44` already wraps it, `:538-561`).

**Health-monitor DB-result readers (census):** the heartbeat ring and the status/broadcast read are the only consumers of `checkDBHealth`'s result (`git grep -n "checkDBHealth"` at the ref: one definition `:608`, one call `:313`). Step 2 repeats the full five-question census at every hop.

---

## 3. Provenance (Step 1.b)

**Corpora searched:** `BATCH_CATALOG.md`, `RUNNING_ISSUES.md`, completion reports (by symbol `checkDBHealth`, `health-monitor`, `41F-C`, `db-pool-alerts`, `B-DB-POOL-GUARD`); `git log -S "checkDBHealth" --reverse` (not path-limited); the attached spec.

**Tier 1 — `health-monitor.ts` `checkDBHealth` (behaviour of what it FEEDS changes; the probe itself may not).**
Introduced by `2c59788f8d75b72b64413b6ab902251955adfcb5` (kylegjordan, 2025-11-02), subject verbatim: *"Implement engine health monitoring and automatic recovery system"*. Its spec, `attached_assets/Pasted-Phase-41F-C-Unified-Engine-Health-Monitoring-Auto-Recovery-Frontend-Telemetry-Scope-Back-end--1762088128555_1762088128556.txt`:
- `:8` — *"first-class visibility into queue health, trading engine loops, data feeds, cache, and DB—plus automatic recovery when something stalls ... a UI panel to make issues obvious within seconds."*
- `:53` — *"DB health: pool usage, slow query count (> 500 ms), last error age"*
- `:80` — *"Do not write to DB on each beat"*
Intent: **UI visibility within seconds**, not paging; recovery covered queue/engine/WS only. **Disposition (2): relevant, needs updating to today's intent** — an operator who is not looking at the panel must be told.

**Tier 1 — `server/db-pool-alerts.ts` (gains a family).** Introduced by `885f1a314` (2026-11-07), subject verbatim: *"B-DB-POOL-GUARD Step-3 increment 3b P4: the OBJ-5 pages - wait level, acquire-timeout incident, idle-in-transaction level (25 s sampler) and 25P03 incident, unplanned-restart family, each with a blind key"*; its header (`:7-24`) states the shape this batch reuses: LEVEL keys that clear themselves, INCIDENT keys a person resolves, a `:blind` key per family (*"an instrument that cannot see mints a row, never silence"*). **Disposition (1): relevant and correct** — the natural home; this batch extends it, does not change the existing families.

**Tier 2 — `server/services/system-alerts.ts` (called, unchanged):** the file-backed operator alert queue (`B-NEW-51` env override `:48-50`). Disposition (1).

**Ledger check (§9.5(b-ii)):** `#1217` (this item); `#1218` (cron verifier, separate, row 59g5); `#1239` (B-DB-POOL-GUARD, the family home); `#1260` (2d, what the system DOES while the database is down — an options paper, not this batch). No decision record says a database-down page was declined.

---

## 4. Objectives (numbered, each with its verification)

**OBJ-1 — ONE root-cause key that says the database is not answering.** **"Failed probe" means the probe's CATCH fired (`health-monitor.ts:632`, the query threw) — NOT `DBHealth.ok === false`**, which the latency leg (`:618`) also sets when the database answered slowly (§1 mechanism 2; §5 Q5 decides how the catch is fed to the family). A LEVEL key `db-unreachable:<label>` (critical), minted after **N consecutive failed probes**, raised through the `raiseLevel` shape (re-fires fold into the open row's metadata: `fires`, `first_at`, `last_at`). Title in plain words: *"Database not answering on <label>"*. **N is chosen at Step 2 from the census (§1a)** — the bar: 0 fires on the 27-file window's one isolated failure, and a fire within the first minute of the 11-16 shape. *(Recommendation: N = 3, i.e. 15 s.)*
- **Verify:** unit tests with fake deps replaying (i) the 11-16 shape (718 consecutive failures) → exactly one row, minted on beat N; (ii) the 11-11 shape (one failure between successes) → zero rows; (iii) alternating fail/ok → zero rows. Step 7: the real probe code run in the clone against a closed local port (a real `ECONNREFUSED`, not a mock) fires the row.

**OBJ-2 — The row carries the cause, not a symptom.** Fed by the same catch as OBJ-1 (the thrown error object, never the `ok` flag), body and metadata carry the **error class** (refused / authentication / TLS / connect timeout / pool acquire timeout / query timeout / other), the **first error text** and its time, and the folds. **Step 2 decides whether a pool-acquire timeout counts as "not answering"** — the database may be answering a full pool (that is `db-pool-wait` / `db-pool-acquire-timeout`'s job), which bears on whether the probe stays on the app pool or uses its own connection (§5 Q1).
- **Verify:** unit test per class mapping a real `pg` error shape to its class; the Step-7 run shows `refused` with the real text.

**OBJ-3 — It says when the database is back, with the measured span.** Self-clears after **M consecutive good probes**, through the existing **deferred clear** (a row is not resolved before the dispatcher has promoted it, so the operator never misses a short outage). The resolve records first-failure → first-success span and the failed-beat count.
- **Verify:** unit tests — clear after M good beats; clear deferred while `fired_at` is null and completed after it is set; span arithmetic on a replay of the 11-16 failures (first failure 04:20:43, **last failure** 05:20:25 — 59 min 42 s apart) followed by synthetic good beats at the 5 s cadence: the recorded span is first failure → first good beat, so the test asserts **59 min 42 s plus the gap to the first synthetic success**. ⚠️ **The real first success on 11-16 is NOT recoverable:** the success path logs nothing (§1 mechanism 2), so 05:20:25 is a last failure, never a recovery time, and the fixture says so.

**OBJ-4 — A blind key, so a probe that stops looking is never silence.** `db-unreachable:blind` (warning) when the probe has produced no result for longer than a stated bound. **The check CANNOT live inside the heartbeat** — the two ways the heartbeat never runs would silence it too:
- **(i) monitor disabled:** `start()` returns at `health-monitor.ts:252` when `!enabled` (`:179`, `ENGINE_HEALTH_MONITOR_ENABLED=false`);
- **(ii) monitor failed to start:** `healthMonitor.start()` (`server/index.ts:1609`) sits in the 41F-C try/catch (`:1612`), which logs and carries on.
⇒ **WHERE IT RUNS: its own timer inside `startDbPoolAlerts` (`server/db-pool-alerts.ts:247`), the module that already runs its own samplers on its own timers (`:329`, `:353`, `:382`, `:449`) and is started separately at `server/index.ts:672`, independent of the 41F-C block.** It reads the time of the last probe result the monitor publishes; **never-published** (shapes i and ii) and **stopped-publishing** (a stalled beat) both mint the row, and the body names which, reading the env flag so shape (i) says *"switched off"*.
- **Verify:** unit tests — stalled probe → blind row; probe resumes → blind clears; disabled flag at start → one blind row naming "switched off"; a monitor whose `start()` throws → one blind row naming "never reported".

**OBJ-5 — State what it cannot see, and cross-reference what else will fire.** The body says, in one line, that symptom alerts (archive writers, pool, idle monitor, cron claims) will follow and share this cause; `db-pool-idle-in-tx:blind` is **left unchanged** (it has its own job). The module header records the inherited limit: an outage that crashes or wedges the app is not reported from inside it (the liveness watch's job).
- **Verify:** Langston reads the body text and the header at the Step-4 ref.

**OBJ-6 — Delivery latency, measured and stated; a decision on it, not a silent change.** Promotion is the dispatcher's 15-minute `fireDue`: on 11-16 the first row waited ~10 min (04:21:04 → 04:30:56). **This batch does not change the shared dispatcher.** Whether a critical database-down row should bypass the 15-minute promotion is a **scheduled review at this batch's Step 2** (§9.4 disposition 4): the pre-audit measures the dispatcher's schedule and the blast radius of a bypass, and either folds a narrow, reviewed change in or returns it to Kyle as a proposal for his list.
- **Verify:** the pre-audit carries the measurement and the ruling.

**OBJ-7 — Governance.** System Impact Map §9.6 and the `B-DB-POOL-GUARD` family entry gain the new key, its feeder and its limit; System Manual Chapter 7 §15 gains the paging note on the Database row; `RUNNING_ISSUES` `#1217` closes with the record; `SPRINT_TO_LIVE_PLAN.md` row 59g4 updated; `BATCH_CATALOG.md` entry; Langston's `MEMORY.md`; Tier-1 per `workflow-10-governance` for the declared class. **Deploy-window and exception rows, at the moments they bind:** a `DEPLOY_WINDOWS.jsonl` `open` row lands **in the Step-2 commit** (KD-56); a declared-open `GOVERNANCE_EXCEPTIONS` row lands **when the batch enters the 7-day observation** below.
- **Verify:** the Step-10 tier ledger, every row filled.

**Observation (pre-registered now, before any data):** after deploy, **7 days of normal operation with 0 `db-unreachable:*` rows** other than a real outage (the census base rate: one isolated failure in the 27-file window (11-07 → 12-03), which N = 3 ignores). A fire with the database answering is a FAIL and reopens OBJ-1.

---

## 5. Questions for Step 2 (open, not decided here)
1. **Probe source:** keep the health monitor's 5-second app-pool probe as the feed (it measured 11-16 exactly), or give the key its own one-connection probe outside the pool (like the idle reader) so a full pool cannot read as an outage. Trade: a dedicated connection every few seconds against Supabase's connection budget.
2. **N and M**, from the census, with the false-positive arithmetic shown.
3. **The dispatcher bypass** (OBJ-6).
4. **Where the code lives:** a new family in `db-pool-alerts.ts` fed by the health monitor, or a small sibling module using the same `AlertDeps`. Either way, no second copy of `raiseLevel`/`clear`.
5. **How the catch reaches the family (C-1):** the catch at `:632` is the feed, not `DBHealth.ok`. Step 2 chooses the seam — a callback/emitter fired from the catch carrying the error object, or a distinct field on the returned result that only the catch sets — and shows the latency-only `ok:false` case producing **no** failed probe.

## 6. Out of scope
- What trading does while the database is down — `#1260` / item 2d (B-DB-UNREACHABLE-POSTURE), an options paper. If 2d needs a reachability state to read, 2d's scope names it; nothing speculative is built here.
- Changing the existing `B-DB-POOL-GUARD` families, the health monitor's simulated recovery (RISK-046), or the operator alerts table.
- Reporting an app crash or wedge (out-of-process liveness — not this module).

## 7. For Langston — is withdrawal available?
`§9.4` disposition 5 would apply only if the existing rows already tell the operator the database is down. §1(b) is the evidence that they do not: the best candidate is titled as a monitor fault, carries the wrong error class and fires on its own blips. **Recommendation: build it, narrowed as above.** If you read §1(b) differently, that becomes a decision for Kyle, not a quiet withdrawal.
