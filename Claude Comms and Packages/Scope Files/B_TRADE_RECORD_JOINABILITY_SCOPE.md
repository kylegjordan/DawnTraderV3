# B-TRADE-RECORD-JOINABILITY — SCOPE r1 (CC-B, 2026-12-23)

**change-class: architecture**

> The repairs add a join key to a learning table's writer (and possibly a column, with its migration)
> and may add a key to the signal-evaluation archive. Both are schema-and-writer changes on calibration
> records, which is what the System Impact Map and the System Manual exist to track.

**Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 114 (batch id already in its cell; history `PHASE_19_PLAN.md:583`, row 2.4g-4, placed 2026-09-13) · **owner:** CC-B · **reviewer:** Langston · **PM routing:** overnight queue item 3, 2026-12-23 19:06Z (Step 1 offline, no staging read). **KD-207 r4** (row text): qualified before the first use of its own fields, after row 100; Step 2 declares outcome-neutral or epoch-resetting with streams and cells. **Ordering:** `B_GEOMETRY_REACH_BASELINE_SCOPE.md:108` places row 104 `B-EXCURSION-RECORD` *"AHEAD of B-TRADE-RECORD-JOINABILITY — same tables, and the joinability work must not land first and be re-opened"*; row 104 is Step 5 done, not deployed. This batch's Step 3 code waits for row 104 to be live.

---

## 1. WHAT THIS IS FOR

