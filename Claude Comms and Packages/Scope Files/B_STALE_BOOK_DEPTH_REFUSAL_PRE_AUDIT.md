# B-STALE-BOOK-DEPTH-REFUSAL — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Batch:** row 8b, `B-STALE-BOOK-DEPTH-REFUSAL` (`#1085`) · owner CC-C (ANALYST Claude) · **STEP: 2 of 11** · NEXT STEP: 3 of 11 after Langston's Step-2 ruling
**change-class: architecture** (unchanged from scope r2)
**Scope:** `Claude Comms and Packages/Scope Files/B_STALE_BOOK_DEPTH_REFUSAL_SCOPE.md` r2; Langston APPROVED r2 in Discord `1581681876383309948` with two corrections for this commit (§0 rows 4-5) and two items carried into increment 2 (§12).
**Audit ref (code):** `887d9d1f1ee2` (`887d9d1f1…`, origin when the reads began). Re-checked at `c20620051e9efdab08ffe68c2e439a3f9fd66521` (origin at writing): the only change under `server/`, `shared/`, `client/` and `scripts/crew-tooling/` since `887d9d1f1` is one new test file (`b-rollback-epoch-forward-db.test.ts`, +55), which this batch does not touch. **Every `path:line` below resolves at both refs.** `aee` = `server/services/active-execution-engine.ts`; `ds` = `server/services/execution/depth-source.ts`; `kad` = `server/exchanges/kraken/kraken-websocket-adapter.ts`; `arc` = `server/services/passive-archive/equity-spot-archiver.ts`.
**Builds on:** row 8a (`B-OPEN-REFUSAL-DURABLE-ROW`, graded ref `9c12e6af1cdd638c066ce082e6a4142e5f17386d`, an ancestor of both refs above — checked). 8a gives every open refusal a durable row; this batch adds the readings that row needs to say WHY a book was old.

**KD-207 r4 declaration — increment 1 is OUTCOME-NEUTRAL.** OBJ-1 is an offline analysis script. OBJ-2 adds read-only readings and in-memory rings and writes them onto the refusal row; it changes no gate, threshold, ranking, sizing or admission decision, and no gate reads any new value. Increment 2 (OBJ-3) is the one that may change the gate and gets its own Step 1 and Step 2.

---

## 0. PREVIOUSLY STATED / NOW / REASON

> **PREVIOUSLY STATED (scope r2, line 31):** `recordDepthGateBlock (:367)`. **NOW:** `ds:368`. **REASON:** off-by-one in my scope; Langston's re-read gives `:368` too.

