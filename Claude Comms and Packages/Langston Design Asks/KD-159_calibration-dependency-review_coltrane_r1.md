# KD-159 calibration-dependency review — pack for Coltrane

> Built by PM Claude 2026-12-02 from `1-system-manual/SPRINT_TO_LIVE_PLAN.md` at `709a2e072002f7a75cd2917171f2c0f03c98a760`. Every row below is quoted from the plan cells as written (item, batch, owner, status, note). Read the plan at that ref for anything cut here; nothing is paraphrased.

## What Kyle asked (KD-159, verbatim)

> *"have Coltrane run a comprehensive check of the list of everything that needs to be done and identify anything else in the pre-sprint or sprint that calibration is dependent upon, despite the definitions that you've created here and how each of the items are labeled. I want them to look at each of the items, their description, and understand what their intent and purpose is and what they'll achieve, and then decide whether or not calibration is dependent on that. And then let's have that list finalized, and we'll look at reordering our task list."* (PM Desktop chat, 2026-12-02 ~22:45Z)

## How PM got its first answer (the thing to check, not to trust)

PM counted open items ahead of calibration and said **54** of them are calibration prerequisites. Method: the learning-record restart (row 100) names its prerequisites with "after X"; PM took those, every Wave A3 row (its header says it must finish before tuning reads the data), and followed "after / blocked on / cannot start until" references transitively. **That is a reference-chain count: it finds only what the plan text already links. It cannot see an item whose purpose bears on calibration when nobody wrote the link.** Those rows are marked `PM-chain: yes` below. Kyle wants each item judged on its purpose instead.

## What "calibration" means here

Calibration is Wave A4 (tuning) and its evidence wave A5, which read the closed paper-trade learning record. Every A4/A5 row is quoted in full in the last section so the target is in front of you. A dependency means: if this item is not done first, calibration would tune on data or mechanics that are wrong, incomplete, mislabeled or not trustworthy, or calibration cannot run at all.

## What we need back

For EVERY item in sections 1-3, one line: `row | DEPENDS / DOES NOT DEPEND / PARTLY | one-sentence reason from its purpose`. Then: (a) items PM-chain marked yes that you think are NOT real dependencies, (b) items PM-chain marked no that ARE, (c) anything missing from the plan entirely that calibration needs. Cite the plan line. Langston is invited to second-read your list; the group settles the final list (KD-34) before Kyle sees a reorder.


## 1. Open sprint items in Waves 0, A1, A2, A3 (before calibration) (166 items)

