# B-EXIT-TICKER-LEG-ADAPTER-SIDES — SCOPE (r1)

change-class: non_architecture

**Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 65 (exit wave, position 5; "waiting on: nothing"). Origin: `PHASE_19_PLAN` row `3n.p`, placed 2026-09-13 as Langston's condition 5 on the `8a-P1` ticker-leg ruling, with an item added 2026-09-26 (`3n.l` increment 1, Step-4 condition C3). Carries `#952` (W41 homing, 2026-10-06). Owner CC-C. Ordered by PM 2026-12-26 (Discord `1586465210112409701`): Step 1 then Step 2, offline, no code.
**Ref read:** `origin/migration/aws-supabase` @ `d45df8d7c`. All `path:line` below are at that ref.

---

## 0. WHAT IS STILL TRUE — the row was written 2026-09-13; the exit path has changed since

The row carries four claims. PM asked which of them still hold, per class, before any work is proposed.

| # | the row's claim (2026-09-13) | at the ref today | verdict |
|---|---|---|---|
| A | The exit cannot see the two sides: `PriceQuote` drops `bid`/`ask`, so the trigger runs on a midpoint. | **The crypto exit trigger no longer comes from `PriceQuote`.** `active-execution-engine.ts:4295-4330` builds a sided selection with `selectTouchPrice` from two legs: the book top (`getBookForFill`) and the shared price cache's sides (`priceCache.getCachedPrice` → `tickerLegFromCachedQuote`, `touch-price.ts:219-240`). `_lsSel.quote.bid` reaches `evaluateTECExit` as `triggerPrice` (`:4276`; `selectExitTrigger` `:5058-5064`). **xStock** triggers on its own judged bid (`:5062`, the `xsArm`), read from the equities tick's real sides (`:1298`, `:3838-3841`). Delivered by `8a-P2` (`b434511cf`, 2026-09-14) and the xStock arm. | **DELIVERED, by another route.** `PriceQuote` still has no sides (`live-pricing-adapter.ts:275-298`), but no exit decision reads its price for the trigger. |
| B | The adapter's own row carries the sides and `CachedPrice`'s docblock names a consumer, `active-execution-engine.ts:1485`. | `CachedPrice` still declares `bid`, `ask`, `sidesCapturedAtMs`, `venueObservedAtMs` (`live-pricing-adapter.ts:336-345`) and its docblock (`:330-335`) still says *"`getPriceWithFallback` returns this object, and `active-execution-engine.ts:1485` consumes it"*. `aee:1485` is now the `exit_integrity` knob read. **Within the adapter, no line reads those four fields off a row** (every `this.priceCache.get` site, `:526-1570`, reads `price`/`observedAt`/`source`/`lastTrade*`/`cachedAt`); the map is `private` (`:409`) and `CachedPrice` is not exported. | **WRITE-ONLY STATE with a docblock naming a consumer that does not exist.** ⚠️ `NOT RE-READ` — the absence is proved at Step 2 by the code search and a state-write census, not asserted here. |
| C | The F2 ambiguity (a `kraken_ws` ticker-rung sample could be the ticker or the book's own top) needs the adapter's fine-grained `producer` to settle it; `level-basis.ts` says the settling field does not exist. | `3n.l` increment 2 (`69c9d8d1b`, 2026-09-27) labels every cached row's **sides writer** by channel (`ws_ticker` / `ws_book` / REST sites); `tickerLegFromCachedQuote` stamps it as the leg's producer (`touch-price.ts:234-240`), and `level-basis.ts:1167-1179` now splits `TickerWsTicker` from `TickerWsBook`. | **DELIVERED, by another route.** The settling field exists on the shared cache, which is the leg the exit actually reads. |
| D | (item, 2026-09-26) For a REST-polled symbol the ticker rung's 2,000 ms freshness gate measures **our polling**, not the venue: the poller writes `venueObservedAtMs: null` and re-stamps `sidesCapturedAtMs` at receipt, so a venue silence cannot age the rung out. Question, not pre-judged: is a REST receipt time the right freshness for a transactable side, or should the gate carry a venue-side age where the venue supplies one? | Unchanged: `touch-price.ts:225` `stampMs: q.venueObservedAtMs ?? q.sidesCapturedAtMs`; `:233` labels it `receipt` when the venue stamp is null. `B_REST_SIDES_TO_CACHE_COMPLETION_REPORT.md` line 11 (finding 3) widened it: a REST write on a WebSocket symbol replaces WS sides with receipt-stamped ones. Row 14a (`B-KRAKEN-PRIMARY-KEY-RESOLUTION`, closed 2026-12-04) built the counter that sizes that case. **No decision on the question has been recorded** — `#1056` amendment 5 placed it here and nowhere else. | **OPEN.** |
| E | `#952`: the two code comments that call the ticker's mark a "clean ticker print" are unfixed. | Still there: `live-pricing-adapter.ts:54` (*"a ghost-contaminated book MIDPOINT and a clean ticker PRINT"*) and `kraken-websocket-adapter.ts:126-128` (*"ticker print and the book midpoint … a clean feed's badge"*), with a third of the same kind at `:1509-1511`. The translator still overwrites `c` with the midpoint (`market-data/kraken-v2-translator.ts:63-74`); the true last trade now travels separately as `lastTrade` (`:51-56`, P-7i). **The same error stands in the System Manual:** `SYSTEM_MANUAL.md:5044` and `:5047` (*"`handleV2TickerUpdate` emits a LAST-TRADE PRINT"*), and its hop 8 (`:704`) still says the exit trigger is the unsmoothed ticker midpoint via `aee:1485`. | **OPEN, and wider than filed** (two System Manual passages). |

**So not NO WORK, but much smaller than the row:** claims A and C are delivered; B is now dead state, not a missing projection; D and E are open.

---

## 1. OBJECTIVES

**OBJ-1 — Correct the vocabulary: the ticker channel emits a midpoint, never a print.**
Fix the three code comments (`live-pricing-adapter.ts:54`, `kraken-websocket-adapter.ts:126-128`, `:1509-1511`) and the System Manual passages (`:5044`, `:5047`), and correct hop 8 (`:704`) to the current exit trigger (the sided selection, `8a-P2`). Comments and documents only; no behaviour change.
*Verification:* a grep of the code and the System Manual at the ref for "ticker print", "clean print" and "LAST-TRADE PRINT" returns only lines that describe `lastTrade` / `lastTradePrice` (the real print) or are struck history; tsc and the test suite unchanged; Langston reads each edited line at Step 4. Closes `#952` and the remaining leg of `#941`.

**OBJ-2 — Dispose of the adapter row's write-only sides (rule 18).**
Step 2 proves or refutes claim B with the code search (`code-refs.mjs` on `CachedPrice`, `bid`, `ask`, `sidesCapturedAtMs`, `venueObservedAtMs` at the adapter), the census, and a state-write census of each field. If no reader survives: delete the four fields, their writes at the adapter's three writers, and the false docblock, recorded in `DELETED_COMPONENTS_LOG.md` with the archive copy. If a reader exists: correct the docblock to name it and keep the fields.
*Verification:* tsc clean; the census shows zero readers before the cut; the shared price cache's sides (the leg the exit reads) untouched — a diff check on `price-cache.ts` and `touch-price.ts` shows no change; exit-path tests unchanged.

**OBJ-3 — Settle what the ticker rung's freshness gate measures for a REST-polled symbol (claim D).**
Step 2 measures, per class and per writer, how often the ticker rung decides on a receipt-stamped side and how long the underlying venue observation can be silent behind it (row 14a's counter plus the touch-selection records), and writes an options paper: keep receipt time (a still book re-confirmed every 2 s is current), carry a venue-side age where the venue supplies one, or another option the data shows. Decided by the owner, Langston and Coltrane to consensus on that paper (KD-34); Kyle's 2026-09-03 ruling governs (one standard round the clock; relaxations evidence-gated). **If the decision is to change the gate, this scope is re-declared before any code, and the change goes through the edge-finding method (rule 31, KD-184) with its pre-registration items filled at that amendment.**
*Verification:* the paper states the object and population of every number (rule 29), the decision is recorded with its source, and `#1056` amendment 5's open item points at it.

---

## 2. PROVENANCE (1.b)

| component | tier | original intent (quoted) | disposition |
|---|---|---|---|
| `CachedPrice` sides fields (`live-pricing-adapter.ts:330-345`) | **1** (OBJ-2 may delete) | `9217e0faa` (2026-09-06), verbatim: *"ONE METHOD REACHES BOTH CONSUMERS. live-pricing-adapter's updateCache writes the adapter's internal map — which getPriceWithFallback returns and active-execution-engine:1485 consumes, i.e. THE EXIT TRIGGER — and also calls priceCache.updateFromWebSocket, the shared store read at signal-orchestrator:2387, i.e. SIGNAL GENERATION."* The exit then moved to the shared-cache leg: `b434511cf` (2026-09-14), verbatim: *"selectTouchPrice had three production call sites and every one passed its answer to a counter. This wires it: _lsSel.quote.bid now reaches evaluateTECExit as triggerPrice."* | **(5) disconnected — should be deleted**, subject to the Step-2 census (else (2): correct the docblock). |
| exit trigger sided selection (`aee:4295-4330`, `selectExitTrigger` `:5058`) | 2 (read) | `b434511cf` above — Kyle 2026-09-14: *"We know we don't want the midpoint anymore so change it."* | (1) still relevant and correct. |
| `tickerLegFromCachedQuote` freshness stamp (`touch-price.ts:219-240`) | 1 if OBJ-3 changes it, else 2 | Docblock `:200-201`: *"`venueObservedAtMs` is preferred where present because it is the venue's own clock; the REST poller states it as `null` rather than inventing one, so REST legs fall to `receipt`."* | open — OBJ-3 decides (1) or (2). |
| the "clean ticker print" comments (`live-pricing-adapter.ts:54`, `kraken-websocket-adapter.ts:126-128`, `:1509-1511`) | 2 | The first two were introduced by `b95d8e708` (2026-08-23, `B-EXIT-PROVENANCE` stage 1); the third's origin is read at Step 2. The translator's own intent contradicts them: `kraken-v2-translator.ts:63-64`, *"Directive 8.9.1: Uses Midpoint ((Bid + Ask) / 2) as Mark Price instead of Last Trade price."* | (2) relevant, needs updating. |

**Corpora searched:** `RUNNING_ISSUES.md` (`#952`, `#941`, `#1056` am. 5), `PHASE_19_PLAN.md` row `3n.p`, `SPRINT_TO_LIVE_PLAN.md` rows 14a and 65, `B_REST_SIDES_TO_CACHE_COMPLETION_REPORT.md`, `B_XSTOCK_BID_TRIGGER_RELAND_INCB_PRE_AUDIT.md` (row 65 adds nothing for xStock), `git log -S` (not path-limited) for the docblock, the `8a-P2` wiring, the `TickerWsBook` split and the comment; `history.mjs` on the adapter (lead). `bridge/canonical/`: not consulted — every component here postdates the 2026-01/02 governance change.

**Architectural read (1.a):** System Impact Map, Price Cache entry (`:478-485`, the `sidesWriter` paragraph) and the live-pricing-adapter entries (`:462-472`); System Manual price-path hops (`:700-704`) and the provenance section (`:5044-5050`). The System Manual's hop 8 and the `#741` paragraph contradict the code (claim E) — that contradiction is OBJ-1.

---

## 3. LIMITS AND OVERLAPS

- **Offline:** scope and audit only until PM slots Step 3. No staging read from 08:55Z Sunday until PM's release-done post; any database read before then is told to PM first. Pushes finished by 08:00Z or held.
- **xStock:** OBJ-1 and OBJ-3 are crypto-facing (the xStock exit reads the equities tick's own sides); Step 2 confirms OBJ-3 has no xStock population or names it.
- **Row 62 / `#1073`** (already built as row 4b) is not touched; PM settles that overlap after this scope.
- **No trading behaviour changes** under OBJ-1 or OBJ-2. OBJ-3 changes behaviour only through a re-declared scope.

## 4. NEXT
Langston reviews this scope (one gate). Then Step 2: the census for OBJ-2 and the OBJ-3 measurement, offline where the archives allow, otherwise after release-done.
