# B-OPEN-REFUSAL-DURABLE-ROW — Scope (r2)

change-class: architecture

**Batch:** `B-OPEN-REFUSAL-DURABLE-ROW` · **issue:** `#1083` (+ am.1–am.6) · **plan:** `SPRINT_TO_LIVE_PLAN.md` row 8a ("after row 8, before the paper run (row 156)"; Kyle-agreed, `SPRINT_TO_LIVE_PLAN.md:71`, text `:296`) · **owner:** CC-C (ANALYST Claude) · **MASTER_PLAN:** item 5 (8 → 8a → 8b → 8c, while 124b waits, KD-213).
**Graded ref for every `path:line` below:** `origin/migration/aws-supabase` = `3794da8d9660a38301a6bd1b9aa2d4c9a61ddf4b`. Since r1's `541fe610de29fc40d9500bb8cdc2454d515669e3` the only changes under `server/` are CC-A's `b-netev-refusal-outcome-resolve.ts` and its test; no cited file moved. `depth-source.ts` below is `server/services/execution/depth-source.ts`. Staging runs `63dd2aba7a650a80b374bf67dd1190874e842c04`.
**r2 answers Langston's r1 CHANGES NEEDED (Discord `1579388050616754187`): BLOCKER-1..5 and C-1..C-7. Where each landed: §9.**

## 0. What this batch is for (plain)

When the active path picks a signal from the RTB pool and then fails to open it — the book is too thin, the price is stale, the fill is refused — that lost open is today counted only in memory and in a log that is kept 14 days. A restart wipes the counter, and the paper run (row 156) judges windows of 21 to 30 days. So the paper standard's execution-quality test (S5, `PAPER_STANDARD_PROPOSAL.md` r17) cannot count the opens it lost. **This batch makes every committed promotion leave one durable row saying what happened to it**, so a lost open is countable for as long as the window being judged.

## 1. Objectives

**OBJ-1 — one durable outcome row per committed promotion, at one writer.**

*Where.* The promote loop's `try/catch/finally` (`server/services/active-execution-engine.ts:7095-7111`), in the `finally`, after `finalizePromotion` returns. Every promoted open passes here; `CLAIM_REFUSED` (`:7081-7090`, the claim never taken) does not and stays **out**, labelled: no promotion was committed.

*The decision column (BLOCKER-1).* `execution_decision` is `["OPENED","BLOCKED"]` (`shared/schema.ts:219`) and `decision` is `notNull` (`:2518`); `block_reason` is documented "Only set when decision = BLOCKED" (`:2520`) and holds the safety-code enum. ⇒ **migrate the enum to add `REFUSED`.** Mapping: an opened outcome → `OPENED`; a guardrail block (`GUARDRAIL_BLOCK`) → `BLOCKED` with `block_reason` exactly as today (so the two existing readers, `server/storage.ts:4706-4721` and `:4753-4756`, see no change in what `BLOCKED` means); every other outcome → `REFUSED`, `block_reason` NULL, stage in the new `open_fail_stage` column. PG17 note, owed at Step 2: `ALTER TYPE … ADD VALUE` cannot be used by the same transaction that adds it, so the migration and any backfill or default are separate statements; the rollback file goes in git (it deletes `REFUSED` rows and rebuilds the type without the value).

*Columns added:* `open_fail_stage` (text — not the safety-code enum), `stage_kind` (OBJ-2), `attempted` (boolean, **nullable**), `rtb_row_id` (`signal.id`), `promotion_verdict`, `finalize_result`, `asset_class`, `error_text`, and the two xStock ages (OBJ-3). The existing `signal_id` keeps carrying `signal.signalId`, the key row 152 joins on.

*The attempt bit (BLOCKER-2).* `OpenOutcome` gains `attempted`, set from the engine's own `i3.attempted` at every return. `i3.attempted` turns true at `aee:7357`, immediately before `checkGuardrailRisk` (`:7358`), whose first act records the attempt. Pre-attempt outcomes carry `attempted=false` and touch no counter: `DRY_RUN` (returns at `aee:7329`), `INVALID_TARGET` (refused at `:7189`, before `processSignal`), and `processSignal`'s early `OTHER` returns at `:8920` (engine not running), `:8960` (no context/user), `:8967` (kill switch) and `:9069` (the AMR gate). `processSignal`'s self-paired sites — `STAMP_MISSING` (`:9024-9025`) and `SIZING_INVALID` (`:9145-9146`) each call `recordAttempt` then `recordOpenFailed` — carry `attempted=true`. A throw out of `executePromotedSignal` (`OPEN_THREW`) carries `attempted=NULL`: the bit is unknown, and the row says so rather than guess. The `catch` stores `openErr` in a local so the `finally` can write `error_text` (C-4).

