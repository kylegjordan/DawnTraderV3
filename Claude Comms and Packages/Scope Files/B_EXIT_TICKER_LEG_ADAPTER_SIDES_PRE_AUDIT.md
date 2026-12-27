# B-EXIT-TICKER-LEG-ADAPTER-SIDES — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture · owner: cc-c (ANALYST Claude) · sprint row 65 · issues `#952`, `#941` (last leg), `#1056` am. 5
Scope: `Scope Files/B_EXIT_TICKER_LEG_ADAPTER_SIDES_SCOPE.md` (r2 approved; Langston conditions §3a r1 and §3b r2, last at `b88b78a1e`).
Code read at `origin/migration/aws-supabase` = `b88b78a1e7b1` (no source file this batch touches changed between the scope's ref `d45df8d7c` and here; Langston's own compare, r2 ruling).
**Offline audit.** No staging, database or log read was made for this document (PM order: none before release-done Dec 27; KD-273). Source 2 (runtime and database) is therefore **deferred to OBJ-3 only**, stated below; OBJ-1 and OBJ-2 change no behaviour, so they need none.

---

## 0. PREVIOUSLY STATED vs NOW

- **PREVIOUSLY STATED:** OBJ-1 fixes three code comments (`lpa:54`, `kwa:126-128`, `kwa:1509-1511`) and System Manual `:704`, `:5044`, `:5047`. **NOW:** six code comments (adds `aee:2660`, `aee:3447`, `shared/schema.ts:1917`), the same three System Manual sentences plus a stated status for hop 7 (`SM:703`), and three System Impact Map lines (`:76`, `:227`, `:485`). **REASON:** the full sweep at the ref (§A1) found three more code copies of the "ticker PRINT" wording, all from `68930cd35`; Langston C-2 and §3a-2 added the System Impact Map; the `:485` writer list was found by the hand comparison in §B (four of six writers named).
- **PREVIOUSLY STATED:** claim B (the adapter row's four side fields have no reader) `NOT RE-READ`. **NOW:** no production reader found by the census in §A2; the claim is routed to a claim-only fresh reader (record in §E). **REASON:** census run at Step 2 as the scope required.
- **PREVIOUSLY STATED:** OBJ-3 instrument "the staging archive". **NOW:** two instruments, one durable (`closed_trades.metadata.ladderShadow`, per trade) and one process-lifetime (the level-basis diagnostics on the filter-diagnostics response, zeroed by every restart). **REASON:** §A4, read from the write sites.

---

## A. THE AUDIT

### A1. OBJ-1 — every copy of the wrong wording (source 1, read at the ref)
Sweep: `git grep -n -i -E "clean ticker print|ticker print|clean print|last-trade print|clean feed's badge" origin/migration/aws-supabase -- server shared client 1-system-manual ':!1-system-manual/_archive'` → 26 lines. **Positive control:** the same patterns return matches at the parent `b88b78a1e^` in all six target files (SIM 1, SM 2, kwa 2, aee 2, lpa 1, schema 1 matching lines), so a zero after the fix is informative. `_archive` is **out** (frozen history, never edited); `RUNNING_ISSUES.md`, `EXIT_PATH_MACHINERY_AUDIT_2026-08-30.md`, `PHASE_19_PLAN.md`, `pm/OPEN_BATCH_REGISTER.md` hits are dated records that quote or describe the error and are **not edited** (they are history; `#952` gets its closure line instead).

What is actually true, re-read: `kraken-v2-translator.ts:66-80` — `translateV2ToV1` writes `c` as `(bid+ask)/2` whenever `markKindOf(bid, ask)` is `'mid'`, and falls back to `last` only on an empty side (Directive 8.9.1). The true last trade travels separately in `lastTrade` (P-7i). So the two `kraken_ws` producers differ by **which best bid and offer** (the ticker's or the mini-book's), not by kind. The correct wording already exists in the repo at `aee:5852-5856` (corrected 2026-08-30) and `SYSTEM_IMPACT_MAP.md:411`.

| target | at the ref | origin (`git log -S`, per file) | disposition |
|---|---|---|---|
| `live-pricing-adapter.ts:54` | "a ghost-contaminated book MIDPOINT and a clean ticker PRINT both arrive stamped `kraken_ws`" | `b95d8e708` 2026-08-23 (B-EXIT-PROVENANCE stage 1) | (2) reword |
| `kraken-websocket-adapter.ts:126-128` | "ticker print and the book midpoint … a clean feed's badge" | `b95d8e708` | (2) |
| `kraken-websocket-adapter.ts:1509-1511` | "emitted with the SAME `source` as a ticker print" | `b95d8e708` | (2) |
| `active-execution-engine.ts:2660` | "CANNOT discriminate a book midpoint from a ticker print" | `68930cd35` 2026-08-26 | (2) |
| `active-execution-engine.ts:3447` | "a ghost book MIDPOINT and a clean ticker PRINT both stamp `kraken_ws`" | `68930cd35` | (2) |
| `shared/schema.ts:1917` | "A ghost-contaminated book MIDPOINT and a clean ticker PRINT both arrive stamped `kraken_ws`" | `68930cd35` | (2) — comment only, no column or migration change |
| `SYSTEM_MANUAL.md:5044` | table cell "the last-trade-print handler" | — | (2) |
| `SYSTEM_MANUAL.md:5047` | "`handleV2TickerUpdate` emits a **LAST-TRADE PRINT**" (verbatim) | — | (2) |
| `SYSTEM_MANUAL.md:704` hop 8 | "EXIT: `aee:1485` `getPriceWithFallback(symbol, 2000)` … the exit trigger is the UNSMOOTHED TICKER MIDPOINT" | — | (2) rewrite to the sided selection: crypto `selectTouchPrice` bid (`aee:4295-4359`, `selectExitTrigger` `aee:5058-5064`), xStock judged bid, other classes the mark (`exit-trigger.ts:89-92`) |
| `SYSTEM_MANUAL.md:703` hop 7 | "entry, stop and target are derived from a SMOOTHED TICKER MIDPOINT" | — | **status stated, not edited** (§3a-4): entry levels are this batch's out-of-scope neighbour; whether hop 7 still holds is checked at implementation against `signal-orchestrator.ts` and written beside hop 8 as "verified at <ref>" or "not verified here, see <home>" |
| `SYSTEM_IMPACT_MAP.md:76` | KD-19 paragraph: `SideSizes` sits "on `live-pricing-adapter.ts` `CachedPrice`" | — | (2) false: the adapter row has no `sideSizes` field (members `lpa:317-355`; the name occurs only as import `:4`, REST construction `:983`, the `updateCache` parameter `:1213`, pass-throughs `:1292`/`:1295`, event hop `:1650`) |

**Provenance of the comments (§9.5(b)).** `b95d8e708`'s message, verbatim: *"handleV2BookUpdate emits a book MIDPOINT and handleV2TickerUpdate emits a ticker PRINT, and both stamped source:'kraken_ws'. Same cache key, last-writer-wins. That is how a ghost-contaminated midpoint reached the exit monitor wearing a clean feed's badge (#741)"*. The intent — split POLICY (`source`) from PROVENANCE (`producer`) — is still right and is not touched. Only the description of the ticker leg was wrong, and was already corrected in two places on 2026-08-29/30 (`#952`, `#941`) while these six copies were missed. `bridge/canonical/`: not consulted for these comments — they date from 2026-08-23/26, after the governance change, and their intent is recoverable from the commits above.

### A2. OBJ-2 — the adapter row's four side fields: census (§9.5(a), (a-ii))

**Entry points first, repo-wide.** `census --path server/services/live-pricing-adapter.ts` (header below) reports one scheduler touching the file: `setInterval` `lpa:468` (REST refresh, `REFRESH_INTERVAL_MS = 15000`, `:440`). Event entry: the `priceTick` subscriber at `lpa:1648`. Direct calls: `aee:4006`, `aee:4164`. **Exactly one timer; the other writers are call-driven.**

**Writers of the row (`this.priceCache.set`):** exactly three, each writing all four fields:
1. `fetchPrice` REST quote path `lpa:646-670` — writes `bid/ask/sidesCapturedAtMs/venueObservedAtMs` all `null` (`:661-666`).
2. `updateCache` `lpa:1252-1270` — writes the caller's values (`:1264-1267`).
3. `seedLastKnownGoodPrice` `lpa:1356-1378` — all `null` (`:1374-1377`).

**Readers of the row — every access to the private map, enumerated by `grep -n "this\.priceCache" lpa` at the ref (22 lines; Langston C-d corrected the count from 21):** `:526` `getPrice` (reads `cachedAt`, returns named fields); `:558` `peekCachedPrice` (returns `{price, source, ageMs}`); `:578` `getAllPrices` `forEach` (copies named fields); `:641`, `:1241` `_prevRow` (`lastTradePrice`, `lastTradeReceivedAtMs`); `:699` xStock REST gate, `:761` and `:799` last-known-good fallbacks, `:843` rate-limited reserve (each returns `price`, `observedAt`, `lastTradePrice`, `lastTradeReceivedAtMs`, source/producer); `:1000` `fetchMockPrice` (`price`); `:1348` seed `existing`; `:1446` and `:1503` `getPriceWithFallback` returns (named fields into `PriceQuote`, which has no side fields, `:275-298`); `:1570` (`source`, `timestamp`); `:1600-1621` size/clear only; `:517` delete on untrack. **Positive control for the token search:** `grep -nE "\.(bid|ask|sidesCapturedAtMs|venueObservedAtMs)\b|…"` over the file returns the interface (`:336-345`), the three row literals, the `updateCache` parameters (`:1195-1204`) and forward (`:1289-1295`), the REST builder's direct `updateFromRest` (`:979-981`, never the row) and the `priceTick` hop (`:1644-1650`) — and **no member read off a row object**. **No site reads any of the four.** The map is `private` (`:409`) and the type is not exported (`:316`), so no other module can name it.

**Mutators/deleters:** test-only — `b-exit-provenance-fence.test.ts:371-483`, `b-price-side-p7i-last-trade.test.ts:51,96,116`, `b-price-staleness-bound-display.test.ts:24,88` reach the private map through `as unknown`/`as any` casts. Two fixtures write the four fields (`p7i:118`, `staleness-display:27`); none reads them (`p7i:96-99` reads `price`, `lastTradePrice`, `lastTradeReceivedAtMs`). Tests are outside `tsc` (`tsconfig.json:3` excludes `**/*.test.ts`), so a leftover fixture property would not fail compilation — it is removed in the same cut.

**State the cut writes vs. the state that must survive (§9.5(a-ii), Langston C-1 and §3a-1).** The cut removes only the row's own copy. `updateCache`'s parameters (`:1195-1212`) and its forward to the shared cache (`:1287-1296`: `updateFromRest` with paired sides for `kraken_rest`, else `updateFromWebSocket(…, bid, ask, sidesCapturedAtMs, venueObservedAtMs, …, _writer, sideSizes)`) are **kept**. The failure that tsc cannot see: `updateFromWebSocket`'s parameters default to `null` (`price-cache.ts:900`+) and the store keeps old sides when none are stated (`:504`, `:972`), so dropping the forwarded arguments would compile, leave `price-cache.ts` and `touch-price.ts` unchanged, and freeze the ticker leg's `sidesCapturedAtMs` until the 2,000 ms gate ages it out. Hence the positive-control test in plan item P2.

**Stale prose inside the file, same cut:** the docblock `:330-335` ("`getPriceWithFallback` returns this object, and `active-execution-engine.ts:1485` consumes it") and the comments at `:1260-1263` ("what the EXIT TRIGGER reads") and `:1273-1274` ("one write reaching BOTH the exit trigger (the map above) and SIGNAL GENERATION"). All three describe a route that `8a-P2` (`b434511cf`, 2026-09-14) replaced. `aee:1485` is now the `exit_integrity` knob region (knob read `:1487`).

**Provenance (tier 1).** The fields came in with `9217e0faa` (B-PRICE-SIDE-BY-JOB, quoted verbatim in scope §2); its claim that "one method reaches both consumers" is still true for the live half (the forward). The exit stopped reading this row when `8a-P2` moved the trigger to `selectTouchPrice` over the book and the shared cache. **Disposition (5): disconnected, delete** — rule 18, `DELETED_COMPONENTS_LOG.md` row, archive copy under `_archive/deleted-code/` with `.removed` suffix.

### A3. Claim A's limits (Langston §3a, C-4) — recorded, no work
- **Other classes:** `exitTriggerClass` maps anything not `crypto_spot`/`xstock_spot` to `'other'` (`exit-trigger.ts:97-98`); `aee:5063` passes `{ otherClass: 'mark', mark: currentPrice }`; `exit-trigger.ts:89-92` returns the mark. The sideless trigger is held off by the class registry, not removed. Onboarding a third class owes a sided leg (`8a-P4b`'s business). Written into the System Manual hop-8 rewrite so it is visible at onboarding.
- **Cold-book flatten:** `coldBookReferencePrice: _isFlatten ? exitPrice : …` (`aee:6072`) can book a sell at the mark; bounded by B-FEED-MISMATCH-FIX P2. §9.4 disposition (5), no work, citing that batch.

### A4. OBJ-3 — the freshness question and its instruments
**Mechanism (read at the ref).** The ticker leg's age stamp is `stampMs: q.venueObservedAtMs ?? q.sidesCapturedAtMs` (`touch-price.ts:225`), labelled `clockBasis` `'venue'` or `'receipt'` (`:233`). REST writers state no venue stamp (docblock `:200-201`), so a REST-written side is aged from **our receipt time**, not from when Kraken observed it. The shared cache has six side writers (`price-cache.ts:175-178`: `ws_ticker`, `ws_book`, `rest_poller`, `rest_batch`, `rest_adapter`, `rest_engine`); the four `rest_*` ones are receipt-clocked. The adapter's own REST poll runs every 15 s (`lpa:440`). Introducing commit `716017107` (2026-09-13, scope §2): receipt-dating a polled side was the accepted consequence, not the goal — disposition (1) until a decision says otherwise.

**Instruments (from the write sites, not the names):**
1. **Durable, per trade:** `_ladderAccumulate` (`aee:164-200`) folds every crypto exit-trigger walk into `byAcceptedSource` (`<basis>:<producer>`, producer = the side writer since `3n.l` increment 2, `69c9d8d1b`, 2026-09-26T22:34:42Z), `byReason`, `maxAcceptedAgeMs.ticker`, `markAgeUnknown`; flushed onto the open position (`aee:1726-1747`) and carried to `closed_trades.metadata.ladderShadow` at close (`aee:6483`). **The series is not continuous across `69c9d8d1b`** (`touch-price.ts` comment at the `producer` line): before it the producer named the mark's writer. ⇒ the window starts at that deploy, never earlier.
2. **Process-lifetime:** the level-basis funnel and `krakenPriceSourceDiagnostics`, exposed on the filter-diagnostics response (`routes.ts:7729-7740`, "IN-MEMORY AND PROCESS-LIFETIME … a restart zeroes it"), including `getRestReceiptOrdering()` (row 14a's counter: REST writes over newer WebSocket sides). Readable only as a rate within one process lifetime; the Dec 27 release restarts it.

**Not yet read:** both instruments' coverage on staging (blocked until release-done; PM told first). That read fixes the window off the instrument only (C-3).

**STUDY_FRAMEWORK plan record — study `R65-OBJ3`, owner cc-c, reviewer Langston, v1 (this commit), registered before any coverage or measure read. Proposed for Langston to FREEZE at this Step 2 (C-3).** Exploratory→confirmatory split does not apply: one historical read, rule frozen first. **Run and recovery:** code ref = the deployed sha at read time (read from `/home/deploy/dawntrader-deploy.record`); reads by `dt-sql` only, PM told first, after release-done; evidence store = the progress report plus a committed query file; decided by owner + Langston + Coltrane under KD-34. **Alternative explanations to separate:** (a) REST acceptances concentrate on a few symbols (report distinct symbols); (b) they concentrate in WebSocket outages (report by day); (c) the label is wrong (positive control below).

- **Question:** how often does a crypto exit-trigger decision rest on a ticker side whose age is measured on our receipt clock (a `rest_*` writer) rather than the venue's clock?
- **Population:** crypto closed trades whose `metadata.ladderShadow` exists, closed after the `69c9d8d1b` deploy, both modes as recorded, exploration and organic lanes reported separately and never pooled.
- **Primary measure M1:** share of accepted exit-trigger walks with `acceptedSource` `ticker_bbo:rest_*`, over all accepted walks — reported per trade and pooled, with distinct symbols beside every count.
- **Secondary M2:** `getRestReceiptOrdering()` rate within one post-release process lifetime (context only, not decision-bearing).
- **Minimum count:** at least 100 crypto closed trades AND at least 10 distinct symbols carrying `ladderShadow` in the window; below that, the result is "too small to decide" and OBJ-3 stays open (it does not default to either option).
- **Decision rule:** M1 below 1% ⇒ **keep as built** (disposition (1), recorded under KD-34, OBJ-3 closes). M1 at or above 1% ⇒ options paper (keep / refuse receipt-clocked ticker sides at the exit trigger / age them by the poll interval), decided under KD-34 by owner + Langston + Coltrane with Kyle's 2026-09-03 ruling governing; any option that changes the gate re-declares the change-class at that amendment and runs the edge-finding method (rule 31, KD-184).
- **Controls:** positive — WebSocket-written acceptances (`ticker_bbo:ws_ticker`, `book_top:kraken_ws_book`) must appear in the same trades (a window with no WebSocket acceptances means the instrument is not seeing the walk); negative — xStock trades carry no crypto ladder and must show zero.

### A5. System Impact Map and System Manual read (sources 3 and 4)
- SIM §2.1.2 (`:408-428`): the provenance split; the "last-trade print" error already corrected at `:411`; nothing new owed there.
- SIM §2.2 Price Cache (`:476-487`): `:485` lists side writers "`rest_poller`, `rest_adapter`, `ws_ticker`, `ws_book`" — **four of the six** in `SidesWriter` (`price-cache.ts:175-178`; `rest_batch`, `rest_engine` missing). Fixed in P4.
- SIM `:227` (cross-cutting registry, "Live-pricing adapter price maps"): cites `lpa:447`, `:1163`; the map's own declaration is `:409` and the key parse is `:610`. Re-cited after the cut (line numbers move), and the row states the map no longer holds sides.
- SIM `:76` (KD-19): the false `sideSizes` claim, fixed in P4.
- System Manual hops 7/8 and §5044-5047: A1. **Silence found:** the System Manual does not say anywhere that the exit trigger is class-dispatched with an `other` arm on the mark — written in by P3.
- SIM blast radius for the adapter: unchanged by OBJ-1/OBJ-2 (no reader of the removed fields; no behaviour change).

### A6. Ledger and catalog (source 5)
Searched at the ref, by file and symbol (former filenames: `server/services/kraken-websocket-adapter.ts` and `paper-execution-engine.ts`, from `history.mjs`): `BATCH_CATALOG.md` — `live-pricing-adapter` 2 lines, `CachedPrice` 1 (B-4.5, the fee model, not this type), `updateCache` 2 (P19-B8.9/B8.9a source-tag work); `RUNNING_ISSUES.md` — `live-pricing-adapter` 19, `CachedPrice` 13, `updateCache` 1 (`#1056` am. 6: the shared cache's `lastWsMessageAtMs` advanced by the engine's REST fallback through `updateCache` — a shared-cache fact, kept as a cross-reference, unchanged by this batch), `ticker print` 3 + `ticker PRINT` 2 (`#952`, `#941`, the records of the error). Completion reports: `B_REST_SIDES_TO_CACHE` (the six writers), `B_EXIT_PROVENANCE` (the provenance split). **No decision found that the adapter row's sides must be kept**; no decision reported here as a defect.

### A7. No observation window (§3a-5)
**No `DEPLOY_WINDOWS` `open` row is owed.** OBJ-1 changes comments and documents; OBJ-2 deletes write-only state and is verified by CI (tsc, the new positive-control test, the existing suites) plus Langston's read; OBJ-3 reads history already recorded, not a window on a deployed change. The batch still deploys (OBJ-2 touches runtime code) but its verification does not wait on a staging period.

---

## B. AUDIT AIDS RUN
Ref for code search: `git rev-parse HEAD` = `aaab8c556d3000c6ffc22e005294b68b62131e70` on a clean tree (only untracked `.claude/launch.json`); same source files as `b88b78a1e`.
- `node scripts/crew-tooling/code-refs.mjs CachedPrice --file server/services/live-pricing-adapter.ts` → 4 references, 1 file: `:316` definition, `:409` map, `:557` `peekCachedPrice` return type (`CachedPrice['source']`), `:651` cast (`CachedPrice['source']`). All followed into A2; none reads a side field. Cannot see (printed): raw SQL; string-keyed access; dynamic import; JavaScript and `scripts/`; TypeScript outside both tsconfigs.
- `code-refs.mjs updateCache --file …` → "no top-level declaration" (it is a method). **Not run as a symbol — methods are outside its modes;** replaced by a repo grep: callers `aee:4006`, `aee:4164`, `lpa:1648` (production); `cognitive-tuner.ts:103/634` is an unrelated private method of the same name.
- `node scripts/crew-tooling/census.mjs --path server/services/live-pricing-adapter.ts` → header `CENSUS live-pricing-adapter at aaab8c556 (working tree)`; reach: `server/index.ts:1104` (dynamic import); one entry point, `[setInterval] lpa:468`. Cannot see (printed): type-aware uses under `--path`; string-keyed access; shell/Python/systemd as importers; computed imports; routes reached by HTTP; host-only units and cron; entry points not using the listed forms (setTimeout chains, event listeners — the `priceTick` subscriber `lpa:1648` is one, found by hand). **Not stated by the tool:** `scripts/` is outside its programs — grepped by hand: no `scripts/` reader; `docs/current_state/screeners_export/backend/routes.ts:4695-4697` is a frozen export copy calling `getAllPrices` (no sides).
- `history.mjs <file> --ref origin/migration/aws-supabase` run for `live-pricing-adapter.ts` (58 commits, 12 batches), `kraken-websocket-adapter.ts` (86, 21; former name `server/services/kraken-websocket-adapter.ts`), `active-execution-engine.ts` (414, 89; former name `paper-execution-engine.ts`), `shared/schema.ts` (304, 69). Followed: B-EXIT-PROVENANCE, B-PRICE-SIDE-BY-JOB, B-REST-SIDES-TO-CACHE, B-KRAKEN-PRIMARY-KEY-RESOLUTION.

**The eight blind-spot lines:**
1. **Two value lists agreeing** — touched: `SidesWriter` (6, `price-cache.ts:175-178`) vs SIM `:485` (4). Mismatch; fixed in P4.
2. **Literal copies of a list** — touched: the four field names appear in three row literals (`lpa:661-666`, `:1264-1267`, `:1374-1377`), the interface (`:336-345`) and two test fixtures (`p7i:118`, `staleness-display:27`); compared by hand, all removed together.
3. **Properties and fields** — touched: the four fields are properties the aids cannot see; every `priceCache.get/set/forEach` site in the file read by hand (A2) and the claim routed to a fresh reader (§E).
4. **Sibling producers of one label** — touched: the "ticker print" label, six code copies + SM + SIM swept with a positive control (A1); and the row's three writers (A2).
5. **What a site means** — touched: `stampMs` is the venue clock or our receipt clock depending on the writer; `clockBasis` names which (A4). OBJ-3 reads that meaning, not just the number.
6. **Error paths** — touched: `updateCache`'s key refusal returns before both writes (`lpa:1222-1233`) and is unchanged; removing row fields changes no branch.
7. **A library's own behaviour** — N/A: nothing in this batch relies on library behaviour.
8. **Files outside the TypeScript programs** — touched: `scripts/` grepped by hand (no reader); test files are outside `tsc`, so the leftover-fixture risk is handled by editing the two fixtures and by P2's test.

---

## C. THE PLAN (each item back-references its finding)
- **P1 — OBJ-1 comments** (A1 rows 1-6): reword the six code comments to the corrected form already used at `aee:5852-5856` — both `kraken_ws` producers emit a midpoint; they differ by which best bid and offer; the kind is carried by the producer's `_mid`/`_last` suffix. No code change.
- **P2 — OBJ-2 cut** (A2): remove the four fields from the adapter's `CachedPrice` interface and from the three row literals; correct the docblock and the two stale comments; **keep `updateCache`'s parameters and the forward (`:1287-1296`) unchanged**; remove the four properties from the two test fixtures. **New test:** a stated-sides `updateCache` call lands on the shared row with the stated `bid`/`ask`, an advancing `sidesCapturedAtMs` across two calls, the `sidesWriter` derived from the producer, and the `sideSizes` — for both the WebSocket and the `kraken_rest` branch; mutation-proved by dropping the forwarded arguments (test must fail). Archive copy + `DELETED_COMPONENTS_LOG.md` row.
- **P3 — System Manual** (A1, A3, A5): rewrite hop 8 to the class-dispatched sided trigger with the `other` arm named; state hop 7's status; fix `:5044`, `:5047`.
- **P4 — System Impact Map** (A1, A5): fix `:76`; complete `:485` to six writers; re-cite `:227` and state the map holds no sides.
- **P5 — OBJ-3** (A4): after release-done and after Langston freezes A4's rule — coverage read (window only), then M1/M2, then the record or the options paper. Database reads via `dt-sql` only, PM told first.
- **P6 — Governance exception** (§3a-6, C-3): the declared-open `GOVERNANCE_EXCEPTIONS` row is filed **in this Step 2 commit**, because OBJ-3 can outlast OBJ-1/OBJ-2.
- **Ledger:** `#952` closes on P1+P3+P4; `#941`'s last leg with it.

Nothing in the plan is `UNAUDITED`.

## D. LIMITS
- No runtime or database read in this document (source 2 deferred to P5).
- `bridge/canonical/` — **corrected (PM point 3): the files predate the governance change** (`git log --follow`: adapter 2025-10-25, price cache 2025-12-09, engine 2025-10-10). Read: `bridge/canonical/DawnTrader_Core_System_Files_Reference.md:146-147` describes the price cache as a "unified 4-bucket price cache" and the adapter as a "dual-source price feed (Binance primary, CoinGecko fallback)" — intent then was a price feed with fallback; nothing about bid/ask sides or exit triggers. **The four side fields are newer** (`9217e0faa`, 2026-09-06, B-PRICE-SIDE-BY-JOB), so the canonical corpus has no coverage of them, and that absence is itself the finding. Nothing in it bears on the dispositions.
- Hop 7's truth is not established here (A1).
- xStock is excluded from OBJ-1/OBJ-3 (scope §3).

## E. REVIEWER RECORD
`REVIEWER: claim-only · "name the objects that would settle 'no production reader of the adapter row's four side fields', then which states of the world are consistent" · no reader path found in production or tests; listed readers I had not (`:699`, `:761`, `:799`, `:843`, `:1000`, size/status) · re-derived y — all 22 map-access lines read at the ref (A2), none reads a side field.` Its listed limits: no `tsc` or test run, no runtime inspection, not every source-text test read. **The clean is not cited as evidence; A2's census is.** The reader's additional sites were a real gap in my first reader list and are now in A2.

## F. IN PLAIN WORDS
The audit found the wrong "trade price" wording in six places in the code, not three, plus three lines in the System Impact Map. It confirmed that nothing reads the adapter's own copy of the buy and sell prices, so that copy can go, as long as the same function keeps passing those prices to the shared store the exit really reads (a new test will prove that). For the freshness question it found a per-trade record that already counts which writer each exit price came from, and it proposes the test rule now, before any numbers are seen.

---

## G. LANGSTON STEP-2 RULING — APPROVED (Discord `1586481083472678985`, re-read at `4be040b7f`) — FOLDED

**A2 confirmed by Langston at the object** (only `.bid/.ask` reads are off `_restSides` `:981`, `_paired` `:1292`, `evt` `:1644-1650`); disposition (5) stands; C-1 control necessary (`price-cache.ts:900-911` null defaults).

**STUDY `R65-OBJ3` AMENDMENT A1 → v2 (frozen by Langston with three amendments; registered here before any coverage or measure read; no outcome seen).**
1. **Primary measure moves to the ticker leg.** `book_top` is rung 1 (`touch-price.ts:153`) and the ticker rung 2 (`:173`), so a share over all accepted walks measures book coverage. **M1 (v2) = `ticker_bbo:rest_*` ÷ all `ticker_bbo:*` accepted walks — the 1% threshold sits on this.** The v1 share over all accepted walks is reported beside it as context. Source: `byAcceptedSource`, no new instrument.
2. **The question is restated in WRITER terms (chosen):** *how often does a crypto exit-trigger decision rest on a REST-written ticker side?* A `rest_*` writer entails a receipt clock (`price-cache.ts:532`, `:951`, `:1012`); a `ws_*` writer does not entail a venue clock (`venueObservedAtMs` may be null, `kwa:1207`), and `clockBasis` (`touch-price.ts:233`) is computed at the decision and persisted nowhere. ⇒ **M1 is a strict lower bound on the clock question; `M1 < 1% ⇒ keep as built` discharges the writer question only, never the clock question.** If the clock question needs answering it needs `clockBasis` persisted — not in this batch's scope; raised to PM as a proposal only if M1 is decision-bearing.
3. **Controls relabelled.** xStock-zero is entailed by `aee:4296` (`_posClass === 'crypto_spot'`) ⇒ a **query** control (proves the filter, not the instrument). **The reach control is the WebSocket-acceptance leg; if no `ticker_bbo:ws_*` or `book_top:*` acceptance appears in the window, the result is UNREADABLE, not negative.**
Frozen unchanged: population, window start at the `69c9d8d1b` deploy, lanes never pooled, minimum 100 trades and 10 symbols with "too small to decide" defaulting to neither arm, M2 context only, the three alternatives, the KD-34 path.

**Conditions:**
- **C-a (A7 amended):** if the coverage read lands under 100 trades / 10 symbols and the batch waits for closes, **the `DEPLOY_WINDOWS` `open` row is filed before the wait begins**, not at close. Until then A7 stands (an open row now would refuse the Dec 27 release).
- **C-b (P1 amended) — expected surviving set after the fix.** The same sweep must return exactly these 18 lines and no code line except `aee:5852`: `active-execution-engine.ts:5852` (the corrected exemplar); `SYSTEM_IMPACT_MAP.md:411` (its correction note); `ACTIVE_PATH_FLOW.md:324` (correct wording, quoted to refute — not edited); `RUNNING_ISSUES.md` 1674, 1675, 1679, 1688, 4126, 4141, 4143, 6225, 6227; `PHASE_19_PLAN.md:47`; `EXIT_PATH_MACHINERY_AUDIT_2026-08-30.md` 106, 480, 481, 651; `pm/OPEN_BATCH_REGISTER.md:91` (dated records). A new hit outside this set is a miss; a missing member is fine only if its file was edited for a stated reason.
- **C-c (P3 amended):** add `SYSTEM_MANUAL.md:707`. Its 2026-09-13 "SUPERSEDED" note says the exit trigger reads the book mid at `aee:1652` — stale after `8a-P2`. Hop 8 and `:707` are rewritten together so no stale correction sits beside the new text.
- **C-d:** 22 lines (fixed above). SIM `:227`'s cites point at different objects (a seed list and a key helper), not drifted lines — P4 re-cites them to the map `:409` and the key parse `:610`. The exception row's `21:10:00Z` stamp is about 50 minutes ahead of the true filing (`a65613324` committed 2026-12-26T20:17:44Z); corrected to that time in this commit.

**PM STEP CHECK (Discord `1586481343980634146`, no new gate) — FOLDED, all before any read:**
1. **Which figure the 1% applies to (study amendment A2, v3).** The threshold applies to **M1 (v2) pooled over walks, within each lane separately** (exploration, organic). Per-trade M1 is context. **Decision:** keep as built only if **every** lane is decidable (≥100 trades and ≥10 symbols in that lane) **and** below 1%; options paper if **any** decidable lane is at or above 1% — **lanes on opposite sides of 1% go to the options paper.** A lane below the minimum is "too small to decide" for that lane; if any lane is too small and no decidable lane is at or above 1%, OBJ-3 stays open (C-a applies). For Langston to confirm at Step 4.
2. **Venue silence behind a receipt-stamped side (scope OBJ-3, :39) — unmeasurable from the stored record, so dropped from this batch.** A REST writer supplies no venue timestamp (`venueObservedAtMs` null on `rest_*` rows; `touch-price.ts:200-201`), and `ladderShadow` stores `maxAcceptedAgeMs` on the receipt basis only; `clockBasis` is not persisted (Langston amendment 2). So no stored field holds how long the venue was silent. Measuring it needs a venue time on REST reads (Kraken's REST ticker has none) or a recorder comparing REST receipts with the WebSocket stream — new instrumentation, outside this batch. Recorded as the limit of M1; a proposal for Kyle's list only if M1 is decision-bearing.
3. **bridge/canonical** — corrected in §D above.

**LANGSTON STEP-4 RULING (Discord `1586489402371219518`, re-derived at `fac6e5201`) — APPROVED, one condition, applied:**
- **Condition:** the hop 7/8 `aee` cites were stamped at `77eb08d42` and sat one line early at the shipping ref (this batch's own `aee:2660` reword shifted them). Re-stamped at `fac6e5201`: `selectExitTrigger` `:5059-5065`, `selectTouchPrice` `:4296-4360`, crypto gate `:4297`, other-class mark `:5064`, cold-book flatten `:6073`.
- **Note 1 — DISPOSITION: added to `B-PRICE-DOC-CONSOLIDATE` (owner CC-B, `PHASE_19_PLAN` row 3n.s).** The one-line answer (`SYSTEM_MANUAL.md:707`) no longer says entry levels are "still true"; it says PARTLY VERIFIED, matching hop 7. The open question — does sided birth (KD-91) re-base the final entry, stop and target? — is the entry-side `#952` shape and goes to that batch. Relayed to NEW Claude.
- **Note 2 — C-1's reach, for the completion report:** the control covers `updateCache` → shared cache only, not the `priceTick` → `updateCache` hop (`live-pricing-adapter.ts:1617-1620`), where a `null` for `evt.bid` would freeze the shared sides the same way. That hop is protected by the required `number | null` type on `PriceTickEvent.bid/ask`; no silence from this control may be cited for it.
- Judgement call 1 (the note left at the old field site) accepted. `OPEN_BATCH_REGISTER` line is `:92` at the ref, not `:91`.

## H. OBJ-3 RESULT — study `R65-OBJ3`, read 2026-12-27 11:4xZ (ANALYST slot 5, after PM's release-done 1586682503610245264; serving build `cb572666b`)

**Instrument and query:** `scripts/analysis/r65_obj3/r65_obj3_m1.sql` (committed with this section), one `dt-sql` file, nice 19. Population exactly as frozen (§A4 + amendment A2 v3): crypto `closed_trades`, `closed_at IS NOT NULL`, closed after the `69c9d8d1b` deploy (2026-09-26T22:34:42Z), carrying `metadata.ladderShadow`; lanes by `metadata->>'admissionBasis'`, never pooled.

| lane | trades | distinct symbols | accepted walks | `ticker_bbo:rest_*` walks | WebSocket walks | **M1 pooled** | M1 per-trade median | decidable? |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| organic | 301 | 123 | 11,709,362 | 1,272,087 | 10,236,388 | **10.864%** | 2.638% | yes (≥100, ≥10) |
| exploration | 0 | 0 | — | — | — | — | — | too small: no crypto close in the window carries this lane |

- **Lane census (all crypto closes in the window, not only those with the record):** `organic` 379 closes, 301 with `ladderShadow`; no other lane value appears. The 78 without the record are outside the frozen population and are not read.
- **Reach control (the decision-bearing control, amendment 3): PASSED.** `book_top:kraken_ws_book` appears in 300 of 301 trades (10,228,549 walks), `ticker_bbo:ws_ticker` in 33. One trade has no WebSocket acceptance. The instrument sees the walk.
- **Query control:** xStock closes in the window with `ladderShadow` = **0**, as `aee:4296` entails.
- **Label control — two keys outside the six-writer list:** `ticker_bbo:kraken_rest` (27 trades, 200,852 walks) and `ticker_bbo:kraken_ws` (9 trades, 35). These are the pre-`69c9d8d1b` labels that named the mark's writer (§A4 instrument 1, "the series is not continuous"). They come from positions **opened** before the deploy and closed after it. The code classifies `kraken_rest` as a REST side (`level-basis.ts:1262`, `_src.startsWith('rest_') || _src === 'kraken_rest'`). M1 above excludes it, which is the conservative reading.
- **Sensitivity, same population split by open time:** opened after the deploy, 293 trades / 120 symbols, M1 **12.332%** (13.306% counting `kraken_rest` as REST); opened before, 8 trades, M1 0.000% on `rest_*` (7.205% counting `kraken_rest`), 6 of them carrying the old labels. **The verdict does not move under either reading.**
- **Alternative (a), a few symbols:** 123 symbols; the per-trade median is 2.638%, so the share is not carried by a handful of trades. **Alternative (b), WebSocket outages:** the share is spread across the window: 65 of the 74 close-days carry a value, from 0.01% to 72.02%; the 9 empty days are the 7 before 10-03 (old labels only) plus 10-29 and 12-17 (by-day table in the query output). Not the explanation. **Alternative (c), mislabel:** the reach control and the six-writer keys rule it out for the window; the two old keys are explained above.

**DECISION RULE APPLIED (§A4 as amended, A2 v3): one decidable lane, organic, at 10.864% ≥ 1% ⇒ OPTIONS PAPER.** Keep-as-built is not available, because that needs every decidable lane below 1%. Exploration is too small to decide, which does not change the result, because a decidable lane at or above 1% sends it to the options paper anyway. **OBJ-3 does not close here.** The options (keep / refuse receipt-clocked ticker sides at the exit trigger / age them by the poll interval) are decided under KD-34 by owner + Langston + Coltrane, with Kyle's 2026-09-03 ruling governing. Any option that changes the gate re-declares the change-class at that amendment and runs the edge-finding method (rule 31, KD-184). **C-a does not fire:** the coverage read met the minimum, so no wait for closes and no `DEPLOY_WINDOWS` row.
**M2 (context only, not decision-bearing):** not read in this slot. The process restarted at 09:12:44Z, so a within-lifetime rate needs hours of the new process. It is read before the options paper is written.
**Limit, unchanged (PM step check item 2):** M1 counts how often a decision rested on a receipt-clocked side. It cannot say how stale those sides were on the venue's clock, because no stored field holds it.
`NOT RE-READ` — the M1 figure and the verdict were not routed to a fresh reader; the query file is committed so Langston can re-derive them.