### row 1a · Wave 0 · B-PRUNE-REASON-AUDIT · CC-A (Old Claude) · PM-chain: no
- **item:** The inventory's UNCONFIRMED prune reasons, audited item by item: 69 auto-prunes (63 by an issue-body word match, 6 by a status cell) plus 5 whose later decision is itself unconfirmed, each read off its issue body at the ref and given a §9.4 disposition with its citation; the rule fixed in writing; the inventory draft's UNCONFIRMED section marked superseded (#1114)
- **status:** QUEUED
- **note:** split out of row 1 by Langston at its Step 1 (2026-09-29T22:34Z): *"the full per-item disposition is what I asked for; it does not belong in this batch"* — reading work with no code, so the checker rule does not ship behind it; after row 1
- plan line 232

### row 1b · Wave 0 · B-BATCH-ID-ALIAS-GRAMMAR · CC-A (Old Claude) · PM-chain: no
- **item:** One naming source for batch ids: the alias table (`EQUIV` in `scripts/inventory/unify.py`, e.g. `B-GRID-REPRESENTABILITY` ↔ `F-G-1`) becomes the single SSOT the governance checker also reads, so `F-G-*`/`T-*`-style ids stop being invisible to every checker rule; **the lowercase `reorg-B<n>` ids are a third class, enumerated on their own** (`#341`, the id-pattern entry: `reorg-B4`, `reorg-B3.3x` match none of the checker's patterns; the checker's grandfathering of `reorg-B2` is part of that count, not an exemption from it); the historical re-attribution enumerated (not estimated), with the reorg-* batches counted separately, and the alert set measured before anything pages (#1116)
- **status:** QUEUED
- **note:** Langston, `B-PLAN-CURRENCY-CHECK` Step-2 part 1 (2026-09-30T02:33Z): two batches have run full workflows ungraded; an F-G pattern line never rides a push on a HYPOTHESIS blast radius; after row 1 (row 1a is `B-PRUNE-REASON-AUDIT`)
- plan line 233

### row 1f · Wave 0 · B-ISSUE-ID-COLLISION · CC-A (Old Claude) · PM-chain: no
- **item:** Reused issue numbers renumbered: at least 6 numbers in `RUNNING_ISSUES.md` each carry two different issues (`#559`, `#642`, `#646`, `#648`, `#741`, `#921`; probably `#660`; a floor), so every per-number parse merges them and one plan row already credits the wrong one; renumber the newer of each pair with its owner and repair every citation, measuring the class first because a renumber is itself a citation-drift event (#1121)
- **status:** QUEUED
- **note:** Langston, `B-PLAN-CURRENCY-CHECK` Step-2 part 4 (2026-09-30T03:45Z): placed after row 1b because 1b makes the alias table the naming SSOT the checker reads, and collisions belong with it; until it lands the census names each collision weekly · placed after row 1b; its id is 1f because 1c-1e were taken (a row id is digits plus at most one letter - `1b2` was invisible to the plan-row parser)
- plan line 234

### row 1j · Wave 0 · B-GOV-ENROLMENT-WINDOW-OBJECT · CC-A (Old Claude) · PM-chain: no
- **item:** The governance checker's enrolment window becomes a chosen object: it grades the last 300 commits, a proxy for time whose reach is set by commit velocity (about 21 hours on 2026-09-30, a month in a quiet stretch), so which batches are graded depends on how busy the crew was — nobody chose 300 (#1133); + an increment named only in a row's status cell is never enrolled, because enrolment reads the batch cell (#1188, row 59)
- **status:** QUEUED
- **note:** Langston, `B-PLAN-CURRENCY-CHECK` Step 4 part 3 (2026-09-30), from his G4-1 finding; beside row 1b, the other enrolment-reach row; he named row 1g, which was taken; after row 1f
- plan line 235

### row 1j1 · Wave 0 · B-EXCEPTIONS-CONFIRMER-GRAMMAR (`#1203`) · CC-A (Old Claude) · PM-chain: no
- **item:** The checker's exceptions parser honours a `pending` confirmer whenever the cell carries an annotation (an exact-string test, `poller.mjs:711`), while the dormant V2 parser reads the leading word; and the V2 flip itself has no placed home
- **status:** QUEUED
- **note:** governance checker: Langston's ruling 2026-10-17 on row 52's class-override row; after row 1j
- plan line 236

### row 1c · Wave 0 · B-INVENTORY-SCRIPT-ROOT-REDIRECT · CC-A (Old Claude) · PM-chain: no
- **item:** Every repo-tracked script in `scripts/inventory/` takes its repo root from the environment and FAILS CLOSED when unset (`DT_REPO` in `scripts/inventory/status_pass.py` is the in-repo precedent for the environment read - it still falls back to NEW Claude's clone when unset, so it is one of the eight below); eight scripts still hard-code a path into NEW Claude's clone, two of which WRITE governed files (`draft.py` → `PRE_LIVE_INVENTORY_DRAFT.md`, `render.py` → `PRE_LIVE_INVENTORY_WORKING.md`) and five read it; the misplaced Kyle-decisions register `kyle_decisions.json` also moves out of that directory to a governed home (#1119)
- **status:** QUEUED
- **note:** Langston, `B-PLAN-CURRENCY-CHECK` Step-2 part 3 (2026-09-30T03:19Z): the refuse-to-write obligation `PRE_LIVE_SPRINT.md` folded into row 1 is discharged here, not there; a scratch run of one of these scripts overwrote NEW Claude's working plan on 2026-09-30 (incident DL-A0); after row 1 (rows 1a, 1b before it)
- plan line 237

### row 1d · Wave 0 · B-PLAN-WINDOW-EXPIRY · CC-A (Old Claude) · PM-chain: no
- **item:** Finished lines leave §5: a line under *Running now — observation windows* whose window has ended or whose batch is closed is flagged, because the report-link check cannot see it — a line that names its report passes forever while finished, and the weekly census cannot see a line that passes; 3 of 7 §5 lines were at or past their stated close on 2026-09-30 (#1120)
- **status:** QUEUED
- **note:** Langston, `B-PLAN-CURRENCY-CHECK` Step-2 part 1 r2 (2026-09-30T03:36Z): not folded into OBJ-1; after row 1c
- plan line 238

### row 1e · Wave 0 · B-TRADE-RECORD-RETENTION · CC-A (Old Claude) · PM-chain: no
- **item:** Close out the trade-record retention batch: its first two legs are live (the one-year window, entry details kept in the archive) and were never written up. Rewrite the storage policy's §C body to name the nightly sweep (the startup deleter it names was removed), correct the other stale statements (`PHASE_19_PLAN`'s *"2. THEN THE STORAGE FIX"* line, the batch scope's header and §1), the stale code comment, and the governance set for legs 1-2; state leg 3's disposition (backfilling pre-June records) as an OUTPUT with its citation, labelled unobserved if it rests on the never-exercised archive step. If leg 3 is still needed it gets its own row placed then, never absorbed here. `#617`/`#619` stated, not closed by the report existing (#1122)
- **status:** QUEUED
- **note:** Langston 2026-09-30T04:25Z (alert `c5cf4a87`): placed for the misreading surface in three files, not for data risk (nothing is deletable before 2027-05-11); do NOT revert the window (7,887 rows past 90 days, an archive step that has never archived this table); ownership vs the `B-TRADE-RECORD-RETENTION` line of `PRE_LIVE_INVENTORY_DRAFT.md` (CC-B) settled with CC-B before this lands; after row 1d + `#390` + `#406` (W41 triage)
- plan line 239

### row 1g · Wave 0 · B-P19-PLAN-TO-HISTORY · CC-A (Old Claude) · PM-chain: no
- **item:** Flip `PHASE_19_PLAN.md` to history when its last in-flight row closes: its header, `CLAUDE.md` §9.4 and `workflow-10-governance` say history; Langston's `CLAUDE.md` §14 is deleted (Infra Claude); `REQUIRED_IF.phase_19_plan` in the checker's `config.mjs` is removed under rule 18 once no `P19-*` batch is open (#1126)
- **status:** QUEUED
- **note:** Langston 2026-09-30 (R2-Q1 (a)): a named follow-on triggered by the last in-flight row closing, no date. **Who watches the trigger:** a manual read — the session that closes the LAST in-flight row of `PHASE_19_PLAN.md` says so in the channel, and this batch starts. Nothing computes it: `B-PLAN-CURRENCY-CHECK`'s plan-row check reads `SPRINT_TO_LIVE_PLAN.md` only and does not enrol `PHASE_19_PLAN.md` rows (Langston's read-site condition, 2026-09-30). After row 1e
- plan line 240

### row 1k · Wave 0 · B-PLAN-ROW-DISAPPEARANCE · CC-A (Old Claude) · PM-chain: no
- **item:** Deleting a batch's row from this plan must not silently resolve its plan-currency alert: the plan-state check treats an id that has left the plan as not required, so a deleted row clears its own alert — and a deleted row is a worse currency failure than a stale one; the weekly census catches only reports added since its last run (#1134); + the §6 tally alert is silenced by any commit that touches §6, so a session recounting only its own cell masks every other session's drift (#1193)
- **status:** QUEUED
- **note:** Langston, `B-PLAN-CURRENCY-CHECK` Step 4 part 3 (2026-09-30); checked against the census first (not covered); he named row 1h, which was taken; after row 1g
- plan line 241

### row 1l · Wave 0 · B-ALERT-OWNER-ON-ROW (`#1137`) · CC-A (Old Claude) · PM-chain: no
- **item:** Each alert's owner lives on the alert itself: Langston routes every due alert by writing an owner into a message, and because he keeps no memory between messages he re-guesses it each time (197 of 920 alerts have changed owner, 612 changes), so an owner that keeps changing reads as unrouted in every session and the per-session alert list barely narrows; the owner moves to the alert record's own owner field, which he already reads every turn and which is used on 8 of 1,130 today
- **status:** QUEUED
- **note:** after row 1h (Langston, `B-TOKEN-BURN-CUT` amendment 1 round 3, §9.4 disposition 3); whether CC-B's `B-ALERT-QUEUE-INTEGRITY` (row 2.4b) is the better host is open, to settle with Langston
- plan line 246

### row 1i · Wave 0 · B-FEATURE-WATCH-ROUTING · CC-A (Old Claude) · PM-chain: no
- **item:** A daily feature-watch finding that changes how a session operates gets a disposition the day it is surfaced: the 2026-09-15 finding that watches now expire every 30 minutes was posted and never acted on, which is how 15 days of expiry wakes followed a written finding (#1128)
- **status:** QUEUED
- **note:** Langston, `B-TOKEN-BURN-CUT` Step 1 (2026-09-30T10:36Z), §9.4 disposition 3; he named it row 1h.1, which the row-id parser cannot read, so 1i; after row 1h
- plan line 247

### row 1m · Wave 0 · B-DT-REVIEW-SIDE-BRANCH (`#1138`) · Infra Claude · PM-chain: no
- **item:** Langston's review reader can read a review branch: `dt-review` and the backup sync fetch only `migration/aws-supabase`, so a Step-4 diff on a separate review branch is unreachable to his sanctioned, re-hashed reader and he must build a throwaway copy by hand (measured 2026-09-30 on the `B-PLAN-CURRENCY-CHECK` P61 review)
- **status:** QUEUED
- **note:** after row 1i (Langston, `B-PLAN-CURRENCY-CHECK` P61 review, §9.4 disposition 3)
- plan line 248

### row 1z · Wave 0 · B-CODEX-FAILOVER-AUTOMATION (`#731`) · CC-A · PM-chain: no
- **item:** Replace the Codex failover's manual substitutes with measured automation: automatic wake/alert delivery (incl. Kyle 2026-10-16: the switch itself must wake every outgoing AND incoming session, Claude and Codex - on S2 he had to open all eight by hand; a ONE-SHOT PUSH sent by the switch, NOT a continuously running per-session poll or heartbeat; + from row 1q's scope 2026-10-16: an observer that notices the hourly heartbeat itself has stopped running, and a notice when a watcher arms with no saved position and so starts at the log end; and a local except on the watcher's daily-control file write, so a failed write is not swallowed as a dropped line), only the missing hook safeguards, actor-bound handover receipts, first-class Codex/Coltrane board identities, and control commands that do not wake the reviewer
- **status:** QUEUED
- **note:** follow-up from row 1y Steps 10-11; after row 1y; + `#731`
- plan line 257

### row 1za · Wave 0 · B-CENSUS-PRESPRINT-LIST (`#1200`) · CC-A (Old Claude) · PM-chain: no
- **item:** The weekly plan census reads the sprint table and the after-live list as placement lists but not the §0a pre-sprint stage table, so issues placed only there read as unplaced every week (the W42 list is in the ledger entry, kept out of this cell so the census does not count the row as their home): make §0a a placement list, with a positive control; and widen the weekly mistake pass's step-skip pattern (`STEP_SKIP_RE`) to the declared form `NO STEP N`, which W42 showed it misses
- **status:** QUEUED
- **note:** census tooling; after row 1z; + `#1200`
- plan line 258

### row 1qa · Wave 0 · B-WAKE-LOG-BOUND (`#1202`) · CC-A (Old Claude) · PM-chain: no
- **item:** The wake log (`/var/log/cc-wake.log`, the summon and daily-check-in channel) grows forever: two writers, no rotation, no deleter, and row 1q adds re-issues. Give it a bound that keeps the watchers' saved byte positions valid
- **status:** QUEUED
- **note:** wake layer; after row 1q (Langston, row 1q Step 2, §9.4 disposition 3); + `#1202`
- plan line 260

### row 1t · Wave 0 · B-RTB-STALE-LEVELS (`#1168`) · CC-C (Analyst Claude) · PM-chain: yes
- **item:** ~~FOLDED 2026-10-07 into row 59 B-ENTRY-LEVEL-RECHECK (the same gap, placed by Langston 2026-09-18) — `#1168` am. 2~~ A queued signal must not open after the price has passed its levels: the RTB refresh re-scores a signal on the entry, stop and target stored when it was queued and never reads the current price, so a signal can wait hours, then open with its stop already above the entry (4 of the first 30 paper closes after the $820 reset: STZ, CEG, INTC, CRCL — stopped within a second)
- **status:** QUEUED
- **note:** before row 2 and before the sprint: dead-on-arrival trades cost real paper money every day; found 2026-10-07 by CC-C on Kyle's 30-stop-out question
- plan line 261

### row 2 · Wave 0 · B-XSTOCK-BID-TRIGGER-RELAND · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-XSTOCK-BID-TRIGGER-RELAND — ONE BATCH (Kyle 2026-10-09): xStock trades open and close only where a real trade could
- **status:** ⏳ OPEN — 2026-11-28: retained-ring increment 1 and #961 completed Step 5 (shared `5f98bfd17` and `2d8635ed6` respectively). Step 6 waits for staging clearance. #1191 Step 3 P4 awaits its separately cleared joint read and retains both timing misses and the 5% / 100 ms gates. **Status 2026-11-20: C-P5 DONE — the paper exit pause at the venue handoffs is RETIRED (deployed `8fac86e5e` 11-16; Step 7 PASS, Step 8 CONFIRMED 11-20, progress report section 3h); `spread_blown` is now the only hold on a blown handoff book. Status 2026-11-05: (4b) Step 7 PASS (19/19 paper xStock exits on the bid; refusal 
- **note:** midpoint off (Kyle 2026-09-28: finished and deployed BEFORE the sprint starts): paper xStock stop/target triggers back on the bid
- plan line 262

### row 2a0 · Wave 0 · B-ENGINE-STOP-DURATION-COLUMN (`#1067`) · CC-B (New Claude) · PM-chain: no
- **item:** An engine stop must not crash on a long-running session: it stores elapsed time in a whole-number field that overflows after ~24.8 days
- **status:** QUEUED — FIRST
- **note:** moved from row 173 2026-10-06: its SECOND incident halted the governed `PAPER-RESET-3000` mid-sequence (15:45Z; recovered 15:53Z under Langston's conditions). Fix (Langston C1): stop storing elapsed at both write sites (`active-engine-service.ts:995-1002` and `:1228`) — it is derivable from `started_at`/`stopped_at`; no migration. Ships after the 24 h no-deploy window (#1154, to 2026-10-07T15:53Z)
- plan line 263

### row 2a0i · Wave 0 · B-WS-STATUS-PAYLOAD-COMPLETE · CC-B (New Claude) · PM-chain: no
- **item:** Every engine-status update sent to the dashboard carries BOTH engines' on/off state (or the dashboard merges updates instead of replacing them), so a paper update can never flip the Live banner to STOPPED while live runs
- **status:** QUEUED
- **note:** after row 2a0h: Langston's Step-4 FINDING-1 on `B-LIVE-BANNER-ACTIVE-HOTFIX` (2026-10-07) — must land before live runs, because with both engines running the failure is the silent direction (Live reads STOPPED while real capital is at risk). Placed 2026-10-07
- plan line 266

### row 2a0j · Wave 0 · B-SYSTEM-CONTEXT-ROW-INVARIANT · CC-B (New Claude) · PM-chain: no
- **item:** The engine on/off record for each mode must exist before it is written: today a missing record makes the write silently do nothing, so a start or stop is lost with no alert
- **status:** QUEUED
- **note:** after row 2a0i: Langston's Step-4 r2 record item on `B-ENGINE-HEARTBEAT-DEAD-PATHS` (2026-10-07). Must land before live: the live row is the one a fresh live start would write first. Placed 2026-10-07
- plan line 267

### row 3a2 · Wave 0 · B-WS-RECONNECT-BACKOFF-RESET (`#1209`) · CC-B (New Claude) · PM-chain: no
- **item:** The Kraken WebSocket's heartbeat-timeout backoff never resets, so after about six lifetime reconnects it always waits the full 60 s cap
- **status:** QUEUED
- **note:** feed: found by Langston at row 3a Step 9 (2026-10-17, §13 disposition 3); after row 3a, which makes reconnects countable. Placed 2026-10-17
- plan line 271

### row 2a0e · Wave 0 · B-CLUSTER-LAYER-REACHABILITY · CC-B (New Claude) · PM-chain: no
- **item:** Find out whether the old multi-server coordination services (node registry, task router, rebalancer, per-server circuit breaker, learning/model sync) can run at all in our single-server system, then keep or remove each
- **status:** QUEUED
- **note:** after row 2a0d: Langston's Step-1 C5 on `B-CLUSTER-BUS-PERSIST-DISPOSITION` (2026-10-07) — the reachability census runs ONCE, as 2a0c's Step-2 objective-3 census, at the hook site not the export; rule 18 disposition per service; includes the typed pub/sub whose live users bypass its types. Placed 2026-10-07
- plan line 274

### row 2a0f · Wave 0 · R-XSTOCK-PATTERN-TYPE (review) · CC-B (New Claude) · PM-chain: no
- **item:** Review: xStock trades never record which candle pattern they traded on (every crypto pattern-strategy trade does) — decide whether that is by design or a gap, and either document it or carry the pattern name through
- **status:** QUEUED
- **note:** after row 2a0e: found 2026-10-07 by CC-B running `B-PATTERN-ENUM-DRIFT`'s Step 7 — not caused by it (that hotfix only added one enum value). A record-field question, not a trading-decision one. Placed 2026-10-07 + `#1165`
- plan line 275

### row 2a1 · Wave 0 · B-ADX-TRUE-RANGE-SHARED · CC-B (New Claude) · PM-chain: no
- **item:** The regime's trend-strength reading (ADX) uses the same shared true range as the ATR
- **status:** QUEUED
- **note:** after 2a: Langston 2026-10-06 (B-ATR-BAD-PRINT Step 1) — ADX sums the same true ranges, so a bad print can move the regime label; converted separately so 2a's before/after stays attributable. ➕ **Also carries (Langston, 2a Step 8, 2026-10-10): the ATR clip records nothing when it fires** — add one field, the raw and the clipped ATR when they differ, so a clip that acted is visible and `WICK_CLIP_MULTIPLE` can ever be re-measured (`B_ATR_BAD_PRINT_COMPLETION_REPORT.md` §6). Placed 2026-10-06
- plan line 276

### row 2a1a · Wave 0 · B-RISK-INDEX-ORPHAN-REMOVAL · CC-B (New Claude) · PM-chain: no
- **item:** Remove the orphaned risk-index module (zero importers; a dead duplicate of the live correlation/concentration code) and the docs that still call it active
- **status:** QUEUED
- **note:** after 2a1: found by the second reader on B-ATR-BAD-PRINT; Langston confirmed the placement 2026-10-06 (rule 18, remove, never reconnect). Placed 2026-10-06
- plan line 277

### row 2a2 · Wave 0 · B-VOLATILITY-CACHE-RETIRE · CC-B (New Claude) · PM-chain: no
- **item:** Retire the dead volatility cache and its 0.015 fallback (B-REGIME-INPUTS-LIVE's OBJ-4, rule 18)
- **status:** QUEUED
- **note:** after 2a1: placed on PHASE_19_PLAN's board 2026-09-02 but never carried into this plan (found 2026-10-06); two live route readers (`routes/dse.ts:56,78`), a third orphan limb, a test probe to re-point. Placed 2026-10-06
- plan line 278

### row 3b · Wave 0 · B-VTS-BOOKING-REFUSAL-VISIBILITY · CC-C (Analyst Claude) · PM-chain: no
- **item:** Make the VTS entry-booking refusals visible: the five reasons a VTS entry or twin is refused at booking (a resting maker already marketable, no usable ask, an ask at or through its own target or stop, a price that cannot size) reach the scanner's null-reason tally but no dashboard or report row, and the two twin refusals added by row 3 increment 3b print a log line and count nothing — so the maker-vs-taker paired sample can lose taker legs unseen (#1130)
- **status:** QUEUED
- **note:** Langston, 8a-P4c 3b Step-4 r2 (2026-09-30T11:15Z), rule-24 outcome (2), predates 3b; the #596 representativeness class and B-DIAG-387's no-hidden-gates precedent; after row 3a
- plan line 281

### row 3c · Wave 0 · B-DISPLAY-TRIGGER-PRICE (`#1152`) · CC-B (New Claude) · PM-chain: no
- **item:** Show the price that decides the trade: the Open Trades price, distance to stop/target and unrealized P&L read the exit trigger's price (the bid for crypto), and entry displays the ask
- **status:** QUEUED
- **note:** after 3b: Kyle 2026-10-04 — today the screen shows the midpoint while crypto exits fire on the bid, so a trade looks further from its stop than it is and then closes unexpectedly; census every reader of the open-position price first; xStock follows row 3n.q7. Placed 2026-10-04
- plan line 282

### row 4b · Wave 0 · B-VTS-REST-DEADLINE (`#1073`; was the valve's increment 2, renamed 2026-11-06 so the closed batch's id sits in one row) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Measure whether a paper maker rest can fill after its deadline while a price is refused: persist placement time and deadline beside the fill, then measure the entry leg
- **status:** STEP 5 COMPLETE — shared `ee5d5a46c`, CI `45877237324` 4/4. Step 6 waits for a compatible staging slot.
- **note:** after row 4a
- plan line 286

### row 4c · Wave 0 · B-SHADOW-HOLD-CLOCK (`#1144`) · CC-C (Analyst Claude) + Langston · PM-chain: no
- **item:** Decide whether the VTS shadow lane's 48 h hold should pause while xStock is shut: on wall-clock time a Friday-afternoon open gets about 3 h of market exposure and a Monday open 48 h, so the comparison population is biased by day of week
- **status:** QUEUED
- **note:** after row 4b; a decision item. ➕ 2026-11-05 (Langston, valve Step 8 F3): also decide what the `clamp_no_bid` arm tests — it has no age term, so a stale mark counts as present (`#1144` item)
- plan line 287

### row 5 · Wave 0 · — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** 12.1 rulings-durability fix
- **status:** QUEUED
- **note:** cheap and irreversible if lost: copy Langston's rulings file to a read-only replica
- plan line 288

### row 7 · Wave 0 · — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** Install the context_bridge_log 14-day TTL job
- **status:** QUEUED
- **note:** this week: make the retention demonstrably free bytes on a named table - install the missing 14-day job (1.48 GB); #688 (four monthly-partitioned tables) rides the disk item ➕ 2026-12-01 (Langston, B-DISK-HEADROOM Step 10 ruling `1577275586005569537`; disposition 2, no new slot): at the Jan 1 peak re-run the B-DISK-HEADROOM family query and publish the second floor-growth interval against the ≈40–53 / ≈34–45-month band; the band stands until then
- plan line 290

### row 8 · Wave 0 · — batch named at Step 1 · CC-C (Analyst Claude) + Langston · PM-chain: no
- **item:** Define 'comfortable in paper' in numbers
- **status:** QUEUED
- **note:** set the numbers for 'comfortable in paper' BEFORE the evidence comes in ⭐ Kyle approves the numbers.
- plan line 291

### row 8a · Wave 0 · B-OPEN-REFUSAL-DURABLE-ROW (`#1083`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** An open refused at the fill stage leaves a durable record
- **status:** QUEUED
- **note:** after row 8, before the paper run (row 156) — was PHASE_19_PLAN 3n.z, never carried into the sprint (W41 homing 2026-10-06)
- plan line 292

### row 8b · Wave 0 · B-STALE-BOOK-DEPTH-REFUSAL (`#1085`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Depth-gate refusals that come from our own stale book cache, not the venue
- **status:** QUEUED
- **note:** after row 8a, the pair of `#1083` — was PHASE_19_PLAN 3n.z2 (W41 homing 2026-10-06)
- plan line 293

### row 9b · Wave 0 · B-SETTINGS-REAL-TYPE (`#1106`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Give the settings builder its real type — 24 fields code reads are never set
- **status:** QUEUED
- **note:** after row 9a: the builder returns the legacy table's type, so 24 fields read at ~50 sites are always undefined (engine blacklist/whitelist, AI-prompt parameters, the legacy engine) — each read needs its own provenance check
- plan line 296

### row 9b1 · Wave 0 · B-SIZING-FENCE-WALK-WIDEN (`#1182`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Widen the sizing deletion fence's file walk so every block sees `shared/`, `types/`, `scripts/` and `.js`/`.mjs`, not only the two blocks where the gap was found
- **status:** QUEUED
- **note:** after row 9b (Langston 2026-10-09, `B-SIZING-DEC-RESTORE` Step 11): the obj-10/11/4 blocks of `b-sizing-legacy-deletion-fence.test.ts` scan `server/` + `client/src` only; obj-3 and 2d were widened after a surviving reader was found outside the walk, and the widening never travelled back. One shared walk for all blocks, mutation-proved
- plan line 297

### row 9c · Wave 0 · B-LIVE-READERS-CLOSED-TRADES (`#1108`, was `#668`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Point live mode's balance, daily-loss and open-position reads at the table live writes
- **status:** QUEUED
- **note:** after row 9b, before the go-live switch (Kyle 2026-08-07: its own batch right after B-SIZING-DEC-RESTORE; named then, placed 2026-09-29): live's balance, its daily-loss 24 h loss and its open-position count read the legacy trades table, which the active engine never writes — at go-live they would read an empty table · 2026-10-04 (Langston, `B-DASHBOARD-STATS-BLANK`): the dashboard's live portfolio query now actually reaches `/portfolio/overview?mode=live`, which calls Kraken for the account balance on every poll (15 s and 60 s) — a rate/credit item to settle before go-live
- plan line 298

### row 9d · Wave 0 · B-STRATEGY-SETTINGS-KNOBS (`#1109`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Remove the per-strategy max-concurrent setting that nothing enforces
- **status:** QUEUED
- **note:** after row 9c: shown and editable on the strategies screen, enforced nowhere; only feeds the strategy-settings approval rule, so removing it is a change Kyle sees
- plan line 299

### row 9e · Wave 0 · B-CLAMP-ESTIMAND-RESPEC (`#1110`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Decide what Phase 25's ranker switch should measure — the old clamp number measured one scaling factor
- **status:** QUEUED
- **note:** after row 9d, before Phase 25 reads it: the clamp-bind stream is retired in B-SIZING-DEC-RESTORE 2d because its ratio is always 0.97 × one factor; this names and builds an honest replacement
- plan line 300

### row 9g · Wave 0 · B-M5D-HARNESS-CENSUS (`#1112`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Audit the M5D test harness the same way the M5E one was audited
- **status:** QUEUED
- **note:** after row 9f: the M5E harness was deleted in 2d after a census; M5D is its unaudited sibling (routes still live) — census its callers and state writes, then keep or delete
- plan line 302

### row 9h · Wave 0 · B-OPEN-POSITION-INDEX-TRUTH (`#1113`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Make the code, the schema and the database agree on which unique index guards open positions
- **status:** QUEUED
- **note:** after row 9g: the duplicate-open handler names one index, the schema declares a second, and the database holds a third shape (symbol + side); decide the intended guard, then make all three say it
- plan line 303

### row 9i · Wave 0 · B-EXPOSURE-CLASS-ALLOCATION (`#1135`) · CC-B (New Claude) · PM-chain: no
- **item:** Give xStock a real share of the paper pot, if Kyle's one shared pot still starves it after the sizing change
- **status:** QUEUED — opens after deploy B
- **note:** after row 9's deploy B: xStock opened trades on 3 of the last 10 days (2 trades in the last 7 days, all on 09-28) while crypto filled the pot; today's tickets are pre-sizing (6.5-19%), so it is re-measured at ~5% first, and goes to Kyle only if it still starves. Folds the misleading 0.25 exposure diagnostic (rule 18). Placed 2026-09-30
- plan line 304

### row 9j · Wave 0 · B-RTB-PROMOTION-RETRY-STORM (`#1136`) · CC-B (New Claude) · PM-chain: no
- **item:** Stop a guardrail-refused promotion from re-minting every cycle, or count it once
- **status:** IN FLIGHT — Step 1 (scope r1 `Scope Files/B_RTB_PROMOTION_RETRY_STORM_SCOPE.md`, written early at PM's ask; no code before B-ENTRY-GATE closes). Re-scoped by Kyle 2026-11-16 to carry the KD-84 pool fix (money checked before a signal leaves the pool; live Guardrail Max on money held); placed on the CC-B list as item 2a, right after B-ENTRY-GATE closes; record `Langston Design Asks/KD84_RTB_POOL_COLLAPSE_INVESTIGATION.md` §8
- **note:** after 9i: a refused promotion drops the signal and the next cycle re-mints it (QNT/USD 824 failures in one day); Step 1 decides defect vs working-as-designed (count by signal id). Placed 2026-09-30
- plan line 305

### row 10 · Wave 0 · #628 — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: yes
- **item:** #628
- **status:** QUEUED
- **note:** with B-SIZING-DEC-RESTORE: its two sizing sites
- plan line 306

### row 11 · Wave 0 · #521 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #521
- **status:** QUEUED
- **note:** wave 0 (Langston F11): nothing notices a dead engine - a silent halt voids every observation window
- plan line 307

### row 12 · Wave 0 · — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** Fix duplicated plan ids
- **status:** QUEUED
- **note:** a chore, not mechanics (Langston): no two plan items share a number
- plan line 308

### row 14a · Wave 0 · B-KRAKEN-PRIMARY-KEY-RESOLUTION (`#1076`, `#1146`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Measure REST writes that replace a newer WebSocket side and break down the price-source funnel by Kraken symbol
- **status:** STEP 5 COMPLETE — shared `2dbc2b568`, CI `45724236582` 4/4. Step 6 waits for a compatible staging slot (8c Phase B deployed 2026-12-02). Scope narrowed 2026-11-06: B-PRICE-FEED-TRUTH I2 (live 2026-10-10) delivered `#1076` (the headers), `#1146` gap 1 (no phantoms) and `#1173`; this row implements `#1146` gap 2 — ONE counter at the REST write sites (`updateFromRest`, `price-cache.ts:847-860`) that counts a REST write replacing a newer WebSocket side; the millisecond stamps already exist at both writers, so do NOT add a third (Langston 2026-11-06); and, as an item (Langston, B-REST-SIDES-TO-CACH
- **note:** after row 14 (W41 homing 2026-10-06; was PHASE_19_PLAN 3n.l-a, never carried into the sprint)
- plan line 311

### row 14b · Wave 0 · B-ONE-SYMBOL-TRANSLATOR (`#1176`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** One table of Kraken asset codes: today three separate tables translate Kraken's names (the shared canonicaliser, the symbol resolver, the pair-list service), and the 08-30 Bitcoin/Dogecoin fix repaired one of them; none knew Dogecoin's long code `XXDG`
- **status:** QUEUED
- **note:** after row 14a (CC-C 2026-10-07, from Kyle's provenance ask on `#906`)
- plan line 312

### row 17 · Wave 0 · B-PRICE-SIDE-BY-JOB · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-PRICE-SIDE-BY-JOB
- **status:** IN FLIGHT — per piece: `8a-P4c` incs 2-3 = row 3 `B-VTS-MARK-SIDE`, CLOSED 2026-11-06 (Step 11 confirmed; and KD-19 (a)); 8c first-week verdict **NO-RESULT, no stop trigger, operational hold discharged** (`34fec1121`). OFF-removal Phase A proved at `5ecd7ee24`. ➕ **Phase B (+ follow-up 1) DEPLOYED `dffd30c0e` 2026-12-02 11:44:40Z (restart 719, migration applied): active crypto signals are now always born on the real sides; the on/off switch is deleted. Step 7 record `Change Lists/B_PRICE_SIDE_BY_JOB_8C_OFF_REMOVAL_STEP7.md`; Step 8 PROCEED (Langston, Discord `1577658914516901961`); STEP 10 gov
- **note:** in flight: its xStock increments follow the 09-30 window · + `#567` (#85-REHOME: a fresh xStock mark can still be a wrong value; this row owns the re-arm; companion: row 2, which absorbed row 66 on 2026-10-09) - homed 2026-09-29 by CC-B + `#1047` (W41 triage) · **Kyle 2026-11-04 (KD-19): this batch also (a) finishes VTS xStock exits on the real sell side, not the midpoint (`8a-P4c`); (b) books VTS exits with the SAME order-book walk paper uses, not the single best price; (c) then removes the fixed 0.05% per-leg slippage allowance (Directive 11.3B), once (a) and (b) are live — so the cost study (#914) only measures**  · 2026-11-26: #1250 row 8a midnight report repair verified on a controlled staging read ([Progress Report, #1250 Step 7](../Claude%20Comms%20and%20Packages/Batch%20Completion/B_PRICE_SIDE_BY_JOB_8A_P3_PROGRESS_REPORT.md#1250-controlled-midnight-end-read--step-7)); scoped report repair only. Step 11 confirmed at `fc0aaa3e2`.
- plan line 316

### row 18 · Wave A1 · B-UNIVERSE-REFRESH-ACTS · CC-A (Old Claude) · PM-chain: yes
- **item:** The xStock universe refresh acts on what it finds
- **status:** IN FLIGHT — Step 10 (governance) 2026-12-02. Step 8 confirmed by Langston (`1577662356715085915`); the retired script's crontab line removed at Step 7 (12:08:52Z Dec 2). Closes at Step 11 after the OBJ-6 log read past 03:00Z Dec 3.
- **note:** first link of the identity chain · **Kyle 2026-11-04 (KD-26): owner moved from Infra Claude to OLD Claude; it starts once B-CLOSE-WRITER-COSTS (row 72) closes, because it works the same duplicate check and close path; row 19 follows it**
- plan line 324

### row 19 · Wave A1 · B-SYMBOL-CLASS-IDENTITY · CC-A (Old Claude) · PM-chain: yes
- **item:** A ticker shared by a coin and an xStock is two instruments
- **status:** IN FLIGHT — Step 4 (Langston's code review, gate by gate; G1, G2a, G2b, G3a, G3b, G4 and G5a passed; G5 split into G5a/G5b/G5c; G5a record item (b), the stop-time bare-ticker match, folded in at `1a8ba048e`; G5b next); Step-2 PROCEED `1577448966398943294`; no deploy until row 18 closes and P10 is released ([scope](../Claude%20Comms%20and%20Packages/Scope%20Files/B_SYMBOL_CLASS_IDENTITY_SCOPE.md))
- **note:** after B-UNIVERSE-REFRESH-ACTS: a ticker shared by a coin and a stock becomes two instruments · **Kyle 2026-11-04 (KD-25): CLOSING OBJECTIVE — once a shared ticker is two instruments everywhere, the open-side duplicate guard moves from one-per-symbol to (symbol, asset class, mode), so a crypto coin and an xStock sharing a ticker (DASH) may be open at once in the same mode; B-CLOSE-WRITER-COSTS' pinning test is updated with it. Owner settled by Kyle 2026-11-04 (KD-26): OLD Claude, after row 18** · **Langston 2026-11-05: KD-25 lands here as a one-line change of the open-positions unique index to (symbol, asset class, mode); row 72 already puts all three in the close lookup** · **follow-up 1 (Langston PROCEED condition P12, 2026-12-01, `1577448966398943294`; part of this agreed batch, no new slot): drop the legacy bare-key arm of the price-skip reader (`legacyPriceSkipKeyPattern`, kept for one deploy cycle by P11 `c2ce25dfc`) — owner OLD Claude, placed after this row's deploy and its Step-7 cutover read show zero legacy rows open, before this row's Step 11** · **follow-up 2 (`#1024` amendment 2026-12-02, CC-C's census find; part of this agreed batch, no new slot): the telemetry store the VTS writes and the FX5 scanner's ideal pool reads is keyed by ticker alone, so a coin and an xStock on one ticker share it — key it by ticker and class, own Step-2 addendum and Langston gate; owner OLD Claude, placed after this row's deploy, before this row's Step 11; CC-C (VTS writers) and CC-B (row 138, pool input) told**
- plan line 325

### row 19a · Wave A1 · B-XSTOCK-VOLUME-CARRY · CC-A (Old Claude) · PM-chain: no
- **item:** An xStock open reaches the friction-divergence check
- **status:** QUEUED — placed by Kyle (DECISIONS KD-148, conditional on a confirmed leg; met): Langston CONFIRMED leg (a) 2026-12-02 (`1577741872137248859`) — every xStock open hands the friction-divergence check a liquidity figure of zero, so it skips before computing and its automatic re-anchor can never fire for an xStock. Second gate ruled 2026-12-02 (`1577745476944527422`, at `617a15c3f`): leg (b) promotion CONFIRM-REFUTED (the position row is created after the depth gate and after promotion; no volume term in either); leg (c) calibration REOPENED, narrowly — the check's divergence samples are crypto-o
- **note:** after B-SYMBOL-CLASS-IDENTITY (row 19), ahead of #441 B-XSTOCK-SESSION-FRESHNESS (slot record `20261202T032302Z_CC-A_running-issues-1268-fix-every-xstock-tra.md`, position B) · **scope items carried from Langston's ruling (no new slot):** (1) measure first whether the mirror skip fires on every open — if so the check has never been live for EITHER class and the scope grows, which is Kyle's call; (2) re-derive whether an xStock open carries its ATR to the check — if not, fix both inputs or state in the scope that only the minimum-notional leg is armed; (3) the xStock liquidity input is the ask-side order-book depth already on the xStock path, not the exchange's 24h figure (the underlying equity's volume), and the xStock divergence ceiling is re-seeded against that scale in the same batch; (4) store the true figure on the trade record for calibration (KD-148); (5) from the leg-(c) reopen: the carry must reach the divergence check's input, OR the xStock exclusion is declared deliberate AND made observable (a skip log line or a persisted, read skip count) — the soak item that was meant to watch that counter has no reader (Langston `1577745476944527422`)
- plan line 326

### row 20 · Wave A1 · B-RTB-SIGNAL-IDENTITY · Infra Claude · PM-chain: yes
- **item:** B-RTB-SIGNAL-IDENTITY
- **status:** QUEUED
- **note:** after B-SYMBOL-CLASS-IDENTITY
- plan line 327

### row 21 · Wave A1 · B-VTS-CLASS-LABEL-INTEGRITY · Infra Claude · PM-chain: no
- **item:** B-VTS-CLASS-LABEL-INTEGRITY
- **status:** QUEUED
- **note:** after B-SYMBOL-CLASS-IDENTITY: correct the mislabelled VTS rows · carries `#1068`
- plan line 328

### row 22 · Wave A1 · B-CLOSED-TRADES-CLASS-BACKFILL · Infra Claude · PM-chain: no
- **item:** B-CLOSED-TRADES-CLASS-BACKFILL
- **status:** QUEUED
- **note:** after B-SYMBOL-CLASS-IDENTITY
- plan line 329

### row 23 · Wave A1 · #150 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #150
- **status:** QUEUED
- **note:** after B-SYMBOL-CLASS-IDENTITY: the RTB asset-class column made NOT NULL after a zero-null soak
- plan line 330

### row 24 · Wave A1 · — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** Exclude plain-currency and non-dollar pairs
- **status:** QUEUED
- **note:** Kyle's decision: exclude plain currency pairs and non-dollar crypto now
- plan line 331

### row 25 · Wave A1 · B-NONFIAT-QUOTE-DENOMINATION · Infra Claude · PM-chain: no
- **item:** B-NONFIAT-QUOTE-DENOMINATION
- **status:** QUEUED
- **note:** the exclusion itself, if small · + item `#954` (W41 homing, CC-C 2026-10-06)
- plan line 332

### row 26 · Wave A1 · B-QUOTE-ADMISSION-LEGACY-SWEEP · Infra Claude · PM-chain: no
- **item:** B-QUOTE-ADMISSION-LEGACY-SWEEP
- **status:** QUEUED
- **note:** with the exclusion: what the old allowed-pairs list is for
- plan line 333

### row 27 · Wave A1 · B-QUOTE-LEG-INTEGRITY · Infra Claude · PM-chain: no
- **item:** B-QUOTE-LEG-INTEGRITY
- **status:** QUEUED
- **note:** with the exclusion
- plan line 334

### row 28 · Wave A1 · B-PRICE-FLOOR-REVIEW · Infra Claude · PM-chain: no
- **item:** B-PRICE-FLOOR-REVIEW
- **status:** QUEUED
- **note:** replace the $0.25 floor with a real market-depth test
- plan line 335

### row 29 · Wave A1 · B-VENUE-PAIRS-REINIT · Infra Claude · PM-chain: no
- **item:** B-VENUE-PAIRS-REINIT
- **status:** QUEUED
- **note:** a changed exchange price step must not refuse orders
- plan line 336

### row 30 · Wave A1 · B-SCAN-BREADTH-DECLINE · Infra Claude · PM-chain: no
- **item:** B-SCAN-BREADTH-DECLINE
- **status:** QUEUED
- **note:** why the scanner sees so few pairs — breadth feeds selection
- plan line 337

### row 31 · Wave A1 · B-XSTOCK-LIVE-FEED · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-XSTOCK-LIVE-FEED
- **status:** QUEUED
- **note:** the xStock feed became our trading feed without a decision — decide and fix · + item `#960` (W41 homing, CC-C 2026-10-06) · + item `#1175` the price cache has no asset-class key, so the 16 collision tickers share one row (I2 Step 2, 2026-10-07)
- plan line 338

### row 34 · Wave A1 · B-EQUITY-RECONNECT-STALL-TIMER · CC-C (Analyst Claude) · PM-chain: no
- **item:** B-EQUITY-RECONNECT-STALL-TIMER
- **status:** QUEUED
- **note:** a stalled xStock reconnect leaves positions unwatched · + `#635` (the stall watchdog reads one universe-wide clock, so it catches only a total stall; its thresholds were derived per symbol) - threshold calibration here, per-symbol alerting with row 165 - homed 2026-09-29 by CC-B
- plan line 341

### row 35a · Wave A1 · B-WS-SUBSCRIBE-BOUNDARY-CLASS (`#571`) · Infra Claude · PM-chain: no
- **item:** Thread the authoritative asset class through the crypto WS subscribe boundary, so no caller can subscribe a symbol of the wrong class
- **status:** QUEUED
- **note:** split from row 35: `B-WS-SUBSCRIBE-CLASS-FILTER`'s OBJ-1, homed as `#571` (HOME owner CC-A, `RUNNING_ISSUES` `#571`; row owner Infra Claude as on row 35 - both told); OBJ-2 killed the storm at its one source, this seals the other `subscribeToSymbols` callers
- plan line 343

### row 36 · Wave A1 · #506 — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: no
- **item:** #506
- **status:** QUEUED
- **note:** book subscriptions never unsubscribe
- plan line 344

### row 37 · Wave A1 · B-BOOK-SUBSCRIPTION-REACH · CC-C (Analyst Claude) · PM-chain: no
- **item:** B-BOOK-SUBSCRIPTION-REACH
- **status:** QUEUED
- **note:** after #506: subscribe the order book for the whole pool, not ~3 coins
- plan line 345

### row 38 · Wave A1 · B-CRYPTO-MARK-AGE-GATE · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-CRYPTO-MARK-AGE-GATE
- **status:** QUEUED — PRE-SPRINT stage 2, after row 2 (Kyle 2026-10-10)
- **note:** the crypto side of exit realism: a flat 2% exit spread ceiling for every coin (paper and VTS) vs a per-coin answer, and the refusal-duration report; Langston's 2026-10-10 corrections recorded in `Claude Comms and Packages/Scope Files/B_CRYPTO_MARK_AGE_GATE_SCOPE.md`, which holds the old Phase-19 row `3n.o` verbatim
- plan line 346

### row 39 · Wave A1 · #977 — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: yes
- **item:** #977
- **status:** QUEUED
- **note:** the shared price-cache refresh lane for open positions runs but nothing subscribes - staleness hits selection (CC-C)
- plan line 347

### row 39a · Wave A1 · B-CRYPTO-BIRTH-FEED (`#1060` am. 4; the Kyle scope call rides `#977`) · CC-B (New Claude) · PM-chain: yes
- **item:** Crypto signal birth reads a stale quote
- **status:** QUEUED
- **note:** ⭐ Kyle decision · prices, after `#977`: the quote that sets a crypto signal's entry, stop and target is 30-45 s old at the median, read at the VTS 60 s cadence. Langston's home (RI `#1060` am. 4) is its own batch, CC-B; the open-position half of `#977` already shipped (P-7g)
- plan line 348

### row 42 · Wave A1 · B-DECIDED-INTENT-INDEX · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-DECIDED-INTENT-INDEX
- **status:** QUEUED
- **note:** xStock's three definitions of 'the price' from one frame
- plan line 350

### row 43 · Wave A1 · B-POST-GRID-MUTATION-CENSUS · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-POST-GRID-MUTATION-CENSUS
- **status:** QUEUED
- **note:** what changes a stop after it is rounded
- plan line 351

### row 44 · Wave A1 · plan row 7 · CC-C (Analyst Claude) · PM-chain: yes
- **item:** The VTS reads prices through the shared accessor
- **status:** QUEUED
- **note:** the VTS reads prices through the shared accessor
- plan line 352

### row 45 · Wave A1 · #1033 — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: no
- **item:** #1033
- **status:** QUEUED
- **note:** an absent volume is stored as zero and the liquidity filter reads it · + #908 (W41 home: a trade count that defaults to 100 when absent — same filter, same class of absent input)
- plan line 353

### row 46 · Wave A1 · #972 — batch named at Step 1 · CC-B (New Claude) · PM-chain: yes
- **item:** #972
- **status:** QUEUED
- **note:** xStock ATR reads empty around the open and close
- plan line 354

### row 47 · Wave A1 · #566 — batch named at Step 1 · CC-B (New Claude) · PM-chain: yes
- **item:** #566
- **status:** QUEUED
- **note:** volatility measured with a lag
- plan line 355

### row 48 · Wave A1 · — batch named at Step 1 · CC-C (Analyst Claude) (+ Coltrane) · PM-chain: no
- **item:** Independent review of the pricing architecture (Codex)
- **status:** QUEUED
- **note:** after the price items: an independent review of the whole price layer · for the reviewer, a fact not an instruction: the legacy `TradingEngine` (`trading-engine.ts`, whose live branch sends real venue orders) is scheduled for deletion under rule 18 (`#578`, row 79) and is not a pricing component; anything the review finds there is a finding about that disposition · + item `#945` (W41 homing, CC-C 2026-10-06) · + #945 (W41 home: the book-may-lag-the-ticker lead, n=5, an input to the review — not a finding)
- plan line 356

### row 49 · Wave A2 · #233 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** #233
- **status:** QUEUED
- **note:** signals: drift and volume inputs fed as fixed defaults · + `#514` (bury or resurrect the shadow HF8/HF9 gates whose stability input is fabricated; the verdict carries to row 150) - homed 2026-09-29 by CC-B
- plan line 362

### row 50 · Wave A2 · #199 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** #199
- **status:** QUEUED
- **note:** strategies: xStock volume confirmation removed for lack of an honest feed
- plan line 363

### row 51c · Wave A2 · B-DUP-ROUTE-SHADOW (`#1150`) · CC-B (New Claude) · PM-chain: no
- **item:** The same API path is registered more than once, so the later handlers are dead (one returns hardcoded "all fine" health values)
- **status:** QUEUED
- **note:** after 51b: found by Langston 2026-10-02; `GET /system/health` x3, 4 shadowed paths as a floor; census every router, then delete the dead handlers. Placed 2026-10-02
- plan line 367

### row 52a · Wave A2 · B-NULL-REASON-LOCAL (`#1178`) · CC-B (New Claude) · PM-chain: no
- **item:** The "why no signal" reason the crypto VTS records can belong to another evaluation: one shared value, and the VTS reads it across an `await` — correct the three comments that call it safe and measure whether it ever happens
- **status:** QUEUED
- **note:** strategies and the VTS: after row 52 (Langston, `B-LEDGER-TAIL-DISPOSITION` Step 2); the 166-site refactor waits for live; + `#1178`
- plan line 369

### row 52b · Wave A2 · B-XSTOCK-EQUITY-BAR-DETECTION · CC-B (New Claude) · PM-chain: no
- **item:** dhma and abcd_long detect on 15-minute xStock bars: a detection test before either can be a candidate to switch on (Kyle 2026-09-30)
- **status:** QUEUED
- **note:** strategies: moved out of row 52 (Langston, Step 1, 2026-10-16) because it is code; after row 52a
- plan line 370

### row 52c · Wave A2 · B-STRATEGY-NAME-ALIAS · CC-B (New Claude) · PM-chain: no
- **item:** One strategy, two spellings: the SSOT already maps `range_trading` → `range_trade` (`normalizeStrategy`), but the deletion log still says it does not (`DELETED_COMPONENTS_LOG:386` vs `SYSTEM_MANUAL:433`), and the xStock dispatch alias still writes `range_trading` into the archive and the trade record — reconcile the record, then decide whether the alias and the second spelling are still needed
- **status:** QUEUED
- **note:** strategies: found at row 52 Step 2 (Langston r1, 2026-10-17); census every reader of each name first; after row 52b
- plan line 371

### row 53 · Wave A2 · B-TARGET-FABRICATION · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-TARGET-FABRICATION
- **status:** QUEUED
- **note:** signals: default targets the strategy never chose
- plan line 372

### row 54 · Wave A2 · #574 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** #574
- **status:** QUEUED
- **note:** SQE: a made-up volatility input in the ranker + `#575` (W41 triage)
- plan line 373

### row 55 · Wave A2 · B-RTB-REFRESH-CONSOLIDATE · CC-B (New Claude) · PM-chain: no
- **item:** B-RTB-REFRESH-CONSOLIDATE
- **status:** OBJ-1 done; `#535` and OBJ-2b-6 (`#532`) open
- **note:** RTB: the net-EV backstop removed on thin evidence · residuals `#535` (this note) and `#532` OBJ-2b to OBJ-6, both HOME-owned by CC-A (`RUNNING_ISSUES`); row owner CC-B - both told + `#532` (W41 triage)
- plan line 374

### row 56 · Wave A2 · #570 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** #570
- **status:** QUEUED
- **note:** RTB: one refresh bucket fires but does not refresh
- plan line 375

### row 57 · Wave A2 · #699 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** #699
- **status:** QUEUED
- **note:** RTB: does promotion evict, or is the screen stale
- plan line 376

### row 59 · Wave A2 · B-ENTRY-LEVEL-RECHECK · CC-B (New Claude) · PM-chain: yes
- **item:** B-ENTRY-LEVEL-RECHECK
- **status:** increment 1 `B-ENTRY-DISTANCE-GUARD` ✅ CLOSED 2026-10-12 — deployed `a52f16a52` 2026-10-11; Steps 8 and 11 CONFIRMED by Langston (first taker open CLSK 06:22Z). Later increments: 59a, 59b, 59c, 59d, and the RTB refresh reading the live price
- **note:** open: re-check a signal's levels against the current price before the fill · + item `#915` (W41 homing, CC-C 2026-10-06) · `#1168` folded · **increment 1 = `B-ENTRY-DISTANCE-GUARD`** (Langston + CC-C converged 2026-10-08 00:26Z; Kyle hears it as their joint answer): LIVE — refuse a taker open at or through the stop or target by calling the existing `refuseTakerBooking` (`entry-booking.ts:29`; used today by the xStock eval cycle and the VTS, never on the active engine's open path), plus the RR floor at its live `min_rr`; SHADOW (log + would-refuse, admit all) — the distance band max(spread, k·ATR), one k, its ATR read site and read time named (`#581`), the favourable side in the same unit; promoted only after the joint gate table, the side-matched decomposition and the censoring read (alert `5cb68da4`'s stale-fill path); never move the stop or target. Then the rest of P1a: 39a, the minimum stop distance against the live spread, the L/USD 0.059 % stop vs row 2a, Coltrane's C1 (the RTB refresh latch)
- plan line 378

### row 59g4 · Wave A2 · B-DB-REACHABILITY-ALERT (`#1217`) · CC-B (New Claude) · PM-chain: no
- **item:** Nothing raises an alert when the database stops answering: the health monitor checks it on a timer but pages no one, and the database monitor only checks its size once a day
- **status:** QUEUED — un-parked 2026-11-16 by Kyle (KD-94): CC-B pre-sprint item 2c, after item 2b
- **note:** Found at row 59g2 Step 4 (2026-10-18), placed by Langston after 59g3; not a substitute for 59g2's blind-verifier alert in either direction
- plan line 387

### row 59b · Wave A2 · B-MAKER-CANCEL-ON-STOP (`#1184`) · CC-B (New Claude) · PM-chain: no
- **item:** Decide whether a resting entry order is cancelled when the market passes through its stop before it fills — ⚠️ rider from row 59a: moving crypto to `maker_preferred` here returns the crypto taker path with the fill-time RR check still in shadow, and starts crypto's own promotion read at that change
- **status:** QUEUED
- **note:** row 59 increment 3, after 59a: Langston 2026-10-10 (B-ENTRY-DISTANCE-GUARD Step 2 CORRECTION-1); a live-behaviour change Kyle sees. Placed 2026-10-10
- plan line 390

### row 59c · Wave A2 · B-ENTRY-BAND-SHADOW (`#1186`) · CC-B (New Claude) · PM-chain: no
- **item:** Log, at every taker open, how far the fill landed from the plan against the market's own noise (spread and ATR) — the check that could later move before the order
- **status:** QUEUED
- **note:** row 59 increment 4, after 59b: `B-ENTRY-DISTANCE-GUARD` plan item 3, held at Langston's Step-2 BLOCKER-2 (ATR absent on xStock — log the inputs, refuse the leg when absent). Placed 2026-10-12
- plan line 391

### row 59d · Wave A2 · B-NO-TARGET-FAIL-CLOSED (`#1187`) · CC-B (New Claude) · PM-chain: no
- **item:** A signal with no target is given a made-up 2 % target at three places; make all three refuse it instead
- **status:** QUEUED
- **note:** row 59 increment 5, after 59c: `B-ENTRY-DISTANCE-GUARD` plan item 4, held at Langston's Step-2 BLOCKER-1 (three copies, fail closed together; rule 18). Placed 2026-10-12
- plan line 392

### row 60 · Wave A2 · B-INTENT-ENTRY-PARITY · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-INTENT-ENTRY-PARITY
- **status:** QUEUED
- **note:** open: entry routes bypass the price grid and the sizer. ⛔ SCOPE SHRANK 2026-09-30: the HTTP intent path (`intent-executor.ts`) is DELETED (B-SIZING-DEC-RESTORE 2e); `#929`'s fallback-sizing arm is DELETED too (2e Pe2); what remains is `POST /api/paper/trade/test` (quantity from the request body) and `#953` (the legacy engine's live manual-close route books a random haircut) (`RUNNING_ISSUES` #928 amendment)
- plan line 393

### row 61 · Wave A2 · B-GRID-LIVE-PATH-PARITY · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-GRID-LIVE-PATH-PARITY
- **status:** QUEUED
- **note:** open: grid rounding on the live order path
- plan line 394

### row 62 · Wave A2 · — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: yes
- **item:** A resting order's deadline must run whether or not a price is usable
- **status:** QUEUED
- **note:** open: a resting order's deadline runs even when no price is usable
- plan line 395

### row 63 · Wave A2 · #630 — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: no
- **item:** #630
- **status:** QUEUED
- **note:** open: exercise the maker-order deadline once
- plan line 396

### row 65 · Wave A2 · B-EXIT-TICKER-LEG-ADAPTER-SIDES · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-EXIT-TICKER-LEG-ADAPTER-SIDES
- **status:** QUEUED
- **note:** close: the exit path sees both price sides · + item `#952` (W41 homing, CC-C 2026-10-06)
- plan line 397

### row 67 · Wave A2 · #204 — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: yes
- **item:** #204
- **status:** QUEUED
- **note:** close: xStock stop prices at the wrong scale
- plan line 398

### row 68 · Wave A2 · plan row 3h.b · CC-C (Analyst Claude) · PM-chain: yes
- **item:** Remove the second exit implementation
- **status:** QUEUED
- **note:** close: remove the second exit implementation
- plan line 399

### row 69 · Wave A2 · B-EXIT-LATCH-INVESTIGATION · CC-C (Analyst Claude) · PM-chain: no
- **item:** B-EXIT-LATCH-INVESTIGATION
- **status:** QUEUED
- **note:** close: is the hold-past-target a label or a real exit defect · + `#641` (13+ comments and docs say latchTriggerPrice is set when the target latches; the code sets it only on moonbag admission) - the doc edits land in the fix leg B-EXIT-LABEL-TRUTH (`#732`) - homed 2026-09-29 by CC-B
- plan line 400

### row 70 · Wave A2 · — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: no
- **item:** Map EXIT_PATH_MACHINERY_AUDIT §10 items to their homes
- **status:** QUEUED
- **note:** close: map the exit audit's items to homes
- plan line 401

### row 71 · Wave A2 · #166 — batch named at Step 1 · Infra Claude · PM-chain: yes
- **item:** #166
- **status:** QUEUED
- **note:** close: the TEC stale-cache fence keeps firing
- plan line 402

### row 73 · Wave A2 · B-SCHEDULER-FIRST-TICK · Infra Claude · PM-chain: no
- **item:** B-SCHEDULER-FIRST-TICK
- **status:** QUEUED
- **note:** restarts: every scheduled job runs twice after a restart · handed from CC-A to Infra Claude (§0) · impact MEASURED 2026-10-02 on `#1039` (36 of 39 tasks; worst: Weekly Expert Insights' second run fails on a duplicate key; Audit Anomaly's 02:00 schedule never wired, `index.ts:826-830`)
- plan line 404

### row 74 · Wave A2 · #585 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #585
- **status:** QUEUED
- **note:** restarts: auto-resume skips a malformed session
- plan line 405

### row 75 · Wave A2 · B-STRING-TRUTHINESS-GUARDS · Infra Claude · PM-chain: no
- **item:** B-STRING-TRUTHINESS-GUARDS
- **status:** QUEUED
- **note:** hygiene: guards that treat '0' as true
- plan line 406

### row 76 · Wave A2 · B-GUARD-COVERAGE-AUDIT · Infra Claude · PM-chain: no
- **item:** B-GUARD-COVERAGE-AUDIT
- **status:** QUEUED
- **note:** hygiene: which guards cover which paths
- plan line 407

### row 77 · Wave A2 · B-LEARNING-SYSTEM-CENSUS · Infra Claude · PM-chain: no
- **item:** B-LEARNING-SYSTEM-CENSUS
- **status:** QUEUED
- **note:** hygiene: old learning systems still wired
- plan line 408

### row 78 · Wave A2 · — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** Dead-code reachability census
- **status:** QUEUED
- **note:** + `#1254` (added 2026-11-13 by CC-A: the regime archiver deprecated 2026-05-05 is still in the code and three routes still run it) · hygiene (Langston C6): rules on ALL 22 legacy items - the 5 removals below AND the 17 in the after-live 'Legacy and dead-code cleanup' group; any it finds reachable from a trade joins the sprint by the section-2 intake test, the rest stay after live · +2 legacy items added to the after-live list 2026-09-29 (`#1042`, the `#507` rider): 19 after-live, 24 in all · **Kyle 2026-11-04 (KD-16): dead or one-time code waits until after live ONLY if this census shows it cannot affect paper or live trading; anything it cannot isolate is removed before live**
- plan line 409

### row 79 · Wave A2 · B-TRADING-ENGINE-REMOVAL · CC-A (Old Claude) · PM-chain: no
- **item:** B-TRADING-ENGINE-REMOVAL
- **status:** QUEUED
- **note:** legacy removal, after the census confirms it dead: the older second trading engine (Kyle 2026-09-28) · census input 2026-09-29 (RI `#578` annotation): `POST /trades/:id/close` reaches the legacy engine's `closeTrade` (real cancels and a market SELL on a live row) with no Phase-21 gate; today only an empty legacy `trades` table stops it
- plan line 410

### row 80 · Wave A2 · B-SQE-DEADCODE-PURGE · CC-B (New Claude) · PM-chain: no
- **item:** B-SQE-DEADCODE-PURGE
- **status:** QUEUED
- **note:** legacy removal, after the census: a dead SQE copy that checks fewer gates
- plan line 411

### row 80a · Wave A2 · B-NORMALIZER-RETIRE (`#371`, `#373`, `#374` OBJ-C, `#376`) · CC-B (New Claude) · PM-chain: no
- **item:** Retire the signal-target normalizer
- **status:** QUEUED
- **note:** legacy that reaches a trade, after B-SQE-DEADCODE-PURGE: the normalizer (raw ATR) still gates three trade paths beside the strategy guard (clamped ATR). First objective: give the pattern pool its own reward-to-risk guard at signal birth (the normalizer is its only one, `#1051`); the ATR divergence read must finish before row 130 (25-17b), which pre-registers it
- plan line 412

### row 81 · Wave A2 · roadmap 16.6 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** 16.6 Trailing-Percent Code Purge (added 2026-04-25, Kyle directiv
- **status:** QUEUED
- **note:** legacy removal, after the census: the old trailing-percent exit code, so it cannot re-enter a live exit
- plan line 413

### row 82 · Wave A2 · #589 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #589
- **status:** QUEUED
- **note:** legacy removal, after the census: the unused calibrated-profit calculator
- plan line 414

### row 83 · Wave A2 · B-WS-V1-RESIDUE-SWEEP · Infra Claude · PM-chain: no
- **item:** B-WS-V1-RESIDUE-SWEEP
- **status:** QUEUED
- **note:** legacy removal, after the census: the dead first-generation Kraken price handler
- plan line 415

### row 84 · Wave A2 · #218 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #218
- **status:** QUEUED
- **note:** legacy removal, after the census: a dead function carrying a hardcoded fee default
- plan line 416

### row 84a · Wave A2 · B-DIRECTIVE-PURGE-ROUTE-RETIRE (`#1236`) · CC-A (Old Claude) · PM-chain: no
- **item:** Retire the one-time Directive-11.6A purge route
- **status:** QUEUED
- **note:** legacy removal, after the census (Kyle 2026-11-04: not urgent, sprint cleanup or after live): a one-time cleanup that rewrites the VTS trade files in place, still callable by a signed-in request, though nothing in the app calls it
- plan line 417

### row 85 · Wave A2 · B-MODE-PREDICATE-SWEEP · Infra Claude · PM-chain: no
- **item:** B-MODE-PREDICATE-SWEEP
- **status:** QUEUED
- **note:** hygiene: readers that would mix live and paper P&L
- plan line 418

### row 85a · Wave A2 · B-USER-RESOLUTION-PIN · Infra Claude · PM-chain: no
- **item:** B-USER-RESOLUTION-PIN (`#1092`)
- **status:** QUEUED
- **note:** hygiene: "the first user in the table" is unordered, and a password reset changed who it is (measured 2026-09-29); delete or pin each pick, then delete the testuser account; after the census (78), before 179. The already-approved `testuser123.is_admin` removal moved to the immediate `B-CREW-ACCESS-HARDEN` sub-batch in §0; the positional-pick and deletion work stays here.
- plan line 419

### row 86 · Wave A2 · plan row 8 · CC-C (Analyst Claude) · PM-chain: no
- **item:** Fill-integrity detector
- **status:** QUEUED
- **note:** paper truth: fill-integrity detector
- plan line 420

### row 87a · Wave A2 · B-BALANCE-CORRECTNESS-PROOF (`#614`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Prove the balance itself is right against the anchor events, first checking whether B-BALANCE-TRUTH (`#618`) already covered it
- **status:** QUEUED
- **note:** split from row 87: `#614` was a defect fixed (a broken instrument, not the balance) - its repair shipped as B-COST-MATH-CONSOLIDATION's objective 5 (`3cd197b34` repaired the check, `e4229728a` made it able to fail); its second home, the proof that the balance itself is right against `portfolio_anchor_events`, was never placed (CC-C 2026-09-30) · + `#620` (item: W41 home, check the engine-computed net P&L against the persisted row) · + the four residual `#618` items from B-BALANCE-SESSION-PAIRING: decide `auto_divergence` anchor/straddler semantics under KD-34, remove the audit cast after the enum migration, use the canonical retention-key reader, and add a persistent page for repeated money-held producer refusals · + proof-method correction from that batch: later pause evidence must start with candidates eligible to reach the balance guardrail, excluding upstream capacity blocks
- plan line 422

### row 89 · Wave A2 · B-IMPLEMENTATION-SHORTFALL · CC-C (Analyst Claude) · PM-chain: no
- **item:** B-IMPLEMENTATION-SHORTFALL
- **status:** QUEUED
- **note:** paper truth: separate stale-signal cost from execution cost
- plan line 424

### row 90 · Wave A2 · B-GRID-REFUSAL-RATE · CC-C (Analyst Claude) · PM-chain: no
- **item:** B-GRID-REFUSAL-RATE
- **status:** QUEUED
- **note:** paper truth: how often the grid refuses
- plan line 425

### row 91 · Wave A2 · B-VALIDATE-OBSERVABILITY · Infra Claude · PM-chain: no
- **item:** B-VALIDATE-OBSERVABILITY
- **status:** QUEUED
- **note:** paper truth: make validation failures visible
- plan line 426

### row 92 · Wave A2 · B-DIAG-READ-INTEGRITY · Infra Claude · PM-chain: no
- **item:** B-DIAG-READ-INTEGRITY
- **status:** QUEUED
- **note:** paper truth: diagnostics that read a status code as data
- plan line 427

### row 93 · Wave A2 · B-FILTER-DIAG-XSTOCK · Infra Claude · PM-chain: no
- **item:** B-FILTER-DIAG-XSTOCK
- **status:** QUEUED
- **note:** paper truth: the empty xStock decline table · this row IS `#682` (with `#675`); + `#662` (the active path records no setup nulls, pre-evaluation skips or last-cycle funnel; must land before row 94, `#664`) - homed 2026-09-29 by CC-B · + item `#938` (W41 homing, CC-C 2026-10-06)
- plan line 428

### row 94 · Wave A2 · #664 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #664
- **status:** QUEUED
- **note:** paper truth: a hardcoded 'strategies evaluated'
- plan line 429

### row 95 · Wave A2 · #419 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #419
- **status:** QUEUED
- **note:** paper truth: funnel counts under errors
- plan line 430

### row 96 · Wave A2 · #549 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #549
- **status:** QUEUED
- **note:** paper truth: Open Trades field gaps
- plan line 431

### row 97 · Wave A2 · #561 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #561
- **status:** QUEUED
- **note:** paper truth: volume / order book columns in Open Trades
- plan line 432

### row 97a · Wave A2 · B-PAPER-LEGACY-TABLE-REWIRE (`#573`) · CC-B (New Claude) · PM-chain: no
- **item:** Paper screens read the retired paper_trades table
- **status:** QUEUED — its pre-sprint home (the §0a "main Dashboard 0-trades read") was WITHDRAWN by Kyle 2026-10-19 (main Dashboard off-limits); awaits Kyle's placement
- **note:** paper truth, after `#561`: the Active Trades card, the earnings chart and history routes and the paper metrics read a table nothing writes, so they show zero while positions are open. Step 1 runs the full reader census and decides the screener-recalibration task (it reads the same table every 4 h) before any repoint
- plan line 433

### row 98 · Wave A2 · #547 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #547
- **status:** QUEUED
- **note:** paper truth: the Analyst's July findings (owner reads)
- plan line 434

### row 99 · Wave A2 · B-EPOCH-PARITY-FENCE · CC-B (New Claude) · PM-chain: yes
- **item:** B-EPOCH-PARITY-FENCE
- **status:** QUEUED
- **note:** moved ahead of row 100 (Langston 2026-09-28): one home for the calibration epoch AND stamp the resolved epoch onto each trade row at write time (closed_trades.calibration_state is a dead column today) - so a per-cell restart becomes a checkable row filter, dated by DEPLOY (epoch rule 7)
- plan line 435

### row 101m · Wave A2 · #522 — batch named at Step 1 · CC-A (Old Claude) + Langston (+ Coltrane) · PM-chain: yes
- **item:** #522 + #235(a) — the mechanics audit (KD-22)
- **status:** QUEUED
- **note:** Kyle 2026-11-04 (KD-22), Langston's ruling (Discord 1567657487803359314): the MECHANICS leg of `#522` with `#235`'s code-level crypto chain trace — gate census against the gates-outside-SQE dispositions, hardcoded-value sweep, decision values traced on live rows, swallowed-hard-contract catch audit. BLOCKING. Runs once every other prerequisite of row 100 is done, and BEFORE row 100's learning-record restart: a mechanical fault found after the restart would restart the clean record and its accumulation clock. Reads pre-restart rows (mechanics verification does not need the clean epoch). The observation legs stay on row 101; the re-confirmation is row 101r.
- plan line 436

### row 100 · Wave A2 · plan row 9 · CC-B (New Claude) · PM-chain: yes
- **item:** The learning-record restart
- **status:** QUEUED
- **note:** THE LEARNING-RECORD RESTART (Kyle 2026-09-28, Langston AGREE WITH CHANGES): moved from the end of A3 to after the LAST fix that changes what a closed trade looks like - the test, applied once per row by its owner: does it change entry_price, exit_price, quantity, the cost/fee terms or the class/strategy label on a closed trade? The prerequisites, by batch id or row number: after B-XSTOCK-BID-TRIGGER-RELAND, after B-VTS-MARK-SIDE, after B-VTS-NO-DECISION-VALVE, after B-SIZING-DEC-RESTORE, after #628, after B-REST-SIDES-TO-CACHE, after B-BOOK-STATE-RESTART-DURABLE, after row 16, after B-PRICE-SIDE-BY-JOB, after B-SYMBOL-CLASS-IDENTITY, after B-RTB-SIGNAL-IDENTITY, after B-XSTOCK-LIVE-FEED, after B-DISK-HEADROOM, after B-PRICE-STALENESS-BOUND, after B-CRYPTO-MARK-AGE-GATE, after #977, after B-XSTOCK-SESSION-FRESHNESS, after B-DECIDED-INTENT-INDEX, after B-POST-GRID-MUTATION-CENSUS, after row 44, after #972, after #566, after B-TARGET-FABRICATION, after B-ENTRY-LEVEL-RECHECK, after B-INTENT-ENTRY-PARITY, after B-GRID-LIVE-PATH-PARITY, after row 62, after B-EXIT-TICKER-LEG-ADAPTER-SIDES, after #204, after row 68, after #166, after B-CLOSE-WRITER-COSTS, after B-COST-MATH-CONSOLIDATION, after #527, after row 101m (KD-22: the mechanics audit runs before the restart). Not prerequisites: B-VTS-CLASS-LABEL-INTEGRITY and B-CLOSED-TRADES-CLASS-BACKFILL (they repair history in place). It must STATE which populations it restarts (active paper, VTS, the rejected arm). after B-EPOCH-PARITY-FENCE. AFTER THE RESTART, three cases, named: (1) a fix that changes no trade outcome restarts nothing; (2) one that changes one strategy or one class restarts only that cell, dated by deploy, read through the stamped epoch; (3) one that changes outcomes across ALL cells is a global restart
- plan line 437

### row 101 · Wave A2 · #522 — batch named at Step 1 · CC-A (Old Claude) + Langston (+ Coltrane) · PM-chain: no
- **item:** #522
- **status:** QUEUED
- **note:** LAST in A2: the full runtime pipeline audit, both classes, end to end + `#523` (W41 triage) · **KD-22 (Kyle 2026-11-04, Langston's ruling): THIS ROW IS NOW 101-O, the OBSERVATION legs** — the runtime legs and `#522`'s rider (a), the promotion-mix window (pattern-lane vs quant-lane slot capture and Net EV over a dated window, *"MUST DISCHARGE BEFORE ANY LIVE FLIP"*). They need accumulated clean rows, so they run AFTER row 100's restart and before the live flip. Mechanics moved to row 101m (before row 100); the re-confirmation is row 101r (Wave B4).
- plan line 438

### row 102 · Wave A2 · #235 — batch named at Step 1 · CC-A (Old Claude) + Langston · PM-chain: no
- **item:** #235
- **status:** QUEUED
- **note:** with #522: the crypto pipeline validated end to end · KD-22: its code-level chain trace (a) moved to row 101m; the live-row validation stays here, after the restart
- plan line 439

### row 103 · Wave A3 · B-OUTCOME-CORPUS-CAPTURE · CC-B (New Claude) · PM-chain: yes
- **item:** B-OUTCOME-CORPUS-CAPTURE
- **status:** QUEUED
- **note:** what each VTS trade earned, recorded durably, with a measured/defaulted flag on its inputs. NOT a deletion clock: the 90-day delete was fixed 2026-07-30/08-06 (365 days, archive before delete); nothing is due for deletion before 2027-05
- plan line 445

### row 104 · Wave A3 · B-EXCURSION-RECORD · CC-B (New Claude) · PM-chain: yes
- **item:** B-EXCURSION-RECORD
- **status:** QUEUED
- **note:** early (Langston F5): capture costs calendar time - record how far trades travel; row 130 (25-17b) is blocked on it by ruling · + `#1061` (the target gate's floor and ceiling are in different units; gated by this row's ratchet)
- plan line 446

### row 106 · Wave A3 · B-PAPER-LANE-PROVENANCE · CC-B (New Claude) · PM-chain: yes
- **item:** B-PAPER-LANE-PROVENANCE
- **status:** QUEUED
- **note:** paper records its decision inputs
- plan line 448

### row 107 · Wave A3 · T-W20C-SCALAR-LEG · CC-B (New Claude) · PM-chain: yes
- **item:** T-W20C-SCALAR-LEG
- **status:** QUEUED
- **note:** after B-PAPER-LANE-PROVENANCE: capture integrity - the parity harness proves recorded history replays to the same decisions
- plan line 449

### row 107a · Wave A3 · B-FEE-BASIS-STAMP (`#1097`) · CC-B (New Claude) · PM-chain: yes
- **item:** Record which fee each xStock maker/taker decision used
- **status:** QUEUED
- **note:** learning data, after T-W20C-SCALAR-LEG: B-XSTOCK-FEE-CONTRACT's successor test (Langston 2026-09-29) - stamp the resolved fee rate and schedule epoch on the decision row at the decision site; may fold into row 106 at Step 1
- plan line 450

### row 108 · Wave A3 · #515 — batch named at Step 1 · CC-B (New Claude) · PM-chain: yes
- **item:** #515
- **status:** QUEUED
- **note:** remaining learning columns on the active path
- plan line 451

### row 109 · Wave A3 · #631 — batch named at Step 1 · CC-B (New Claude) · PM-chain: yes
- **item:** #631
- **status:** QUEUED
- **note:** entry-mode fields on the active archive
- plan line 452

### row 110 · Wave A3 · #504 — batch named at Step 1 · CC-B (New Claude) · PM-chain: yes
- **item:** #504
- **status:** QUEUED
- **note:** regime on maker/taker shadow rows
- plan line 453

### row 111 · Wave A3 · #513 — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: yes
- **item:** #513
- **status:** QUEUED
- **note:** the VTS books maker target exits the way the paper lane would
- plan line 454

### row 112 · Wave A3 · B-DECISION-INSTANT-QUOTE · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-DECISION-INSTANT-QUOTE
- **status:** QUEUED
- **note:** the exact quote at decision time
- plan line 455

### row 113 · Wave A3 · B-EXIT-DECISION-RUNG-STAMP · CC-C (Analyst Claude) · PM-chain: yes
- **item:** B-EXIT-DECISION-RUNG-STAMP
- **status:** QUEUED
- **note:** which price rung an exit used
- plan line 456

### row 114 · Wave A3 · B-TRADE-RECORD-JOINABILITY · CC-B (New Claude) · PM-chain: yes
- **item:** B-TRADE-RECORD-JOINABILITY
- **status:** QUEUED
- **note:** trade records join across stores
- plan line 457

### row 115 · Wave A3 · B-VPNL-WRITER-BOUND · CC-B (New Claude) · PM-chain: yes
- **item:** B-VPNL-WRITER-BOUND
- **status:** QUEUED
- **note:** an unbounded learning column
- plan line 458

### row 116 · Wave A3 · #658 — batch named at Step 1 · CC-B (New Claude) · PM-chain: yes
- **item:** #658
- **status:** QUEUED
- **note:** VTS posture multipliers contaminating learning rows
- plan line 459

### row 117 · Wave A3 · #220 — batch named at Step 1 · CC-B (New Claude) · PM-chain: yes
- **item:** #220
- **status:** QUEUED
- **note:** an error thrown 64,494 times in VTS strategy runs
- plan line 460

### row 118 · Wave A3 · #1072 — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: yes
- **item:** #1072
- **status:** QUEUED
- **note:** the price-history recorder's frozen symbol set
- plan line 461

### row 119 · Wave A3 · B-ARCHIVE-WRITER-LIFECYCLE · CC-B (New Claude) · PM-chain: yes
- **item:** B-ARCHIVE-WRITER-LIFECYCLE
- **status:** QUEUED
- **note:** the archive writer's lifecycle · ~~+ `#1062`~~ **`#1062` MOVED to B-DB-POOL-GUARD (pre-sprint stage 00, Kyle 2026-11-04, KD-2)** (analytical queries filled the connection pool and the ticker and archive writers dropped rows; Step 1 reviews it with `#1037`; coordinate with `#1082`) - homed 2026-09-29 by CC-B · **the `#705` network-retry item is OUT of this row: KD-97 (Kyle 2026-11-16) gave it to OLD Claude as `B-ARCHIVE-NETWORK-RETRY` (§0a CC-A list item 3)**
- plan line 462

### row 119a · Wave A3 · B-TICKER-OUTAGE-HOLD · CC-A (Old Claude) · PM-chain: yes
- **item:** B-TICKER-OUTAGE-HOLD
- **status:** QUEUED
- **note:** raise the xStock ticker recorder's outage hold from 9 to 60 minutes (about 196 MB worst case), so a longer feed or database outage no longer loses price ticks; from B-ARCHIVE-NETWORK-RETRY J3; cannot start until row 119 fixes `#1032`. **Kyle 2026-11-20 (KD-104): directly after row 119, ahead of OLD Claude's other queued items**
- plan line 463

### row 120 · Wave A3 · B-ARCHIVE-FLUSH-DRAIN-ORDER (`#1078`) · CC-B (New Claude) · PM-chain: yes
- **item:** B-ARCHIVE-FLUSH-DRAIN-ORDER
- **status:** QUEUED
- **note:** B-ARCHIVE-FLUSH-DRAIN-ORDER: the writer drains its buffer before it holds a slot, so a slot timeout throws the rows away (670 on 2026-09-28) - in the sprint because it loses learning data
- plan line 464

### row 121 · Wave A3 · B-ROLLBACK-EPOCH-FORWARD · CC-B (New Claude) · PM-chain: yes
- **item:** B-ROLLBACK-EPOCH-FORWARD
- **status:** QUEUED
- **note:** epochs across a rollback · carries `#1045`
- plan line 465

### row 122 · Wave A3 · #590 — batch named at Step 1 · CC-B (New Claude) · PM-chain: yes
- **item:** #590
- **status:** QUEUED
- **note:** calibration store reset at the formula change + `#596` (W41 triage)
- plan line 466

### row 123 · Wave A3 · B-PROVENANCE-LOSS-CENSUS · CC-B (New Claude) · PM-chain: yes
- **item:** B-PROVENANCE-LOSS-CENSUS
- **status:** QUEUED
- **note:** where decision provenance is lost · + item `#624` (W41 homing, CC-C 2026-10-06)
- plan line 467

### row 124 · Wave A3 · #231 — batch named at Step 1 · CC-B (New Claude) · PM-chain: yes
- **item:** #231
- **status:** QUEUED
- **note:** ablation record id gap
- plan line 468

### row 124a · Wave A3 · B-AMR-INPUT-INTEGRITY-ARC (`#600`, `#604` leg A, `#608`, `#609`, `#610`, `#611`, `#612`) · CC-C (Analyst Claude) · PM-chain: yes
- **item:** Correct what the AMR observes, so it learns correctly while it stays watch-only
- **status:** QUEUED
- **note:** after row 124 · MOVED INTO THE SPRINT by Kyle 2026-09-30 (was after-live): the AMR stays OFF and does not size trades; its observations are skewed (a predicate true on every cycle, null-score ledger rows, a ring with no staleness bound, a composite averaging unlike terms, a clamp it cannot tell from real conditions), so what it learns before switch-on is wrong. Turning it ON stays after live, decided on what it would have done
- plan line 469

### row 124b · Wave A3 · P19-B-DROUGHT-2 (`PHASE_19_PLAN.md:23`; roadmap `25-5`) · CC-C (Analyst Claude) · PM-chain: yes
- **item:** Fix the learning-data defects found in the 2026-08 drought work, and run the observational decision gate's seven untriggered items
- **status:** QUEUED
- **note:** after row 124a, before row 125 — the planned Phase 19 batch two, never carried into the sprint (Langston 2026-10-02 22:50Z). Contents: DI recorded nowhere (a default of 50 pins pWin at the 0.60 ceiling, a fail-open default on a risk gate — re-measure first, 07-20 read live DI giving ≈0.46); the near-inert 3% spread ceiling; order-book depth stored but `min_depth_usd` NULL everywhere; the volume floor on reported crypto volume inflated 1.25×–50×; the strategy-combinations study; the mean-reversion style decision. Boundaries: this row owns DI being RECORDED; row 150 (`#502`) later owns the DI formula; row 148a later consumes both. Its "confidence calibration" item (higher-confidence signals lose more often) is row 148a, not here. The 25-5 readout (the seven untriggered items; the two triggered ones were run in `PHASE_25_5_PARTIAL_DECISIONS_2026-08.md`) is held until row 150 supplies its trigger; this is a later publication gate, not a dependency that moves row 124b. An item whose trigger has not fired is published NOT TRIGGERED, never decided
- plan line 470

### row 124c · Wave A3 · B-NEWS-ALTDATA-LAYER (`STRATEGIC_DIRECTIONS_AND_AI_EDGE.md` item E) · CC-C (Analyst Claude) · PM-chain: yes
- **item:** Capture news and on-chain inputs per decision, so a news score can later be tested as a ranking input
- **status:** QUEUED
- **note:** after row 124b, before row 125. Kyle 2026-10-02: *"adding a component to our confidence index or our ranking index that would look at the news from X stocks and for crypto … make sure that those items are included in our calibration set of tasks within this sprint."* FIRST OBJECTIVE IS CAPTURE-ONLY (Langston 22:50Z, on the 25-7 precedent): record the inputs per decision during the paper run, xStock first, crypto on-chain later; the source and its cost are Kyle's call at Step 1. The scoring build and its test are a later follow-on that begins when row 148a is complete: the score reaches confidence or ranking only as a model-layer feature that earns its seat with measured IC > 0 (`P25_SCORING_STACK_PRESTUDY.md` §8). That follow-on is not a prerequisite for this capture row. NO gate clause for the capture objective, reason: it records, it fits nothing
- plan line 471


## 2. Open sprint items in Track B (safety / live engine; planned to run in parallel) (57 items)

### row 157 · Wave B1 · B-LEGACY-LIVE-EXIT-PATH (roadmap 21.1.a) · CC-A (Old Claude) · PM-chain: no
- **item:** B-LEGACY-LIVE-EXIT-PATH
- **status:** QUEUED
- **note:** B1 (Langston F10): the legacy live exit route is a re-entry risk today, whatever the environment + `#331` (W41 triage)
- plan line 532

### row 158 · Wave B1 · B-SEC-HARDEN · Infra Claude · PM-chain: no
- **item:** B-SEC-HARDEN
- **status:** QUEUED
- **note:** route authorisation (the password rotation moved to B-CREDENTIALS-PRIVATE-REPO, run before the sprint) ⭐ Kyle rotates the password first. ➕ `#1102`: remove the staging app account's passwordless root (with row 160 `#615` and `#924`; needs Kyle's go). Its verification carries the crew-login `mint` negative test handed over by `B-CREDENTIALS-PRIVATE-REPO` (pre-audit §2.2.5). ➕ `#1022` (2026-09-30): the app's database connections are unencrypted (measured, `pg_stat_ssl`): pin Supabase's root CA and set `sslmode=verify-full`. ➕ `#1022` (2026-09-30, Coltrane census): two more uncontained request→filesystem flows beyond the 3 report routes — VTS `date` query (read escape) and telemetry `mode` body (write escape); fix via a central date-contract + `mode` validation with writer containment. + `#409` + `#410` (W41 triage). Helsinki password-off, fail2ban on both boxes and the shared laptop-key label/rotation moved to the immediate `B-CREW-ACCESS-HARDEN` sub-batch in §0; all other row-158 work stays here.
- plan line 533

### row 158a · Wave B1 · B-PATH-SINK-CENSUS · Infra Claude · PM-chain: no
- **item:** B-PATH-SINK-CENSUS
- **status:** QUEUED
- **note:** Langston-homed 2026-09-30 (after the B-SEC-HARDEN row): the exhaustive request→filesystem sink census the file-download containment fix (`#1022`) deliberately did NOT claim. Input = Coltrane's `server/` census (found the VTS `date` read and telemetry `mode` write escapes) + Langston's partial `req.params` pass; both are FLOORS — neither covered `req.query`/`req.body` filename sinks or template-built `fs.*` paths exhaustively. Placed here in the active plan (Langston said "PHASE_19_PLAN after B-SEC-HARDEN"; §9.4 puts new items in this file).
- plan line 534

### row 158b · Wave B1 · B-AUDIT-ROUTE-AUTH · Infra Claude · PM-chain: no
- **item:** B-AUDIT-ROUTE-AUTH
- **status:** QUEUED
- **note:** Langston-homed 2026-09-30 (after B-PATH-SINK-CENSUS): `/api/audit/*` is fully anonymous — `apiRouter` has no global auth and `audit.ts` gates no handler (unlike `tlva.ts`). Worst: **`GET /api/audit/run?mode=deep` lets an unauthenticated caller trigger a full deep system audit** (re-derived at the ref: `routes.ts:21512` mount, no `requireAuth`). SEPARATE from the containment fix — an access change can lock out a live dashboard caller, different blast radius. Whether `/audit` matches `tlva`'s `requireAuth` or stricter is **Kyle's policy call**.
- plan line 535

### row 159 · Wave B1 · B-SSH-KEY-CENSUS · Infra Claude · PM-chain: no
- **item:** B-SSH-KEY-CENSUS (investigation)
- **status:** QUEUED
- **note:** whose are the two unknown keys
- plan line 536

### row 160 · Wave B1 · #615 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #615
- **status:** QUEUED
- **note:** the reviewer identity must not read the secrets file
- plan line 537

### row 160a · Wave B1 · `#1013` — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** Scan commits for secrets
- **status:** QUEUED
- **note:** security, after `#615`: real (almost certainly expired) Replit-era JWTs sit in committed chat-transcript files and nothing scans commits for secrets - build after B-CREDENTIALS-PRIVATE-REPO OBJ-3 as a separate always-run workflow, before row 193 (the live Kraken key). Placed 2026-09-29 by CC-B; Infra confirmed it takes the row (2026-09-29)
- plan line 538

### row 161 · Wave B1 · — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** Coltrane parity: a privacy check like Langston's
- **status:** QUEUED
- **note:** before the Coltrane trial: a privacy check like Langston's
- plan line 539

### row 162 · Wave B1 · #681 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #681
- **status:** QUEUED
- **note:** a deploy must not outrun CI
- plan line 540

### row 163 · Wave B1 · #168 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #168
- **status:** QUEUED
- **note:** with #681: CI catches a build that crashes on boot
- plan line 541

### row 164 · Wave B1 · P19-B12 · Infra Claude · PM-chain: no
- **item:** P19-B12
- **status:** QUEUED
- **note:** the deploy tool's own executable comes from the reviewed code · carries `#1004` and `#652` · ➕ **stale invariant cite** (Langston §13 disp 2, 2026-10-07, from row 4a2's Step 2): `scripts/dt-deploy.sh:221` (and the installed `/usr/local/bin/dt-deploy`, byte-identical) cites `SYSTEM_MANUAL:12734` for the migrate-between-build-and-restart invariant; it now sits at `:13234` · ➕ **mirror-has-no-comparator** (Langston §13 disp 2, 2026-09-30, `#1022`): the repo mirror `deploy/nginx.conf` has nothing comparing it to the live nginx file — a sha in a header is a claim about a moment, not a check; same class as `#1004`
- plan line 542

### row 164a · Wave B1 · B-ROLLBACK-LEDGER-CLEAR (`#1129`) · CC-B (New Claude) · PM-chain: no
- **item:** Every rollback file clears its own migration-ledger row
- **status:** QUEUED
- **note:** rollback safety, after 164: 88 of 98 rollback files leave `_migrations` saying "applied", so a rollback then redeploy silently skips the migration. A CI check so the class cannot regrow, a backfill for rollbacks that can still be run, and the rule written into the deploy step. Placed 2026-09-30
- plan line 543

### row 166 · Wave B2 · #692 — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: no
- **item:** #692
- **status:** QUEUED
- **note:** operator alert: no new trade has opened for a set time because the allowance is full, with manual close / prompt-exit options
- plan line 550

### row 166b · Wave B2 · B-XSTOCK-WEEKEND-POSTURE (`#531`, folding `#583`(a)) · CC-B (New Claude); read-only evidence collector CC-INFRA · PM-chain: no
- **item:** xStock weekend posture: stop opening new positions before a scheduled closure
- **status:** QUEUED — evidence leg due after 2026-11-13 close (KD-74)
- **note:** risk control before live, after 166a (same price-skip family): new xStock trades can open hours before the 48 h Friday-to-Sunday closure and sit through it with an inoperative stop. **KD-74 evidence-first amendment:** NEW keeps technical/policy ownership; INFRA performs the bounded read so NEW's price-feed and entry-gate work are not displaced. Immediately after the Nov. 13 close, count open xStock, crypto and unused slots; identify qualified crypto attempts refused specifically for full capacity; compare prior weekends and how long xStock holds persisted; hand the result to NEW. Distinguish capacity blocks from all other refusal reasons. The read decides whether the proposed posture is addressing a recurring measured problem; it authorizes no close, cutoff or live-policy change. The crew-locked fix (`RUNNING_ISSUES` `#531` ADDENDUM-3, posture consensus locked 2026-07-20, Kyle-delegated): a calendar entry cutoff before a scheduled closure, a fire counter, and a defined state for unscheduled halts; it extends the SQE's `xstock_weekend_closure` check. Coordinate with row 165 (`#526`) and row 188 (19-9 halts). Placed 2026-09-29; KD-74 slot-check `1-system-manual/pm/slot-checks/20261113T075521Z_CC-INFRA_collect-the-read-only-weekend-xstock-cap.md`; comparison records `20261113T075125Z_CC-B...`, `20261113T075533Z_CC-C...`, `20261113T075538Z_CC-A...`
- plan line 552

### row 166b1 · Wave B2 · B-XSTOCK-HOLIDAY-CALENDAR (`#392`, KD-122) · CC-B (New Claude) · PM-chain: no
- **item:** xStock holiday calendar: use the weekend shutdown and reopening procedure for confirmed market closures in VTS, paper and live
- **status:** QUEUED — Wave B2, after 166b
- **note:** Kyle 2026-11-26 (KD-122). Use the applicable underlying exchange and execution venue schedules for the xStocks DawnTrader supports. Cover full and observed market holidays, shortened sessions and exact reopening times. The owner verifies instrument and venue exceptions against the actual venue and feed. Apply the existing weekend closed-market behavior to affected xStocks in VTS, paper and live, including open positions, working orders and expected-closure alerts. Preserve genuine outage alerts and evidence. Apply row 166b’s governed pre-close posture and prove the calendar on ordinary open sessions as well as full and shortened closures. ANALYST verifies VTS coverage, OLD coordinates row 183’s live integration and INFRA supports operational scheduling as needed. Complete the applicable three-mode checks before live xStock enablement.
- plan line 553

### row 167 · Wave B2 · #634 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #634
- **status:** QUEUED
- **note:** the kill switch must not fail open
- plan line 554

### row 168 · Wave B2 · #632 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #632
- **status:** QUEUED
- **note:** the daily-loss count survives a restart
- plan line 555

### row 169 · Wave B2 · B-KILLSWITCH-DENOMINATOR · CC-A (Old Claude) · PM-chain: no
- **item:** B-KILLSWITCH-DENOMINATOR
- **status:** QUEUED
- **note:** the kill switch's remaining legs + `#303` (W41 triage)
- plan line 556

### row 170 · Wave B2 · B-TOTAL-DRAWDOWN-WARNING · CC-A (Old Claude) · PM-chain: no
- **item:** B-TOTAL-DRAWDOWN-WARNING
- **status:** QUEUED
- **note:** a mark-to-market drawdown warning + `#323` (W41 triage)
- plan line 557

### row 171 · Wave B2 · #519 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #519
- **status:** QUEUED
- **note:** the daily-loss trip fails loud
- plan line 558

### row 172 · Wave B2 · B-TEC-PRIME-BOOT-RACE (`#1053`) · CC-B (New Claude) · PM-chain: no
- **item:** B-TEC-PRIME-BOOT-RACE
- **status:** QUEUED — placed on the CC-B list as item 2b, after the pool fix (row 9j, item 2a) (KD-82, Kyle 2026-11-15, moved from Infra Claude; position amended Kyle 2026-11-16)
- **note:** restarts: the exit loop throws for a tick on open positions; folds CC-C's `3n.c` boot half
- plan line 559

### row 174 · Wave B2 · #619 — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** #619
- **status:** QUEUED
- **note:** a restore from backup lacks seeded config
- plan line 561

### row 175 · Wave B2 · B-DASHBOARD-AUTH-RACE · Infra Claude · PM-chain: no
- **item:** B-DASHBOARD-AUTH-RACE
- **status:** QUEUED
- **note:** the portfolio card never recovers from a 401 · 2026-10-04: the portfolio card itself is fixed by hotfix `B-DASHBOARD-STATS-BLANK` (CC-B; not a race — a bare fetch with no token, `#903`) — deployed with deploy B, verified and CLOSED 2026-10-07 (`Batch Completion/B_DASHBOARD_STATS_BLANK_COMPLETION_REPORT.md`); this row keeps the rest of the class: the other bare fetches to token-gated routes
- plan line 562

### row 176 · Wave B2 · #296 — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: no
- **item:** #296
- **status:** QUEUED
- **note:** one rate-limited path for placing and cancelling orders
- plan line 563

### row 177 · Wave B3 · #517 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #517
- **status:** QUEUED
- **note:** FIRST in B3 (OLD Claude condition 1): the live trade tables - open positions carry NO mode marker today (the `activeOpenPositions` no-mode-column note in `hardResetActiveEngineTables` (`server/storage.ts`)), so this lands BEFORE the program split
- plan line 569

### row 178 · Wave B3 · — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** Resize the staging server one step up before live
- **status:** QUEUED
- **note:** before the split (Infra condition): one server size up, a second program needs the memory
- plan line 570

### row 179 · Wave B3 · B-LIVE-PROCESS-SPLIT · CC-A (Old Claude) · PM-chain: no
- **item:** Live mode runs as its own program on the same server
- **status:** QUEUED
- **note:** after #517 and B-SCHEDULER-FIRST-TICK: live as its own program on the same server - startup made mode-aware (index.ts starts every job unconditionally), Kraken's request budget shared across both programs on one address, archivers and scans run in exactly one program; shapes how row 183 builds live + KD-40 (2026-11-05): exit gate includes the paper+live co-run acceptance with two-way isolation tests and the four shared slots not yet keyed by mode
- plan line 571

### row 179b · Wave B3 · B-DRIFT-HOLD-AWARE (`#1091`) · CC-A (Old Claude) · PM-chain: no
- **item:** The deploy-drift line learns a sanctioned hold, per program
- **status:** QUEUED
- **note:** with B-LIVE-PROCESS-SPLIT: live takes new code on a schedule Kyle sets, so a deliberate lag becomes the NORMAL state of the live program. Today a written hold still escalates rungs 2-4 indefinitely (all open since 09-23/25 under the hold recorded in `GOVERNANCE_EXCEPTIONS.md` - the `deploy-hold` row (B-XSTOCK-FEE-CONTRACT, 2026-09-29T15:10:00Z) and the B-PRICE-SIDE-BY-JOB `open` re-justification rows of 2026-09-26/28), so a real miss would be indistinguishable from the hold. The line must read a hold with an expiry, per program, stay quiet until it expires, and fire again after. · ➕ 2026-09-30 (Langston, alert `9acca871`; §9.4 disposition 2): paginate the deploy-drift compare so the runtime-path gate stops reading UNDECIDABLE at the 300-file cap (`#1008`'s truncation guard is working; the cap itself is the residual) · second instance 2026-10-07: the `#1154` hold's expiry is machine-readable in its `GOVERNANCE_EXCEPTIONS` row — the input to read
- plan line 572

### row 180 · Wave B3 · roadmap 21-3c — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 21-3c (NEW, KYLE-RULED 2026-08-21 — RUNNING_ISSUES #734): the engi
- **status:** QUEUED
- **note:** the engine-start health gate refuses live
- plan line 573

### row 181 · Wave B3 · roadmap 21-3d — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 21-3d (NEW, KYLE-DIRECTED 2026-08-21 — B-BALANCE-TRUTH Step G / B-
- **status:** QUEUED
- **note:** reset functions must not delete both modes' data + `#435` (W41 triage)
- plan line 574

### row 182 · Wave B3 · roadmap 19-10 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 19-10 #139 vts-runner throwing resolveAssetClass call sites 10+ pr
- **status:** QUEUED
- **note:** throwing asset-class lookups on the live path
- plan line 575

### row 183 · Wave B3 · roadmap 21.1 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 21.1 Live Mode Engine — - Create Live Mode trading engine based o
- **status:** QUEUED
- **note:** build live on the paper engine (Option A) · ➕ Kyle 2026-09-30: live trade SIZING moves from the risk rule (the old live engine's flat $100 ÷ stop distance) to the paper formula (balance × max exposure × max position %) — done as part of the live-mode rework, not before it + KD-40 (2026-11-05): ONE manual close for paper and live, mode chosen at the request boundary, single close chain, no second writer · **KD-122: carry Wave B2 row 166b1’s xStock holiday and weekend closure behavior into the live runtime and verify it before live xStock enablement.**
- plan line 576

### row 183a · Wave B3 · B-MAKER-CANCEL-ON-DROP (`#1103`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Cancel the venue order when an unfilled maker is dropped
- **status:** QUEUED
- **note:** after row 183, with row 176 (#296): in live mode a dropped resting buy must be cancelled at Kraken, or it can fill into a position nothing tracks (paper has no resting order)
- plan line 577

### row 183b · Wave B3 · B-LOSS-WINDOW-OPERATOR-CLOSES (`#1154`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Keep operator closes (the paper reset's 'reset') out of the kill switch's daily loss count by their label, not only by the session start
- **status:** STEP 7 OPEN — base fix deployed. Coltrane approved the proof contract with riders (pushed record `443eca9c8`). Capture implementation, staging proof and Stage 5 reset are held.
- **note:** after row 183a (Langston 2026-10-06, from the reset's Step 4); every window aggregate moves together (`storage.ts:3311-3318`) or diverges with a stated reason; interim: no restart or deploy within 24 h after the reset
- plan line 578

### row 183b1 · Wave B3 · B-KILLSWITCH-REANCHOR-WINDOW (`#1171`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** The kill switch's loss window must notice a balance re-anchor that comes with no closes: the paper safety-net re-anchor (`reanchorToLive('paper','auto_divergence')`, evaluated at every paper open) can cut the balance with zero closes — it fired once, 2026-08-12, $2,250.00 → $824.11 (−63.4%) — leaving 24 h of losses that accrued against the old balance divided by the new one (trips early; restrictive, not urgent)
- **status:** QUEUED
- **note:** after row 183b (Langston 2026-10-07, from 183b's Step 1; he named 183c, which was already B-SIZING-SLIP-DETECTOR, so 183b1). Making the window anchor-event-aware is architecture
- plan line 579

### row 183b2 · Wave B3 · B-CLOSE-REASON-TYPED-WRITER (`#1172`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** A trade's close reason is free text a caller can set (`routes.ts:12660`, from the request body) while trade analytics read it as a fixed label (`routes.ts:13014`) — the writer must take a closed set
- **status:** QUEUED
- **note:** after row 183b1 (Langston 2026-10-07, from 183b's Step 2 C3)
- plan line 580

### row 183b3 · Wave B3 · B-RESET-POSITIONS-MODE-FENCE (`#1174`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Audit and fence the Clear Data, Clear Trades and C14 validation-start position deletes so paper cleanup preserves live mode rows. The open-positions table now has a mode. #961 owns Reset and Start New.
- **status:** QUEUED
- **note:** after row 183b2 (Langston 2026-10-07; scope clarified by Coltrane #961 Step 2 `0ade6d315`, 2026-11-26)
- plan line 581

### row 183c · Wave B3 · B-SIZING-SLIP-DETECTOR (`#1155`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Notice a mistyped max position % (e.g. 0.5 for 5) in paper and live — nothing does since the size alert was removed
- **status:** QUEUED
- **note:** after row 183b (Langston 2026-10-06); keyed to slots or a sudden change in the %, not a dollar band; must exist before live (a live slip has never had a detector)
- plan line 582

### row 184 · Wave B3 · #322 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #322
- **status:** QUEUED
- **note:** test-in-paper / bypass-in-live switches + KD-40 (2026-11-05): expand #322 into a versioned promote-and-rollback contract (paper-tested functionality to live)
- plan line 583

### row 185 · Wave B3 · P19-B6.10 · CC-A (Old Claude) · PM-chain: no
- **item:** P19-B6.10 retire the old per-mode guardrails table
- **status:** QUEUED
- **note:** one source of guardrail values · + item `#633` (W41 homing, CC-C 2026-10-06)
- plan line 584

### row 186 · Wave B3 · roadmap 21-3a — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 21-3a (NEW, P19-B6.8a 2026-06-30 — RUNNING_ISSUES #401): add the "
- **status:** QUEUED
- **note:** after P19-B6.10: the Live Guardrails tab · + `#667` (W42 homing, CC-A 2026-10-16)
- plan line 585

### row 187 · Wave B3 · roadmap 21.3 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 21.3 Live Mode Guardrails — - 21-3a (NEW, P19-B6.8a 2026-06-30 —
- **status:** QUEUED
- **note:** the live guardrails umbrella
- plan line 586

### row 188 · Wave B3 · roadmap 19-9 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 19-9 B79.x failure-mode taxonomy — entry-side gap LULD halts / ci
- **status:** QUEUED
- **note:** entry-side failure modes (halts, splits, earnings)
- plan line 587

### row 189 · Wave B3 · — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-11a refuse a position larger than the visible book
- **status:** QUEUED
- **note:** refuse a position larger than the visible book · ➕ **its xStock leg is FOLDED into row 2 increment 2** (Langston 2026-10-09: top-of-book size is the honest test at our notional); the body, and the crypto/live-era depth question, stay with CC-A
- plan line 588

### row 189a · Wave B3 · B-XSTOCK-BOOK-LADDER (`#949`, decision D3 of `PRICING_DECISIONS_2026-09-11.md`, never built) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Subscribe the xStock 20-level order book when our trade size outgrows top-of-book
- **status:** QUEUED — TRIGGER, not a date
- **note:** Langston 2026-10-09: at our size a 20-level book would make the gate MORE permissive. Revisit when our p95 xStock notional reaches the traded population's p01 top-of-book bid notional (~$1,560 measured 2026-10-09; p95 notional then $271.32); re-measure at the time
- plan line 589

### row 190 · Wave B3 · — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** Protect live positions if our server dies
- **status:** QUEUED
- **note:** decide how live positions are protected if the server dies ⭐ Kyle picks; CC-A + Langston propose.
- plan line 590

### row 191 · Wave B3 · B-VENUE-RESTING-EXITS · CC-A (Old Claude) · PM-chain: no
- **item:** B-VENUE-RESTING-EXITS
- **status:** QUEUED
- **note:** after row 190: build that protection + `#410` (W41 triage)
- plan line 591

### row 192 · Wave B3 · B-KRAKEN-FEE-WATCH · CC-C (Analyst Claude) · PM-chain: no
- **item:** B-KRAKEN-FEE-WATCH
- **status:** QUEUED
- **note:** notice when the exchange changes fees · carries `#1011`
- plan line 592

### row 193 · Wave B4 · — batch named at Step 1 · Infra Claude · PM-chain: no
- **item:** Provision the live Kraken API key
- **status:** QUEUED
- **note:** the live key: trade-only, no withdrawals, locked to the server ⭐ Kyle creates the key on Kraken; Infra sets it up.
- plan line 598

### row 194 · Wave B4 · — batch named at Step 1 · CC-C (Analyst Claude) · PM-chain: no
- **item:** Confirm the live fee schedule
- **status:** QUEUED
- **note:** after row 193: confirm live fees
- plan line 599

### row 195 · Wave B4 · — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** Day-one live money settings
- **status:** QUEUED
- **note:** after row 155 (run during A5): Kyle sets the live money settings ⭐ Kyle sets the numbers; CC-A brings the evidence.
- plan line 600

### row 196 · Wave B4 · roadmap 21-3b — batch named at Step 1 · CC-C (Analyst Claude) + Langston · PM-chain: no
- **item:** 21-3b (NEW, P19-B6.9 2026-06-30 — RUNNING_ISSUES #398/#396): calib
- **status:** QUEUED
- **note:** the feed-reliability threshold (Analyst + Langston) · + `#1041` (the parity gate and health snapshot average a timing buffer nothing has written since 2026-06-16) - build the gate's inputs before its threshold is set; struck from P19-B12 - homed 2026-09-29 by CC-B
- plan line 601

### row 196a · Wave B4 · B-XSTOCK-ATR-RECORD · CC-C (Analyst Claude) · PM-chain: no
- **item:** B-XSTOCK-ATR-RECORD
- **status:** QUEUED
- **note:** the xStock path computes ATR (the volatility measure) and stamps it on the VTS open trade, but drops it before the paper position is saved (xStock 0 of 7 carry it, crypto 5 of 5); a bug investigation first; trading decisions unaffected, the calibration record is. **Kyle 2026-11-20 (KD-105, option A): the END of ANALYST's queue, after row 196 (ANALYST's last plan row) and before the go-live rows**
- plan line 602

### row 197 · Wave B4 · roadmap 21.2 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 21.2 Paper-to-Live Transition Testing — - Run parallel paper+live
- **status:** QUEUED
- **note:** paper-to-live testing at small size + `#321` (W41 triage)
- plan line 603

### row 197a · Wave B4 · B-TOKEN-WATCH-AUTH (`#1228`) · Infra Claude · PM-chain: no
- **item:** The token-watch summary on staging answers without a login, though its code says it is behind one: put the login check on that one route, with a no-login control (`#1228`)
- **status:** QUEUED
- **note:** slotted by Kyle 2026-10-20 at the end of the sprint, before the go-live switch; it exposes only counts of tracked token launches
- plan line 604

### row 101r · Wave B4 · #522 — batch named at Step 1 · CC-A (Old Claude) + Langston · PM-chain: no
- **item:** #522 re-confirmation (KD-22)
- **status:** QUEUED
- **note:** KD-22: a short re-confirmation scoped to the diff since row 101m, not a re-run of it; before row 198 (the go-live switch)
- plan line 605

### row 198 · Wave B4 · roadmap 19-17b — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 19-17b ITEM-4 step 3 standing note (2026-06-10): Phase-21 go-live M
- **status:** QUEUED
- **note:** LAST: the go-live switch ⭐ Kyle approves the switch.
- plan line 606


## 3. Open pre-sprint items with no sprint row (20 items)

### pre-sprint line 18 · B-XSTOCK-BAR-AVAILABILITY · CC-C (Analyst Claude) · stage 00 — data truth first (Kyle 2026-11-04, KD-2)
- **issue:** #707 · **agreed:** Kyle 2026-10-07
- **status:** 🟨 IN OBSERVATION — Step 10 complete 2026-11-24; live aggregate `e3a96a8126f0`; report `Batch Completion/B_XSTOCK_BAR_AVAILABILITY_PROGRESS_REPORT.md`
- **waiting:** data — R2prime starts 2026-11-30T01:00Z; final gate 2026-12-09T01:10Z; first due stored grade 2026-12-10T00:15Z, then evidence decision + Step 11; nonblocking

### pre-sprint line 23 · B-DB-SIZE-RELIEF (KD-32 A1 then A2: signal_eval_archive hot window 30 -> 15 days, ~20 GB freed for good; then six monthly tables onto daily partitions at 2026-12-01 (scope r3; absorbs #688), removing their month-end step (17,494 MB measured on the October monthlies 2026-11-15; the two first named here, signal_eval_provenance + pair_scan_archive, are 12,577 MB of it); the one-minute bars' window is NOT here - Kyle decided it 2026-09-28 (365 -> 30) and it is row 6, Infra Claude's) · CC-A (Old Claude) · stage 00 — data truth first (Kyle 2026-11-04, KD-2)
- **issue:** c0a0b00d · **agreed:** Kyle 2026-11-06 (KD-60)
- **status:** 🟨 IN OBSERVATION 2026-11-15 — Steps 1-9 done; Langston Step 8 CONFIRMED 2026-11-15. Deployed `957b13fde` (2026-11-11), `84eeb168e` (2026-11-15). A1 live (hot 15 d), A2 now six tables at the 2026-12-01 cutover (absorbs #688), and the Drift Dashboard 30-day view fixed (labelled estimates, KD-80). Waits on the post-cutover sweep and the first month-end after it. Record: `Batch Completion/B_DB_SIZE_RELIEF_PROGRESS_REPORT.md`. *(Was: QUEUED — AGREED by Kyle 2026-11-06 (KD-60): after B-DB-POOL-GUARD increment 3 and B-CLOSE-WRITER-COSTS land, before the December monthly low; A1 jumps ahead of B-CLOSE
- **waiting:** CC-A (Old Claude)

### pre-sprint line 33 · B-ENTRY-GATE · CC-B (New Claude) · stage CC-B list
- **issue:** #1224 · **agreed:** Kyle 2026-10-20 (locked); questions decided 2026-11-04 (KD-10, KD-11)
- **status:** ⏳ STEP 10 COMPLETE — all three increments are live and verified; Coltrane independently confirmed increment C at corrected ref `65c5926e8`; the parent audit passed 263/263 affected tests and re-read all 10 live `entry_gate` rows. Step 11 remains open on historical P6/P8 and the December 1 P7 read. CC-B increment D is here under #1224, Step 5 complete. **KD-125:** use the registered prospective P6 whole-queue and P8 opportunity-to-durable-outcome checks for sign-off. Keep historical P6/P8 unproved and preserve P7, staging and dependency gates. Progress report: `Batch Completion/B_ENTRY_GATE_PRO
- **waiting:** Increment A: worse-side 25% window live; cheaper-side 40% floor and friction coverage `k=1` watch-only; paid-price net EV must be positive. Exact `ev_reject` drift event remains UNVERIFIED. Increment B: SQE `InvalidTarget`/`EntryWindow`/`NetEVMissing`, refresh re-pricing at the ask, promotion needs a priced pass, target gate before the queue write. Increment C: birth enforcement is live only for xStock; crypto remains shadowed; both classes use a 300 s promotion-price ceiling and the stale-plan limit remains off.

### pre-sprint line 37 · B-DB-UNREACHABLE-POSTURE: what the engine may do on settings and positions it cannot check while the database is down; Step 1 is an options paper for Kyle, including whether live stops rest at the venue · CC-B (New Claude) · stage CC-B list
- **issue:** #1260 · **agreed:** Kyle 2026-11-16 (KD-94)
- **status:** QUEUED (pushes back item 3 unless run alongside)
- **waiting:** 2c

### pre-sprint line 38 · B-PRICE-FEED-COVERAGE · CC-B (New Claude) · stage CC-B list
- **issue:** #1222 · **agreed:** Kyle 2026-10-20 (locked)
- **status:** IN FLIGHT — increment 0 at Step 10 (governance landed 2026-11-22, change list r25): runtime `72e7f35f6` 2026-11-11, instrument `e7ef8413e`, denominator `84eeb168e`; Langston Step 8 PROCEED 2026-11-22; `cold_tick` arms unproved, ride increment 1. Parent at Step 2 → 3 (absorbs B-SQE-FEED-FANOUT)
- **waiting:** review — Coltrane's fresh read of the Step-2 Part 1

### pre-sprint line 43 · B-PAPER-EXIT-EPISODE-NOTIFY — one Discord notice for a paper xStock episode; retain each position's evidence and independent warning delivery · CC-B (New Claude) · stage CC-B gap work
- **issue:** #994 · **agreed:** Kyle 2026-11-26 incident follow-up; prerequisite placed by KD-123
- **status:** Step 2 approved at `167e37cef`; Step 3 requires verified #647(i)
- **waiting:** #647(i), row 3c1

### pre-sprint line 44 · B-PLAN-PRICE-BASIS · CC-B (New Claude) · stage CC-B list
- **issue:** #1223, #1221 · **agreed:** Kyle 2026-10-20 (locked)
- **status:** QUEUED (absorbs B-STRATEGY-INPUT-FIXES)
- **waiting:** nothing

### pre-sprint line 45 · B-BOOK-TRUST-FLEET-GUARD · CC-B (New Claude) · stage CC-B list
- **issue:** #1226 · **agreed:** Kyle 2026-10-20 (delegated slot)
- **status:** QUEUED
- **waiting:** nothing

### pre-sprint line 49 · B-VTS-REPLAY-GAPS: the nightly replay stops labelling ablation records "real trade rejected" while their VTS trade is still open, re-checks the rows already mislabelled, and counts the correlation records the median-gap rule skips · CC-A (Old Claude) · stage CC-A list
- **issue:** #1265, #1266 · **agreed:** Kyle via PM Claude 2026-11-22 (KD-114, binding under KD-92; Discord `1574135433917505748`)
- **status:** QUEUED — placed AFTER CC-A's current agreed list (items 1, 7, 9, 10, 13, plus KD-104's B-TICKER-OUTAGE-HOLD row 119a) and BEFORE CC-A's unlisted work
- **waiting:** nothing

### pre-sprint line 51 · B-COST-ENV-CAPTURE: a capture-only table recording broad market friction (fee, spread, slippage) over time per asset class, with units, paper/live mode, provenance and its own retention; no sizing, DSE or ranking consumer (replaces #1263 pack row 9's writer) · CC-C (Analyst Claude) · stage CC-C list
- **issue:** #1263 · **agreed:** Kyle via PM Claude 2026-12-01 (KD-142)
- **status:** QUEUED — right after the KD-121 saved VTS restart replay in the row-17 return order, before rows 124b/124c and B-XSTOCK-ATR-RECORD
- **waiting:** KD-121 replay

### pre-sprint line 71 · PAPER-RESET-3000 at $820 and a new dashboard epoch · CC-B (New Claude) · stage 5 — the reset, both halves
- **issue:**  · **agreed:** Kyle 2026-10-07
- **status:** QUEUED
- **waiting:** Kyle (it runs only by his deliberate decision)

### pre-sprint line 75 · B-MEASURE-GATE · CC-A (Old Claude) · stage 0 — clear the plates (CC-A)
- **issue:**  · **agreed:** Kyle 2026-09-28
- **status:** IN OBSERVATION — leg 2 built and CLOSED 2026-09-02 (report B_MEASURE_GATE_LEG2_COMPLETION_REPORT.md); the OBJ-4 window is open
- **waiting:** data — OBJ-4: at least 50 enumerated real fires, precision at least 20%, and at least one published-claim catch; ends with its adjudication by a session that did not write it (below 20% re-scope or delete; under 50 after one extension delete)

### pre-sprint line 95 · B-LANGSTON-TWO-WORKERS · Infra Claude · stage 0 — clear the plates (Infra Claude)
- **issue:** KD-44 · **agreed:** Kyle 2026-11-05 ("We can slot this in. Need to observe how well it works and if the quality of the reviews is impacted."; exception to KD-15)
- **status:** IN FLIGHT — Step 1 APPROVED 2026-11-06 (scope r2, `#1248`); Step 2 PROCEED 2026-11-06 (pre-audit r2a); Step 4 code review at `82c03b2c3` (Langston + Coltrane); installed; **Step 9 observation** — W ruling carried out (`46eea8ab9`, `11334d68b`, `17060963e`), daily reader re-minted each qualifying day, backstop alert `12875bf3` (Dec 12). Langston reviews two pieces of work at once (per-batch lanes, concurrency-safe memory and ledger writes, stop/drain/one-worker switches); consensus Infra + Langston + Coltrane, pack `1-system-manual/pm/decisions/2026-11-05_langston-review-capacity.md` §8; MUST i
- **waiting:** Infra Claude

### pre-sprint line 97 · B-TOKEN-WATCH-FOLLOWUP-MEMORY · Infra Claude · stage 0 — clear the plates (Infra Claude)
- **issue:** #1132 · **agreed:** Kyle 2026-11-04 (after the Langston size work)
- **status:** IN OBSERVATION — Step 9 of 11: the follow-up fix (P10) switched on 2026-11-15T15:12:41Z (record `ef5c6a3d3`); the follow-up was then shed by the credit budget from 2026-11-16 ~10:53Z (a defect found and fixed in B-TOKEN-WATCH-BIRTH-CAP, installed 2026-11-20T00:03:59Z, `cde88cc02`), so the first 48-hour read was withdrawn as a test (`779810cc4`); both reads are re-registered from that install (`92bd41510`): 48-hour read 2026-11-22T00:05Z (counts only if the follow-up observed in its window), 7-day read 2026-11-27T00:05Z — the 7-day read was re-registered once more and DONE 2026-12-02 (window de
- **waiting:** Infra Claude (after B-LANGSTON-CLAUDEMD-RESIDUAL)

### pre-sprint line 103 · B-CONVERSATION-INDEX — every crew conversation, as far back as we have files (including the ChatGPT stand-in chats), **plus the governance and historical documents and the commit messages (KD-102)**, archived, indexed and kept current, as the source every session uses for provenance reads; method per the Command Center/QMS index (keyword, passages, local meaning vectors kept only if a known-miss test set shows they help) · Infra Claude · stage 0 — clear the plates (Infra Claude)
- **issue:** #1238 · **agreed:** Kyle 2026-11-16 (KD-83 widened, KD-88: pre-sprint, after B-TOKEN-WATCH-FOLLOWUP-MEMORY's 48-hour read; after B-TOKEN-WATCH-BIRTH-CAP per KD-90); widened 2026-11-19 (KD-102)
- **status:** QUEUED — inputs gathered (`Langston Design Asks/B_CONVERSATION_INDEX_INPUTS.md`); Langston and Coltrane conversations wait on Kyle's yes, asked with the two cost figures; also carries `B-WORKFLOW-IMPROVE` OBJ-12's closing condition (`#1262`: when delivered, the Step-2 aids table calls the index delivered)
- **waiting:** Infra Claude

### pre-sprint line 104 · B-CREDENTIALS-PRIVATE-REPO · Infra Claude · stage 0 — clear the plates (Infra Claude)
- **issue:** #1023 · **agreed:** Kyle 2026-09-28
- **status:** IN FLIGHT — OBJ-1 closed 2026-10-13. `#1117` drift diagnostic verified 2026-11-10 ahead of OBJ-4 conversion. GB-8 independently verified 2026-11-26 and `#463` closed. OBJ-2, OBJ-3, remaining OBJ-4 readers and the OBJ-6 private-repo flip remain open
- **waiting:** Infra Claude (after B-LANGSTON-CLAUDEMD-RESIDUAL)

### pre-sprint line 111 · B-AGENT-INVOKE-FAILURE-NOTICE · Infra Claude · stage 0 — clear the plates (Infra Claude)
- **issue:** #1198, #1206 · **agreed:** Langston 2026-10-16 (placed before Kyle's 10-19 rule)
- **status:** IN FLIGHT — Step 3 (scope r2a `c1387cae8`; pre-audit + plan r1d COMPLETE `e5182de1a`, Langston; `Scope Files/B_AGENT_INVOKE_FAILURE_NOTICE_PRE_AUDIT.md`). AGREED by Kyle 2026-11-06 (KD-50): before live, next after Infra's in-flight work; includes the bridge-error silent branch (61 rows since 06-22) and the enqueue row (folded 2026-11-06, was B-LANGSTON-ENQUEUE-ROW)
- **waiting:** Kyle

### pre-sprint line 118 · R-KRAKEN-OPENING-RANGE — backtest, passive observation and read-only DawnTrader staging page · Infra Claude · stage 0 — clear the plates (Infra Claude)
- **issue:** — · **agreed:** Kyle KD-130, KD-132, KD-133, KD-134, KD-135, KD-137
- **status:** IN FLIGHT — Step 2. Use DawnTrader staging's existing Hetzner host and current Kraken recording path, with zero additional venue requests. Target the Nov 30 U.S. open from existing records and document source coverage, gaps and first verified session. Preserve warm history, exact spot/perpetual identities and the vetted index comparisons. Record a dated month-long readout.
- **waiting:** INFRA with Coltrane review and OLD staging coordination. Preserve approved Token Watch and protected windows. The page follows reviewed publication.

### pre-sprint line 119 · B-BIRTHCAP-OFF-GUARD — when the token vendor keeps delivering after a confirmed OFF: re-send and escalate, page on a never-quiet OFF window, disable the key's webhooks, replan on actual spend, keep leak days out of launch-rate averages · Infra Claude · stage 0 — clear the plates (Infra Claude)
- **issue:** — · **agreed:** Kyle KD-141 2026-12-01
- **status:** QUEUED — next new INFRA batch, after 19a has started; design from B-TOKEN-WATCH-BIRTH-CAP §9i (`cf59d886f`)
- **waiting:** Opening Range 19a start

### pre-sprint line 121 · B-TOKEN-ECONOMY — slow the weekly Claude allowance burn: cap each session's live conversation (compact at ~250k tokens, canary first), slim the always-loaded rules file with a tested byte cap, quieter alert injection and nags, helper agents on cheaper models; designed for both Claude and Codex sessions · PM Claude · stage 0 — clear the plates (PM Claude)
- **issue:**  · **agreed:** Kyle 2026-11-19 (KD-103)
- **status:** IN OBSERVATION — Steps 1-10 done (Step 4 PROCEED, Step 8 PASS with conditions, Langston 2026-11-19); waits on OBJ-2 crew rollout (crew resume), OBJ-3 Codex canary (next Codex session) and the P6 switch (>=50 verified deltas); record `Claude Comms and Packages/Batch Completion/B_TOKEN_ECONOMY_PROGRESS_REPORT.md`
- **waiting:** PM Claude


## 4. Calibration itself: Waves A4 and A5 (all rows, the target) (45 items)

### row 125 · Wave A4 · — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** Accumulation gate between the clean learning-record restart and tuning
- **status:** QUEUED
- **note:** FIRST in A4 (Langston F4, conditions 2-3, clock ruling 2026-09-28): closes per cell only when the floor is MET or the cell is PUBLISHED UNDERPOWERED - naming a floor never closes it. Counts from row 100. POPULATIONS, named per item: ACTIVE = closed_trades paper (12.1/day all-time, 8.3 last 30 days, 7.4 last 7 on 2026-09-28 - use the current rate); VTS = vts_open_trades closed (~1,060/day); REJECTED = the VTS-tagged refused signals simulated to close. THE DISTRIBUTION BINDS, NOT THE START DATE: at a floor of 30 on the active lane, 8 of 38 strategy x class cells get there inside 90 days and 30 do not at any start date (21 have never traded) - Step 1 must state what happens to a permanently underpowered cell; #644 (exploration subsidy) is one of the answers and its position is re-argued there. FIELDS: an item that needs a field captured in A3 counts only rows carrying it - it prints n_total and n_with_field and closes on n_with_field; rows missing the field are excluded, never defaulted (#546)
- plan line 477

### row 126 · Wave A4 · #914 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #914
- **status:** QUEUED
- **note:** costs: the per-leg cost term - after row 125; cell = per class x fee side; population = ACTIVE + VTS; a cell below the floor is published UNDERPOWERED, never fitted · **Kyle 2026-11-04 (KD-18): slot kept; first confirm with the exit-pricing owner what the VTS now books (crypto has booked the bid since 8a-P3; xStock waits on 8a-P4c), so this measures real slippage rather than assuming it**
- plan line 478

### row 127 · Wave A4 · roadmap 25-18 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-18 friction_safety_buffer per-class evaluation (reorg-B2 delibe
- **status:** QUEUED
- **note:** costs: the per-class safety margin - after row 125; cell = per class (2 cells); population = ACTIVE + VTS; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 479

### row 128 · Wave A4 · #645 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #645
- **status:** QUEUED
- **note:** costs: a crypto-era net-EV floor applied to xStocks - after row 125; cell = per class (2 cells); population = ACTIVE; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 480

### row 129 · Wave A4 · roadmap 25-17 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** 25-17 TARGET-GEOMETRY CALIBRATION — ALL 19 CANONICAL STRATEGIES, B
- **status:** QUEUED
- **note:** after B-EXCURSION-RECORD: target geometry for all strategies - after row 125; cell = strategy x class; population = VTS (excursion record); a cell below the floor is published UNDERPOWERED, never fitted · **KD-73 (2026-11-12): `R-SBT-XSTOCK-PUBLISHED-BASELINE` is a named prerequisite for the SBT xStock cell.** NEW owns mechanism/current-setting provenance and plan integration; ANALYST owns the reputable published-practice and empirical comparison; Coltrane reviews transferability. Research may begin without displacing the earlier open-trade, faulty-close, KD-2 data-truth and accumulation-gate work, but its verdict cannot close before the registered clean post-entry-gate SBT window ends or returns insufficient evidence. It preserves KD-57/O3 and every live setting; O3's four other candidates do not wait on it. **2026-11-30 KD-73-P3:** Coltrane reviewed `24fd22926` and found insufficient evidence for a numeric SBT xStock starting range. The [Target Geometry Study Plan](../Claude%20Comms%20and%20Packages/Scope%20Files/TARGET_GEOMETRY_STUDY_PLAN.md#kd-73-p3--transferability-ruling-2026-11-30) records the separate paper result and the fresh matched evidence required at Phase 25.
- plan line 481

### row 130 · Wave A4 · roadmap 25-17b — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** 25-17b CRYPTO reach_atr_max DECISION — the reachability-ceiling que
- **status:** QUEUED
- **note:** geometry: crypto reach ceilings - after row 125; cell = strategy x class, crypto; population = VTS (excursion record); a cell below the floor is published UNDERPOWERED, never fitted · + item `#696` (W41 homing, CC-C 2026-10-06)
- plan line 482

### row 131 · Wave A4 · roadmap 25-20 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** 25-20 Per-strategy × per-class minRR (reward-vs-risk floor) RECALI
- **status:** QUEUED
- **note:** geometry: per-strategy minimum reward-to-risk - after row 125; cell = strategy x class; population = ACTIVE + REJECTED; a cell below the floor is published UNDERPOWERED, never fitted · + `#372` (per-strategy minRR calibration; its baseline set shipped as reorg-B2.3) · **KD-73:** action on strong_bull_trend's xStock `min_rr` requires `R-SBT-XSTOCK-PUBLISHED-BASELINE` and Coltrane's transferability review. **2026-11-30 KD-73-P3:** the review found insufficient evidence for a numeric floor. Carry the [Target Geometry Study Plan ruling](../Claude%20Comms%20and%20Packages/Scope%20Files/TARGET_GEOMETRY_STUDY_PLAN.md#kd-73-p3--transferability-ruling-2026-11-30) into Phase 25 and require a fresh registered comparison before adopting any floor candidate.
- plan line 483

### row 132 · Wave A4 · B-TARGET-MULTIPLE-VS-HORIZON · CC-B (New Claude) · PM-chain: no
- **item:** B-TARGET-MULTIPLE-VS-HORIZON
- **status:** QUEUED
- **note:** geometry: move targets that sit too far - after row 125; cell = strategy x class; population = VTS (excursion record); a cell below the floor is published UNDERPOWERED, never fitted · Kyle 2026-10-06: the calibration must find the right COMBINATION — target distance, reward/risk floors, reach ceilings and the hold time they imply — for the real balance (~$820), the position size and slot count, and the fees; the reach batch cut losses but slowed every strategy, not only strong_bull_trend (`Langston Design Asks/B-PAPER-JAM_reach_impact_analysis.md`)
- plan line 484

### row 133 · Wave A4 · roadmap 25-26 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** 25-26 Trade HOLD-TIME / timeframe study — do slower (multi-day) tr
- **status:** QUEUED
- **note:** geometry: do slower trades clear the fee wall - after row 125; cell = hold-time bucket x class; population = ACTIVE + VTS; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 485

### row 133a · Wave A4 · B-BLUECHIP-TRADEABILITY (`#1149`) · CC-B (New Claude) · PM-chain: no
- **item:** Why the large coins (BTC, ETH, SOL …) almost never pass the profit check, though they move plenty
- **status:** QUEUED
- **note:** Kyle directed 2026-10-02: after row 133 (hold time is one candidate answer); BTC passed the SQE profit check 3 of 11,573 times since 09-02 vs 20 % for all crypto, 0 paper trades ever; ETH/SOL the same pattern. Cell = coin × strategy × class; population = paper SQE evaluations + the VTS outcomes these coins already have. Placed 2026-10-02
- plan line 486

### row 134 · Wave A4 · B-EXIT-MAKER-VS-TAKER-REVIEW · CC-B (New Claude) · PM-chain: no
- **item:** B-EXIT-MAKER-VS-TAKER-REVIEW
- **status:** QUEUED
- **note:** geometry: maker exits profitable, taker target exits negative - after row 125; cell = exit reason x fee side x class; population = ACTIVE; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 487

### row 134a · Wave A4 · #1124 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** Should shadow-trade outcomes carry trading costs? Today the shadow sink's net profit is gross — and (item added 2026-10-17, row 59g §13) its `promoted_trade_id` is never filled, so no pairing links to the trade it became
- **status:** QUEUED
- **note:** after row 134 and BEFORE row 135 (ranking first), which is JUDGED by reading this sink — settled first, or #221 is graded on gross profit (CC-B's ordering, 2026-09-30): the shadow lane books zero friction (reorg-B4, no stated reason), so an arm that picks wider-spread names is flattered. A decision (rule-24 outcome 2), not a bug — whether shadow outcomes carry friction, and under which rule. The decision also CORRECTS reorg-B4's docblock ("identical to the real cascade"), which is untrue while the shadow books zero friction and will mislead the next reader (Langston, 2026-09-30). Owner CC-B, confirmed 2026-09-30 + `#388` + `#389` (W41 triage)
- plan line 488

### row 135 · Wave A4 · #221 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** #221
- **status:** QUEUED
- **note:** ranking first (Langston F6): rank the queue, then ask who is missing from it. NO gate clause, reason: a ranking-rule change, code-only, reads no accumulated per-cell data - if its Step 1 finds it fits weights on data, it takes the gate clause then
- plan line 489

### row 135a · Wave A4 · plan row 2b (~~B-CROWDING-CRITERION-OBJECT~~, `#1095`) · CC-B (New Claude) · PM-chain: no
- **item:** ~~moved to row 2b, 2026-10-05~~
- **status:** MOVED
- **note:** moved ahead of row 132 to row 2b and widened to throughput (Langston 2026-10-05, the paper jam)
- plan line 490

### row 135b · Wave A4 · B-CONCENTRATION-SCORE-UNITS · CC-C (Analyst Claude) · PM-chain: no
- **item:** Rebuild the correlation-concentration score so it measures what it claims
- **status:** QUEUED
- **note:** after row 135a (Langston 2026-09-30, `B-SIZING-DEC-RESTORE` 2e J1b): the score mixes dollars with a 2.5 cap and is computed once at boot on an empty map, so it never fires — and would cut every boot-20 symbol to 0.25x if it did; the sizing shrink is REMOVED in 2e, the block (`isCorrelatedExposure`) stays and is gated to the boot-20, so its silence proves nothing. Carries the units, the never-cleared cache and that gating
- plan line 491

### row 136 · Wave A4 · #149 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** #149
- **status:** QUEUED
- **note:** with #221: per-class RTB refresh cadence calibration - after row 125; cell = per class (2 cells); population = ACTIVE; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 492

### row 137 · Wave A4 · B-FAMILY-POOL-REACHABILITY · CC-B (New Claude) · PM-chain: no
- **item:** B-FAMILY-POOL-REACHABILITY
- **status:** QUEUED
- **note:** before #648/#201/#529: can each strategy family reach the pool at all - after row 125; an ABSENCE diagnosis: publish UNREACHABLE (zero signals emitted in the signal-evaluation archive), NEVER-SELECTED (signals emitted, zero RTB promotions) or UNDERPOWERED (both non-zero, n below the floor) - never one verdict for all three · carries `#1052` (the `addFamilyPoolSurvivors` dead writer)
- plan line 493

### row 138 · Wave A4 · B-IDEAL-POOL-STARVATION · CC-B (New Claude) · PM-chain: no
- **item:** B-IDEAL-POOL-STARVATION
- **status:** QUEUED
- **note:** before #648/#201/#529: is the ideal pool starved (~4-5% of slots against a nominal 70%) - after row 125; an ABSENCE diagnosis: publish UNREACHABLE (zero signals emitted in the signal-evaluation archive), NEVER-SELECTED (signals emitted, zero RTB promotions) or UNDERPOWERED (both non-zero, n below the floor) - never one verdict for all three
- plan line 494

### row 138a · Wave A4 · B-PATTERN-SIZE-CAP-REVIEW (`#1115`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Decide whether pattern-list trades still need a smaller size
- **status:** DONE — decided (Kyle 2026-09-30: cap OFF; removed in B-SIZING-DEC-RESTORE 2e)
- **note:** SUPERSEDED: after row 138, on the clean data: the pattern-list size cap (6.67% of the budget, added 2026-03-17 for "higher uncertainty") does nothing at the reset's 5%; the evidence so far points both ways (VTS: pattern trades lose more and spread wider per unit of risk; paper: they do better), so it stays on and visible until tuning reads results by list on clean data. Kyle 2026-09-30
- plan line 495

### row 139 · Wave A4 · #648 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** #648
- **status:** QUEUED
- **note:** strategies: six never traded - after row 125; an ABSENCE diagnosis: publish UNREACHABLE (zero signals emitted in the signal-evaluation archive), NEVER-SELECTED (signals emitted, zero RTB promotions) or UNDERPOWERED (both non-zero, n below the floor) - never one verdict for all three · `#648` here is the 2026-07-28 entry (the six strategies that never trade); the 2026-08-01 `#648` (RTB promotions that fail to open, CC-C) reuses the number and is NOT placed by this row (`#1121`, row 1b2) · **Phase 25 crypto entry calibration (`#1070`, P3; after this row’s absence diagnosis):** (1) `breakout` — judge the pre-detector family-filter DI floor of 10. (2) `abcd_long` — judge the detector’s close above C-high by at least one ATR with same-bar volume confirmation. Apply row 125’s sample floor to each question. Below it, publish UNDERPOWERED. With sufficient evidence, record a retain, calibrate or retire decision for each. Evidence: `Batch Completion/B_SILENT_STRATEGY_CENSUS_COMPLETION_REPORT.md` §1.
- plan line 496

### row 140 · Wave A4 · #201 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** #201
- **status:** QUEUED
- **note:** strategies: range_trade starved - after row 125; an ABSENCE diagnosis: publish UNREACHABLE (zero signals emitted in the signal-evaluation archive), NEVER-SELECTED (signals emitted, zero RTB promotions) or UNDERPOWERED (both non-zero, n below the floor) - never one verdict for all three
- plan line 497

### row 141 · Wave A4 · #529 — batch named at Step 1 · CC-B (New Claude) · PM-chain: no
- **item:** #529
- **status:** QUEUED
- **note:** strategies: the strategy-weighting chain - after row 125; cell = strategy x class; population = ACTIVE; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 498

### row 141a · Wave A4 · B-CONFIDENCE-AUDIT (`#1244` waits on it; KD-30, KD-33) · CC-A (Old Claude) · PM-chain: no
- **item:** Audit the confidence score and design a trustworthy replacement (KD-30): provenance of the stored confidence (what writes it, whether paper and VTS store the same quantity), measure it per class, strategy and deploy-dated epoch against R-multiple, and answer the ordering question - must confidence be rebuilt (row 148a) before the confidence-modifier calibrations (rows 145-147)?
- **status:** QUEUED
- **note:** scores: the confidence audit - after row 125, the FIRST CC-A item of the Phase 25 calibration block, before row 142, because its answer can reorder rows 145-148a; design agreed with Langston and Coltrane, decided by Kyle; placed by PM Claude on Kyle's delegation 2026-11-05 (KD-33; slot check `1-system-manual/pm/slot-checks/20261105T112638Z_CC-A_confidence-score-audit-and-redesign-kd-3.md`)
- plan line 499

### row 141b · Wave A4 · B-PAPER-FACTOR-CAPTURE-REPAIR (KD-41) · CC-A (Old Claude) · PM-chain: no
- **item:** Repair paper factor capture (`#231`, `#1244`): a new admission-path signal writer (nothing writes the signal table today; its id is a UUID while the factor table's is an integer, type decided at Step 2), a signal identity distinct from the trade/close identity, then the writer, then replay, landing DARK; capture switch-on is the final objective, triggered by B-CONFIDENCE-AUDIT naming the consumer; a capture-schema version filtered at every named consumer with a fence test
- **status:** QUEUED
- **note:** scores: directly after row 141a, before row 142; group decision OLD + Langston + Coltrane (KD-34), placed with Kyle's yes 2026-11-05 (KD-41); `#231` and `#1244` close into it
- plan line 500

### row 142 · Wave A4 · roadmap 25-12 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-12 PHASE-24 xSTOCK CALIBRATION BLOCK (data-capture gap #206) —
- **status:** QUEUED
- **note:** xStock: entry-trigger sweep - after row 125; cell = xStock strategy (19 cells; 2 above 30 on 2026-09-28); population = ACTIVE + VTS; a cell below the floor is published UNDERPOWERED, never fitted + `#440` + `#442` (W41 triage)
- plan line 501

### row 143 · Wave A4 · roadmap 25-13 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-13 PHASE-24 xSTOCK CALIBRATION BLOCK (data-capture gap #206) —
- **status:** QUEUED
- **note:** xStock: geometry reconstruction - after row 125; cell = xStock strategy; population = VTS (excursion record); a cell below the floor is published UNDERPOWERED, never fitted
- plan line 502

### row 144 · Wave A4 · roadmap 25-14 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-14 PHASE-24 xSTOCK CALIBRATION BLOCK (data-capture gap #206) —
- **status:** QUEUED
- **note:** xStock: per-strategy entry re-fit - after row 125; cell = xStock strategy; population = ACTIVE + VTS; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 503

### row 144a · Wave A4 · `#399` (c) · CC-A (Old Claude) · PM-chain: no
- **item:** Close the xStock DBS-score gap (strong-trend xStock reaches the Net Expectancy kernel with no DBS score, so pWin floors at 0.40)
- **status:** QUEUED
- **note:** xStock: the missing DBS score - after row 144; ⛔ a HARD PREREQUISITE for xStock live (crude is fine for paper, not live) - must be DONE before row 198; first step re-measures whether the gap is still open. **2026-11-05 (Langston, measured): the premise is INVERTED — 0 of 902,078 xStock shadow-pool members ever pwin_floored; xStock takes the DI branch and sits on the 0.60 CEILING. Step 1 starts from that, before any code (`#399` note).** NO gate clause, reason: a data-capture fix, fits nothing + `#200` (W41 triage)
- plan line 504

### row 145 · Wave A4 · roadmap 25-2 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-2 §19.0.A Regime classifier confidence-chain calibration B-NEW
- **status:** QUEUED
- **note:** regimes: confidence-chain calibration - after row 125; cell = regime x class (5 x 2); population = ACTIVE + VTS; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 505

### row 146 · Wave A4 · roadmap 25-10 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-10 Crypto confidence-modifier calibration Kyle 2026-05-27 voice
- **status:** QUEUED
- **note:** regimes: crypto confidence modifiers - after row 125; cell = regime, crypto; population = ACTIVE + VTS; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 506

### row 147 · Wave A4 · roadmap 25-7 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-7 #94 B79.3 xStock equity-equivalent macro confidence modifier
- **status:** QUEUED
- **note:** regimes: xStock macro modifiers - after row 125; cell = regime, xStock; population = ACTIVE + VTS; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 507

### row 148 · Wave A4 · B-RETIRED-SCORE-REMOVAL (roadmap 16.7) · CC-A (Old Claude) · PM-chain: no
- **item:** B-RETIRED-SCORE-REMOVAL
- **status:** QUEUED
- **note:** scores: retire the retired scores. NO gate clause, reason: a code-only removal, reads no accumulated data · carries `#525` (the finalScore purge, same work; W40 census 2026-09-30) · carries `#591` limb (a) (stop writing the always-null shadow `final_score`; its home named this row since the W40 census, the row did not — Langston 2026-10-02); limb (b), the ML-calibration multiplier pinned to its floor, dies with roadmap 16.8 (Kyle: REMOVE) + `#211` (W41 triage)
- plan line 508

### row 148a · Wave A4 · B-PWIN-CALIBRATION (`#399` (a) + (e)) · CC-A (Old Claude) · PM-chain: no
- **item:** Rebuild predictive confidence as a calibrated probability of winning, together with the model score it calibrates (Kyle ratified 2026-07-13: a REBUILD, not a retirement)
- **status:** QUEUED
- **note:** scores: the calibrated pWin - after row 148 (it clears the retired-score wiring), before row 149 (`#588` needs a quality signal proven predictive) and row 150 (25-4 must not recalibrate SQE thresholds against an uncalibrated score). ONE deliverable, two layers (`P25_SCORING_STACK_PRESTUDY.md` §8): the MODEL layer = the rebuilt hybridScore (equal-weight standardized inputs, each keeping its seat only with measured IC > 0, one raw score) and the CALIBRATOR layer = Platt mapping that score to pWin. cell = asset class (2 cells); population = ACTIVE (live outcomes, not VTS breadth - Kyle 2026-05-21, `#399(a)`); a cell below the floor is published UNDERPOWERED, never fitted; per-regime and per-strategy only as refinements under hierarchical EB shrinkage (§8; §6.6 - fine per-cell estimation is the documented failure at our sample size; row 125 measured 30 of 38 strategy x class cells never reaching 30). (e) the per-class haircut is decided inside it. Owns pWin ONLY - the maker fill probability (pFill) is row 154a. + item (Langston 2026-10-06, from row 4a): decide what NO DATA means — `getPredictiveConfidence` returns a made-up 0.5 when a regime × strategy has no VTS cell (`score-calculator.ts:206`, now counted); null or refuse instead is this row's call. Input hygiene FIRST, inside this row (`#1141`, moved here from row 58 by Langston 22:29Z): stop counting the twin and never-filled records flagged "never count" and stop pooling the two classes (measured on the store's 7-day population of 2,301 rows: removing them moves confidence 0.000-0.036 in every cell with n ≥ 60; one 6-row cell moves 0.46 — ⚠️ `#546`, a 6-row cell must not render as a confident number); and FENCE the pWin corpus with a test — today twins and never-filled records are kept out of `loadHistoricalTrades` only by an incidental record shape (`vts-service.ts:566` `t.signal?.source === 'vts'`), not by the `countsInAggregates` flag, which has one enforcing reader (`routes/vts.ts:1000`) and none on the learning path. Placed by Langston 2026-10-02 (22:12Z + 22:24Z). ⚠️ RE-ARM: the score is inert today only by read-site values - the AMR in shadow for both classes (`amr_runtime.mode`) and no SQE caller passing entry, target and regime. If either changes, the score is live and anti-predictive, and this row moves ahead of whatever flipped it. Record: `CONFIDENCE_SCORING_PROVENANCE_2026-10-02.md` + `#384` (W41 triage)
- plan line 509

### row 148b · Wave A4 · `#399` (d) · CC-A (Old Claude) · PM-chain: no
- **item:** Selection-IC go / no-go on the ranker
- **status:** QUEUED
- **note:** scores: does the ranking beat friction - after row 148a (a selection IC on a calibrated score is worth more); its verdict object is the R-multiple ranker (row 135, CC-B) and its go/no-go can kill it, so it is split from 148a rather than buried in it; per-cycle cross-sectional Spearman, window-clustered SE, per regime family, min-N + CI; cell = asset class, per regime family as a refinement; population = ACTIVE; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 510

### row 148c · Wave A4 · `#399` (b) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Size by fractional Kelly on the calibrated pWin
- **status:** QUEUED
- **note:** sizing: fractional Kelly - after row 148a (its own text: keyed to calibrated-pWin confidence once (a) lands) and after row 148b; a separate row because it changes sizing, not scoring (Langston 22:24Z); the Kelly sizing and its tight cap arrive TOGETHER (§8). NO gate clause, reason: a sizing-rule change on 148a's published output, fits nothing itself
- plan line 511

### row 149 · Wave A4 · #588 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #588
- **status:** QUEUED
- **note:** scores: a validated quality term in the ranking - after row 125; cell = strategy x class; population = ACTIVE; a cell below the floor is published UNDERPOWERED, never fitted
- plan line 512

### row 149a · Wave A4 · #541 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #541
- **status:** QUEUED
- **note:** scores: the quality index's hardcoded 60-minute hold-time default (`quality_index.ts` `DEFAULT_HOLD_TIME_MINUTES`) — sequenced before Confidence is un-shadowed (this issue's own ruling); placed by the W40 census, 2026-09-30
- plan line 513

### row 150 · Wave A4 · roadmap 25-4 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-4 §19.4 SQE Recalibration (B66 conditional) Rebuild SQE thresh
- **status:** QUEUED
- **note:** scores: SQE recalibration - after row 125; cell = strategy x class; population = ACTIVE + REJECTED; a cell below the floor is published UNDERPOWERED, never fitted · + `#502` (DI unification) and `#498` (the RTB-refresh re-score), gated on row 49's verdict
- plan line 514

### row 151 · Wave A4 · roadmap 25-3 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-3 §19.0.3 TFS sustainability gate value-scope decision Recalib
- **status:** QUEUED
- **note:** gates: the sustainability gate - after row 125; cell = one regime x class; population = ACTIVE + VTS; a cell below the floor is published UNDERPOWERED, never fitted + `#160` (W41 triage)
- plan line 515

### row 152 · Wave A4 · roadmap 25-15 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-15 DATA-BLOCKED STUDY (intraday-coverage gap) — HCE rejected-ar
- **status:** QUEUED
- **note:** gates: does the Net Expectancy gate reject winners - after row 125; cell = gate verdict x class; population = REJECTED (name the instrument first; its title still says DATA-BLOCKED); a cell below the floor is published UNDERPOWERED, never fitted
- plan line 516

### row 153 · Wave A4 · roadmap 25-19 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-19 Net-Expectancy gate JUDGMENT-QUALITY validation (Kyle 2026-0
- **status:** QUEUED
- **note:** gates: the Net Expectancy gate's measured judgement - after row 125; cell = gate verdict x class; population = REJECTED + ACTIVE (name the instrument first); a cell below the floor is published UNDERPOWERED, never fitted · + `#370` and `#375` (does Net Expectancy judge well; do the sub-1.0-RR strategies survive EV) · carries `#385` (re-judge the VTS Net-EV floor after maker/taker; W40 census 2026-09-30)
- plan line 517

### row 154 · Wave A4 · #644 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** #644
- **status:** QUEUED
- **note:** gates: the exploration-subsidy decision. NO gate clause, reason: a decision, not a per-cell fit - and it is one of the answers for a permanently underpowered cell, so row 125's Step 1 re-argues its position
- plan line 518

### row 154a · Wave A4 · B-MAKER-PFILL-CALIBRATION (`#738`) · CC-C (Analyst Claude) · PM-chain: no
- **item:** Maker fill probability: replace the 0.50 assumption with the measured rate
- **status:** QUEUED
- **note:** after row 154 (the exploration-subsidy decision — the same lane and the same evidence): the exploration lane bought 240 trades to measure the maker fill rate and measured 75%, while the maker/taker decision still assumes 0.50, pushing crypto to taker ~2:1. ⭐ A KYLE DECISION, not a tune: it moves the START-TIGHT conservatism he set 2026-07-01 and rules paper trade-through fills admissible as calibration evidence. Read on clean data after the reset
- plan line 519

### row 155 · Wave A5 · roadmap 25-16 — batch named at Step 1 · CC-A (Old Claude) · PM-chain: no
- **item:** 25-16 Trade-size / concurrency / win-rate dynamic + starting-balan
- **status:** QUEUED
- **note:** during A5 (Langston F8): the trade-size / concurrency study reads the sizing-correct paper run; only row 195 (the decision) waits in B4
- plan line 525

### row 156 · Wave A5 · roadmap 19-11 — batch named at Step 1 · CC-C (Analyst Claude) + Langston · PM-chain: no
- **item:** 19-11 §19.1 Paper Trading Run The act of actually running paper-ac
- **status:** QUEUED
- **note:** the paper run judged against Kyle's standard
- plan line 526
