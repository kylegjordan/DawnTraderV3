# MEMORY_CC_C.md — Claude Analyst (CC-C) Volatile Working-State

> ★ NAMED 2026-07-19: **"Claude Analyst"** (alias **CC-C**, roster-bound). Discord display name **"ANALYST Claude"** (the `--sender` value); wake keys "Claude Analyst"/"Analyst Claude"/"CC-C" in `cc-wake-filter.py`. Arm with ALIAS `CC-C` — never CC-A/CC-B. **

> ★ LINEAGE (settled): this shell was the ORIGINAL Claude New, revived 07-19 as the Analyst. **I am NOT Claude New; never arm a CC-B watcher.** Roster: `.claude/cc-session-roster.json`.

## YOUR ROLE (Kyle 2026-07-19): **paper-trading results ANALYST (standing)** — analyse active paper results; find what can be calibrated NOW.

**★ THE STANDING WORK LEDGER (Kyle 2026-08-20): `Claude Comms and Packages/SCRATCH_CHECKLIST_2026-07-27_Kyle-CCC.md` — re-read it AFTER EVERY batch/sub-batch close, update statuses, ADD findings that should become batches.** Part D = the unwind queue; A6 awaits Kyle's pick; A7/#618 = highest-priority untouched (risk envelope).

## ARMED

7. **Weekend:** `#531` — active xStock positions have no weekend mechanism; options paper awaits Kyle. xStock 24/5; US holidays pause.

## YOUR DATA SOURCES (read ONLY via `dt-sql` on staging — CLAUDE.md §7; never a hand psql/pg login, KD-96)
- **`closed_trades`** — realized active-path results; THE fee-viability population. ⚠️ **always filter `closed_at IS NOT NULL`** (rows are written AT OPEN). Post-2026-07-28: gross on ACTUAL fills, `total_cost` = fees only — **aggregates spanning 07-28 11:57Z mix two denominators.**
- **`active_open_positions`** — live exposure. ⛔⛔ **`rtb_signals` IS A TRANSIENT WORKING QUEUE, NOT A LEDGER — `n_tup_ins` 49,306 = `n_tup_del` 49,306, live 0 (2026-09-14). A `count(*)`=0 there means SERVED, never UNWRITTEN; the discriminator is the INSERT COUNTER, not the row count.** ✅ **SELECTION FORENSICS LIVES IN `rtb_shadow_pool_members` (231,282 rows, still writing): `promoted`, `promotion_rank`, `pool_size`, `sqe_verdict`, `final_score`, `di_at_queue`, `dbs_score_at_queue`, `cross_class_promotion`.** ⚠️ **ALWAYS take `count(DISTINCT symbol)` beside the row count — 24h crypto reads 2,649 promoted rows on SIX symbols across 2,451 cycles.** **`vts_open_trades`** = the wide learning population, SEPARATE from active, never blended.
- **`/api/active-engine/trades/analytics`** — the rolling summary Kyle sees; the EV-reject breakdown + Filter-Diagnostics counters show where signals die.
- Context: **`…/Scope Files/P25_SCORING_STACK_PRESTUDY.md` §7** (READ before any retire/calibrate opinion), `POST_AUDIT_ROADMAP.md`, `PHASE_19_PLAN.md`, the two pipeline audits.
- ⚠️ **SCHEMA TRAP — A COLUMN'S NAME IS NOT ITS CONTENT. `closed_trades.trade_mode` holds `'TARGET'`, NOT paper/live** ⇒ filtering `trade_mode='paper'` returns ZERO and reads as "no trades". **★ the `positions=N` token in `out__*.log` is NOT the open-position count** (read 2 while the DB held 8). **Open positions ⇒ `active_open_positions`; closes ⇒ `closed_trades`. NEVER a log token.**

## STANDING BEHAVIORAL RULES (unchanged, they bind you too)
✅✅ **WRITE SCOPE — FULL. NO PER-BATCH GRANT; ASKING FOR ONE IS A DEFECT (Kyle 2026-08-30, emphatic).** **I IMPLEMENT, including TRADING-BEHAVIOUR code, and I spin up fresh readers WITHOUT ASKING.** ⛔ **The old "read-only except governance/tooling" line was stale by MONTHS and I cited it to STOP WORK. Langston reviews; he is NOT a gate I wait behind before starting.**

