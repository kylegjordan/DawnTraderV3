# B-ENTRY-GATE increment E — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: sub_batch (an increment of `B-ENTRY-GATE`, `#1224`, whose scope declares `architecture`; same form as increment D's scope)
owner: CC-B (NEW Claude) · Step: 2 of 11 · audited at `cc7be609eee6cfcbb64cd41af2d0759fc34e7ee2` (clean tree, equal to `origin/migration/aws-supabase` at the time of the read)
Step 1 basis: no separate scope file. Langston approved this as a §9.4 disposition 2 item added to `B-ENTRY-GATE`, with three conditions, in his row 123 P2a ruling (b), Discord `1585413437242998846`. That ruling is the approved scope; its three conditions are C-1, C-2 and C-3 below, and its folded rider is C-4.
Placement: `MASTER_PLAN.md` §2 NEW item 1, 2026-12-23 22:22Z line (Step 2 offline after row 107 Step 3, before row 107a; deploy only outside the KD-125 P6 window).

## 0. PREVIOUSLY STATED VS NOW

| # | previously | now | reason |
|---|---|---|---|
| Δ1 | Row 123 census V-4: reach "Unmeasured" | at least 17 passes, in 9 of the 40 eligible out-logs, Nov 24 – Dec 15, paper (`Batch Completion/B_ENTRY_GATE_EVIDENCE/r6_eligible_records.txt`) | Langston's count in `1585413437242998846` (b); object = the per-pass reason string `xstock_spot:unpriced:ask_expired` from `_tallyPriceOutcome`; population = those 40 files, not every pass in the window |
| Δ2 | V-4 named ONE consumer of the expired ask (the re-price); Langston added a second (the P7 hourly count) | FIVE consumers in the same block (§A-2) | component census at the hop: who READS the ask after the decision |
| Δ3 | V-4 framed the effect as a wrong re-price | the larger effect is a live EntryWindow refusal, which DELETES the queued row, on an ask the decision ruled unusable, plus a promotion stamp (`last_priced_at`) written from it | §A-2 rows 3 and 4 |

## A. THE AUDIT

### A-1. The decision and the verdicts that carry an ask the decision refused

`decideRetirement` (`server/core/rtb/rtb-price-retirement.ts:43-68`) returns one of four actions (`:31-35`). Three paths return `unpriced` while `input.ask.ok === true`:

| reason | line | reachable with an ok ask? |
|---|---|---|
| `class_unsupported` | `:52-53` | **No.** The only supplier, `readRetirementAsk` (`server/services/rtb-retirement-ask.ts:39-90`), returns `ok: true` only from its `crypto_spot` branch (`:47-55`) and its `xstock_spot` branch (`:57-85`), the same two classes `RETIREMENT_PASSES_REQUIRED` lists (`:38-41`); every other class gets `{ ok: false, reason: 'class_unsupported' }` (`:87`). |
| `ask_expired` | `:58-59` | **Yes.** The ask is judged fresh at read and re-checked at decide time; the refresh awaits per-chunk work in between (the module's own header, `:19-22`). |
| `stop_not_finite` | `:60-62` | **Yes**, for a row whose stored stop parses to NaN or ≤ 0. |

The other two actions that keep the row are `inside` (`:64`) and `hold_breach` (`:67`). `retire` returns early at the caller and is not a consumer.

### A-2. Component census at the hop: every reader of the ask after the decision

Population: `server/core/rtb/ready_to_buy_service.ts` at `cc7be609e`, the refresh price block. `decideRetirement` has exactly ONE production call site, `:1256` (code search below: 14 uses, all others in `server/tests/unit/b-rtb-refresh-live-price.test.ts`).

| # | line | what reads the ask | gated on | effect of an `ask_expired` ask today |
|---|---|---|---|---|
| 0 | `:1258` | `_tallyPriceOutcome` | the decision | counted `unpriced:ask_expired` — correct, and this is the instrument Δ1 counted with |
| 1 | `:1274` | `_maybeArchivePriceShadow` (`:1673-1712`) | `_rpAsk.ok` | a `rtb_price_shadow` row (sampled hourly or on verdict change) measuring reward-to-risk at a price the decision ruled unusable; the row carries `decision: 'unpriced'` without the reason |
| 2 | `:1276` | `_tallyPricedHour` (`:1623-1641`) | `_rpAsk.ok` | counted **priced** in `[B-ENTRY-GATE][P7][PRICED_SHARE_HOUR]`, the object the xStock promotion-age seed is read from |
| 3 | `:1275` → `:1352` | `_rpPriced` → the SQE's EntryWindow (`server/core/filters/signal_quality_evaluator.ts:355-387`) | `_rpAsk.ok` | **judged.** The refresh calls the SQE with no `entryWindowShadow` (`ready_to_buy_service.ts:1356`; `gateShadowMode` governs one other gate, `signal_quality_evaluator.ts:160`), so for a taker-chosen plan an expired ask outside the worse-side window pushes an `EntryWindow` failure and the refresh DELETES the row |
| 4 | `:1275` → `:1423-1425` | `_rpPriced?.ok` → the priced-pass record | `_rpAsk.ok` | `last_priced_at = now`, `consecutive_unpriced_passes = 0`; promotion's P7 gate (`:2015-2042`) then reads that stamp as a recent priced pass |
| 5 | `:1285-1309` | `repriceAtAsk` | `_rpAsk.ok` | net EV, the maker/taker choice and the worse-side window re-asked at the expired ask; an admitted result becomes the stored snapshot, a refusal evicts at the SQE sign check |

No other reader: `_rpAsk` is block-scoped (`:1250`), and `_rpPriced` is read only at `:1352` and `:1423`.

### A-3. Provenance (rule 24.0), quoted

- **The decide-time re-check came first.** `e8f575d3c`, 2026-10-12: *"B-RTB-REFRESH-LIVE-PRICE Step-4 r2: Langston conditions 1-3 folded - the ask re-checked at decide time, …"*. Its intent, in the module header (`rtb-price-retirement.ts:19-22`): *"an ask that was fresh when read but stale when acted on is `unpriced` (`ask_expired`), never a retirement."* The module's governing rule (`:6-8`): *"every ambiguous input resolves to KEEP: no admissible ask ⇒ `unpriced`, never a retirement."*
- **The three consumers came a month later and keyed on the read, not the verdict.** All three on 2026-11-13: `f140ca549` *"B-ENTRY-GATE Step-3 (inc B) P2: the SQE gains the plan and a live price; InvalidTarget and EntryWindow …"* (rows 3, 4); `229a9fff3` *"… (inc B) P6: the queue refresh re-prices every plan at the live ask"* (row 5); `f90d7f0b5` *"… (inc B) P7: per-symbol priced share emitted hourly - the object the xStock seed is read from"* (row 2). Row 1 is older (`B-RTB-REFRESH-LIVE-PRICE`, scope OBJ-3 shadow).
- **The written definitions say "admissible", and P7's enumerates `ask_expired` as unpriced.** `Langston Design Asks/B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:7`: *"A refresh pass is **priced** for a row when `readRetirementAsk` returns an admissible ask (the exit's own contract). Anything else is **unpriced** (`xstock_stale`, `xstock_implausible_spread`, `xstock_cold_mark`, `xstock_ask_qty_absent`, `ask_expired`, …)."* `SYSTEM_MANUAL.md:760`: *"On every pass that finds an admissible ask, `repriceAtAsk` …"*; `:762`: *"Promotion needs a recent priced pass."* Schema comment, `shared/schema.ts:2319`: `last_priced_at` = *"the last pass with an admissible live ask"*.
- **The P7 definition is not self-consistent, and that decides C-4.** Its first clause keys on `readRetirementAsk`, which never returns `ask_expired` (Langston enumerated its eleven refusal reasons, `rtb-retirement-ask.ts:45-90`). Its enumeration names `ask_expired`, which only the decision emits. The enumeration is the more specific statement and it names this exact case, so the author's intent was that an expired ask is unpriced.

### A-4. Rule 24 outcome, per consumer