> **PREVIOUSLY STATED (scope r2, line 31):** the xStock `max(row, tick)` at `ds:94-95`. **NOW:** the function `applyXstockEntryTickAge` is `ds:81-96`; the `max` is the pair `ds:94` (return the snapshot when the tick is younger) and `ds:95` (otherwise carry the tick's age). **REASON:** I cited the two lines without the function; Langston cites `:95-96` against a slightly different count. The two lines that implement the max are `:94-95` at `c20620051`.

> **PREVIOUSLY STATED (scope r2 §2, #1220 row):** the book-trust breaker is `725a7f3f5`. **NOW:** the code commit is `cdf74ab5d` (B-BOOK-CHECKSUM-CIRCUIT-BREAKER, history aid §15.3); `725a7f3f5` is its deploy record. **REASON:** I cited the deploy commit as the code commit.

> **PREVIOUSLY STATED (scope r2 §2, row 5):** the open-positions-only resubscribe is "already fixed by `b9205dcbb` (below) — cite and close (objective 4)". **NOW:** it is a **tier-2 read: relevant and live, not credited with the 12 hours-old refusals**. OBJ-4 is withdrawn (scope §4); `b9205dcbb` changed which symbols are resubscribed after a reconnect, and the 12 refusals do not line up with it (scope §3 candidates). **REASON:** Langston correction 1 — the body was corrected in r2 and the provenance table was not, and the table is the copy Steps 2 and 10 read.

> **PREVIOUSLY STATED (scope r2, line 92):** "45 lines at 42 instants", a floor of "≥ 8.7 min", SENT/XDC "the furthest", TRUST "+40 s". **NOW:** **51 lines** — 45 `reconnecting in` plus 6 `forcing reconnect: no data frame for > 120000 ms`, the six on three instants (11-17 08:03:23, 08:05:53, 08:08:23); 42 distinct instants is the union's count. Floor **≥ 8.66 min** (XDC/USD). SENT and XDC at about +8.7 min are the **nearest** of the eleven; the furthest are CHIP (+307.7 min) and INJ/STX (−141.2 min). TRUST #2 is **+39 s**. **REASON:** Langston correction 2 — I counted one tag and quoted the union's instant count; the floor was rounded up; "furthest" was inverted.

> **PREVIOUSLY STATED (scope r2, line 95):** 86 crypto opens after the fix. **NOW:** **87** at Langston's read (one more open since mine). **REASON:** a live count read on a different day. The OBJ-1 script recounts at its run time and prints its ref and instant.

> **PREVIOUSLY STATED (my scope notes, §3):** the whole population sits in the error-log archives "reachable through 11-13". **NOW:** that reach **shrinks by one day at every 00:00Z rotation**: `error.log` keeps `rotate 30` (`comms-infra/staging/logrotate-dawntrader-app.conf:24`) and staging holds exactly 30 archives today, the oldest `error__2026-11-14_00-00-00.log.gz` (holding 11-13). The 11-13 refusals leave disk tonight; the 12 hours-old refusals (11-15 to 11-19) leave over the next week. **REASON:** I read the reach without reading the retention. **Fix folded in (disposition 1):** the population is frozen into this commit — `scripts/analysis/b8b/population_extract_2026-12-13.tsv`, 1,706 lines from all 30 archives plus `error.log`, taken 2026-12-13 ~15:20Z: every `DEPTH_GATE_BLOCK` line (**303**, equal to the scope census — the positive control), every `reconnecting in` / `forcing reconnect` line from every adapter (1,345 — a superset; OBJ-1 registers its own filter before it runs, §9), and every #1220 trust tag except `BOOK_SUB_REJECTED` (**58** = 14 + 14 + 14 + 15 + 1 + 0, equal to the §2.2 counts). Each line is prefixed with its source file.

---

## 1. What this audit had to establish

1. **Where a book's age comes from, per class, and every place that age is read** — so the new readings sit on the same stamp the gate reads (§3, §4).
2. **Whether the hours-old crypto refusals came from the #1220 untrusted path** — if they did, the cause is the trust breaker, not staleness (§5.1).
3. **Whether the three-term rule's inputs exist at runtime today** — term 2 (the symbol's own expected gap) and term 3 (a distinct-symbol live count) — or need new state (§6).
4. **What a restart does to that state** (§7) and **who else reads the stamps** (§8).
5. **The edge-method items** the step-2 skill and the edge-finding method require: population, baseline, time-ordered split, controls, the worthwhile gain frozen with a UTC time, and the STUDY_FRAMEWORK record (§9, §10).

## 2. The six sources

### 2.1 Code at the ref
Read at `887d9d1f1`, re-checked at `c20620051`:
- `ds`: `applyXstockEntryTickAge` `:81-96`; `getDepthSnapshot` `:113` (crypto `:119-129`, age `book.ageMs` `:125`, source `crypto_ws_book`; xStock from the newest `xstock_spot_ticker_snap` row `:131-`); `WarmthKind` `:281`; `assessWarmth` `:346-361` (null → `no_book`; `snap.ageMs > config.warmthMaxAgeMs` → `stale_book age=…ms>…ms` `:352-353`; then `thin_book`); `recordDepthGateBlock` `:368`, keyed `${assetClass}:${reason.split(' ')[0]}`.
- `kad`: `bookUpdatedAt` Map `:458`; **one write site** `:1451`, stamped after the checksum arm (`:1425-1443`, a mismatch `continue`s) and after the trust gate (`:1447`, a non-trusted unverified book `continue`s), "on every applied delta"; readers `:1206` (ticker-vs-book probe) and `:4102` (`getBookForFill`, which first refuses an untrusted book `:4101`, then returns null on an empty side `:4103-4105`). Trust state `getBookTrustState` `:4255`; `confirmBookUntrusted` `:4415-4430` logs `[#1220][BOOK_UNTRUSTED]`.
- `arc`: `lastTickerUpdateAt` `:222`, written only on `frameType === 'update'` `:336`; `latestEquityTick.set(… observed: true)` `:347`, only on an update frame with a finite mark; a snapshot frame refreshes price and sides but never `tsMs` or `observed` (`:356`, `:364`). `EQUITY_TICKING_WINDOW_MS = 60_000` `:258`; `countEquitySymbolsUpdatedSince` `:260-262`.
- `aee`: `OpenAuditPayload` `:341-343`; `DepthGateRefusalKind` `:372-375`; `FEED_READING_DEPTH_KINDS` `:382-384`; `readXstockFeedReadings` `:399-419` (an absent input writes NULL, `:405-408`); `_evaluateOpenDepthGate` `:1022`, the xStock tick-age apply `:1051-1055`, `assessWarmth` `:1056-1057`; the open-path refusal `:7889-7901` — `recordDepthGateEvaluation` `:7889`, gate `:7890`, warn `:7892`, `recordDepthGateBlock` `:7893`, `recordOpenFailed` `:7895`, and the audit attached **only for xStock attach-set kinds** `:7898-7900`. **A crypto refusal row carries no reading today.** Liveness block `:7911-7919` (xStock only).
- `shared/schema.ts`: `executionAttemptAudit` `:2523`; 8a's columns `frame_age_ms` `:2552`, `update_age_ms` `:2553`, `cohort_t` `:2554`, `cohort_warm` `:2555`, `feed_read_enabled` `:2556`.
- `server/services/execution/depth-gate-config.ts`: `fill_depth_gate.warmth_max_age_ms` `:39`, fail-closed on a missing key `:77`.

### 2.2 Logs and database
- Error-log archives `error__2026-11-14` → `error__2026-12-12` plus `error.log`, now frozen in the extract (§0 row 7). Census 303 `DEPTH_GATE_BLOCK` lines: crypto `stale_book` 25 · `thin_book` 3 · `no_book` 1; xStock `venue_transition_pause` 168 · `stale_book` 70 · `hollow_book` 36. Re-derived by Langston at the objects.
- #1220 tags since 11-13: `BOOK_SUB_REJECTED` 74,458 · `BOOK_SUSPECT` 14 (all 11-26 14:57) · `BOOK_TRUST_RESTORED` 14 · `BOOK_RESYNC_DEFERRED` 14 · `SYMBOL_KEY_AGREEMENT` 15 · `BOOK_SUB_WITHHELD` 1 · `BOOK_UNTRUSTED` **0** · checksum mismatches 0.
- Database (`dt-sql`, `dt_reader`): `closed_trades` paper crypto/xStock opens per window (scope §3); `crypto_spot_ticker_snap` for the historical term-3 proxy (§6.3); `execution_attempt_audit` holds 8a's rows once 8a deploys.

### 2.3 System Impact Map
`SYSTEM_IMPACT_MAP.md:84` (the fill depth gate, P19-B4b.1 state), `:369` (#1220 trust breaker, including `POST /api/active-engine/book-recheck/:symbol` → `requestBookRecheck`), `:1162`, `:1164` (xStock entry tick age). **Gap:** the map has no entry for any per-symbol inter-arrival state on either adapter, because none exists — Step 10 owes the rings an entry (P-13).

### 2.4 System Manual
`SYSTEM_MANUAL.md:966` (the gate: crypto 5 s / xStock 15 s), `:971-972` (the xStock tick age), `:5950` (an untrusted book is refused), `:964` (`up_tol`), `:724`. **No contradiction with the code.** The Manual describes staleness as one flat age per class; Step 10 adds the recorded readings and the three-term rule as the design increment 2 works toward (P-13).

### 2.5 The ledger
`RUNNING_ISSUES.md:10508` `#1085` OPEN, amendments `:10514`, `:10516`; `#1220` CLOSED `:11569`. History aid ledger hits `#976`, `#1222`, `#1225`, `#1226`, `#1242`, `#1270` (§15.3) — read; none is a decided ruling on book staleness that this batch would contradict (§9.5(b-ii)).

### 2.6 Provenance
- `bridge/canonical/` is **silent** on book freshness. Positive control: the same search finds "order book" once (`Phase_11` `:506`), so the instrument can return a hit.
- **Original intent — `Claude Comms and Packages/Scope Files/P19_B4b_1_PRE_AUDIT.md:68`:** majors p50 ≈ 0 ms, p90 < 60 ms, p99 < 400 ms; thin pairs p99 ≈ 1.5–2 s, max 6–8.7 s; *"a crypto warmth staleness bound ~3–5s passes every healthy book"*; sampled 5 min on 12 pairs; xStock "tens of seconds". ⇒ **the 5 s bound was fitted to 12 pairs over 5 minutes and assumed every subscribed symbol updates like those 12.** A quiet altcoin that legitimately goes 30 s without a book change is outside the sample it was set from. That is the scope's "old + alive" cell, and it is why this is a working-as-designed-but-unaddressed case (outcome 2), not a defect.
- Provenance table, scope §2, as corrected in §0.

## 3. Entry points

From the census aid (§15.2) at the ref:
- `ds` has **0 entry points of its own**; it is reached `index.ts:615` → `active-engine-service.ts:9` → `aee:540`, i.e. only through the engine.
- `kad` is reached `index.ts:1149`; **10 entry points** — `setInterval` at `:617`, `:1753`, `:2357`, `:2798`, `:3246`, `:3486`, `:3834`, `:3937`, `:4551`, and `start` `:4685`; plus socket message handlers (`:884`, `:931`, `:1000`) the aid lists as listeners it cannot see (its "cannot see" line 7). The book stamp `:1451` is on the message path, not a timer.
- `arc` is reached `index.ts:1256` → `passive-archive-bootstrap.ts:29`; `setInterval` `:531`, `:658`; the tick writes `:336`/`:347` are on the message path.
- `execution_attempt_audit`: Drizzle table `schema.ts:2523`, 13 typed uses in 2 files; raw SQL at `archive-count-estimate.ts:26`, `s5_query.sql`, `b75-retention-sweep.ts:301` (45-day retention), `aee:422`.

## 4. Census per hop

| hop | writes | reads | mutates / deletes | schedules |
|---|---|---|---|---|
| **H1 crypto book stamp** `kad:1451` | `bookUpdatedAt[sym] = now` on an applied, trusted (or verified) delta | — | the Map entry is overwritten and **never deleted or cleared** — re-derived at `c20620051`: the name has 4 hits (`:458`, `:1206`, `:1451`, `:4102`), the only write is `:1451`, no `.delete`/`.clear`; `softResubscribeAll` clears `orderBooks` (`:4604`) but not this Map. ⇒ a stamp outlives unsubscribe, reconnect and re-subscribe, and only ages | message path, no timer |
| **H2 crypto age** `kad:4092-4110` → `ds:120-128` | — | `bookUpdatedAt`, trust state, the book | — | — |
| **H3 xStock tick** `arc:336`, `:347` | `lastTickerUpdateAt`, `latestEquityTick` (update frames only) | — | `arc:280` clears `lastTickerUpdateAt` | message path |
| **H4 xStock age** `ds:131-` row age; `ds:81-96` max with the tick | — | the newest snapshot row; the tick | the carried `ageMs` is replaced by the larger | — |
| **H5 gate** `ds:346-361` via `aee:1056` | — | `snap.ageMs`, `warmth_max_age_ms` | — | — |
| **H6 refusal** `aee:7889-7901` | counters `:7889`, `:7893`, `:7895`; the 8a outcome with `stageKind` and (xStock attach set only) the three readings | the gate result | — | — |
| **H7 row** 8a's single writer `aee:~431` | one `execution_attempt_audit` row | the outcome's `audit` payload | retention deletes at 45 days (`b75-retention-sweep.ts:301`) | the sweep's schedule |

**Sibling producers of an age that is not the gate's:** the close-side `assessWarmth` at about `aee:5923` (records, never blocks — out of scope); the consumption check `aee:8122-8136` reads the same carried age again before `openOrder` (§8).

## 5. Findings

### 5.1 The hours-old crypto refusals did not come from the untrusted-book path
`getBookForFill` returns **null** for an untrusted book (`kad:4101`), so an untrusted book reaches the gate as `no_book`, never as `stale_book` (`ds:121`, `ds:348-350`). The 12 hours-old refusals are all `stale_book`. Independently, `BOOK_UNTRUSTED` appears **0** times in the reach and the 14 `BOOK_SUSPECT` lines all fall at 11-26 14:57, after every one of the 12. ⇒ **the untrusted path cannot have produced them.** The trust check and the age come from one synchronous call (`kad:4092-4116`), and #1220 was deployed 2026-10-20 21:50Z (`725a7f3f5`, `RUNNING_ISSUES` #1220), before the reach opens on 11-13, so the untrusted path existed for the whole window and would have shown as `no_book`. **Two consequences for OBJ-1, from the reader (§16):** a trusted book that went quiet refuses as `stale_book`, and if its trust then flips the same episode continues as `no_book` — so OBJ-1 groups refusals into per-symbol episodes and does not count a reason change as a new episode; and `softResubscribeAll` empties every book until the next snapshot, which also reads `no_book`, not `stale_book`. **NOT RE-READ:** that every path into `restoreBookTrust` (`kad:4455`) also reaches the stamp at `:1451` in the same frame — read at `:1448-1451` only.

### 5.2 The stamp that makes a book "old" is a single write, and that is good news
Crypto age is `now − bookUpdatedAt[sym]`, and `kad:1451` is the only writer. A book goes old when **no applied delta arrives** for that symbol — either because the market for it is quiet (old + alive) or because its channel died (old + dead per symbol). The stamp cannot tell those apart. That is exactly what terms 2 and 3 exist to add, and it means **one hook at `kad:1451` sees every event the age is built from.**

### 5.3 For xStock the gate reads the tick, not the row, in practice
From 11-24 the xStock `stale_book` ages cluster at 30 s – 2 min (26 of 38) with a median of 42 s, and a snapshot row is written for every frame including replays (`ds:65-68` comment). With the tick-age max in place since `e3a96a8126f0` (11-24), the larger age is almost always the tick's. **This is the scope's §5 prediction for xStock, still a prediction:** OBJ-2 records the row age and the tick age separately so OBJ-1/OBJ-3 can count it rather than infer it.

### 5.4 Crypto refusal rows carry nothing today
`aee:7898-7900` attaches readings only when `_openClass === 'xstock_spot'`. A crypto `stale_book` row from 8a will hold the reason string and nothing that separates quiet from dead. That is the core OBJ-2 gap.

## 6. Do the three-term inputs exist at runtime?

### 6.1 Term 1 — the age
Exists. Crypto `book.ageMs` (`kad:4102` → `ds:125`); xStock the carried max (`ds:94-95`). **But for xStock the two inputs are merged before the gate sees them** — `applyXstockEntryTickAge` returns one `ageMs`. OBJ-2 needs both, so the gate result must carry the row age and the tick age beside the merged one (P-5). The merge itself is untouched.

### 6.2 Term 2 — the symbol's own expected inter-arrival gap
**Does not exist on either class.** Nothing keeps a per-symbol history of stamps. Needs new state: a small fixed-size ring of the last 64 gaps per symbol, written at the stamp the age reads (`kad:1451` crypto; `arc:347` xStock — the `tsMs` the tick age uses, not `:336`, which can differ when an update frame has no finite mark). Read at refusal time only: expected gap = p95 of the ring, `null` under 8 samples. Cost on the hot path: one Map lookup and one array write per stamp; the sort happens only on a refusal (a few per day).

### 6.3 Term 3 — feed liveness as a distinct-symbol count
- **xStock: exists** — 8a's `cohort_t`, distinct symbols updated in the trailing 60 s, NULL until warm (`aee:403-408`, `arc:260-262`).
- **crypto: the data exists, the reading does not.** `bookUpdatedAt` holds one stamp per symbol, so "distinct symbols with a stamp in the trailing W ms" is one pass over the Map at refusal time. It needs a public read on the adapter (the Map is private), no new state. **But a bare count over the Map reads two healthy states as a dead feed** (reader, §16; re-derived at `c20620051`): an untrusted or suspect symbol stops being stamped while the feed is fine (`kad:1365-1370`, `:1442`), and after `softResubscribeAll` or `stop()` there are no books at all (`:4604`), so the count falls with nothing wrong. ⇒ **the count is taken over symbols that currently hold a trusted book** (`orderBooks.has(sym)` and `getBookTrustState(sym) === 'trusted'`) with a stamp inside W, **and every row also records the denominator, `feed_tracked_symbols`** = the trusted books held now. A low count over a normal denominator is a quiet or dying feed; a zero denominator is "no books held", which is a different state and must not read as dead.
- **xStock denominator:** `lastTickerUpdateAt.size` (`arc:222`, written `:336`, cleared only by the test reset `:280`) — the symbols seen since the process started.
- **Window.** The feasibility read used 10 s for crypto (22–103 distinct symbols in the 10 s before each of the 12 refusals; the QCAD negative control showed 0 rows of its own over its gap against 34 live symbols). xStock's cohort is 60 s. **Judgement call for Langston (J1):** keep crypto at 10 s and xStock at 60 s, each row recording its window in `feed_live_window_ms`, rather than forcing one window on two venues with very different update rates.
- **Historical term 3 is a proxy** (`crypto_spot_ticker_snap` recorder rows), not the adapter's own stamp. OBJ-1 labels it as such.

## 7. What a restart does

The rings and the crypto stamp Map are plain in-process state. **A deploy empties them**: for the first 8 stamps per symbol the expected gap reads `null`, and right after start the crypto live count is low until books re-stamp. These are **warm-up nulls, not failures**, and the OBJ-2 verification states a warm-up window (one hour after the deploy) instead of measuring through it. xStock's `cohort_warm` already handles its own warm-up. Nothing here is a gate input, so a cold ring cannot change a trading decision.

## 8. Sibling readers of the same stamps

| reader | reads | effect of this batch |
|---|---|---|
| ticker-vs-book probe `kad:1206` | `bookUpdatedAt` | none — the ring is written beside the stamp, the stamp is unchanged |
| consumption freshness `aee:8122-8136` | the carried age again | none; its xStock audit `aee:8135` gains the same new readings (P-7) |
| `venue-quiet-alerting.ts:150` | xStock update ages | none (reads `arc`, unchanged) |
| `active-portfolio-manager.ts:308` | quote age | none |
| `server/scripts/b-xstock-freshness-monitor.ts:104` | xStock ages | none |
| `feed-integrity-monitor.ts:394-428` | recorder liveness, floor 0.60 | none; noted as the closest existing "is the feed alive" reading — it reads the recorder, not the adapter, so it is not reused for term 3 |

## 9. Edge-finding method (loaded; `EDGE_FINDING_METHOD.md` r4, KD-184/KD-224)

- **Decision a better prediction changes:** whether the fill depth gate refuses an open on an old book. Who acts: the engine, at each open. Error costs: a wrong refusal loses one open on a healthy quiet book (opportunity); a wrong pass opens on a dead book (a fill at a price that no longer exists — capital). **The second is the expensive one, so the rule may only narrow refusals where a dead book is ruled out.**
- **Population, named and counted:** crypto `stale_book` refusals 25 (11-13 → 12-09, 11 symbol-days; 17 before the OBJ-5 deploy at 11-24 of which 12 are hours-old, 8 after, all ≤ 35 s); xStock `stale_book` 70 (32 before 11-24, 38 from 11-24 on 194 open symbols). Source: the frozen extract at this commit (§0 row 7), 303 lines, 30 archives + `error.log`. Opens as denominators: crypto 107 before / 83→87 after; xStock 279 / 351.
- **Baseline:** the flat limits in force — crypto 5,000 ms, xStock 15,000 ms (`fill_depth_gate.warmth_max_age_ms`).
- **Time-ordered split:** **train** = before 11-20 (the 12 hours-old crypto refusals and the 11-17/11-19 xStock clusters); **validation** = 11-20 → the OBJ-1 run date; **final test** = from the OBJ-2 deploy, on rows carrying the new readings. The final test is not opened until the rule is frozen in increment 2's Step 2.
- **Positive control:** the 12 crypto refusals with age > 30 min before 11-20 — OBJ-1 must reproduce exactly 12 (and 13 on the ≤ 30 min side) or its filter is wrong.
- **Negative control:** QCAD (120,111 ms, 0 own rows in its gap while 34 other symbols were live) — the case a per-symbol rule must NOT pass automatically, because a symbol going silent behind a live feed is exactly the old + live suspicion cell.
- **Worthwhile gain, FROZEN 2026-12-13T15:21:50Z, before any final-test data exists:** increment 2's rule is worth adopting only if, on the final-test window, it **removes at least 50% of the refusals classed old + alive with a book that re-stamps within its own expected gap**, AND **passes zero books later shown dead** (no stamp within 5 × its expected gap, or a #1220 untrusted event, or a whole-feed drop in the live count). Either half failing ⇒ keep the flat limit.
- **Final window size:** 20 refusals carrying the new readings, or 45 days from the OBJ-2 deploy, whichever comes first; fewer than 10 refusals at 45 days ⇒ **inconclusive**, and the flat limit stays.
- **Prediction, as written in scope §5 (unchanged):** crypto refusals after OBJ-5 are mostly old + alive on a quiet symbol; xStock refusals from 11-24 are mostly driven by the tick age, not the row age.

## 10. STUDY_FRAMEWORK record (§1 five rows; plan frozen per §3 at the UTC time above)

| row | content |
|---|---|
| **Question and decision** | Does a per-symbol expected gap plus a distinct-symbol live count separate quiet-but-alive books from dead ones well enough to narrow the fill depth gate's flat age limit without passing a dead book? Decision: adopt / do not adopt increment 2's rule. |
| **Population and source** | Every `stale_book` refusal on both classes. Historical: the frozen extract (303 lines) + `closed_trades` + `crypto_spot_ticker_snap` (proxy). Forward: `execution_attempt_audit` rows with the OBJ-2 readings. |
| **Design and controls** | Time-ordered train / validation / final as §9; positive control the 12; negative control QCAD; xStock judged separately from crypto, never pooled. |
| **Measures and decision rules** | Per refusal: cell (old+dead / old+live / fresh) from terms 1-3; re-stamp time after the refusal. Decision rule: the frozen gain in §9. |
| **Run and recovery** | OBJ-1 runs offline on the extract and staging reads, prints its ref, instant and filters. A restart inside the final window empties the rings; rows in the first hour after any restart are reported separately as warm-up, never dropped silently. |

## 11. Risk and blast radius

- **Trading path:** two hot-path writes (one per stamp) and two refusal-time reads. No gate input changes. A thrown error in the reading code must not refuse or open anything: the readings follow 8a's pattern — an absent input writes NULL, a throwing read records NULL and warns (`aee:410-417` is the model).
- **Memory:** about 700 crypto + 468 xStock symbols × 64 numbers — under 1 MB.
- **Schema:** nullable columns only; the 8a writer already writes partial payloads; the rollback drops the columns. Retention is the existing 45-day sweep.
- **Deploy:** rides 8a's deploy slot, after row 9j, per scope §7. A DEPLOY_WINDOWS `open` row is added in this commit (KD-56).

## 12. Carried into increment 2's Step 1 (OBJ-3), unchanged from scope §4 plus Langston's two

(i) a re-request path for an old + live book (SIM `:369` names `requestBookRecheck`; **NOT RE-READ** whether the open path can reach it); (ii) how many old + live suspicions per day are acceptable; (iii) the per-class cells table. **Added by Langston (`1581681876383309948`):** (iv) the xStock `max(row, tick)` is deliberately over-stated (`ds:90-93` names his Step-4 ruling) and **the fail-closed over-statement survives any new rule** — a per-symbol rule fitted to observed gaps must not quietly narrow it; (v) increment 2 owes its own DEPLOY_WINDOWS `open` row in its own Step-2 commit. **Added by this audit:** (vi) the ring records every stamp, including the first stamp after a reconnect or a trust restore — and because the stamp is never cleared (§4 H1), that first gap spans the whole outage — so a reconnect gap enters a symbol's p95 and would loosen its expected gap — increment 2 must exclude gaps that span a reconnect or untrusted interval, or use a statistic that a single long gap cannot move.

## 13. What this audit could not settle (stated, not glossed)

- *(Settled this revision: `bookUpdatedAt` entries are never deleted — §4 H1. The ring therefore lives as long as the process, like the stamp, and §12 (vi) carries the outage-gap consequence.)*
- Whether the gate can reach `requestBookRecheck` — increment 2.
- Historical term 3 is a recorder proxy, not the adapter's stamp.

## 14. Implementation plan (increment 1)

| # | item | from |
|---|---|---|
| **P-0** | Freeze the population: `scripts/analysis/b8b/population_extract_2026-12-13.tsv` (in this commit). | §0 row 7 |
| **P-1** | **OBJ-1 script** `scripts/analysis/b8b/stale_book_refusals.ts` (run with `npx tsx`, read-only): parses the extract; registers before running the reconnect filter (Kraken spot adapter lines only), the "alive" threshold (≥ 1 recorder row from another symbol in the 10 s before the refusal) and the hours-old cut (> 30 min); joins `dt-sql` reads of `crypto_spot_ticker_snap` and `closed_trades`; prints ref, run instant, each refusal's cell, and the 12 / 13 split; groups refusals into per-symbol episodes, so a `stale_book` → `no_book` reason change inside one episode is not a second episode (§5.1). **Fails loudly** if the positive control does not reproduce 12. Also reports the post-11-24 > 30 min count. | §5, §9 |
| **P-2** | Migration `drizzle/migrations/2026-12-1x-b-stale-book-depth-refusal.sql` + tracked rollback, `git add -f`, MANIFEST entry. Nullable columns on `execution_attempt_audit`: `book_age_ms` bigint, `book_row_age_ms` bigint, `book_tick_age_ms` bigint, `book_gap_expected_ms` bigint, `book_gap_samples` integer, `feed_live_symbols` integer, `feed_tracked_symbols` integer, `feed_live_window_ms` integer, `book_trust_state` text (nine). | §6 |
| **P-3** | `shared/schema.ts`: the nine columns beside 8a's (`:2552-2556`); extend `OpenAuditPayload` (`aee:341-343`). | §6, §2.1 |
| **P-4** | Gap rings: crypto at `kad:1451` (beside the stamp, same instant) with public reads `getBookGapStats(sym)` and `countTrustedBooksUpdatedSince(sinceMs)` → `{ live, tracked }` over trusted held books only (§6.3); xStock at `arc:347` with `getEquityTickGapStats(sym)` and `countEquitySymbolsTracked()` (`lastTickerUpdateAt.size`). Ring size 64, p95, `null` under 8 samples. A pure helper module for the ring with its own unit tests. | §6.2, §6.3 |
| **P-5** | `ds:81-96`: return the row age and the tick age beside the merged `ageMs` (new optional fields on the snapshot); **the merge, the refusals and the carried age are byte-for-byte unchanged.** The gate result passes them through. | §6.1, §12 (iv) |
| **P-6** | `readCryptoFeedReadings(symbol, snapshot, nowMs)` in `aee`, mirroring `readXstockFeedReadings` (absent input → NULL, throwing read → NULL + warn); extend the xStock reader with `book_row_age_ms`, `book_tick_age_ms`, gap stats. | §5.4, §11 |
| **P-7** | Attach at `aee:7898-7900` for crypto `stale_book` / `no_book` / `thin_book` as well as xStock; same readings on the consumption audit (`aee:8135`) and on the OPENED row (`aee:8971`) as the control population. | §5.4, §8 |
| **P-8** | `book_trust_state` from `getBookTrustState` (`kad:4255`) on every crypto attached row. | §5.1 |
| **P-9** | Unit tests with a fake adapter: quiet-alive symbol (old age, normal expected gap, live count high), dead symbol behind a live feed (old age, gap ≪ age, count high), dead feed (old age, count ≈ 0 over a normal denominator), an untrusted symbol (leaves both count and denominator), no books held after a re-subscribe (denominator 0, not "dead"), cold ring (NULL gap), throwing read (NULL + no refusal). | §6, §7 |
| **P-10** | A mutation fence: the depth-gate counters and every refusal reason are unchanged with the readings on (same harness shape as 8a P10). | KD-207 |
| **P-11** | DEPLOY_WINDOWS `open` row for increment 1 (in this commit). | §11 |
| **P-12** | Step 7 read: one hour after the deploy (warm-up), then rows carry non-NULL readings on both classes; OBJ-1 output committed. | §7 |
| **P-13** | Step 10: System Impact Map entry for the rings and the new readings; System Manual text at `:966-972` for the recorded readings and the three-term design. | §2.3, §2.4 |

No plan item is UNAUDITED. P-4's ring lifetime is the process lifetime (§4 H1, settled).

## 15. AUDIT AIDS RUN

All from `scripts/crew-tooling/`, exit 0, at `887d9d1f1ee2`. Full output kept in the session scratchpad; the "cannot see" lines are quoted as each tool printed them in substance below.

### 15.1 code-refs (1,443 files)
`getDepthSnapshot` 19 references in 5 files · `assessWarmth` 10 · `readXstockFeedReadings` 8 · `countEquitySymbolsUpdatedSince` 11. Every hit followed: the five `getDepthSnapshot` files are the engine, depth-source, its tests and the close path (close side out of scope, §4); the `assessWarmth` close-side call `aee:~5923` is a recorder (not relevant: never blocks). **Cannot see:** class methods (so `getBookForFill`, `getBookTrustState` were traced by hand, §2.1); raw SQL; string-keyed access; dynamic import/require; JS, shell, Python, systemd; TS outside both tsconfigs (`scripts/`).

### 15.2 census
Entry points as §3. Searched 1,612 graph files, 702 server files, 183 entry lines, 2 pm2 entries, 55 systemd units. **Cannot see (seven lines):** type-aware uses; string-keyed access; shell/Python/systemd beyond entry lines; computed imports; HTTP routes; off-repo systemd/cron and the PM2 dist assumption; non-standard entry points (setTimeout chains, event listeners) — which is why the message-path stamps in §3 are named by hand.

### 15.3 history (`--ref origin/migration/aws-supabase`, header `887d9d1f1ee2`)
`ds` 12 commits / 12 attributed / 7 batches / 0 unattributed · `kad` 85 / 50 / 20 / 35 (former name `server/services/kraken-websocket-adapter.ts`; batches include B-BOOK-CHECKSUM-CIRCUIT-BREAKER `ab5d9d191 5c5abef81 2182b10fa cdf74ab5d`) · `arc` 27 / 25 / 16 / 2 · `aee` 407 / 253 / 84 / 154 (former name `paper-execution-engine.ts`) · `schema` 299 / 88 / 65 / 211. Ledger hits `#976 #1222 #1225 #1226 #1242 #1270`, `DELETED_COMPONENTS_LOG:1347` — all read for intent; none rules on book staleness (§2.5). **Not covered:** batch-ids only in commit bodies; issues named only in prose; history before a file's first commit; phase sub-batch ids; basename matching; former names one rename deep; multi-hop renames untested.

### 15.4 The eight blind spots
1. **Two value lists agreeing:** `FEED_READING_DEPTH_KINDS` (`aee:382-384`) and `DepthGateRefusalKind` (`aee:372-375`) — P-7 widens the attach set by class, not by editing the kind list; the test in P-9 asserts the set.
2. **Literal copies of a list:** the warmth limits live once in `module_constants` (`depth-gate-config.ts:39`); the System Manual's "5 s / 15 s" is a prose copy, flagged for Step 10.
3. **Properties and fields:** the new snapshot fields (P-5) are optional, so every existing reader compiles unchanged; tsc is the check.
4. **Sibling producers:** the close-side warmth and the consumption check (§4, §8).
5. **Site meaning:** `bookUpdatedAt` means "last applied trusted delta", not "last frame" — §5.2; the xStock `tsMs` means "last venue change with a finite mark" — §6.2.
6. **Error paths:** a throwing read writes NULL, never refuses (§11, P-9).
7. **Library behaviour:** none new.
8. **Files outside the TS programs:** the OBJ-1 script lives in `scripts/` (outside both tsconfigs, so code-refs cannot see it); the logrotate conf (§0) and DEPLOY_WINDOWS are read by hand.

## 16. Self-review, reader, and what is not re-read

- Re-derived at the ref this revision: every `path:line` in §2.1 and §14; the census 303 (from the extract, equal to the scope and to Langston's count); the 58 trust tags; the archive count 30 and `rotate 30`.
- REVIEWER: claim-only · what other states are consistent with (A) "no crypto `stale_book` came from the #1220 untrusted path" and (B) "a crypto distinct-symbol live count is computable from existing adapter state and reflects feed liveness" · A consistent, with two OBJ-1 consequences (reason change mid-episode; `softResubscribeAll` reads `no_book`); B **hit** — a bare Map count misreads untrusted symbols and an empty book set as a dead feed, and the Map is never cleared · re-derived y (grep at `c20620051`: 4 hits on the Map, one write, no delete/clear; `isBookTrusted` absent = trusted `kad:4251-4257`; `orderBooks.clear()` `:4604`; #1220 deploy 2026-10-20 21:50Z). Folded: §4 H1, §5.1, §6.3, §12 (vi), §13, P-1, P-2 (ninth column `feed_tracked_symbols`), P-3, P-4.
- **NOT RE-READ:** that every route into `restoreBookTrust` stamps in the same frame (§5.1); whether the gate can reach `requestBookRecheck` (§12 (i)); the 22–103 feasibility range (my measurement, not independently re-run, and taken over all stamps, not trusted held books only).

## 17. Plain summary

The fill depth gate turns down an open when a book's last update is older than a fixed limit — 5 seconds for crypto, 15 for xStock. Some of those turn-downs are on books that are fine, just quiet; others are on books that have genuinely stopped. Today nothing recorded at the moment of refusal can tell them apart. This first increment changes no trading decision: it saves the old log lines before they age out, adds an analysis script that classifies every past refusal, and records three more facts on every future refusal — how often that symbol normally updates, how many other symbols were updating at the time, and (for xStock) which of the two clocks made the book look old. Only after that evidence comes in does increment 2 decide whether the limit should change.
