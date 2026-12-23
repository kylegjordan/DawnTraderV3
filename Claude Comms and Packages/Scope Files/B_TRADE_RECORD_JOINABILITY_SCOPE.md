# B-TRADE-RECORD-JOINABILITY — SCOPE r2 (CC-B, 2026-12-23)

**change-class: architecture**

> The repairs add a join key to a learning table's writer (a column, with its migration) and may add a
> key to the signal-evaluation archive. Both are schema-and-writer changes on calibration records, which
> is what the System Impact Map and the System Manual exist to track.

**Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 114 (history `PHASE_19_PLAN.md:583`, row 2.4g-4, placed 2026-09-13) · **owner:** CC-B · **reviewer:** Langston · **PM routing:** overnight queue item 3, 2026-12-23 19:06Z (offline, no staging read). **KD-207 r4** (row text): qualified before the first use of its own fields, after row 100; Step 2 declares outcome-neutral or epoch-resetting with streams and cells (§6).
**Graded ref for this revision:** `origin/migration/aws-supabase` at the commit that carries it; every line below was re-read at `7b7413e81`.

**r1 → r2 (Langston `1585380715174953142`, CHANGES NEEDED):** the corpora list lacked `RUNNING_ISSUES.md`, where member (i) is `#617` (OPEN since 2026-07-30) with a ruled home, a decided carrier, a measured-absent consumer and a settled backfill. r2 carries all four, records the home supersession, takes the column, routes (iii)/(iv) with the corrections, splits the row-104 ordering to OBJ-1, and fixes the stale line citations in the code comments.

---

## 1. WHAT THIS IS FOR

Our trade and evaluation records are written per table and per stage, and in two places they cannot be joined to each other. For member (i) the claim is `#617`'s, verbatim: *"the linking id is resolved IN-PROCESS at close and then DISCARDED — never persisted onto the alternates row"*, and *"NO CONSUMER HAS BEEN IDENTIFIED … The value claimed is auditability of the `calibration_state` tag, nothing more."* (Langston re-derived the consumer absence: the ablation aggregator's three queries touch only `exit_strategy_alternates` with every dimension denormalised onto the row and no parent join; `routes.ts:8956` and `analytics.tsx:2606` are display.) The batch is worth doing because the loss is **free forward, unrecoverable backward** (`#617`): every row written from the fix on can carry the id; no row already written ever can.

## 2. THE FOUR MEMBERS AT THE REF

