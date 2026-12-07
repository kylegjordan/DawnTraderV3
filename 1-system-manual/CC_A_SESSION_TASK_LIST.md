# CC-A (OLD Claude) — SESSION TASK LIST — plain language, as of 2026-12-07

> ⛔ **YOUR ORDER COMES FROM `MASTER_PLAN.md` §2, "OLD Claude (CC-A)" (KD-218, Kyle 2026-12-06). PM owns and changes it; where this list and the master plan differ, the master plan wins. Ask PM for any change.**

> 📁 **Lives in `1-system-manual/` since 2026-09-11** (moved from `Scope Files/` — `B-TASK-LIST-SLOT` P3; the convention is written in `workflow-10-governance`'s Tier-1 task-list row).

> ⛔⛔ **KYLE'S STANDING RULE, 2026-09-05: EVERY SESSION KEEPS ITS OWN TASK LIST, AND IT IS UPDATED IN THREE PLACES OR IT IS NOT UPDATED.**
> **WHAT IT HOLDS:** the batches assigned to this session, the sub-batches already identified, the hotfixes, and the findings still to investigate — **in the order they will be worked.**
> **WHEN IT IS UPDATED:** (1) **every time a batch closes**, and (2) **every time a new batch, sub-batch, hotfix or investigation is decided and slotted.**
> **THE THREE PLACES, ALL IN THE SAME TURN:** **this file** → **the active plan, `1-system-manual/SPRINT_TO_LIVE_PLAN.md`** (Kyle 2026-09-28), or for work that waits for live **`Claude Comms and Packages/Scope Files/PRE_LIVE_SPRINT.md`** → **`POST_AUDIT_ROADMAP.md`** where it is a roadmap-level item. *(`PHASE_19_PLAN.md` is history since 2026-09-28.)*
> ★ **HIS REASON, IN HIS WORDS:** *"we keep losing track of which session is working on which batches, and what order they need to work on those things in. And as we add more things with each of these sessions, we lose track of what else we were working on and when we need to work on these things."*
> ⚠️ **THE PLAN IS THE AUTHORITY; THIS FILE IS THE INDEX.** Section 0a is current as of 2026-09-29; the queue in section 0 below was derived from `PHASE_19_PLAN.md` on 2026-09-05 and is superseded by the sprint plan's CC-A rows and the after-live list — **if they disagree, the plans win.**

---

## 000. ⭐ CALIBRATION-FIRST ORDER — KD-207 (Kyle adopted KD-186 r4, 2026-12-06) + KD-213 (nobody idles on an observation). WORKED IN THIS ORDER; §00 below keeps the history of each item.

| order | item | status | source |
|---|---|---|---|
| 1 | `B-SYMBOL-CLASS-IDENTITY` (row 19) follow-up 2 — finish: Step 11 | ✅ CLOSED 2026-12-07 — Step 11 CONFIRMED by Langston (`1579342217196077077`); report `Batch Completion/B_SYMBOL_CLASS_IDENTITY_COMPLETION_REPORT.md` | r4 owner row |
| 2 | Protect the dated returns: the overnight-restart condition, the `B-DB-SIZE-RELIEF` readings (Dec 30, Dec 31, Jan 4), the `#441` watch | WATCHES — return obligations, never a reason to idle | r4 owner row |
| 3 | ▶ Row 152 Step 1 — the Net Expectancy refusal-instrument design plus the capture and replay proof that must pass before the REJECTED window opens (CC-C supplies 8a/8b refusal and stale-book attribution) | **`B-NETEV-REFUSAL-INSTRUMENT` — ✅ CLOSED 2026-12-07 (Step 11 CONFIRMED by Langston `1579436064144228363`; report `Batch Completion/B_NETEV_REFUSAL_INSTRUMENT_COMPLETION_REPORT.md`).** Live `bf656884c`; Langston Step 8 PROCEED (`1579424690898739276`). The instrument is built and proven; window-level accounting (OBJ-5(c)) is held as an item on `B-VTS-REPLAY-GAPS` (order 5, `#1265`). The fit stays in A4 after row 125 | r4 §3 exception + CC-A displacement |
| 4 | Row 119a `B-TICKER-OUTAGE-HOLD` | QUEUED — waits on CC-B's row 119 `#1032` fix; takes its slot the moment it is eligible | KD-104 |
| 5 | §0a list 4 `B-VTS-REPLAY-GAPS` | QUEUED — next after those predecessors; its open-trade proof is a release condition for row 152's replay, and it carries row 152's held OBJ-5(c) window accounting as an item (`#1265`) | KD-114, r4 |
| 6 | Row 101m mechanics audit | QUEUED — when row 100's other predecessors clear | KD-22, r4 |
| 7 | Row 1a `B-PRUNE-REASON-AUDIT` | ✅ CLOSED 2026-12-07 — Step 11 CONFIRMED by Langston (1579307946653786153); report `Batch Completion/B_PRUNE_REASON_AUDIT_COMPLETION_REPORT.md` | r4 PM check; OLD 1579237663888773253 |
| 8 | A4: rows 126-128, then 141a → audit-selected 141b before the affected xStock/score/gate studies; row 152's fit after row 125; row 154 opened at 125 only where exploration could resolve a decision | QUEUED | r4 owner row |
| — | With CC-C: the KD-48 weekly four-gate watch | standing | r4 |

---

## 00. ⭐ CURRENT ORDER — KYLE'S DECISIONS OF 2026-11-04 (`1-system-manual/pm/DECISIONS.md`, relayed by PM Claude). THIS SECTION SUPERSEDES THE OLDER QUEUES BELOW WHERE THEY DIFFER.

| # | item | status | decision |
|---|---|---|---|
| 1 | `B-DB-POOL-GUARD` (`#1239`, absorbs `#1062`) — guard the app's 10 shared database connections | CLOSED 2026-11-21 — Langston confirmed Step 11 (`1573524419488391220`), shared `6f91ae941`. Report `Batch Completion/B_DB_POOL_GUARD_COMPLETION_REPORT.md`. The UI leg remains with row 119 / `#1037`. | KD-2 order 3, KD-100 |
| 2 | `B-DISK-FILE-TIERING` (`#1233`) with the price-feed debug-log trim (`#1240`) folded in | CLOSED 2026-11-22 (Langston confirmed Step 11): report `Batch Completion/B_DISK_FILE_TIERING_COMPLETION_REPORT.md`; live at `4456f515d`; wide key …0001 deleted 2026-11-22 on Kyle's yes (`3da3c2037`) | KD-2 order 5 |
| 3 | `B-STATUS-BOARD` (`#1227`) — RETIRED under Kyle's KD-35 (the phone board is not kept) | ✅ CLOSED 2026-11-13 (Step 11 CONFIRMED by Langston; report `Claude Comms and Packages/Batch Completion/B_STATUS_BOARD_COMPLETION_REPORT.md`) | already agreed |
| 4 | `#527` — the xStock VTS records carry their cost split (fee, slippage, spread) | ✅ CLOSED 2026-11-05: already done 2026-07-17, measured complete since 2026-09-03 | KD-13 |
| 5 | Roadmap `25-9` — start collecting xStock pair-correlation data (collection only) | ✅ CLOSED 2026-11-22: `B-XSTOCK-CORRELATION-COLLECT` — Langston Step 11 CONFIRMED (Discord `1574087675890114686`); completion report `Batch Completion/B_XSTOCK_CORRELATION_COLLECT_COMPLETION_REPORT.md` (plan row 105) | KD-14 |
| 6 | Dead or one-time code removals (sprint rows 79, 82, 84, 84a) | after live ONLY if the reachability census (row 78, Infra Claude) shows each cannot affect paper or live trading; anything it cannot isolate comes out before live | KD-16 |
| — | Crew-tooling and governance-checker improvements | after live | KD-15 |
| 7 | End-to-end pipeline audit, split (`#522`, `#235`): row 101m mechanics — BEFORE row 100's learning-record restart, once row 100's other prerequisites are done; row 101 observation legs — after the restart, before live; row 101r re-confirmation — Wave B4 | QUEUED | KD-22 |
| 8 | `B-CLOSE-WRITER-COSTS` (row 72): the close finds its record by symbol + asset class + mode; the open-side duplicate guard per mode (paper never affects live); fees required, readers made honest | ✅ CLOSED 2026-11-14 (Step 8 PROCEED by Langston; Step 11 report `Claude Comms and Packages/Batch Completion/B_CLOSE_WRITER_COSTS_COMPLETION_REPORT.md`; the restore path named unproven) — next on this list: rows 18-19 (KD-26/27) | KD-17, KD-24, KD-27 |
| 9 | `B-UNIVERSE-REFRESH-ACTS` (row 18, `#1018`): the daily coin-list re-check acts on what it finds | ✅ CLOSED 2026-12-03 — OBJ-6 log read passed 04:23:19Z Dec 3; Step 11 report `Batch Completion/B_UNIVERSE_REFRESH_ACTS_COMPLETION_REPORT.md` confirmed by Langston (`1577915743301927043`); card Complete. `#1072` / row 118 waits for Kyle. | KD-26 |
| 10 | `B-SYMBOL-CLASS-IDENTITY` (row 19, `#1024`): a ticker shared by a coin and an xStock becomes two instruments; closes with KD-25 (both may be open at once in one mode) | IN FLIGHT — main body deployed `a885776ab` 2026-12-03; follow-up 1 done; follow-up 2 deployed 2026-12-05 03:19:30Z; ✅ CLOSED 2026-12-07, Step 11 CONFIRMED by Langston (`1579342217196077077`); report `Batch Completion/B_SYMBOL_CLASS_IDENTITY_COMPLETION_REPORT.md` | KD-26, KD-25 |
| 11 | `#441` — the weekly xStock opportunity-loss watch, built by me as an item of ANALYST's `B-XSTOCK-SESSION-FRESHNESS` (row 3b.f-c); `B-XSTOCK-FRESHNESS-MONITOR` closes into it | REVIEWED WAIT — Coltrane approved Step 2 at `ecc395cbe511079e6c48a2a002864d1fbd5fbb57`. Shared placement awaits the authorized activation anchor and both reviewed date amendments. Step 3 remains in ANALYST's build order. | KD-48 |
| 12 | The cold-archive key: replace the account-wide Backblaze key with a bucket-restricted key that cannot delete | DONE under `B-DISK-FILE-TIERING` OBJ-3. The app uses the narrow key `…0003`. The wide key `…0001` was deleted at Backblaze on Nov 22 and its server copy was removed (`3da3c2037`). | KD-32 |
| 13 | `B-ARCHIVE-NETWORK-RETRY` (`#705`): the price recorders keep a batch when the database refuses or cannot be reached, and alert when an overflowing buffer drops rows | ✅ CLOSED 2026-11-20 (Langston Step 11 CONFIRMED 2026-11-20 (Discord `1573136535203614823`); report `Batch Completion/B_ARCHIVE_NETWORK_RETRY_COMPLETION_REPORT.md`) | KD-97 (plan §0a CC-A item 3) |
| 13 | `B-DB-SIZE-RELIEF` (sprint stage 00, order 5c): A1 signal_eval_archive hot window 30 -> 15 days; A2 moves six tables onto daily partitions and absorbs #688 (scope r3) | IN OBSERVATION — Langston confirmed Step 10 on Nov 15. The Nov 29 baseline (`6f8a0705`, 06:00 UTC) and Dec 2 comparison (`d2fd4dce`, 06:00 UTC) use the Progress Report §3. The Step 7 row-119 wait was discharged by the am.5 attempt 2 pass. | KD-60 |
| 14 | `B-VTS-REPLAY-GAPS` (`#1265`, `#1266`; plan CC-A list row 4): the nightly replay stops labelling ablation records "real trade rejected" while their VTS trade is still open, re-checks the rows already mislabelled, and counts the correlation records the median-gap rule skips | QUEUED: after my agreed items 1, 7, 9, 10, 13 and row 119a (`B-TICKER-OUTAGE-HOLD`, KD-104); before my unlisted work | KD-114 (Kyle via PM Claude 2026-11-22) |
| ? | `#914` (row 126) | QUEUED after row 125's clean-data accumulation gate. KD-18 settled the slot and ANALYST confirmed what each asset class books at exit. | KD-18 |

---

## 0a. ⛔⛔ OPEN AND STALLED — BATCHES I STARTED AND LEFT. **THIS SECTION IS THE POINT OF THE FILE** (Kyle 2026-09-05)

> ⭐ **KYLE:** *"We've got four batches open that we've started and are just left sitting there… without it, we lose visibility into what we've opened and started and then got distracted and interrupted and left flapping in the wind."*
> ⚠️ **The cause is structural: no session can hold this across its own compaction cycles, and Kyle cannot hold four sessions' worth at all. THIS LIST IS THE ONLY ARTIFACT THAT SURVIVES A COMPACTION.**

| batch | stalled at | waiting on | note |
|---|---|---|---|
| **`B-UNIVERSE-REFRESH-ACTS`** (row 18) | ✅ CLOSED 2026-12-03 | none — Langston confirmed `1577915743301927043` | report `B_UNIVERSE_REFRESH_ACTS_COMPLETION_REPORT.md` |
| **`B-SYMBOL-CLASS-IDENTITY`** (row 19) | ✅ CLOSED 2026-12-07 | none — Langston confirmed `1579342217196077077` | report `B_SYMBOL_CLASS_IDENTITY_COMPLETION_REPORT.md` |
| **`#441`** (ANALYST's xStock Session Freshness) | Step 2 approved at `ecc395cbe5` | Authorized activation anchor and both reviewed date amendments | Step 3 follows ANALYST's build order |
| **`B-DB-SIZE-RELIEF`** (stage 00, order 5c) | Observation after Step 10 | Nov 29 06:00 UTC baseline (`6f8a0705`) | Progress Report §3 and §3a |
| ✅ **`B-GOV-REPORTING`** (sprint plan §0) | **CLOSED 2026-09-29** — Step 4 APPROVED (r8), Step 11 CONFIRMED (20:31Z), both conditions met at r12 | — | Report: `Claude Comms and Packages/Batch Completion/B_GOV_REPORTING_COMPLETION_REPORT.md` |
| ➡️ **`B-SCHEDULER-FIRST-TICK`** (`#1039`) | **HANDED to Infra Claude** — sprint plan row 73 names Infra Claude as owner | — | not mine any more; listed so the hand-off is visible |
| ⏸ **`B-RULES-1e`** | **PAUSED at Step 2** (sprint plan §0: crew tooling, after live) | nothing until after live | pre-audit approved-with-conditions at `650dd2209`; **do NOT re-derive A1-A4** |
| ⏸ **`B-MEASURE-GATE`** beyond leg 2 | **PAUSED at Step 2** (sprint plan §0: after live) | nothing until after live | Step 1 approved 2026-08-31; leg 2 CLOSED 2026-09-02 |
| ✅ **`B-INSTRUMENTS-OVER-RULES`** (row 3.5) | **CLOSED 2026-10-01** — report `Claude Comms and Packages/Batch Completion/B_INSTRUMENTS_OVER_RULES_COMPLETION_REPORT.md` | the usage measure read FAIL (no session used the tool); OBJ-2 done; OBJ-3 moved after live with B-RULES-1e | — |

---

## 0. ⭐ THE QUEUE — WHAT I AM WORKING ON, IN ORDER (derived from `PHASE_19_PLAN.md`, 2026-09-05: 29 CC-A rows, **24 open**)

| plan row | item | kind | state |
|---|---|---|---|
| sprint 1g | `B-P19-PLAN-TO-HISTORY` (`#1126`) | batch | QUEUED — starts when `PHASE_19_PLAN.md`'s last in-flight row closes (Langston R2-Q1 (a), 2026-09-30) |
| 4.55 | ✅ **CLOSED 2026-09-09** — `B-DEPLOY-DRIFT-LINE` (`#1002`) | batch | all four criteria met |
| 3b.h-3 | **`B-TSC-GUARD-DETERMINISM`** (`#1019`) | batch | ⭐ **KYLE-ASSIGNED 2026-09-07**, on his rule *"whoever implemented the most recent push/deploy guard"*. The tsc-baseline guard refused a push containing ZERO TypeScript, citing 209 groups dropping below baseline; running the checker by hand seconds later returned OK on identical 377-vs-377 totals, and a retry passed with nothing changed. ⛔ **CC-C wrote it up as a HYPOTHESIS, not a finding, because it predicts a DETERMINISTIC refusal and the retry passed** — something is non-deterministic between invocations and they did not find it |
| 4.56a | ✅ **CLOSED 2026-09-11** — `B-CANONICAL-BRIDGE-CHURN` (`#402`) | batch | U-1 met; five residuals at `P19-B12` |
| 4.56 | ✅ **CLOSED 2026-09-08** — **`B-DRIFT-RUNTIME-PREDICATE`** (`#1016`) | batch | **Langston's Step-8 finding.** The drift gate calls `server/ client/ shared/` "runtime" — a directory convention — while `dt-deploy` also runs `npm ci`, the build configs and **`drizzle/migrations/**`**. Measured latent: 3 of the last 400 commits touch a deploy-executed path and all 3 carry `server/` too |
| 4.57 | **`B-TASK-LIST-SLOT`** (`#1009`) | batch | ✅ **CLOSED 2026-09-18 — P5 passed, Langston confirmed.** Kyle fixed this position 2026-09-05 |
| 4.58 | `B-SCHEDULER-FIRST-TICK` (`#1039`) | batch | found 2026-09-11; starts when 4.57 closes (rule 23) |
| 4.6 | **`B-RULES-LAYER`** (`#998`) | batch | ⚠️ **SUPERSEDED ORDER: Kyle directed this to follow `B-WAKE-QUIET`, then on 2026-09-05 put `B-TASK-LIST-SLOT` ahead of it.** Still his; just not next. Failure condition pre-registered |
| 1 | `B-RULES-1e` | batch | **IN FLIGHT, parked at Step 2** with Langston |
| 6 | `B-MEASURE-GATE` (legs beyond leg 2) | batch | Step 1 approved, in flight at Step 2 |
| 8 | `B-GOV-REPORTING` | batch | ⛔ **PUSHED, UNREVIEWED — a review gate is owed on work already on the branch** |
| 12.1 | rulings-durability fix (`#671`) | sub-item | **FIRST BREAK** — exempt from the sequencing |
| 12.2 | lookalike register (`#672`) | sub-item | **FIRST BREAK** |
| 4.7 | `B-HEARTBEAT-RESCOPE` (`#999`) | batch | Langston's condition from `#995` |
| 4.8 | `B-SLOT-PLACEMENT-CHECK` (`#1009` P2) | batch | the slot-time half, split out of 4.57 at Step 2 · input: `scripts/governance-checker/checker.mjs` `planRowsByBatch` (B-PLAN-CURRENCY-CHECK) |
| 3.5 | `B-INSTRUMENTS-OVER-RULES` | batch | ✅ CLOSED 2026-10-01 |
| 4 | `B-REVIEWER-LOOP` (`#758`) | batch | placed 2026-08-28 |
| 5 | `B-CHUNK-ADDRESSING` (`#749`/`#761`) | batch | placed 2026-08-29 |
| 6.5 | `B-STATE-ASSERTION-LINT` | batch | placed 2026-08-31 |
| 6.6 | `B-CLAIM-REDERIVE` | batch | placed 2026-09-02 |
| 7 | `B-EXIT-LATCH-INVESTIGATION` (`#732`) | investigation | placed by Kyle, after `B-MEASURE-GATE` |
| 8.7 | `B-ALERT-WINDOW-EXPIRY` | batch | Langston §13 home |
| 9 | `B-EOL-NORMALISE` (`#751`) | batch | queued |
| 10 | `B-GATE-GUARD` (`#744`) + `B-ISSUE-BLOCK-GUARD` (`#745`) | batch | queued — ⛔ **now also carries `#754`'s three unbuilt checker legs, returned to priority by the `#1005` tripwire hit** |
| 11 | `B-CREW-BOARD-REMOVAL` | batch | ⛔ **GATED ON KYLE** (Infra Claude's onboarding is his call) |
| 11.5 | `B-TRADING-ENGINE-REMOVAL` (`#578`) | batch | held behind the retired-score work |
| 11.6 | `B-FINALSCORE-TELEMETRY-RETIRE` (`#582`) | batch | Langston Step-4 deferral from `#558` |
| 12.3 | `B-DECISION-RECORDS` | batch | after the rules arc's substantive legs |
| 12.4 | `B-CATALOG-1` | batch | after 12.3 |
| 12.5 | `B-CATALOG-2` | batch | after 12.4 |
| 12.6 | decommission residue (rule-18 removal) | batch | after 12.4 |

### ➕ NEXT, AND NEW HOMES FROM `B-GOV-REPORTING` (2026-09-29)
- ✅ **`B-PLAN-CURRENCY-CHECK` CLOSED 2026-09-30** (Step 11 CONFIRMED, Langston; report `Claude Comms and Packages/Batch Completion/B_PLAN_CURRENCY_CHECK_COMPLETION_REPORT.md`). **Standing: read the W41 census row (Monday 2026-10-05, first tick at or after 09:00Z) — A2's first live read; it fails if every W40 item reads never surfaced.** **Next: `B-CENSUS-OWNERLESS-TRIAGE` (sprint row 1n, `#1139`).**
- ✅ **CLOSED 2026-12-07: `B-PRUNE-REASON-AUDIT`** (`#1114`; Step 11 CONFIRMED by Langston 1579307946653786153) — sprint plan row 1a, after row 1: the 69 + 5 UNCONFIRMED prune reasons audited item by item. Split out of row 1 by Langston at its Step 1. Keeps the sprint plan true: the checker requires a batch close to touch its own plan line; a weekly census alert; the inventory scripts that wrote the governed docs deleted by `B-PLAN-CURRENCY-CHECK` (`plan_doc.py`, `sort.py`, `order.py` with its frozen coverage assertion, and `push_keys.json`; `DELETED_COMPONENTS_LOG`); an audit of the inventory's UNCONFIRMED prune reasons; a census of the homes that still carry a date (fourteen HOME lines, CC-C's, handed to their owner).
- ▶ **QUEUED: `B-BATCH-ID-ALIAS-GRAMMAR`** (`#1116`) — sprint plan row 1b: one naming source for batch ids, so F-G/T ids stop being invisible to the checker. Langston, Step-2 part 1.
- ▶ **QUEUED: `B-ISSUE-ID-COLLISION`** (`#1121`) — sprint plan row 1f (after 1b): issue numbers that carry two different issues, measured then renumbered with their owners, every citation repaired. Langston, Step-2 part 4.
- ▶ **QUEUED: `B-INVENTORY-SCRIPT-ROOT-REDIRECT`** (`#1119`) — sprint plan row 1c: every script in `scripts/inventory/` takes its repo root from the environment and refuses to run without it (eight still point into NEW Claude's clone, two write governed files); `kyle_decisions.json` moves to a governed home. Langston, Step-2 part 3.
- ▶ **QUEUED: `B-PLAN-WINDOW-EXPIRY`** (`#1120`) — sprint plan row 1d: finished lines leave the plan's *Running now* table (the report-link check cannot see a finished line that names its report). Langston, Step-2 part 1 r2.
- ▶ **QUEUED: `B-TRADE-RECORD-RETENTION` close-out** (`#1122`, alert `c5cf4a87`) — sprint plan row 1e: write up legs 1-2, rewrite the storage policy's §C body, fix the stale documents and comment, state leg 3 as an output. Ownership vs the pre-live inventory (CC-B) settled first. Langston 2026-09-30.
- ~~AFTER LIVE: `B-DRIFT-UNCAPPED-DIFF`~~ (`#1117`) — **withdrawn 2026-09-30: added to Infra Claude's `B-CREDENTIALS-PRIVATE-REPO` drift conversion.** Mine still: read back `d9caf6f5`/`9acca871` after they clear and confirm the monitor cleared them.
- **After live, crew tooling (`PRE_LIVE_SPRINT.md`):** `B-RULES-CHANGE-CLASS` (the rules_change class, before `B-GATE-GUARD`) · `B-CHECKER-BLOCK-GATE` (`#1107`, gated on measuring the checker's precision) · `B-GOV-LEDGER-GRADE` (`#1099`).
- ✅ **`#947` `B-GOV-CLASS-PARSE` CLOSED 2026-09-29 as `#968`'s duplicate** (Langston) — the parser fix is CC-C's `B-CHANGE-CLASS-PARSER`.

### ➕ IN FLIGHT AND SLOTTED — the pre-sprint pair and their homes (2026-09-30 / 10-01; order is the sprint plan's, which is the authority)
- ✅ **`B-CODEX-FAILOVER` CLOSED 2026-10-13** (`#1192`, sprint row 1y; Step 8 PROCEED and Step 11 CONFIRMED by Coltrane; code `25d7bcf2e`; report ref `b4f6fbc66`; 41/41 tests; live switch S1 complete). Completion report: `Claude Comms and Packages/Batch Completion/B_CODEX_FAILOVER_COMPLETION_REPORT.md`; remaining automation is row 1z.
- ▶ **QUEUED: `B-CODEX-FAILOVER-AUTOMATION`** (`#731`, sprint row 1z) — replace the manual wake/alert/hook substitutes, bind handover receipts to their supplying session, prevent reviewer-control commands from waking the reviewer, and add first-class Codex/Coltrane board identities; after row 1y.
- ✅ **`B-TOKEN-BURN-CUT` CLOSED 2026-10-01** (`#1127`, sprint row 1h; Step 8 CONFIRMED by Langston, Step 11 CONFIRMED by Langston; report `Claude Comms and Packages/Batch Completion/B_TOKEN_BURN_CUT_COMPLETION_REPORT.md`). Sessions are woken only by a message for them.
- ✅ **`B-WAKE-ARM-EXCLUSIVE` CLOSED 2026-10-02** (`#1140`, sprint row 1o; Step 8 and Step 11 CONFIRMED by Langston; report `Claude Comms and Packages/Batch Completion/B_WAKE_ARM_EXCLUSIVE_COMPLETION_REPORT.md`). One wake watcher per session, enforced by a lease.
- ✅ **`B-WAKE-OWNER-LOSS-VISIBLE` CLOSED 2026-10-06** (`#1142`, sprint row 1p; Step 8 and Step 11 CONFIRMED by Langston; report `Claude Comms and Packages/Batch Completion/B_WAKE_OWNER_LOSS_VISIBLE_COMPLETION_REPORT.md`). A lost alert routing is recorded and shown to the session that lost it.
- ▶ **QUEUED: `B-ALERT-OWNER-ON-ROW`** (`#1137`) — sprint row 1l: each alert's owner on the alert record itself, so Langston stops re-guessing it.
- ▶ **QUEUED: `B-FEATURE-WATCH-ROUTING`** (`#1128`) — sprint row 1i: a feature-watch finding that changes how sessions operate gets a disposition the day it is surfaced.
- ▶ **QUEUED: `B-GOV-ENROLMENT-WINDOW-OBJECT`** (`#1133`) — sprint row 1j: the checker's enrolment window becomes a chosen object, not the last 300 commits.
- ▶ **QUEUED: `B-EXCEPTIONS-CONFIRMER-GRAMMAR`** (`#1203`) — sprint row 1j1, after 1j (placed 2026-10-17 by NEW Claude on Langston's ruling): the exceptions parser must read the confirmer cell's leading word, not the whole string, and the V2 parser flip gets a placed home.
- ▶ **QUEUED: `B-PLAN-ROW-DISAPPEARANCE`** (`#1134`) — sprint row 1k: deleting a batch's plan row must not silently resolve its plan alert.
- ✅ **`B-CENSUS-OWNERLESS-REMAINDER` CLOSED 2026-10-08** (`#1167`, sprint row 1s; Step 8 and Step 11 CONFIRMED by Langston; report `Batch Completion/B_CENSUS_OWNERLESS_REMAINDER_COMPLETION_REPORT.md`) — the 48 placed-but-ownerless issues: 3 closed with citations, 45 given an owner and handed over by number; the census lists any that reappear ("placed but ownerless", 0 live).
- ✅ **`B-LEDGER-TAIL-DISPOSITION` CLOSED 2026-10-08** (`#1169`, sprint row 1u; Step 8 and Step 11 CONFIRMED by Langston; report `Batch Completion/B_LEDGER_TAIL_DISPOSITION_COMPLETION_REPORT.md`) — `#395`/`#398` closed with citations; the census lists an open issue whose last cell says it is finished.
- ✅ **`B-WAKE-LEASE-PID-REUSE` CLOSED 2026-10-08** (`#1179`, sprint row 1w; Step 8 and Step 11 CONFIRMED by Langston; report `Batch Completion/B_WAKE_LEASE_PID_REUSE_COMPLETION_REPORT.md`) — the wake lease must not read a reused pid owned by another account as our live watcher.
- ✅ **`B-AFTERLIVE-TOTAL-RULE` CLOSED 2026-10-11** (`#1180`, sprint row 1x; Step 8 and Step 11 CONFIRMED by Langston; report `Batch Completion/B_AFTERLIVE_TOTAL_RULE_COMPLETION_REPORT.md`) — the after-live list recounted by its own rule (224), the weekly census re-counts it (`al`), and the census size test now carries every key a real census ships.
- ✅ **`B-WAKE-SELF-ADVANCE-LEAD` CLOSED 2026-10-08** (`#1177`, sprint row 1v; Step 8 and Step 11 CONFIRMED by Langston; report `Batch Completion/B_WAKE_SELF_ADVANCE_LEAD_COMPLETION_REPORT.md`) — a reply from Langston's own review queue opens with the requester's name; installed on his bridge 04:55Z; OBJ-4 (the first such reply, live) on alert `3668b78b`.
- ✅ **`B-WAKE-STATE-UNSAVED-LOUD` CLOSED 2026-10-07** (`#1151`, sprint row 1r; Step 8 and Step 11 CONFIRMED by Langston; report `Batch Completion/B_WAKE_STATE_UNSAVED_LOUD_COMPLETION_REPORT.md`) — the wake watcher says so when it cannot save or read its place, and still ends its run.
- ✅ **`B-CENSUS-OWNERLESS-TRIAGE` CLOSED 2026-10-07** (`#1139`, sprint row 1n; Step 8 and Step 11 CONFIRMED by Langston; report `Batch Completion/B_CENSUS_OWNERLESS_TRIAGE_COMPLETION_REPORT.md`) — the 55 ownerless issues each closed with a resolvable citation or given an owner and a plan row; the census now sees deeper row ids. Follow-ups placed: row 1s `B-CENSUS-OWNERLESS-REMAINDER` (`#1167`), row 1q (`#1162`), row 1r (`#1151`, in flight).

### ➕ SCORES — NEW ROWS PLACED BY LANGSTON 2026-10-02 22:24Z / 22:29Z (`02175100e`, `4213136d4`; record `Claude Comms and Packages/Scope Files/CONFIDENCE_SCORING_PROVENANCE_2026-10-02.md` §7). Order is the sprint plan's.
- ▶ **QUEUED: row 144a, `#399` (c)** — close the xStock DBS-score gap (strong-trend xStock reaches the Net Expectancy kernel with no DBS score, so pWin floors at 0.40). After row 144; **a hard prerequisite for xStock live — done before row 198**; the first step re-measures whether the gap is still open.
- ▶ **QUEUED: row 148, `B-RETIRED-SCORE-REMOVAL`** (roadmap 16.7, carries `#525`) — already mine; it clears the retired-score wiring that 148a builds after.
- ▶ **QUEUED: row 148a, `B-PWIN-CALIBRATION`** (`#399` (a) + (e)) — rebuild predictive confidence as a calibrated probability of winning, with the model score it calibrates (Kyle ratified 2026-07-13: a REBUILD, not a retirement); cell = asset class; ACTIVE population; input hygiene first (`#1141`'s never-count rows and pooling, plus a pWin-corpus fence test). After row 148, before row 149.
- ▶ **QUEUED: row 148b, `#399` (d)** — selection-IC go / no-go on the ranker; after 148a; its verdict object is CC-B's R-multiple ranker (row 135), which its no-go can kill. (148c, fractional Kelly, is ANALYST Claude's.)

### ⛔ OPEN LOOPS THAT ARE NOT BATCHES — they have no row and will be lost if they are not listed here
- ✅ **Langston's `AWAITING KYLE` block (his MEMORY :23) — ANSWERED BY KYLE 2026-07-10** (Discord messages `1525131232940130386` and `1525135850265120838`, `kind=''`): the checker may block work, real issues only (the blocking is now `#1107` `B-CHECKER-BLOCK-GATE`, mine, after live); a closing records why, with references; the pending-verification state. Only his memory line was stale; its replacement text is Langston's own and lands with `B-GOV-REPORTING`'s Step 10. The 📊 REPORT label is the one thing put back to Kyle (2026-09-29). *(This line had said the block was re-homed to Infra Claude on 08-30 — wrong: Kyle's 08-30 re-home was the MEMORY trim.)*
- ⛔ **OWED TO LANGSTON: the alert-verb design (`#982`)** — two questions put to him and unanswered: must a hold leave the back-off untouched, and must it require an existing ack so it can never orphan.
- **`#761`** — the comms outage; evidence kept at `/root/evidence/761/`, **cause still unknown.**
- **Ten unread diagnostic-buffer helpers in `market-scanner.ts`** (found 2026-09-18 by the code search tool's own diagnostics; Replit-era `92d11cff3`; no ledger entry) — **a rule-18 provenance read + state-write census, before calling them dead.** Run it before `B-SCHEDULER-FIRST-TICK` Step 2 (row 4.58). Record `#1038`.
- **Event-wait alerts I own** (`23f004a4`, `f6ae5419`, `c5cf4a87`, `2b0a4688`, `27860643`) — **acked = silenced** (`#982`); Kyle 2026-09-02: nothing urgent, slot them.
- **`#1001`** — raised by me, **owned by CC-C**: staging's deploy gap. Re-measured 2026-09-05 (see below); not mine to close.

### ✅ CLOSED SINCE THIS FILE WAS LAST WRITTEN
- **`B-WAKE-HEARTBEAT-CONTROL-DATE`** (`#1162`, sprint row 1q) — CLOSED 2026-10-16. The heartbeat's daily check-in is decided from files and pages only for a real miss; proven live over three runs. Spawned `#1202` (row 1qa, the wake log's bound) and three filter items on row 1z.
- **`B-B75-COUNT-GATE`** (hotfix, `#1195`) — CLOSED 2026-10-17. Verified by the 02:15Z sweep (the one-minute bars at their true 264,960 after 27 nights at 240,000); Langston confirmed 02:37Z. The parent `B-B75-EXPORT-COMPLETENESS` follows.
- **`B-MUTATING-ROUTES-AUTH`** (`#1228`, hotfix, Kyle 2026-10-21 option 2) — ✅ VERIFIED 2026-10-21, deployed `d307debe5`: the thirteen server addresses that change something now require a login. Note `Claude Comms and Packages/Batch Completion/B_MUTATING_ROUTES_AUTH_COMPLETION_NOTE.md`. The read-only remainder is Infra Claude's (row 197a).
- **`B-STATUS-BOARD`** (`#1227`) — **IN FLIGHT, Step 8 (2026-11-05), Kyle-assigned 2026-10-20 at the front of my queue:** the phone status board on staging. My agreed pre-sprint list is this one item.
- **`B-B75-EXPORT-COMPLETENESS`** (architecture, `#1195`) — ✅ CLOSED 2026-10-18 (Langston Step-11 CONFIRMED at `4cf4439de`). Forward-only by Kyle's decision: every new archive copy carries its proof (4 of 576 proven on 10-18). Report: `Claude Comms and Packages/Batch Completion/B_B75_EXPORT_COMPLETENESS_COMPLETION_REPORT.md`. Follow-up `B-B75-SCRIPT-TEST-HARNESS` (`#1208`) is CC-B's.
- **`B-TASK-LIST-SLOT`** (`#1009`, row 4.57) — CLOSED 2026-09-18. P5 passed 3 of 3 at close (1 caught by the check, 2 unprompted); Langston confirmed. Slot-time half is row 4.8.
- **`B-DEPLOY-DRIFT-LINE`** (`#1002`, row 4.55) — CLOSED 2026-09-09. All four criteria met; `#1021` folded in.
- **`B-CANONICAL-BRIDGE-CHURN`** (`#402`, row 4.56a) — CLOSED 2026-09-11. Langston ruled U-1 met. Five residuals at `P19-B12`; spawned `#1039`.
- **`B-WAKE-QUIET`** (`#995`, row 4.5) — CLOSED 2026-09-05. Langston confirmed. Spawned rows 4.55, 4.6, 4.7 and `#1005` (this batch skipped its own Step 2).

---


> **Kyle asked for the running list in one place, in words he can read (2026-09-02).** The authoritative ORDER is `PHASE_19_PLAN.md` §governance; this file is that list read from CC-A's seat with each item's PURPOSE in plain language. When the two disagree, the plan wins and this file is corrected. **Nothing here adds a rule: every item is a tool, a format, a removal, or an investigation.** Rows have positions, not dates (§9.4).

## 0. Where Kyle last had the thread, and what happened since
On 30 August we agreed to stop adding rules and give the sessions **tools**. The first tool was the **code search server**: it answers *"does this exist / who calls it / is it reachable"* from the compiler's own map instead of a text search — installed and proven. Cataloguing every surface a session searches showed that most real search mistakes are not in the code but in the **documents**, and that they come in **three shapes**: a search that finds one plausible answer and stops; a read that is not the whole population (the last fifty lines taken as "all of it"); and a silence treated as evidence. **The measurement-gate batch (closed 2026-09-02) built hooks for the second and third shapes.** The first shape, in prose, has no tool — it is what the second reader is for.

## 1. The governance programme — CC-A's rows, in plan order
| # | batch | what it is FOR, plainly | how it helps (tool / format / removal) | state |
|---|---|---|---|---|
| — | **`B-INSTRUMENTS-OVER-RULES`** (the tools-not-rules batch Kyle remembers) | DONE: the code search server; the search habits measured. OPEN: strip a 116-line *"here is how I got this wrong"* comment out of a live source file (a comment says what the code does, not the batch's confession); change WHAT LOADS into a session so it reads the repo-wide rules plus only the rules for the area it touches, instead of everything | a tool + a removal + a loading change | ✅ CLOSED 2026-10-01: the code search tool works and went unused (pre-registered measure FAILED); the review-history comment cleaned; path-scoped loading moved after live with B-RULES-1e |
| 1 | `B-RULES-1e` | measure what actually loads at a session start, then reorder so the important things arrive first | a measurement then a reorder | parked at its audit step until the items Kyle placed ahead of it clear |
| 4 | `B-REVIEWER-LOOP` (#758) | today "a fresh reader checks it before Langston" is a discipline each session must remember; this makes it ONE COMMAND that runs the reader, records the round, and refuses to send a dispatch that skipped it | a tool — **the direct fix for retract-and-re-retract chatter: the correction happens BEFORE anything is announced** | placed 08-28 |
| 5 | `B-CHUNK-ADDRESSING` (#749/#761) | long Discord dispatches get split and lose their addressee; the 30 August comms outage is still unexplained | a fix + an investigation | placed 08-29 |
| 6 → leg 3 | `B-MEASURE-GATE` leg 3 | the rules the new hooks now ENFORCE become one-line pointers in the rules file instead of paragraphs (this REMOVES text), plus two small blind spots the hooks' own records showed on 09-02 (#984 a/b/c) | a removal + two small hook fixes | opens after leg 2's observation window is judged |
| 6.5 | `B-STATE-ASSERTION-LINT` (#978) | a tool that flags sentences in our documents that assert a LIVE value ("Langston runs model X") with nowhere to read it from — one such sentence was wrong for 17 days | a tool | placed 08-31 |
| 6.6 | `B-CLAIM-REDERIVE` (#981) | at the end of a turn, an independent process re-derives any load-bearing number in the session's final message against the actual data — the part the measurement gate cannot do (it sees command results, not claims) | a tool | placed 09-02, after leg 3 |
| 7 | `B-EXIT-LATCH-INVESTIGATION` (#732) | a trading question: are trades that hold past their target a labelling artefact or a real exit defect | an investigation — no fix until understood | placed 08-27 |
| 8 | `B-GOV-REPORTING` | four small things: (iii) the governance ledger has no BLOCKED state, so a correct "blocked" reads as a missed document (the 09-02 false alarm); (iv) the per-turn alert read says "last 50 lines" in four places and must say "whole file" (#980); (v) acknowledging an alert that waits for an event SILENCES it and there is no undo — add the command (#982); (vi) infrastructure work has no change-class that fits it (#985, now CC-B's placed item, tracked here) | three formats + one small command | landed 08-26; (iii)-(vi) open |
| 9 | `B-EOL-NORMALISE` (#751) | 119 files store one line-ending style and check out another, so size checks against the cap read falsely "over" | a one-time clean-up | placed |
| 10 | `B-GATE-GUARD` + `B-ISSUE-BLOCK-GUARD` (#744/#745) | mechanise *"fetch before you compare"* and *"mint issue numbers from your own block"* — **09-02 produced TWO issue-number collisions in one day** | two hooks | placed — **CC-A recommends pulling forward to right after the July sweep** |
| 11 | `B-CREW-BOARD-REMOVAL` | delete the retired crew-board code | a removal | gated on Kyle |

**Same programme, not mine:** 2 `B-CROSS-SESSION-BLEED` (CC-B, closed 09-01) · 2.4 `B-ALERT-ACTOR-ALLOWLIST` (#987, CC-B, in flight) · 3 `B-GDRIVE-UNMOUNT` (Infra Claude) · 7.5 `B-HOOK-ESTATE-VERSION` (CC-C) · #946 Langston's memory-file trim (Infra Claude).

## 2. What the programme has ALREADY shipped against Kyle's diagnosis
Kyle's diagnosis (08-20 → 08-31): every step burns time on sessions announcing mistakes, retracting, then retracting the retraction — in chat — and rules against it do not stop it because rules fire at ANNOUNCE time while the mistake happens at MEASURE time.
| shipped | what it stops |
|---|---|
| self-correction is ONE LINE plus a trailer on the commit; the reasoning goes in the commit or the issue, never in Kyle's chat (`CONDUCT.md` §7) | paragraph-long retractions in chat |
| silence is the default; one fixed report format per step with a `#` header (`CONDUCT.md` §5-6) | narration of every wake and every Langston round-trip |
| "review against the OBJECT, not your memory" + a fresh reader before anything goes to Langston (`CONDUCT.md` §6b; the step skills; Kyle's standing approval 08-27/08-31) | the announce-then-retract cycle — corrected in a reader round nobody narrates |
| the mistake-pattern index + weekly pass, top pattern promoted to `CONDUCT.md` §13 | the same mistake re-learned by every session |
| the code search server (surface 1 of the search catalogue) | "does this exist" answered from a text search |
| **hooks that fire at MEASURE time** — bad measurement shapes, stale fetch, uncited CI, result-vs-request, the whole-file alert read, the hook self-test (`B-MEASURE-GATE` leg 2, closed 09-02) | the "right name, wrong thing" class — 44 % of one week's recorded mistakes; a live window now measures whether the guards are useful |
| the always-loaded rules slimmed; step detail moved into eleven step-skills | rules paid for on every compaction that fire once |

## 3. Outside the governance programme — CC-A's other open items
| item | what it is, plainly | state |
|---|---|---|
| **`B-JULY-RETENTION-SWEEP`** (plan row 6.9) | **Kyle's directive 09-01.** Reviewed 09-02: **nothing to sweep** — the overnight archive job finished July by itself on its second attempt (31 daily pieces stored and verified, the fast-storage copy released). June was the same job run by hand once, in 35 minutes, not a multi-night script. The upload step still has no automatic retry; the decision not to build one (from August the biggest table moves in small daily pieces that never hit the failing path) stands and is now written in the issues ledger (#991) instead of only on a board card | **DONE — closed as a review** |
| OBJ-4 observation window (measurement gate) | the new pre-execution guard earns its keep or is deleted: at least fifty real firings, enumerated, judged by a session that did NOT write it | open; ~1-2 weeks of normal work |
| `#761` | the 30 August comms outage — cause unknown; evidence kept on the Helsinki box | folded into row 5 |
| `#571` `B-WS-SUBSCRIBE-BOUNDARY-CLASS` | the venue price-feed subscribe boundary; obligations #44 #45 #46 (09-02: a 13.8-minute post-restart gap with no alert) | Phase 19, mine |
| `#578` `B-TRADING-ENGINE-REMOVAL` | delete the legacy trading engine that runs in neither paper nor live mode (Kyle-ruled legacy, July) | **own batch, UNPLACED — to be given a row (see §4)** |
| `#582` `B-FINALSCORE-TELEMETRY-RETIRE` | retire the report-only readers of the retired score (the prerequisite for dropping its columns) | **own batch, UNPLACED — to be given a row (see §4)** |
| Langston's `AWAITING KYLE` block | ⛔ **SUPERSEDED 2026-09-29 — see the ANSWERED line above:** this row said Kyle re-homed the block to Infra Claude on 08-30; his 08-30 re-home was the MEMORY trim. | **answered by Kyle 2026-07-10; only the REPORT label goes back to him** |
| the five event-wait alerts CC-A owns | acknowledged = silenced (#982); restored when the undo command exists | nothing urgent (Kyle 09-02) |
| `#990` (was #986) | GitHub began refusing anonymous downloads from both Hetzner servers; fixed 09-02 with two read-only deploy keys Kyle registered; left for Kyle: delete the stale Replit read/write key | resolved; Replit key = Kyle's click |

**Handed off 09-02:** `#558` A2 → CC-B / Phase 16 (Kyle) · `B-REGIME-INPUTS-LIVE` → CC-B, closed retroactively at `e3328d131`.

## 4. Placement debts
**Cleared 2026-09-02 (`ce8d25c68`):** `B-INSTRUMENTS-OVER-RULES` is plan row 3.5 · `B-TRADING-ENGINE-REMOVAL` (#578) is row 11.5 · `B-FINALSCORE-TELEMETRY-RETIRE` (#582) is row 11.6.
**Cleared 2026-09-03 (second pass):** every §5 catalogue item now has a numbered row — governance queue **12.1-12.6**. Also placed today: **4.5 `B-WAKE-QUIET`** (#995, the running-commentary fix) and **6.95 `B-ROUTINE-REHOME`** (#739, the dead daily check). **No placement debts remain.** Former text: They sit under the arc's one tracked row (`PHASE_19_PLAN` GOV-ARC #668) as a list, not as positioned rows — which is exactly the "named but not placed" failure §9.4 forbids. Next plan edit gives each a numbered row in the governance queue.

## 5. Database cataloguing and "governance to industry standard" — RECOVERED 2026-09-02
*Recovered from Kyle's voice notes (30-31 July, 7 August), the two design asks (`B_CATALOG_WHAT_WE_DO_NOT_DOCUMENT_r1.md`, `B_GOVERNANCE_REMEDIATION_PLAN_r1.md`), `RUNNING_ISSUES` #668/#671/#672/#601, `STORAGE_POLICY.md`, `PHASE_19_PLAN.md` and 103 transcript hits (17 June → 2 September). Nothing here is from memory.*

**What Kyle asked for, in his words.** 30 July: *"do we have a catalog of all of our database tables and what they're used for, what they're capturing… what system they are part of? This is something that is done as an industry standard."* 31 July: *"is there other documentation that we should be doing for our system that is industry standard that we're not doing?"* 7 August: *"we need to standardize our governance system according to industry standards… make sure that each of those have cards as well as… are in the issues file, in the road map, in the phase nineteen plan."*

### 5a. Items that already have a name and an issue number
| item | what it is FOR, plainly | state | home |
|---|---|---|---|
| **`B-CATALOG-1` — the table catalogue** (#672) | one generated page listing every table the database actually holds (read from the database itself, not from our code's idea of it), what each is for, which part of the system owns it, and which tool truly reads it. A nightly comparison fails the build if a table appears without a row, so the page cannot go stale | Langston said "proceed to scope" on 31 July; **never scoped** — no scope file, no catalog row; card sits in Backlog | in the GOV-ARC row as a name; **unplaced** in the queue |
| **the lookalike register** (part of #672) | one page of the pairs that have already caused wrong calls — a working table next to its archive copy, a shadow table next to the real one, a snapshot next to the typed columns, one log file next to another — with the one test that tells them apart | Langston: it should land "at the first break", not queue behind anything; **not built** | none of its own; **unplaced** |
| **`B-DECISION-RECORDS`** (#671) | two registers: a Decision Register (Kyle's decisions, verbatim, with date and context) and a Retraction Register (claims we made and later overturned by measurement). Harvested from the git history and the batch reports, each marked whether it was written at the time or reconstructed after | issue open, card in Backlog, **not started** | GOV-ARC row; **unplaced** |
| **the rulings-durability fix** (separable half of #671) | Langston's ~3,000 Discord rulings sit in ONE 19 MB file on ONE server outside git. Copy it to a read-only replica; "done" means a restore has been rehearsed once | flagged "first break" on 7 August; **no evidence it has landed** | **unplaced** — recommend pulling it to the front: it is small and the loss is irreversible |
| **`B-STORAGE-CATALOG`** (Kyle, 28 July: *"catalog everything that we're storing and where it can be found… a canonical document referenced in our system manual"*) | (1) a catalogue of every store — tables and non-table stores — in `STORAGE_POLICY.md`; (2) fix the trade record that was being hard-deleted with no archive; (3) cross-reference the reference documents from the System Manual and the System Impact Map | (1) and (3) DONE 28 July; (2) became `B-TRADE-TIER-REGISTER` (#599, closed 6 August) plus a retention leg in Backlog. **Never formally closed: no board card, no catalog row** | needs a one-line close in `BATCH_CATALOG` + card |
| **#601 — a retention decision per non-table store** | the app-local log folders (~6 GB), the trailing-state file and similar have no tier and no window; each needs a "keep how long, at what tier" decision | OPEN | homed to "`B-STORAGE-CATALOG` part (1) remainder" — a batch with no card; **unplaced** |
| **the governance tier list refresh** (rode `B-RULES-1d`) | make the tier lists match what the checker actually enforces; includes a CONTENT refresh of `STORAGE_POLICY.md` | 1d closed 25 August; **the storage-policy content refresh is not separately verified** — #668 warns it "is easy to mark done by mistake" | verify at the next `STORAGE_POLICY` touch |
| **GOV-ARC #668 — the arc's status home** | the one place that says where the whole programme stands | last updated 7 August — **stale by four closes** (1c, 1d, leg 2, `B-CLAUDEMD-SLIM`) | refresh in the next governance edit |

### 5b. Discussed, agreed useful, and never given a name or a home
| item | what it is FOR, plainly | Kyle's words / where it was discussed |
|---|---|---|
| **glossary of terms** | one page defining our component names, so a new session (or Kyle) can look a term up instead of guessing; it does NOT replace the canonical-terms rule, it backs it | 31 July: *"the glossary of terms or the dictionary of terms. We need to make sure that we are adding in."* Judged justified in the pre-scope; dropped when the remediation plan rejected it as a rule-enforcement home. **Not the same thing** — the reference page was never rejected |
| **`B-CATALOG-2` family** — the next five catalogues | (a) every log stream and how far back it reaches; (b) a **diagnostic-coverage map** — where we have diagnostics and where we are blind; (c) a census of every scheduled job and timer; (d) a catalogue of every configuration knob; (e) the ORM-vs-database drift check — 54 live tables have no definition in our code | Kyle on (b): *"where we have diagnostics and where we don't. I don't know."* Remediation plan §3.5 said "homed, not scoped" — but no issue or row exists |
| **decommission residue** | 9 leftover tables from a retired subsystem (139 MB), plus `*_backup_20251023` and `*_user_archive` tables; and 49 tables no document mentions at all — each needs the rule-18 call: delete now or schedule the deletion | catalog ask §1; only the partitioning half is in `RUNNING_ISSUES` (line ~642) |
| **three process additions from the remediation plan §4** | (i) every rules-file edit goes through a Step-4 review — no mid-batch appends; (ii) a regression test for every rule converted into a hook; (iii) measure whether an app-version change alters what loads | no record anywhere. ⚠️ (i) is a RULE — per Kyle's "no space for rules", it belongs as a hook or not at all; (ii) is a format the measurement-gate batch already followed and should be written down once as the standard; (iii) is a measurement |

**Deliberately CUT (so nobody revives them):** reshaping our existing documents into arc42 / C4 form; a written set of "quality targets". Recorded in the remediation plan §3.5.

### 5c. The order — Langston PROCEED 2026-09-02 with the `B-RULES-1e` gate LIFTED (circular: 1e is optional and parked behind these very items); written into `PHASE_19_PLAN` as governance-queue rows 12.1-12.6
*(Corrected after a fresh read against the ref, 2026-09-02: Kyle's recorded order is rules file → decision history → catalogues (remediation plan line 170) and nothing at the ref reverses it; the lookalike register is ruled NOT to queue behind the catalogue (#672 HOME); the ORM-vs-database drift check ships with `B-CATALOG-1`, not `-2` (plan line 162); the trailing-state file already has its own placed home, `B-TEC-STATE-DURABILITY` (#678), so only #601's log-folder remainder folds into the catalogue. Everything from item 3 on is ledger-sequenced BEHIND `B-RULES-1e` (queue row 1, in flight) unless that is lifted.)*
1. **rulings-durability fix** — first break, exempt from the sequencing (small; the loss is irreversible) · 2. **the lookalike register** — also first break, by Langston's ruling · 3. **`B-DECISION-RECORDS`** (#671) — Kyle's order puts decision history before catalogues · 4. **`B-CATALOG-1`** (#672) — scope it with the ORM-vs-database drift check and the glossary page inside it; close `B-STORAGE-CATALOG` on paper at the same time and fold #601's log-folder remainder in (the trailing-state file stays with #678) · 5. **`B-CATALOG-2` family** — one catalogue per small batch, the diagnostic-coverage map first · 6. **decommission residue** — a rule-18 removal batch after the catalogue names what is dead.
