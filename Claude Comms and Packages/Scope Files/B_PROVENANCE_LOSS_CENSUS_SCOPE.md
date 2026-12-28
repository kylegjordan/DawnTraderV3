# B-PROVENANCE-LOSS-CENSUS — SCOPE r1 (CC-B, 2026-12-23)

**change-class: architecture**

> Declared at the stricter class on purpose. The first deliverable is a census (no code), but any
> outcome-1 repair it lands touches the shared price cache or the cost cache, which feed the RTB
> refresh, `chosen_net_ev`, the ranker and the [11.8B] open gate. If Langston rules every repair
> out of this batch, I re-declare `non_architecture`.

**Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 123 (batch id already in its cell) · **issues:** `#976` (the parent, amendments 1-2 and the 2026-12-04 cross-reference), `#624` (the global-regime stamp, folded by the W41 homing) · **owner:** CC-B · **reviewer:** Langston · **PM routing:** overnight queue item 2, 2026-12-23 19:06Z (Step 1 offline, no staging read). **KD-207 r4** (row text): its fields are qualified only after row 100, and its Step 2 declares outcome-neutral or epoch-resetting, naming streams and cells.

---

## 1. WHAT THIS IS FOR

A value whose freshness or origin has been stripped looks, to the code that reads it, exactly like a
fresh measurement. `#976` named the shape on 2026-08-31: *"a site that substitutes a previously-cached
value and passes it on stripped of the age/provenance the surrounding types carry — so a consumer
cannot tell a fresh measurement from a retained one."* It recorded six ways a return-site search
misses such sites and asked for a **write-side, type-shaped search first, then a three-outcome read
per instance that reaches the CONSUMER's guard** (amendment 1: *"TRACE THE GUARD BEFORE NAMING THE
CONSEQUENCE"*). Nobody has run that census. This batch runs it, settles each instance under rule 24,
and repairs the ones that are real defects.

## 2. STATE AT THE REF (`origin/migration/aws-supabase`, HEAD `47e66df3a`) — THE OLD SITES MOVED

| `#976` site as filed | today | status for the census |
|---|---|---|
| `cost-cache.ts:106-115` retained spread re-stamped fresh | `server/core/cache/cost-cache.ts:169` `spreadIn = existing.v.spread;` then `:178` `cache.set(key, { v: clamped, t: Date.now(), … })` — only on a crossed-book (negative) write | **stands, narrower** (negative-spread path only) |
| amendment 2: default written with a fresh stamp on a miss | `getOrSetCostMetrics` `:184-197` → `setCostMetrics` → `:178` fresh `t`; the B-5.1 no-entry refusal at `:166-167` fires only for a negative spread, so a default (≥ 0) IS cached | **stands** |
| `price-cache.ts:402-431` fresh stamp over stale bid/ask | rows now carry `sidesCapturedAtMs`, `venueObservedAtMs`, `sidesWriter` forward from `existing` (`price-cache.ts:523-537`, `:933-955`, `:1005-1013`; B-PRICE-SIDE-BY-JOB) | **probably dissolved** — re-derive with the consumer, do not assume |
| `getCachedPrice` has no age bound | `price-cache.ts:615-617` still returns the row with no TTL | **stands** — every consumer's guard owed |
| `signal-orchestrator.ts:2387` `|| 0` | amendment 1: caught two lines later; line has moved | re-locate, record as guarded |
| `#624` global-regime vote rebuilt empty on restart | stamp now `signal-orchestrator.ts:1587-1588`; method `telemetry-aggregator.ts:911`; store re-keyed by follow-up 2 (`4df40d4ec`, 2026-12-04) | **mechanism must be re-derived** after the re-key |

## 3. ARCHITECTURAL READ (1.a)

- **System Impact Map §2.5 cost cache** (`SYSTEM_IMPACT_MAP.md:509-527`): the readers table (seven sites, three of them never-null through `getOrSetCostMetrics`) and the 2026-12-04 warning: *"A READER CANNOT TELL A SEEDED DEFAULT FROM A MEASUREMENT HERE … `#976`'s seventh shape."* Blast radius MEDIUM.
- **System Impact Map price cache** (`:225`, `:441`, `:477-480`): one write site `storeRow`; `:441` *"NEVER RE-DERIVE THE KIND DOWNSTREAM"*.
- **System Impact Map telemetry store** (`:237`, `:948`): per-pair maps re-keyed `class|ticker`.
- **System Manual :927**: *"A cached crypto spread cannot be told apart from a default or a clamped value … the cache-side fix belongs to `B-PROVENANCE-LOSS-CENSUS` (sprint row 123)."* This batch owns that fix.
- **Gap flagged:** neither map lists `getCachedPrice`'s consumers with their age guards; the census produces that table and Step 10 lands it in the System Impact Map.

## 4. PROVENANCE READ (1.b)

**Corpora searched:** `RUNNING_ISSUES.md` (`#976` `:7059-7117`, `#624` `:2586-2630`, `#951`), `SYSTEM_IMPACT_MAP.md`, `SYSTEM_MANUAL.md`, `PHASE_19_PLAN.md:73` (row 3b.m, the original home, owner CC-C), `git log -S` on each symbol, not path-limited.

