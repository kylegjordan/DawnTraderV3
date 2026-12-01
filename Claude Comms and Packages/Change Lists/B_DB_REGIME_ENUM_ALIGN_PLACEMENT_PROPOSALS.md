# B-DB-REGIME-ENUM-ALIGN (#1263): two placement proposals for Kyle's list

**Owner:** ANALYST Claude (CC-C). **Date:** December 1, 2026. **Status:** PROPOSALS ONLY. These are not slots. PM runs the slot check and takes them to Kyle (KD-119; the 2026-10-19 "no new batch without Kyle's agreed list" rule).

**Sources read for this note:**
- KD-110, KD-119 and KD-121 in the PM decision ledger.
- The Coltrane-approved KD-119 pack, §3.3, §4 and §6. It is held at `review/b-db-regime-enum-align-kd121-step11` · `85717672112fe851a61a033948a58ca9ec74d0a4`.
- Sprint to Live Plan rows 78, 103, 107a, 108, 123, 124c and 125.
- The after-live list, `PRE_LIVE_SPRINT.md`, under "Legacy and dead-code cleanup".

The technical end state is Coltrane's PROCEED at `0ee3b49f1`. It is not reopened here. Only the placement is proposed.

## Proposal 1: typed cost-environment capture (pack row 9's replacement)

**What it is:** a capture-only table that records broad market friction (fee, spread and slippage) over time, per asset class. Each row carries:
- explicit units;
- the paper/live mode, using the two-value contract;
- provenance;
- its own retention.

It has **no sizing, DSE or ranking consumer.** The old `startCostTelemetryLoop`/`persistCostSnapshot` writer is not restarted. It is deleted only after this replacement lands (pack §4 row 9).

**Why it is worth a slot:** the 168-hour cost endpoint returned zero snapshots (pack §3.3). Per-decision cost fields are still captured, but they cover only the signals that got selected, so they are selection-biased. The broad friction series is the part currently being lost. Kyle's KD-119 words: avoid lost data "at all costs".

**Proposed home:** its own small batch, owner CC-C, in the learning-data wave of the Sprint to Live Plan. It goes immediately after row 124c (CC-C's news and alt-data capture) and before row 125 (the accumulation gate). That keeps it on the capture-before-tuning side of the plan. Rows 107a and 108 are related contracts, not homes (pack §6).

**Trade-off Kyle should see:** each day before it starts is another day of broad friction history not recorded. It does not block go-live. If Kyle wants less history lost, the alternative is to move it ahead in CC-C's own queue, after the KD-121 replay proof (plan row 17). Either way, the dated xStock observations and the open-trade/faulty-close work keep their places.

## Proposal 2: cleanup of the dormant January limb (pack rows 1–12, the cascade helper and the DSE boundary)

**What it is:** deletion in two phases.
- **Phase 1:** rows 1, 3–8 and 10–12, the module-level `rehydrateTelemetryState` helper with its cascade methods, empty-state timer and tests, and the adjacent DSE engine, diagnostics routes and `applyDSEMultiplier`. All of these are delete-after-hold in pack §4.
- **Phase 2:** the old bodies of rows 2 and 9. These go **only after** their replacements exist: the KD-121 replay design for row 2, and Proposal 1 for row 9.

**Proposed home:** a named entry in the after-live "Legacy and dead-code cleanup" group of `PRE_LIVE_SPRINT.md`, owner CC-C, beside the existing `#1263 residue` entry. The row-78 dead-code reachability census (Infra Claude) rules on it first, under KD-16:
- whatever the census cannot isolate from paper or live trading is removed before live;
- the rest waits until after live.

⚠️ **One item the census must look at specifically.** The module-level `rehydrateTelemetryState` helper **is invoked at runtime.** It writes a 57-byte empty file every 60 seconds and sets a shared flag (pack §4). That is the one piece of this limb that actually runs.

**Why not delete now:** KD-119 approved neither delete-all nor a pre-live rebuild, and every other row has zero production callers.

## What does not change

- The KD-119 no-delete hold stands until Kyle places Proposal 2.
- KD-121 placed only the replay proof.
- No deletion, reconnect, rebuild, deploy or mode change is implied by this note.
- #1263 Step 11 stays open until both placements are decided. After that come the rebuild of the eight held documents on the actual shared parent and Coltrane's (or Langston's) completion confirmation.
