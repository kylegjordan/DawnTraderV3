# PM slot check — CC-INFRA

- ref: origin/migration/aws-supabase
- ref-sha: 51989128ac63bc0d54be195aa95774eb4be90a3e
- origin-head: 51989128ac63bc0d54be195aa95774eb4be90a3e
- freshness: FRESH
- owner: CC-INFRA
- item: Birth Cap guard (B-TOKEN-WATCH-BIRTH-CAP §9i, cf59d886f): five unbuilt items — (a) on a failed OFF switch auto re-send OFF and escalate if it fails again; (b) grade a never-quiet OFF window as a page; (c) on that path disable every webhook on the key; (d) replan on actual spend when the meter runs ahead of plan; (e) keep leak days out of the launch-rate average — plus a red finding that 27 critical pages fired for 76 hours (Nov 27 21:44Z to Dec 1 09:35Z) and nobody acted
- generated: 2026-12-01T10:24:39.900Z

## 1. Open plan rows (plan order)

- section 4 row 1m (line 246) [queued] B-DT-REVIEW-SIDE-BRANCH (`#1138`) — Langston's review reader can read a review branch: `dt-review` and the backup sync fetch only `migration/aws-supabase`, so a Step-4 diff on a separate review b… — status: QUEUED
- section 4 row 5 (line 286) [queued] — batch named at Step 1 — 12.1 rulings-durability fix — status: QUEUED
- section 4 row 6 (line 287) [in_progress] B-DISK-HEADROOM (`Scope Files/B_DISK_HEADROOM_SCOPE.md`) — Months of database headroom — status: IN FLIGHT — Step 9 (status corrected 2026-11-14 from a stale "Step 4"): Stage A…
- section 4 row 7 (line 288) [queued] — batch named at Step 1 — Install the context_bridge_log 14-day TTL job — status: QUEUED
- section 4 row 11 (line 305) [queued] #521 — batch named at Step 1 — #521 — status: QUEUED
- section 4 row 12 (line 306) [queued] — batch named at Step 1 — Fix duplicated plan ids — status: QUEUED
- section 4 row 20 (line 324) [queued] B-RTB-SIGNAL-IDENTITY — B-RTB-SIGNAL-IDENTITY — status: QUEUED
- section 4 row 21 (line 325) [queued] B-VTS-CLASS-LABEL-INTEGRITY — B-VTS-CLASS-LABEL-INTEGRITY — status: QUEUED
- section 4 row 22 (line 326) [queued] B-CLOSED-TRADES-CLASS-BACKFILL — B-CLOSED-TRADES-CLASS-BACKFILL — status: QUEUED
- section 4 row 23 (line 327) [queued] #150 — batch named at Step 1 — #150 — status: QUEUED
- section 4 row 24 (line 328) [queued] — batch named at Step 1 — Exclude plain-currency and non-dollar pairs — status: QUEUED
- section 4 row 25 (line 329) [queued] B-NONFIAT-QUOTE-DENOMINATION — B-NONFIAT-QUOTE-DENOMINATION — status: QUEUED
- section 4 row 26 (line 330) [queued] B-QUOTE-ADMISSION-LEGACY-SWEEP — B-QUOTE-ADMISSION-LEGACY-SWEEP — status: QUEUED
- section 4 row 27 (line 331) [queued] B-QUOTE-LEG-INTEGRITY — B-QUOTE-LEG-INTEGRITY — status: QUEUED
- section 4 row 28 (line 332) [queued] B-PRICE-FLOOR-REVIEW — B-PRICE-FLOOR-REVIEW — status: QUEUED
- section 4 row 29 (line 333) [queued] B-VENUE-PAIRS-REINIT — B-VENUE-PAIRS-REINIT — status: QUEUED
- section 4 row 30 (line 334) [queued] B-SCAN-BREADTH-DECLINE — B-SCAN-BREADTH-DECLINE — status: QUEUED
- section 4 row 35a (line 340) [queued] B-WS-SUBSCRIBE-BOUNDARY-CLASS (`#571`) — Thread the authoritative asset class through the crypto WS subscribe boundary, so no caller can subscribe a symbol of the wrong class — status: QUEUED
- section 4 row 71 (line 399) [queued] #166 — batch named at Step 1 — #166 — status: QUEUED
- section 4 row 73 (line 401) [queued] B-SCHEDULER-FIRST-TICK — B-SCHEDULER-FIRST-TICK — status: QUEUED
- section 4 row 74 (line 402) [queued] #585 — batch named at Step 1 — #585 — status: QUEUED
- section 4 row 75 (line 403) [queued] B-STRING-TRUTHINESS-GUARDS — B-STRING-TRUTHINESS-GUARDS — status: QUEUED
- section 4 row 76 (line 404) [queued] B-GUARD-COVERAGE-AUDIT — B-GUARD-COVERAGE-AUDIT — status: QUEUED
- section 4 row 77 (line 405) [queued] B-LEARNING-SYSTEM-CENSUS — B-LEARNING-SYSTEM-CENSUS — status: QUEUED
- section 4 row 78 (line 406) [queued] — batch named at Step 1 — Dead-code reachability census — status: QUEUED
- section 4 row 81 (line 410) [queued] roadmap 16.6 — batch named at Step 1 — 16.6 Trailing-Percent Code Purge (added 2026-04-25, Kyle directiv — status: QUEUED
- section 4 row 83 (line 412) [queued] B-WS-V1-RESIDUE-SWEEP — B-WS-V1-RESIDUE-SWEEP — status: QUEUED
- section 4 row 85 (line 415) [queued] B-MODE-PREDICATE-SWEEP — B-MODE-PREDICATE-SWEEP — status: QUEUED
- section 4 row 85a (line 416) [queued] B-USER-RESOLUTION-PIN — B-USER-RESOLUTION-PIN (`#1092`) — status: QUEUED
- section 4 row 91 (line 423) [queued] B-VALIDATE-OBSERVABILITY — B-VALIDATE-OBSERVABILITY — status: QUEUED
- section 4 row 92 (line 424) [queued] B-DIAG-READ-INTEGRITY — B-DIAG-READ-INTEGRITY — status: QUEUED
- section 4 row 93 (line 425) [queued] B-FILTER-DIAG-XSTOCK — B-FILTER-DIAG-XSTOCK — status: QUEUED
- section 4 row 94 (line 426) [queued] #664 — batch named at Step 1 — #664 — status: QUEUED
- section 4 row 95 (line 427) [queued] #419 — batch named at Step 1 — #419 — status: QUEUED
- section 4 row 96 (line 428) [queued] #549 — batch named at Step 1 — #549 — status: QUEUED
- section 4 row 97 (line 429) [queued] #561 — batch named at Step 1 — #561 — status: QUEUED
- section 4 row 98 (line 431) [queued] #547 — batch named at Step 1 — #547 — status: QUEUED
- section 4 row 158 (line 530) [queued] B-SEC-HARDEN — B-SEC-HARDEN — status: QUEUED
- section 4 row 158a (line 531) [queued] B-PATH-SINK-CENSUS — B-PATH-SINK-CENSUS — status: QUEUED
- section 4 row 158b (line 532) [queued] B-AUDIT-ROUTE-AUTH — B-AUDIT-ROUTE-AUTH — status: QUEUED
- section 4 row 159 (line 533) [queued] B-SSH-KEY-CENSUS — B-SSH-KEY-CENSUS (investigation) — status: QUEUED
- section 4 row 160 (line 534) [queued] #615 — batch named at Step 1 — #615 — status: QUEUED
- section 4 row 160a (line 535) [queued] `#1013` — batch named at Step 1 — Scan commits for secrets — status: QUEUED
- section 4 row 161 (line 536) [queued] — batch named at Step 1 — Coltrane parity: a privacy check like Langston's — status: QUEUED
- section 4 row 162 (line 537) [queued] #681 — batch named at Step 1 — #681 — status: QUEUED
- section 4 row 163 (line 538) [queued] #168 — batch named at Step 1 — #168 — status: QUEUED
- section 4 row 164 (line 539) [queued] P19-B12 — P19-B12 — status: QUEUED
- section 4 row 166b (line 549) [queued] B-XSTOCK-WEEKEND-POSTURE (`#531`, folding `#583`(a)) — xStock weekend posture: stop opening new positions before a scheduled closure — status: QUEUED — evidence leg due after 2026-11-13 close (KD-74)
- section 4 row 174 (line 558) [queued] #619 — batch named at Step 1 — #619 — status: QUEUED
- section 4 row 175 (line 559) [queued] B-DASHBOARD-AUTH-RACE — B-DASHBOARD-AUTH-RACE — status: QUEUED
- section 4 row 178 (line 567) [queued] — batch named at Step 1 — Resize the staging server one step up before live — status: QUEUED
- section 4 row 193 (line 595) [queued] — batch named at Step 1 — Provision the live Kraken API key — status: QUEUED
- section 4 row 197a (line 601) [queued] B-TOKEN-WATCH-AUTH (`#1228`) — The token-watch summary on staging answers without a login, though its code says it is behind one: put the login check on that one route, with a no-login contr… — status: QUEUED

## 2. Pre-sprint rows

- stage 0 — clear the plates (Infra Claude) order 4a (line 94) B-LANGSTON-TWO-WORKERS — status: IN FLIGHT — Step 1 APPROVED 2026-11-06 … — waiting on: Infra Claude
- stage 0 — clear the plates (Infra Claude) order 5 (line 96) B-TOKEN-WATCH-FOLLOWUP-MEMORY — status: IN OBSERVATION — Step 9 of 11: the foll… — waiting on: Infra Claude (after B-LANGSTON-CLAUDEMD-RESIDUAL)
- stage 0 — clear the plates (Infra Claude) order 5b (line 102) B-CONVERSATION-INDEX — every crew conversation, as far back as we have files (including t… — status: QUEUED — inputs gathered (`Langston Des… — waiting on: Infra Claude
- stage 0 — clear the plates (Infra Claude) order 6 (line 103) B-CREDENTIALS-PRIVATE-REPO — status: IN FLIGHT — OBJ-1 closed 2026-10-13. `#… — waiting on: Infra Claude (after B-LANGSTON-CLAUDEMD-RESIDUAL)
- stage 0 — clear the plates (Infra Claude) order 7 (line 104) B-CREW-ACCESS-HARDEN — status: PARKED — Step 9, paused by Kyle 2026-10… — waiting on: Infra Claude (after the current batches)
- stage 0 — clear the plates (Infra Claude) order 8 (line 105) B-LANGSTON-CONTEXT (increment 2) — status: PARKED (chunk 1 closed; the rest partly… — waiting on: Infra Claude (re-scope against B-LANGSTON-RELIEF), then Kyle
- stage 0 — clear the plates (Infra Claude) order 10a (line 108) B-DEPLOY-WINDOW-GUARD — status: IN OBSERVATION — Step 10 of 11 since 20… — waiting on: Infra Claude (observation: starts at the first window filed…
- stage 0 — clear the plates (Infra Claude) order 11 (line 109) B-LANGSTON-MEMORY-NOTICES — status: ~~QUEUED~~ MOVED to the after-live list… — waiting on: Kyle
- stage 0 — clear the plates (Infra Claude) order 12 (line 110) B-AGENT-INVOKE-FAILURE-NOTICE — status: IN FLIGHT — Step 3 (scope r2a `c1387cae… — waiting on: Kyle
- stage 0 — clear the plates (Infra Claude) order 13 (line 111) B-AGENT-PRIVATE-TMP — status: ~~QUEUED~~ MOVED to the after-live list… — waiting on: Kyle
- stage 0 — clear the plates (Infra Claude) order 14 (line 112) B-LANGSTON-REPOST-FAILED — status: ~~QUEUED~~ MOVED to the after-live list… — waiting on: Kyle (and after B-AGENT-PRIVATE-TMP)
- stage 0 — clear the plates (Infra Claude) order 15 (line 113) B-ALERT-LANE-LEDGER-OWNER — status: ~~QUEUED~~ MOVED to the after-live list… — waiting on: Kyle
- stage 0 — clear the plates (Infra Claude) order 16 (line 114) B-LANGSTON-RECONCILE-VERB — status: ~~QUEUED~~ MOVED to the after-live list… — waiting on: Kyle
- stage 0 — clear the plates (Infra Claude) order 17 (line 115) B-CHAPLET-DELETE — status: ~~QUEUED~~ MOVED to the after-live list… — waiting on: Kyle
- stage 0 — clear the plates (Infra Claude) order 19 (line 116) B-TOKEN-WATCH — status: IN FLIGHT - free-tier baseline collecti… — waiting on: Infra Claude
- stage 0 — clear the plates (Infra Claude) order 19a (line 117) R-KRAKEN-OPENING-RANGE — backtest, passive observation and read-only DawnTrader staging p… — status: IN FLIGHT — Step 2. Use DawnTrader stag… — waiting on: INFRA with Coltrane review and OLD staging coordination. Pr…
- stage 0 — clear the plates (Infra Claude) order 20 (line 118) B-CREW-STATUS-2 — status: PARKED (after live; it and #670 dissolv… — waiting on: nothing

## 3. Task list

task-list: UNPARSEABLE (| batch | stalled at | waiting on | note |)

First table, verbatim:

| batch | stalled at | waiting on | note |
|---|---|---|---|
| ⏳ **`B-DEPLOY-WINDOW-GUARD`** (`#1249`, plan §0 Infra order 10a, KD-56) | **Step 10 — IN OBSERVATION** (installed 2026-11-13) | the first real in-window deploy; the first stale window; NEW Claude's first register rows | report `Batch Completion/B_DEPLOY_WINDOW_GUARD_PROGRESS_REPORT.md` §3 holds the pre-registered criterion |
| ✅ ~~`B-DTREVIEW-ABSENCE-PROVENANCE`~~ (`#1181`, plan row 1w1) | **CLOSED 2026-11-14** (Langston CONFIRMED Step 11) | — | record `Change Lists/B_DTREVIEW_ABSENCE_PROVENANCE_CHANGE_LIST.md`; the live by-id fetch is unproven until a real side-branch review lands in the sync gap |
| ✅ ~~`B-SIZE-WATCH-BREACH-ALARM`~~ (`#1215`, plan §0 Infra order 10, KD-50) | **CLOSED 2026-11-14** (Langston CONFIRMED Step 11) | — | breach/missing/archive/tamper each their own alert; none has fired live yet (fixtures + drill carry them) |
| ✅ ~~`B-TOKEN-WATCH-STORAGE`~~ (`#1132`, Kyle D-2 2026-11-04) | **CLOSED 2026-11-06** (installed; Langston CONFIRMED Step 11) | — | report `Batch Completion/B_TOKEN_WATCH_STORAGE_COMPLETION_REPORT.md`; warn row `7b19347d` standing → FOLLOWUP-MEMORY P10/P15; pager-failure gap P16 |
| ✅ ~~`B-WAKE-OPENING-LIST`~~ (`#1241`, Kyle KD-20 + KD-21, 2026-11-04) | **CLOSED 2026-11-06** (installed `f38220b83`; Langston CONFIRMED Step 11) | — | report `Batch Completion/B_WAKE_OPENING_LIST_COMPLETION_REPORT.md`; A6 (Coltrane cannot wake Langston) with Kyle via PM; bridge-error finding folded into B-AGENT-INVOKE-FAILURE-NOTICE (#1198) |
| ▶ **`B-LANGSTON-TWO-WORKERS`** (KD-44, Kyle 2026-11-05; plan §0a Infra order 4a) | **Step 4** — built at `82c03b2c3` (CI 4/4); Langston two parts + Coltrane concurrency pass | Langston, Coltrane | two review workers with per-batch lanes; a wait AND review-quality window before vs after (Kyle) |
| ✅ ~~`B-LANGSTON-MEMORY-WRITE-FENCE`~~ (`#1234`, Kyle-placed 2026-11-04) | **CLOSED 2026-11-06** (installed `fe3c4ad1f`; Langston CONFIRMED Step 11) | — | report `Batch Completion/B_LANGSTON_MEMORY_WRITE_FENCE_COMPLETION_REPORT.md`; the fence's page never fired (drill offered to Kyle via PM); §10.b exit-8 floor + exit-6 wording → `B-LANGSTON-TWO-WORKERS` |
| ✅ ~~`B-TRANSCRIPT-ARCHIVE`~~ (KD-47, plan §0a Infra order 4b) | **CLOSED 2026-11-10** — all seven objectives green; Coltrane CONFIRMED Step 11 at `6d9535aa` | — | report `Batch Completion/B_TRANSCRIPT_ARCHIVE_COMPLETION_REPORT.md`; Codex/reviewer-history expansion remains after live under `#1238`; board Review-field access gap remains under B-CREW-ACCESS-HARDEN |
| ▶ **`B-CREDENTIALS-PRIVATE-REPO`** (`#1023`, plan §0 Infra order 6) | parent in flight; `#1117` diagnostic and GB-8 `#463` closed | nothing | Deployer pin and GB-8 verified by Coltrane. OBJ-2 is the next parent objective in plan order |
| ✅ ~~`B-DB-READ-TOOL`~~ (KD-96, `#1259`, plan Infra order 5a0) | **CLOSED 2026-11-19** (Langston CONFIRMED Step 11) | — | report `Batch Completion/B_DB_READ_TOOL_COMPLETION_REPORT.md`; the four follow-ons finish the ban protection |
| ✅ ~~`B-TOKEN-WATCH-BIRTH-CAP`~~ (KD-90, plan Infra order 5a) | **CLOSED 2026-11-27 — Step 11** | — | Coltrane confirmed `c00388244`; shared report `a1fcd6a3a`, CI `45941919558` 4/4. `Batch Completion/B_TOKEN_WATCH_BIRTH_CAP_COMPLETION_REPORT.md`; both evidence holds continue |
| ✅ ~~`B-TOKEN-WATCH-LIQ-SHED-HOTFIX`~~ (`#1247`, hotfix) | **CLOSED 2026-11-16** (Langston Review = Approved) | — | note `Batch Completion/B_TOKEN_WATCH_LIQ_SHED_HOTFIX_COMPLETION_NOTE.md`; superseded by BIRTH-CAP's carve 0 at its install |
| ▶ **`B-TOKEN-WATCH-FOLLOWUP-MEMORY`** (`#1132`, order 5 in my §0a list) | **Step 9** — P10 observation since 2026-11-15T15:12:41Z; the 48 h read taken late 2026-11-19 (store shrank, rule did not fire, `5dedd5e1b`) | the 7-day read, 2026-11-22 | never enable Langston worker 2 |
| ▶ **`B-DISK-HEADROOM`** (plan row 6) | **Step 9; OBJ-4 production proof PASS 2026-11-12** | 12-01 direct peak | exact 14-target/19-total sweep passed; archive, hot absence and lock controls passed; alert `f8188c60-c0db-4fc2-a316-b6a4c8e59d68` carries the 12-01 02:05Z direct read |
| ✅ ~~`B-DB-READONLY-ROLE`~~ (KD-100, plan Infra order 5a1) | **CLOSED 2026-11-24** — Coltrane Step 11 CONFIRMED at `20541a639` | — | report `Batch Completion/B_DB_READONLY_ROLE_COMPLETION_REPORT.md`; `dt_reader` is the database-enforced crew-read boundary |
| ✅ **`B-DB-MAP`** (KD-101, plan Infra order 5a2) | **CLOSED 2026-11-24** | nothing | Coltrane Step 11 CONFIRMED `77516b4a5`; report `Batch Completion/B_DB_MAP_COMPLETION_REPORT.md`; reviewed R `13154e33e` / C `6d1b73329`; real weekly match verified |
| ✅ **`B-DB-HELPER-RETIRE`** (KD-100, plan Infra order 5a3) | **CLOSED 2026-11-25** | — | Coltrane Step 11 CONFIRMED `c38e3c23`; report `Batch Completion/B_DB_HELPER_RETIRE_COMPLETION_REPORT.md`; 33 checked-in surfaces retired, 53 reviewed live helpers removed, two reads use `dt-sql` and the B-XSTOCK-FEED-SANITY P6 owner hold remains |
| ⏳ **`#1237` + `#1238` `B-CODEX-CONVERSATION-BACKUP`** | after live (Kyle D-1, 2026-11-04) | me | one backed-up, searchable and restore-checked path for all five Claude sessions, all five Codex chats, Langston and Coltrane |
| ✅ ~~`B-LANGSTON-RELIEF`~~ (sprint §0 row, Kyle 2026-10-16) | **CLOSED 2026-11-05** (Langston CONFIRMED 2026-11-05T03:04:32Z) | — | report `Batch Completion/B_LANGSTON_RELIEF_COMPLETION_REPORT.md`; the ceiling carried to `B-LANGSTON-CLAUDEMD-RESIDUAL` (Kyle option A) |
| ✅ ~~`B-LANGSTON-CLAUDEMD-RESIDUAL`~~ (Kyle-slotted 2026-10-20; folds `#974`) | **CLOSED 2026-11-14** (Langston CONFIRMED Step 11) | — | kept-lines successor proposed to Kyle (not started); the guard's first live alert mints 11-15 05:41Z from my test row — resolve it by hand |
| ⏸ **`B-CREW-ACCESS-HARDEN`** (`#1092`, `#924`) | **Step 9**, paused | **Kyle** — stays paused until he says otherwise (2026-11-04) | P3a fixes at `ddf7eafac` unreviewed; disposable keys stay; **its three 2026-10-15 commits to `comms-infra/AGENT_AUTHORING_GUIDE.md` are not installed — both agents' home copies differ (`verify-agent-artifacts.py` at `d2f4b553a`: 23 match, these 2 differ), found by `B-LANGSTON-CLAUDEMD-RESIDUAL` P8, installs with this batch; add `C:\DawnTraderV3-pm` to the caller census on resume (#1092) |
| ⏳ **`B-LANGSTON-CONTEXT`** increment 2 (rows 2.8b / pre-audit §20-§21) | **chunk 1: Step 7** (Step 6 approved 16:53Z) · **chunk 2 part 1** (P-6a.1, P-6a.2) at Step 3, pushed `624cd1733` | tonight's SCHEDULED runs (04:10Z index, 05:40/05:51Z size watches, 06:00Z privacy) — Langston's condition 3 | then chunk 2's writer (P-6b), P-2, Langston's retrofit, P-1b |
| ⏳ **`B-WAKE-LEAD-NAME`** (row 4.51, `#1040`) | **Step 10** — Step 8 confirmed; FINDING-A approved; the FINDING-D hunk is with Langston | Langston's okay on `0df01c687` | then install the folded filter and write the completion report |
| ⏸ **`B-TOKEN-WATCH`** | **Step 7**, paused | me — Langston round 11 is owed; the Helius feed is not yet pointed at the endpoint | ⛔ the Alchemy switch is NOT cleared (pre-registration amendment 15) |
| ▶ **`R-KRAKEN-OPENING-RANGE`** (KD-130, KD-132, KD-133, KD-134, plan Infra order 19a) | **Step 2 — research audit and plan**. Workstation capture disabled. | exact Hetzner host, approved recent/warm source reads and combined Kraken headroom/continuity | Keep exact spot, perp and proxy identities separate. Begin with existing database rows and warm archive. Record the first verified server session, any missed dates and the end of the full forward month. Page follows publication review. |
| ✅ ~~`#974` `B-RULES-1E-LANGSTON-SLIM`~~ | folded 2026-10-20 | — | unparked into `B-LANGSTON-CLAUDEMD-RESIDUAL` (above) |
| ⏸ **`#670`** crew-status cold hand-off | open | me | warm tier grows unbounded; a policy item, not a capacity one |
| ⏸ **`B-CREW-STATUS-2`** remainder | parked | **Kyle** (parked 2026-08-26) | ⛔ the costly unbuilt piece: persist derived facts at observation time |

## 4. Decisions binding the owner and not DONE (newest first; last 48 h flagged)

- KD-140 (2026-12-01) [LAST 48 H] status DECIDED — **Return to Claude. Keep Coltrane available by name as a second reviewer.** The on-duty PM checks progress and all four approved plans hourly, keeps the task lists and register current, sends owners …
- KD-139 (2026-12-01) [LAST 48 H] status DECIDED — crew receipt and ex… [also: Coltrane] — **Approve one bounded private Opening Range evidence sample on the existing DawnTrader staging server.** INFRA Codex may perform one reviewed five-minute read of recorded price, volume and decision-t…
- KD-138 (2026-11-30) [LAST 48 H] status DECIDED — publication and rol… — **Use the DawnTrader Study Framework as the canonical first reference for studies and planned evaluations of systems, strategies and methods.** Register the test and decision rules before results, pr…
- KD-137 (2026-11-30) [LAST 48 H] status ACK KD-137 by INFRA, Nov 30. … [also: Coltrane] — **Opening Range and sprint calibration must search for durable, after-cost edge.** Treat public Chart Champions and related material and Kyle's description as starting hypotheses. Explore plausible v…
- KD-136 (2026-11-30) [LAST 48 H] status Automation updated and verifi… [also: PM Codex] — **Run the current Codex week to 3% remaining, then notify Kyle here and through the existing INFRA phone-push route and safe-stop the Codex crew.** Live week resets Dec 5 00:03 UTC (01:03 Warsaw, res…
- KD-135 (2026-11-30) [LAST 48 H] status DECIDED — INFRA receipt visib… [also: Coltrane] — **Use the existing DawnTrader staging app and its current Hetzner host for Opening Range order 19a. Run the study calculations and read-only page from Kraken data DawnTrader already records, with no …
- KD-134 (2026-11-29) [LAST 48 H] status ACKED by INFRA in chat, works… [also: Coltrane] — **Opening Range Study runs unattended on Hetzner.** Use the existing database and verified warm storage for historical inputs, and document exact coverage and gaps before seeking additional data. Run…
- KD-133 (2026-11-29) [LAST 48 H] status ACKED by INFRA in existing ch… [also: Coltrane] — **Place the active opening-range study in INFRA plan order 19a and in the INFRA task list.** Preserve the independent placement and protected Token Watch commitments. Compare the longest evidenced ar…
- KD-132 (2026-11-29) [LAST 48 H] status ACKED by INFRA, page not live [also: Coltrane] — **Add the opening-range study page inside DawnTrader under KD-130.** INFRA defines the data publication and page scope with the active study and delivers the read-only page in the first safe independ…
- KD-131 (2026-11-29) [LAST 48 H] status ACKED by INFRA — **Keep B-TOKEN-WATCH minimum free-tier research collection running before and through go-live.** Keep already-tracked follow-ups and the bounded intake of new launches under KD-90; maintain data cont…
- KD-130 (2026-11-29) [LAST 48 H] status DECIDED — owner receipt and f… [also: Coltrane] — **INFRA owns the Kraken opening-range research. Start after due Token Watch safety checks, in the first safe independent work slot. Run a historical backtest and set up about one month of passive for…
- KD-129 (2026-11-28) status DECIDED — governed replay and… [also: PM Codex] — **For a critical alert with neither a rule nor precedent, INFRA is immediate first responder and the on-duty reviewer is escalated to immediately, even with no lane tag.** The proposed domain is cont…
- KD-128 (2026-11-27) status DECIDED [also: PM Codex] — Keep the Codex crew working in the current weekly window until 3% remains (97% used). Notify Kyle once, park at safe boundaries, and resume when he confirms the reset. The standing KD-71 thresholds a…
- KD-124 (2026-11-27) status DECIDED — Authorize INFRA to prepare a limited read-only staging evidence extract solely for Coltrane to independently verify Token Watch Birth Cap OBJ-5. Use stable pseudonymous token IDs and only the registe…
- KD-122 (2026-11-26) status IN PLAN — **Queue `B-XSTOCK-HOLIDAY-CALENDAR` (#392) in sprint Wave B2, row 166b1, immediately after Weekend Posture row 166b. NEW owns the cross-mode change, with ANALYST for VTS verification, OLD for Live Mo…
- KD-120 (2026-11-25) status ACKED — OLD recorded release — **Release OLD's inherited B-UNIVERSE-REFRESH-ACTS Step 6 staging hold if its originating condition has cleared.** The Nov 8 database-migration sequencing restriction must be traced and checked agains…
- KD-115 (2026-11-22) status DECIDED — **Two small Infra crew-tooling fixes, owner Infra Claude (CC-INFRA), done NOW as gap work in Infra's current waits (KD-113), ahead of B-DB-READONLY-ROLE: (1) the Coltrane size-watch ceiling ratchet t…
- KD-113 (2026-11-22) status DECIDED — **KD-75 restated and made always-loaded: a pause is not a stop.** During any wait (observation window, xStock trading, reviewer, timed read) the owner arms what the wait needs, moves to its next agre…
- KD-109 (2026-11-21) status DECIDED (Infra to confirm con… — **`B-ALERT-MARKER-RETIRE`, owner Infra Claude: retire or validate Langston's hand-typed alert markers (94 name no real alert; the automatic lane has 0 of 683 misses). Placed on the after-live list (`…
- KD-106 (2026-11-20) status DECIDED — **Weekly Claude usage rule (replaces KD-99's 90% line): at 85% weekly, PM tells every session to finish what it is working on and reach a clean stop (pm-usage-stop); everyone is stopped by 90% (endin…
- KD-102 (2026-11-19) status DECIDED — **`B-CONVERSATION-INDEX` (KD-83/KD-88, Infra Claude, row 5b) is widened before its Step 1 to also index the governance and historical documents (~1,944 markdown files) and the commit messages, using …
- KD-101 (2026-11-16) status DECIDED — **`B-DB-MAP`, owner Infra Claude, before live: a standard database map (data dictionary) generated from the database catalog with an industry-standard tool: every table and column with types, keys an…
- KD-100 (2026-11-16) status DECIDED — **Three database security items go on the list, all before live (Infra + Langston settled): (1) `B-DB-APP-TLS`, OLD Claude: encrypt the app's Supabase connections and verify Supabase's certificate (K…
- KD-99 (2026-11-16) status REPLACED by KD-106 — **This week's Claude usage stop line is 90% (raised from 85%).** Sessions keep working, reach a safe stopping point as 90% nears, then everything that bills Claude stops (pm-usage-stop) while Kyle de…
- KD-98 (2026-11-16) status DECIDED — **Amends KD-92: a session may verify any KD row against Kyle's own words in the PM Claude transcript (path in the row) and act on it without asking him again.** The safety-rule exceptions stay (creat…
- KD-96 (2026-11-16) status DECIDED — **KD-93 fix (a) PREVENT is built NOW, interrupting B-TOKEN-WATCH-BIRTH-CAP: one server-held read-only database query tool on staging that decodes the stored credential correctly and stops after one l…
- KD-95 (2026-11-16) status DECIDED — **Delegated to the crew, not Kyle: (a) which scheduled jobs should stop or keep running through a database outage (the six self-locking sites, ANALYST's #691 area) is decided by the owning session wi…
- KD-93 (2026-11-16) status DECIDED — **Root-cause investigation of the 11-16 staging database ban (#1259) NOW, urgent: why Supabase banned staging's address, whether we are triggering it (failed logins, connection churn, rate limits), w…
- KD-92 (2026-11-16) status DECIDED — **Kyle's decisions given to PM Claude bind the crew: a session acts on a KD row in this ledger (Kyle's verbatim, time, chat) without asking Kyle again in its own chat.** Stated limit: the Claude safe…
- KD-90 (2026-11-16) status DECIDED — **No paid Helius plan: token-watch stays on the free tier with a self-imposed daily cap on newly launched coins tracked.** Everything already on the track list keeps being tracked; new coins are adde…
- KD-88 (2026-11-16) status DECIDED — **`B-CONVERSATION-INDEX` (KD-83 widened) is placed pre-sprint, after B-TOKEN-WATCH-FOLLOWUP-MEMORY's 48-hour read; owner Infra Claude.** Scope: every crew conversation as far back as files exist, inc…
- KD-83 (2026-11-15) status DECIDED — **The April-July crew conversations (646 files, 2.2 GB) are made searchable AND indexed, using cheaper-model agents, and Infra builds a regular job that keeps archiving and indexing the crew conversa…
- KD-82 (2026-11-15) status DECIDED — **Row 172 `B-TEC-PRIME-BOOT-RACE` (#1053) moves from Infra Claude to NEW Claude, run right after B-ENTRY-GATE increment B**, folding CC-C's 3n.c boot half (group recommendation NEW + Langston + Coltr…
- KD-81 (2026-11-15) status DECIDED — **`B-TOKEN-WATCH-PROMOTE-CURSOR` (#1257, owner Infra Claude) goes on the after-live list.** 16 of 630,552 token mints have a stranded retry; the feed itself is running.
- KD-76 (2026-11-13) status DECIDED — **strong_bull_trend on xStock stays ON after its second test window ended in a registered FAIL (first 20 filled closes since the 11-07 entry-gate change averaged -0.56 %, 4 winners and 16 losers; -0.…
- KD-75 (2026-11-13) status RELAYED — **A timed observation never leaves an owner idle.** After safely arming the boundary capture or watcher, the owner moves to its next independent recorded batch; if the nominal next item depends on th…
- KD-74 (2026-11-13) status RELAYED — **NEW Claude retains technical/policy ownership of existing row 166b, `B-XSTOCK-WEEKEND-POSTURE`; INFRA Claude collects its bounded read-only weekend evidence immediately after Friday's close and han…
- KD-71 (2026-11-10) status IN WORK [also: PM Codex] — **Keep the Codex crew working until the weekly account meter reaches 92% used, then stop all Codex-side allowance consumers at safe boundaries and keep them stopped through the weekly reset. PM Codex…
- KD-64 (2026-11-09) status DECIDED — **The whole building crew switches to ChatGPT (Codex) now, not after PM Codex is built, because the Claude crew is stopped until the 11-12 23:00Z reset. OLD Codex builds PM Codex first and coordinate…
- KD-59 (2026-11-06) status ACKED (INFRA ~17:4xZ) — **PM Claude owns Discord triage: it monitors the channel and picks up every post addressed to Kyle ("Kyle —", "STILL NEED YOU", any ask), routes it to the owning session + Langston (+ Coltrane) for c…
- KD-58 (2026-11-06) status ACKED (INFRA ~17:4xZ) — **B-TRANSCRIPT-ARCHIVE P4 (the one-day sample) is a CREW check, not Kyle's: Infra Claude, Langston, Coltrane and PM Claude each compare the sample against the raw transcript for that day; a match is …
- KD-56 (2026-11-06) status ACKED (INFRA ~13:3xZ, CC-B 51… — **B-DEPLOY-WINDOW-GUARD (#1249), option A: built BEFORE live, Infra Claude, after the KD-50 pair (B-AGENT-INVOKE-FAILURE-NOTICE, then B-SIZE-WATCH-BREACH-ALARM).** A register of open test windows rea…
- KD-55 (2026-11-06) status DECIDED (technical, KD-34) — **Coltrane-to-Langston wake (A6) closes the gap in KD-21, which says everyone named in a post's opening list wakes, reviewers alike: a reviewer's FRESH post whose opening list names the other reviewe…
- KD-53 (2026-11-06) status ACKED (INFRA ~11:4xZ, CC-A ~1… — **Backblaze B2 is paid, pay-as-you-go (no package). FINAL SETTINGS, READ BACK by PM Claude in Kyle's dashboard 11-06 ~12:1xZ: payment method on; Daily STORAGE = No Cap with an alert email at $0.10/da…
- KD-52 (2026-11-06) status ACKED (INFRA ~11:0xZ 11-06) — **The token-feed 8-day gap investigation (`B-TOKEN-WATCH-BIRTH-GAP`, #1247) goes on the after-live list**, with the token study it serves; the feed's dead-man alarm (B-TOKEN-WATCH-STORAGE OBJ-8) alre…
- KD-51 (2026-11-06) status ACKED (INFRA ~11:0xZ 11-06) — **Six Infra items move to the after-live list (crew tooling, KD-15):** `B-LANGSTON-MEMORY-NOTICES` (#1216), `B-AGENT-PRIVATE-TMP` (#979/#1205 — the exposure is to other accounts on the agent box, not…
- KD-50 (2026-11-06) status ACKED (INFRA ~11:0xZ 11-06) — **Two Infra items agreed for BEFORE live:** `B-AGENT-INVOKE-FAILURE-NOTICE` (#1198/#1206, with the bridge-error silent branch: a failed Langston or Coltrane review tells the requester) next after Inf…
- KD-49 (2026-11-06) status ACKED (INFRA ~11:0xZ 11-06) — **B-TRANSCRIPT-ARCHIVE index location: option (iii)** — the conversation index lives in the shared memory folder WITHOUT the topic text (alias, date, session id, batch ids, line count), so nothing pr…
- KD-47 (2026-11-06) status ACKED (INFRA 00:1xZ 11-06) — **B-TRANSCRIPT-ARCHIVE (Infra Claude) moves from pre-sprint order 18 up to order 4b, right after B-LANGSTON-TWO-WORKERS**, because it gates the shorter-conversation trial (KD-46, estimated 40-100% mo…
- KD-46 (2026-11-06) status ACKED (INFRA 00:1xZ 11-06) — **A trial of shorter conversations is approved (one session, restart at a finished step around 400k tokens, measured for usage, restart cost and errors), on one condition: first a system is set up so…
- KD-44 (2026-11-05) status ACKED (INFRA 22:2xZ) — **B-LANGSTON-TWO-WORKERS (Infra Claude) is slotted in the pre-sprint table at Infra order 4a, after B-LANGSTON-MEMORY-WRITE-FENCE and before B-TOKEN-WATCH-FOLLOWUP-MEMORY: Langston reviews two pieces…
- KD-43 (2026-11-05) status IN PROGRESS — **Every batch closes with proper and complete governance. PM Claude checks each completion report's governance-files-changed list against the batch's class doc set (`workflow-10-governance`) before c…
- KD-42 (2026-11-05) status ACKED (INFRA 19:4xZ, OLD 21:3… — **The two small Infra items of KD-39 are placed on the after-live list (`PRE_LIVE_SPRINT.md`, after B-REVIEW-REF-READ) as B-PUSH-GUARD-ROOT (Infra Claude) and B-CRONTAB-SNAPSHOT (Infra Claude half 1,…
- KD-39 (2026-11-05) status DECIDED (technical) — awaitin… — **Two small Infra items are technically agreed (owner + Langston + Coltrane, KD-34), NOT yet placed: (1) the push-guard type-check runs and keys every error from the repo root, with four fast tests, …
- KD-36 (2026-11-05) status DECIDED — **Trailing exits and break-even exits stay OFF in paper mode and the VTS until after live mode is running normally; work on them waits until then.** The dormant VTS-to-paper trailing write (`PRICING_…
- KD-34 (2026-11-05) status DECIDED — **Technical decisions are made by the owning session + Langston + Coltrane to consensus, on a full provenance pack PM Claude assembles (original intent back to the pre-governance records, what is bui…
- KD-21 (2026-11-04) status ACKED — Widens KD-20: everyone named in a post's **opening list of addressees** wakes, in any order, reviewers and sessions alike ("Langston, Coltrane, OLD Claude, NEW Claude, …"); a name that appears only l…
- KD-20 (2026-11-04) status REVERSED by KD-21 (widened) — A post addressed to both reviewers ("Langston and Coltrane, …", either order) must wake both. Today each wakes only when his name comes first. Infra Claude fixes both bridges (keeping the rule that a…
- KD-16 (2026-11-04) status ACKED — Dead or one-time code may wait until after live **only if** it is shown isolated so it cannot affect paper or live trading; the dead-code reachability census (sprint, Infra Claude) decides, and anyth…
- KD-15 (2026-11-04) status ACKED — Crew-tooling and checker improvements wait until after live.
- KD-4 (2026-11-04) status IN PLAN — **Kyle works through PM Claude; PM Claude relays decisions, records them here and makes sure they are implemented where and when agreed.**
- KD-3 (2026-11-04) status WAITING — **No paid Backblaze storage for now.** Finish the planned storage and disk fixes, then re-measure storage growth and decide.
- KD-2 (2026-11-04) status ACKED — **Five data-truth fixes lead the pre-sprint table, in order:** (1) finish the crypto price-feed watchdog; (2) finish the xStock bar check; (3) new batch, guard the shared database connections, owner …
- KD-1 (2026-11-04) status ACKED — The ChatGPT stand-ins' missing conversation backup (`#1238`) goes after live, owned by Infra Claude.

## 5. Plan vs task list disagreements

NOT COMPARABLE: the task list is UNPARSEABLE, so nothing was compared (this is not an agreement).


## 6. Candidate positions (PM judgment; priority order: open trades, faulty closes, calibration data, KD-2 data truth, then everything else)

Common ground: the guard is credit-protection for B-TOKEN-WATCH (KD-90, KD-131), so it sits in the "everything else" tier. It touches no open trade, no close path and no KD-2 data-truth item. Nothing INFRA owns outranks it on trades or closes either; the only INFRA item in a higher tier is Opening Range 19a (calibration data, KD-130/133/137).

### Position A - fold into the open Birth Cap batch as a Step 9 iteration, next after the current holds clear
Pushes back, ranked:
1. R-KRAKEN-OPENING-RANGE 19a (calibration data, highest tier of INFRA's list): the Step 2 audit and first safe independent work slot slip by the guard's build and review time. Bounded by KD-75/KD-113: guard work fits in waits, not ahead of 19a.
2. B-AGENT-INVOKE-FAILURE-NOTICE (order 12, Step 3, before live, KD-50): slips.
3. B-TOKEN-WATCH-FOLLOWUP-MEMORY (order 5, P10 observation) and B-DISK-HEADROOM (12-01 read): only the reads; low push-back since they are waits.
4. B-CREDENTIALS-PRIVATE-REPO, B-DEPLOY-WINDOW-GUARD observation: minor.
Risk note: reopening a CLOSED batch (closed 11-27, KD-90 holds) by folding needs Kyle's agreement as it adds scope; items (a)-(e) are new work, not fixes to scope. Margin 24k over reserve vs 3.4k-5.7k per failed day: exposure is real within days (4-7 days), and the 76 h unattended page run shows it can recur at once.

### Position B - own small batch, placed after INFRA's current agreed items in the Sprint to Live Plan
Pushes back: nothing already agreed (placed behind them all). Cost: exposure stays open until INFRA's list clears; 19a and order 12 run first. Lower push-back than A, but the open window is long relative to a 4-7 day margin. Needs Kyle's slot (2026-10-19 rule): a proposal, not a slot.

### Position C - after live (PRE_LIVE_SPRINT.md)
Pushes back: nothing before live. Weakest fit: KD-15 puts crew-tooling after live, but this guard protects a live spend budget (credits) that KD-90/KD-131 commit to running through go-live; unguarded failure could exhaust the margin first. Also item (a) and the 76 h finding are a defect in a closed batch, so deferral conflicts with rule 23 (fix on find) unless justified.

### PM recommendation (not a slot)
Smallest part first: item (a) and (b), the escalation, are cheap and close the 76 h silent run; fold those under A (or B as a hotfix-sized batch) behind 19a's start, leaving (c)-(e) to B. Kyle slots it.