*The reconciliation (BLOCKER-2, narrowed).* r1's "`count(stage <> 'OPENED')` = `openFailedTotal` ±0" was false: `DRY_RUN` and `GUARDRAIL_BLOCK` are not in `openFailed`, `OPEN_THREW` is not a stage, and `OTHER` is counted only `if (i3.attempted)` (`aee:9186`). The identity this batch proves is the engine-only one:
> `rows(decision='REFUSED' AND attempted=true)` = `openFailedTotal`, per mode, over one counter lifetime.

`openFailedTotal` is the right side because `recordOpenFailed` is written only by the active execution engine (31 call sites, all in `aee`; see §8). `blockedTotal` and `attemptsTotal` are **not** reconciled: `recordBlock` and `recordAttempt` are also called by `trade-safety.ts`, the legacy `trading-engine.ts` and `i1-rtb-diagnostics-service.ts`, so neither counts promotions. Step 2 owes: (i) the counter's mode keying and its reset instant (the window the identity is read over); (ii) proof that every outcome with `attempted=true` that is neither opened nor a guardrail block calls `recordOpenFailed` exactly once — a table of every return in `processSignal` and `executeSimulatedTrade`; (iii) the `OPEN_THREW` throw points in `executePromotedSignal` (`:7180-7259`) and whether any can follow a `recordOpenFailed` (if one can, the identity names it).

*Lost writes.* Today `logExecutionAttempt` (`aee:8884-8897`) returns early when the engine is not running and catches an insert error with a log line only. The new writer does neither silently: a failed insert increments a lost-row counter (the `refusal-capture.ts` refuse-never-mislabel pattern, CC-A row 152) and the full identity is `rows + lost = outcomes written at the choke point`. It does **not** inherit the not-running skip (C-3, §4.3).

*One writer (C-4, §4.2).* The choke point becomes the only writer to `execution_attempt_audit` on the active path; the inner writes at `aee:7418` (guardrail `BLOCKED`) and `aee:8764` (`OPENED`) are retired (rule 18). The `OPENED` sizing fields (`portfolioValue`, `riskAmount`, `positionSize`, `entryPrice`, `stopPrice`, `targetPrice`, `confidence`, `tradeId`) ride on the `OpenOutcome`, set where `:8764` sets them today — **including on the `POST_OPEN_THROW` return** (`aee:8795-8800`, which returns `{opened:true, tradeId}`): the outcome built there must carry the same fields, or the row would null out an open's sizing. The guardrail fields from `:7418` likewise ride on the `GUARDRAIL_BLOCK` outcome.

PROOF: a test drives the loop with one outcome per return site (25 stages, the four pre-attempt `OTHER`s, `DRY_RUN`, `INVALID_TARGET`, `GUARDRAIL_BLOCK`, `OPENED`, `POST_OPEN_THROW`, and a throw) and asserts exactly one row each, with decision, stage, kind, `attempted` and verdict as above, and the `OPENED`/`POST_OPEN_THROW` sizing fields non-null; a mutation that drops `recordOpenFailed` from one site breaks the identity in the test. Staging, after deploy: the identity holds over the counter's lifetime for each mode, and `lost = 0` or each lost write is listed. FAIL = an outcome with no row, two rows for one promotion, an `OPENED` row with null sizing, or the identity off by any amount the Step-2 table does not name.

**OBJ-2 — the refusal reason is typed, not parsed.**