| component | tier | introducing commit, verbatim | later intent | disposition |
|---|---|---|---|---|
| `getOrSetCostMetrics` (default on miss) | 1 | `5c478bd16` 2026-01-09 *"Add new diagnostics for TEC costs and improve cost caching"* | B-4.5/B-5.1/P19-B7.2a comments `:187-193`; Directive 11.4H.4 widened scanner writes to remove *"the '50 Moderate Liquidity' artifact caused by cache-miss defaults"* (`#976` amendment 2) — the design treats the default as an artifact to minimise | **(2) relevant, needs updating**: the default may stay; its indistinguishability is the question |
| `setCostMetrics` retained-spread branch | 1 | B-5.1 (`#223`) comment `:133-147` | keep the prior good measurement on a crossed book | **(2)** if the census confirms a consumer reads the age |
| `getCachedPrice` | 1 | `c8db04ced` 2025-12-22 *"Introduce a unified price caching system for trading data"* | predates governance → `bridge/canonical/` read owed at Step 2 | owed per consumer |
| price-cache BBO carry-forward | 2 | B-PRICE-SIDE-BY-JOB | sides carry their own capture time | **(1)** pending re-derivation |
| telemetry class vote (`#624`) | 1 | `26be9a8c2` 2026-06-11 B-4.7 *"per-class dominant regime … idle/cold null semantics"*; code comment *"Returns null below MIN_CLASS_VOTE_PAIRS — CLASS_IDLE semantics."* | CC-C 2026-07-31: outcome 3 with an outcome-2 decision attached (Kyle's options a-d) | **decision item, Kyle's** — see §6 |

## 5. NUMBERED OBJECTIVES

### OBJ-1 — THE WRITE-SIDE, TYPE-SHAPED CENSUS (`#976`'s first deliverable)
Repo-wide, tests excluded, at a pinned ref: (a) every cache write whose timestamp is `Date.now()` while a value field comes from `existing`/`cached`/a prior row (mechanism (e)); (b) every write that stores a default or constant into a store a reader treats as measured (amendment 2); (c) every positional `price: number` / `spread: number` parameter boundary that drops an age the caller held (mechanism (g)); (d) every read of a provenance-free store with no age bound (`getCachedPrice` and peers). Each mechanism (a)-(g) gets its own search, its command and its count.
**VERIFY:** each search is mutation-proved — a planted instance of its shape in a scratch copy is found, so a zero means zero. The census table lists every hit with `path:line` at the ref; a mechanism with exactly one hit says so.

### OBJ-2 — THE THREE-OUTCOME READ, PER INSTANCE, REACHING THE CONSUMER'S GUARD
For each hit: the consumer(s), the guard each applies (or its absence, with presence-evidence), the provenance read, and one of rule 24's outcomes. **No consequence is named before the guard is traced.**
**VERIFY:** every row carries outcome + guard `path:line`; Langston re-derives a sample he chooses.

### OBJ-3 — `#624` RE-DERIVED AFTER THE 2026-12-04 RE-KEY
Does the class vote still rebuild empty on restart, and does the cold window still leave `globalRegime` absent at open? Code first, then a rate (Step 2/7, PM-cleared read).
**VERIFY:** mechanism with lines; rate with object, population and the boot markers, as CC-C's 07-31 table did.

### OBJ-4 — REPAIR THE OUTCOME-1 INSTANCES; ROUTE THE REST
Outcome 1 → fixed in this batch (expected first candidate: mark a seeded cost default as a default so readers can tell it from a measurement, which System Manual :927 already assigns here). Outcome 2 → an options paper to Kyle, no code. Outcome 3 → adapt or remove per rule 18. **Which repairs ride this batch is fixed at Step 2 from the census, not now.**
**VERIFY:** per repair, a test that fails on the old shape and passes on the new; the System Impact Map and System Manual entries updated at Step 10.

## 6. DECISIONS THAT ARE KYLE'S, NOT MINE
- **`#624` repair (options a-d in the 07-31 entry).** Kyle on 2026-07-30 asked for its own batch (`B-REGIME-STAMP-COLDSTART`); the W41 homing folded it here *"if that stands it splits out"*. This batch re-derives the mechanism and rate (OBJ-3) and brings the options back. **Whether the repair splits out is his call; I am not placing a new row.**
- Any outcome-2 instance OBJ-2 finds.

## 7. EDGE-FINDING METHOD
Not loaded at Step 1: the census changes no threshold, gate or score. **If an OBJ-4 repair changes what the RTB refresh or the EV gate reads (a marked default refused instead of used), that repair changes a trading input** — Step 2 then loads the method and declares the change epoch-resetting with streams and cells (KD-207 r4).

## 8. OUT OF SCOPE
- `B-PRICE-AGE-TRUTH`'s own instance (fixed there, `#976` note).
- Re-opening the A3 disposition of blank global regime as working-as-designed (Kyle closed it 2026-07-29); OBJ-3 only attaches the rate.
- Staging reads before Step 2 clearance.