| # | outcome | why |
|---|---|---|
| 1 shadow row | **1, real defect (measurement)** | a measurement of reward-to-risk at a price the same block ruled unusable; the row cannot be told apart from a usable one except by `decision: 'unpriced'`, and the reason is not stored |
| 2 hourly priced count | **1** | contradicts P7's own enumeration (A-3) |
| 3 EntryWindow | **1, and the one with live effect** | a deletion on an ambiguous input, which the module's governing rule forbids (A-3) |
| 4 priced-pass record | **1** | contradicts the schema's and the System Manual's "admissible"; makes a row look freshly priced to promotion when the only recent ask was expired |
| 5 re-price | **1** | Langston's ruling (b) |

`stop_not_finite` with an ok ask: rows 3-5 today. Row 5 already fails closed (`fill-economics.ts:244` throws, caught at `:1306-1307` as `REPRICE_UNRESOLVED`, Langston (b)); row 3, for a taker plan, lands in `skip_invalid_geometry` (`signal_quality_evaluator.ts:361`); row 4 stamps it priced. Under one predicate it becomes unpriced everywhere: a row whose own stop is unusable is not promoted on a stamp. No live defect is claimed for this branch.

### A-5. Reach and what it does not establish

- Measured (re-derived at `cc7be609e`): the FILE records carry `"xstock_spot:unpriced:ask_expired": <n>` on 9 of the 40 records, summing to 17; each counts a tally line holding the reason, so 17 is a floor on passes. Zero `crypto_spot:unpriced:ask_expired` in the file, while `crypto_spot:inside` and `crypto_spot:unpriced` both appear (the instrument reaches the crypto family). The xStock ceiling is computed per tick from σ and the stop (`rtb-retirement-ask.ts:67`) and the xStock branch awaits `resolveEntryYardstick` after `readAtMs` is fixed (`:79`), which is where the age grows.
- **Not measured:** how many of those passes then reached an EntryWindow refusal (row 3) or a promotion on the stamp (row 4). The refresh's `ENTRY_WINDOW_REFUSE:refresh` line carries no reason for the ask's state, so the join is not available from logs alone. Stated as unmeasured, not as zero.
- Crypto: the crypto ceiling is the fixed exit trigger age with no await inside `readRetirementAsk`'s crypto branch (`:47-55`); none appears in the 40 files (control above). Not claimed impossible: the refresh's own chunk awaits still sit between read and decide.

### A-6. KD-125 placement (C-3)