*Counting rule (BLOCKER-4).* A **kind** is one (return site, reason token) pair. Numbers inside a reason (ages, level counts, thresholds, spreads) are **fields**, not kinds. A composite reason is typed by its **terminal** token — the same rule the gate itself uses (`hollowCauseIsReferenceRelative`, `server/asset_classes/xstock_spot/book-state.ts:169-170`, reads the last reason). Each list is reported three ways: **declared** (every token the code at the site can emit), **reachable** (declared minus tokens a prior check makes impossible, each with its reason), and **conditional** (reachable only in a stated state).

*Depth gate* (`_evaluateOpenDepthGate`, `aee:870-1003`) — **9 return sites, 21 declared kinds, 19 reachable, 3 of them conditional:**

| site | kinds | note |
|---|---|---|
| `:876` | `depth_gate_config_missing` | 1 |
| `:884` | `venue_transition_pause` | 1 |
| `:892` | `depth_verdict` | 1 |
| `:901` | `cold_tick absent` · `observed=false` · `tick_age_invalid` | 3 (`depth-source.ts:76`, `:77`, `:79`); xStock only |
| `:905` | `no_book` · `stale_book` · `thin_book` | 3 (`WarmthKind`, `depth-source.ts:271`, `:337-345`), asks side |
| `:907` | `insufficient_depth` | 1 (`depth-source.ts:411`) |
| `:928` | `one_sided_book` × {`no_book`, `stale_book`, `thin_book`} | 3 declared, **1 reachable** — see below |
| `:976` | `hollow_book` × terminal {`absent_bid`, `absent_ask`, `spread_blown`, `feed_burst`, `bid_collapsed`, `ask_spiked`, `mark_deviation`} | 7 (`book-state.ts:232`, `:238`, `:253`, `:320`, `:305`, `:309`, `:337`); the last three are **conditional** |
| `:994` | `implausible_spread_entry` | 1 |

`one_sided_book` is reachable only as `thin_book`: it runs `assessWarmth(snapshot,'bids')` on the **same** snapshot the asks check at `:905` already passed, and `assessWarmth` returns `no_book` only for a null snapshot and `stale_book` only on `snap.ageMs`, which is one number for both sides (`depth-source.ts:337-341`); only the level count (`:342-345`) differs by side. The three conditional hollow kinds are the reference-relative set (`BOOK_STATE_REFERENCE_RELATIVE_REASONS`, `book-state.ts:158-162`): the entry seam drops them when it has no usable reference (`aee` hollow arm, `_noUsableRef`), and the comparator is advanced only on the exit loop, for held symbols. Non-terminal tokens (`feed_quiet`, `feed_read_unavailable`, `feed_read_inert`) stay in the reason text; `no_comparator` returns `unknown` and passes.
> **PREVIOUSLY STATED (r1):** "11 reason forms." **NOW:** 9 return sites, 21 declared kinds, 19 reachable (3 conditional). **REASON:** r1 counted forms without a unit; Langston counted 9 sites and ≥13 leaves. The rule above produces both his numbers and mine.
> **PREVIOUSLY STATED (`#1083` am.4):** 7 depth sub-reasons. **NOW:** as above. **REASON:** `venue_transition_pause`, `depth_verdict`, `cold_tick` and `implausible_spread_entry` arrived after am.4.

*xStock liveness gate* (`server/asset_classes/xstock_spot/price-liveness.ts`) — **7 tokens** at `:187`, `:190`, `:194`, `:217`, `:226` ×2, `:231`. Step 2 applies the same rule (site × token, declared / reachable / conditional) and states the result in the same three numbers.

Every reachable and conditional kind gets a typed `stage_kind`, carried on the `OpenOutcome` into the OBJ-1 row; declared-but-unreachable kinds are typed too, so a later code change that makes one reachable still lands typed.
PROOF: a fence test enumerates both producers' declared sets against the kind map and fails on any unmapped token (mutation: add a dummy reason → test fails). FAIL = a row with `stage_kind` null on a stage that has a kind map.

**OBJ-3 — xStock frame age, beside the age the gate used.**

*The path (BLOCKER-3).* The frame-receipt time is `raw.atMs` in `server/services/passive-archive/equity-spot-archiver.ts` (`:184`, `:324`). r1 named `server/services/equity-spot-archiver.ts:162`, a verbatim carry from `#1083` am.5 (2026-09-29) that I did not re-read; it is corrected here.

