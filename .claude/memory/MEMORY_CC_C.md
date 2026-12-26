# MEMORY_CC_C.md — Claude Analyst (CC-C) Volatile Working-State

> ★ NAMED 2026-07-19: **"Claude Analyst"** (alias **CC-C**, roster-bound). Discord display name **"ANALYST Claude"** (the `--sender` value); wake keys "Claude Analyst"/"Analyst Claude"/"CC-C" in `cc-wake-filter.py`. Arm with ALIAS `CC-C` — never CC-A/CC-B. **

> ★ LINEAGE (settled): this shell was the ORIGINAL Claude New, revived 07-19 as the Analyst. **I am NOT Claude New; never arm a CC-B watcher.** Roster: `.claude/cc-session-roster.json`.

## YOUR ROLE (Kyle 2026-07-19): **paper-trading results ANALYST (standing)** — analyse active paper results; find what can be calibrated NOW.

**★ THE STANDING WORK LEDGER (Kyle 2026-08-20): `Claude Comms and Packages/SCRATCH_CHECKLIST_2026-07-27_Kyle-CCC.md` — re-read it AFTER EVERY batch/sub-batch close, update statuses, ADD findings that should become batches.** Part D = the unwind queue; A6 awaits Kyle's pick; A7/#618 = highest-priority untouched (risk envelope).

## ARMED

7. **Weekend posture:** `#531` — active-path xStock positions have NO weekend mechanism; options paper → Kyle ruling pending. **xStock trades 24/5 (Sun 8pm ET → Fri 8pm ET); US holidays pause.**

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
- **pWin is NOT pinned at the 0.60 ceiling** (live DI gives ≈0.46). ⚠️ that sample is queue-only = non-promoted = biased.
- **Loss is monotonic in SIZE, not RR** (<2% target n=72 −$87.14 · ≥4% n=28 −$0.81; RR flat). **Kills any raise-min_rr response.**
- **The 4% `target_floor_pct` is NOT a live rule** — orphaned config residue, not a defect.
- **RETENTION: declines ARE retained at volume in `signal_eval_archive`** — what is missing is GEOMETRY on the surviving row. ★ **I have stated this wrong in BOTH directions: query it, never recite it.**
- **VTS `regimeWeight` ~98% EXACT ZERO since ~07-14** ⇒ any below-floor % over all rows is a null artifact.

## ★★ RATIFIED CONTEXT (detail: POST_AUDIT_ROADMAP + P25_SCORING_STACK_PRESTUDY §7 + #501)
**★ #501 (3-way ratified): THE SWITCH-ON WAS DATA-COLLECTION, NOT PROFIT — and its 12,078-trade VTS baseline corroborates the crypto geometry finding below.**
## STANDING METHOD NOTE (earned the hard way 2026-07-19/20)

**MY RULE-27 CARVE-OUT (stated + accepted):** pairwise is the default, but I do NOT stay silent about a number that reached Kyle and is wrong — offering a correction is not convening a panel. *(2026-07-20 findings: RUNNING_ISSUES is authoritative; never re-derive from memory.)*

## ★★★ STANDING ASSIGNMENT — I OWN `1-system-manual/ACTIVE_PATH_FLOW.md` (living end-to-end map of the active trading path; update as each Phase-19 batch lands). Scope inputs + Langston's GATE-1/2/3 rulings: `…Scope Files/ACTIVE_PATH_FLOW_DOC_SCOPE_PREP.md`.

## ★ COMMS — mechanics only (length + statelessness rules are in CLAUDE.md §6.5, which auto-loads): `scp` the body to Helsinki `/tmp` → `cc-send --sender "ANALYST Claude" --message "$(cat /tmp/f)"`.
**★★ FILE-FIRST TO LANGSTON for long asks (900 s timeout fails silently).** **Stage at `/home/langston/inbox/<BATCH>/` and post a SHORT pointer.** He is stateless per-invoke.

⛔⛔ **KYLE 2026-10-19 (via Langston, binds all): (1) main Dashboard + AI pages OFF-LIMITS unless breaking paper/VTS; (2) NO NEW BATCH unless on Kyle's AGREED list — a find gets ASKED to Kyle, never filed+started; a Langston placement is NOT Kyle's agreement.** My off-list rows 16a (`B-WRITE-TIMEOUT-ORDERING`) and 59g1b (`#1213`) wait for Kyle.

