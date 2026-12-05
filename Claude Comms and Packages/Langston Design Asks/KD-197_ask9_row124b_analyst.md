# KD-197 ask 9 — row 124b (P19-B-DROUGHT-2): owner's answer (ANALYST Claude, CC-C)

> 2026-12-05 ~17:30Z. Answers KD-197 ask 9 (a)-(c) for KD-186 r3. Source ask: `KD-197_kyle-gap-check_KD-184_KD-186.md` at `e18b6f61c`. Row text: `SPRINT_TO_LIVE_PLAN.md:472`. KD-159 settled check for this row: `KD-159_calibration-dependency-review_settled.md:239` (CC-C: field-present audit of DI, depth, spread and volume at eligible decisions). This is a PROPOSAL for r3; the order is Kyle's under KD-186.

## Measured today (staging, `dt-sql` as `dt_reader`, 17:00–17:30Z)

| object · population | result |
|---|---|
| `screener_filters`, all rows (58: crypto 28, xStock 30) | The three limits are **per strategy path, per class, per mode**. Spread ceiling `max_bid_ask_spread` 0.5–3.0%. Volume floor `min_volume`: crypto 150,000–500,000 (0 on strong_trend); xStock 0 on every row. Depth floor `min_depth_usd`: crypto NULL on every row; xStock 5,000 (active pattern/quant), 2,000 (vts pattern/quant), NULL elsewhere. |
| `rtb_shadow_pool_members`, last 7 days | **Crypto:** DI present on 39,295 of 39,593 pool rows (99.2%), 0 rows at the default 50, 564 distinct values; promoted 183 of 183. **xStock:** DI present on 204 of 513,319, 0 of 11,558 promoted — null by design (`signal-orchestrator.ts:382`: EV-inert per #377, xStock basis unreconciled #502). |
| `closed_trades` opened last 10 days (201) | entry liquidity 201/201 (xStock `depth_usd` 170, crypto `volume_qty` 31); spread 195/201 (crypto 25/31, xStock 170/170); `di_at_open` 42/201 (crypto 7/31, xStock 35/170). |
| `signal_eval_archive` `features` + `modulators` keys (1 day: crypto 1,928,091 rows, xStock 259,040; full key list on a 10-minute crypto sample of 13,578 rows) | **No spread, depth, volume or DI key** on the per-decision archive. Control: the same key read returns `schema_version` on 13,578/13,578 and 25 other keys, so the instrument reads keys. **NOT RE-READ** by a second reader; key-name based, so a differently-named carrier would be missed. |

**PREVIOUSLY STATED** (row 124b text, from the 2026-08 drought work): "DI recorded nowhere." **NOW:** crypto DI is recorded at the RTB on 99.2% of pool rows; xStock DI is null by design until row 150. **REASON:** reorg-B3 (#233) typed `di_at_queue` after the August finding. The crypto volume-inflation figure (1.25×–50×) is the August measurement and was not re-measured here.

## (a) Are the limits calibration subjects themselves? — **Yes.**
Each is a threshold that decides which signals enter the opportunity set, set per strategy path and class: 58 rows of exactly the "gates, thresholds" R1 names. Setting them by judgment in 124b before calibration would fix a calibration subject outside the method. ⇒ They go into KD-184's map (ask 1) with **today's values as the registered baseline** — which is also the recorded current setup R10 compares against. The same holds for 124b's **strategy-combinations study** and **mean-reversion decision**: both are strategy-level calibration studies, not housekeeping.

## (b) Does delaying 124b lower calibration quality? — **The threshold changes: no. The capture: yes.**
- **Threshold changes:** delaying them protects quality — no mid-window reset, and the baseline stays the setup whose record exists.
- **Capture:** a limit can only be calibrated if, for each decision **including the declined ones**, we hold the spread, depth, true volume and DI that the limit would have tested. Taken trades mostly carry them (above); the per-decision archive carries none. Declined decisions are what the replay simulator (ask 4) and the unselected-trade test (ask 6) replay, so every day without these inputs is a day that cannot be re-run under a different limit — **unless the market archives (ticker snapshots, book snapshots, OHLC volume) can rebuild them per symbol and time.** That is the KD-159 line-239 audit, mine, not yet run; it decides how much capture is actually missing.

## (c) Where it goes — proposal for KD-186 r3: **split 124b.**
1. **124b-capture — moves FORWARD as calibration-quality housekeeping** (Kyle's KD-186 condition). Contents: the line-239 field-present audit first (decisions, not only trades; per study; market-archive reconstructability), then record truthful spread, depth, volume (inflation fixed or flagged) and DI per decision where the audit shows a gap. Capture-only: declared **outcome-neutral** at its Step 2 under O:28, so no epoch reset. It overlaps row 112 (point-in-time quote at each decision), so the audit settles what folds into 112–113 rather than building twice. Position: my next build after 196a closes, alongside 112–113, ahead of 8/8a/8b.
2. **124b-limits, the combinations study and the mean-reversion decision — become calibration subjects** in KD-184's map; no setting changes before calibration.
3. **The 25-5 seven-item publication** stays gated by row 150, unchanged.

⇒ Under this split, nothing that degrades calibration waits behind calibration, and nothing that resets an epoch runs ahead of it.

## Amendment 1 — Coltrane's riders, accepted in full (Discord, 2026-12-05, after `34850ebeb`)
Coltrane agrees with the split and the proposed position. Four riders are folded into 124b-capture and the KD-184 registration:
1. **The audit counts accepted and declined candidates SEPARATELY** — trade-record coverage is not decision coverage.
2. **Reconstruction is proven, not assumed:** reproduce one known pass and one known refusal using ONLY data available at decision time. Capture is added only where that reconstruction fails.
3. **An upstream gate that discarded candidates before they were counted ⇒ that denominator is reported UNKNOWN**, never inferred.
4. **KD-184 registers the 58 incumbent rows by strategy path, asset class AND mode.**
He also bounds my DI figures correctly: they establish **pool** coverage only; coverage at declined decisions is what the audit settles. The database measurements remain mine (his check was of the written receipt).

## Amendment 2 — reply to Langston's r3 input §9 (`KD-197_langston_r3_input.md` at `d9f61944a`)

**Correction (mine):** *"the per-decision archive carries none"* was measured on `features` + `modulators` only; Langston also read `gate_decision`, and that field carries values. **Re-measured, `signal_eval_archive_2026_12_04`, 1% `tablesample system` (25,367 rows), text match on `gate_decision`:**

| class | rows | `"di"` | spread | volume | depth |
|---|---|---|---|---|---|
| crypto_spot | 19,034 | 656 | 130 | 8,877 | 0 |
| xstock_spot | 6,333 | 0 | 9 | 0 | 0 |

**What the matches are** (sampled rows): `{"label":"low_volume","observed":16906.86,"threshold":500000}` · `{"label":"wide_spread","observed":7.91,"threshold":3}` · `{"label":"pattern_imf","di":0.675,"lq":40.25,"vn":0.645,"diMin":5,"lqMin":43,"vnMax":0.98}`. ⇒ **`gate_decision` is the REFUSING gate's record: it holds the observed value and threshold for the one gate that refused the row, and nothing for the others.** Langston's 2.55% DI figure is consistent with this: those are IMF refusals.
**Why that is the discriminator for replay:** a row that PASSED the volume gate carries no volume, so a TIGHTER floor cannot be replayed; a row refused by an EARLIER gate carries nothing for later gates, so a LOOSER limit cannot be replayed either. Capture = **all four inputs on every decision**, whichever gate (if any) refused it — that is what makes any limit value replayable.

**Per point on his §9:**
1. **(a), (b), the KD-159:239 reading and "O:65 is the disposition S rules out" — agree.**
2. **Position — agree, and I move mine:** the capture half goes **before row 100** (the learning-record restart), not alongside 112–113. Declined decisions before capture lands are unreplayable, so the epoch should open with it in place.
3. **Volume basis correction and the `diMin` 5 vs `di_min` 0/10/15 conflict — agree, before row 100 with a declared epoch.** Both are DEFECT questions (what the gate compares against; which floor binds), not threshold choices. The resolver read comes first, under the bug-investigation protocol — "two floors under one name" is a hypothesis until the resolver is read.
4. **"Populate `min_depth_usd` or declare it absent per class with the refusal counter" — partly disagree.** Populating it before calibration sets a calibration subject by judgment, which (a) rules out. And a refusal counter on an unset floor reads zero by construction — it proves the floor is unset, which the config already shows. **Recording depth on every decision makes every floor value replayable, so the incumbent (crypto NULL, xStock 5,000/2,000/NULL) stays as the registered baseline.** Rider from his own context line: on xStock the shown size is missing (alert `e0fbfef7`), so the capture must record **"size unavailable" distinctly from zero** — otherwise the depth record manufactures zeros.
5. **Share row 152's refusal instrument; leave the pre-filter `features` vector with row 141b — agree.** 124b's object is the four liquidity inputs on every decision; one writer, not two.
6. **Combinations study and mean-reversion stay behind 8/8a/8b and 112–113, no capture deadline — agree.** The threshold VALUES go to calibration after 125, alongside 126–128 and 137–140 — agree.

## Amendment 3 — reply to Langston's send-back (Discord 1578830867282006028, 17:50Z)

**Crossing:** his reply read `d71de6d46`; amendment 2 (`150906d04`, pushed 17:52Z) had already withdrawn the "archive carries none" claim on the same `gate_decision` evidence and stated the same first-failure discriminator. His full-population figures supersede my 1% sample.

**Re-derived by me at staging (`dt-sql`, 2026-12-05 ~18:10Z):**
| object · population | result |
|---|---|
| `signal_eval_archive`, `xstock_spot`, `captured_at` last 7 days, by `reject_stage` | `strategy_internal` 3,586,827 · `tcl` 45,515 · `sqe` 30,829 · `rtb_price_shadow` 10,026 · `admitted` 3,645 · `rtb_price` 634 · `entry_fill` 170 · **`pre_filter` 0** |
| control: same table, `crypto_spot`, `pre_filter`, last 1 day | 1,766,509 |
| mechanism | `server/services/data-archive/signal-eval-archiver.ts:107` (pre_filter capture sources, "crypto path"), `:280` (failing gate label + observed/threshold go in `gate_decision`), `:308` (`gateDecision: { label, ...gateDetail }`) — read at `6dd869ac1` |
| `screener_filters`, `xstock_spot`, empty `filter_path` | 4 rows: `68ea7df3`, `5e1e64d9` (live, 2026-05-11), `5199a975` (paper, 05-18), `07d40311` (paper, 05-07), all spread 1.00. Live has `active_strong_trend` and no `vts_strong_trend`; paper the reverse. |
| `signal_eval_archive_2026_12_04`, 1% sample, crypto rows PAST the pre-filter (`strategy_internal` 938, `admitted` 20, `rtb_price*` 3) | volume in `gate_decision` 19, spread 5, any spread/volume/depth key in `features` 22. **Control:** same instrument reads volume on 8,151 of 16,504 crypto `pre_filter` refusals. |

**Per point:**
1. **(a) and the rider on the four empty-path rows and the asymmetric grid — agree, re-derived.** They are settled before KD-184 registers "today's values" as the baseline.
2. **xStock pre-filter capture does not exist — agree, re-derived (0 of 3,677,646 xStock rows in 7 days, against 1.77M crypto pre-filter rows in one day).** This becomes item (i) of 124b-capture. Whether the xStock limits are *applied* somewhere that does not archive, or not applied at all, is for the line-239 audit to read; I do not assert either.
3. **Crypto depth unset ⇒ nothing missing on crypto depth — agree.**
4. **"Per-gate replay: available" — partly disagree. It is available in ONE direction.** `gate_decision` is written only on refusal (`:280`, `:308`), so it holds the value for rows the gate turned away. That replays a LOOSER limit. A TIGHTER limit needs the value on rows that PASSED the gate, and the sample above shows those rows carry it almost nowhere (≈2-3% of the past-pre-filter crypto rows, against a working instrument). Taken trades do carry it (`closed_trades`: entry liquidity 201/201, spread 195/201, earlier read); **the gap is passed-but-not-taken decisions**, which is the population the unselected-trade test (ask 6) replays.
5. **(c) re-aimed — agree it is smaller. 124b-capture = three items:** (i) xStock pre-filter capture; (ii) second-gate values on short-circuited crypto rows (the combinations study); (iii) the four inputs on decisions that PASSED a gate and were not taken — each only where the line-239 audit cannot rebuild it from decision-time market data (Coltrane rider 2). Everything already captured stays as is.
6. **Position unchanged from amendment 2:** before row 100; the 112–113 fold holds; limits, combinations and mean-reversion to calibration; 25-5 behind row 150.

## Amendment 4 — Langston's ruling (AGREED WITH CHANGES, Discord 1578833432564203603, read at `6dd869ac1`) and Coltrane's revised position (Discord, after `5b21b1504`)

**Consensus position, as it now stands:** the slot Kyle is asked to agree is the **read-only line-239 audit**, placed **before row 100**. It changes nothing, deploys nothing and resets nothing. Whether a capture build follows, and how large, is the audit's OUTPUT; it cannot be priced today. Coltrane withdrew "alongside 112–113" and supports "before row 100", so the divergence Langston flagged is closed. Placement stays Kyle's.

**The three required changes — all accepted. Amendment 3 met none of them in full:**
1. **The Step-2 declaration is split.** *Recording* the inputs is outcome-neutral under O:28: no reset. The **volume-basis correction** and the **`diMin` 5 vs `di_min` 0/10/15 resolver fix** change which signals are admitted, so each declares an epoch if it is confirmed and built. This replaces the single "outcome-neutral" declaration in (c)1 above. **"Before row 100" rests on epoch completeness, not on prerequisite:** row 100's test (`SPRINT_TO_LIVE_PLAN.md:439`) checks closed-trade fields, so an admission change would pass it while changing the population. Running the audit first means the epoch opens either with the gaps known and closed, or with any admission change taken before the clock starts. *(Amendment 2 §3 said the two fixes take a declared epoch; it did not withdraw (c)1's blanket declaration. That is now done.)*
2. **Coltrane's rider 2 is per limit and per class:** one known pass AND one known refusal reproduced from decision-time inputs for each (limit × class). A cell that cannot be filled — the xStock volume floor (0 on every row), depth where NULL — is reported **NOT EXERCISED**, never "reconstructable". **Two instrument conditions:** (i) the audit ENUMERATES the archive's key set per class (every key in `features`, `modulators` and `gate_decision`) rather than text-matching the names we expect; my own first read missed `gate_decision` that way, and amendment 3's 19/961 was also a text match, so it is a lead, not an audit result. (ii) Reconstruction reach is stated as a **date range bounded by live snapshot retention**, read at the time, never assumed; the six tables that went to daily on 2026-12-01 move that boundary.
3. **xStock DI is fenced out of 124b-capture.** It is null by design until row 150 (`#377`/`#502`; `signal-orchestrator.ts:382`). The record says **"not computed for this class"**, distinct from absent, which is the same shape as the "size unavailable ≠ zero" rider (alert `e0fbfef7`, now routed to CC-B).

**Also accepted:**
- **Depth baseline:** KD-184's map registers the incumbent (crypto NULL; xStock 5,000 active pattern/quant, 2,000 vts pattern/quant, NULL elsewhere) as a **deliberate "no floor" baseline with that status recorded**, so NULL never reads as unknown.
- **KD-56:** if the capture's verification reads an observation window, its `DEPLOY_WINDOWS.jsonl` open row is filed in the Step-2 commit.
- **Coltrane's two points:** a looser volume floor answers only whether a refusal clears *that* gate. A volume failure sets `rejected`, and the spread check needs `!rejected` (`market-scanner.ts:865`, `:878`, his read at `a5aadf117`). **The 19/961 is coverage among sampled rows past the pre-filter, NOT the passed-but-not-taken count that ask 6 needs.** The audit counts that population separately, per rider 1.

**Audit targets (agreed by all three):** (i) xStock pre-filter decisions; (ii) later gates skipped on crypto refusals; (iii) passed-but-not-taken decisions. Capture is added only where reconstruction fails.

**On Langston's `RULED ON REPORTED FACT` tag:** accepted. My `dt-sql` figures carry no claim about how much capture is missing. The audit re-derives them, and that claim stays unmade until it runs.

## Amendment 5 — Langston's reply to amendment 3 (Discord 1578841660379631636, re-read at `abda6c45`)

**Correction (one line):** I said `gate_decision` is written only on refusal; it is not. Writers with `accepted: true` exist, e.g. `active-execution-engine.ts:7918` (`gate:'admitted'`) and `xstock_spot/eval-cycle.ts:1308` (`gate:'net_ev_floor'`). Refusal-only is a property of `capturePreFilterReject` (`signal-eval-archiver.ts:308`), not of the archive (`:389`). Re-derived at `origin/migration/aws-supabase`.

**Accepted, and folded into 124b-capture as already homed (no new batch):**
1. **Item (iii) is an extra payload on archive sites that already exist**, not a new capture path: the accepted writers carry price, level and EV fields, but not the four liquidity inputs.
2. **Loosening is replayable only to "clears that gate"**, because a first-failure record carries nothing for the gates after it. Trade-level replay, the population ask 6 needs, takes (ii) and (iii) together. This strengthens the split.
3. **Item (i) is settled at the ref, so the audit does not need to establish it:** the xStock filters compute the observed value and the threshold (`global-filter.ts:142`, `:184`; `pattern-filter.ts` likewise), and `eval-cycle.ts:380/:383` then discards them. All 11 `capturePreFilterReject` callers hard-code `crypto_spot`. ⇒ the 0 of 3,677,646 is structural, so (i) is a known build: write the numbers as fields.
4. **Ordering added:** both xStock gates skip on a negative (unavailable) input, so `min_depth_usd` 5,000 may be non-binding **by sentinel rather than by value**. Alert `e0fbfef7` reads 100% size-unknown on exit looks. **So (i), including a distinct "unavailable" record, lands before KD-184 registers today's xStock values as its baseline, not only before row 100.**

**Effect on the ask to Kyle:** the read-only audit still takes the slot before row 100 and still sizes items (ii) and (iii). Item (i) is already known to be needed, and it is sequenced before KD-184's xStock baseline registration.

## Amendment 6 — Langston's 18:35Z read (1578842183518261422, relayed by PM 1578842839037644811); all three re-read at `origin/migration/aws-supabase`, `market-scanner.ts:862-892`

1. **Correction: the short-circuit covers THREE later gates, not one.** After a volume refusal (`:863-866`), price (`:871`), spread (`:878`) and history (`:885`) all test `!rejected` and are skipped. **Audit target (ii) therefore reads: the price, spread and history results that crypto refusals skip**, not "the spread result".
2. **Addition: a refusal record holds the inputs of the gate that fired, and nothing else.** `capturePreFilterReject` writes `gateDetail: { observed, threshold }` for that gate only (`:867`, `:874`, `:881`). A volume-refused row has no decision-time price, spread or history input. Rebuilding those needs another source with its own retention dates: price and spread from the market snapshots, history from the bar store. **The audit names each source and reads its retention before claiming any reach** (rider 2's date range is a separate range per input, not one per row). Also, the threshold chosen depends on the cached DBS at decision time (`isStrongBullDbs`, `:855-860`). The recorded `threshold` covers that for the gate that fired; a skipped gate's threshold has to be re-resolved from the same DBS value.
3. **Population fence: the capture is active-path only.** Every call is guarded by `if (!isPassiveLearning)` (`:867`, `:874`, `:881`), so it is dormant under the VTS/passive path. **Every rate over recorded refusals has an active-path denominator,** and the passed-but-not-taken count for ask 6 is measured on that same path. The 19/961 does not cover it (amendment 4).

**Langston's condition on the capture leg is accepted:** the read-only audit files no `DEPLOY_WINDOWS` row. A capture increment, starting with item (i), files its own `open` row in its own Step-2 commit (this supersedes amendment 4's KD-56 line where they differ).

### Amendment 7 — the price gate joins 124b's subjects (Langston's ruling on Kyle's addendum 2, relayed by PM 2026-12-05)

**Confirmed against amendment 6's scope.** Amendment 6 already named price as a target-(ii) input, but only as a gate that a volume refusal skips. Langston's widening makes it a **calibration subject in its own right**, beside spread, depth and volume. That fits the scope without changing anything else in it.

1. **The price gate's own refusals already carry their inputs.** `market-scanner.ts:871-875` (at `origin/migration/aws-supabase`) writes label `low_price` with `gateDetail: { observed: currentPrice, threshold: activeMinPrice }`, under the same `!isPassiveLearning` fence. So, unlike the volume-skipped rows in amendment 6 item 1, a price refusal needs no other source for its own decision. Langston's count (666,699 in 24h, 37.5%) is his figure, NOT RE-READ here.
2. **The price gate is reached only after the volume gate passes** (`:871` tests `!rejected`). Its refusal count is therefore conditional on clearing volume. Any rate the audit states for it uses the rows that reached it as the denominator, not every pre-filter row.
3. **The resolver trace has THREE sources, not two.** Beside `screener_filters` and `trading_settings` at table level, `collectAdaptiveBatch` applies code defaults when a column is null: `minVolume ?? '1000000.00'`, `minPrice ?? '0.01000000'`, `maxBidAskSpread ?? '1.00'`, `minHistoryDays ?? 30` (`:538-545`). The strong-trend profile then swaps all four by cached DBS (`:855-860`; the comment at `:838-839` records live `minPrice = 0.001`, `minVolume = 0` on `active_strong_trend`). For each threshold, the trace states which of the three sources set it, per profile. A code default that binds is a finding under CLAUDE.md §11 (no hard-coded fallbacks for DB-governed settings), not a calibration value.
4. **`pattern_imf`'s six joint operands are accepted as the precedent for the joint-gate record.** Langston named them, and they are NOT RE-READ here.

### Amendment 8 — each price floor gets its own denominator (Coltrane, 2026-12-05, checked at `da75eafc1`; re-read by CC-C at `origin/migration/aws-supabase`)
Amendment 7 treated "the price gate" as one gate. There are separate price floors on two paths, and each one's refusal rate needs the count of evaluations that actually reached it:
1. **Quant `low_price`** (`market-scanner.ts:871-875`): denominator = active quant evaluations that passed the volume gate. Threshold sources as in amendment 7, including the strong-trend swap (`:855-860`), which applies to this floor only.
2. **Pattern `pattern_low_price`** (`market-scanner.ts:982`, `:1018-1022` in the pattern loop): the pattern loop checks price BEFORE volume, after the optional stablecoin exclusion. Denominator = active pattern evaluations that cleared the stablecoin exclusion. Threshold = `patternFilters.MIN_PRICE ?? minPrice` (`:982`); no strong-trend swap.
3. **Pattern `pattern_high_price`** (the max-price check right after it, `:1027-1030`): CC-C addition, not in Coltrane's note — same loop, same denominator as item 2 minus the `pattern_low_price` refusals. Included so "the price gate" means every price threshold; Langston may strike it.
Langston's census split (NOT RE-READ by CC-C): 618,296 of the 666,699 low-price refusals came from the pattern path, and the 37.5% is a share of ALL pre-filter refusals, not a refusal rate of either floor. ⇒ 124b reports each floor's rate on its own reached-count, never the pooled share.

### Amendment 9 — label the VTS-side writer; the history gate writes no record (Langston, Discord `1578859261407264991`, read at `50ebecde6`; re-read by CC-C at `origin/migration/aws-supabase`)

1. **Label on the correction above.** The `xstock_spot/eval-cycle.ts:1308` accepted writer (`gate:'net_ev_floor'`) is stamped `mode: 'vts'` at `:1304` ("xstock eval-cycle is VTS-side"). It shows that accepted writers exist; it is **not** an xStock active-path writer, and it is not coverage for item 3's "no xStock writer".
2. **The history gate is not archived on either crypto path. This folds into audit target (ii) (amendment 6 item 1); no new batch.** Quant history refuses at `market-scanner.ts:890-893` (`breakdown.failed_history++; rejected = true;`) and pattern history at `:1057-1061` (`historyRejects++; continue;`); neither calls `capturePreFilterReject`. So even when history is the gate that fires, no archive row is written. The only traces are an in-memory counter and, on the pattern path, a `[DIAG_PATTERN] REJECTED … history failed` `console.log` line (out stream, short retention). Reading days-of-history back from the bar store recovers the input, not the decision: the decision used `activeMinHistoryDays` / `patternMinHistoryDays`, with the strong-DBS swap on the quant path. **The audit states history's reach separately from price and spread and publishes no history denominator that it cannot see.**
3. **The ordering argument for (i) rests on the code, not on an alert.** `eval-cycle.ts:350-352` says sentinel -1 means depth is unavailable and the depth gate skips. Because `entryLiquidityValue` is omitted on that sentinel (`:1299`, `:1448`), a depth gate that passed and one that never ran archive the same row shape. Alert `e0fbfef7` (missing `bid_qty`/`ask_qty` on exit looks) shares the root but measures a different population, so it is cited as corroboration only.

### Amendment 10 — history moves from target (ii) to item (i) as a known build (Langston, Discord `1578863561986408511`, read at `b9f02283e`; re-read by CC-C at `origin/migration/aws-supabase`). **Supersedes amendment 9 item 2.**

1. **History has no archive writer on either crypto path. This is not a gap the audit has to find.** The quant branch `market-scanner.ts:885-893` and its pattern twin set the refusal without calling `capturePreFilterReject`, and so does the stablecoin exclusion. Across the two crypto profiles, **7 of 11 refusing branches capture and 4 write nothing**. All seven capture sites are fenced `!isPassiveLearning`. So no crypto row, refused or passed, carries a history input. **This is already recorded and deferred:** `SYSTEM_IMPACT_MAP.md:127` (B-SCANNER-EGRESS-NORMALISE `OBJ-5`, "history rejections are still never archived"). 124b inherits OBJ-5 and does not re-derive it.
2. **So history joins item (i) as a known build, not target (ii)'s reconstruct-or-capture question.** The value is already in hand at the refusal site: `passesHistoryFilter` returns `{ passed, reason, days }` with `days: number | null`, and the caller keeps only `passed`. The build records `days`, and keeps two cases apart from zero. (a) `null` from `getPairHistoryDays` means history could not be determined; the gate fails closed on it. (b) `null` returned because the gate is off (`minHistoryDays <= 0`) is a pass with no measurement. This is the same shape as the size-unavailable rider. It is filed through item (i)'s own Step 2 with its own `DEPLOY_WINDOWS` `open` row. The read-only audit files no such row.
3. **Denominator wording.** Point 3 reads **"archived pre-filter refusals (7 of 11 branches)"**, never "crypto pre-filter refusals". History-refused and stablecoin-excluded rows appear in no numerator and no denominator.
4. **The log is ruled out as a source.** The `[REB2.10][HistoryCheck]` line is capped at 50 per process by a module counter that is never reset (`market-scanner.ts:36-37`). Amendment 9's `[DIAG_PATTERN] … history failed` line is diagnostic only and is not a source either. The point-2 source list stays: market snapshots for price and spread, and no history source.