*What it adds beyond `cold_tick`.* `cold_tick` already refuses an absent, unobserved or invalid-age tick, and for a present tick the age the snapshot carries is `max(row age, tick age)` (`depth-source.ts:71-85`). What `cold_tick` cannot say is **why a present, observed tick is old**: the archiver writes the mark from the last *changed* quote (`equity-spot-archiver.ts:340`, `tsMs` of that quote), so an old age means either (i) no frame arrived for that long — the feed stopped — or (ii) frames kept arriving and the quote did not move. The frame-receipt age separates the two; those are different faults with different owners (`#994`: our feed impaired vs. a quiet market).

*Where it attaches.* xStock rows whose refusal turned on an age: `DEPTH_GATE` with kind `stale_book` (asks), `LIVENESS_GATE`, and `CONSUMPTION_FRESHNESS`. Step 2 rules each `hollow_book` terminal kind in or out (`feed_burst` is a frame-rate reading and is the likely one) and confirms a read seam for the frame time exists at the gate without changing behaviour; if none exists, Step 2 names the smallest read-only accessor.
PROOF: unit test with (fresh frame, old mark) and (old frame); staging xStock rows of the attached kinds carry both ages. FAIL = either age null on an attached xStock row.

**OBJ-4 — the store, and a retention that covers the window.**

*The store (§4.1):* extend `execution_attempt_audit` (OBJ-1). It exists for this ("Tracks every P3 decision (execution_attempt → OPENED or BLOCKED)", `shared/schema.ts:2508-2509`), and it is the table row 152 joins on `signal_id`.

*Retention (BLOCKER-5).* The table is in no retention lane today, so it has never been pruned — which is why r1's proof (the oldest row is older than the window) proved nothing. Registering it is the work, and the order matters: the nightly sweep loads every registered table's key with `reqNum` (`server/scripts/b75-retention-sweep.ts:364-371`), so **a registered table with no seeded key aborts the whole sweep**, every table. ⇒
1. Seed `data_lifecycle.execution_attempt_audit.hot_retention_days` (`STORAGE_POLICY.md:132` form) first, and read it back by the **full six-column** `module_constants` key (`moduleName`, `exchange`, `assetClass`, `strategy`, `regime`, `constantName`) — a narrower probe can return a false zero (C-6).
2. Then register it in `PLAIN_RETENTION_TABLES` with `archive: true` — export to warm, prove, then age-delete — the same lane as `cost_environment_snapshots` (`STORAGE_POLICY.md:51`).
3. **Size: the longest paper window plus the read lag** — row 156 windows are 21–30 days and S5 is graded after the window closes; proposed **45 days**, fixed at Step 2 from row 156's grading schedule. Above the 30-day default (`STORAGE_POLICY.md:33`) it is a §3 exception with its reader named: `scripts/analysis/paper_standard/s5_query.sql`, row 156.