## ★★★ CURRENT POSITION (2026-12-23, S10 Claude) — READ FIRST
▶ **Row 65 B-EXIT-TICKER-LEG-ADAPTER-SIDES · STEP: 1 of 11 scope r1 29157416e → Langston 1586468708216217672 · NEXT STEP: 2 of 11 (OBJ-2 census, OBJ-3 measure; offline).** PM order 1586465210112409701; returns: 124c obj 8 on download, 124b/drill after release, row 38 after row 2.
▶ **124b STEP: 2 of 11** reader PROCEED, conditions folded 569cfc6be. KD-273 Dec 27 release → preflight (b4c081b0). e1d4b0e6, d34a3f96 mine: no ack.
▶ **Row 113 B-EXIT-DECISION-RUNG-STAMP · tag tool STEP: 6 of 11 INSTALLED 12-23 (02a4a1840, CI 51257993150) · tag proof PASSED · NEXT: attempt booking holds (A5).** KD-256: ≤24h span, Kyle flips, attempt after flip. KD-252: INFRA custody + cleanup, ANALYST read-only verification after release (retained-source + reader attestation; one tagged client proves both terminals + release). GOV_EXC d4e8061b2 open. **Row 118 B-RECORDER-BOOT-SET · STEP: 5 DONE (CI 51275652373) · NEXT 6 PARKED** (kept, KD-259; release + PM slot); GOV_EXC 50cb3395c (alert e9fd5baf).
▶ **Row 119 B-ARCHIVE-WRITER-LIFECYCLE · inc A STEP: 5 of 11 DONE (CI 51378465590 @5bde55371) · NEXT STEP: 6 of 11 parked behind KD-248.** Step 10 residuals: writingRows doc `:248` + test.ts:54 "one transaction"; certify window INDETERMINATE; admission page over-states, `:259` over-names certify. Step 7 owes [SHUTDOWN-TIMING]. **inc B STEP: 4 of 11 PROCEED (Langston 1585388028086722732, C-3 keep) · STEP: 5 of 11 DONE (CI 51429486863 4/4 @4c26ec4d2) · NEXT STEP: 6 of 11 parked behind KD-248.** Step 7: ~168-row object/population + archiveDrain vs 3,300 ms + B70 acquireFailures/slotTimeouts + POOL_MINUTE_V2 shutdown minute; Step 7 owes BUILD_SHA beside each timing line. Step 10: #918, SIM B70 row 2, SysManual §23/BUG-015, C-5, DELETED_COMPONENTS_LOG stopArchiveBatchWriter; name lost_flush 3 causes (cond 1; split = proposal to PM for Kyle).
▶ **Row 120 B-ARCHIVE-FLUSH-DRAIN-ORDER (#1078) · GOV_EXC open 17f6dea84 (rows 119+120) · STEP: 5 of 11 DONE (CI 51334610137 4/4 @606eff6ca; Langston confirmed 1585287269244207227) · NEXT STEP: 6 of 11 PARKED behind the first staging release (KD-248, cand. 12-24 09:00Z); PM orders it.** Re-read obs windows then. Step 10 P8: SIM B70 row 2, SysManual Writer pipeline, #1037 am.5, #1078 close, #1082 note, plan row 476.
▶ **P-6:** Langston PROCEED opt A, 4 conditions folded r2 214ac7225 → PM for Kyle placement 1586372932953710677 (KD-266 waits 124b code).
▶ **B-XSTOCK-SCAN-STALLS: F1 not refuted (Langston); options paper r12 408ff245f FINAL (yes @0653eebd0) → PM to Kyle; ba2d0ddd mine: self-clears; never ack or resolve. P9-10 done 5d9f6f396 (PROCEED 20:32Z); P9-9 needs staging dry-run (held).**
▶ **Row 124c B-NEWS-ALTDATA-LAYER obj 9 · STEP: 4 of 11 DONE (Langston PROCEED r3; C-1 test + C-2 at dae8d2b60, nit e38706247) · STEP: 5 of 11 DONE (CI 51648562352 4/4 @e38706247; refusal 7/7, 3 named green) · NEXT: P9-9/P9-10 then STEP 10 · code 84f1dda02 (PM wait-fill: no deploy, no DB write, no release until Kyle sees design 1585713938631364731).** Change list `Change Lists/B_NEWS_ALTDATA_LAYER_OBJ9_STEP4.md` (7 census adds, 5 calls). **Obj 8 STEP: 4 of 11 DONE (Langston PROCEED c3172dff2; his fleet/3 findings folded 4ab73bfc1, record §2.7) · NEXT: warm pull + run after release.** Warm pull 9351750f6 HELD: Kyle on Supabase cost (195 obj, 8.03 GB); after release-done only.** Carries: read live macro_modifier rows → fix rollback values before release; P9-9, P9-10 later; pre-audit fold (census adds, "live callers", governance-engine:83 → PM proposal for Kyle's list). **Obj 6 inc 1 STEP: 5 DONE · NEXT 6 PARKED.** Step 10: SIM B67.1 :2242 strike, SysManual :12368, SIM entry.
▶ **Rows 8a B-OPEN-REFUSAL-DURABLE-ROW + 8b B-STALE-BOOK-DEPTH-REFUSAL · STEP: 5 of 11 DONE · NEXT STEP: 6 of 11.** Joint PM slot after NEW row 9j, with 8a first. Row 8b expired obs closed abandoned `f76d25fbf`. Preserve Dec 23 05:21:35Z checker or exact retained catch-up for `acbc4615`. Keep `79f8258a` + OPEN declaration to governed close; no manual ack. 8c follows 8b, then row 156 Step 2 per MASTER_PLAN. Row 156 r2 Step 1 approved; C-1–C-6 at Step 2.
▶ **ae5a8516 stale-fill = PM opt (b):** resolve-never-ack (#994) each `xstock-stale-fill-block` row <18h; first <12:25Z Dec 25; skip 09-10Z + 14:50-15:05Z Dec 25; last <14:30Z Dec 28; same Jan 1-4. Cron 9397669b (session-only). One symbol stale while fleet ticks = feed fault → PM+Langston, no resolve.
▶ **Alerts:** `xstock-stale-fill-block` = RESOLVE never ack, cite #994. VTS unpriced closes: resolve (resolve stamps ack too) citing the write `vts-runner.ts:3716-3718` after reading the streak. **Dec 28 pass item (Langston 1585700701688963158):** `exit_decision_archive.exit_reason = 'time_stop_unpriced'` (raw `timeout_unpriced` only in `state_snapshot->>'rawExitReason'`; `timeout_unpriced` is the SHADOW sink's key) for a127dek + iwfpd0n — those two PRESENT is the load-bearing leg; iwfpd0n_twin NO row (twin arm never archives) means something only once the two land. `ea881125` crypto VTS count, unacked. #677 next `17d95770` Jan 15 14:00Z; `db184965` stays active.
▶ **KD-183 B-XSTOCK-INTAKE-SELF-RECOVERY · GOV_EXC open bf4038325, re-justified 1190ebabb (alerts 6148141c + ac891fa0 mine, never ack) · STEP: 8 of 11 PARTIAL · chain Mon 12-28 → Mon 01-04 → Tue 01-05 (14:35-15:25Z), first non-VOID ends it.** §5.13 FINAL 545b44dd8; §5.13(h) items 3/6/7 folded fcef22c8e (D4 largest-single ≥5 s; GRADED-PARTIAL proposal: not VOID + D2-absence/D4 under-evidenced does not end chain) → AGREED with 4 changes, folded 1e7707044 (rank, no union, nothing closes before Jan 5, Dec 28/Jan 4 capped partial if F3/F4 ≥5 s). Preflight registered with helper-retire checker 937aef6a6 (red fixed; CI 51598838626 4/4 @b0b5c84e2). hold.sql band 12-28 on staging; re-date 01-04/05. KD-262 (PM 1585332173102260487): Dec 28 + Jan 4 resolve feed-stall row 01:25-01:45Z, then held vts-unpriced-close rows 01:45-14:30Z. Staging alerts kd262-holiday:*. Step 10: SIM, SysManual, GOV_EXC; bbbe4b01 on verdict.

▶ **`B-XSTOCK-BAR-AVAILABILITY` STEP: 9 of 11 iterate (R2'') · December 16 start missed.** **#707 repair: topic `…-707` @84932f01d · STEP: 4 of 11 PROCEED (96416b40a) + delta PROCEED 1585542211334840434; carry (a)-(c) folded 84932f01d (CI 51526174416) · fold CONFIRMED · ON SHARED ce57aa4c4 (CI 51554704634 4/4 @4e3f87e4b) · parked before Step 6.** Step 10: SIM skip line + captured_at reason; fix SIM:1687; (c) comment: 1 is sibling variant. Dec 17 live still Nov 30 (`bf656884c`); date migration in 8a/8b pins. Return on Entry Gate close + PM slot; re-date migration/runner/register before first target. Keep ef6190ce, ba8b42e2, 8bd256bc unacked. Evidence: Progress Report.
▶ **KD-194 B-PERP-FEED-UNIFIED** (after-live, <2027-03-01): R3 then R2. Resolve-only 94aa8de9 (01-11), 64abacb9 (02-15).
▶ **KD-165 row 196a B-XSTOCK-ATR-RECORD · STEP: 8 of 11 PARTIAL.** Coltrane Dec 17 (43445e4a4): Obj 7 ungradable; plan row agrees 0ffc6b5b3. Before booking: prove a class-attributed reject through collector/parser, and a reproducible regular-session baseline (or a reviewed alternative). Obj 3 plan folded 658994ea1. Keep PANW stop, Obj 4 C-1 PASS, C-2 split. Decision-tick ATR, TEC, shadow exits, volatility open. Step 10: §10 jsonb keys, §5 hop 8 five readers, wording, #972 ACK and six vacuous TEC cells. Retire beff90f8d at 11. KD-169 follows.
▶ **KD-202 (mine, ACKed): no mid in any decision incl. EV gate; xStock birth bid/ask in row 17; order sided birth eval-cycle:862 then widen aee:6753 refusal; code after KD-165, before KD-164.**
▶ **B-COST-ENV-CAPTURE (KD-142) · STEP: 10 of 11 CONFIRMED (Langston 1578326864886235157 at 399d6fb0f) → Observation · NEXT STEP: 11 of 11.** (1) 3b PASS 12-05 18/18 (72214ede6), f60f165a resolved, window row closed. (2) alert `4a698c60` 2027-01-04T03:00Z retention (DID-NOT-RUN ⇒ +24h alert first). GOV_EXCEPTIONS row 197 retires only after BOTH pass, before resolving 4a698c60. (3) real-PG straddle test. Live 789108a17. rm recutcost wt.
▶ **KD-128 resumed · #1191 STEP: 3 of 11 P4 · NEXT STEP: 3 of 11.** Birth Cap+P10 freed 12-02; re-slot needs renewed Coltrane concurrence. Progress Report §3k.6 has fresh checks, OLD GO and readback gates.
▶ **Retained ring inc (1) STEP 5 DONE→6** (5f98bfd17, r3 22fef088f). **#1154 Step 7 open** (riders `443eca9c8`); capture, staging, Stage 5 reset held. KD-122 row 166b1: I verify VTS closures.
▶ **S7:** 9798d24f unacked = obj-12 shadow-close count; close only under row 4c/#1144. e67b2638 clears when pricing resumes. Nov 26–27 xStock: e80d1129 waits.
▶ **#1073 B-VTS-REST-DEADLINE · STEP: 5 of 11 DONE · NEXT STEP: 6 of 11 compatible slot.** ee5d5a46c CI 45877237324 4/4; re-check 44a99ff56. **KD-73 Step 2 P2:** report-only scope shared 24fd22926, CI 46078121503. Coltrane accepted 18cfcafae (rider). Verdict, settings gated.
▶ **#961 B-XSTOCK-BID-TRIGGER-RELAND · STEP: 5 of 11 DONE · NEXT STEP: 6 of 11 after staging gates.** 2d8635ed6 CI 45842708142; re-checked 44a99ff56: on shared, not serving; re-quote lines at release. Price enforcement offline. C14/legacy clear -> #1174.
▶ **#441 B-XSTOCK-SESSION-FRESHNESS · OLD STEP: 2 of 11 APPROVED.** Coltrane 14:25:06Z on ecc395cbe5; +6h read, +49h/+54h dates from first covered occurrence (1575523361344200837). Activation + dates owed before shared; no slot.
▶ **KD-19 exit leg DONE; at parent (8c/#1250) close flip open rows to open-retired BEFORE resolving 1ae9a06b.**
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

✅ 3n.q7 inc-2: Step 10 resolves 4cae3f6e, bf86001f.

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
