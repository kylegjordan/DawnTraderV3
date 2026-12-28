# B-RTB-REFRESH-INCARNATION — SCOPE (r1)

change-class: architecture

**Batch:** `B-RTB-REFRESH-INCARNATION` · **Issue:** `#1275` · **Owner:** NEW Claude (CC-B) · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 99b; `MASTER_PLAN.md` §2 NEW item 6 · **Agreed:** Kyle KD-258 (2026-12-23, relayed by PM `1585260968110465127`, ACK `1585261098700120096`) · **Order:** live before row 106 Step 7 and before row 100 · **Written:** 2026-12-23, Step 1, at `origin/migration/aws-supabase` `c3c44dc81` (every `path:line` below is at that ref).
**Card:** `PVTI_lAHODmulEM4BfQP4zhUSCYU` (Scope).

**Why the change-class is architecture.** It changes who wins when two writers touch one RTB row: the refresh's end-of-pass write and delete stop matching on the row id alone, and promotion stops opening a copy it did not rank. That is the queue's lifecycle contract (System Manual §19.0 "a re-issue REPLACES it, in full", §19.2 claim/finalize), the same class its sibling `B-RTB-PROMOTION-RETRY-STORM` (`#1136`) declared. **No threshold, gate, score or trading number changes**, so the edge-finding method does not apply (KD-184 "When it applies": nothing here fits, sets or changes a number the SQE, the RTB pool, sizing or exits use).

---

## 1. What this batch is for

A strategy can re-issue a signal for a setup that is already queued. Since `#1190` the re-issue **replaces** the queued copy, keeping its row id (newest wins, System Manual §19.0). The RTB refresh reads every queued row once at the start of a pass, works on them for about 1-5 seconds, and then writes all its results and deletes in one go at the end, **matching on the row id alone**. So a re-issue that lands during a pass is overwritten with the **old** copy's metadata, status, confidence and (after a re-price) maker/taker decision, or is **deleted** on the old copy's verdict. Separately, the engine opens the copy it ranked while promotion re-reads the row by id, so a re-issue between rank and claim can be opened on the old plan.