`DEPLOY_WINDOWS.jsonl` at `cc7be609e` holds seven `B-ENTRY-GATE` rows (13, 36, 37, 51, 54, 131, 150): three opens, three closes, one amend; **every open is closed** (row 150, 2026-12-17, closed the P7 r6 window and states the parent stays open for increment D's P6/P8). **No P6 window is registered today.** Increment D's prospective P6 whole-queue check and P8 trace are registered at D Step 6 (progress report §7, "P6 prospective plan to register"). Increment E changes which queued rows are deleted (row 3) and promoted (row 4), so it changes the queue P6 counts. ⇒ **E deploys only after D's P6/P8 collection window is closed, never inside it, and never in D's build** (D's target `cb572666b` and fallback `5a7f8cb1e` are offline-proven; a new sha would void those proofs). If D's window is registered with a date that E's natural slot would cross, E waits; it does not re-register D's window.

### A-7. Sources read

Code at the ref (rows above) · `SYSTEM_IMPACT_MAP.md:686` (increments B/C entry; Step 10 amends it) · `SYSTEM_MANUAL.md:582`, `:760`, `:762` · `B_ENTRY_GATE_PROGRESS_REPORT.md` §7 · `B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:7` · `DEPLOY_WINDOWS.jsonl` (all `B-ENTRY-GATE` rows) · `pm/DECISIONS.md` KD-125 · the introducing commits above. Runtime logs and the database: not read for this audit; the reach figure is Langston's count from the committed evidence file. `bridge/canonical/`: not consulted — all three consumers and the check date from 2026-10/11, after the governance change.

### A-8. AUDIT AIDS RUN

- **Code search** (`git rev-parse HEAD` = `cc7be609eee6cfcbb64cd41af2d0759fc34e7ee2`, clean tree but the untracked `.claude/launch.json`):
  - `node scripts/crew-tooling/code-refs.mjs decideRetirement` → declared `rtb-price-retirement.ts:43`; 14 uses in 2 files: `ready_to_buy_service.ts:57` (import), `:1256` (the one production call); the rest in `b-rtb-refresh-live-price.test.ts` (lines 76-133). All followed or test-only.
  - `node scripts/crew-tooling/code-refs.mjs repriceAtAsk` → declared `fill-economics.ts:242`; uses `ready_to_buy_service.ts:84` (import), `:1292` (the one call); the rest in `b-entry-gate-reprice.test.ts`. Followed.
  - `_tallyPricedHour`, `_maybeArchivePriceShadow`: the tool printed `no top-level declaration … found` (class members are outside its symbol mode). Read by hand instead: each has one call site, `:1276` and `:1274`.
- **Census:** `node scripts/crew-tooling/census.mjs --symbol decideRetirement --file server/core/rtb/rtb-price-retirement.ts` → header `CENSUS decideRetirement at cc7be609e (working tree)`; reach: `ready_to_buy_service.ts` from `server/index.ts:8 -> server/routes.ts:4712 (dynamic import)`, the module itself from `server/index.ts:1757 (dynamic import) -> server/services/rtb-refresh-service.ts:28`; entry points touching the target: 0. Cannot-see lines, quoted: *"raw SQL strings …"*, *"string-keyed access …"*, *"dynamic import() with a computed path …"*, *"JavaScript (.mjs/.js/.cjs) anywhere …"*, *"TypeScript outside both tsconfig includes …"*, *"routes reached by HTTP string …"*, *"systemd units and cron on a host but not in this repo …"*, *"entry points not using .start / setInterval / cron.schedule …"*. `--table rtb_queue` was the wrong name (it printed an empty census); the table is `rtb_signals` (`shared/schema.ts:2279`), and its two columns' writers and readers are enumerated by hand in A-2 rows 4 and the promotion read.
  - `scripts/` is not in either TypeScript program; nothing in `scripts/` reads `last_priced_at` (`git grep` at the ref, 0 hits outside `server/` and `shared/`).
- **History:** `node scripts/crew-tooling/history.mjs server/core/rtb/ready_to_buy_service.ts --ref origin/migration/aws-supabase` → 155 commits, 90 attributed to 43 batches; the relevant batches are `B-ENTRY-GATE` (13 commits listed) and `B-RTB-REFRESH-LIVE-PRICE` (`47bd0024a e8f575d3c 40306a0a0`), both read (A-3).
- **The eight blind-spot lines:**
  1. two value lists agreeing — the four decision actions (`rtb-price-retirement.ts:31-35`) against the predicate's two keep-actions: compared by hand, P1's test enumerates all four plus each `unpriced` reason.
  2. literal copies of a list — `RETIREMENT_PASSES_REQUIRED` (`:38-41`) against the supplier's two ok branches: compared, they agree (A-1).
  3. properties and fields — `lastPricedAt` / `consecutiveUnpricedPasses`: every reader and writer listed by `git grep` at the ref (writer `:1423-1425`, reader `:2037-2042`, carried in `storage.ts:5062-5065`, logged only).
  4. sibling producers of one label — the `ENTRY_WINDOW_REFUSE` line has two phases (birth, refresh); only refresh is touched.
  5. what a site MEANS — "priced" means three things today (supplier ok, decision usable, stamp written); P1 makes the stamp and the count mean the second.
  6. error paths — `repriceAtAsk` throws → `REPRICE_UNRESOLVED` (`:1306-1309`) unchanged; `readRetirementAsk` thrown read → `read_error:*`, already `ok: false`.
  7. a library's own behaviour — N/A, no library call is changed.
  8. files outside the TypeScript programs — `scripts/`: 0 readers of the columns (above).

## B. THE PLAN (each item points at its finding)

| # | item | from |
|---|---|---|
| **P1** | **One predicate, beside the decision.** Export from `rtb-price-retirement.ts` a pure `usableAsk(ask, decision)` returning the ok ask when `decision.action` is `inside` or `hold_breach`, else `null` — gated on the decision's `action`, never on a reason string (C-1: a new `unpriced` reason needs no edit). | A-1, A-4, C-1 |
| **P2** | **Every consumer in the block reads `usableAsk`, not `_rpAsk.ok`:** the shadow archive (row 1), `_tallyPricedHour` (row 2), `_rpPriced` (rows 3-4), the re-price (row 5). When the ask is ok but not usable, `_rpPriced` becomes `{ ok: false, reason: <the decision's reason> }`, so EntryWindow counts `skip_price_refused` with that reason (`signal_quality_evaluator.ts:357`, `:390-395`), the stamp is not written, and `consecutive_unpriced_passes` rises. `_tallyPriceOutcome` (row 0) and the retire branch are unchanged. | A-2, A-4 |
| **P3** | **Tests.** (a) `usableAsk` over all four actions and each `unpriced` reason, plus `ok: false`. (b) A source fence on the block: after `decideRetirement(`, no consumer reads `_rpAsk.ok` and each of the four sites reads the usable ask; `b-entry-gate-priced-pass.test.ts:22` keeps its stamp assertion. Each fence mutation-proved (revert one site → its test fails), and registered with the mutation-anchor checker if it uses anchors. | P1, P2 |
| **P4** | **Log line.** The `[B-RTB-REFRESH-LIVE-PRICE][PASS]` tally already carries `unpriced:ask_expired` (row 0); no new line. The EntryWindow skip line now names `ask_expired` / `stop_not_finite` when it fires, which is the Step-7 instrument for row 3. | A-5 |
| **P5** | **Deploy placement:** after D's P6/P8 collection window closes; never inside it; never in D's build (A-6, C-3). Step 6 names every open window at that time. No `DEPLOY_WINDOWS` row is filed at this step: E's verification is a read of log lines over a set count of passes, not an observation window — Step 7 reads the first 24 hours of `PASS` tallies and EntryWindow skips after E serves. If Langston rules that is a window, the row is filed before Step 3. | A-6 |
| **P6** | **Step 10 owes:** `SYSTEM_MANUAL.md:760`/`:762` say "an ask the retirement decision rules usable (inside, or holding a breach)" instead of "admissible"; `SYSTEM_IMPACT_MAP.md:686` gains the predicate; `B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:7` gets a dated note that its first clause now matches its enumeration; the progress report §7 records increment E. | A-3 |

**C-2 (its own increment):** this document is E's Step 2; Step 4 reviews E's diff alone.
**C-4 (the P7 hourly count, Langston's rider):** outcome 1, not outcome 2 — P7's definition enumerates `ask_expired` as unpriced (A-3). The P7 r6 read that closed 2026-12-17 (row 150: P2 FAIL, P3 FAIL, P4 PASS; 300,000 ms retained) is not re-graded; its priced counts included any `ask_expired` passes, and E changes the instrument only from E's deploy forward.
**KD-207 r4:** the `B-ENTRY-GATE` plan row does not carry the per-item rule (rows 99 and 121 do). No calibration stream, threshold or setting changes: E changes which passes count as priced, under the existing definitions. The edge-finding method is not loaded on that basis; if Langston rules a gate input change needs it, it is loaded before Step 3.

**UNAUDITED:** none. Every plan item points at a finding above.

**Judgement calls to attack:** (i) gating the shadow row (row 1) — it is measurement only, and dropping it loses a measurement at an unusable price; I hold that is the point. (ii) `stop_not_finite` moving to unpriced on the stamp (A-4). (iii) no `DEPLOY_WINDOWS` row (P5).

## Plain-language summary

When the ready-to-buy queue checks a waiting signal against the live price, it first decides whether that price is still fresh enough to trust. Sometimes the price was fresh when it was read but went stale a second later, before the decision was made. The decision correctly calls that price unusable, but four other parts of the same check still use it: they re-price the plan with it, judge the entry window with it (which can delete the signal), mark the signal as "recently priced" so it can be promoted, and count it as priced in the hourly record. Increment E makes all of them follow the decision. It has been seen at least 17 times in three weeks, all on xStocks. It ships only after increment D's measurement window closes, so it cannot disturb that measurement.
