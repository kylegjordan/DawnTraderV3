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
**★★ FILE-FIRST TO LANGSTON, ALWAYS — MEASURED 2026-08-23:** a long inline dispatch hit `claude timeout after 900s` and the bridge logged *"error … suppressed in channel"*, indistinguishable from silence; my re-poke deepened his queue. **Stage at `/home/langston/inbox/<BATCH>/` and post a SHORT pointer.** He is stateless per-invoke.

⛔⛔ **KYLE 2026-10-19 (via Langston, binds all): (1) main Dashboard + AI pages OFF-LIMITS unless breaking paper/VTS; (2) NO NEW BATCH unless on Kyle's AGREED list — a find gets ASKED to Kyle, never filed+started; a Langston placement is NOT Kyle's agreement.** My off-list rows 16a (`B-WRITE-TIMEOUT-ORDERING`) and 59g1b (`#1213`) wait for Kyle.

## ★★★ CURRENT POSITION (2026-12-18, S9) — READ FIRST
▶ **KD-248 #686 learned-weight preservation (MASTER_PLAN item 2a) · STEP: 2 of 11 DONE (offline design) · NEXT STEP: 3 of 11 in progress.** Coltrane Dec 18 11:10:31Z on request `1583439745869152319` and exact `df9b095a41fb0f1abf07cbfa4c3ed5d0a2c657b0` (CI `50276717983` 4/4) gave offline design PROCEED and first-transition handoff HOLD. `P19_B_FEEVIABILITY_686_PRE_AUDIT.md` is pinned on `review/analyst-kd248-686-step2`. Step 3 branch `review/analyst-kd248-686-step3`, CI alias `migration/analyst-kd248-686-step3`: first checkpoint verifies the pinned five-regime state and routes archive through it. Five resolver tests passed. Scratch archive read produced 5/5 rows from one exact generation, with no archive created in the held, mismatched and retired-regime controls. Next: serialized publication, crash/retry and history reconciliation, both manual entrances/timers and status. Reproduce the legacy 3/5 sparse and 0.994 zero-score outputs through the actual writer, keep the incumbent on validation refusal, and review the exact producer-policy boundary before changing coverage or math. INFRA owes installed writers, mount and independent restoration, OLD the local ingress fence/drain and normal tool rehearsal, NEW the revised #1263-compatible D and return and renewed pair gates. Original D/return remain held. Preserve v1 history and all learned copies. No data move, staging, deployment or shared placement. Return to row 112 Step 2 while #686 waits. Keep 124b Dec 18 14:27/14:30/15:29Z and joint 8a/8b armed.
▶ **Row 112 B-DECISION-INSTANT-QUOTE · STEP: 2 of 11 open · NEXT STEP: 2 of 11.** Coltrane passed Objective 1 offline preparation Dec 18 05:18:29Z on `fb9ba3c93`, CI `50227206383` 4/4, reply to Discord `1583351995077501051`. Record the digest rider: verify rendered SQL and register restricted custody before use, seal captured bytes before sanitizing. `112-O1-CUSTODY-PREP-20261218` exercised 4/4 synthetic controls. Return on actual serving boot/policy, retained source coverage/drops, real winner/control IDs, installed read plan, 24h linked-evidence ruling and separate read/custody clearance. Keep the final freeze, live/outcome access, shared placement and row 113 held. Review topic `review/analyst-row112-o1-ci-recovery`.
▶ **124b KD-225 · STEP: 2 of 11 · RETURN Dec 18 14:27Z preflight for 14:30–15:30Z no-restart capacity-only census.** Register `3bf98aecb`, boundary checks and void rules `74466f92c`; prep end receipt at 15:29Z, review by 16:00Z. Timing, instrumentation and full pilot still held. KD-226 follows 124b close.
▶ **Rows 8a B-OPEN-REFUSAL-DURABLE-ROW + 8b B-STALE-BOOK-DEPTH-REFUSAL · STEP: 5 of 11 DONE · NEXT STEP: 6 of 11.** Joint PM slot after NEW row 9j. Change List has the serving-to-shared census and Step 7 obligations. 8a overdue OPEN declaration and stale register await governed placement. 8c follows 8b, then row 156 Step 2 per MASTER_PLAN. Row 8 closed Dec 7. Row 156 r2 `05b0f5de8` Step 1 approved; pack answers and C-1..C-6 at Step 2.
▶ **S9: Coltrane reviews; KD-246/247 ACK.** PM released the shared CI hold at `f8854ea88` (4/4 `50071077122`); ordinary exact review and CI gates apply. GE/USD `4a66b2ba` three pre-RTH refusals Dec 14; regular-hours recovery unproved, alert active. Crypto VTS `ea881125` persistent count, unacked. `e0fbfef7` resolved Dec 6 on weekend evidence. #677 eight locks as expected; next `17d95770` Jan 15 14:00Z. Standing `db184965` stays active.
▶ **KD-183 B-XSTOCK-INTAKE-SELF-RECOVERY · STEP: 8 of 11 PARTIAL · NEXT: drill (12-14 HELD by stop; re-date); re-date window d832a9898.** Plan FINAL in Change Lists/B_XSTOCK_INTAKE_SELF_RECOVERY_STEP7.md §5-§5.9 (D0-D6 PROCEED, hold 270s from 14:45Z). Order: census DEPLOY_WINDOWS → D0 → drill → §6 → Langston Step-8. Step 10: SIM + SysManual + GOV_EXCEPTIONS row. Resolve bbbe4b01 with the verdict. rm recut183 wt. Then KD-165 (196a) → KD-164.