*Blast radius, owed at Step 2:* the first sweep after registration exports then deletes everything older than the window — about eleven months of history, most of the table. Step 2 censuses every reader (`server/storage.ts:4706-4721`, `:4753-4756`, row 152's join, any route or UI) and states what each loses.
*C-1:* `STORAGE_POLICY.md:35` says the §2.5 review table is "FULLY COMPLETE: zero open items"; this table was never in it. The sentence is corrected in the same change.
PROOF: the key read back by the six-column key; a sweep dry run that lists `execution_attempt_audit` with its cutoff and the other tables unchanged; the policy row and the corrected `:35`. After the first live sweep: oldest hot row ≈ cutoff and the warm object verified. FAIL = registration without the key, retention below window + lag, or any other table's sweep disturbed.

**OBJ-5 — S5 reads lost opens from the durable store.** `scripts/analysis/paper_standard/s5_query.sql` gains the lost-open numerator and the attempt denominator from OBJ-1's rows (`attempted=true`), counted as **distinct lost opens** (one per `rtb_row_id`) with retries reported as a separate diagnostic (am.2). Maker drops are still read from `closed_trades` `never_filled` (already durable). Pre-EV stages are labelled, never pooled with post-EV ones; `attempted=NULL` rows are their own line.
PROOF: dry run on staging over a window that contains post-deploy rows; the distinct-open count reconciles to the row count minus repeats. FAIL = a lost open counted twice, or a stage pooled without a label.

**OBJ-6 — corrections owed to the record.**
(a) `depth-source.ts:8-12` header still says xStock depth is "the latest `xstock_spot_ticker_snap` top-of-book"; since `546cda86e4e66de62aa648efb033459e40450b19` (2026-10-10) the query reads the **newest row unconditionally, with a per-side verdict** (`depth-source.ts:129-152`; the entry gate refuses a one-sided newest row at `aee:890-892`). The older-two-sided fallback (`:164-187`) runs only under `allowLastTwoSided`, whose callers are close paths (`aee:5722`, `active-portfolio-manager.ts:325`). Rewrite the header to that; this **supersedes am.5's proposed wording**.
(b) am.4 (3)'s premise (the query returns an earlier two-sided row) is superseded by the same commit. Recorded as am.7 on `#1083`.
(c) am.4 (4) (seed `LIVENESS_GATE` and `VALIDATE_REJECTED` in the counter) is **withdrawn**: the init loop already seeds every stage (`rtb-metrics-service.ts:177-182`).
(d) am.6 said reuse `signal_eval_archive` `reject_stage='entry_fill'` for `ENTRY_GEOMETRY`. That table is 15 days hot (`STORAGE_POLICY.md:46`), shorter than the windows — so `ENTRY_GEOMETRY` also lands in the OBJ-1 row; the archive row stays as the geometry detail store. *(r1 labelled this NOT RE-READ; Langston re-read it at `2d5717e60` and it holds.)*
PROOF: header text at the ref; am.7 on `#1083` citing the commit and the init loop.

**OBJ-7 — every outcome is ruled IN or OUT of "lost open", and unruled outcomes fail closed.** am.1 ruled 5 stages IN (`DEPTH_GATE`, `LIVENESS_GATE`, `VALIDATE_REJECTED`, `FILL_REJECTED`, `MAKER_MARKETABLE_DROPPED`). Step 2's table rules all 25 `OPEN_FAIL_STAGES` **and, explicitly (C-7):** `DRY_RUN` and `GUARDRAIL_BLOCK` (the two stages outside `openFailed`), `OTHER` split into its counted (attempted) and uncounted (pre-attempt) cases, the four pre-attempt `OTHER` returns including the AMR gate (`:9069`), `INVALID_TARGET`, and `OPEN_THREW` (attempt unknown). Until ruled, an outcome is reported on its own "unruled" line, never counted IN or OUT by default.
PROOF: the Step-2 table covers every outcome OBJ-1's test drives; the S5 query has no default branch.

## 2. Out of scope (with homes)
- **Changing any gate's behaviour.** This batch records; it does not move a threshold or a refusal.
- **`CLAIM_REFUSED`** — not a committed promotion (OBJ-1).
- **The other callers of `checkGuardrailRisk` (C-2)** — `POST /trading/validate` (`routes.ts:4103`) → `preExecutionValidator.validateTrade` → `checkGuardrailRisk` (`pre-execution-validator.ts:139`), and the legacy `trading-engine.ts:257` (its own `processSignal`, `:220`, called `:70`). Neither reaches the promote loop, and neither writes an audit row (`BATCH_CATALOG.md:1660`, `SYSTEM_IMPACT_MAP.md:873`, the B-GUARDRAIL-FAIL-CLOSED report). Their `recordAttempt`/`recordBlock` calls are why OBJ-1 reconciles against `openFailedTotal` only. **Disposition 5 — no work in this batch:** no committed promotion passes through them, and the identity is built so they cannot move it. `stage-b-validator.ts:395` (called `:376`) is the same case.
- **`POST /api/paper/trade/test`** (`routes.ts:5279`) writes the legacy `trades` table. **Disposition 5 — no work here:** homed at `B-INTENT-ENTRY-PARITY` (plan row 60, CC-C), `RUNNING_ISSUES.md:6569`.

## 3. Dependencies and order
- **The choke point is not live yet.** `finalizePromotion` and the verdict come from `B-RTB-PROMOTION-RETRY-STORM` (row 9j, CC-B, `e940b958592b34233b4952ea4b67835b76dd956c`), on the branch and first in the KD-185 staging order, not an ancestor of the deployed sha. ⇒ 8a builds on the ref, and **its staging deploy goes after 9j's**. No new slot is asked for.
- **Row 152 (CC-A, `B-NETEV-REFUSAL-INSTRUMENT`)** writes and reads `execution_attempt_audit.signal_id`. This batch now **migrates that table's `execution_decision` enum** and adds columns. I tell CC-A in the channel at r2, and the columns, the enum value and the migration order are agreed with CC-A before Step 3.
- **C-5:** the Step-2 commit carries a `DEPLOY_WINDOWS.jsonl` `open` row (KD-56).

## 4. Judgement calls — Langston's r1 rulings, recorded
1. **The store:** (a) extend `execution_attempt_audit` — taken, with the enum migration (BLOCKER-1) and the retention registration (BLOCKER-5).
2. **One writer:** agreed (C-4), with his two conditions written into OBJ-1: the `POST_OPEN_THROW` outcome carries the `OPENED` sizing fields, and the `catch` stores `openErr` for the `finally`.
3. **The engine-running skip:** agreed (C-3). `stop()` closes paper entry admission then sets `isRunning=false` (`aee:1906-1907`); `ENGINE_STOPPING` is gated on `paperEntryPublication.admits()`, a different flag. And `resetSessionState()` (`aee:2145`) clears `isRunning` without closing the run — via the session reset at `server/services/active-session-reset.ts:176` after `manager.stop()` at `:166-168`, and via the no-manager fallback at `:183-188`, which calls `engine.resetSessionState()` with **no** `stop()`. Under the old skip an `OPENED` write in flight there is lost silently. The new writer has no skip; Step 2 traces whether an open can be in flight on the `:183-188` path and what its row says.

## 5. 1.a — Architectural read
System Manual §19.3 (the open path and its stages), System Impact Map S32 (RTB pool and promotion) and S16 (active execution engine) were read for the promote loop, `OpenOutcome`, the RTB counter and the depth gate. The SIM's active-path refusal note (`SYSTEM_IMPACT_MAP.md:873`) names `execution_attempt_audit.block_reason` as "the durable record of an active-path refusal, written by the active-engine caller only" — this batch makes that true for every outcome, with `REFUSED` rows carrying the stage and `BLOCKED` keeping its meaning. `STORAGE_POLICY.md` §2/§3 and the sweep (`b75-retention-sweep.ts`) were read for OBJ-4.

## 6. 1.b — Provenance read
Corpora searched: `BATCH_CATALOG.md`, `RUNNING_ISSUES.md` (`#1083` + am.1-6), the completion reports, `git log -S` (not path-limited).

**TIER 1 (behaviour changes):**
- **`OpenOutcome` / `openFailedByStage`** — introduced `0dd25ff4cb6571a252b6478a9075fbbb45c64a69` (2026-06-18), verbatim: *"OBJ-1: make the post-guardrail open stage observable so a sized signal can never silently vanish. rtb-metrics gains a 3rd term openFailedTotal/openFailedByStage; the I3 invariant becomes attempts === opened + blocked + openFailed. executeSimulatedTrade returns a typed OpenOutcome (was void); every post-guardrail early-exit records the stage + reason"*. **Disposition (2): relevant, needs updating** — the intent was that a signal never silently vanishes; it still vanishes at every restart because the record is in memory.
- **The promote loop's verdict + `finalizePromotion`** — `e940b958592b34233b4952ea4b67835b76dd956c` (2026-12-04), verbatim: *"B-RTB-PROMOTION-RETRY-STORM Step 3: hold, classify, charge or park a refused promotion (#1136, row 9j)"*. **Disposition (1): correct as is**; 8a reads its verdict and does not change it.
- **`execution_attempt_audit`** — introduced `64fb423652c1d43296220a5dfb4d6551e01799f4` (2025-12-02), verbatim subject: *"Update system metrics and add execution audit logging for improved performance tracking"*; schema comment: *"Append-only diagnostic table for execution attempts. Tracks every P3 decision (execution_attempt → OPENED or BLOCKED). Read-only metrics - NO behavioral changes to trading"*. **Disposition (2): relevant, needs updating** — built to track every decision, it today sees only the guardrail and the open, and no retention lane was ever set for it.
- **xStock depth read** — `546cda86e4e66de62aa648efb033459e40450b19` (2026-10-10), verbatim: *"B-XSTOCK-BID-TRIGGER-RELAND Step-3 increment A: ring-independent release, entry plausibility, newest-row depth verdict, refusal tally"*. **Disposition (2)** for the file header only (OBJ-6a).

**TIER 2 (read or called):** `refusal-capture.ts` (CC-A, row 152) — the lost-write pattern OBJ-1 copies; not touched. `signal-eval-archiver` `entry_fill` rows — geometry detail; read only. `price-liveness.ts` — tokens read for typing, behaviour unchanged. `b75-retention-sweep.ts` — registration only, no logic change.

## 7. Does it already exist, and was it already decided?
The capability exists half-built: `execution_attempt_audit` is the durable attempt record and is written for two outcome kinds. That is why OBJ-4 extends it rather than adding a store. Ledger: `#1083` and its six amendments are the decisions so far; am.4 (3), am.4 (4) and am.5's wording are corrected in OBJ-6.

## 8. Self-review against the object
- Every `path:line` re-read at `3794da8d9660a38301a6bd1b9aa2d4c9a61ddf4b`, including the depth-gate return sites (`aee:876`-`:994`), `assessWarmth` (`depth-source.ts:332-347`) and the hollow terminal reasons (`book-state.ts:232`-`:338`).
- Counter call sites (non-test, at the ref): `recordOpenFailed` — 31 call lines, all in `active-execution-engine.ts` (33 textual matches; two are comments, `:7286`, `:7482`); `recordAttempt` — `aee` 2, `trade-safety.ts` 2, `i1-rtb-diagnostics-service.ts` 1; `recordBlock` — `trade-safety.ts` 12, `i1-rtb-diagnostics-service.ts` 1. `server/storage.ts:4695` is the only insert into `executionAttemptAudit`.
- REVIEWER (r1): claim-only · choke-point totality, the table's writers, the xStock newest-row read · what other states are consistent · two hits folded (write skip/swallow; close-only fallback) · re-derived y (at `541fe610d`).
- REVIEWER (r2): claim-only · C1 `recordOpenFailed` aee-only, C2 sole insert, C3 the `:183-188` fallback has no `stop()`, C4 `one_sided_book` only `thin_book`, C5 the two refuse helpers called only in `executeSimulatedTrade` · what other states are consistent · one hit: its count (~30) disagreed with r2's 33 → re-derived 31 call lines and corrected; caveats taken into Step 2: C3 whether `getEngineByMode` returns the same engine `manager.stop()` would stop, C4 whether `assessSufficiency` mutates the snapshot (re-read `depth-source.ts:398-413`: it does not), C2 whether any migration inserts rows · re-derived y
- **NOT RE-READ:** the comparator being advanced only on the exit loop (the condition on the three reference-relative hollow kinds) — taken from the comment at the hollow arm, not traced; Step 2 traces it.

## 9. Where each r1 item landed
| item | landed |
|---|---|
| BLOCKER-1 enum / `decision` | OBJ-1 *decision column* — `REFUSED` added; `BLOCKED` keeps its meaning |
| BLOCKER-2 reconciliation | OBJ-1 *attempt bit* + *reconciliation* — engine-only identity on `openFailedTotal`; Step-2 obligations (i)-(iii) |
| BLOCKER-3 frame-age path / purpose | OBJ-3 — path corrected, carry declared, purpose and attach set stated |
| BLOCKER-4 reason count | OBJ-2 — counting rule, then 9 / 21 / 19 / 3 |
| BLOCKER-5 retention | OBJ-4 — seed-before-register, six-column read-back, 45 d proposed, blast radius owed |
| C-1 `STORAGE_POLICY.md:35` | OBJ-4 |
| C-2 other `checkGuardrailRisk` callers | §2, disposition 5 with citations |
| C-3 skip / `resetSessionState` | §4.3; Step-2 trace of `:183-188` |
| C-4 one writer, two conditions | OBJ-1 *one writer*; §4.2 |
| C-5 `DEPLOY_WINDOWS` row | §3 |
| C-6 six-column probe | OBJ-4 step 1 |
| C-7 non-counting outcomes ruled | OBJ-7 |