| # | as filed (2.4g-4) | today | disposition |
|---|---|---|---|
| (i) | `vts_open_trades` ↔ `exit_strategy_alternates` id-space split | **stands, and is `#617`.** The writer stores `trade_id: ctx.tradeId` (`exit-strategy-replay-service.ts:279`). The closed-trade id is rebuilt at **`vts-service.ts:953`**: *"``id: `vts_${tradeData.symbol.replace('/', '_')}_${tradeData.exitTime}` ``"* — not `:816`, which is a signature parameter. The open id is in hand as `ctx.vtsOpenTradeId` and is used only by `resolveCalibrationState` (`:251-268`), never stored. Shadow opens carry a third form, `shadow_<class>_<ms>_<rand>` (`vts-runner.ts:1141`). | **in scope — OBJ-1** |
| (ii) | archive stage split: probability at `pre_filter`, geometry at `sqe`/`admitted`, joint empty | **re-derive at Step 2.** Since B-NETEV-REFUSAL-INSTRUMENT (2026-12-07) the refusal stages carry an attempt id at `gate_decision.signalId` (`signal-eval-archiver.ts:31`), beside the archive row's own `id`/`takeArchiveId` (`:36-44`); whether `pre_filter` and `sqe`/`admitted` rows for one evaluation share any key is not established. | **in scope — OBJ-2** |
| (iii) | `realDiAtOpen` NULL on all 3,685 rows it is stamped on | the stamp exists in both lanes (`vts-runner.ts:2686`, xStock `eval-cycle.ts:1234`); **row 99a `B-VTS-CRYPTO-DI-CARRY` (#1273) owns the crypto carry repair** and is **PARKED — Step 5 done, before Step 6, behind the first staging release.** ⚠️ 99a repairs the CRYPTO carry, while its own row measures *"xStock 4,246 of 4,267"* carrying it — so if the 3,685 NULL rows are not crypto-only, 99a does not reach all of them. **Step 2 states the 3,685's composition by class.** | **added to an existing batch (row 99a)** if crypto-only; if not, the non-crypto part is folded back here at Step 2 (disposition 1). |
| (iv) | xStock shadow writer stamps `atrAtOpen = 0` on 1,029 of 1,029 | **row 196a `B-XSTOCK-ATR-RECORD` (CC-C) objective 3** is exactly this: PASS = xStock shadow rows in `vts_open_trades` with `context.atrAtOpen > 0` (baseline 4,319 rows / 361 symbols all zero; crypto-shadow control 306/306 positive); 196a is at Step 7 (deployed `864127d7c`), xStock cells waiting on the market reopen. | **added to an existing batch (row 196a)**, with two corrections handed to CC-C in one post: `stampInput(input.atrAtOpen, 0)` (`vts-runner.ts:1147`) is a stand-in, not an unconditional zero — the repair lands at the caller (`ready_to_buy_service.ts:2607`); and the row already persists `atrProvenance: _shadowAtr.provenance` (`:1182`), so the read can split `measured` from `defaulted` without a `> 0` threshold. Key per sink: `context->>'atrAtOpen'`. |

⚠️ **The withdrawn member stays withdrawn:** `diAtOpen` was ruled WRONG OBJECT by Langston (plan row: *"at the VTS writer the `50` is a deliberate, documented live trailing-engine input with `realDiAtOpen` beside it as the honest capture"*).

**Owed at Step 2 for (i):** one query pins which id `#617`'s strategy-bearing example (`vts_TON_USD_morning_star_1779279209418`) is. `:953` builds the closed id with **no** strategy segment, so that form is almost certainly the open/signal id, not the closed id `#617` calls it. This stops a Step-3 implementer reading the wrong id as the source.

## 3. ARCHITECTURAL READ (1.a) — owed in full at Step 2

- `exit_strategy_alternates`: writer `exit-strategy-replay-service.ts` (caller `vts-service.ts:1147` import, `:1168` call), readers `exit-strategy-ablation-aggregator.ts` (`:120-165`) and the `routes.ts:8956` stats route (display, `analytics.tsx:2606`). **No `pgTable` for it at the ref** (164 defs in `shared/schema.ts`, Langston's count; control `closed_trades:1797`) — a raw manual migration, no schema edit, writer stays raw SQL.
- signal-evaluation archive: System Impact Map component 6 and System Manual `:12362` (the `reject_stage` enum and which stages each lane captures).
- **Gap to check at Step 2:** whether either map states that alternates rows cannot be joined to their trade; if neither does, Step 10 records the key.

## 4. PROVENANCE READ (1.b)

**Corpora searched:** **`RUNNING_ISSUES.md` `#617` (`:2511`, read heading to next heading)**, `PHASE_19_PLAN.md:583`, `PHASE_HISTORY.md:1200`, `B_GEOMETRY_REACH_BASELINE_SCOPE.md` (`:73`, `:93`, `:108`, `:177`) and its pre-audit (`:230`, `:315`), its completion report `:138`, the row 99a and 196a scopes, the retention migrations, `git log -S` per symbol (not path-limited).

| component | tier | intent | disposition |
|---|---|---|---|
| `exit_strategy_alternates` writer | 1 | B73 exit-strategy replay: 12 variant exits per close for ablation; B-XSTOCK-CALIB F-NOW (2026-06-01) added `vtsOpenTradeId` for `calibration_state` only, and its comment records that `tradeId` never equals the open id. `#617`: *"THE MISMATCH IS DELIBERATE AND NAMED IN CODE, not drift … addressed at the write layer."* | **(2) relevant, needs updating** — store the open id |
| `vts-service.ts` closed-id rebuild (`:953`) | 2 | the closed-trade id built from symbol + exit time | (1) — not changed; the fix stores the open id beside it |
| archive stage rows | 2 | P19-B5a added reject stages; each stage writes its own row | owed at Step 2 |

**`#617`'s home is superseded here, in writing.** `#617` reads *"HOME: its own small OBJ scoped ALONGSIDE `B-TRADE-RECORD-RETENTION` … Owner CC-A."* Row 2.4g-4 (2026-09-13) placed the member in this batch under CC-B, and this scope is that placement. The `#617` entry is annotated in this commit to point here.

**Retention window — two numbers, pinned:** `#617` cites a 90-day sweep (the original seed, `2026-05-10-b79-0g-tx-data-lifecycle-seed.sql:21`, `90`). The retention batch's leg 1 re-seeds it to `365` (`2026-07-30-b-trade-record-retention-leg1-extend-gc-window.sql:73`), written the day `#617` was filed; plan row 1e says leg 1 is live. **Step 2 reads the live value** (a migration in git is not proof it ran), because it sizes what the row-104 wait costs: every day before OBJ-1 deploys is a day of alternates rows that can never be linked once their parent is swept.

## 5. NUMBERED OBJECTIVES

### OBJ-1 — EVERY VTS-SOURCED ALTERNATES ROW CARRIES ITS OPEN TRADE'S ID
A nullable column `parent_open_trade_id`, with an index, added by a raw manual migration plus rollback, both in git, on the `server/migrations/manual/B82_asset_class_indexes.sql` / `_rollback.sql` pattern (MANIFEST entry per the repo convention). The writer assigns `ctx.vtsOpenTradeId` at `exit-strategy-replay-service.ts:279` (`#617`'s fix shape). A column, not a `metadata` key: `#617` ruled it; `metadata` is the replay engine's per-variant blob (it would duplicate the id twelve times per close inside another producer's shape); `calibration_state` is this table's exact precedent for a parent-derived value; and joinability needs an index. Paper-sourced replays have no open id and the reason is already a column (`trade_source='paper'`) — no second reason field.
The same diff corrects the stale comments the next reader opens, each with its line text quoted: `exit-strategy-replay-service.ts:47-48` (cites `:816` for the rebuild; it is `:953`), `:56` (*"The sole caller (vts-service.ts:967)"*; it is `:1147`/`:1168`), and `:242` (cites `:816` again, a third instance found at this ref).
**VERIFY:** a unit test that fails on today's writer (no parent id stored) and passes after; at Step 7, `dt-sql` reads over alternates rows written after deploy: `parent_open_trade_id IS NULL AND trade_source='paper'` is the passing paper case, `IS NULL AND trade_source='vts'` is the failure, and a join of the VTS rows to `vts_open_trades` on the stored id returns every one (count with its denominator). **No backfill:** `#617` settled it — *"the value was never on disk."*

### OBJ-2 — THE ARCHIVE STAGE SPLIT: RE-MEASURE, THEN KEY IT IF STILL SPLIT
Step 2 establishes, from the writer code, what key (if any) the `pre_filter` row and the `sqe`/`admitted` row of one evaluation share today. If none, the archiver stamps one evaluation id on every stage row it writes for that evaluation.
**VERIFY:** a unit test that drives one evaluation through two stages and asserts both rows carry the same id; at Step 7 a join over a post-deploy window returns joint rows (count with its denominator per lane).

### OBJ-3 — (iii) AND (iv) CHECKED WHERE THEY ARE OWNED
No code here. The completion report quotes row 99a's and row 196a's Step-7 results for `realDiAtOpen` and shadow `atrAtOpen`; a member either owner shows still broken returns to this batch.

## 6. ORDERING, KD-207 r4, EDGE-FINDING METHOD

- **Row-104 ordering binds OBJ-1 only.** `B_GEOMETRY_REACH_BASELINE_SCOPE.md:108` places row 104 `B-EXCURSION-RECORD` *"AHEAD of B-TRADE-RECORD-JOINABILITY — same tables, and the joinability work must not land first and be re-opened"*: a migration-ordering constraint on the hand-written migrations both batches make against `vts_open_trades` and `exit_strategy_alternates`. Row 104 is **PARKED — Step 5 done, before Step 6, behind the first staging release.** OBJ-2's object (`signal_eval_archive`, `signal-eval-archiver.ts`) is outside row 104's corpus, so the park blocks neither objective's Step 2 nor OBJ-2's Step 3. Step 2 declares the split if OBJ-2 is to ship first.
- **KD-207 r4 — outcome-neutral expected, streams and cells named:** no trading decision reads either new key. Streams touched: the `exit_strategy_alternates` rows (the ablation aggregator reads only its existing columns, so its output is unchanged) and the `signal_eval_archive` rows (a new key; no calibration reader). Cells: none. Step 2 confirms each reader at the ref.
- **Observation window:** OBJ-1's and OBJ-2's Step-7 reads count rows written after deploy. If Step 2 sets either as a wait for a quantity of closes or a period, the `DEPLOY_WINDOWS.jsonl` `open` row lands in the Step-2 commit (KD-56).
- **Edge-finding method:** not loaded — no threshold, gate or score changes.

## 7. OUT OF SCOPE
- Back-filling historical rows (settled impossible, `#617`).
- Row 104's excursion fields (its own batch, ahead of this one).
- Staging reads before Step 2 clearance.