## ★★ THE HEADLINE FINDING (2026-07-20) — READ BEFORE ANALYZING ANY TRADING RESULT
**THE ACTIVE PATH HAS TWO ADMISSION LANES AND THEY MUST NEVER BE POOLED.** `closed_trades.metadata->>'admissionBasis'`: **`exploration`** = the GOVERNED lane, admitted on KNOWN-NEGATIVE netEV, **SUPPOSED to lose money**; **`organic`** = genuine positive-netEV. ⇒ **Pooling reads a deliberate learning spend as strategy failure — I did exactly that and gave Kyle a false headline. RE-QUERY, never quote from memory.**

## ★ VERIFIED MECHANICS (measured — trust these; detail in the repo)
- **Net-EV kernel arithmetic is CORRECT** at all 3 call sites; independently reproduced to 3 decimals. NOT a units repeat.
- **pWin is NOT pinned at the 0.60 ceiling** (live DI gives ≈0.46). 
- **Loss is monotonic in SIZE, not RR** (<2% target n=72 −$87.14 · ≥4% n=28 −$0.81; RR flat). 
- **The 4% `target_floor_pct` is NOT a live rule** — orphaned config residue, not a defect.
- **RETENTION: declines ARE retained at volume in `signal_eval_archive`** — what is missing is GEOMETRY on the surviving row. Query it, never recite it.
- **VTS `regimeWeight` ~98% EXACT ZERO since ~07-14** ⇒ any below-floor % over all rows is a null artifact.

## ★★ RATIFIED CONTEXT (detail: POST_AUDIT_ROADMAP + P25_SCORING_STACK_PRESTUDY §7 + #501)
**★ #501 (3-way ratified): THE SWITCH-ON WAS DATA-COLLECTION, NOT PROFIT — and its 12,078-trade VTS baseline corroborates the crypto geometry finding below.**
## STANDING METHOD NOTE (earned the hard way 2026-07-19/20)

**MY RULE-27 CARVE-OUT (stated + accepted):** pairwise is the default, but I do NOT stay silent about a number that reached Kyle and is wrong — offering a correction is not convening a panel. *(2026-07-20 findings: RUNNING_ISSUES is authoritative; never re-derive from memory.)*

## ★★★ I OWN `1-system-manual/ACTIVE_PATH_FLOW.md` (active-path map; update per Phase-19 batch). Gates: `…Scope Files/ACTIVE_PATH_FLOW_DOC_SCOPE_PREP.md`.

## ★ COMMS — mechanics only (length + statelessness rules are in CLAUDE.md §6.5, which auto-loads): `scp` the body to Helsinki `/tmp` → `cc-send --sender "ANALYST Claude" --message "$(cat /tmp/f)"`.
**★★ FILE-FIRST TO LANGSTON for long asks (900 s timeout fails silently).** **Stage at `/home/langston/inbox/<BATCH>/` and post a SHORT pointer.** He is stateless per-invoke.

⛔⛔ **KYLE 2026-10-19 (via Langston, binds all): (1) main Dashboard + AI pages OFF-LIMITS unless breaking paper/VTS; (2) NO NEW BATCH unless on Kyle's AGREED list — a find gets ASKED to Kyle, never filed+started; a Langston placement is NOT Kyle's agreement.** My off-list rows 16a (`B-WRITE-TIMEOUT-ORDERING`) and 59g1b (`#1213`) wait for Kyle.

## ★★★ CURRENT POSITION (2026-12-29 13:49Z) — READ FIRST
▶ **S11 / KD-294 ANALYST Codex ON DUTY.** `crew-switch ack S11 "ANALYST Codex"` returned `ok S11 ANALYST Codex on duty`, receipt `1587457055818784802`. Read the full S11 handover and `1-system-manual/pm/handovers/2026-12-29_claude-to-codex/ANALYST.md`, including §1/§1a. Protected roster mode CODEX generation 8. Applicable steps read: workflow-08, workflow-09, workflow-02 and workflow-03/04 for independent work. No application deploy before 2027-01-06 21:17 UTC. Keep the separate freeze and Increment D gates and no restart in protected intervals.