Our trade and evaluation records are written per table and per stage, and in two places they cannot be
joined to each other, so any study that needs both halves (an exit alternative against its trade; a
signal's probability against its geometry) gets an empty join. Row 2.4g-4 named four members in two
classes; this scope re-derives each at today's ref before proposing work.

## 2. THE FOUR MEMBERS AT THE REF (`origin/migration/aws-supabase`, HEAD `3d501df62`)

| # | as filed (2.4g-4) | today | disposition |
|---|---|---|---|
| (i) | `vts_open_trades` ↔ `exit_strategy_alternates` id-space split: 0 of 200 sampled ids match | **stands.** The writer stores `trade_id: ctx.tradeId` (`exit-strategy-replay-service.ts:279`); its own comment `:45-50`: *"`tradeId` is rebuilt from symbol + exit-time in vts-service.ts persistRealPriceTrade … so it never equals the open id."* The open id is in hand as `ctx.vtsOpenTradeId` and is used only to look up `calibration_state` (`:251-256`), never stored. Shadow opens carry a third form, `shadow_<class>_<ms>_<rand>` (`vts-runner.ts:1141`). | **in scope — OBJ-1** |
| (ii) | archive stage split: probability at `pre_filter`, geometry at `sqe`/`admitted`, joint empty | **re-derive at Step 2.** Since B-NETEV-REFUSAL-INSTRUMENT (2026-12-07) the refusal stages carry an attempt id at `gate_decision.signalId` (`signal-eval-archiver.ts:31`); whether `pre_filter` and `sqe`/`admitted` rows for one evaluation now share any key is not established. | **in scope — OBJ-2** |
| (iii) | `realDiAtOpen` NULL on all 3,685 rows it is stamped on | the stamp exists both lanes (`vts-runner.ts:2686`, xStock `eval-cycle.ts:1234`); the crypto carry that should feed it never reached the kernel — **row 99a `B-VTS-CRYPTO-DI-CARRY` (#1273) owns that repair** (plan row text: *"0 of 610 non-shadow crypto opens in 14 days carry it, xStock 4,246 of 4,267 do"*), Step 5 done, deploy held. | **added to an existing batch (row 99a)** — this batch does not re-fix it; row 99a's Step 7 is its check. If 99a's Step 7 shows `realDiAtOpen` still NULL on a lane, it comes back here. |
| (iv) | xStock shadow writer stamps `atrAtOpen = 0` on 1,029 of 1,029 | the shadow writer still defaults it (`vts-runner.ts:1147` `stampInput(input.atrAtOpen, 0)`), but **row 196a `B-XSTOCK-ATR-RECORD` (CC-C) objective 3 is *"RTB shadow trade carries it"*** (`B_XSTOCK_ATR_RECORD_SCOPE.md:64`), deployed `864127d7c` 2026-12-05, at Step 7. | **added to an existing batch (row 196a)** — same rule as (iii). |

⚠️ **The withdrawn member stays withdrawn:** `diAtOpen` was ruled WRONG OBJECT by Langston (plan row: *"at the VTS writer the `50` is a deliberate, documented live trailing-engine input with `realDiAtOpen` beside it as the honest capture"*).

## 3. ARCHITECTURAL READ (1.a) — owed in full at Step 2

- `exit_strategy_alternates`: writer `exit-strategy-replay-service.ts` (sole caller `vts-service.ts:1147`), readers `exit-strategy-ablation-aggregator.ts:130-161` and the `routes.ts:8956` stats route. The System Impact Map entry for the replay service and the aggregator is read at Step 2 for every downstream consumer of `trade_id`.
- signal-evaluation archive: System Impact Map component 6 (`:2404`) and System Manual `:12362` (the `reject_stage` enum and which stages each lane captures).
- **Gap to check at Step 2:** whether either map states that alternates rows cannot be joined to their trade; if neither does, Step 10 records the key.

## 4. PROVENANCE READ (1.b)

**Corpora searched:** `PHASE_19_PLAN.md:583`, `PHASE_HISTORY.md:1200`, `B_GEOMETRY_REACH_BASELINE_SCOPE.md` (`:73`, `:93`, `:108`, `:177`) and its pre-audit (`:230`, `:315`), its completion report `:138`, the row 99a and 196a scopes, `git log -S` per symbol (not path-limited).

| component | tier | intent | disposition |
|---|---|---|---|
| `exit_strategy_alternates` writer | 1 | B73 exit-strategy replay: 12 variant exits per close for ablation; B-XSTOCK-CALIB F-NOW (2026-06-01) added `vtsOpenTradeId` for `calibration_state` only, and its comment records that `tradeId` never equals the open id. Nobody decided the table should be unjoinable; it is a side effect of the id being rebuilt at close. | **(2) relevant, needs updating** — store the open id |
| `vts-service.ts persistRealPriceTrade` id rebuild | 2 | the closed-trade id built from symbol + exit time | (1) — not changed; the fix stores the open id beside it |
| archive stage rows | 2 | P19-B5a added reject stages; each stage writes its own row | owed at Step 2 |

## 5. NUMBERED OBJECTIVES

### OBJ-1 — EVERY ALTERNATES ROW CARRIES ITS OPEN TRADE'S ID
The writer stores the open-trade id it already holds (`ctx.vtsOpenTradeId`) in a column or a `metadata` key decided at Step 2 (a column needs a migration plus rollback, both in git; MANIFEST entry). Paper-sourced replays, where no open id exists, store an explicit null with the reason, never a fabricated id. Shadow trades: Step 2 states whether shadow closes reach this writer and which id they carry.
**VERIFY:** a unit test that fails on today's writer (no open id stored) and passes after; at Step 7, a `dt-sql` join of new alternates rows to `vts_open_trades` on the stored id returns every VTS-sourced row (count with its denominator), and the paper-sourced rows carry the null-with-reason. Historical rows are not back-filled unless Step 2 shows the open id is recoverable exactly.

### OBJ-2 — THE ARCHIVE STAGE SPLIT: RE-MEASURE, THEN KEY IT IF STILL SPLIT
Step 2 establishes, from the writer code, what key (if any) the `pre_filter` row and the `sqe`/`admitted` row of one evaluation share today. If none, the archiver stamps one evaluation id on every stage row it writes for that evaluation.
**VERIFY:** a unit test that drives one evaluation through two stages and asserts both rows carry the same id; at Step 7 a join over a post-deploy window returns joint rows (count with its denominator per lane).

### OBJ-3 — (iii) AND (iv) CHECKED WHERE THEY ARE OWNED
No code here. The completion report quotes row 99a's and row 196a's Step-7 results for `realDiAtOpen` and shadow `atrAtOpen`; a member either owner shows still broken returns to this batch.

## 6. EDGE-FINDING METHOD
Not loaded: no threshold, gate or score changes. The repairs add keys to learning records; no trading decision reads them. Step 2 declares the change **outcome-neutral** (expected) and names the streams.

## 7. OUT OF SCOPE
- Back-filling historical rows without an exact key.
- Row 104's excursion fields (its own batch, ahead of this one).
- Staging reads before Step 2 clearance.