Measured reach (`#1275`, PM's 7.4-day read): about 6.6 cases a day, an upper bound; no trade in that window is shown to have opened on overwritten values; the delete arm had 0 cases against a positive control of 239 delete markers. Langston ruled it a real defect, its own batch (`1585226797388406866`), and wants it live before row 106's Step 7 because row 106's join key (`metadata.decisionSignalId`) is one of the values the clobber reverts.

**The finished outcome:** the refresh writes back and deletes only the exact copy it read; promotion opens only the copy the engine ranked; every time a newer copy wins, it is counted and logged instead of being silently overwritten.

---

## 2. Objectives and how each is verified

| # | objective | verification |
|---|---|---|
| **OBJ-1** | **The refresh's write-back is incarnation-scoped.** Each update the pass queues carries the `queued_at` it read; `updateRtbSignalsBatch` (`server/storage.ts:5191`) writes only where `id` **and** `queued_at` (and `mode`) match. A zero-row result means the row was re-issued (or removed) after the read: nothing of the old copy is written. | Unit: a real pass snapshot, then a real `upsertRtbSignal` re-issue, then the real batch write ⇒ 0 rows written, the new copy's metadata, status, confidence and decision columns intact. Mutation: drop the `queued_at` condition ⇒ that test goes red. |
| **OBJ-2** | **The refresh's bulk delete is incarnation-scoped.** Each delete carries its `queued_at`; `deleteRtbSignalsByIds` (`server/storage.ts:5213`) deletes only where `id` **and** `queued_at` match. A zero-row delete leaves the newer copy queued. What happens to that row's refresh state and latch on a zero-row delete is decided at Step 2 and stated (today the `finally` at `server/core/rtb/ready_to_buy_service.ts:1441-1448` drops the state of every id it tried to delete). | Unit: snapshot, re-issue, delete ⇒ 0 deleted, the new copy is still queued and promotable. Mutation as OBJ-1. |
| **OBJ-3** | **Promotion opens only the copy it ranked.** The engine hands promotion the ranked copy's `queued_at` (`server/services/active-execution-engine.ts:7399`); `promoteSignal` (`ready_to_buy_service.ts:1844`) refuses with a new outcome when the row it reads (`:1859`) carries a different `queued_at`. The refusal is not charged, not parked, and leaves the row queued for the next rank. The new outcome joins `PROMOTE_REFUSAL_KIND`. | Unit: rank, re-issue, claim ⇒ the new refusal, no open, no charge, the row still queued; the next rank opens the new copy. Census at Step 2: every caller of `promoteSignal` (one today, `:7399`). |
| **OBJ-4** | **Every averted overwrite is counted and visible.** The zero-row outcomes of OBJ-1, OBJ-2 and OBJ-3 are counted per mode and asset class and logged with the symbol, strategy and both `queued_at` values. Where the counts are read (a pass log line, the refresh metrics, or an existing read route) is settled at Step 2; no new staging page. | Unit: each arm ticks its own counter once. Step 7: the counters on staging, read against the expected rate (about 6.6 a day at the bound). |
| **OBJ-5** | **The record says what the writers do.** The `updateRtbSignalsBatch` doc comment says "single transaction" (`server/storage.ts:5189`); the body is a per-row loop with no transaction (`:5195-5205`), although the originating directive specified one. Step 2 decides whether the write should be one transaction or stay per-row, and the comment then states what it does. System Manual §19.0 and the System Impact Map RTB entry record the refresh's incarnation rule beside the re-issue rule. | Step 4 review of the comment and the documents; the §19.0 text names the refresh. |
| **OBJ-6** | **Live on staging before row 106 Step 7 and row 100, verified there.** | Step 7: (a) the counters exist and read; (b) a positive control, at least one averted write-back in a window long enough to expect one at the measured rate, or the window is reported as UNEXERCISED; (c) no reconfirmed paper row whose `metadata.lastReconfirmedAt` predates its `queued_at` (the clobber's signature), read in repeated samples, not one snapshot. |

---

## 3. Architectural read (1.a) — what the two maps say

- **System Manual §19.0** (`SYSTEM_MANUAL.md:6001`) states the re-issue contract in full: the upsert replaces levels, sizing, metadata and the pricing decision, resets `status` and `queued_at`, and keeps `signal_id`. **It is silent on the refresh's write-back racing a re-issue.** That silence is a governance gap, closed by OBJ-5.
- **System Manual §19.2 / §19.3** (`:6042`, `:6077`) record `#1136`'s claim and finalize: the claim's delete is scoped to the row's `queued_at` (`:6066`). The refresh's two batch writers were left id-only; this batch brings them under the same rule.
- **System Impact Map** RTB entry (`SYSTEM_IMPACT_MAP.md:677-687`) and its cross-cutting state rows **S6** (`signalRefreshStates`, the per-signal latch, keyed `${mode}:${signalId}`, `:161`) and **S32** (`claimedRows` / `pendingDeletes` / `memoryParks`, `:185`). S6 matters here: a re-issue keeps `signal_id`, so the old copy and the new copy share one refresh-state entry; OBJ-2's latch decision is about that sharing.
- **Census at this ref — every writer of `rtb_signals` in `server/` (tests excluded):** insert/upsert `storage.ts:5040` (one caller, `ready_to_buy_service.ts:3056`); deletes `storage.ts:5181` (`deleteRtbSignals`, incarnation-capable, used at `ready_to_buy_service.ts:1007, 1802, 1909, 2002, 2058, 2156, 2184, 2708`) and `:5217` (`deleteRtbSignalsByIds`, id-only, one caller `:1439`); updates `:5198` (`updateRtbSignalsBatch`, id-only, one caller `:1456`), `:5231` (`incrementPromotionAttempts`) and `:5244` (`parkRtbSignal`). Outside `server/`: one one-off backfill script, `scripts/b79-0n-rtb-backfill-asset-class.ts:129`. **Two writers are id-only and in scope; the two promotion writers are id-only on purpose (below).** Step 2 re-derives this list with the census aid and quotes its blind spots.

## 4. Provenance read (1.b)

**Corpora searched:** `RUNNING_ISSUES.md` (`#1275`, `#1190`, `#1136`, `#1189`), `BATCH_CATALOG.md`, the `#1136` scope and pre-audit, the B-ENTRY-GATE pre-audit, `git log -S` on both writers (not path-limited), and the originating directive under `attached_assets/` (pre-governance; `bridge/canonical/` holds no entry for the refresh's write-back).

**TIER 1 — behaviour changes**

- **`updateRtbSignalsBatch` and `deleteRtbSignalsByIds`** — introduced together by `89626f4b5` (2025-12-23), whose message reads verbatim: *"Implement batch database operations and concurrent processing to reduce RTB refresh cycle times by approximately 74%, from over 15 seconds to around 4-5 seconds."* The directive it implements (`attached_assets/Pasted--DIRECTIVE-8-8-4-A4-R10R-3-T3-RTB-Refresh-Optimization-_1766506541056.txt`) states the objective verbatim: *"Optimize the RTB refresh service to eliminate refresh cycle overlap and reduce total cycle time to < 10 s per micro-cycle"*, and specified the update as `this.db.transaction(...)` with `.where({ id: s.id })`. **Intent: performance.** It did not consider a concurrent admission writer; at the time a re-issue did not replace the row in full (that is `#1190`, 2026-10-17). **Disposition (2): relevant, needs updating to today's intent** (newest wins, `#1190`; incarnation-scoped deletes, `#1136`).
- **`promoteSignal`'s claim** — `#1136` (`B-RTB-PROMOTION-RETRY-STORM`, row 9j, 2026-12-04) replaced delete-on-promote with an in-memory claim and made its deletes incarnation-scoped by `queued_at` (comment at `storage.ts:5173-5175`: *"The upsert keeps id and signalId on conflict and rewrites queuedAt, so `queuedAt` is what tells the copy that opened from a re-issue."*). It reads the row by id (`ready_to_buy_service.ts:1859`) but does not compare that copy with the one the engine ranked. **Disposition (2).**

**TIER 2 — read or called, not changed**

- `deleteRtbSignals` with `queuedAt` (`storage.ts:5157-5184`) — `#1136` gate B-1(ii); the model for OBJ-1/OBJ-2. **(1) correct.**
- `upsertRtbSignal` (`storage.ts:5036-5098`) — `#1190`; its SET comment names what a re-issue keeps on purpose (`lastRefreshedAt`, `promotionParkedUntil`, `promotionAttempts`, `id`). **(1) correct.**
- `incrementPromotionAttempts` / `parkRtbSignal` (`storage.ts:5227`, `:5242`) — id-only **by design**: *"a re-issue keeps its park, #1136 C-4"* (`storage.ts:5053`). **(1) correct; out of scope.**
- The refresh's single-flight (`rtb-refresh-service.ts:234-236`, `this.isRefreshing`) — stops refresh overlapping refresh only (`#1275` What line). **(1) correct; it is not the admission latch and this batch does not make it one.**

## 5. Ledger check (§9.5(b-ii))

`#1275` is the home. Searched for the race under `mid-pass`, `between the read and the write`, `refresh.*re-issue` and `incarnation`: `#1136` scoped the dedup delete, claim and finalize but not the batch write-back or bulk delete; `#1189` (`B-RTB-REFRESH-LIVE-PRICE`) kept a deleting row latched until its delete (`ready_to_buy_service.ts:1426-1427`). Neither decided that the batch writers should stay id-only. No Kyle-approved decision is reversed here.

## 6. Questions for Langston at scope

1. **The priced-pass stamp survives a re-issue (adjacent, not in this scope unless you say so).** `last_priced_at` and `consecutive_unpriced_passes` are out of the upsert SET **on purpose** (B-ENTRY-GATE P7, `B_ENTRY_GATE_PRE_AUDIT.md:123`), and promotion requires a recent priced pass (`ready_to_buy_service.ts`, the P7 block at `:1918-1944`). So a re-issued plan inherits the previous copy's priced pass and can be promoted before any pass has priced its new levels. Once OBJ-1 lands, a mid-pass re-issue also stops receiving that pass's stamp, which is correct. Is the inherited stamp outcome (2), working as designed but unaddressed, for Kyle's list, or do you read it as intended? I propose no change in this batch.
2. **OBJ-2's latch on a zero-row delete.** Keep the existing drop (the `#1136` gate-B shape, which costs the surviving row its breach and shadow memory once), or keep the state when the row survived?
3. **OBJ-5: one transaction or per-row?** I lean per-row with the incarnation condition: a single transaction holds row locks across the whole batch while admissions wait, and per-row incarnation writes already make each row's outcome independent.

## 7. Out of scope

The admission upsert's contract (`#1190`); the promotion budget and park (`#1136` C-4); the refresh's pricing, SQE re-run and ranking; any staging page; row 106's code (its join key benefits from this batch and changes nothing); `#1274`.

## 8. Plan

Step 2 pre-audit and plan next, with the `DEPLOY_WINDOWS.jsonl` `open` row for OBJ-6's window. Steps 1-5 offline. Step 6 (deploy) is booked with PM so the fix is live before row 106 Step 7 and row 100, under KD-185.