▶ **`B-XSTOCK-BAR-AVAILABILITY` STEP: 9 of 11 iterate (R2'') · December 16 start missed.** Dec 17 live still Nov 30 on `bf656884c`/730. The pending date migration is already in the 8a/8b pins. Return on Entry Gate closure and PM slot; re-date migration, runner and register before the first target carrying it. Keep `ef6190ce`, `ba8b42e2` and `8bd256bc` unacked. Progress Report has exact evidence.
▶ **8c-OFF-REMOVAL Phase B ✅ CLOSED Dec 2.** Alert `db22b96b` (mine) carries open item 1 — its body holds the sided/mid/no-open rule (#1074). Parent conversion owes S30 SIM text, xStock-stamp wording, fossil-allowlist line. NEXT: KD-121 bounded replay.
▶ **KD-194 B-PERP-FEED-UNIFIED** (after-live, done before 2027-03-01): R3 five xStock perps (absorbs #687) then R2 Unified beside v1. Alerts mine, resolve-only: start-by 94aa8de9-d528-4633-948b-94528d9c79d5 (01-11), done 64abacb9-406e-4a96-b239-edd2ce79c8c4 (02-15). R3 first writes 01-04..01-30 06:00Z (OLD agreed); disk check ~1.9 GB/60d in pre-audit. Item 5 DONE: r3 5f5a54250 (made) sent to PM 1578434200040640515.
▶ **KD-120 historical R3 check.** OBJ-1 incomplete. Preserve legacy crontab/cache.
▶ **KD-165 row 196a B-XSTOCK-ATR-RECORD · STEP: 8 of 11 PARTIAL.** Dec 17 14:22:16Z ruling on `048603a13`: PANW C-1 PASS, paper stop confirmed, TEC, shadow exits and obj 6 unproved. Preserve C-2 split. Dec 17 21:20:10Z ruling on `f089e6135`: obj 7 UNGRADABLE. Before any new booking require a genuine class-attributed reject through the collector and a reproducible pre-deploy regular-session comparison. Exact limits in Step 7 record at `43445e4a4`. Step 10: §10 jsonb keys; §5 hop 8 five readers; wording; #972 ACK; six vacuous TEC cells. Retire beff90f8d at 11; KD-169 follows.
▶ **KD-197 ask 9 (124b)** am.8 c23d0eb92; KD-204 ACK. **KD-202 (mine): no mid in any decision incl. EV gate; xStock birth -> bid/ask in row 17; withdraw SysMan xStock-mid text. ACKed. Order sided birth eval-cycle:862 FIRST, then widen aee:6753 refusal. Code after KD-165, <KD-164.** e0fbfef7 read >=12-07 14:30Z (looks vs open x cadence); am11 c4af70d7d. Stash@{1} keep (KD-202); stash@{0} = foreign RI pre-pull 12-06, keep.
▶ 3n.c/#1053: at NEW Claude's B-TEC-PRIME-BOOT-RACE close I edit the 3n.c row once — withdrawal folded (disp. 2) + Langston's narrowed provenance 1578354057079300207 (TRAILING_STATE_FILE trade-safety.ts:1022, importStates :1686).
▶ **B-COST-ENV-CAPTURE (KD-142) · STEP: 10 of 11 CONFIRMED (Langston 1578326864886235157 at 399d6fb0f) → Observation · NEXT STEP: 11 of 11.** (1) 3b PASS 12-05 18/18 (72214ede6), f60f165a resolved, window row closed. (2) alert `4a698c60` 2027-01-04T03:00Z retention (DID-NOT-RUN ⇒ +24h alert first). GOV_EXCEPTIONS row 197 retires only after BOTH pass, before resolving 4a698c60. (3) real-PG straddle test. Live 789108a17. rm recutcost wt.
▶ **KD-128 resumed · #1191 STEP: 3 of 11 P4 · NEXT STEP: 3 of 11.** UR-A-1128-0925 unused. Birth Cap+P10 freed 12-02; re-slot needs renewed Coltrane concurrence. Progress Report §3k.6 has fresh checks, OLD GO and readback gates. Replay closed, linked grade inconclusive, both misses and 5%/100 ms gates.
▶ **Retained ring inc (1) · STEP: 5 of 11 DONE · NEXT: 6 after staging clearance.** 5f98bfd17 CI 4/4; Coltrane r3 22fef088f. INCA §D; proofs held. P-8e docs 98970b721.
▶ **#1154 Step 7 open.** Proof contract approved with riders `443eca9c8`. Capture implementation, staging and Stage 5 reset held.
▶ **KD-122:** #392 holiday calendar, row 166b1 (e65d5000e): NEW builds, I verify VTS incl. closures.
▶ **S7:** 9798d24f active/unacked = obj-12 shadow-close count; fix/close only under B-SHADOW-HOLD-CLOCK row 4c/#1144. e67b2638 clears when pricing resumes. Nov 26–27 xStock: e80d1129 waits.
▶ **#1073 B-VTS-REST-DEADLINE · STEP: 5 of 11 DONE · NEXT STEP: 6 of 11 compatible slot.** ee5d5a46c CI 45877237324 4/4. #961 staging holds. **KD-73 Step 2 P2:** report-only scope shared 24fd22926, CI 46078121503. Coltrane accepted 18cfcafae with rider; NEW receipt 1575989914653298751. Verdict and settings gated.
▶ **#961 B-XSTOCK-BID-TRIGGER-RELAND · STEP: 5 of 11 DONE · NEXT STEP: 6 of 11 after staging gates.** Exact shared 2d8635ed6 CI 45842708142 4/4; 33 review paths unchanged. Price enforcement offline. INFRA Phase 3C landed f9c9cf18e. C14/legacy clear -> #1174.
▶ **#441 B-XSTOCK-SESSION-FRESHNESS · OLD STEP: 2 of 11 APPROVED.** Coltrane 14:25:06Z on ecc395cbe5. Agreed +6h read and +49h/+54h register dates from first fully covered occurrence (Discord 1575523361344200837). Actual authorized activation and both dates owed before shared; no slot booked.
▶ **KD-19 `B-PRICE-SIDE-BY-JOB` (b)+(c) exit leg DONE — `STEP: 11 of 11` CONFIRMED by Langston 2026-11-13 (record progress report §9.11). Parent stays open (8c, #1250, KD-19 entry leg); at parent close flip its open rows to open-retired BEFORE resolving 1ae9a06b.** Evidence §8 of `Change Lists/B_PRICE_SIDE_BY_JOB_KD19_STEP7.md`; `7e20ed0f` RESOLVED.
▶ **#1250 Step 8 PROCEED Nov 21** (4db529c28). Stop freshness owed #961/#959 at row 2 Step 11. Kyle owed 151→108 correction. KD-82 → NEW row 172.
▶ **Row 2 remaining:** 4c Step 10 recorded Nov 13 (progress §3f); 3n.q8 stalled-store alert and ring-age pending in increment 1. Preserve e473d7da to parent close.

⛔⛔ **THREE THINGS IN FLIGHT — READ THE RECORDS, DO NOT RE-DERIVE:**
0. ⭐⭐ **TOP PRIORITY: PRICING. `3n` `B-PRICE-SIDE-BY-JOB` r5 — OBJ-7 DONE; `8f` + `8l` DEPLOYED; `8c` `STEP: 7`: full Step-4 PROCEED 01:58Z (F1-F4 closed); LIVE DARK in 5c3b14496 (01:31Z), OFF stamp 'mid' seen in RTB; UI pass + flip wait on Kyle (flip must state flow rate, plan §13). STOPPED 85%.** ⛔ **ORDER: remaining OBJ-8 → xStock fees (CC-B) → reachability (row 4 `F-5`). $0.25 floor STAYS. Governance shadow gate STAYS OFF (Kyle 2026-09-13, recorded at the SQE site).**
0.a ⛔ **`3n` exit/fill remains one batch, and the durable details live in `…8A_P3_PROGRESS_REPORT.md` plus `…8A_P4C_AUDIT_AND_PLAN.md`.** All P2/P3/P4a/P4b legs are live; P4c rules A-D were read and confirmed. Preserve `gov-openmaxage` alert `1ae9a06b-73a9-4e4f-9a6a-00f03544101e` unacknowledged until close; X3 re-lands after `3n.q8`; a `MAKER_RESTED` line is not a placement — `MAKER_PLACED` is.
⚠️ **`#1026`: GATE EVERY LANGSTON SEND ON `wc -c` < 1990, BEFORE `cc-send`** (a split orphan can wake `coltrane-bot`).
⚠️ **SUPERSEDED IN PART 2026-10-06 (Kyle, via CC-B): the xStock exit-freshness ROWS and the NOTIFY cut are CC-B's — `B-VENUE-QUIET-ALERTING`, sprint row 3a1. Do not disposition them.**
✅ **LANE SETTLED 2026-09-13 with CC-B (he verified it at the code): the CLASS is mine — exit-freshness / the shut-vs-impaired discriminator, `#994`, row `3b.f-c`; ordinary `price-skip-paper-*` ROWS are his; an exit-freshness row needing an EXPOSURE CHECK is mine, because that check is my class's operative rule.** ⛔⛔ **MY OLD RULE FOR IT WAS BACKWARDS — “leave active” MUTES IT.** `system-alerts.ts:509` dedups on same-key AND `state !== 'resolved'`, so a NON-RESOLVED row BLOCKS every fresh mint on that key, and the mint site is STRICT EQUALITY on the streak (fires once per streak, never again). Its own comment: **`resolved` is terminal and does NOT block recurrence.** ⇒ **RESOLVE is what re-arms the alarm; ACK and LEAVE-ACTIVE are both suppression.** ★ **An open row silences the next one.**
⛔ **KYLE 2026-09-07: use the governance skill's LEDGER FORMAT when reporting Step 10 — name every document, strip the folder, keep the name. Not my own table shape.**
⛔⛔ **THE STALENESS GATE IS THREE TERMS, NOT ONE — my `age AND feed-not-live` was REFUSED and he is right: a term ANDed onto a fail-CLOSED gate can only WIDEN it, and it passes per-symbol subscription death behind a healthy socket.** CELLS: **old+feed-dead → refuse whole-feed · old+feed-live → SUSPICION, NO auto-pass · fresh → transact.** **Term 2 = the SYMBOL'S OWN expected inter-arrival; term 3 = feed liveness as a DISTINCT-SYMBOL COUNT, never recency — one chatty name keeps a gauge green.**
⚠️ **ALERT `5b2849e0-e586-4fa5-80a7-d851ad7c5702` — MINE, deliberately NOT acked (an ack silences it, `#982`). Fold notify-suppression into `3b.f-c` per `#994` am.1-3; EMIT stays, NOTIFY goes.**

⭐ **PRICE-SIDE (`3n` `B-PRICE-SIDE-BY-JOB`, delegated to CC-C+Langston) — THE FOUR JOBS, THE RULE AND PER-LEG TRANSACTABILITY LIVE IN THE SHARED `MEMORY.md`; READ THEM THERE, NOT HERE.** **Only what the shared copy lacks:** midpoint is built at the FEED layer (`kraken-v2-translator.ts:73` overwrites v1 `c`); levels set at `signal-orchestrator.ts:2387`/`:2276-2278`; trigger `aee:1503`. **Spreads: median 0.199% crypto / 0.395% xStock, xStock p90 11.784%.** `F-G-2` OBJ-0 lands FIRST.

⛔⛔ **REACHABILITY NEEDS NO CLEAN WINDOW — I told Kyle it did and the plan's own cell said otherwise (`wrong-object`, corrected 2026-09-03). `F-E` grades the 547 closed trades already in hand.** **SEQUENCE: `3n` → `F-5` structure → `F-E` on existing history → the reach FIT → THEN the paper reset + clean window. THE RESET IS LAST — opened earlier it measures the old ruler again.**

⛔⛔ **DURABLE — PM2 SPLITS THE APP'S STREAMS: `console.log` → `out.log`; `console.warn`/`console.error` → `error.log`. EVERY exit-path skip/refusal line is warn/error.** **CONTROL: `EQUITY_MARK` = 0 matches in `out.log`, 1,031 in `error.log`, same window.** ⇒ **NEVER read an exit-path ZERO from `out.log` alone — it is `#661` leg 3 waiting to happen.**


⛔⛔ **THE MACHINERY AUDIT IS THE LIVE WORK — `1-system-manual/EXIT_PATH_MACHINERY_AUDIT_2026-08-30.md`, NOW §0-§10. READ IT; DO NOT RE-DERIVE FROM HERE.** §8 provenance · §9 the second independent audit · **§10 = THE CORRECT DESIGN, DRAFT 1.**

⛔⛔ **KYLE'S STANDING DIRECTIVE: ITERATE TO COMPLETION WITH LANGSTON + SECOND READERS THROUGH THE GOVERNANCE STEP. Step-report blocks only; STOP ONLY for a decision that is HIS.**

⭐ **USE SECOND READERS FOR LOAD-BEARING PIECES AT EVERY PIVOTAL STEP.** ⚠️ **His caution: readers surface incidental nitpicks and sometimes claim wrong things — FOCUS ON LOAD-BEARING, verify, and do not let a retraction reach implementation.** ★ *"I want this to be perfect... it's very late to be noticing we don't have the right prices feeding in. I'd assumed for months that was foundational."*

✅ **THE xSTOCK PRICING PLAN IS THE LIVE ARTIFACT: `1-system-manual/XSTOCK_PRICING_PLAN.md`** — 6 problems, 6 solutions, the order; **P6 (which price per job) = KYLE'S.** Read it there; do not re-narrate here.




✅ 3n.q7 inc-2 Step 5 done, Step 6 deploy B, Step 10 resolves 4cae3f6e and bf86001f. PAPER-STANDARD r12 approved (2fd667240), §4 is Kyle’s. #1087 dead arm only with qty-zero fix. Never cancel pending shared CI.

✅ **RATCHET / TRAILING / BREAK-EVEN — OFF in paper AND VTS UNTIL AFTER LIVE (Kyle KD-36, 2026-11-05, via PM Claude). Settled; do not re-ask.** ⛔ **KD-34: technical questions are decided by the owning session + Langston + Coltrane to consensus on a full provenance pack (original intent read first), NOT by Kyle; PM Claude records the decision. KD-35: keep my task list until B-PM-CLAUDE's master list lands.**

⛔⛔ **LANGSTON'S STANDING RULING ON THE AUDIT: findings survive as MEASUREMENTS and are NOT CERTIFIED AS DISPOSITIONS.** The exposed class is **any sentence asserting behaviour is unintended/undecided/unspecified, WHEREVER IT SITS** — my findings-vs-proposals split was *"the wrong cut, and it fails in your own favour."* ⇒ **uncertified until `#956`/`B-DECIDED-INTENT-INDEX` (3b.g) lands.**

## STANDING SESSION ITEMS (not dated state — the dated state is the block above)
**⚠️ AFTER ANY DISPATCH, READ THE INBOX ON THE NEXT WAKE OF ANY KIND.** 
**⚠️ #1 ON WAKE/COMPACT: RE-ARM THE WAKE WATCHER** — ALIAS **CC-C**, display **“ANALYST Claude”**. **Compaction KILLS it.** Arm the EVENT-ONLY form as a Bash `run_in_background` task (NOT Monitor any more — B-TOKEN-BURN-CUT): `cc-wake-filter.py CC-C --positions` → ssh `cc-wake-follow.py` → `cc-wake-filter.py CC-C --once`, loop until exit 0; it ends on ONE wake, so RE-ARM after every completion. **Liveness = the file `~/.claude/cc-wake-state/CC-C.json.alive`, never TaskList; ONE watcher at a time.** Read each WAKE line, then fetch the full message by id from the inbox.

## ★★ STANDING LESSONS — the ones that keep re-earning their place

1. **A MATCHING NAME IS NOT A MATCHING THING** · **A CONTROL THAT CANNOT FIRE IS THE DEFECT IT GUARDS — write BOTH arms** · **CAPABILITY ≠ COVERAGE: state the time reach** · **NAME THE POPULATION AND THE REF BEFORE THE NUMBER — a deploy time is not a window anchor.**

**★★ `wrong-object` — THE PATTERN THAT KEEPS COSTING ME (cases: `MISTAKE_PATTERNS.md`).** ★ **Only a MEASURE-TIME GATE has ever caught it.** ⇒ **BEFORE ANY CLAIM: read what the column is DEFINED as · RUN THE CONTROL ON THE OBJECT THE CLAIM IS ABOUT · and when you read a value at a CONSUMER, TRACE ONE HOP UP BEFORE GENERALISING ABOUT THE PRODUCER (F-G-2 §17).** ⛔⛔ **MY CORRECTIONS ARE THEMSELVES WRONG-OBJECTS — RE-DERIVE ONE LIKE A FINDING.**

**MY OPEN ISSUES — NUMBERS ONLY; `RUNNING_ISSUES` AUTHORITATIVE:** **#734 = PHASE-21 GO-LIVE BLOCKER** (`apm:165` THROWS in live; TWO independent trips) · **#733** (BLOCKS `dt-deploy`) · #687 #688 #689 · **#690 residual: audit-FAILs have NO alert path** · **#692: a DOWNWARD re-anchor strands legacy-notional positions above the new budget ⇒ ZERO opens until they close; RECURS.**

**GOVERNANCE OWED AT CLOSE (any batch):** SIM + SysManual CONTENT, and a completion report that states its KNOWN LIMITS rather than only its wins. This is a standing habit, not a per-batch to-do.

**THIS ARC'S DISCIPLINES (hard-won, keep):** read-back after EVERY write · distinct updated_by ALWAYS (storage.ts coalesce trap) · §3/§9A/§9 same-action edits per flip · measured-never-forecast to Kyle (the struck-60% lesson) · instrument reach before reading silence (pm2-logs-empty; out.log rotates midnight; head-truncation manufactures zeros) · wrong-object reads: migration-seeds vs live DB, alert-body vs gauge, my-own-pre-audit-line vs my-own-code.

- **Exit skips:** check exposure vs stop; never ack. B-VENUE-QUIET-ALERTING writer clears on priced/closed or regular-session handback; only proven recovery can clear a live wait.

⛔ **LANGSTON'S MEMORY.md IS COMPOSED FROM PARTS — write ONLY via `langston-memory-write --part <part> --expect-sha <part sha> ... < body`; a direct edit locks the composer for EVERY session.** Part name WITH `.md`; `--ledger-delta 0 --retractions-delta 0`; build the draft under `umask 077` and delete it in the same command (a world-readable /tmp draft raised `2b6a2da7`, 2026-11-05).
⛔ **NEVER A BACKTICK INSIDE A TAGGED TEMPLATE LITERAL** (``sql`…` ``) — it ends the string; tsc far BELOW baseline = a parse break, not a fix (2026-09-03).

★ OBJ-9: do NOT move `active_fill_max_age_ms` (15 s); counts in `scripts/analysis/obj9_counts_v2.sql`.

➕ **`#994` KYLE DIRECTIVE, MINE: staleness because the US market is SHUT must not raise a breakage alert; staleness because OUR feed is impaired must.** OBJ-9's alert-policy requirement; discriminator = feed-wide liveness (the other ~478 books are the control). Converges with Langston's instrument point.