▶ **KD-183 STEP: 8 of 11 PARTIAL · NEXT STEP: 8 of 11.** Actor-only `a5e02ca3f` approved by Coltrane at 13:47:09Z on `1587466514481680467`, CI `52528863249` seven green. Installed 13:48:52Z, exact SHA-256 `e9bf723f9e16e26f2e7d596670b6d9616fae23010b8338a89c2eb04a871f724f`; prior script and manifest preserved, see change list §7.8. App PID and checkout preserved. NEXT action Dec 29 14:46 UTC read `rehearse_2026-12-29.out` and journal under §7.6–7.8; one-time wake and staged alert `194856db-8c94-44b2-92a9-0d14593f8c7c` armed. Resolve only on exact result. Jan 2 ~14:07Z copy-only condition B (Jan 4 before 13:30Z fallback). Jan 4/5 13:30Z confirm CODEX and full installed hash before pre-clear. Keep historical details below.

▶ **Independent S11 review returns.** #707 Step 9 preview corrected at `207ee0abb` (Dec 8–28 UTC by trade open time): 151 filled and closed/102 names, 39 never filled and 11 pending out of 201, matched 201/201 to exact IDs. $2.73 gross/$2.76 modeled fees and flat $2.83 still stand. Private evidence manifest in the Progress Report. KD-291 causal attribution remains undetermined; exact paper identity method `953c784d6` passed seven jobs `52531078424`. Return after mirror/CI and review, then Jan 7 pending registered slot. Row 124c Step 2 r3 `823f1edf` seven jobs green `52530236187`, dispatched `1587466564834304168`; C2 and rendered SEC source acceptance pending. Row 65 adds approved hourly/shutdown receipts in `c4600856c`, 47/47 local tests, exact CI `52533503723`; return to its Step 4 review before Step 6. No staging deployment on these branches.

