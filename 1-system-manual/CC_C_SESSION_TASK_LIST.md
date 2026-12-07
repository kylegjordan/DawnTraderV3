# CC-C (ANALYST Claude) — SESSION TASK LIST — as of 2026-12-06

> ⛔ **YOUR ORDER COMES FROM `MASTER_PLAN.md` §2, "ANALYST Claude (CC-C)" (KD-218, Kyle 2026-12-06). PM owns and changes it; where this list and the master plan differ, the master plan wins. Ask PM for any change.**

> ⛔ **KYLE'S STANDING RULE, 2026-09-05:** every session keeps its own task list.
> - **It holds:** the batches assigned to this session, the sub-batches already identified, the hotfixes, and the findings still to investigate — in working order.
> - **It is updated:** every time a batch closes, and every time something new is decided and slotted.
> - **Every update lands in the same turn:** this file, then the active plan `1-system-manual/SPRINT_TO_LIVE_PLAN.md` (or its after-live list), then `POST_AUDIT_ROADMAP.md` where the item is roadmap-level.
>
> ⚠️ **The plan is the authority; this file is the index.** Every row below is derived from `SPRINT_TO_LIVE_PLAN.md` (Kyle, 2026-09-28: the active plan; `PHASE_19_PLAN.md` is history). If the two disagree, the plan wins and this file is stale.
>
> ⚠️ **Re-derived 2026-09-30** (Langston's `B-PLAN-CURRENCY-CHECK` Step-2 part-3 ruling, finding DL-r3-5, relayed by OLD Claude): the 2026-09-24 version was built from `PHASE_19_PLAN.md` and named 18 rows the sprint plan gives to other sessions (Infra Claude: 18, 19, 25-29, 75, 76, 85, 91, 92; NEW Claude: 119, 121, 123, 137; OLD Claude: 169, 170). The queue below is generated from the plan's owner column, so it names only rows the plan gives to CC-C.

---

## ▶ KD-207 WORKING ORDER — the calibration-first order (Kyle 2026-12-06; r4 `Langston Design Asks/KD-186_calibration-first-plan-order_r4.md`, ANALYST line and §3 early-work list; written in under KD-213)

| # | item | when |
|---|---|---|
| 1 | Dated reads, protected: row 196a `B-XSTOCK-ATR-RECORD` Step 7 xStock cells after the 2026-12-07 reopen; alert `e0fbfef7` read; `B-XSTOCK-BAR-AVAILABILITY` grade (2026-12-10 00:15Z) then Step 11; KD-183 recovery drill (2026-12-10, after 00:45Z, before 14:45Z) | their dates |
| 2 | Row 124b READ-ONLY audit — first compatible slot before row 100 (after-124a clause waived for the audit only); returns the scope and cost of any capture shared with rows 112-113 and 152 to Kyle | **STARTED 2026-12-06, in the wait for item 1** |
| 2a | `B-XSTOCK-SCAN-STALLS` (KD-226): why xStock scans run past their 25-second limit (128 on 15 of 31 days) and why the engine freezes for 10 s or more (11 on 3 days); folds #99b | immediately after row 124b closes, before item 3 |
| 3 | Row 17 KD-210 increment `xStock sided birth: levels + EV gate`; its Step 2 carries a census of every remaining midpoint use that decides a trade (KD-202) | after row 196a and item 2a close, before KD-164's forward xStock study |
| 4 | Row 8 `B-PAPER-STANDARD-REGISTRATION` CLOSED 2026-12-07 (report `Batch Completion/B_PAPER_STANDARD_REGISTRATION_COMPLETION_REPORT.md`; Kyle's decision-pack answers carried to row 156 Step 2); 156 `B-PAPER-CONFIRMATION-RUN` Step 1 done (r2 `05b0f5de8`), Step 2 after 8c; next 8a → 8b → 8c proof (8a durable fill-stage refusal and 8b stale-book attribution feed row 152) | eligible slot |
| 5 | Rows 112-113 quote and exit-price provenance; 183b reset/loss accounting (183b1 consumes 87a) — in the post-row-100 capture order | eligible slot |
| 6 | Row 124c forward capture | waits on Kyle's source and cost decision |
| 7 | Armed: cost-retention read 2027-01-04 (alert `4a698c60`); KD-194 Step 1 by 2027-01-11 in its own slot | armed |

Everything else in §1 keeps its order and hard prerequisites (r4: within each owner list the existing order stands).

## 0a. FINISH FIRST — the plan's §0 line for CC-C (Kyle: no sprint work until every session has finished its §0 list)

| plan row | batch | where it stands (2026-09-30) |
|---|---|---|
| 13 | `B-OHLC-FRAME-GUARD` (`#1028`) | ✅ CLOSED 2026-11-06 — Step 11 CONFIRMED by Langston (`Batch Completion/B_OHLC_FRAME_GUARD_COMPLETION_REPORT.md`) |
| 16 | `F-G-1` reopened (`#1031`) = `B-OHLC-WRITE-ORDER` | ✅ CLOSED 2026-11-06 — `Batch Completion/F_G_1_COMPLETION_REPORT.md` |
| 17 · 3 · 2 | `B-PRICE-SIDE-BY-JOB` | `8a-P4c` incs 2-3 (row 3) CLOSED 2026-11-06 (Step 11 confirmed by Langston); 8c first-week verdict **NO-RESULT, no stop trigger, operational hold discharged** (`34fec1121`). OFF-removal Phase A proved at `5ecd7ee24`. Phase B (+ follow-up 1) DEPLOYED `dffd30c0e` 2026-12-02 (restart 719); Step 8 PROCEED (Discord `1577658914516901961`); Step 10 governance 2026-12-02 (cutover gate retired `6e74c4b59`; `dt-deploy` installed at `76f80739b`, `#1004`); **Step 11 CONFIRMED, Phase B CLOSED** (Discord `1577719557991309354`); natural crypto `sided` stamp carried by alert `db22b96b` (owner CC-C). Next: the KD-121 bounded replay. `8d` CLOSED 2026-11-07 (absorbed by `8a-P3`, Langston); KD-19 (b)/(c) exit leg **DONE — Step 11 confirmed by Langston 2026-11-13**, including the P-8e split between fills against visible bids and estimated fills (Step 9 event met: first live unpriced close carries no `exitWalk`; record progress report §9.11); KD-121 places the bounded VTS replay proof after full 8c OFF-removal and before the remaining KD-19 entry increment, with dated xStock reads and higher-priority open-trade or faulty-close work protected. The xStock exit half is row 2. #1250 midnight report repair Step 11 confirmed at `fc0aaa3e2`. |
| CC-C list 1 | `B-DB-REGIME-ENUM-ALIGN` (`#1263`) | ✅ CLOSED 2026-12-01 — Step 11 CONFIRMED by Langston at `3af7261dd`. KD-121 placed the replay proof; KD-142 placed typed cost capture (CC-C list 2, below) and the dormant-code cleanup (after-live list). Report `Batch Completion/B_DB_REGIME_ENUM_ALIGN_COMPLETION_REPORT.md` |
| row 17 return order | `B-VTS-RESTART-REPLAY-PROOF` (KD-121, `#1263`) | ✅ CLOSED 2026-12-04 — B7 valid on restart 721, Langston Step-11 confirmed with amendment. Report `Batch Completion/B-VTS-RESTART-REPLAY-PROOF_COMPLETION_REPORT.md`. B5 waits on Kyle's list |
| CC-C list 2 | `B-COST-ENV-CAPTURE` (`#1263` pack row 9's replacement) | STEP 10 of 11 DONE → Observation (2026-12-04): deployed `789108a17`, Step 8 PROCEED, report `Batch Completion/B_COST_ENV_CAPTURE_PROGRESS_REPORT.md`; NEXT the weekend market-closed read at alert `f60f165a` (2026-12-05T03:00Z), the retention read at alert `4a698c60` (2027-01-04T03:00Z) and the Step-11 real-PostgreSQL straddle test — scope `bd0086a29`. KD-142 (Kyle 2026-12-01): right after the KD-121 saved VTS restart replay in the row-17 return order, ahead of rows 124b/124c and B-XSTOCK-ATR-RECORD. A capture-only table of broad market friction (fee, spread, slippage) per asset class, with units, paper/live mode, provenance and its own retention; no sizing, DSE or ranking consumer. Proposal `824a254f2`. |
| Stage 00 order 2 | `B-XSTOCK-BAR-AVAILABILITY` (`#707`) | 🟨 IN OBSERVATION — Step 10 complete 2026-11-24; exact aggregate `e3a96a8126f0` live, R2prime starts 2026-11-30T01:00Z and first due grade is 2026-12-10T00:15Z; progress report `Batch Completion/B_XSTOCK_BAR_AVAILABILITY_PROGRESS_REPORT.md`; nonblocking, return for evidence decision + Step 11 |
| 14 · 15 | `B-REST-SIDES-TO-CACHE`, `B-BOOK-STATE-RESTART-DURABLE` | Row 14: ✅ CLOSED 2026-11-06 — Step 11 CONFIRMED by Langston (`Batch Completion/B_REST_SIDES_TO_CACHE_COMPLETION_REPORT.md`). Row 15: ✅ CLOSED 2026-11-06 (Step 11 confirmed by Langston) |
| 9 | `B-SIZING-DEC-RESTORE` | ✅ CLOSED 2026-10-09 (Step 11 CONFIRMED by Langston 2026-10-09 07:42Z) |
| 40 | `B-XSTOCK-SESSION-FRESHNESS` | ➕ KD-48 (2026-11-06): the weekly xStock opportunity-loss watch is an item of this batch, CC-A building it (spec §20 of the registration). P1b `B-ENTRY-CONSUMPTION-FRESHNESS` ✅ CLOSED 2026-10-15: deployed `3a2cd4ee5`, Coltrane Step 11 confirmed at `c3c8d7ce1`. Umbrella residual alert/exit/dedupe work remains separately placed. |
| P1c | `B-CLASS-LEG-FILL-MODE` (`#1170` + `[C3]`) | ✅ CLOSED 2026-10-15; final runtime `30af855f2`, Coltrane Step-11 confirmed at `c8c185e63`, CI `38778491511` four of four; no observation or deployment hold. (`B-PRICE-FEED-TRUTH` closed 2026-11-06.) |
| — | `F-G-2` | ✅ closed as absorbed into `B-PRICE-SIDE-BY-JOB` (2026-09-28, `0ccad12f5`) |
| Stage 1 | `B-PRICE-FEED-TRUTH` (`#1047`, `#1076`, `#1146`, `#1173`) | ✅ CLOSED 2026-11-06 at Step 10 (I2 + I3 live 2026-10-10, Coltrane-approved 2026-10-15; I1 shipped as `B-PRICE-STALENESS-BOUND`, I4 moved to row 31) — `Batch Completion/B_PRICE_FEED_TRUTH_COMPLETION_REPORT.md`; Step 11 APPROVED by Langston 2026-11-06 |
| Stage 00 order 6 | `B-BALANCE-SESSION-PAIRING` (`#618` sizing/exposure leg) | ✅ CLOSED 2026-11-10 — deployed `e0e68dfdb`; Coltrane CONFIRMED Step 8 at exact corrected ref `368b60401` and Step 11 at exact ref `391ba05d5`; CI `42874563623` four of four. §4a closed PARTIAL; four named `#618` follow-ups plus the corrected proof method remain placed under row 87a. |
| Plan row 87a | `B-BALANCE-CORRECTNESS-PROOF` (`#614`, `#618`, `#620`) | QUEUED — now explicitly owns the four residual `#618` items: automatic-anchor semantics under KD-34, audit-cast removal, canonical retention-key resolution, and a persistent money-held refusal page; its proof must also distinguish candidates eligible to reach the balance guardrail from upstream capacity blocks. |

## 0b. OUTSIDE THE PLAN — current direction from Kyle

| item | state |
|---|---|
| **The Codex experiment** (Kyle, 2026-09-11) — `Scope Files/CODEX_FINDINGS_BY_GROUP.md` | register r14 ready; not to Coltrane until `#1027` clears |
| **Standing ownership:** `1-system-manual/ACTIVE_PATH_FLOW.md` | updated as batches land |
| **After-live list:** `B-JANUARY-LIMB-CLEANUP` (`#1263`, KD-142, Kyle 2026-12-01) — `PRE_LIVE_SPRINT.md` legacy clean-up group | QUEUED after live, except whatever the row-78 dead-code census (Infra Claude) cannot isolate from paper or live trading, which comes out before live (KD-16). Phase 2 (pack rows 2 and 9) waits for the KD-121 replay design and B-COST-ENV-CAPTURE. |

## 1. THE QUEUE — every sprint-plan row naming CC-C as owner, in plan order (the §0a rows above excluded)

Generated from the plan's owner column. The state is the plan's own; the description is its first clause.

| plan row | item | state | what it is |
|---|---|---|---|
| 2 | B-XSTOCK-BID-TRIGGER-RELAND — ONE BATCH (merged 2026-10-09: + rows 66, 41, the xStock legs of 64 and 189) | PRE-SPRINT stage 2; ⏳ OPEN — 2026-11-28: retained-ring increment 1 and #961 completed Step 5 (shared `5f98bfd17` and `2d8635ed6` respectively). Step 6 waits for staging clearance. #1191 Step 3 P4 awaits its separately cleared joint read and retains both timing misses and the 5% / 100 ms gates. Increment C’s November 1–3 clock-change checks passed in the November 4 Step 7 read. **objective 6 (`spread_blown` ON) and increment (4a) DEPLOYED `5cab7b820` 2026-10-16** — objective 6 Step 8 CONFIRMED 10-17, S6 first exercised 10-19; **increment B (the paper xStock trigger on the bid, gated, + the size check) DEPLOYED `93dce9cb9` 2026-10-17, Step 8 CONFIRMED 10-20, Step 10 2026-10-20**; (4a) three-session window 10-19/20/21 (stdout harvested daily); progress report `Batch Completion/B_XSTOCK_BID_TRIGGER_RELAND_PROGRESS_REPORT.md`; **(4a) PASS (Langston-ruled 11-04); (4b) — objective 8's shared trigger — DEPLOYED `e1becf801` 2026-11-04, Step 7 PASS, Step 8 CONFIRMED, Step 10 2026-11-05; (4c) deployed `0abfd7102` 2026-11-05 09:17:49Z; Step 7 PASS 2026-11-13 (4 crossing rows in [25,45) over five sessions, at most 2 in one; bars 10 and 5); Step 8 PROCEED by Langston 2026-11-13; Step 10 2026-11-13; C-P5 DONE: the paper exit pause at the venue handoffs RETIRED (deployed `8fac86e5e` 11-16; Step 7 PASS, Step 8 CONFIRMED 11-20, Step 10 2026-11-20; progress report section 3h); the cp5 harvest cron was removed 11-16 (C-P5 pre-audit A4); NEXT: row 2's remaining items (`#961`/`#962`/`#1087`) before its Step 11**; `B-SPREAD-BLOWN-RELEASE-MOVEMENT` (`#1199`, pre-sprint stage 2 item 3) **DONE — current release retained** (report `Batch Completion/B_SPREAD_BLOWN_RELEASE_MOVEMENT_COMPLETION_REPORT.md`) | midpoint off (Kyle 2026-09-28: finished and deployed BEFORE the sprint starts): paper xStock stop/target triggers back on the bid |
| pre-sprint stage 3 | B-XSTOCK-SNAPSHOT-RETENTION (`#1194`) | ✅ CLOSED 2026-11-12 — deployed `fbbe0b5e4`; Coltrane Step 11 CONFIRMED exact completion ref `d121d7bdab`; report `B_XSTOCK_SNAPSHOT_RETENTION_COMPLETION_REPORT.md` | keep 30 complete UTC days plus the newest 240/60 rows per symbol; archive and prove older complete days before deletion |
| pre-sprint stage 3 | B-CRON-MISSED-CATCHUP (`#691` reopened 2026-10-10) | ✅ CLOSED 2026-11-14 — deployed `9591ba8c2`; report `B_CRON_MISSED_CATCHUP_COMPLETION_REPORT.md`; Langston Step 11 CONFIRMED 2026-11-14 (Discord `1570987475885760533`) | a wall-clock step or a blocked event loop makes node-cron discard a scheduled occurrence; all six jobs now share one durable boundary ticket and bounded recovery lane, and the verifier preserves valid pre-boot legacy rows without weakening current exact identity |
| Phase-19 row 4.a | B-GUARDRAIL-FAIL-CLOSED (`#1081`) | ✅ CLOSED 2026-11-14 — live since `ea456ad40` (2026-10-02); report `B_GUARDRAIL_FAIL_CLOSED_COMPLETION_REPORT.md`; Langston Step 11 CONFIRMED 2026-11-14 (Discord `1571012928830963773`) | two pre-trade risk checks refuse when the check throws |
| 4 | B-VTS-NO-DECISION-VALVE | ✅ CLOSED 2026-11-06 (Step 11 confirmed by Langston) | midpoint off, before the sprint: a VTS trade with no usable sell price no longer books its timeout at the midpoint |
| 4a | B-VTS-TELEMETRY-AGGREGATES (`#1141`) | ✅ CLOSED 2026-11-06 — Step 11 CONFIRMED by Langston — `Batch Completion/B_VTS_TELEMETRY_AGGREGATES_COMPLETION_REPORT.md` | after row 4: NARROWED 2026-10-02 (Langston) to the telemetry lookup's `SKIPPED` fallback (`:283`), stale-cell overwrite (`:218-219`) and the regime-level skipped denominator (`:212-213`) — measure first — plus two rule-18 deletions and one comment record-fix; the never-count / class-pooling half moved to row 148a (CC-A) |
| 4a2 | B-EXPECTANCY-TUNING-ROWS-RETIRE (`#1156`) | ✅ CLOSED 2026-10-08 (Step 11 confirmed 03:53Z) | after row 4a: a migration retiring the 3 `expectancy_tuning` rows nothing reads once 4a lands |
| 8a | B-OPEN-REFUSAL-DURABLE-ROW (`#1083`) | QUEUED | after row 8, before the paper run |
| 8b | B-STALE-BOOK-DEPTH-REFUSAL (`#1085`) | QUEUED | after row 8a |
| 8c | B-PAPER-WINDOW-FREEZE-GUARD (`#1080`, ex-3n.y; KD-56 narrowed it to the settings-write path and the anchor-event detector) | QUEUED | after row 8b, before row 156 Step 2 |
| 14a | B-KRAKEN-PRIMARY-KEY-RESOLUTION (`#1076`, `#1146`) | ✅ CLOSED 2026-12-04 — Step 11 CONFIRMED by Langston (Discord `1578220753944322099`); report `B_KRAKEN_PRIMARY_KEY_RESOLUTION_COMPLETION_REPORT.md`. `#1229` carries the key-parse refusal catch. | after row 14 |
| 4b | B-VTS-REST-DEADLINE (`#1073`; was the valve's increment 2) | STEP 5 COMPLETE — shared `ee5d5a46c`, CI `45877237324` 4/4. Step 6 waits for a compatible staging slot. | after row 4a: measure whether a paper maker rest fills after its deadline while a price is refused |
| 4c | B-SHADOW-HOLD-CLOCK (`#1144`) | QUEUED | after row 4b: decide whether the shadow lane's 48 h hold pauses while xStock is shut |
| 9a | B-TRADE-LOSS-BOUND-DECISION (`#1105`) | DONE — decided (Kyle 2026-09-30: NO bound) | Kyle: no buffer and no limit on the max position % tied to the kill switch; if a large position fails and the kill switch trips past its limit, so… |
| 9b | B-SETTINGS-REAL-TYPE (`#1106`) | QUEUED | after row 9a: the builder returns the legacy table's type, so 24 fields read at ~50 sites are always undefined (engine blacklist/whitelist, AI-prom… |
| 9b1 | B-SIZING-FENCE-WALK-WIDEN (`#1182`) | QUEUED | after row 9b: one shared file walk for every block of the sizing deletion fence |
| 9c | B-LIVE-READERS-CLOSED-TRADES (`#1108`, was `#668`) | QUEUED | after row 9b, before the go-live switch (Kyle 2026-08-07: its own batch right after B-SIZING-DEC-RESTORE; named then, placed 2026-09-29): live's ba… |
| 9d | B-STRATEGY-SETTINGS-KNOBS (`#1109`) | QUEUED | after row 9c: shown and editable on the strategies screen, enforced nowhere; only feeds the strategy-settings approval rule, so removing it is a ch… |
| 9e | B-CLAMP-ESTIMAND-RESPEC (`#1110`) | QUEUED | after row 9d, before Phase 25 reads it: the clamp-bind stream is retired in B-SIZING-DEC-RESTORE 2d because its ratio is always 0.97 × one factor;… |
| 9f | B-CAP-COHORT-SPLIT-DECISION (`#1111`) | DONE — decided (Kyle 2026-09-30: split OFF, every coin under the rule; removed in B-SIZING-DEC-RESTORE 2e, `#1111`) | after row 9e: the limit turns on for real at the 2d deploy, and a switch seeded 2026-04-28 for an experiment that never ran exempts ~half the unive… |
| 9g | B-M5D-HARNESS-CENSUS (`#1112`) | QUEUED | after row 9f: the M5E harness was deleted in 2d after a census; M5D is its unaudited sibling (routes still live) — census its callers and state wri… |
| 9h | B-OPEN-POSITION-INDEX-TRUTH (`#1113`) | QUEUED | after row 9g: the duplicate-open handler names one index, the schema declares a second, and the database holds a third shape (symbol + side); decid… |
| 10 | #628 — batch named at Step 1 | QUEUED | with B-SIZING-DEC-RESTORE: its two sizing sites |
| 31 | B-XSTOCK-LIVE-FEED | QUEUED | the xStock feed became our trading feed without a decision — decide and fix |
| 33 | B-PRICE-STALENESS-BOUND (row 32 folded in, `#743` + `#913`; 8g/8g-bis moved in) | ✅ CLOSED 2026-10-20 — Sunday-reopen read PASS; report `B_PRICE_STALENESS_BOUND_COMPLETION_REPORT.md` | the last-known-good price is re-served with no age bound |
| 34 | B-EQUITY-RECONNECT-STALL-TIMER | QUEUED | a stalled xStock reconnect leaves positions unwatched |
| 36 | #506 — batch named at Step 1 | QUEUED | book subscriptions never unsubscribe |
| 37 | B-BOOK-SUBSCRIPTION-REACH | QUEUED | after #506: subscribe the order book for the whole pool, not ~3 coins |
| 38 | B-CRYPTO-MARK-AGE-GATE | PRE-SPRINT stage 2, after row 2 (Kyle 2026-10-10) | crypto mark age |
| 39 | #977 — batch named at Step 1 | QUEUED | the shared price-cache refresh lane for open positions runs but nothing subscribes - staleness hits selection (CC-C) |
| 40 | B-XSTOCK-SESSION-FRESHNESS | P1b `B-ENTRY-CONSUMPTION-FRESHNESS` ✅ CLOSED 2026-10-15; umbrella residuals remain | xStock entry-age limit vs the exit standard Kyle ruled |
| 42 | B-DECIDED-INTENT-INDEX | QUEUED | xStock's three definitions of 'the price' from one frame |
| 43 | B-POST-GRID-MUTATION-CENSUS | QUEUED | what changes a stop after it is rounded |
| 44 | plan row 7 | QUEUED | the VTS reads prices through the shared accessor |
| 45 | #1033 — batch named at Step 1 | QUEUED | an absent volume is stored as zero and the liquidity filter reads it |
| 53 | B-TARGET-FABRICATION | QUEUED | signals: default targets the strategy never chose |
| 60 | B-INTENT-ENTRY-PARITY | QUEUED | open: entry routes bypass the price grid and the sizer. ⛔ SCOPE SHRANK 2026-09-30: the HTTP intent path (`intent-executor.ts`) is DELETED (B-SIZING… |
| 61 | B-GRID-LIVE-PATH-PARITY | QUEUED | open: grid rounding on the live order path |
| 62 | — batch named at Step 1 | QUEUED | open: a resting order's deadline runs even when no price is usable |
| 63 | #630 — batch named at Step 1 | QUEUED | open: exercise the maker-order deadline once |
| 65 | B-EXIT-TICKER-LEG-ADAPTER-SIDES | QUEUED | close: the exit path sees both price sides |
| 67 | #204 — batch named at Step 1 | QUEUED | close: xStock stop prices at the wrong scale |
| 68 | plan row 3h.b | QUEUED | close: remove the second exit implementation |
| 69 | B-EXIT-LATCH-INVESTIGATION | QUEUED | close: is the hold-past-target a label or a real exit defect |
| 70 | — batch named at Step 1 | QUEUED | close: map the exit audit's items to homes |
| 86 | plan row 8 | QUEUED | paper truth: fill-integrity detector |
| 89 | B-IMPLEMENTATION-SHORTFALL | QUEUED | paper truth: separate stale-signal cost from execution cost |
| 90 | B-GRID-REFUSAL-RATE | QUEUED | paper truth: how often the grid refuses |
| 111 | #513 — batch named at Step 1 | QUEUED | the VTS books maker target exits the way the paper lane would |
| 112 | B-DECISION-INSTANT-QUOTE | QUEUED | the exact quote at decision time |
| 113 | B-EXIT-DECISION-RUNG-STAMP | QUEUED | which price rung an exit used |
| 118 | #1072 — batch named at Step 1 | QUEUED | the price-history recorder's frozen symbol set |
| 124a | B-AMR-INPUT-INTEGRITY-ARC (`#600`, `#604` leg A, `#608`, `#609`, `#610`, `#611`, `#612`) | QUEUED | after row 124 |
| 124b | P19-B-DROUGHT-2 (`PHASE_19_PLAN.md:23`) | READ-ONLY AUDIT STARTED 2026-12-06 (KD-207: before row 100, after-124a waived for the audit; changes keep their gates) | after row 124a, before row 125: the drought batch two (DI recorded, spread ceiling, depth floor, volume floor, combinations study, mean-reversion decision) + the 25-5 gate's seven untriggered items, published after row 150 (placed 2026-10-02) |
| 124c | B-NEWS-ALTDATA-LAYER (STRATEGIC_DIRECTIONS item E) | QUEUED — forward capture waits on Kyle's source/cost decision (KD-207) | after row 124b: capture-only first (news + on-chain inputs per decision), the score and its IC test after row 148a (Kyle 2026-10-02) |
| 135b | B-CONCENTRATION-SCORE-UNITS | QUEUED | after row 135a (Langston 2026-09-30, `B-SIZING-DEC-RESTORE` 2e J1b): the score mixes dollars with a 2.5 cap and is computed once at boot on an empt… |
| 138a | B-PATTERN-SIZE-CAP-REVIEW (`#1115`) | DONE — decided (Kyle 2026-09-30: cap OFF; removed in B-SIZING-DEC-RESTORE 2e) | SUPERSEDED: |
| 148c | `#399` (b) fractional Kelly | QUEUED | after rows 148a (B-PWIN-CALIBRATION, CC-A) and 148b: size by fractional Kelly on the calibrated pWin, Kelly and its tight cap together (placed by Langston 2026-10-02) |
| 154a | B-MAKER-PFILL-CALIBRATION (`#738`) | QUEUED | after row 154: the maker fill probability (pFill) — owns pFill; row 148a owns pWin (Langston 2026-10-02 boundary) |
| 166 | #692 — batch named at Step 1 | QUEUED | operator alert: no new trade has opened for a set time because the allowance is full, with manual close / prompt-exit options |
| 176 | #296 — batch named at Step 1 | QUEUED | one rate-limited path for placing and cancelling orders |
| 183a | B-MAKER-CANCEL-ON-DROP (`#1103`) | QUEUED | after row 183, with row 176 (#296): in live mode a dropped resting buy must be cancelled at Kraken, or it can fill into a position nothing tracks (… |
| 183b | B-LOSS-WINDOW-OPERATOR-CLOSES (`#1154`) | STEP 7 OPEN — base fix deployed. Coltrane approved the proof contract with riders (pushed record `443eca9c8`). Capture implementation, staging proof and Stage 5 reset are held. | after row 183a: the kill switch's loss count should leave out operator closes by label; interim no restart within 24 h of the paper reset |
| 183c | B-SIZING-SLIP-DETECTOR (`#1155`) | QUEUED | after row 183b: a standing detector for a mistyped max position %, paper and live |
| 192 | B-KRAKEN-FEE-WATCH | QUEUED | notice when the exchange changes fees |
| 194 | — batch named at Step 1 | QUEUED | after KRAKEN-LIVE-KEY: confirm live fees |
| 196 | roadmap 21-3b — batch named at Step 1 (with Langston) | QUEUED | the feed-reliability threshold, plus `#1041`: build the parity gate's inputs before its threshold is set (added 2026-11-20 — the plan row was missing from this list) |
| 196a | B-XSTOCK-ATR-RECORD | STEP 7 of 11 — deployed `864127d7c` 2026-12-05; xStock cells after the 2026-12-07 reopen (KD-207: finish before ATR-dependent forward xStock evidence) | KD-105 (Kyle 2026-11-20, option A): the END of my queue, after row 196, before the go-live rows. The xStock path drops ATR before the paper position is saved; a bug investigation first |

## THE OTHER LISTS — listed so they can be seen, not touched

- `CC_A_SESSION_TASK_LIST.md` (OLD Claude)
- `CC_INFRA_SESSION_TASK_LIST.md` (Infra Claude)
- `CC_B_SESSION_TASK_LIST.md` (NEW Claude)