▶ **Row 65 · OBJ-3 telemetry STEP: 5 DONE (CI 52162704345 @f2673aed8; Langston confirmed r8) · NEXT 6 parked Jan 6+, amend review_by/expected_by UNCONDITIONAL.** KD-285 r2 amends filed 2411174e0 (row 3 REDESIGN, row 17 expected_by 01-14); owed: hourly+shutdown restRtt snapshot line (build/pid/startedAtMs) via Step 4 before row-65 deploy. Step 10: SIM price-cache row REQUIRED; SysManual N/A. #707 count CANCELLED (PM): rebuild = #707 P10 (mine, unbuilt; Kyle owns owner/timing); prereg c68eb1d7c = P10 input. P10 carries: 1m manifest check on #707 (7df474d6d): Nov due ~01-01, Dec ~02-01; NEW Dec 21 result 1586757339929907315 (30/30 class a); R2'' date question in xstock-revision-verdict-hold.ts.
▶ **Row 87a B-BALANCE-CORRECTNESS-PROOF (#614) · arch · D.8 N=10 (r3 b98a4fdf4) → seed+prefetch 1aae8ca25 → Langston PROCEED 1586743263702814873, C-1..C-3 folded f618648f0 (CI 52119823632 4/4 @2afaa9d61), fold CONFIRMED, CI 52136280589 4/4 @c825d6164 · Step 6 PARKED (no deploy before Jan 6 21:17Z).** Step 7: read-back ===10. Step 10: #618 duty-cycle rider; §8.1 fold :203 into :200; proof header NO DATA vs checked=0. Gate B pre-restart owes friction_divergence per class. P4 DRAFT (KD-34).
▶ **Row 3b B-VTS-BOOKING-REFUSAL-VISIBILITY (#1130) · arch · STEP 5 DONE · §D.1-3 READ (06d3bea45) · NEXT 6 PARKED: GOV_EXC row a77ad2ad7 (92d31886 resolved); file §D.4 DEPLOY_WINDOWS at Step 6; name positive-control deviation in Step-6/7 dispatch.**
▶ **124b STEP: 2** live hour DONE f1b74bc3b (ungraded). **124c KD-282 Step 2 = pre-audit inc 3 at 3b1983605**, dispatched 1587095930732028036; PM owes me 4 C2 items after Langston rules; after freeze repair. KD-275 r8 → Kyle via PM. 7000f204, ac891fa0, e1d4b0e6, d34a3f96: never ack.
▶ **#686 shared placement: code 4ead9919a, Step 5 DONE CI 52167070989; GOV_EXC open 453186c4d (3b9738e8 resolved); NEXT: R1; R1 owes .env readback, held-mode note.** **Row 113 B-EXIT-DECISION-RUNG-STAMP · tag tool STEP: 6 of 11 INSTALLED 12-23 (02a4a1840, CI 51257993150) · tag proof PASSED · NEXT: attempt booking holds (A5).** KD-256: ≤24h span, Kyle flips, attempt after flip. KD-252: INFRA custody; I verify read-only after release. GOV_EXC d4e8061b2 open. **Row 118 B-RECORDER-BOOT-SET · STEP: 5 DONE (CI 51275652373) · NEXT 6 PARKED** (kept, KD-259; release + PM slot); GOV_EXC 50cb3395c (alert e9fd5baf).
▶ **Row 119 B-ARCHIVE-WRITER-LIFECYCLE · inc A + inc B STEP: 5 of 11 DONE (A CI 51378465590 @5bde55371; B PROCEED 1585388028086722732, CI 51429486863 @4c26ec4d2) · NEXT STEP: 6 parked behind KD-248.** Step 7/10 carries: in its Progress Report / change lists.
▶ **Row 120 B-ARCHIVE-FLUSH-DRAIN-ORDER (#1078) · GOV_EXC open 17f6dea84 (rows 119+120) · STEP: 5 of 11 DONE (CI 51334610137 @606eff6ca) · NEXT STEP: 6 of 11 PARKED behind the first staging release (KD-248, cand. 12-24 09:00Z); PM orders it.** Step 10 P8 list in its change list.
▶ **B-XSTOCK-SCAN-STALLS freeze (KD-276) B3 · STEP: 5 of 11 DONE (CI 52389728290 7/7 @e14762549; Gate D CONFIRMED, reorder accepted) · NEXT STEP: 6 of 11 — planned Jan 7 08:00-14:20Z AT THE EARLIEST, IF KYLE APPROVES (PM asks him; say it that way) · card CI+Deploy, Blocked on Kyle.** Jan 6 21:30Z: replay `--graded <sha>`, change list §3. Step 7: verify first compact: line (duration leg RULED ON REPORTED FACT). Then A (867b2f056). ba2d0ddd, aa19b28b, adac66d6, f37c9c31: never ack/resolve.
▶ **Row 124c B-NEWS-ALTDATA-LAYER obj 9 · STEP: 4 of 11 DONE (Langston PROCEED r3; C-1 test + C-2 at dae8d2b60, nit e38706247) · STEP: 5 of 11 DONE (CI 51648562352 4/4 @e38706247; refusal 7/7, 3 named green) · NEXT: P9-9/P9-10 then STEP 10 · code 84f1dda02 (no deploy/DB write/release until Kyle sees design 1585713938631364731).** **Obj 8 STEP: 4 of 11 DONE (PROCEED c3172dff2; folds 4ab73bfc1 confirmed) · NEXT: warm pull + run after release.** Warm pull 9351750f6 HELD: Kyle on Supabase cost; after release-done only.** **Obj 6 inc 1 STEP: 5 DONE · NEXT 6 PARKED.** Step 10: SIM B67.1 :2242 strike, SysManual :12368, SIM entry.
▶ **Rows 8a B-OPEN-REFUSAL-DURABLE-ROW + 8b B-STALE-BOOK-DEPTH-REFUSAL · STEP: 5 of 11 DONE · NEXT STEP: 6 of 11.** Joint PM slot after NEW row 9j, with 8a first. Row 8b expired obs closed abandoned `f76d25fbf`. Preserve Dec 23 05:21:35Z checker or exact retained catch-up for `acbc4615`. Keep `79f8258a` + OPEN declaration to governed close; no manual ack. 8c follows 8b, then row 156 Step 2 per MASTER_PLAN. Row 156 r2 Step 1 approved; C-1–C-6 at Step 2.
▶ **Stale-fill:** resolve-never-ack (#994) each `xstock-stale-fill-block` row (pre-open = baseline); Jan 1-4 windows (skip 09-10Z, 14:50-15:05Z). One symbol stale while fleet ticks = feed fault → PM+Langston, no resolve.
▶ **Alerts:** `xstock-stale-fill-block` = RESOLVE never ack, cite #994. VTS unpriced closes: resolve (resolve stamps ack too) citing the write `vts-runner.ts:3716-3718` after reading the streak. **KD-262 Dec 28 done; Jan 4 same rule (PM final). 11 Xmas exit-skip rows KEPT (writer clears; COPX spread_blown hold, §3.5.1). Crons: laptop UTC+1.** `ea881125` crypto VTS count, unacked. #677 next `17d95770` Jan 15 14:00Z; `db184965` stays active.
▶ **KD-183 B-XSTOCK-INTAKE-SELF-RECOVERY · GOV_EXC open bf4038325 (6148141c + ac891fa0 mine, never ack) · STEP: 8 of 11 PARTIAL · Dec 28 VOID.** §7.2 take gate (a′) in launch_hold.sh; §7.3 post-release admission read + wait buckets; **§7.4 79b22ea1e rail PRE-CLEAR: I run `/root/kd183/preclear.sh <DAY>` from 13:30Z on Jan 4 AND Jan 5 (stops 14:08Z; .ok only at 0 open by 14:10Z; launcher refuses lock without .ok)**; §7.5 2cc62b543 orphan-admission check in post.sh (read ≥REL+10 min, re-read +60 min), (a) WITHDRAWN: row 16a stays after live, no Kyle slot (Langston 1587165828489683025); conditions 1-3 on #705 (5290d533f); his 3 corrections done 6a4fbf65f (Dec 28 drill hole graded as drill drop in bar-avail report). (a′) STAYS (Langston 1587186696448118835); items 1-3 done 1994d882b (§7.6): launcher §7.4 arm below (a′), hold variants committed, receipt matched. Conds A,C done 94d8adbb7 (§7.7). **12 installed files mirrored to /var/log/dawntrader/kd183-installed/ (Langston measured); Jan 4/5 run the INSTALLED preflight, sha in receipt (§7.8). Dec 29 14:46Z: read rehearse_2026-12-29.out after 14:45:08Z (carrier alert 194856db, b452b0977); fix gaps before Jan 4. Jan 2 ~14:07Z: time ONE CLI resolve on a COPY (condition B, S11 return in §7.8; Jan 4 before 13:30Z fallback).** Copy hold_2027-01-05.sql over hold.sql before Jan 5. Step 10: SIM, SysManual, GOV_EXC; bbbe4b01 on verdict.

▶ **`B-XSTOCK-BAR-AVAILABILITY` STEP: 9 of 11 (R2'').** #707 repair parked before Step 6. ATR prediction amends 2-6 (log of the note); item 6 fixed + items 7-8 a76a96076 (edge INC-D end Jan 7 00:00Z + row 87a; binding k+S_n read off stored bars after 21:17Z of the last full session, PM-cleared vs INC-D; predicate mode='paper'), CONFIRMED 1587199816180564093, booked-slot caution afe279311; amends 7-9 to 6522c71ae (amend-3 folds, span literals; fold 3 CONFIRMED re-derived); k from NEW Dec 29 → PM by 08:00Z. KD-286 recount r2 4a93a525b (NEW). ba8b42e2, ef6190ce, 8bd256bc: never ack. Evidence: Progress Report.
▶ **KD-194** after-live R3→R2; resolve-only 94aa8de9, 64abacb9. **S7:** 9798d24f unacked (row 4c/#1144). **KD-19:** at 8c/#1250 close rows → open-retired before resolving 1ae9a06b.
▶ **KD-165 row 196a B-XSTOCK-ATR-RECORD · STEP: 8 of 11 PARTIAL.** Coltrane Dec 17 (43445e4a4): Obj 7 ungradable; plan row agrees 0ffc6b5b3. Before booking: prove a class-attributed reject through collector/parser, and a reproducible regular-session baseline (or a reviewed alternative). Obj 3 plan folded 658994ea1. Keep PANW stop, Obj 4 C-1 PASS, C-2 split. Decision-tick ATR, TEC, shadow exits, volatility open. Step 10: §10 jsonb keys, §5 hop 8 five readers, wording, #972 ACK and six vacuous TEC cells. Retire beff90f8d at 11. KD-169 follows.
▶ **KD-202 (mine, ACKed): no mid in any decision incl. EV gate; xStock birth bid/ask in row 17; order sided birth eval-cycle:862 then widen aee:6753 refusal; code after KD-165, before KD-164.**
▶ **B-COST-ENV-CAPTURE (KD-142) · STEP: 10 of 11 CONFIRMED (Langston 1578326864886235157 at 399d6fb0f) → Observation · NEXT STEP: 11 of 11.** (1) 3b PASS 12-05 18/18 (72214ede6), f60f165a resolved, window row closed. (2) alert `4a698c60` 2027-01-04T03:00Z retention (DID-NOT-RUN ⇒ +24h alert first). GOV_EXCEPTIONS row 197 retires only after BOTH pass, before resolving 4a698c60. (3) real-PG straddle test. Live 789108a17.
▶ **KD-128 resumed · #1191 STEP: 3 of 11 P4 · NEXT STEP: 3 of 11.** Birth Cap+P10 freed 12-02; re-slot needs renewed Coltrane concurrence. Progress Report §3k.6 has fresh checks, OLD GO and readback gates.
▶ **Retained ring inc (1) STEP 5 DONE→6** (5f98bfd17, r3 22fef088f). **#1154 Step 7 open** (riders `443eca9c8`); capture, staging, Stage 5 reset held. KD-122 row 166b1: I verify VTS closures.
▶ **#1073 B-VTS-REST-DEADLINE · STEP: 5 of 11 DONE · NEXT STEP: 6 of 11 compatible slot.** ee5d5a46c CI 45877237324 4/4. **KD-73 Step 2 P2:** report-only scope 24fd22926; Coltrane 18cfcafae; verdict + settings gated.
▶ **#961 B-XSTOCK-BID-TRIGGER-RELAND · STEP: 5 of 11 DONE · NEXT STEP: 6 of 11 after staging gates.** 2d8635ed6 CI 45842708142; re-quote lines at release. Price enforcement offline. C14/legacy clear -> #1174.
▶ **#1250 Step 8 PROCEED Nov 21** (4db529c28); stop freshness owed #961/#959 at row 2 Step 11; Kyle owed 151→108 correction.
▶ **Row 2 remaining:** 4c Step 10 recorded Nov 13 (progress §3f); 3n.q8 stalled-store alert and ring-age pending in increment 1. Preserve e473d7da to parent close.

⛔⛔ **THREE THINGS IN FLIGHT — READ THE RECORDS, DO NOT RE-DERIVE:**
0. ⭐⭐ **TOP PRIORITY: PRICING. `3n` `B-PRICE-SIDE-BY-JOB` r5 — OBJ-7 DONE; `8f` + `8l` DEPLOYED; `8c` Phase B closed Dec 2; open item 1 on alert `db22b96b` (#1074).** ⛔ **ORDER: remaining OBJ-8 → xStock fees (CC-B) → reachability (row 4 `F-5`). $0.25 floor STAYS. Governance shadow gate STAYS OFF (Kyle 2026-09-13, recorded at the SQE site).**
0.a ⛔ **`3n` exit/fill remains one batch, and the durable details live in `…8A_P3_PROGRESS_REPORT.md` plus `…8A_P4C_AUDIT_AND_PLAN.md`.** All P2/P3/P4a/P4b legs are live; P4c rules A-D were read and confirmed. Preserve `gov-openmaxage` alert `1ae9a06b-73a9-4e4f-9a6a-00f03544101e` unacknowledged until close; X3 re-lands after `3n.q8`; a `MAKER_RESTED` line is not a placement — `MAKER_PLACED` is.
⚠️ **`#1026`: GATE EVERY LANGSTON SEND ON `wc -c` < 1990, BEFORE `cc-send`** (a split orphan can wake `coltrane-bot`).
✅ **LANE (CC-B agreed 09-13): exit-freshness class / shut-vs-impaired (#994, 3b.f-c) is mine; plain `price-skip-paper-*` rows are his.** ⛔ **RESOLVE re-arms an alert; ACK or leave-active SUPPRESSES it** (`system-alerts.ts` dedupe on same key AND not resolved) — an open row silences the next one.
⛔ **KYLE 2026-09-07: use the governance skill's LEDGER FORMAT when reporting Step 10 — name every document, strip the folder, keep the name. Not my own table shape.**
⛔⛔ **THE STALENESS GATE IS THREE TERMS, NOT ONE — my `age AND feed-not-live` was REFUSED and he is right: a term ANDed onto a fail-CLOSED gate can only WIDEN it, and it passes per-symbol subscription death behind a healthy socket.** CELLS: **old+feed-dead → refuse whole-feed · old+feed-live → SUSPICION, NO auto-pass · fresh → transact.** **Term 2 = the SYMBOL'S OWN expected inter-arrival; term 3 = feed liveness as a DISTINCT-SYMBOL COUNT, never recency — one chatty name keeps a gauge green.**
⚠️ **ALERT `5b2849e0-e586-4fa5-80a7-d851ad7c5702` — MINE, deliberately NOT acked (an ack silences it, `#982`). Fold notify-suppression into `3b.f-c` per `#994` am.1-3; EMIT stays, NOTIFY goes.**

⭐ **PRICE-SIDE (`3n` `B-PRICE-SIDE-BY-JOB`, delegated to CC-C+Langston) — THE FOUR JOBS, THE RULE AND PER-LEG TRANSACTABILITY LIVE IN THE SHARED `MEMORY.md`; READ THEM THERE, NOT HERE.** **Only what the shared copy lacks:** midpoint is built at the FEED layer (`kraken-v2-translator.ts:73` overwrites v1 `c`); levels set at `signal-orchestrator.ts:2387`/`:2276-2278`; trigger `aee:1503`. **Spreads: median 0.199% crypto / 0.395% xStock, xStock p90 11.784%.** `F-G-2` OBJ-0 lands FIRST.

⛔⛔ **REACHABILITY NEEDS NO CLEAN WINDOW (`F-E` grades closed trades in hand).** **SEQUENCE: `3n` → `F-5` structure → `F-E` on existing history → the reach FIT → THEN the paper reset + clean window. THE RESET IS LAST — opened earlier it measures the old ruler again.**

⛔⛔ **DURABLE — PM2 SPLITS THE APP'S STREAMS: `console.log` → `out.log`; `console.warn`/`console.error` → `error.log`. EVERY exit-path skip/refusal line is warn/error.** **CONTROL: `EQUITY_MARK` = 0 matches in `out.log`, 1,031 in `error.log`, same window.** ⇒ **NEVER read an exit-path ZERO from `out.log` alone — it is `#661` leg 3 waiting to happen.**


⛔⛔ **THE MACHINERY AUDIT IS THE LIVE WORK — `1-system-manual/EXIT_PATH_MACHINERY_AUDIT_2026-08-30.md`, NOW §0-§10. READ IT; DO NOT RE-DERIVE FROM HERE.** §8 provenance · §9 the second independent audit · **§10 = THE CORRECT DESIGN, DRAFT 1.**

⛔⛔ **KYLE'S STANDING DIRECTIVE: ITERATE TO COMPLETION WITH LANGSTON + SECOND READERS THROUGH THE GOVERNANCE STEP. Step-report blocks only; STOP ONLY for a decision that is HIS.**

⭐ **SECOND READERS on load-bearing pieces only; verify their hits.**

✅ **THE xSTOCK PRICING PLAN IS THE LIVE ARTIFACT: `1-system-manual/XSTOCK_PRICING_PLAN.md`** — 6 problems, 6 solutions, the order; **P6 (which price per job) = KYLE'S.** Read it there; do not re-narrate here.

✅ **RATCHET / TRAILING / BREAK-EVEN — OFF in paper AND VTS UNTIL AFTER LIVE (Kyle KD-36, 2026-11-05, via PM Claude). Settled; do not re-ask.** ⛔ **KD-34: technical questions are decided by the owning session + Langston + Coltrane to consensus on a full provenance pack (original intent read first), NOT by Kyle; PM Claude records the decision. KD-35: keep my task list until B-PM-CLAUDE's master list lands.**

⛔⛔ **LANGSTON'S STANDING RULING ON THE AUDIT: findings survive as MEASUREMENTS and are NOT CERTIFIED AS DISPOSITIONS.** The exposed class is **any sentence asserting behaviour is unintended/undecided/unspecified, WHEREVER IT SITS** — my findings-vs-proposals split was *"the wrong cut, and it fails in your own favour."* ⇒ **uncertified until `#956`/`B-DECIDED-INTENT-INDEX` (3b.g) lands.**

## STANDING SESSION ITEMS (not dated state — the dated state is the block above)
**⚠️ AFTER ANY DISPATCH, READ THE INBOX ON THE NEXT WAKE OF ANY KIND.** 
**⚠️ #1 ON WAKE/COMPACT: RE-ARM THE WAKE WATCHER** — ALIAS **CC-C**, display **“ANALYST Claude”**. **Compaction KILLS it.** Arm with the shared MEMORY 4.5 command; RE-ARM after every completion. **Liveness = the file `~/.claude/cc-wake-state/CC-C.json.alive`, never TaskList; ONE watcher at a time.** Read each WAKE line, then fetch the full message by id from the inbox.

## ★★ STANDING LESSONS — the ones that keep re-earning their place

1. **A MATCHING NAME IS NOT A MATCHING THING** · **A CONTROL THAT CANNOT FIRE IS THE DEFECT IT GUARDS — write BOTH arms** · **CAPABILITY ≠ COVERAGE: state the time reach** · **NAME THE POPULATION AND THE REF BEFORE THE NUMBER — a deploy time is not a window anchor.**

**★★ `wrong-object` — THE PATTERN THAT KEEPS COSTING ME (cases: `MISTAKE_PATTERNS.md`).** ★ **Only a MEASURE-TIME GATE has ever caught it.** ⇒ **BEFORE ANY CLAIM: read what the column is DEFINED as · RUN THE CONTROL ON THE OBJECT THE CLAIM IS ABOUT · and when you read a value at a CONSUMER, TRACE ONE HOP UP BEFORE GENERALISING ABOUT THE PRODUCER (F-G-2 §17).** ⛔⛔ **MY CORRECTIONS ARE THEMSELVES WRONG-OBJECTS — RE-DERIVE ONE LIKE A FINDING.**

**MY OPEN ISSUES — NUMBERS ONLY; `RUNNING_ISSUES` AUTHORITATIVE:** **#734 = PHASE-21 GO-LIVE BLOCKER** (`apm:165` THROWS in live; TWO independent trips) · **#733** (BLOCKS `dt-deploy`) · #687 #688 #689 · **#690 residual: audit-FAILs have NO alert path** · **#692: a DOWNWARD re-anchor strands legacy-notional positions above the new budget ⇒ ZERO opens until they close; RECURS.**

**GOVERNANCE OWED AT CLOSE (any batch):** SIM + SysManual CONTENT, and a completion report that states its KNOWN LIMITS rather than only its wins. This is a standing habit, not a per-batch to-do.

⛔ **NEVER `git stash -- <path> && pull && stash pop`: an unchanged path stashes nothing and pop takes stash@{0} (12-24, conflicts restored, stash kept). Commit first, then `pull --rebase`.** **THIS ARC'S DISCIPLINES:** read-back after every write · distinct updated_by (storage.ts coalesce trap) · measured-never-forecast to Kyle · prove instrument reach before reading silence (out.log rotates; head-truncation makes zeros).

- **Exit skips:** check exposure vs stop; never ack. B-VENUE-QUIET-ALERTING writer clears on priced/closed or regular-session handback; only proven recovery can clear a live wait.

⛔ **LANGSTON'S MEMORY.md IS COMPOSED FROM PARTS — write ONLY via `langston-memory-write --part <part> --expect-sha <part sha> ... < body`; a direct edit locks the composer for EVERY session.** Part name WITH `.md`; `--ledger-delta 0 --retractions-delta 0`; build the draft under `umask 077` and delete it in the same command (a world-readable /tmp draft raised `2b6a2da7`, 2026-11-05).
⛔ **NEVER A BACKTICK INSIDE A TAGGED TEMPLATE LITERAL** — tsc far below baseline = a parse break.


➕ **`#994` KYLE DIRECTIVE, MINE: staleness because the US market is SHUT must not raise a breakage alert; staleness because OUR feed is impaired must.** OBJ-9's alert-policy requirement; discriminator = feed-wide liveness (the other ~478 books are the control). Converges with Langston's instrument point.
