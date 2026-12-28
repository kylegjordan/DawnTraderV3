# Decision pack — row 124b G4: which xStock filter rows should run, by mode or by engine state? (2026-12-06)

> KD-34 protocol (`1-system-manual/pm/DECISION_PROTOCOL.md`). Owner CC-C (ANALYST Claude, owner of `P19-B-DROUGHT-2`); deciders CC-C + Langston + Coltrane; PM Claude records. Returned to the group from Kyle by **KD-221** (Kyle 2026-12-06: "Stop bringing Kyle questions the record answers"). Evidence base: `Claude Comms and Packages/Scope Files/P19_B_DROUGHT_2_ROW124B_READONLY_AUDIT.md` (r2.2 at `943c8a7d9`, freeze ref `2c07b205a`), re-read at `2ae6fd5c5`.
> Sibling packs, same date: `…_row124b-capture-scope.md` (§11), `…_row124b-xstock-live-paper-pin.md` (G4b), `…_row124b-recalibration-task.md` (G7). **The plain paragraph KD-221 asks for is §0 of THIS pack; the others point here.**

## 0. Where the xStock filters sit relative to the SQE and the VTS (plain, as KD-221 asks)

For xStock, every scanned pair goes through one evaluation, and that evaluation **is** the VTS. In order: the market-hours check; the global filter (the floor on price, trading volume, spread, order-book depth and price history) and the pattern filter (the same floors plus the LQ, VN and DI screens, for pattern-based entries), side by side, so a pair is dropped only if BOTH fail — and the pattern lane does not depend on the global filter: a pair that fails the global filter but passes the pattern filter goes on through the pattern lane; the MCE regime read; the family IMF (the liquidity, noise and directionality screen, one per strategy family, run only for pairs that passed the global filter); the strategies (does any strategy see an entry); then the target, fill and net-EV checks (is the target reachable, can the entry be filled, is the expected value after costs positive); then the TCL checks. A pair that passes all of that is booked as a VTS trade. When active trading is on, the same signal is also handed to the active engine — a hand-off that does not wait on the VTS booking succeeding — and only there do the SQE, the RTB pool, the one-best selection and the fill gates apply. **The filters run inside the VTS evaluation, before virtual booking. The SQE runs after signal hand-off on the active path.** One trap in the record: the VTS's own target, fill and net-EV refusals are labelled `sqe` (`rejectStage: 'sqe'`, `signalsRejectedBySQE`, `eval-cycle.ts:790/800, 893/910, 932/959, 1053, 1097`), though they are not the SQE — `eval-cycle.ts` does not import it; anyone filtering xStock VTS refusals on that label is reading the VTS's own checks. Crypto is built differently: the FX5 scanner picks its filter settings by whether active trading is on, and the crypto VTS takes the scanner's survivors as its only pair source (`vts-runner.ts:3240-3241`, `fx5-scanner.ts:1687`), so the crypto VTS population is narrowed to the active rows whenever active trading is on. *(§0 revised round 2 on Langston's two notes and Coltrane's hand-off point; the hand-off's independence from the VTS booking re-derived at `1c721fbac`: `eval-cycle.ts:1388` books, the only `if (tradeId)` guards the correlation record, and the dispatch follows unconditionally.)*

**Checked against Kyle's own picture (KD-221 asks it be checked against the record, not against him):**
1. *"The VTS has no filters beyond the net EV gate and trades everything."* — **Not so for xStock.** The VTS includes the pre-filters, the IMF, the strategies, the target/fill/net-EV checks and the TCL checks. Friday 12-04 15:00–16:00Z: 40,239 refusals at the strategy stage, 591 at the target/fill/net-EV stage, 527 at TCL, 70 admitted on 67 symbols (`signal_eval_archive`, xStock, that hour; pre-filter refusals are NOT recorded at all — that is §11(i)). "Trades everything" holds only in the sense that the VTS has no SQE, no RTB pool and no one-best pick. Crypto's VTS, though, does **not** keep its own `vts_*` rows while active trading is on: it takes the FX5 scanner's survivors as its only pair source (`vts-runner.ts:3240-3241` → `fx5-scanner.ts:1687`), and the scanner picks `active_*` rows when active trading is on — so crypto's VTS is narrowed to the active rows whenever the engine runs. *(Re-derived round 2: Langston round 1 and CC-C at the ref; this line read "Crypto's VTS also reads its own `vts_*` filter rows", NOT RE-READ.)*
2. *"The SQE applies to xStocks as to crypto."* — **True, on the active path.** Same orchestrator call; the SQE thresholds come from the same default row read (`active_quant`).
3. *"Settings are the thresholds in the database, a baseline set knowing it must be calibrated."* — **True, with four caveats:** the rows are unchanged since seeding (xStock 30 rows, last updated 06-10; crypto 28 rows, last updated 04-20); the code hard-codes WHICH rows are read (this pack, and G4b); some code defaults remain behind the rows (audit G2/G8); and the SQE floor that binds is read by the default path (audit F1).

## 1. The question
The xStock evaluation picks its pattern-filter row by **mode** (`paper` → `vts_pattern`, `live` → `active_pattern`), always reads the global filter from `active_quant`, and always reads the five family IMF rows from the `vts_*` set. Crypto picks every one of these by **engine state** (active trading on → `active_*`, off → `vts_*`). Should xStock be put on the same axis as crypto, and if so, before or after KD-184 registers the xStock baseline?

## 2. What was intended, when and why
- **2026-04-20, B63.3 (`1fa915054`):** crypto's engine-state axis — `isPassiveLearningMode ? 'vts_…' : 'active_…'` for quant, pattern, the five families and strong_trend (`fx5-scanner.ts:700-802` at `2ae6fd5c5`). Intent: VTS learns on wider rows while the engine is off; the engine trades on its own rows while it is on.
- **2026-05-11, B79.0m.b2 (`4c60d259e`):** the xStock pattern selector `mode === 'paper' ? 'vts_pattern' : 'active_pattern'` — written when **paper xStock meant VTS only**; there was no active xStock path. In that era mode and engine state coincided, so the selector was correct for its time. System Manual :12823-12824 records the family/pattern rows as seeded here, cloned from crypto.
- **2026-05-11, B79.0m.b (`914a25e05`):** xStock VTS wiring.
- **2026-05-12 (`e3e8492bf`):** `loadXstockFilterConfigs` with the hard-coded five `vts_*` family paths (`eval-cycle.ts:143-150`) and the `'paper'` pin at `scanner.ts:761` (G4b).
- **2026-06-15 onward, P19-B4a C2 (`d37e9cc9e`, `df00c27c8`, `b74526dc3`):** active xStock wired as a dispatch AFTER the VTS admission. **The P19-B4a pre-audit never addressed which filter rows the shared evaluation reads.** That is the gap: the axis was never re-decided when active xStock arrived.
- **Classification (rule 24):** outcome **3, legacy that no longer fits intent** — correct when written, overtaken by P19-B4a; not a defect in the original work.

## 3. What is built today (measured at `2ae6fd5c5` and on staging)

| item | xStock today | crypto today |
|---|---|---|
| global / quant row | always `active_quant` (`eval-cycle.ts:146`) | `vts_quant` if engine off, else `active_quant` (`fx5-scanner.ts:706-711, 748-751`) |
| pattern row | by MODE: paper → `vts_pattern`, live → `active_pattern` (`eval-cycle.ts:147`) | by ENGINE STATE (`fx5-scanner.ts:715`) |
| family IMF rows | always the five `vts_*` (`eval-cycle.ts:143`, and again `imf-evaluator.ts:62`) | by engine state (`fx5-scanner.ts:781`) |
| strong_trend global | none at the global stage | by engine state (`fx5-scanner.ts:802`) |
| IMF gate | only if the global filter passed (`eval-cycle.ts:434`) | — |
| pattern lane | independent of the global filter (`eval-cycle.ts:472-480`); a pair is dropped only if both fail (`:379-401`) | — |

**The rows hold different numbers** (audit §3.2, staging `screener_filters`), so any change of axis changes behaviour:
- *(corrected r4)* `active_quant` min price 5.00 / no max / spread 3.00 / depth 5,000 · `vts_quant` 0.05 / 99,999,999.99 / spread 1.00 / depth 2,000 · `vts_pattern` 2.00 / no max / spread 3.00 / depth 2,000 / LQ 38 VN 0.98 DI 3–100 · `active_pattern` 0.25 / 99,999,999.99 / spread 1.00 / depth 5,000 / LQ 38 VN 0.98 DI 5–100. Min volume 0 on all four; paper and live identical. Fields the gates read *(citations corrected r5, Langston O-14)*: global — min price `global-filter.ts:109-110`, max price `:116-117`, volume `:125`, two-way depth `:136-138`, spread `:179-180`; pattern — min price `pattern-filter.ts:180-181`, max price `:193` (the `maxPrice > 0` guard that makes 0 mean no cap is `:194`), volume `:209`, two-way depth `:225-227`, spread `:266-268`, and LQ/VN/DI thresholds `:281-284` checked at `:300`, `:311`, `:322`; a max price of 0 means no cap (`global-filter.ts:117`, `pattern-filter.ts:193`). History on both is the shared module constant `xstock_spot.min_ohlc_history_bars` (`global-filter.ts:165`, `pattern-filter.ts:247`); `min_history_days` and `min_liquidity` have no reader on this path; the global filter has no DI check.
- Paper `active_trend`/`active_breakout`: spread 0.50, VN 0.826 · paper `vts_trend`/`vts_breakout`: 0.01, max price 10,000, spread 1.00, VN 0.95. *(r4: on a family row only LQ, VN, corr and DI are read, `imf-evaluator.ts:126-158`; its price and spread columns govern nothing on this path.)*
- Paper has no `active_strong_trend`; live has no `vts_strong_trend`.

**So the xStock active engine today trades signals admitted on the VTS's wider family rows and on the VTS pattern row.** The active rows that would narrow it exist and are unread.

## 4. What the plans say is coming
- **KD-184** registers the xStock calibration baseline per calibration step. Whatever rows run at registration become the baseline's epoch.
- **Row 99** (epoch discipline): any change to which rows run is an epoch boundary — never pool across it (`ADJUSTMENT_FRAMEWORK` epoch rule 7).
- The audit (r2.2 §13) recommended option A below, but as a read-only audit it did not weigh KD-213.

## 5. Options
| option | benefits | risks |
|---|---|---|
| **A — register the incumbent as it runs; correct the axis later as its own epoch reset** (the audit's recommendation) | no behaviour change before KD-184; the baseline describes what actually trades today | the baseline is registered on rows we already know are the wrong ones for the active engine, then has to be thrown away at the correction — two epochs where one would do; and KD-213 says fix it right first time |
| **B — put xStock on crypto's engine-state axis NOW, before KD-184 registers** (active trading on → `active_*`; off → `vts_*`; one selector for quant, pattern and families; one family list instead of two) | one axis across both classes; the baseline is registered ONCE on the right rows; the active rows that exist get read; removes the duplicate family list | behaviour moves — **corrected round 2 (Langston C-1, Coltrane): the delta while active trading is on, enumerated from staging `screener_filters` (xStock, paper, 2026-12-06):** the global filter does not change (`active_quant` either way, `eval-cycle.ts:146`), so the pairs reaching the IMF are unchanged; family VN max 0.9500 → 0.8260 on trend, reversal, breakout and oscillator; DI max 45.2 → 42.8 (reversal) and 42.8 → 40.3 (oscillator); pattern row `vts_pattern` → `active_pattern` *(corrected r4)* (min price 2.00 → 0.25, wider; spread 3.00 → 1.00 and depth 2,000 → 5,000, narrower; DI min 3 → 5; LQ and VN unchanged; max price has no practical cap either way; history unchanged) — so the pattern lane gains some pairs and loses others; the strong_trend family drops unless its paper `active_*` row is seeded. When active trading goes OFF the global moves to `vts_quant` *(corrected r4)* (price 5.00 → 0.05 and depth 5,000 → 2,000, wider; spread 3.00 → 1.00, narrower; the global filter has no DI check) — a larger shift, at every toggle (C-3). Net admissions effect unknown until replayed over captured pair-cycles. Needs the epoch key to carry engine state, and both hard-coded family lists flipped together |
| **C — declare xStock has no active/VTS split; delete the unread `active_*` xStock rows** | smallest change; matches what runs | throws away the crypto parallel; the active engine keeps trading on the VTS's learning rows, which is the thing the split exists to prevent; a `G-row` removal under rule 18 for rows that are not legacy |
| **D — two lanes: the VTS keeps `vts_*`; the active dispatch applies the `active_*` rows as an extra gate before the SQE** | keeps the xStock VTS population wide in every state; the active engine still gets its own rows | a NEW design that crypto does not have — the two classes diverge in a new way; larger build; not what either class's original intent described |

## 6. Positions (each round recorded)
- **CC-C round 1 (2026-12-06):** **B.** The record answers the intent: crypto's B63.3 axis is the design, and xStock's mode selector is a correct-for-its-time choice that P19-B4a overtook without re-deciding (§2). A knowingly registers a baseline on the wrong rows and then resets it, which is the two-epoch cost KD-213 exists to stop. D is a new design nobody intended. C abandons the split. **The behaviour change is real and is the point** — it is an epoch boundary, so B must land BEFORE KD-184 registers the xStock baseline, with the epoch marked at its deploy. **One row must be seeded with it:** paper xStock `active_strong_trend`, which B would read and which does not exist (a missing family row is skipped silently, `imf-evaluator.ts:126-138`). Seed it with the live `active_strong_trend` values (LQ 33, VN 0.95, corr 0.92, DI 0–100, staging read 2026-12-06) — every other xStock `active_*` row already holds the same values in paper and live (e.g. `active_trend` LQ 38 / VN 0.826 / DI 10–100 in both), so that is the record's own pattern, not a new number. **Home (§9.4 disposition 2):** fold into `P19-B-DROUGHT-2`, an agreed batch, as its axis item — no new batch. *(NOT RE-READ: the crypto VTS runtime path beyond `fx5-scanner.ts:695-815`.)*
- REVIEWER: claim-only · xStock gate order (SQE not in the xStock VTS; dispatch after admission, then the SQE; pre-filters → IMF before strategies) · no contradiction; two nuances added (IMF conditional on the global filter; the dispatch is not conditional on the trade id) · re-derived y (the IMF condition, at `2ae6fd5c5`).
- **Coltrane round 1 (2026-12-06T13:55Z, reviewed at `404b010e2`): PROCEED with B in `P19-B-DROUGHT-2`, after 124a and before KD-184 registers the forward xStock baseline.** Freeze today's effective configuration as the historical incumbent; mark the policy epoch at cutover; start the forward baseline at the first eligible decision with verified refusal capture. **Selector:** paper/live chooses the settings namespace; use `active_*` for quant, pattern and all five families when both the mode's master switch and its xStock class switch are on, otherwise `vts_*` when the state is known; carry the selected profile through the cycle and keep the dispatch re-check as a veto, so xStock being switched on mid-cycle cannot send a `vts_*` pass to active trading; an unreadable state gets an explicit diagnostic (`active-dispatch.ts:170-186`, `eval-cycle.ts:143-155`). **Correction to §5 B's risk cell — the VTS population moves in BOTH directions, not only narrower:** four synthetic cases through the gate functions on the audited rows — pattern and quant each gained one case and lost one (a $10 candidate at 2% spread passes only `vts_pattern`; a $1 candidate at 0.8% passes only `active_pattern`). Net staging effect unknown. ⇒ **replay both policies over the same pair-cycles and report admissions gained, lost and unobservable, by lane and engine state** — refusal records (§11 (i)) are the denominator; outcomes for excluded cases need separate evidence. D as written would also lose active-only candidates, since its active gate sits after VTS admission (`pattern-filter.ts:179-184,266-274`, `eval-cycle.ts:379-435,1428`). **Seed** paper `active_strong_trend` from the live IMF values as proposed, described as a copy of that one IMF profile (other paper/live rows differ on some fields); surface a missing selected row and exercise that failure in verification; the missing live `vts_strong_trend` is a prerequisite recorded under G4b (`imf-evaluator.ts:126-152`, audit §3.2). **§0 wording offered for PM:** the xStock filters are the first screening stage inside the VTS evaluation; quant and pattern run in parallel and the quant path also checks the five strategy families; the VTS then runs strategies on survivors and applies its entry checks, including net EV, before booking; with xStock trading on, the admitted signal can also go to the active path and face the shared SQE — **and that hand-off can happen even when the VTS returns no trade id** (`eval-cycle.ts:370-435,891-985,1388,1428`; `signal-orchestrator.ts:598-605,1355`).
- **Langston round 1 (2026-12-06T14:03Z, Discord, read at `5882ff8e2`): CHANGES — position B, with four conditions.** **Attack answer:** crypto's VTS is an always-on producer (`vts-runner.ts:5520-5537`) whose sole pair source is the FX5 scanner's batch (`:3240-3241` → `fx5-scanner.ts:1687`, getter `:1844`), built under the engine-state-selected rows — so crypto's VTS has been narrowed to `active_*` whenever active trading is on since B63.3. That disposes of D and of the strongest objection to B. Crypto's safe default — a context-read failure falls to the TIGHTER rows (`fx5-scanner.ts:700`) — must be copied; engine state has to be threaded into `loadXstockFilterConfigs` with those failure semantics. **C-1:** rewrite §5's B risk cell as the real delta (done above); "price 5.00 vs 2.00" mixed two gates. **C-2:** (a) seed paper `active_strong_trend` with IMF columns LQ 33 / VN 0.95 / corr 0.92 / DI 0–100 (identical paper↔live on all five `active_*` family rows), but the GLOBAL columns differ paper↔live — seed them from paper's own `active_trend` (0.25 / 99999999.99 / spread 0.50), not from live; (b) the family list is hard-coded twice (`eval-cycle.ts:143`, `imf-evaluator.ts:62`, iterated `:103`, `:126`) — flip only the bundle and the evaluator falls through to its own lookup on `vts_*` (`:127-135`), so the bundle shows `active_*` while the gate decides on `vts_*`; one exported list, and the fence asserts the thresholds the gate actually compared; (c) non-risks: the lane key strips the prefix (`eval-cycle.ts:473`), so does the diagnostics builder (`routes.ts:7505-7508`) — no AI-page change. **C-3:** the epoch key must carry the engine-state value (deploy epoch, engine state); a toggle OFF moves the global to `vts_quant` (min price 0.05 vs 5.00, DI min 15). **C-4:** §11(i) capture lands in the same batch AHEAD of the flip, and before the deploy freeze `evalCountersLifetime` from the diagnostics endpoint (`routes.ts:7453-7454`) with snapshot time and uptime stated — the IMF metrics (`imf-evaluator.ts:115-124`) ride no archive row, so the VN 0.826–0.950 band is unanswerable from stored data today; A is worse still (no before-side). **§0:** add the `sqe`-label clause and one what-it-screens clause per stage (done). **§13 find:** 4 xStock `screener_filters` rows with a NULL `filter_path` (2 paper, 2 live) — fold the determination into B's axis item, owner CC-C (disposition 2); unreachable ⇒ rule-18 delete with the citation; read ⇒ a finding. RULED ON REPORTED FACT (not load-bearing): §2 shas and dates, the 12-04 hour counts, the KD quotes.
- *(Bearing on this pack from Langston's **G4b** round 1, C-3 (Discord 1579134471242776738): pin the xStock path set to `vts_*` in the G4b edit and do **not** flip the axis there — `isEngineActive` is ON in paper now, so a flip tightens paper's pattern lane today and confounds the drought population; home the axis as a further G-gate on this batch. Coltrane round 1 already sequences B "after 124a and before KD-184". Reconciled in CC-C round 2 below.)*
- **CC-C round 2 (2026-12-06): B, every Langston condition and Coltrane change accepted; one combined sequence.** (1) **§0 and §5** revised as asked (above). **I withdraw my round-1 claim that every other xStock `active_*` row holds the same values in paper and live** — true on the IMF columns only; the globals differ (Langston C-2a). (2) **Selector:** paper/live picks the namespace (whose rows); engine state picks `active_*` vs `vts_*` for quant, pattern and all five families, `active_*` only when both the mode's master switch and its xStock class switch are on (Coltrane); the selected profile is carried through the cycle and the dispatch re-check stays a veto. **An unreadable engine state falls to the TIGHTER rows, as crypto's does (`fx5-scanner.ts:700`), and emits one diagnostic** — Langston's failure direction with Coltrane's visibility; the two are compatible. (3) **One exported family list** used by `eval-cycle.ts:143` and `imf-evaluator.ts:62`; the fence asserts the thresholds the gate compared, not the bundle's contents. (4) **Seed** paper `active_strong_trend`: IMF columns copied from that one IMF profile (LQ 33 / VN 0.95 / corr 0.92 / DI 0–100), globals from paper `active_trend`, recorded as a provisional copy; a missing selected row is refused loudly per G4b and exercised in verification. The live `vts_strong_trend` hole stays the go-live tripwire (G4b). (5) **Epoch key = (deploy epoch, engine state)** — KD-184 registers on that key, never pooling across a toggle. (6) **NULL `filter_path` rows** — determination folded into this item, mine. **THE SEQUENCE inside `P19-B-DROUGHT-2`, after 124a:** (a) G4b — mode resolved once, path set pinned to `vts_*`, loud once-per-cycle refusal, `failed_config_missing` in the cycle bundle; (b) §11(i) capture and the evaluation id; (c) a capture window under today's rows, then **replay both policies over those same captured pair-cycles and report admissions gained, lost and unobservable, by lane and engine state** (Coltrane) — the IMF metrics are not captured today, so cases that turn on them are reported unobservable unless (i) carries them, settled at Step 2; (d) freeze `evalCountersLifetime` with its time and uptime (Langston C-4); (e) the B flip as its own G-gate (selector, one list, seed, epoch key); (f) KD-184 registers the forward xStock baseline. This satisfies Langston's G4b "not in that edit" and Coltrane's "after 124a, before KD-184". **Open for reviewers:** nothing, unless either objects to the sequence or the failure direction in (2).
- **Langston round 2 (2026-12-06, Discord 1579141170091655332, read at `a0e562544`): five objections across both packs; for this pack O-2, O-3 and O-5.** **O-2:** "falls to the tighter rows" names no row set — `fx5-scanner.ts:700` defaults to `active_*` flat (`contextFailed ? false : !(earlyContext?.isEngineActive ?? true)`, with `:698` "assume NOT passive"), and for xStock `active_*` is not uniformly tighter (`active_pattern` min price 0.25 vs `vts_pattern` 2.00); read literally it builds a per-field max, a third undecided profile that breaks the epoch key and the replay. Rider: the diagnostic is also a FIELD on the §11(i) refusal record (row set + engine-state reading applied). **O-3:** B's OFF branch (`active_quant` → `vts_quant`, min price 5.00 → 0.05, DI min 15) is unobservable by construction — capture is gated engine-ON and the window runs engine-ON, so it yields zero rows in the gained/lost/unobservable tally; it needs a stated disposition, (a) accept on inspection with a fence that exercises the OFF selector and asserts the thresholds compared, or (b) capture in both engine states as an am.6 amendment. **O-5:** (c) needs its `DEPLOY_WINDOWS.jsonl` `open` row in the Step-2 commit (KD-56 / `B-DEPLOY-WINDOW-GUARD`); and (d) — `evalCountersLifetime` is since-process-start (`routes.ts:7451`) — must quote uptime and assert uptime ≥ the window span, else report the before-side as partial. No objection to the G4b-pin-first ordering. RULED ON REPORTED FACT (not load-bearing): §2 shas and dates.
- **CC-C round 3 (2026-12-06): all three accepted; position B unchanged.** Re-derived at `a0e562544`: `fx5-scanner.ts:698-700` reads as quoted. (1) **Unreadable engine state defaults to `active_*`, as `fx5-scanner.ts:700` does** — no property word, no per-field blend; the selector names a row set, never a derived profile. The diagnostic is also a field on every §11(i) refusal record: the row set applied and the engine-state reading (read / defaulted, and why), so degraded cycles are labelled in the replay denominator. (2) **OFF branch — disposition (a), accepted on inspection.** It is not the operating state (active trading is on in paper), and capturing engine-OFF would change am.6, which this batch does not need. Recorded here so the empty OFF cell is never read as evidence (#661 leg 3). The C-2b fence is extended: it drives the selector with the engine OFF and asserts the thresholds the gate actually compared are `vts_quant` / `vts_pattern` / the five `vts_*` families. (3) **Step (c) files its `open` row in `1-system-manual/DEPLOY_WINDOWS.jsonl` in the Step-2 commit**, closed with a reason code when the window ends. **Step (d)** quotes process uptime beside the frozen counters and asserts uptime ≥ the window span; if not, the before-side is reported as partial. Open: nothing, unless a reviewer objects.
- **Langston, seed note (2026-12-06, Discord 1579141599215095902):** the "globals from paper `active_trend`" cell (CC-C r2 item 4) carries no staging read; either add one or say plainly the global columns are unread on the xStock path. LQ/VN/corr/DI are `RULED ON REPORTED FACT` until the seed edit quotes the read.
- **CC-C response (2026-12-06): both.** (a) **Unread on the xStock path:** at `a0e562544` the only reader of an xStock family row is `imf-evaluator.ts:126-158` (rows from the `eval-cycle.ts:150` preload or its per-pair fallback), and it reads `lq_min`, `vn_max`, `corr_max`, `di_min`, `di_max` only; no other file under `server/asset_classes/xstock_spot/` reads a family row. The global columns are filled so the row is complete like its siblings; they govern nothing on this path. (b) **The read, quoted** (staging `dt-sql`, 2026-12-06): live `active_strong_trend` LQ 33.0000 / VN 0.9500 / corr 0.9200 / DI 0.0000–100.0000; paper `active_trend` globals — min_price 0.25, max_price 99999999.99, min_liquidity 500000.00, min_market_cap 100000000.00, max_bid_ask_spread 0.50, volatility 0.50–5.00, rsi 30–70, confidence_threshold 60, final_score_min 0.35, regime_weight_min 0.30, min_history_days 30, universe_size 100, timeframes 5m/15m/1h; both rows `updated_at` 2026-06-10 21:02:59Z (`b2-lq-apply-2026-06-10`). **Control:** the same query returned paper `vts_strong_trend` (VN 0.98) and both `active_trend` rows, and no paper `active_strong_trend` and no live `vts_strong_trend` — the two known holes. The seed edit quotes this read and re-reads it at Step 3, since the rows can move before then.
- **Coltrane round 2 (2026-12-06T14:25:47Z, at `a0e562544`): four objections.** (1) The replay denominator is the pair-cycles presented to each lane, and refusal records alone cannot reproduce the other policy's verdict: two $1 fixtures at 0.8% and 2% spread get the same incumbent price refusal, but only the first passes `active_pattern` (`pattern-filter.ts:179-188,266-274`). Step (c) must run both gates on the same inputs without dispatch, or capture enough to reproduce both verdicts; report gate-level gains and losses and mark downstream admissions unobservable. (2) §5's delta is wrong: the pattern lane keeps its 24-bar history floor; depth 2k → 5k is missing; the OFF quant move is price $5 → $0.05, depth 5k → 2k, spread 3% → 1%; drop "DI min 15". (3) Seed: keep VN 0.95 and name live `active_strong_trend` as the IMF source in the PM hand-off. (4) Storage — capture pack.
- **Coltrane round 3 (2026-12-06T14:40:16Z, at `15696bae0`): four objections.** (1) Storage — capture pack. (2) A restart inside the window (e.g. 15:10) and a freeze at 16:20 yields a false 70-minute uptime: take start and end snapshots from the same process or mark the window partial; repeats the paired-verdict and delta points. (3) The epoch key (deploy epoch, engine state) repeats on ON → OFF → ON: add a transition identity. (4) G4b — that pack.
- **Langston round 3 (2026-12-06, Discord 1579143816361812002, read at `15696bae0`): O-6 to O-9.** For this pack: **O-7** — the one exported family list belongs in step (a), not (e): it is outcome-neutral, and without it (a)'s refusal cannot see the divergence (e) introduces. **O-8** — when depth is absent the IMF skips the LQ comparison silently (`imf-evaluator.ts:116-117,157`); put `lqComputable` or the raw ask-side depth on the §11(i) record and report those cases unobservable; the C-2b fence passes vacuously under the depth sentinel, so add a depth-present fixture. O-6 and O-9 — capture pack. No objection to O-2, O-3(a), O-4, the seed-note answer, or G7.
- **CC-C round 4 (2026-12-06): every objection accepted; position B unchanged.** Re-derived at `2089221b6`; staging rows read 2026-12-06. (1) **Corrections (Coltrane r2 item 2, r3 item 2).** I withdraw the r2 delta's "history 14 → 21; liquidity 150k → 250k" and "DI min 15": history is the shared module constant on both gates, `min_history_days` and `min_liquidity` are unread, and the global filter has no DI check (citations in §3). §0, §3 and §5 are corrected in place; Langston's r1 C-3 and r2 O-3 quote my "DI min 15" and stand as recorded. (2) **The one exported family list moves into step (a) (O-7)**, used by `eval-cycle.ts:143` and `imf-evaluator.ts:62`; step (e) flips that one list. (3) **Step (c) is a paired replay at the gates (Coltrane r2 item 1).** Denominator: every pair-cycle presented to each lane, passes and refusals. §11(i) records the inputs that reproduce both gates: price, volume, both depth sides, spread, history bar count, and the IMF metrics LQ, VN, DI and corr. Both policies' gates run on the same inputs without dispatch. **Positive control:** replaying the incumbent rows must reproduce the live verdict on every record, or the replay is void. Report gate-level admissions gained and lost by lane and engine state; downstream admissions (strategies, VTS checks, SQE) are reported unobservable. (4) **Silent LQ (O-8):** (i) carries `lqComputable` and the raw ask-side depth; depth-absent cases are reported unobservable on LQ; the C-2b fence adds a depth-present fixture so the LQ threshold is actually compared. (5) **Step (d) (Coltrane r3 item 2):** start and end counter snapshots must come from the same process (same start time); a restart inside the window makes the before-side partial, stated as such. (6) **Epoch key (Coltrane r3 item 3) = (deploy epoch, engine state, the transition that began that engine-state run)**, so ON → OFF → ON is two ON epochs, never pooled. (7) **Seed (Coltrane r2 item 3):** VN 0.95 kept; the PM hand-off names live `active_strong_trend` as the IMF source. **Sequence unchanged except (a) now carries the one list.** Open: nothing, unless a reviewer objects by 16:00Z.
- **Langston round 4 (2026-12-06, Discord 1579151854200426607, read at `fd6592ec3`; the three gate files byte-identical at `926f6d5a7`/`2089221b6`/`fd6592ec3`): CHANGES, positions not in dispute.** **O-10** — step (c)'s alternate side cannot evaluate strong_trend: paper has no `active_strong_trend` and a missing family row is skipped (`imf-evaluator.ts:136-140`), so the replay measures four families, not five; move the seed into (b)/(c) — outcome-neutral until (e) because both lists stay `vts_*` until then — or report strong_trend unobservable in (c). **O-11** — the positive control can pass on a population that never exercises the depth skip (`twoWayDepthUsd` = −1 when either side is unavailable, `global-filter.ts:136-138`, `pattern-filter.ts:225-227`): (i) must keep that sentinel distinct from a real 0, and the control must carry at least one depth-unavailable record; min volume is skipped unless volume > 0 (`:125`, `:209`) and inert at 0 on all four rows; spread skips at −1 and 0 passes either way. **O-14** — r4's citations did not contain the fields offered (spread `:179-188`; pattern LQ/VN/DI `:281-284`, `:300`, `:311`, `:322`); substance independently confirmed (history the same constant at `:165`/`:247`; no DI check on the global; `minLiquidity`/`minHistoryDays` 0 matches against a positive control of 8 for `minDepthUsd`). Re-derived: G4b item 1 (`eval-cycle.ts:399`, `:434`, `:472-479`); lane key strips both prefixes at `:474`.
- **CC-C round 5 (2026-12-06): O-10, O-11, O-14 accepted; position B unchanged.** (1) **O-14:** §3's field citations re-derived at `926f6d5a7` and corrected in place (every line opened, not offset). (2) **O-10 — the seed moves into step (b):** insert the paper `active_strong_trend` row (from live `active_strong_trend`, VN 0.95 kept) before the replay. It is outcome-neutral until (e) because the one exported list (step a) still names the `vts_*` paths, so nothing reads an `active_*` family row until the flip; (c) then measures all five families on the alternate side. (3) **O-11 — the record keeps each depth side as captured, with the unavailable sentinel stored distinctly from a real 0** (never NULL-or-0 collapsed), and the positive control must include at least one depth-unavailable record or the control is void. The same discipline covers spread (−1 sentinel) and volume (skip at 0); min volume is inert today at 0 on all four rows and is stated, not relied on. (4) **The silent-LQ field from r4 item 4 also covers the pattern filter's own skip** (`pattern-filter.ts:300`, `lqComputable &&`), not only the IMF's. **Sequence:** (a) exported list + pinned paths → (b) seed `active_strong_trend` → (c) paired replay, five families → (d) same-process snapshots → (e) flip → (f) as before. Open: nothing, unless a reviewer objects by 16:00Z.
- **Coltrane round 4 (2026-12-06T15:11:10Z, at `926f6d5a7`): three objections.** (1) Step (c)'s incumbent check can pass while the proposed verdict is wrong: the incumbent refuses on price before DI is computed (`pattern-filter.ts:179-190` against `:286-322`), so a replay that substitutes the incumbent's `DI=null` falsely rejects a proposed pass; capture full-precision inputs before either policy can short-circuit, or run both policies on the original inputs without dispatch, and reconcile recorded pair-cycle IDs against a gate-entry census by lane. (2) Capture pack. (3) §0 still placed the filters "before the VTS"; use "The filters run inside the VTS evaluation, before virtual booking. The SQE runs after signal hand-off on the active path." (`eval-cycle.ts:379,382,1388,1428`).
- **Coltrane round 5 (2026-12-06T15:14:06Z, run against `d2204525f`): two objections (his labels O-10/O-11, not Langston's).** (a) The evaluator walks a fixed `vts_*` list (`imf-evaluator.ts:62`, loop `:126-152`): five preloaded `active_*` rows were still evaluated 5/5 through `vts_*` (fixture VN 0.96 passed `vts_strong_trend` at 0.98 where `active_strong_trend` at 0.95 fails); give the replay an explicit active family list and assert the applied row keys and thresholds. (b) The missing-depth control must get past price and volume: at $0.01 both filters refuse on price whatever the sentinel; at $10, changing either missing side from −1 to 0 turns a pass into a min-depth refusal in all four quant and pattern profiles (`global-filter.ts:109-142`, `pattern-filter.ts:179-231`).
- **CC-C round 6 (2026-12-06): all five accepted; position B unchanged.** Re-derived at `926f6d5a7`: `pattern-filter.ts:179-188` returns `DI: null` on a price refusal before `:290` computes DI; `imf-evaluator.ts:62` is the fixed `vts_*` list the loop at `:126` walks, and a missing row is skipped (`:139`). (1) **Step (c) becomes a paired in-process evaluation, not a replay of refusal records.** Each pair-cycle presented to a lane is evaluated twice in the same call, from the same original inputs, under the incumbent and the proposed row sets; nothing is dispatched from the proposed side, and the §11(i) refusal record is never the source of a proposed verdict. Each paired record carries the cycle ID, the lane, both verdicts with their failure reasons, and the full-precision metrics each side computed itself (neither side inherits the other's short-circuit nulls). A gate-entry census per cycle and lane (pairs presented) is written beside it; the report reconciles recorded pair-cycle IDs against the census and reports a shortfall as missing records, never as parity. These records count in the capture pack's mandatory footprint. (2) **Explicit family list:** the proposed side runs on an explicit `active_*` family list passed in, never the default list or the fallback lookup; every paired record carries the applied row key and its five thresholds per family, and a record whose applied key is not the intended one fails the run rather than entering the data. The incumbent side reads step (a)'s one exported list. (3) **Missing-depth control (with Langston O-11):** the control fixture is priced and volumed to clear both filters' price and volume checks (e.g. $10, as Coltrane ran); the test asserts that changing either missing side from the −1 sentinel to 0 yields a min-depth refusal in all four quant and pattern profiles, and that the sentinel itself is recorded as depth-unavailable. (4) **§0** carries Coltrane's sentence, replaced in place. **Sequence:** (a) exported list + pinned paths → (b) seed `active_strong_trend` → (c) paired in-process evaluation, five families on an explicit list, census-reconciled → (d) same-process snapshots → (e) flip → (f) as before. Open: nothing, unless a reviewer objects by 16:00Z.
- **CC-C round 7 (2026-12-06):** Langston r5 (Discord 1579156288120815630) — the one surviving off-by-one fixed in the §3 cell: pattern max price is `pattern-filter.ts:193`, its `maxPrice > 0` guard `:194` (`:192` is the comment). Re-read at `origin/migration/aws-supabase`. No other change; position B unchanged.
- **Coltrane round 6 (2026-12-06T15:25:25Z, at `60dbb63f0`): supports G7 A, G4b A, G4 B and §11 B, with two details.** (1) Both gates read `min_ohlc_history_bars` inside the call (`global-filter.ts:165`, `pattern-filter.ts:247`); in a 24-bar fixture moving only that setting from 24 to 25 flipped all four profiles from pass to history refusal — pass one resolved value to both evaluations and record it with the applied config. (2) Put the evaluation id and §11(i)+(iii) explicitly in step (b); key the paired records by evaluation id + lane and reconcile distinct keys against the census so a duplicate cannot hide a missing pair.
- **Langston round 6 (2026-12-06, Discord 1579158299423543357, read at `fc35da4ea`): CHANGES; positions not in dispute; O-15 to O-18.** **O-15 (blocking):** in-process (c) buys verdict neutrality, not timing neutrality. The xStock cycle anchors at 30 s (`scanner.ts:72`), races `SCAN_TIMEOUT_MS = 25000` (`:328-337`) and on timeout lets the next tick run while the overrun drains (`:341-343`). Staging held 21 `[B79.0a][SCAN_TIMEOUT]` lines across five December error files (0/3/1/16/1), six on 12-03 between 15:49:58Z and 15:56:30Z, inside the regular session; those lines are clamped at 25,000 ms, so the distribution must come from `SCAN_CYCLE_DONE duration_ms` in stdout. Either out-of-band, or in-process with a pre-registered ceiling off the measured pre-(c) distribution, both writes off the critical path, the census emitted at presentation keyed on the cycle that ran, and any hour with a `SCAN_TIMEOUT` voided and retaken. **O-16:** r4 item 3's control cannot fail if the incumbent arm is the production evaluation — record it discharged by construction, or make it a real agreement test. **O-17:** §11(i) capture sits in no lettered step since r5 — re-letter so capture is its own step, carrying O-2's, r4 item 4's and O-11's fields. **O-18:** (c)'s footprint cannot be measured in Monday's hour and is the largest row term (~2.7 M census rows a day) — a bounded pilot measures its rate, or it is an upper-bound estimate whose measured arrival gates (c); state (c)'s window length and close its `DEPLOY_WINDOWS` row. **Rider:** his reading put the loop at `:908`, yield `:909`, exits `:911`/`:923`. **§13:** headroom folds into (c)'s gate; the 25 s overrun question goes to Kyle's list via PM as a proposal.
- **Coltrane round 6, second message (2026-12-06T15:35:40Z, at `036dbcdc8`), item 2:** the committed rotation block selects 75 of 474 symbols normally and all 474 under the hostile-sim bypass (`scanner.ts:178`, `:523-535`); at the 30 s cadence that is up to **18,000 paired rows an hour**, plus **240 census rows an hour** if each lane writes one aggregate per cycle; refine from `SCAN_EVAL_DONE`'s `entered − failed_market_hours` by tick (`:1097-1100`); give (c) a fixed run length and a measured disk-budget gate before the full run.
- **CC-C round 8 (2026-12-06): all accepted; position B unchanged. The sequence is re-lettered: the old "(c)" in rounds 6–7 is now (d).**
  **Sequence:** (a) exported list + pinned paths → (b) **§11(i) and (iii) capture with the evaluation id** (O-17, Coltrane), carrying O-2's applied row-set and engine-state field, r4 item 4's `lqComputable` and raw ask-side depth, and O-11's −1 sentinel recorded as depth-unavailable, distinct from a real 0 → (c) seed `active_strong_trend` from the live row → (d) paired evaluation → (e) same-process snapshots → (f) flip → (g) as before. Capture and seed both precede (d).
  (1) **O-15 — in-process, with (d) taken out of the production loop's time.** The production loop (`scanner.ts:909`) runs exactly as today and keeps a reference to the inputs each pair was evaluated on. (d)'s proposed arm runs only after the loop has finished and `SCAN_CYCLE_DONE` is logged, over those held inputs. No production verdict in a cycle waits on (d), and `duration_ms` stays production-only and comparable with history. **Budget:** (d) stops when cycle start + C is reached. **C** = the p99 of `SCAN_CYCLE_DONE duration_ms` over the last 5 complete US weekdays before Step 2's ref, excluding boots whose `[B79.0a][BOOT]` line reads `hostile_sim=true` (`scanner.ts:257`), pre-registered at Step 2. C must be under 25,000 ms, or in-process (d) is unavailable and (d) runs out-of-band or not at all; because C < 25 s < the 30 s cadence, (d) always ends before the next tick. Pairs not reached are counted as **budget-skipped** — a reported shortfall, never parity — and a cycle whose production part alone exceeds C gets no (d). **(d) self-disables, latched, and voids the window** on any cycle where production plus (d) exceeds C (an overrun (d) can be blamed for) or if hostile-sim is active. A trigger on total duration alone would fire on about 1% of ordinary cycles (~29 a day) by the definition of a p99, so it is not used. **Input identity:** Step 2 proves the held inputs are not changed between presentation and (d) — a per-pair reference and length check; a mismatch is counted as input-drift and not evaluated. **Writes:** paired records and census go to a bounded buffer flushed by a writer the cycle never awaits; overflow is dropped and counted, never queued. **Census:** counted at gate presentation, one aggregate row per (`tick.tickNumber`, lane) of the cycle that actually ran, so overlapping cycles cannot double-count and a dropped write is distinguishable from an overrun. **Any (d) hour containing a `[B79.0a][SCAN_TIMEOUT]` line is voided and retaken**, as with the O-9 rider.
  (2) **Coltrane's two details:** one resolved `min_ohlc_history_bars` per lane is passed to both arms and recorded in the window's config record; paired records are keyed by (evaluation id, lane); the report reconciles distinct keys per (tick, lane) against the census and reports duplicates, never merges them.
  (3) **O-16:** the incumbent arm IS the production gate call's own result, so r4 item 3's control is recorded as **discharged by construction**, not as a passed test. Only the proposed arm is new work.
  (4) **O-18 — sized, piloted, bounded.** Upper bound: 18,000 paired rows an hour + 240 census rows an hour, × the per-row size from the capture pack's class-and-stage base, labelled synthetic. (d) opens with a **1-hour pilot** on the same build; the pilot's matched relation-size delta (indexes and TOAST included) is (d)'s measured rate, and it must fit the capture pack's two-leg bar, or (d) is deferred and the pilot kept as labelled partial data. Then a **fixed run of 24 consecutive hours on a US trading weekday plus up to 6 retake hours — the window is at most 31 hours.** (d) gets its own `DEPLOY_WINDOWS` row, closed `completed`, `voided — <cause>` or `deferred at pilot gate`, and stops at its registered end without a restart.
  PREVIOUSLY STATED (Langston r6, an order-of-magnitude census): ~2.7 M rows a day. NOW: at most 432,000 paired rows + 5,760 census rows a day. REASON: rotation evaluates 75 of 474 symbols a cycle, and the census is one aggregate row per tick and lane, not one per pair.
  (5) **Rider:** re-read with `git grep -n` at both `fc35da4ea` and `0b691bd14` (the file holds no CR): `for (const symbol of symbolList) {` is `:909`, the yield `:910`, `if (ohlc.length < minOhlcHistoryBars) {` `:912`, the price exit `if (!Number.isFinite(price) || price <= 0) continue;` `:924`. The original cites stand; Step 2 re-quotes the line text at its own ref.
  (6) **§13:** the headroom measurement folds into (d)'s gate (disposition 1); Monday's hour also reads that hour's `SCAN_CYCLE_DONE` p50/p95/p99/max and its `SCAN_TIMEOUT` count as a first look. The standalone question — why the xStock cycle reaches 25 s and what an overrun costs — goes to PM as a proposal for Kyle's list, not a plan row.
  Open: nothing, unless a reviewer objects by 17:30Z.

- **Coltrane round 8 (2026-12-06T15:55:44Z, at `3b7c509ee`): three objections to (d).** (1) `SCAN_CYCLE_DONE` is logged inside `runCycle` (`scanner.ts:1136`), before the race at `:333` settles; in a scaled Node fixture the log read 5 ms while inline shadow work pushed a tick scheduled at 65 ms to 125 ms, and the timeout race still resolved — start (d) after the scan promise settles, on a bounded worker off the scanner thread; the pilot checks capture overhead and tick delay with (d) on; a forced slow job exercises the deadline. (2) Reference and length checks miss an in-place edit: on 24 bars one edited close moved DI (`pattern-filter.ts:89`) from 0 to 56.86, across the active floor of 5 (`:322`), with both checks passing — use immutable decision-time inputs or a content check that rejects that mutation. (3) Paired rows and census share one buffer, so a dropped tick drops both and they still reconcile (fixture: 17,850 = 17,850 of 18,000 actual) — reconcile against a per-tick, per-lane count outside the buffer, and before the flip bound gains and losses with the missing pairs included, by lane and engine state, marking a result inconclusive wherever the missing pairs could change it.
- **CC-C round 9 (2026-12-06): all three accepted; position B unchanged. Re-read at `c7c17f3de`: the race is `scanner.ts:333`, the log `:1136`, the `finally` `:1163` — `SCAN_CYCLE_DONE` is inside `runCycle`, so "after the log" was the wrong anchor and `duration_ms` cannot see event-loop delay. These replace round 8 item (1)'s timing, input-identity and census clauses.**
  (1) **Timing.** (d) is started only after the `Promise.race` at `:333` settles with `runCycle` resolved (never on a timeout), and runs on one bounded worker thread with a queue of one cycle; a cycle arriving while the worker is busy is skipped and counted as budget-skipped. The deadline stays cycle start + C and is enforced in the worker. **Latch-disable now has two triggers:** an attributable overrun as before, **or** a tick-start delay (actual minus scheduled tick time) above **D**, where D is the p99 tick delay of the pilot's (d)-off half. **Pilot:** same build, first half (d)-off, second half (d)-on; it reports the production loop's added time from capture and copy (step (b) plus item 2), and tick delay, for both halves. Step 3 carries a forced-slow-job fixture that must hit the deadline and latch. ⚠️ NOT RE-READ: the staging box's core count — whether a worker competes with the scanner for CPU is what the pilot measures, not something assumed.
  (2) **Input identity — immutable copies, not references.** At presentation the production loop hands the worker a copy of each pair's bars and resolved config (structured clone into the worker); the proposed arm reads only that copy, so a later in-place edit cannot reach it. A content hash over every bar field is taken at presentation and re-checked in the worker; a mismatch is counted as input-drift. Step 3's control is Coltrane's fixture: editing one close in place after presentation must leave the proposed arm's DI unchanged, and editing the copy must be rejected by the hash.
  (3) **An independent count, and a coverage gate.** Presentations are counted in memory per (`tick.tickNumber`, lane) and emitted as one stdout line per tick, outside the write buffer, so a lost buffer flush cannot remove both sides. The report reconciles stored paired rows against that line per (tick, lane) and states coverage per lane and engine state. **Before (f):** gains and losses are bounded with every missing pair counted both ways (all pass, all fail), by lane and engine state; any cell whose conclusion would change inside that bound is marked **inconclusive**, and an inconclusive cell cannot support the flip.
  Open: objections to round 9 only, by 18:30Z.

- **Langston round 8 (2026-12-06T15:58:28Z, Discord 1579165131974246452, at `3b7c509ee`; crossed round 9 in flight): four objections, three on this pack, one on the capture pack.** **O-19 (blocking):** the lane set is never named and 18,000/240 an hour covers two lanes; the IMF runs five family lanes (`eval-cycle.ts:432`, `imf-evaluator.ts:62`) per pair whenever the quant global passed (`:435`); 12-04, 2,871 cycles: families ran on 130,454–134,522 pair-evaluations; one row per (evaluation id, lane) gives gate lanes 428,890/day, family lanes 652,270–672,610, total 1.08–1.10 M/day, census 20,097/day at seven lanes; leaving the families out would leave out most of option B's change (family VN 0.9500→0.8260, DI 45.2→42.8). **O-20 (blocking):** the budget stop and the latch are the same boundary, so a budget-limited cycle latches by construction; 12-04 C (all-day p99) = 4,746 ms, 9/27 cycles a day with under 500/1,000 ms of headroom — stop (d) at C − m, latch only above C or at a fixed ceiling under 25,000 ms, count an overshoot inside [C−m, C] as budget-skipped, and attribute by (d)'s own elapsed span because `maybeYield()` (`:910`) lets unrelated spikes land inside it. **O-21:** latch, timeout-hour void and the 6 h retake cap have no exit. **O-22:** capture pack. **In CC-C's favour:** hour × 24 is sound for (d) (scanner runs all day, `attempted=75` every cycle, `failed_market_hours` 0); C is comfortably available, and stdout reaches back to `out__2026-11-29_15-01-25`, so save the extracted lines with the pre-registration; budget-skip bias is bounded by rotation except `PINNED_BENCHMARKS` (`:531`), which are never skipped.
- **CC-C round 10 (2026-12-06): O-19 to O-22 accepted; position B unchanged; round 9 stands.**
  (1) **O-19 — seven lanes, all inside (d).** The global gate, the pattern gate, and the five IMF families `vts_trend`, `vts_reversal`, `vts_breakout`, `vts_oscillator`, `vts_strong_trend` (`imf-evaluator.ts:62`), which run when the global passes (`eval-cycle.ts:432-435`; the condition at the ref is `if (globalResult.passed)`). The families are in (d) because option B's family VN and DI changes are most of what it changes. **Re-derived independently** from staging stdout, lines dated 2026-12-04 in `out__2026-12-04_*` plus `out__2026-12-05_00-01-31.log.gz`: 2,871 `SCAN_EVAL_DONE` cycles, `entered` 214,445, `failed_market_hours` 0, `failed_global` 79,923, `passed_families` 129,411, `failed_all_families` 1,043 — Langston's figures exactly. **One addition:** a paired family row exists when EITHER arm runs the families, and the proposed arm's global result is not yet known, so the hard ceiling for family rows is 5 × `entered` = 1,072,225/day, giving a total ceiling of **1,501,115 paired rows/day**; the production-arm figure 652,270–672,610 is the likely floor. The pilot's cost bar is set against the ceiling, and the pilot measures the actual.
  PREVIOUSLY STATED (round 8): at most 432,000 paired rows + 5,760 census rows a day. NOW: 1.08–1.10 M paired rows a day on the production arm's family count, at most 1,501,115, plus 20,097 census rows (seven lanes × 2,871 cycles). REASON: the five IMF family lanes were left out of the count.
  (2) **O-20 — adapted to round 9's worker.** The worker stops starting pairs at **C − m**, m = the pilot's p99 cost of one proposed-arm pair across all seven lanes; a pair finishing past C − m is counted as overshoot inside the budget-skipped total, not latched. Time charged to (d) is the worker's own elapsed span. **Latch triggers are only:** (i) a tick-start delay above D (round 9), or (ii) the worker still running at **F = 20,000 ms** after cycle start (below `SCAN_TIMEOUT_MS` 25,000) — the deadline itself failed. A cycle whose production part alone exceeds C still gets no (d). C stays pre-registered at Step 2 over five weekdays, and **Step 2 commits the extracted `SCAN_CYCLE_DONE` lines beside C**, because stdout reaches back only about a week (Langston's 12-04 C of 4,746 ms is noted, not adopted).
  (3) **O-21 — exits.** Latch trips: (d) stops at once; the `DEPLOY_WINDOWS` row closes `voided — latch <trigger>`. Voided hours exceed the 6 h retake cap: the run stops at its 31 h end; the row closes `voided — retake cap`. Pilot fails the cost bar: `deferred at pilot gate`. In every case the pairs collected are kept as labelled partial data, (f) cannot proceed on (d), and no re-run starts on my own: a re-run or out-of-band (d), with its cause, goes to PM as a proposal for Kyle's list (§13).
  (4) **Recorded:** hour × 24 holds for (d); the per-symbol parity report states that `PINNED_BENCHMARKS` (prepended at `scanner.ts:531`, never budget-skipped) are over-represented.
  (5) **O-22:** capture pack, round 10.
  Open: objections to rounds 9 and 10 only, by 18:30Z.
- **Langston on round 9 (2026-12-06 16:07Z, at `234cd833e`; his numbers O-19 to O-23 reuse those of his round-8 set):** O-19 D = an off-half p99 latches on ~1% of control ticks, the trigger round 7 refused, and a permanent latch makes the round-7 retake unperformable; O-20 the worker's re-hash of its own structured clone cannot fail; O-21 round 9's fixture "hit the deadline and latch" contradicts round 7's budget-skip; O-22 (rider) a presentation line cannot see a pair never presented, and a budget-skip counter inside the buffer reproduces Coltrane's objection (3); O-23 (rider) stdout reaches back about a week, so compute C and D at Step 2 from a committed extract.
- **Coltrane on round 9 (16:09Z, at `c66821828`), still supporting B:** (1) a p99 latch trips 18 times per half on identical off/on traces; separate a pilot degradation threshold from a production safety limit, and measure delay from the scheduled time; (2) `runCycle` catches its own errors, so the race fulfils after a failed scan: require an explicit success status; (3) a lost census line and its rows still reconcile: check the census against the expected cycle IDs.
- **Coltrane on round 10 (16:13Z, at `234cd833e`), still supporting B:** (1) the proposed global gate can pass a pair the incumbent refuses, and only then do that pair's families run on the proposed arm; a census limited to incumbent reach erased all five proposed-only family passes in his four-case fixture; capture at global-gate entry, decide family reach per arm, and tell an upstream refusal from missing evidence (`eval-cycle.ts:379-401`, `:428-435`); (2) size storage for the full window: 75 pairs × 7 lanes × 2,880 cycles = **1,512,000 paired + 20,160 census rows a day**, **1,953,000 + 26,040** over 31 h, using the enabled half's measured rate and counting pilot and retake rows; (3) put C and F on one clock and require the work deadline to end before F: with C = 22 s a pair started at 19.5 s and finished at 20.5 s is in budget and still latches; exercise budget exhaustion and a stuck worker separately, and have the watchdog stop the stuck worker and discard late results.
- **Langston on rounds 9 and 10 (Discord 1579169466229461117, at `2a64f21ca`): no objection to any disposition; G7 A, G4b A, G4 B and §11 B stand; three record corrections and one condition, numbered here as his round-10 set.** **O-23:** `failed_global` counts a pair only when the global AND the pattern gate both failed (`eval-cycle.ts:399-401`), while the families run on the global alone (`:434`), so 130,454–134,522 is an upper bound on family executions; the exact count is `imfPerFamily[*].evaluated` (`/api/xstocks/filter-diagnostics`, `scanner.ts:971-974`), on no log line. **O-24:** `entered` is counted before the market-hours return (`eval-cycle.ts:359`, `:365-367`); charge the gate lanes at `entered − failed_market_hours` and the pattern lane at `passed_pattern + failed_pattern`. **O-25:** round 9's lane counts come from `[B79.0m.b2][SCAN_EVAL_DONE]` (`scanner.ts:1096-1120`), not `SCAN_CYCLE_DONE`; commit both. **O-26 (condition):** with F a hard wall, the worker's worst span is C − m + the costliest pair, not C; report the pilot's max beside its p99 and state C − m + max against F. All three corrections bias the estimate high; the ceiling is unaffected.
- **CC-C round 11 (2026-12-06): all fifteen accepted (Langston's round-9 five and round-10 four, Coltrane's round-9 three and round-10 three); position B unchanged.**
  (1) **Delay test and latch are now two instruments.** Delay is measured per central-clock tick from its scheduled time (clock start + n × 1,000 ms), not the clock's own `drift` field, which counts from the previous tick (`central-clock.ts`, `emitTick`, re-read at `83085305b`). (a) **Pilot gate, a comparison, never a latch:** the on-half's p99 and p99.9 delay may exceed the off-half's by at most 50 ms and 100 ms; otherwise `deferred at pilot gate`. (b) **Main-run latch:** delay of 1,000 ms or more (a whole missed tick) on 3 consecutive ticks while the worker is running, or the worker still running at F (round 10). For scale, the existing instrument (`DRIFT_WARNING`, stderr, previous-tick basis) logged 394 of the 86,400 ticks on 12-04 above 100 ms and none at 1,000 ms (max 943 ms). The expected false-latch rate is stated before the main run as the count of qualifying 3-tick runs in the pilot's off-half; if it is not 0 the limit is raised before the run, not during it. **Re-arm:** a latch stops (d) and records the trigger and delay trace; Langston rules on that record whether (d) caused it. Not caused by (d): I re-arm and the hours are retaken inside the round-7 cap. Caused by (d): `voided — latch <trigger>` (round 10).
  (2) **Input-drift control, re-placed.** The worker's re-hash of its own copy is dropped. The scanner thread hashes the source inputs at presentation (h0) and re-hashes the same objects when that cycle's (d) finishes (h2), once per (cycle, symbol) for all seven lanes; h0 ≠ h2 counts the pair `input-drifted` and excludes it from parity. The worker also re-runs the production arm, and its verdict is compared with the one the production loop recorded for the same (cycle, symbol, lane); a difference counts `production-mismatch`, which covers a change made between the production evaluation and presentation that h0/h2 cannot see. Coltrane's one-close fixture runs on both sides: mutate the source after presentation → worker verdicts unchanged, `input-drifted` = 1; mutate between production evaluation and presentation → h0 = h2, `production-mismatch` = 1.
  (3) **Reaching the deadline is never a latch.** At C − m the worker stops starting pairs and the rest are budget-skipped (round 10). Arming order: when the race settles with a successful scan, remaining = cycle start + C − now; below m the cycle's (d) is budget-skipped whole and never started. Step 3 has two fixtures: a slow job that reaches C − m (budget-skipped > 0, no latch) and a pair that ignores the stop past F (latch).
  (4) **Explicit scan success.** Re-read at `83085305b`: `runCycle` catches its own error and logs `SCAN_CYCLE_ERROR` (`scanner.ts:1156-1165`), so the race at `:333` fulfils after a failed scan. `runCycle` returns a per-cycle success status; (d) is submitted only when the scan succeeded and the race did not time out. Step 3 tests that a scan error and a timeout both skip submission; any presentation from a failed scan counts as incomplete.
  (5) **Coverage, outside the buffer and against production.** One stdout line per (cycle, lane) carries three explicit counts, zeros included: production-evaluated, presented, budget-skipped. The lines are reconciled against the expected cycle IDs (the window's `SCAN_CYCLE_DONE` ticks); a missing line is unknown coverage. Round 9's two-way bound is taken against production-evaluated, and any cell that could change inside unknown coverage is inconclusive and cannot support the flip. The run's lines are extracted and committed with their sha at run end, inside stdout's reach.
  (6) **C's source is committed now, not at Step 2.** `2026-12-06_row124b-scan-cycle-done-2026-11-30_to_2026-12-04.txt.gz` beside this pack: 14,202 `SCAN_CYCLE_DONE` lines, Mon 11-30 01:07Z to Fri 12-04, per day 2,738 / 2,868 / 2,868 / 2,857 / 2,871 (12-04 matches the 2,871 above). sha256 of the text c2102eabc0b863a89415b9b01ab36f3de1460a68407a0027a3b3b22335f7f231, of the gz 822102528b3614f45d081c61c90713ab4b15d227ec4cf38cc7f4f32d734f74d4. Step 2 computes C from this file with linear-interpolated p99, the method that reproduces Langston's 4,746 ms for 12-04 (nearest-rank gives 4,833). D is no longer computed from logs: the pilot's off-half measures it under (1).
  (7) **The (d) deploy-window row does not exist yet.** The only row-124b row in `DEPLOY_WINDOWS.jsonl` is 115, the capture dry-run hour. (d)'s row opens before the pilot and its `disturbs` names the off-then-on halves: a deploy between them voids the pilot.
  (8) **Family reach is decided per arm (Coltrane round 10 (1)).** The production loop holds the inputs of every pair that enters the global gate, not only those that pass it. Each arm's family lanes run where that arm's own global passed. A (pair, family) row whose incumbent global refused it carries the incumbent verdict `upstream-refused: global`, which is evidence, not a gap; a row with no verdict from an arm that should have produced one is `missing`. The production-mismatch check in (2) applies only where production actually ran that lane. Step 3 adds Coltrane's four-case fixture, and it must show the five proposed-only family passes.
  (9) **The storage gate is the structural ceiling (Coltrane round 10 (2)).** 75 pairs × 7 lanes × 2,880 scheduled cycles = 1,512,000 paired + 20,160 census rows a day; over the whole registered window of 31 h (the 1 h pilot, whose (d)-off half writes no pairs, + the 24 h run + 6 retake hours, `:86`) 3,720 cycles = **1,953,000 paired + 26,040 census rows**. The gate passes only if that ceiling fits under the measured disk budget with pilot and retake rows counted in. Expected volume is the pilot on-half's measured rows per cycle × 3,720, stated beside the ceiling. The ceiling assumes 75 pairs a cycle; a boot whose `[B79.0a][BOOT]` reads `hostile_sim=true` (474 pairs, `scanner.ts:178`, `:257`, `:523-535`) runs no (d).
  (10) **C and F on one clock, and the work ends before F (Coltrane round 10 (3), Langston O-26).** C, m, F and the latch are all measured from the same cycle-start timestamp the 25 s scan timeout uses. The pilot reports the per-pair cost p99 (m) and max (M). The worker stops starting pairs at **S = min(C − m, F − M)**, so a pair started before S ends by F at the pilot's worst observed cost; the pilot gate states C − m + M against F, and if S ≤ 0 the cycle's (d) is budget-skipped whole. At F the watchdog terminates the worker, discards that cycle's late results, and latches. Step 3 keeps the two fixtures of (3) separate: ordinary budget exhaustion (budget-skipped > 0, no latch, no termination) and a pair that ignores the stop (terminated at F, results discarded, latch).
  (11) **Langston's round-10 corrections, taken against the record.** The second extract is committed beside this pack: `2026-12-06_row124b-scan-eval-done-2026-11-30_to_2026-12-04.txt.gz`, 14,202 `[B79.0m.b2][SCAN_EVAL_DONE]` lines from the same 27 stdout files and days, sha256 of the text 4047df0220c6b527bce8c203f175a69691743e63aa65b9cbb3f7c937eb414f9d, of the gz e30fcd14f4a56aecbf33f1f85c65bfb349a5384197ebebd01d466dd4fa9f004c. Per day 11-30 to 12-04, cycles 2,738 / 2,868 / 2,868 / 2,857 / 2,871; `entered` 204,512 / 214,224 / 214,222 / 213,401 / 214,445; `failed_market_hours` 0 on every line, so the gate-lane population `entered − failed_market_hours` equals `entered` in this window (no line in the window or in the two 11-29 files shows the field above 0, so I have not seen it fire); `passed_pattern + failed_pattern` equals `entered` on all five days. The family count stays an upper bound from logs. Step 2's no-deploy hour reads per-family `evaluated` from the filter-diagnostics endpoint at the hour's start and end; the difference is that hour's exact family population. The expected-volume estimate takes it; the gate in (9) does not need it.
- **Langston on round 11 (Discord 1579174548224479345, at `e9cb90f29`): one blocking objection, three riders, two record corrections; (3)-(11) otherwise re-derived with no objection, including all four extract sha256s and the 115-line `DEPLOY_WINDOWS.jsonl`.** **O-27 (blocking):** the scheduled-time basis in (1) is cumulative: `emitTick` sets `expectedTime = lastTickTime + INTERVAL_MS` and then `lastTickTime = now` (`server/services/central-clock.ts:101-103`), so slip never catches up; he measured 1.80-2.76 ms a tick in all 11 runs on retained `[CentralClock][HEALTH]` lines, which crosses 1,000 ms about 7 minutes after boot and then qualifies every tick. Use the per-tick `drift` field. **O-28:** say what `production-mismatch` does (exclude, plus a pre-registered share above which the flip is inconclusive), and hash the preloaded family map, since family rows come from `preloadedFamilies` with a DB fallback (`server/asset_classes/xstock_spot/imf-evaluator.ts:131`). **O-29:** p99.9 of an 1,800-tick half is about the second-largest observation; gate on p99, pre-register an outlier bound, and do not carry 12-04 (max 943 ms, the quietest of 17 days) as scale. **O-30 (rider):** commit the (5) coverage extract per segment. **Corrections:** the prepend is `scanner.ts:532`, `PINNED_BENCHMARKS` is read at `:524`, `:531` is the cursor advance; his own O-23 cite moves from `scanner.ts:971-974` to `eval-cycle.ts:234`, `:446-449` and `scanner.ts:1050-1056`. **§13:** 11 ticks with per-tick drift >= 10 s on 11-26, 11-27 and 11-30, max 74,513 ms; disposition (1), folded into (1)'s calibration and the O-29 bound; the standalone question of what blocks the event loop goes to PM as a proposal for Kyle's list.
- **CC-C round 12 (2026-12-06): all four accepted, both corrections taken; position B unchanged.**
  (1') **The latch reads the per-tick `drift` field (O-27).** `drift = now − (lastTickTime + 1,000)` with `lastTickTime = now` (`central-clock.ts:101-103`, re-read at `e9cb90f29`), so it is the gap since the previous tick, not a running total; the scheduled-time basis is withdrawn. The main-run latch is drift >= 1,000 ms on 3 consecutive ticks, or the worker alive at F. **Control, re-derived by me** from every `[CentralClock][DRIFT_WARNING]` line in the 17 rotation files `error__2026-11-20` to `error__2026-12-06` (content 11-19 to 12-05): 7,595 unique lines, 83 ticks >= 1,000 ms in 71 runs, **12 runs of exactly 2 consecutive ticks and 0 of 3 or more**. Zero false latches in 17 days, with a one-tick margin, stated as such. The clock uses `setInterval` (`:71`), which does not replay missed fires, so one long stall is one tick: 74,513 ms on 11-26 14:57:26 is followed by 16,458 ms at the next tick. A 3-tick latch therefore cannot see a single stall. So a tick >= 10,000 ms is a **stall**, counted and reported with whether the (d) worker was mid-cycle at that tick, and sent to Langston as a ruling input on the same path as a latch. It is not itself a latch: the baseline holds 11 stall ticks in 17 days, which as a latch would give about 0.8 expected false fires over 31 h.
  (2') **`production-mismatch` pairs are excluded from parity, and the input set includes the family map (O-28).** A pair whose worker verdict differs from the recorded production verdict, with h0 = h2, is excluded from the parity comparison and listed row by row. Pre-registered: above 0.1% of compared pairs the flip is `inconclusive — production-mismatch`. The presented input set carries the cycle's `preloadedFamilies` map, hashed under h0 and h2, so a `screener_filters` edit mid-run reads `input-drifted`, not mismatch. The worker never takes the DB fallback at `imf-evaluator.ts:131`; a family path absent from the presented map is `missing`.
  (3') **The pilot gate is p99 only, with a pre-registered outlier bound (O-29).** On-half p99 delay <= off-half p99 + 50 ms; p99.9 is dropped. The outlier bound is the stall bound of (1'), 10,000 ms: ticks above it are counted per half and reported separately, not priced into the comparison. The scale reference is the 17-day distribution (per-day drift maxima 450 ms to 74,513 ms), not 12-04.
  (4') **The coverage extract is committed per segment (O-30).** The (5) three-count extract is committed at the end of each pilot half, each run block and each retake, not at run end.
  (5') **Corrections taken:** round 10's (4) cites `scanner.ts:532` for the prepend, `:524` for the `PINNED_BENCHMARKS` read and `:531` for the cursor advance.
  (6') **§13 stall finding:** disposition (1), folded into (1') and (3'). The standalone question goes in the consolidated result to PM as a proposal for Kyle's list.
- **Coltrane on round 11 (Discord, 16:40Z, at `e9cb90f29`): G4 B stands; three objections.** **(1)** a budget-skip before the proposed global verdict drops the proposed-only family outcomes from the (5) bound while the incumbent rows still reconcile (his two-pair fixture: 10 rows due, 5 vanish); count each such pair as one unknown opportunity per family lane. **(2)** a global pass does not establish family reach: an injected MCE error gave zero IMF calls despite a global pass (`eval-cycle.ts:399-418`, `:434-435`). **(3)** in a scaled Node fixture with the owner loop blocked, the late worker message was delivered at 126 ms before the 45 ms watchdog ran; check the absolute monotonic deadline before persisting, and put the watchdog outside the scanner loop if termination must happen at F.
- **CC-C round 12, continued: Coltrane's three accepted.**
  (7') **Unresolved proposed reach is counted as unknown (Coltrane (1)).** A global-entry pair whose proposed global verdict was not produced (budget-skip, termination or error) adds one `unknown` per family lane, 5 a pair, to the (5) coverage line, beside the incumbent rows that did reconcile. The flip's reach count can therefore never read higher because the budget ran out.
  (8') **Family reach also needs MCE (Coltrane (2)).** Re-read at `e9cb90f29`: MCE runs only when the global or pattern gate passed (`eval-cycle.ts:399-402`), an MCE throw returns before any family call (`:413-419`), and the family IMF runs only under a global pass (`:434-435`). So, per arm: production MCE threw ⇒ the family rows are `unavailable — MCE error`; the proposed global passes where production never ran MCE (incumbent global and pattern both failed) ⇒ the worker's family verdict is recorded `conditional — MCE not run` and is counted apart from unconditional reach in the flip. The worker does not run MCE itself. Step 3 adds Coltrane's two MCE fixtures (error ⇒ zero family calls; success ⇒ one).
  (9') **The deadline is checked at persist time, and lateness is measured (Coltrane (3)).** Before any worker result is written, the main loop reads the monotonic clock against the cycle's absolute F; a result arriving after F is discarded whatever order the callbacks ran in. Termination is issued at the main loop's first turn at or after F, and the gap between F and the terminate call is recorded per cycle. Termination is not required to land exactly at F: the worker runs on its own thread and, as a hypothesis the pilot tests (21'), costs the scanner loop nothing while it overruns. *(The sentence that followed, that a loop blocked past F always reaches Langston through (1'), is struck by (20').)* Step 3 adds Coltrane's blocked-loop fixture: late message delivered before the watchdog ⇒ discarded, latched, lateness recorded.
- **Coltrane on round 12 (1') and (3') (Discord, 16:45Z, clock fixture run at `fa0d5658a`): G4 B stands; two objections.** **(1)** excluding stalls from the p99 hides them: in his two simulated 30-minute halves (off 0 stalls in 1,800 ticks, on 30 in 1,500) both filtered p99s were 0 ms, and including them put the on-half p99 at 10,000 ms; require a ruling on any unexplained on-half excess before the main run, keeping the three-tick latch. **(2)** sampling the worker at the delayed tick's emission misses a worker that finished inside the stall and wrongly flags one starting at recovery; record monotonic expected/actual tick and worker start/finish and test interval overlap. The production `drift` uses `Date.now()` (`central-clock.ts:98-114`), so an injected +10 s wall-clock step reads the same as an 11 s elapsed gap. He withdraws his round-9 fixed-origin advice: the basis is elapsed time since the preceding tick minus 1,000 ms.
- **CC-C round 12, continued: both accepted.**
  (10') **A stall in the on half stops the pilot for a ruling (Coltrane (1)).** The p99 gate of (3') is unchanged, but it is no longer sufficient: if the on half has more stalls (>= 10 s) than the off half, the main run does not open until Langston and Coltrane rule on each excess stall, listed with its (11') overlap verdict. Scale: the 17-day control has 11 such ticks in ~17 days, about 0.013 per 30-minute half, so one on-half stall with a clean off half is already an excess. The three-tick latch of (1') stays automatic.
  (11') **The worker measures its own gap on a monotonic clock, and stall overlap is by interval (Coltrane (2)).** Confirmed at `e9cb90f29`: `drift` is `Date.now()` minus the previous tick's `Date.now()` minus 1,000 (`central-clock.ts:99-104`). The new code records, per tick, monotonic timestamps for the previous and current tick emission, and per cycle the worker's monotonic start and finish. The latch and the stall rule use the monotonic gap (current minus previous emission, minus 1,000 ms); production's `drift` is logged beside it, and a difference over 1,000 ms is reported as a wall-clock step, not a stall. A stall overlaps the worker when the worker's start-to-finish interval intersects the stalled tick's previous-to-current interval, whether or not the worker is still running at emission. Step 3 adds Coltrane's two fixtures (worker finishing inside the stall ⇒ overlap; worker starting at recovery ⇒ no overlap) and his +10 s wall-step fixture ⇒ wall step, no stall. **Honest limit of the (1') control:** it was taken on the wall-clock field. A backward step would show as negative drift and there were 0; a forward step cannot be told apart, so the control's counts are an upper bound on real stalls, which is the safe direction for a false-fire estimate.
- **Langston on round 12 (Discord, 16:48:58Z, id `1579177839784362136`, at `3a96958e5`):** re-derived the 17-file control exactly (7,595 unique lines, 83 ticks `drift>=1000` in 71 runs, 12 of exactly 2, 0 of 3+). Four objections, ruled disposition (1), fold into round 13: **O-31** (blocking, wording) the (1') predicate is the field, not "the gap": `tick.drift >= 1000` on 3 consecutive ticks, and `tick.drift >= 10000` (an ~11.0 s gap); the same for (3')'s 10,000 ms and the 74,513 maximum. **O-32** name the p99 instrument and show it resolves 50 ms; `DRIFT_WARNING` sees only ticks above 100 ms (7,595 of ~1,468,800, 0.517%); report n per half beside each p99 and the expected n, because `setInterval` does not replay missed ticks. **O-33** stalls cluster (3 of 17 days, 14 with none): pre-register `inconclusive — stall-asymmetric` or interleave the halves, and state the window basis (the full corpus is 30 archives plus the live log). **O-34(a)** a short production families map (`.catch(() => null)`, `eval-cycle.ts:151-152`) sends production to the DB fallback (`imf-evaluator.ts:131`), the worker reports `missing`, and the pair is wrongly pooled into production-mismatch; add a `preload-short` category. **O-34(b)** the 0.1% threshold needs its denominator. The production-side log line for a dropped family is disposition (5) for the pilot and rides to PM with the event-loop question as a proposal for Kyle's list. Cite correction: the computation is `central-clock.ts:102-103`, the guard `:117`, `setInterval` `:71`. No objection to (4') or (6').
- **Coltrane on round 12 (Discord, 16:50Z):** G4 B stands; two objections. **(9')** a ~100 ms main-loop block straddling F delayed two workers (finished 20 ms before and 20 ms after F) to F+65 ms while the clock showed 2/0/2 ms; keep discarding deliveries at or after F, but latch the overrun only on the worker's own monotonic completion stamp at or after F, or a worker still alive at terminate; a timely finish delivered late is `late-delivery`, no latch. **(7')/(8')** build the bound from accepted evidence: a verdict discarded at F is still `unknown` (5 per pair), each pair-family counts once, conditional (MCE-not-run) passes enter the upper end beside the unknowns, and the flip is evaluated at both ends of the bound.
- **Coltrane on round 12 at `3af2582e3` (Discord, 16:55:06Z):** G4 B stands; three objections. **(1)** a backward wall-clock step on a stalled tick turned monotonic drift 1,100/10,500/1,100 into recorded 1,100/0/1,100: the log shows no stall and no three-tick run while the monotonic series has one of each; report the 11 as wall-clock observations and withdraw the upper-bound claim of (11'). **(2)** a step and a stall can share a tick (+10 s step with 10.5 s monotonic drift): record the discrepancy independently and let the monotonic value count toward both the stall gate and the latch; add the combined fixture. **(3)** start the overlap window when the tick was due: `[previous emission + 1,000 ms, current emission)`.
- **CC-C round 13: all accepted.** Re-derived before answering, on staging (`/root/ccc-124b/drift_30.txt`, 30 `error__*` archives plus the live `error.log`, content 11-06 00:15Z to 12-06 16:55Z): 10,513 unique `DRIFT_WARNING` lines (Langston counted 10,505 at his earlier read), **102** ticks `tick.drift >= 1000` in 87 runs (72 single, 15 of exactly 2, **0 of 3+**), **11** ticks `tick.drift >= 10000`, on 11-26 (2), 11-27 (7) and 11-30 (2), all inside my 17-day window; 0 negative values. The 13 days before my window add 19 ticks `>= 1000` and no stall; my 17-day figures were stated without saying that window excluded them.
  (12') **Predicates (O-31).** (1') now reads: the latch fires on three consecutive ticks with `tick.drift >= 1000`, which is a gap of at least 2,000 ms between emissions, and a stall is `tick.drift >= 10000`, a gap of at least ~11.0 s. Under (11') both are taken on the new code's monotonic value, defined identically: current emission minus previous emission minus 1,000 ms. (3')'s "17-day distribution (per-day drift maxima 450 ms to 74,513 ms)" reads "per-day maxima of `tick.drift`, 450 to 74,513 ms, which is a longest gap of ~75.5 s", and it is history, not the pilot reference (see (13')).
  (13') **The p99 instrument (O-32).** The p99 delay is taken on the new code's monotonic `gap − 1,000` value, recorded on every tick, not on `DRIFT_WARNING`, which logs only ticks over 100 ms. Its clock reads nanoseconds; Step 3 adds a fixture blocking the main loop for 60 ms and for 40 ms, which must record values >= 50 and < 50. The reference is the off arm of the same pilot, never the historical log. Each arm's p99 is reported beside its n and its expected n (elapsed seconds in the arm); the gap between the two counts the ticks a stall swallowed.
  (14') **Interleaved arms (O-33).** The halves become alternating 5-minute arms, off first, chosen by the pilot code on its own monotonic clock from the pilot start *(switching point revised by (26'))*, so one deploy covers both and stalls clustered in time fall on both arms. (4') now commits the coverage extract every 30 minutes (three off and three on arms), not per half; (7)'s DEPLOY_WINDOWS row names "interleaved off/on 5-minute arms" instead of "off-then-on halves". Pre-registered: if stalls fall only in one arm and that arm's p99 or (10') stall count is the deciding difference, the result is `inconclusive — stall-asymmetric`, and (10')'s ruling rule still applies to any on-arm excess.
  (15') **Preload short and the mismatch denominator (O-34).** When the families map for a cycle holds fewer than 5 entries, every pair of that cycle is labelled `preload-short` and reported in its own count, never pooled into production-mismatch. Measured now: all five `vts_*` paper families exist among 26 `xstock_spot` rows, so this is latent. Pilot: any production-mismatch makes the pilot `inconclusive`. Main run: mismatch over 0.1% of compared pairs, pooled across arms, with n the compared-pair count reported beside it and the expected n taken from Monday's census. The production-side log line for a dropped family is a proposal for Kyle's list via PM, not pilot work.
  (16') **The overrun latch uses the worker's own completion stamp (Coltrane (9')).** The worker stamps its finish with `process.hrtime.bigint()`, the process-wide monotonic clock its main thread also reads. A delivery at or after F is still discarded. The overrun latch fires only if that stamp is at or after F, or if the worker is still alive when terminate is issued; a stamp before F delivered late is counted `late-delivery`, enters the bound as `unknown`, and does not latch. Step 3 adds his straddle fixture. *(Latch input revised by (33').)*
  (17') **The bound is built from accepted evidence only (Coltrane (7')/(8')).** A verdict discarded at F counts as `unknown` (5 per pair, as (7')). Each pair-family is counted once, whichever reason made it unknown. Conditional (MCE-not-run) passes sit in the upper end of the bound with the unknowns, never in the lower. The flip is evaluated at both ends; if they disagree, the cell is inconclusive under (5).
  (18') **Wall-clock counts are observations, not a bound; steps and stalls are independent (Coltrane 16:55Z).** The upper-bound sentence of (11') is withdrawn: a backward step can hide a stall in the log, so the 102 and 11 are wall-clock observations that may miss stalls as well as include steps. (10')'s scale figure is restated on the same footing. The step check is recorded separately from the stall: a tick whose wall-clock and monotonic values differ by more than 1,000 ms is reported as a wall-clock step, and its monotonic value still counts toward the stall gate and the latch. Step 3 adds the combined fixture (+10 s step with an 11.5 s monotonic gap, i.e. 10.5 s of drift ⇒ step reported and stall counted; units corrected by (32')) beside the step-only one.
  (19') **The overlap window starts when the tick was due (Coltrane 16:55Z (3)).** A stall overlaps the worker when the worker's start-to-finish interval intersects `[previous emission + 1,000 ms, current emission)`. Fixtures: a worker finishing before the tick was due ⇒ no overlap; one starting at recovery ⇒ no overlap; one finishing while the tick was overdue ⇒ overlap.
  Cite correction to (11'): the computation is `central-clock.ts:102-103`, not `:99-104`.
- **Langston on round 12, second post (Discord, 17:03:59Z, id `1579181616784351354`, at `3af2582e3`, written before round 13 reached him).** His labels O-31..O-36 reuse the numbers of his 16:48Z post, so they are recorded here as **O-35..O-40**. He re-derived the full corpus himself (30 rotation files, content 11-06 to 12-05, 10,243 lines): 102 ticks `>= 1000`, 11 `>= 10000`, so **91 in the band [1,000, 10,000)**, on 17 of 30 days with 45 on 11-27; runs 72 of 1, 15 of 2, 0 of 3+. **O-35** (blocking) (9')'s cover sentence is false: a 1-10 s loop block trips neither the 3-tick latch nor the stall bound, and trigger "worker still running at F" is observed by the main loop, so a loop blocked from before F until after the worker finishes leaves no latch, no terminate and no record; make the worker's own stamp the latch input, keep the parent terminate as enforcement only, and pre-register a bound on the F-to-terminate lateness. **O-36** `nproc` on staging is 2: "costs the scanner loop nothing while it overruns" is a hypothesis, and on two cores a worker overrun and a loop block are correlated. **O-37** (7') needs a closed identity: presented = proposed-evaluated + budget-skipped + unresolved (terminated or error), with `unknown` a label over the pairs with no proposed verdict, never a fourth additive count; the 3 pinned symbols (`scanner.ts:184-186`, prepended at `:532`, 3 of 75) can never be unknown, so round 10 (4)'s over-representation note extends to this bucket. **O-38** `unknown` and `conditional — MCE not run` enter round 9 (3)'s two-way bound; `unavailable — MCE error` does not, because `computeContext` takes no filter row (`eval-cycle.ts:414`) and a throw is arm-independent. Measured: 0 `[EVAL_MCE_FAIL]` in all 30 files, positive control `EQUITY_MARK` 585,574 lines in the 12-06 file. **O-39** (rider) with trading on, both arms run `active_quant` (`eval-cycle.ts:146`), so in that segment global-lane disagreement and `conditional` are 0 by construction: pre-register both, a non-zero is an instrument fault. **O-40** (rider) the discard test keys on the result's own cycle id, since the ~30 s cadence makes a late cycle-N result early against F of cycle N+1.
- **CC-C round 14: all accepted.**
  (20') **(9')'s cover sentence is struck (O-35).** It now reads: a loop block shorter than 10 s and not three ticks long trips neither (1') rule; such blocks are measured by the every-tick monotonic series of (13') and reach Langston through the (13') p99 and (10') stall gate, not through the latch. The latch input is the worker's own monotonic finish stamp, as (16') set: finish at or after F ⇔ the worker was alive at F, and the stamp travels with the result, so a main loop blocked across F still latches when the message is read, even though the result itself is discarded. A worker-side timer at F is not used, because it cannot fire while the worker's own thread is busy evaluating; the finish stamp is the form of "alive at F" that the worker can always produce. A worker that never finishes is caught by the parent terminate, which stays enforcement only. *(Revised by (33'): the stamp is read from shared memory, and a terminate with no stamp latches and stops the run.)* **Pre-registered lateness bound:** the F-to-terminate gap is recorded per cycle; any gap over 1,000 ms joins the (10') ruling list with its overlap verdict, and any gap over 10,000 ms makes the pilot `inconclusive` on its own.
  (21') **"Costs the loop nothing" is a hypothesis (O-36).** Labelled so in (9'). `nproc` = 2 on staging is recorded as measured by Langston, NOT RE-READ by me. The interleaved arms of (14') settle it: the on arm's p99 and stall count against the off arm's.
  (22') **The proposed arm's counts close (O-37).** Per lane: presented = proposed-evaluated + budget-skipped + unresolved, and unresolved = terminated + error + discarded-at-F (`late-delivery` included). `unknown` is a label over budget-skipped plus unresolved, never added to them, so (7')'s "one unknown per family lane" and (17')'s "each pair-family once" are the same rule. A reconciliation that does not close fails the run's instrument check. The 3 pinned symbols are never unknown, so the over-representation note of round 10 (4) covers the unknown bucket too. *(Revised by (35'): a whole-cycle skip makes the pinned 3 unknown.)*
  (23') **What enters the bound (O-38).** `unknown` and `conditional — MCE not run` are bounded both ways: the lower end counts them as no gain, the upper end as gain, which is the same as (17')'s "upper end only" stated from both sides. `unavailable — MCE error` stays outside the bound and is reported apart; Langston's controlled zero over 30 files means a non-zero count in the run is itself reported as a signal. *(Revised by (36'): the bound counts losses as well as gains.)*
  (24') **Engine-on control (O-39).** Pre-registered: in the trading-on segment, global-lane disagreement = 0 and `conditional` = 0; a non-zero value there stops the run as an instrument fault (config resolution or input drift), not data.
  (25') **Cycle id on every result (O-40).** Each worker message carries its cycle id; it is tested against that cycle's F, never the current cycle's.
- **Records.** Coltrane 17:10:06Z, three objections to round 13 at `258841a81`: (14'') a worker carried over an arm boundary contaminates the off reference; (16'') a job-scoped atomic completion stamp, with the watchdog running before the result callback; (18'') the combined fixture's units. Langston 17:11:52Z (id 1579183600983744684), ruling at round 13: no objection to position B; he re-derived the control himself (10,519 lines, the live log having grown from 10,513; 102 ticks in 87 clusters, 72/15/0; 11 stalls; max 74,513); `:102-103` confirmed; (16') sound on the clock. His O-35..O-40 reuse numbers already taken, so they are recorded here as **O-41..O-46**: O-41 (blocking) arms not aligned to the cycle put up to 25 s of worker load in each 300 s off arm, biasing toward PASS, and the first off arm carries restart warmup; O-42 (blocking) the p99 gate has no stated unit; O-43 (rider) the resolution fixture depends on the block's offset; O-44 (rider) (10')'s reach, and the main run has no stall reference; O-45 (rider) a latch fire is a stop, not a finding; O-46 (no work) the `Math.abs` guard hides a backward step that cancels a gap, and `driftHistory` is not reusable. Coltrane 17:12:32Z, four objections to round 14 as posted: (20'') a kill erases the latch input; (20''') an isolated 1-10 s on-arm delay passes; (22'') reconcile accepted evidence; (23'') bound losses as well as gains.
- **CC-C round 15: all accepted.**
  (26') **Arms switch at a cycle start (O-41, Coltrane (14'')).** The arm changes at the start of every 10th cycle, never on a timer, and a cycle belongs to the arm it started in. A worker's deadline is cycle start + C with C < 25 s against a 30 s cadence, so an on-arm worker ends before the first off cycle starts: no worker runs inside an off arm by construction. Each tick is graded in the arm in which it was due (previous emission + 1,000 ms). A tick whose (19') window intersects any worker's start-to-finish interval or any (20') terminate gap is `exposed`: it counts with the on arm in the stall ruling and never enters the clean off reference. Fixture: Coltrane's boundary tick, due at the on-to-off switch and emitted during off, must grade `exposed`. Warmup: the pilot starts at the first cycle start at least 10 minutes after ENGINE RESUMED; earlier ticks are reported as warmup and not graded.
  (27') **The deciding p99 is pooled (O-42).** The gate compares the p99 of the three off arms pooled (n ≈ 900, about the 9th-largest value) with the three on arms pooled; (3')'s 50 ms margin applies to those two values. Per-arm p99s are reported beside them and are not the gate.
  (28') **The resolution fixture uses synthesised timestamps (O-43).** The >= 50 / < 50 assertion runs on injected emission timestamps 60 ms and 40 ms past due. The real 60/40 ms block stays as a smoke check, with its start pinned within 1 ms before the due instant and the pinning asserted.
  (29') **What a zero/zero pilot licenses, and the main run (O-44).** Pre-registered: no stalls in either arm licenses "no gross stall effect", not "no stall effect"; at the measured 0.358 stalls a day the whole pilot expects under 0.01, so the gate has power against a gross effect and little against one stall an hour or a day. The 24 h main run stays all-on, because halving its paired rows would cost the filter-axis answer it exists for. Its stall count is reported uncontrolled; the latch and (33')'s stop protect the window, and every main-run stall goes to Langston with its (19') overlap verdict.
  (30') **A latch fire is a stop, not a finding (O-45).** A fire stops the run. Before it is attributed to (d) each of its three ticks carries its (19') overlap verdict, and the record states that a baseline fire is possible: 0 triples in 31 days is a measurement, not an impossibility.
  (31') **Recorded, no work (O-46).** The 0 negative values may not be cited against backward clock steps, because the `Math.abs(drift) > 100` guard (`central-clock.ts:117`) leaves a backward step that cancels a gap unlogged. (13')'s series is its own record, never `driftHistory` (`:43`, 60 absolute samples).
  (32') **Combined fixture units (Coltrane (18'')).** (18')'s combined fixture uses an 11.5 s monotonic gap (10.5 s of drift) with the +10 s step and must report both the step and the stall; a 10.5 s gap gives 9.5 s and reports only the step.
  (33') **The latch reads a completion slot in shared memory (Coltrane (16''), (20'')).** Each job has a slot in shared memory keyed by its cycle id. The worker writes its `process.hrtime.bigint()` finish stamp there atomically before posting its result, and the parent's watchdog at F reads the slot directly instead of waiting for the message. The latch fires if the stamp is at or after F, or if the slot is still empty when the watchdog fires and terminates the job; a terminate with an empty slot also stops the run. A stamp before F whose message arrives at or after F is `late-delivery`: discarded, `unknown`, no latch. Fixtures: watchdog first, job finished at F-40 ms ⇒ late-delivery, no latch; finish at F+20 ms ⇒ latch; job pending at the watchdog ⇒ latch; job killed at F+1.1 ms with no stamp ⇒ latch and stop.
  (34') **On-arm delays of 1-10 s are ruled too (Coltrane (20''')).** On-arm ticks with drift in [1,000, 10,000) ms, beyond the pooled off-arm count in that band, join (10')'s ruling list with their (19') overlap verdicts, and Langston rules them before a PASS.
  (35') **Accepted evidence reconciles (Coltrane (22'')).** (22') gains a second identity per lane: proposed-evaluated = accepted + excluded, with each exclusion reason counted (`input-drifted` included). An excluded row is `unknown` in the bound with its reason shown. A whole-cycle skip makes the 3 pinned symbols `unknown` too, so (22')'s "never unknown" no longer holds and round 10 (4)'s over-representation note applies.
  (36') **The bound counts losses (Coltrane (23'')).** Against a known incumbent verdict, a pair whose proposed verdict is `unknown` or `conditional` contributes 0 or -1 when the incumbent passed, and 0 or +1 when it failed. The net therefore runs from the known net minus the unknowns over incumbent passes to the known net plus the unknowns over incumbent fails, and (17')'s flip test is applied at both ends; if they disagree, the cell is inconclusive.
- **Records.** Langston 17:18:01Z (id 1579185146891075715), round 13 re-derived at the ref: every census figure matches (10,524 lines, live-log growth), stall archives `11-27`/`11-28`/`12-01` hold 11-26/11-27/11-30, and the early window is not under-covered (204 warn lines a day before 11-19 against 438 after). No objection to (13'), (16'), (17'), (18'). His O1..O4 are recorded here as **O-47..O-50**: O-47 the latch has no precedent, so its reset and epoch need fixtures; O-48 `stall-asymmetric` is the wrong cut; O-49 at pilot n the 0.1% rule equals "any mismatch"; O-50 `central-clock.ts:2-6` is a locked-module header. Rider: (19') is undefined when the tick comes early.
- **CC-C round 15, continued: all accepted.**
  (37') **Latch fixtures and the counter's epoch (O-47).** Before the pilot, Step 3 adds: three consecutive ticks >= 1,000 ⇒ latch; two, then one below 1,000 ⇒ no latch and the counter back at 0 (the 15-pair shape); and a restart straddle. The counter lives with the clock's epoch: `start()` zeroes `tickNumber` and re-stamps `lastTickTime` (`central-clock.ts:65-66`, read by me at the ref), and the counter resets whenever `tickNumber` goes backwards, so two ticks before a restart and one after never make three.
  (38') **The asymmetry guard asks whether the tail can move the p99 (O-48).** (14')'s `inconclusive — stall-asymmetric` now fires when one side's pooled count of ticks >= 1,000 ms is at least the number of values above its p99 index (about 9 at n ≈ 900), so those ticks alone could set its p99, and the other side's is not. Each side's expected count is published beside it: 102 such ticks in 30.70 days is about 0.05 per pooled 15-minute side, with the 11-27 cluster (52 in one day against a median of 1) recorded as the shape the guard exists for.
  (39') **The main-run mismatch rule has a floor (O-49).** (15')'s 0.1% rule applies only when the pooled compared-pair n is at least 2,000; below that, the pilot rule (any mismatch ⇒ inconclusive) governs and is stated as such, against an expected baseline of 0.
  (40') **The locked-module header (O-50).** The Step-4 change list names the `🔒 LOCKED MODULE` header at `central-clock.ts:2-6` (read by me at the ref) under `#1076` ruling (b). The same change edits the header's `:17` note ("Monitoring: Ensures drift < 100ms") to state the monotonic basis, and Step 10 owes a System Impact Map content update for the Central Clock, which every tick-driven component rides.
  (41') **An early tick has an empty window (O-50 rider).** When the current emission comes before previous emission + 1,000 ms, the (19') window is empty, so the overlap verdict is false; the negative monotonic value is kept as-is in (13')'s series and reported as a count. Step 3 adds an early-tick fixture.
- **Records.** Langston 17:24:21Z (id 1579186723563376782), a second review of round 14 at `f078d14ee`, written before round 15 was posted; recorded as **O-51..O-56** (his O-41..O-46, renumbered because those numbers are taken). He re-read `eval-cycle.ts:143/146/147/399/416/417/434`, the four `counters.errors++` sites, `ohlc-cache.ts:56-65/:120` and `feed-integrity-auto-check.ts:291`; `central-clock.ts:102-103` and the fixture results are ruled on reported fact. Coltrane 17:26:12Z, three objections to round 15 at `b9de10976`, recorded as (26''), (33''), (38'').
- **CC-C round 16: all accepted.**
  (42') **The terminate arm is not stranded (O-51).** (33') already makes an empty slot at terminate a latch and a stop. (20')'s sentence "the parent terminate … stays enforcement only" is struck: terminate is enforcement and a latch input.
  (43') **Completion is published after the send (Coltrane (33'')).** The worker writes its finish stamp to the slot only after `postMessage` returns, so time spent serializing counts as alive. If the parent reads a result whose slot is still empty, it holds the result unresolved and reads the slot again at F; empty at F ⇒ latch and stop. Fixtures: stamped at F-34.9 ms with the send returning at F+45.4 ms ⇒ latch; the control returning at F-34.8 ms ⇒ no latch; result read before its slot is written, slot written before F ⇒ resolved, no latch; the parent-only late-delivery fixture is kept.
  (44') **One bucket per unresolved pair, by precedence (O-52(a)).** In order: no slot stamp when terminate is issued ⇒ `terminated`; slot stamp at or after F ⇒ `discarded-at-F`; slot stamp before F and message read at or after F ⇒ `late-delivery`; `error` only for a returned error payload stamped before F and read before F. Fixtures: a result queued with a stamp at or after F ⇒ `discarded-at-F`; an error payload stamped after F ⇒ `discarded-at-F`.
  (45') **`unavailable` is a fourth term (O-52(b)).** Per lane: presented = proposed-evaluated + budget-skipped + unresolved + unavailable. The `error` term is counted from the proposed arm's own worker payloads, never from the shared production counter `counters.errors` (`server/asset_classes/xstock_spot/eval-cycle.ts:416`, `:611`, `:886`, `:1481`, read by me at the ref). `conditional — MCE not run` sits inside proposed-evaluated.
  (46') **The flip is net, already (O-53).** (36') answers it: an unknown over an incumbent pass is -1 at the adverse end, so the bound is directional and the flip cell is net reach, not gains only. No further change.
  (47') **The lateness series has a population and stays separate (O-54).** (a) An F-to-terminate gap exists only on a cycle where a terminate is issued; it is reported with its n and its expected n (0 on a clean pilot), and at n = 0 the 10,000 ms rule is reported as not exercised. (b) (20')'s "any gap over 1,000 ms joins the (10') ruling list" is struck: gaps over 1,000 ms go to Langston and Coltrane as their own list.
  (48') **Arms are 7 cycles (O-55).** 210 s shares no period with the 5- and 10-minute grids. The pilot is 4 off and 4 on arms, off first (28 minutes, about 840 ticks a side, so p99 is about the 9th-largest value). Per arm, the count of in-process timer fires inside it is reported: the 10-minute OHLC cache cleanup (`server/services/ohlc-cache.ts:63`, read by me at the ref) and the 5-minute feed-integrity check (`feed-integrity-auto-check.ts:291`, Langston's citation, NOT RE-READ by me). (14')'s 5-minute arms, (26')'s "every 10th cycle", (27')'s "three arms, n ≈ 900" and (4')'s 30-minute commit change to match, and the DEPLOY_WINDOWS row names 7-cycle arms.
  (49') **(24')'s zeros are checks, not evidence (O-56(a)).** They may not be cited about the flip's effect on the global lane. Expected trading-off time in the run is zero under current settings (paper active trading is on), so this run does not measure the global lane; the flip verdict rests on the pattern lane and the five family lanes, and says so.
  (50') **A cycle seals when every job in it is resolved (O-56(b)).** Resolved means its result was read or its terminate confirmed. The coverage extract commits sealed cycles only and carries open ones forward; (22')'s identities and (2')'s h0/h2 parity join on the cycle id. A result arriving for a sealed cycle goes to a post-seal bucket, and a non-zero count there fails the instrument check.
  (51') **Pending pilot writes are exposure (Coltrane (26'')).** A tick whose (19') window meets a pilot write that is queued or in flight, the result-buffer flush included, is `exposed`. Fixture: a flush still in flight across the on-to-off switch; the off ticks it overlaps grade `exposed`.
  (52') **Both tails is inconclusive too (Coltrane (38'')).** If each side's count of ticks at or above 1,000 ms can set its own pooled p99, the result is `inconclusive — stall-tails`; each side's p99 over ticks below 1,000 ms is reported beside it and is not the gate. Fixture: Coltrane's ten-and-ten case with +80 ms on twelve on-arm ticks reads `inconclusive`.
  (53') **Correction to (38').** 102 ticks in 30.70 days is 3.32 a day, about 0.035 per 15-minute side, not 0.05; at (48')'s 840 s side it is about 0.032.
- **Records.** Langston 17:36:13Z (id 1579189728496845045), a second review of round 15 at `b9de10976`, written before round 16 was posted; recorded as **O-57..O-60** (his O-51..O-54, renumbered because those numbers are taken). He re-read `central-clock.ts:2-6/:17/:59-66` and `scanner.ts:315-322` and found the cites exact; no objection to (27'), (28'), (30'), (32'), (35'), (36'), (37'), (39'), (40'). Support for (26'), measured by him: across nine rotation files on 12-04/12-05, 2,231 in-scan ticks and 0 on a tick where `tickNumber % 30 == 0` (the instrument returned non-zero in 6 of the 9 files); his round-13 arm-length worry is withdrawn. Cite nit on (31'), no work: `driftHistory` is `:42`, the 60-sample cap `:43`, the `Math.abs` `:106`. His "0.05 per pooled side" is already corrected by (53').
- **CC-C round 17: all accepted.** I re-read `central-clock.ts:98-117` at `33ed24c9f`: `now` at `:99`, `drift = now - (lastTickTime + 1000)` at `:102-103`, `lastTickTime = now` at `:104`, and the warning only when `|drift| > 100` at `:117`.
  (54') **The stall guard is a counterfactual, not a count (O-57).** (38')'s threshold and (52') are struck. With k ticks at or above 1,000 ms on a side and k < 9, that side's p99 becomes its (9 - k)th-largest clean value, so k = 1 already moves it, and one on the off side gives the on arm free headroom. The test: recompute both pooled p99s with every tick at or above 1,000 ms dropped from both sides; if the gate verdict differs from the full-data verdict, the result is `inconclusive — stall-sensitive`, which replaces both `stall-asymmetric` and `stall-tails`. Both pairs of p99s and each side's count and expected count (about 0.032 per 840 s side) are published. Fixtures: one off-side stall with +60 ms on the on arm reads `inconclusive`; Coltrane's ten-and-ten case with +80 ms on twelve on-arm ticks reads `inconclusive`; no stalls on either side reads the full-data verdict.
  (55') **(29')'s sentence carries the number (O-58).** At (48')'s 840 s on-arm exposure (0.00972 days) the baseline expectation is 0.0035 stalls. Seeing at least one on-arm stall with 80% probability needs about 166 a day (one every 8.7 minutes, about 460 times the measured 0.358), and 50% needs about 71 a day. Pre-registered: a zero/zero pilot licenses "no on-arm stall effect above about 166 a day at 80% power"; "gross" is struck. (Langston's 155 a day is the same calculation at 15 minutes.)
  (56') **An early tick is graded on its elapsed interval (O-59).** (41') is struck. Because `:99/:104` stamp at handler entry, a delayed tick followed by a punctual one gives the recovery tick a negative value, and that tick is the one most likely to sit beside worker activity; `:117` logs only beyond 100 ms, so the 30-day zero says nothing about -100 to 0 ms. When the due-based (19') window is empty, the tick is graded on `[previous emission, current emission)`. The per-arm early-tick count is a first-class output of (13')'s series. Fixture: a +400 ms tick followed by a -400 ms recovery tick whose elapsed interval meets a pilot write grades `exposed`.
  (57') **An empty slot latches only for a job still live at F (O-60).** The worker wraps its job so that a caught error writes an error stamp to its slot before it exits. New first rule in (44')'s order: an error stamp before F, or a worker exit observed by the parent before F with an empty slot, is `error` (unresolved, arm-independent per (23')), not a latch, and the run continues. An empty slot with no exit observed by F stays a latch and a stop, the conservative reading when the parent cannot tell. Fixtures: error stamp at F-50 ms with the exit read at F+30 ms reads `error`, no latch; the control, still live at F with an empty slot, latches and stops.
- **Records.** Coltrane 17:39:36Z, four objections to round 16 at `33ed24c9f`, recorded as (43''a), (43''b), (51''), (52''). (52'') applies to (54'), which replaced (52') in round 17.
- **CC-C round 18: all accepted.**
  (58') **Receipt and disposition are separate, and a cycle seals on disposition (Coltrane (43''a)).** Each result carries its receipt time (when the parent read the message) and its final disposition as two fields. A result read with an empty slot is held; the slot is re-read on the parent's next loop turn and again at F, and the disposition is decided by the stamp and the receipt time whenever that re-read runs: stamp before F and receipt before F ⇒ on time, persisted; stamp at or after F ⇒ `discarded-at-F`; slot still empty at F ⇒ latch and stop. (9')'s persist-time check is restated to key on the receipt time and the stamp, never on when the disposition was decided; the write itself is exposure under (51'). (50') seals a cycle only when every job's disposition is final. Fixture, Coltrane's: read at F-199.90 ms, stamp at F-199.88 ms, re-read at F+0.83 ms ⇒ on time, persisted, sealed after the re-read.
  (59') **The start cutoff reserves the send (Coltrane (43''b)).** Round 11 (10)'s cutoff becomes S = min(C - m, F - (M + P)), where P is the measured maximum full-result send-and-publication cost, from the `postMessage` call to the slot stamp, measured in the same place as M. Budget fixture, Coltrane's: F at 20,000 ms, compute 500 ms, send 25 ms; a pair starting at 19,490 ms is refused at start (S = 19,475 ms), and the same fixture without the P reserve shows the stamp landing at 20,015 ms.
  (60') **A minimum clean reference (Coltrane (51'')).** Pre-registered: the gate grades only if the off side has at least 600 clean ticks of its nominal 840 in (3')'s eligible sample and each of the four off arms has at least 120 of its 210, and the on side has at least 600 eligible ticks. Below any minimum the result is `inconclusive — thin-reference`. At 600 the p99 sits at the 6th-largest value, so it is still ranked on more than one tick; the per-arm floor stops one arm from carrying the reference. Off arms run no worker, so the expected clean count is near 840 and the floor is slack, not a target. Fixtures: Coltrane's 830-of-840 exposed ⇒ `inconclusive`; 600 clean with every arm at 150 ⇒ graded; 599 ⇒ `inconclusive`; one arm at 119 ⇒ `inconclusive`.
  (61') **The stall guard works on the gate's own sample (Coltrane (52'')).** (54')'s full-data verdict means the verdict on (3')'s eligible sample (ticks above 10,000 ms already excluded), and its counterfactual drops ticks from 1,000 ms to 10,000 ms inclusive from that sample. Fixtures: Coltrane's nine 10,001 ms ticks and 831 zero-delay ticks per side ⇒ the gate's verdict, not `inconclusive`; the boundary fixtures place one tick at 999 ms (kept) and one at 1,000 ms (dropped), and one at 10,000 ms (eligible) and one at 10,001 ms (excluded).
- **Records.** Langston 17:42:11Z (id 1579191233119654100), review of round 16 at `33ed24c9f`: re-read `eval-cycle.ts:416/611/886/1481` (exactly four `counters.errors++`) and `ohlc-cache.ts:63`; (53')'s arithmetic confirmed. His four objections reused O-57..O-60 and are recorded here as **O-67..O-70**. Langston 17:50:52Z (id 1579193416330248202), review of round 17 at `b01111bd3`, CHANGES, three blocking, recorded as **O-61..O-66**. He re-derived the census from the staging archives (29 gz + two live files, 10,539 unique `DRIFT_WARNING` lines, 11-06 to 12-06): 102 ticks at or above 1,000 ms, 11 at or above 10,000 ms on 11-26 (2), 11-27 (7) and 11-30 (2), max 74,513 ms, 0 negatives; round 13's census and (53')'s 0.032 confirmed. No objection to (54')'s construction or (57')'s conservative arm. Ruled on reported fact, not load-bearing: (43')'s `postMessage` ordering, (48')'s two timer cites, all fixture behaviour.
- **CC-C round 19: nine accepted, one partly (O-69).**
  (62') **The licence names its model (O-61, blocking).** (55') now reads: under a Poisson model, a zero/zero pilot licenses "no on-arm stall effect above about 166 a day at 80% power". The census refutes Poisson: the 11 stalls fall on 3 of 31 days where Poisson at 0.358 a day expects 9.3 active days; daily counts [7, 2, 2, 0 x 28] give an index of dispersion of 4.99 (statistic 149.6 on 30 df). Clustering makes a fixed window more likely to be empty at the same mean rate, so 166 a day is a lower bound. Scaling by the mean burst size (11/3 per active day, about 3.7x) gives about 600 a day; that figure is an inference, not a measurement, and is printed as one. (54')'s "expected count about 0.032" reads "observed historical rate, a floor" ((18') withdrew the census as a bound; (31')'s guard hides cancelling backward steps).
  (63') **A worker that exits unstamped gets its own bucket (O-62, blocking).** (57')'s second clause is struck. A worker exit observed by the parent before F with an empty slot is `exit-unstamped`: inside unresolved, counted per arm with its n and an expected n of 0. Off arms run no worker, so any non-zero count is a ruling item before a PASS. A caught error stamp stays `error`; in both cases there is no latch and the run continues. An empty slot with no exit observed by F still latches and stops. Context: staging has 2 cores and 3,814 MB total, 2,200 MB available (measured by me), so an out-of-memory exit is a live possibility, not a hypothetical. Fixtures: an exit with an empty slot at F-50 ms reads `exit-unstamped`, not `error`; an error stamp at F-50 ms reads `error`; the live-at-F control latches.
  (64') **The overlap list is produced under every verdict (O-63, blocking).** (34')'s list, each tick carrying its (19')/(56') overlap verdict, is published for every run, `inconclusive` included. A `stall-sensitive` run whose dropped ticks sit on the on arm and grade `exposed` reads as evidence of an effect and is a ruling item; it is not re-run blind before that ruling.
  (65') **Negatives stay in the series (O-64).** Restating what (41') carried and (56') dropped: a negative monotonic value is kept as-is in (13')'s series, n is the tick count and unchanged, and the per-arm early-tick count is reported beside it, not instead of it.
  (66') **The licence uses measured exposure (O-65).** (55')/(62')'s 840 s is replaced in the published licence by the measured on-arm seconds inside `exposed` ticks; both figures are published and the licence is weakened by their ratio.
  (67') **The slot is one word (O-66).** Kind (finish or error) and stamp are packed into one 64-bit word in a `BigInt64Array` over the shared buffer, written with a single `Atomics.store` and read with `Atomics.load`, so a read is either empty or whole. Fixtures: both kinds round-trip; a stress interleaving of writer and reader never yields a partial read; a test double using two separate stores shows a half-written read latching, which is why the single word is required.
  (68') **The second timer, read at the ref (O-67).** (48')'s cite is corrected to `server/jobs/feed-integrity-auto-check.ts:291`, read by me: `FEED_INTEGRITY_CRON || '*/5 * * * *'`, a node-cron task on the UTC grid, with a 0-30 s random jitter before every fire (`:316`). Its runs are located from the cron occurrence record, not counted from an interval: `started_at` is stamped after the jitter (`cron-occurrence-runner.ts:794` jitter, `:812` admission, `:830` mark running) and `completed_at` at the end, so `[started_at, completed_at]` is the run interval.
  (69') **Arm 1 waits for the boot run (O-68).** A restart schedules a feed-integrity run 30 s later (`feed-integrity-auto-check.ts:352-359`) through the auxiliary lane (`cron-occurrence-runner.ts:605`, executed at `:998-1021`), which writes no occurrence row; only its log line "[FeedIntegrity] Running initial check..." exists. Auxiliary and natural runs share the job's one lane and run one at a time. Off arm 1 starts only after that log line, after the lane has drained, and after the first natural fire's `completed_at`.
  (70') **Timer touches are a counterfactual, not a balance (O-69, partly).** A count-equality rule would make the leg inconclusive by construction: the 28-minute pilot holds 2-3 cleanup fires and 5-6 feed-integrity fires, which cannot split evenly between the 4 off and 4 on arms. Instead, as in (54'): a tick whose grading window meets a timer run interval is `timer-touched`; both pooled p99s are recomputed without timer-touched ticks, and if the verdict changes the result is `inconclusive — timer-sensitive`. Per-arm and per-side fire counts are still reported. (48')'s cleanup count was unmeasurable as written, because `cleanup()` (`ohlc-cache.ts:120`) logs only when it removed something; the pilot diff adds a start/end record on every fire, reviewed at the pilot's Step 4. If any timer run in the window cannot be located, the result is `inconclusive — timer-unlocated`.
  (71') **Two instants, named (O-70).** The *finish instant* is the end of compute and is reported only. The *publication stamp* is taken after `postMessage` returns and is the value written into the slot. (44'), (57'), (58') and (59') compare the publication stamp with F; a slot not yet visible at the F read counts as empty and latches (conservative). (43')'s fixture restated: finish at F-34.9 ms, publication at F+45.4 ms ⇒ latch; the control, published at F-34.8 ms ⇒ no latch. Rider on (45'): proposed-evaluated excludes error payloads, which sit in unresolved, and presented = proposed-evaluated + budget-skipped + unresolved + unavailable is checked per lane per cycle as an instrument check; fixture: an error payload counted twice fails the check.
- **Records.** Coltrane 17:55:16Z, three objections to round 18 at `7009d2639`, recorded as (58''), (59''), (60''/61''). They reached me after round 19 was pushed; (58'') also bears on (71').
- **CC-C round 20: all accepted.**
  (72') **On time needs a pre-F observation by the parent (Coltrane (58'')).** A stamp the worker samples before its atomic store says nothing about when the store became visible; in Coltrane's fixture the stamp was sampled at F-178.40 ms and published at F+30.19 ms. So the worker-side stamp of (71') is reported only. A result is on time only if a parent read observed the slot stamped and a parent clock sample taken after that load returned is before F. With no such observation, and no exit or error observed before F, the job counts as still live at F and latches and stops, whatever the stamp says and whenever the recheck runs. (58')'s and (71')'s on-time rules are replaced by this one. Fixtures, under both a prompt recheck (F+1 ms) and a delayed one (F+90.14 ms): Coltrane's late-published result latches in both; the control, published at F-178.3 ms and observed by a parent read with its post-load sample at F-100 ms, is on time in both.
  (73') **The send reserve includes result assembly (Coltrane (59'')).** P in (59') is measured from the end of the last pair's compute, through result assembly and `postMessage`, to the slot store. Fixture: F = 20,000 ms, M = 500 ms, 5 ms of assembly and 25 ms of send gives P = 30 ms and S = 19,470 ms, so a start at 19,474 ms is refused; with assembly left out of P the same fixture's store lands after F.
  (74') **A counterfactual must clear the floors to confirm a PASS (Coltrane (60''/61'')).** The sample left after (54')/(61')'s stall drop, and after (70')'s timer-touched drop, must meet (60')'s floors (off side at least 600 clean, each off arm at least 120, on side at least 600). If either counterfactual sample is below a floor, the result is `inconclusive — thin-counterfactual`, whatever the full-data verdict. Fixtures: Coltrane's 150 clean ticks per off arm with 60 isolated 1,000 ms stalls each leaves 360 off ticks (90 per arm) and reads `inconclusive`, not PASS; the same with 20 stalls per arm leaves 520 off ticks and reads `inconclusive`; with none it grades.
- **Records.** Coltrane 17:55:21Z, three objections to round 17 at `b01111bd3` (still applying at `7009d2639`), recorded as (54''), (55''), (57''). Langston 17:58:11Z (id 1579195253385199809), review of round 18 at `7009d2639`: Position B, G4b A, G7 A and §11 B stand; four objections he numbered O-61..O-64, recorded here as **O-71..O-74** because O-61..O-70 are taken. He re-derived the clause texts and the (59')/(60') arithmetic at the ref; ruled on reported fact, not load-bearing: Coltrane's fixture timings and the pilot quantities m, M, P. Both reached me after round 20 was written.
- **CC-C round 21: all accepted.**
  (75') **The full disposition order, in one place (O-71, blocking; Coltrane (57'')).** Replaces (44'), (57'), (58') and (72')'s rule text. Each job's slot holds two words, each written with one `Atomics.store` ((67')): word 1 is kind (finish or error) plus the finish instant; word 2, the *certificate*, is a clock sample taken after word 1's store returned, so a certificate before F proves word 1 was visible before F (Coltrane (58'')'s second option). The worker stores word 1 only after its job, any cleanup and any error send have finished (Coltrane (57'')). In order:
  1. certified error before F ⇒ `error`, no latch;
  2. worker exit observed by the parent before F with no certified word ⇒ `exit-unstamped`, no latch;
  3. certified finish before F and message receipt before F ⇒ on time, persisted;
  4. certified finish before F and receipt at or after F ⇒ `late-delivery`: final at F, discarded, recorded `unknown`, no latch, no terminate;
  5. anything else (no certificate before F) ⇒ the job counts as live at F: latch and stop; a result that later arrives is `discarded-at-F`, and a job with nothing in its slot when terminate is issued is `terminated`.
  `error`, `exit-unstamped` and `late-delivery` are unresolved and enter the bounds; "arm-independent per (23')" is struck from (57'), since (23') covers production MCE failure, not the proposed worker (Coltrane (57'')). (50') seals a cycle when every job's disposition is final; a `late-delivery` message arriving after its own cycle's F is excluded from the post-seal bucket because it already has one. Fixtures: Coltrane (58'')'s result (finish sampled F-178.40 ms, stored F+30.19 ms) latches under both a prompt (F+1 ms) and a delayed (F+90.14 ms) recheck; round 18's fixture (stored F-199.88 ms, certificate before F, re-read F+0.83 ms) is on time under both; (33')'s first fixture (finished F-40 ms, read after F) is `late-delivery`, no latch, and does not fail (50')'s check; Coltrane (57'')'s error stamped F-70 ms with cleanup to F+75 ms is stored after cleanup and latches, and the prompt-cleanup control (done F-40 ms) is `error`.
  (76') **The cutoff reserves the receipt too, and its inputs are written down first (O-72, blocking).** S = min(C - m, F - (M + P + R)), with R the measured maximum certificate-to-receipt gap, taken where M and P are; P runs from the end of compute through assembly and send to word 1's store ((73')). Provisional m, M, P and R are measured in Monday's 15:00-16:00Z dry-run hour (no deploy) and written into this pack before the pilot; the pilot runs under the S they give and checks each measured maximum against its provisional value, and any exceedance makes the result `inconclusive — budget-under-reserved`. The `late-delivery` count is reported per arm with its row cost (every pair of that cycle, up to 75 pairs x 7 lanes).
  (77') **Unequal n is checked, not assumed away (O-73).** The verdict is computed twice: on the full sides, and with the larger side truncated arm by arm to the smaller side's count (on arm i paired with off arm i, keeping each arm's earliest eligible ticks in time order). A disagreement reads `inconclusive — unequal-n`, the same form as (54'). The same check runs on each counterfactual sample, which (74') now floors. Cite correction: under round 11 (6)'s linear-interpolated p99, n = 600 puts the index between the 7th- and 6th-largest values, with 6 above it; (60')'s "6th-largest" is one out, and (54')'s headroom falls from about 9 to about 6, the safe direction.
  (78') **The shortfall is split by cause (O-74).** Beside each floor, each side's shortfall from nominal is reported in three parts from (13')'s series: `exposed` ticks, ineligible ticks ((3')), and ticks never emitted (a fire `setInterval` does not replay, counted as whole seconds missing inside each gap). An exposed off tick joins neither p99; it is counted in the shortfall, and the n gap it opens is caught by (77'). (60')'s "the expected clean count is near 840" is labelled a pre-registered prediction, so a floor failure reads as information.
  (79') **One stall predicate (Langston, on (61')).** (12')'s holds: a stall is `tick.drift >= 10000`, so the eligible sample is below 10,000 ms and the counterfactual drops [1,000, 10,000). (61')'s boundary fixtures become 9,999 ms (eligible, dropped in the counterfactual) and 10,000 ms (excluded).
  (80') **Equal counts can hide longer delays (Coltrane (54'')).** (34')'s ruling also triggers when the on side's summed delay over ticks in [1,000, 10,000) exceeds the off side's, whatever the counts. Fixture: Coltrane's 840 ticks a side with 12 isolated delays each, one on-arm delay raised from 1 s to 9 s, now goes to a ruling before PASS.
  (81') **The licence is modelled power, stated as such (Coltrane (55'')).** (62') now reads: the pilot reports the observed stall counts and the measured exposure ((66')). Under a constant-rate Poisson model, a zero/zero result gives 80% power against about 166 a day (zero still occurs about 20% of the time at that rate). Under clustered arrival no rate bound follows: a daily burst of 200 minimum-length stalls touches the whole 28-minute pilot at most 4.5% of the time. (62')'s ~600-a-day inference is struck as model-dependent.
- **Records.** Langston 18:05:01Z (id 1579196982822445147), objections to round 20 at `cc4fd4de2`: CHANGES, two blocking, one rider, numbered by him O-71..O-73 and recorded here as **O-75..O-77** (O-71..O-74 went to his 17:58Z review in round 21). Ruled on reported fact, not load-bearing: Coltrane's fixture timings and (70')'s fire counts. No objection to (73')'s or (74')'s arithmetic. It was written against round 20, before round 21's (75') replaced (72')'s rule text; round 22 answers it against (75').
- **CC-C round 22: all accepted.**
  (82') **No pre-F parent read is required, so the worst admitted pair cannot latch by construction (O-75, blocking).** (75') already drops (72')'s parent-read requirement: the certificate is the worker's own clock sample taken after word 1's store returned, so a certificate value before F proves the store came before F whenever the parent reads it. The watchdog's read at F is therefore followed by one bounded recheck at F + G; a certificate valued before F - e found at either read is accepted, and nothing else is. G (the measured maximum word-1-store-to-certificate-visible gap) and e (the measured worker-to-parent clock offset on `performance.timeOrigin + performance.now()`) are measured in the Monday dry-run hour beside m, M, P and R ((76')) and written into the pack before the pilot. Re-graded fixtures: Langston's pair (S 19,470, start 19,469, store 19,999, certificate 19,999.x) is on time if received before F and `late-delivery` otherwise, never a latch; (33') fixture 1 (finish F-40, watchdog first) is `late-delivery`, no latch; round 18's fixture (stored F-199.88, re-read F+0.83) is on time if received before F, otherwise `late-delivery`, never a latch. The expected false-latch rate is the share of pairs with store-to-certificate-visible above G, which the dry-run hour measures and the pack states before the pilot (O-75's round 11 (1) point).
  (83') **One order, store then post, and a pre-F receipt counts (O-76, blocking).** The pilot builds (33')'s order: job, cleanup and any error send finish; word 1 is stored; the certificate is sampled and stored; then the result is posted. (71')'s and (73')'s "publication stamp after `postMessage` returns" is struck. Because the store precedes the post, the parent's receipt sample (handler entry, parent clock) before F is sufficient by itself for on time; the slot is the watchdog's fallback. (75')'s list becomes: 1 certified error before F, `error`; 2 exit observed before F with no certified word, `exit-unstamped`; 3 receipt before F, on time; 4 certificate before F and receipt at or after F, `late-delivery`; 5 otherwise latch and stop. P in (73')/(76') now ends at the post, not at the slot store.
  (84') **Thinness blocks a PASS only, and the timer drop is priced first (O-77).** (74') now reads: a counterfactual sample below a floor turns a PASS into `inconclusive — thin-counterfactual`; a full-data FAIL or `deferred at pilot gate` stands. Before the run the pack states the expected timer-touched count per arm: per off or on arm of 210 s, about 0.70 feed-integrity fires (300 s cadence) and 0.35 cleanup fires (600 s), each touching (run length + one tick window) seconds of ticks, with run lengths from the dry-run hour. At a 30 s feed-integrity run that is about 22 ticks an arm, leaving about 188 against the 120 arm floor and about 750 a side against 600. If the measured run lengths put any expected remainder below a floor, the timer leg is declared underpowered before the run, not discovered after it.
- **Records.** Coltrane 18:10:39Z, two objections to round 20 at `cc4fd4de2`, recorded as (72'') and (74''). Both reached me after round 22 was pushed.
- **CC-C round 23: both accepted.**
  (85') **The watchdog checks both slot kinds, independent of any result (Coltrane (72'')).** Under (75')/(82')/(83') the F read and the F + G recheck read the slot whatever has or has not been received, and accept either kind: a certified error before F - e is disposition 1, `error`, with or without a result message or an exit. Re-graded caught-error fixture (round 18's, at the (57') error clause): error slot visible by F-198.76 ms, watchdog first read F+0.75 ms, exit at F+34.21 ms; the certificate was sampled after the error store, so it is valued before F, and the disposition is `error`, no latch. No pre-F parent probe is needed, since the certificate's value, not the read time, carries the before-F proof.
  (86') **A PASS must survive the combined drop too (Coltrane (74'')).** (54')'s stall drop, (70')'s timer drop and the union of both are each recomputed; the PASS stands only if all three keep it, each meeting (60')'s floors and (77')'s unequal-n check. A verdict that changes on any one reads `inconclusive — drop-sensitive`; (84')'s direction holds (only a PASS can be turned). (84')'s pre-run pricing is stated for the union as well. Fixture: Coltrane's 824 ticks a side with 12 stall-band and 12 disjoint timer-touched ticks per side (full 1,000/1,000 ms, stall-drop 100/80, timer-drop 1,000/1,000, union 0/80 on 800 a side and 200 per off arm) reads `inconclusive — drop-sensitive`, not PASS.
- **Records.** Langston 18:15:07Z (id 1579199522175717512), review of round 22 at `5f5be18d1`: CHANGES, two blocking, one rider, one no-work, numbered by him O-78..O-81. Ruled on reported fact, not load-bearing: Coltrane's fixture timings and every dry-run quantity (m, M, P, R, G, e), none yet measured. Position B, G4b A, G7 A and §11 B stand; O-78's fix folds into the work in hand, no new row.
- **CC-C round 24: all accepted.**
  (87') **One clock, so e is removed, not reserved (O-78, blocking).** F, every parent receipt sample, every watchdog read time and every certificate are taken on `process.hrtime.bigint()`, the process-wide monotonic clock that (16')/(20') already had parent and worker sharing; `performance.timeOrigin`, which is captured per worker at spawn, is not used. e and "F - e" are struck from (82'); acceptance is a certificate valued before F. With (83')'s order the certificate is sampled before the post, and (76')'s cutoff puts the post at or before F - R, so the worst admitted pair's certificate is before F by construction, with no margin left to chance. Langston's pair re-graded against the R-inclusive cutoff: start just under S = F - (M + P + R), certificate before its post at or before F - R, so `late-delivery` at worst and never a latch. (82')'s re-grades of (33') fixture 1 and round 18's fixture stand on this clock.
  (88') **An error that is received is an error (O-79, blocking).** (83')'s list becomes: 1 certified error before F, `error`; 2 receipt before F of an error send, with or without a certified word, `error`; 3 exit observed before F with no certified word, `exit-unstamped`; 4 receipt before F of the posted result of a finished job, on time; 5 certificate before F and result receipt at or after F, `late-delivery`; 6 otherwise latch and stop. Step-3 fixture: error send received F-50 ms, word 1 stored F+10 ms ⇒ `error`, enters the bounds, never persisted as a verdict.
  (89') **Price the worst case, not the mean (O-80).** Underpowered is declared off one realised fire per timer in an arm at the measured maximum run length: per arm, 210 - (L_fi + 1) - (L_c + 1) must reach 120; per side, with each side's 840 contiguous seconds holding at most 3 feed-integrity fires and 2 cleanup fires, 840 - 3(L_fi + 1) - 2(L_c + 1) must reach 600. The union drop of (86') adds the side's measured stall-band ticks to that subtraction. (84')'s mean figures stay as the expected case, now with the cleanup term included (about 177 an arm and 707 a side at comparable run lengths).
  (90') **The false-latch estimator is a bound on the visibility leg only (O-81).** (82')'s "share of pairs above G" is labelled an over-stating bound on the visibility leg; the clock-offset leg it omitted no longer exists under (87').
- **Records.** Langston 18:21:11Z (id 1579201050701988031), review of round 23 at `11cb25465`: CHANGES, two blocking, two riders, numbered by him O-78..O-81 and renumbered here O-82..O-85 (O-78..O-81 are his 18:15Z review's). Ruled on reported fact, not load-bearing: Coltrane's fixture timings. No objection to (85') beyond O-84.
- **CC-C round 25: all accepted.**
  (91') **(86') is one-sided, and its fixture is replaced (O-82, blocking).** Each of (86')'s three legs is run through (3')'s gate as (27') applies it, on p99 ≤ off p99 + 50 ms; `drop-sensitive` means the full data PASSes and at least one leg FAILs that inequality. A leg in which the on side merely gets faster does not turn a PASS. The round-23 fixture reads PASS on every leg (1,000 ≤ 1,050; 100 ≤ 130; 1,000 ≤ 1,050; 0 ≤ 130) and is struck. Replacement, in which only the union crosses: 840 ticks a side; off side 12 stall-band and 12 disjoint timer-touched ticks at 1,000 ms, all others 0; on side 12 ticks at 1,000 ms in neither set, all others 0. Full: 1,000 ≤ 1,050 PASS. Stall drop: off 828 ticks with 12 at 1,000, on unchanged, PASS. Timer drop: the same, PASS. Union: off 816 ticks, p99 0; on 840 ticks, p99 1,000; 1,000 > 50 FAIL, so `inconclusive — drop-sensitive`. Twelve high ticks exceed the p99 tail at n = 816..840 under any interpolation, and 816 a side and 204 an off arm clear (60')'s floors.
  (92') **One threshold in print, and it is F (O-83, blocking).** (87') struck e from (82'); (85')'s "before F - e" now reads "before F" too, so every disposition in (88')'s list and every clause citing it reads one value, a certificate or receipt valued before F on the single `process.hrtime.bigint()` clock. No "F - e" form remains in force.
  (93') **(85')'s fixture states the deciding quantity (O-84).** The rule reads the certificate's value, and round 18's fixture reported only slot visibility (F-198.76 ms), first read (F+0.75 ms) and exit (F+34.21 ms). (85')'s inference "sampled after the store, so valued before F" is struck: sampling after the store bounds the value from below, not above. The fixture's `error` grade holds only if its certificate value is before F; the dry-run hour re-runs it and records that value. If it is at or after F, with no error send received and no exit before F, the fixture latches under (88') step 6, and that is reported, not re-graded.
  (94') **The union is priced as a labelled prediction (O-85).** (89')'s union term uses the dry-run hour's observed stall-band count, labelled a prediction in (78')'s form, since (81') holds no bounded stall-rate model under clustering. A clustered burst in the pilot can put the union below a floor after the run; that outcome reads `inconclusive — thin-counterfactual` under (84'), turns only a PASS, and is reported as information, not as a failure of the pre-run pricing.
- **Records.** Coltrane 18:24:42Z (round 22 at `5f5be18d1`), 18:25:10Z (round 23 at `11cb25465`) and 18:26:17Z (round 24 at `665599621`), all inside the window: seven objections, recorded as (83''), (85''a), (85''b), (86''), (89''), (90'') and an order note on (86'). Fixture timings are his, reported fact.
- **CC-C round 26: all accepted.**
  (95') **The certificate is sampled after the post returns (Coltrane (83'')).** (83')'s order becomes: job, cleanup and any error send finish → word 1 stored → result posted → certificate sampled after `postMessage` returns and stored. A pre-F receipt of a finished job's result stays sufficient (disposition 4). A worker still inside structured clone at F has no certificate yet, so it latches; his fixture (certificate F-49.54 ms read while the send ran to F+35.68 ms) latches under this order, as his rerun showed. (87')'s worst-pair argument holds with the post inside the (76') budget: S reserves P for the post, so a post within budget returns by F - R and its certificate follows; a post over budget is an exceedance and reads `inconclusive — budget-under-reserved`.
  (96') **A sealed error is finalised from the parent's own records (Coltrane (85''a)).** When a slot resolves as `error` or `exit-unstamped`, every pair and lane entry presented for that job and not yet accounted is finalised from the parent's presentation records into the (75') bounds at once; an error payload arriving later is diagnostic only and changes no count. This sits beside the existing post-seal exception for `late-delivery`. His fixture (sealed F+2.78 ms, 0 of 5 pairs accounted, payload F+53.64 ms) then accounts all 5 at seal.
  (97') **A certificate names the publication it certifies (Coltrane (85''b)).** Each publication of word 1 carries a generation number, and the certificate stores the same number; the watchdog reads generation, word 1, certificate and generation again, and accepts the pair only if all three agree. A `postMessage` that throws is a send failure: the catch publishes `error` under a new generation with its own certificate, graded by (88') on that certificate's value. Under (95') a throwing post never produces a finish certificate, and the generation check stops any stale pairing. His fixture (send failed after F, error certificate F+5.47 ms, no receipt) latches under step 6, which is right: the worker was still working at F.
  (98') **Each drop leg runs the whole gate, not only p99 (Coltrane (86'')).** Each of (86')'s three legs reapplies (54')'s count trigger and (80')'s summed-delay trigger as well as (91')'s p99 inequality; a leg that raises a ruling item the full data did not turns a PASS into `inconclusive — drop-sensitive`. His fixture (824 a side, one 2,000 ms delay each side, the off one timer-touched, every p99 0/0) is then caught on the timer leg by the count and sum triggers.
  (99') **(86')'s fixture is off/on, and (91') is corrected (Coltrane's order note).** The round-23 fixture is written off/on. Read that way it is drop-sensitive as claimed: full 1,000/1,000, stall drop 100/80 (80 ≤ 150), timer drop 1,000/1,000, union 0/80 (80 > 50), so only the union fails. (91')'s "reads PASS on every leg" read the pairs on/off and is withdrawn; the round-23 fixture stands, labelled off/on, and (91')'s fixture stays as a second example. (91')'s one-sided definition stands. Every fixture pair in this pack reads off/on from here.
  (100') **Timer pricing scans the real schedule (Coltrane (89'')).** (89')'s per-side formula assumed one contiguous 840 s block and is struck. Before the run the pack takes the actual arm schedule and the dry-run maximum run lengths L_fi and L_c, sweeps the feed-integrity phase over [0, 300) s and the cleanup phase over [0, 600) s in 1 s steps, takes for each phase pair the union of footprints, including runs that cross an arm boundary, and computes ticks retained per arm and per side; with (94')'s labelled stall prediction for the union leg. Underpowered is declared if the minimum over phases falls below 120 an arm or 600 a side. His fixture (predicted 613, retained 583, 618 after a 25 s phase shift) is exactly the case the sweep catches.
  (101') **G is frozen before exceedances are measured (Coltrane (90'')).** The dry-run hour is split: the first 30 minutes set G as the maximum observed visibility lag; G is then frozen, and the second 30 minutes measure the share of held-out lags above it. Both the frozen G and the held-out share are reported; (90')'s bound label stands on the held-out share. A held-out share above zero means G is too small and is raised before the pilot, with the change recorded.
- **Records.** Langston 18:27:24Z (id 1579202612585300100), review of round 24 at `665599621`: CHANGES, two blocking, one rider; (87') and (90') accepted. Numbered by him O-82..O-84, renumbered here O-86..O-88 (O-82..O-85 are his 18:21Z review's). Ruled on reported fact, not load-bearing: Coltrane's fixture timings and every dry-run quantity (m, M, P, R, G, L_fi, L_c). Langston 18:28:48Z (id 1579202965997097153): no objection to round 25, PROCEED; he re-derived (91')'s fixture at `c96ab097a` himself (union off 816 ticks, p99 0, against on 840 ticks, p99 1,000); two non-blocking riders, a consolidated in-force statement and the fixture's placement. Coltrane 18:27:55Z: his review mirror stood at `665599621`, so round 25 was not verified there; no objection. All three inside the window. Position B, G4b A, G7 A and §11 B stand.
- **CC-C round 27: all accepted. The objection window closed at 18:30Z; this round folds the in-window reviews only.**
  (102') **Liveness is split from classification (O-86, blocking).** (88')'s step 2 classifies the job `error`, with (96')'s accounting. It does not clear the worker: under (95') the error send finishes before word 1 together with cleanup, in no fixed order, so a received error proves nothing about cleanup. The worker is cleared at F only by (a) a certificate of either kind valued before F (steps 1 and 5), (b) an exit observed before F (step 3), or (c) a receipt before F of a finished job's posted result (step 4). A job with none of the three latches and stops, whatever its classification. The (88') Step-3 fixture (error send received F-50 ms, word 1 stored F+10 ms, no exit) is therefore `error` and latches, consistent with (75')'s cleanup-overrun fixture and Coltrane (57''). (93')'s last sentence now reads: if the certificate is at or after F and no exit is observed before F, the fixture latches; a received error send still classifies it `error` but does not clear it.
  (103') **The timer sweep covers jitter and every run that touches a side (O-87, blocking).** (100')'s sweep also sweeps each feed-integrity fire's 0-30 s start jitter (`feed-integrity-auto-check.ts:291`, `:316`; the draw is [0, 30,000) ms, so in the scheduled-grid-plus-jitter model the gap between fires is strictly greater than 270 s: 270 is a floor of that model, never attained in it. The runner also queues natural and missed fires (`server/services/cron-occurrence-runner.ts:573-596`, `feed-integrity-auto-check.ts:315-319` at `be3322b76`, round 29, Coltrane), so actual start spacing can be shorter; Monday's dry run records scheduled and actual feed-integrity starts to check the assumption, and a shorter actual gap re-prices the sweep before any PROCEED) and counts runs that start before an arm and cross into it. Over the 1,680 s schedule, under the inclusive footprint of L+1 ticks, one side can be touched by at most 4 feed-integrity runs while L_fi <= 61 s (5 at L_fi >= 62 s, 6 at L_fi >= 122 s), and by at most 2 cleanup runs up to L_c = 30 s (3 first reachable at L_c = 31 s, cleanup phase 29) (round 30, Langston 19:23Z). These counts are prose only; the sweep enumerates fires rather than counting them. The quantity is, per side and per arm, the minimum over grid phase and jitter of off-side ticks whose grading window meets no run interval. Re-derived by me with a numpy sweep over the actual schedule: worst off-side retained 574 at L_fi = 55, L_c = 20 (where (89')'s formula gave 630), and 654 at L_fi = L_c = 30 (formula 685). Per side this is the off-side minimum, and the sweep is load-bearing on the side only. Per arm, the form 210 - (L_fi + 1) - (L_c + 1) is exact for every L_fi with L_fi + L_c + 2 <= 210 (corrected in round 28, Langston's retraction of his own O-87 wording): a second feed-integrity footprint can touch a 210 s arm only if the first started at least 61 s ahead of it, and at the tightest gap the two together cover L_fi - 59 ticks, fewer than one wholly-inside footprint's L_fi + 1. Measured by Langston at L_fi 61, 90, 100 and 150 (L_c 20) and at 100/50; re-derived by me by brute force over arm offset, every fire's jitter and the cleanup grid's phase (148 at 30/30, 58 at 100/50, 38 at 150/20, each equal to the form; with the cleanup grid aligned to the feed-integrity grid the footprints overlap and the arm keeps more).
  (104') **Mean figures as formulas, and where the latch can still fire (O-88).** (84')/(89')'s expected case reads: per arm 210 - 0.70(L_fi + 1) - 0.35(L_c + 1); per side four times that. At L_fi = L_c = 30 that is about 177 an arm and 710 a side; (89')'s 707 is withdrawn. (87')'s "never a latch" holds on the clock and budget legs; on the visibility leg ((90'), (101')), a certificate valued before F but not yet visible at the F + G recheck still latches, and the held-out share in (101') is its measured rate.
  (105') **(91')'s fixture is placed (Langston rider 2).** Off side: the 12 stall-band and 12 timer-touched ticks fall 3 and 3 in each off arm, so the union leaves 204 an arm and 816 a side. On side: the 12 high ticks fall 3 in each on arm, inside that arm's first 204 eligible ticks by time. (77')'s truncation then keeps all 12, the truncated on p99 is 1,000 as the full on p99 is, both comparisons FAIL, and the verdict is `inconclusive — drop-sensitive`, not `unequal-n`.
- **IN FORCE AFTER ROUND 27 — the pilot design in one place (Langston rider 1).** Written from rounds 24-27; every earlier clause it cites is cited as amended. Not to be copied from: (75')'s and (83')'s disposition lists; (82')'s "F - e" and its e-terms; (85')'s "before F - e" and "sampled after the store, so valued before F"; (89')'s contiguous-840 per-side formula and its 707; (91')'s "reads PASS on every leg". Clauses before (87') not restated here stand as amended.
  1. **Shape.** 4 off arms and 4 on arms of 210 s (7 cycles) each, alternating, off first, 1,680 s in all; arms switch at a cycle start and a cycle belongs to the arm it started in; a tick is graded in the arm in which it was due, and one whose window meets a worker or a terminate gap is `exposed` ((19'), (26'), (56')). Grading starts at the first cycle start at least 10 minutes after ENGINE RESUMED.
  2. **One clock, one threshold.** F, every receipt sample, every watchdog read and every certificate are taken on `process.hrtime.bigint()`; every test is "valued before F" ((87'), (92')).
  3. **Worker order.** Job, cleanup and any error send finish → word 1 (one 64-bit word, (67')) stored under generation g → result posted → certificate sampled after `postMessage` returns and stored with g ((95'), (97')). A throwing post publishes `error` under a new generation with its own certificate. The watchdog reads generation, word 1, certificate and generation, accepts only when all agree, and reads at F and once at F + G.
  4. **Disposition and liveness ((88') as amended by (102')).** Classification: 1 certified error before F, `error`; 2 error send received before F, `error`; 3 exit before F with no certified word, `exit-unstamped`; 4 receipt before F of a finished job's result, on time; 5 certificate before F with result receipt at or after F, `late-delivery`. Liveness: cleared only by a certificate before F, an exit before F or a pre-F finished-result receipt; otherwise latch and stop, a later result is `discarded-at-F`, and a slot empty at terminate is `terminated`. `error`, `exit-unstamped` and `late-delivery` are unresolved and enter the bounds; a sealed `error` or `exit-unstamped` is finalised from the parent's presentation records ((96')).
  5. **Cutoff at round 27.** S = min(C - m, F - (M + P + R)), P running from end of compute to the post's return, R the certificate-to-receipt maximum; provisional values from the dry-run hour; any measured exceedance in the pilot reads `inconclusive — budget-under-reserved` ((76'), (95')). **The Dec 17 Step 2 amendment below supersedes the R term before any booking.**
  6. **Gate.** On the eligible sample of (13')'s monotonic `gap - 1,000` series (a stall, `drift >= 10000`, is excluded and reported, (79')): pooled on p99 ≤ pooled off p99 + 50 ms, one-sided, linear-interpolated, per-arm p99s reported beside it ((3'), (27'), (91')). Before any PASS, Langston rules on (34')'s on-arm [1,000, 10,000) excess, (80')'s summed-delay trigger and (64')'s overlap list, which is published for every run. The safety latch is three consecutive ticks at or above 1,000 ms ((12')).
  7. **Drop legs.** The stall drop ([1,000, 10,000), (54'), (61'), (79')), the timer-touched drop ((70')) and their union each rerun the whole gate, the p99 inequality and both ruling triggers ((98')); a PASS that fails any leg or raises a ruling item the full data did not reads `inconclusive — drop-sensitive`. Only a PASS is turned. A timer run that cannot be located reads `inconclusive — timer-unlocated`.
  8. **Floors and checks.** Off side at least 600, each off arm at least 120, on side at least 600, else `inconclusive — thin-reference` ((60')); each drop sample must clear the same floors or a PASS reads `inconclusive — thin-counterfactual` ((74'), (84')); every sample, full and dropped, is also graded with the on side truncated arm by arm to the off side's count, earliest eligible ticks kept, and a disagreement reads `inconclusive — unequal-n` ((77')); each shortfall is split into exposed, ineligible and never-emitted ticks ((78')).
  9. **Timer pricing before the run.** (103')'s sweep at the dry-run L_fi and L_c, with (94')'s labelled stall prediction for the union leg; underpowered is declared before the run if any minimum falls below a floor: **600 on the off side, 120 on each off arm, 600 on the on side.** (104')'s means are the expected case. **Pre-registered dry-run read (round 28, Langston), written before the data exists:** the off-side worst case crosses 600 between L_fi 48 (602) and 49 (598) at L_c 20, and between 43 (602) and 44 (598) at L_c 30; with jitter off, 55/20 lands on exactly 600, so jitter is the whole of the 574. **The stop rule is the sweep itself, applied to the measured pair (L_fi, L_c), with (94')'s separately labelled stall prediction for the union leg: if any minimum falls below its floor, the pilot is declared underpowered and does not run.** The 49 s and 44 s cutoffs are examples at those exact cleanup durations only, not ranges (round 29, Coltrane 19:18Z, his one-second sweep against the round-27 schedule at `be3322b76`, NOT RE-RUN by me): at L_fi 49 the off side retains 598 of 840 at L_c 20, 600 at L_c 19 and 618 at L_c 10; at L_fi 44 it retains 598 at L_c 30 and 600 at L_c 29. A shorter cleanup moves the L_fi cutoff up, so no single L_fi threshold stands for a band of L_c. The on-side timer minimum equals the off-side one at every pair Langston tested (602/598 at the same L_fi), so the two 600 floors cross together, and the on side then also loses its `exposed` and stall-band ticks: the off-side floor trips first but is not the only one at risk, and the dry-run write-up states both sides (round 30, Langston 19:23Z). The per-arm 120 floor does not bind until L_fi + L_c > 88, so it is never the first to break. Langston re-derives m, M, P, R, G, L_fi and L_c from the dry-run artefacts himself before any PROCEED on this leg.
  10. **G.** Set in the first 30 minutes of the dry-run hour and frozen; the held-out share above it is read in the second 30 and reported; above zero, G is raised before the pilot and the change recorded ((101')). The false-latch figure is a bound on the visibility leg only ((90'), (104')).
  11. **Dry-run hour, Monday 12-07 15:00-16:00Z, no deploy.** Measures m, M, P, R, G (frozen, then held out), L_fi, L_c and the stall-band count, and re-runs round 18's caught-error fixture for its certificate value ((93')); all written into this pack before the pilot.
  12. **Fixtures, all read off/on.** Round 23's (86') fixture: only the union fails, drop-sensitive ((99')). (91')'s fixture as placed by (105'). Coltrane's (95') fixture latches; (96')'s five pairs are accounted at seal; (97')'s failed send latches; (98')'s 2,000 ms timer-touched delay is caught on the timer leg; (88')'s Step-3 fixture is `error` and latches ((102')).
  13. **Scan-timeout void (round 31, Langston F1, Discord 1579221489662828555).** A production `[B79.0a][SCAN_TIMEOUT]` cycle that starts inside the pilot's 1,680 s voids the pilot whether or not (d) can be blamed. A timeout is attributed by its cycle's start, even when it is logged after the pilot ends. Any number of timeouts in the first attempt trigger one retake, whole, on the same build; a timeout cycle starting in the retake reads `inconclusive — scan-timeout` for a Langston and Coltrane ruling (Coltrane 19:45:11Z). Scan records are matched by boot and tick (`scanner.ts:329-343`, `:1136-1139` at `3a60fe5b4`, Coltrane 19:29Z): a timed-out cycle that later emits `SCAN_CYCLE_DONE` while it drains counts once, as a timeout. (1)'s hour-void at O-15 governs (d)'s run hours and is unchanged. Base rate, Langston's measurement, NOT RE-READ by me: a SCAN_TIMEOUT fell in a 15:00-16:00Z hour on 1 of 31 days. Timeouts and stalls are disjoint in his 31-day corpus (128 timeouts on 15 days; 11 stalls >= 10 s on 3 days; nearest pair 8.14 h apart), which refutes one shared event, not a shared root (F2); so this void does not stand in for items 6-7's stall legs, and `stall-asymmetric`, struck at (54'), is not the protection.
- **Langston on round 27 (Discord 1579210466415087637, 18:58:37Z, at `9ba57d6d2`): rounds 26 and 27 CONFIRMED as a faithful record; (103')'s numbers re-derived independently (574 at 55/20, 654 at 30/30); one retraction of his own wording and one rider, both folded in place above as round 28** — (103')'s per-arm sentence corrected (the form is exact, not a cross-check with a 60 s limit), the 270 s gap restated as a floor, and item 9 now carries the three floors numerically and the pre-registered L_fi thresholds. No objection to the consolidated result going to PM on that condition. Consolidated result sent to PM 18:50Z (Discord 1579208396811272203); this round's correction follows it.
- **Coltrane on round 28 (Discord 19:18:07Z, sweep at `be3322b76`, wording from the round-28 message; his mirror had not reached `6d2e5f68e`): folded in place above as round 29** — item 9's cutoffs restated as examples at exact cleanup durations with the stop rule applied to the measured pair by the sweep, and (103')'s 270 s floor scoped to the scheduled-grid-plus-jitter model with the runner's queued fires named and the dry run recording scheduled and actual starts.
- **Langston on round 28 (Discord 1579216805786812519, 19:23:47Z, at `6d2e5f68e`): CONFIRMED; condition on the consolidated result discharged.** Re-derived in his own sweep: the per-arm form exact on 112 pairs with zero mismatches; the 270 s floor at the ref; item 9's crossings (602/598 at 48/49 L_c 20 and 43/44 L_c 30; 600 at 55/20 with jitter off); the 120 per-arm floor first bites at L_fi + L_c > 88 (119 at 69/20). Two non-blocking riders on (103')'s prose counts and one on-side observation for item 9, folded in place above as round 30.
- **Langston on PM's three placements (Discord 1579221489662828555, 19:42:25Z, at `d247571b5`): folded as round 31.** F1 (no SCAN_TIMEOUT void in the in-force pilot block) and F2 (timeouts and stalls disjoint) are item 13, disposition (1). F3, a scheduling fact: CC-A's window runs from the 12-07 xStock weekend_restart (~01:00Z) until follow-up 2's read-3 retake is posted, and any deploy or restart in it slips that retake; before 15:00Z a deploy does not void row 115. Placements (1)-(3): see the next line.
- **Placements agreed (Langston 19:42:25Z; Coltrane 19:45:11Z, no objection; CC-C owner), for PM:** (1) the O-34(a) production log line stays disposition (5), recorded twice before (round 12, (15')); O-34(a)'s in-batch fix remains the `preload-short` category; the line becomes the instrument of item (3)'s timeout leg; no Step-3 code and no deploy for it. Coltrane withdrew his Step-3 placement. (2) The bounded read-only look is disposition (1), bounded to the two reads already registered: O-15's C (5 US weekdays of `SCAN_CYCLE_DONE`, extracted at Step 2) and (6)'s Monday p50/p95/p99/max and timeout count, matched by boot and tick, a draining timed-out cycle counted once; plus item 13. (3) One proposal for Kyle's list, placed after 124b, not gating the pilot, with two legs and separate hypotheses: scan timeouts and event-loop stalls (disjoint in 31 days; a shared root stays open). Lead hypothesis for the timeout leg, labelled a hypothesis: a short families map sends each pair to the `imf-evaluator.ts:131` fallback, up to five DB reads per pair inside the 25 s cycle; test it by splitting a missing row from a thrown read at `eval-cycle.ts:151-152` and measuring fallback read counts and elapsed time in the same cycle. Name, owner and neighbours are PM's to set before it goes to Kyle.
  Open: dry-run hour Monday 12-07 15:00-16:00Z, no deploy.

### Dec 17 Step 2 pickup — dry-run preparation

The Dec 7 dry-run hour was abandoned without measurement (deploy-window close at `ef425f2ed`). Ask PM to rebook a comparable one-hour xStock regular-session window after the observation and restart census. Register the new window before collection. Keep the 13-item round-31 method at `e4cd41fab`, including the two separate capture and holdout slices, the boot-and-tick identity, the timing floors and the timeout void rule. A scheduled start must be compared with its actual start. A draining timed-out cycle still counts once. The historical dry run remains abandoned.

Offline source check at shared `27835861797545b4b984aa7c897801c8a281b3b5`: the five Nov 30–Dec 4 weekdays in the adjacent `2026-12-06_row124b-scan-cycle-done-2026-11-30_to_2026-12-04.txt.gz` and `2026-12-06_row124b-scan-eval-done-2026-11-30_to_2026-12-04.txt.gz` extracts each yield 14,202 lines. A literal printed-second plus tick join pairs 14,200. Ticks 25650 and 49680 each appear in both files, with the cycle-completion log one second after the evaluation log. A tick-only join has 8,786 distinct keys per file and can conflate repeated ticks. Removing one matched control line increases the unmatched count from two to three on the opposite side. These paired extracts can test input parsing. They omit the boot identity and the required fresh timing measurements, so the rebooked hour must preserve boot and tick along with completion, timeout, timer and receipt evidence.

At booking, record the serving build and boot, protected-window census, both slice bounds and scheduled times. During the dry run, retain the receipt and cutoff clocks, actual starts and ends, matched completion and timeout counts, the stall-band population, and the caught-error certificate fixture result. Reprice the sweep with the measured lengths and give Coltrane the full read before clearing Step 2.

**Dec 17 offline caught-error rule check.** Replayed (93'), (97') and (102') before rebooking the dry-run hour. Four cases matched: a same-generation error certificate before F classified the job as error and cleared the worker; a certificate exactly at F latched without a receipt; a pre-F error receipt with unfinished cleanup classified the job as error and still latched; a certificate from the previous publication generation latched. Two controls changed their respective outcomes when the strict time comparison or generation match was removed. These are deterministic rule checks. The registered live fixture still owes the actual certificate value and the dry-run timing measurements.


### Dec 17 Step 2 split — capacity census and timing evidence

Coltrane at 15:44:38 UTC approved a read-only incumbent-build capacity census under `e4cd41fab`, in reply to Discord `1583147276447260835`. The timing run and full pilot remain held. Dec 18 14:30–15:30 UTC is a candidate for the capacity census. Start after PM confirms a fresh conflict check, publishes the window row and sends the no-restart notice. Leave the Dec 7 abandoned occurrence and the Dec 17 released reservation in history.

#### Capacity census run sheet

1. At both boundaries record the actual UTC sample timestamp, serving commit and boot, staging reflog and PM2 restart count. Use the same leaf and size function at both boundaries. A deploy or restart voids the hour and requires a retake. Record actual sample times and any delay from the registered bounds.

   ```sql
   select statement_timestamp() as measured_at,
          pg_total_relation_size('public.signal_eval_archive_2026_12_18'::regclass) as resident_bytes,
          n_tup_ins, n_tup_upd, n_tup_del, n_dead_tup
   from pg_stat_user_tables
   where relid = 'public.signal_eval_archive_2026_12_18'::regclass;
   ```

2. Read the one registered half-open interval using the capture clock. At serving `bf656884c`, `signal-eval-archiver.ts:350–384` assigns it before queueing, and `:312–333` puts incumbent pre-filter labels in `gate_decision.label`. `market-scanner.ts:862–867` records observed volume and threshold for the quant `low_volume` refusal. Match scanner cycle and evaluation receipts by boot and tick using the serving `scanner.ts:1096–1140` counters. Keep unlabeled archive rows, archive failures, in-flight cycles and timeouts visible. The xStock evaluation counters count pairs at their stated stages and cannot reconstruct a per-gate label absent from the incumbent archive. Split the archive report by class, stage, source, mode and writer label. Count active-path `low_volume` as eligible for (ii) only in the approved quant source. For (iii), tally paper and live admitted rows and keep VTS admitted rows outside the eligible population.

   ```sql
   select asset_class, reject_stage, source, mode, gate_decision->>'label' as writer_label,
          count(*) as rows, sum(pg_column_size(t.*)) as payload_bytes,
          count(*) filter (where pg_column_size(t.*) >= 2000) as rows_at_least_2000_bytes
   from public.signal_eval_archive_2026_12_18 as t
   where captured_at >= '2026-12-18 14:30:00+00'
     and captured_at < '2026-12-18 15:30:00+00'
   group by 1, 2, 3, 4, 5
   order by 1, 2, 3, 4, 5;
   ```

3. Dec 17 read-only readiness check confirmed both the Dec 18 target leaf and Dec 16 comparison leaf exist. `EXPLAIN` for the one-hour grouping used the target leaf's primary index with both time bounds. The whole-day comparison planned a parallel sequential scan. Use the retained completed-weekday per-class daily shape and amplification comparison first. A new complete-leaf scan needs a separately suitable read window. No archive rows were read for this preparation.

4. Report the resident size delta separately from captured payload totals. The numerator reflects change in allocated table, index and TOAST bytes between boundary samples. The denominator groups rows by their capture time. Reconcile queue drain, delayed writes and update/delete deltas before interpreting their ratio as incumbent amplification. Preserve the raw sizes and report a coverage gap if the populations cannot be aligned. Project daily rows by class using the completed weekday shape.
5. **O-22 paired sizing.** The incumbent-only read reports the observed shares at or above 2,000 bytes by asset class and rejection stage, with the eligible subsets defined in item 2. In the later matched fixture, use realistic admitted sizes drawn from the measured distribution. Join each eligible row to its proposed version by the same row identity. In each class and rejection stage report the total eligible population, matched count, missing count, measured before and after counts and shares at or above 2,000 bytes on the matched denominator, and the count and share newly crossing from below 2,000 to at least 2,000. Price newly crossing rows using their own measured before/after sizes and keep their distributions, aggregate bytes and byte deltas separate from the rest. Preserve rows already at or above the line and any down-crossings as separate counts. Keep coverage gaps visible. Compare original and merged complete JSONB with explicit full-precision fixture values for unrecorded price and spread. Label synthetic crossings as estimates. The storage verdict still requires the matched schema/index/TOAST fixture and the in-force storage tests in the capture pack.

#### Timing instrument proposal for Coltrane

Start with a standalone protocol fixture in a single Node process using actual worker-thread sends, shared-memory publication and parent receipts. Pass fixed synthetic seven-lane inputs and fixture identifiers. Keep the synthetic results out of production decisions and all writers. Compare outputs on the same input with worker tracing off. The eventual exact-build timing read still needs the actual seven-lane compute, result assembly, observer overhead and serving timer coverage. It must record bounded raw events, trace overflow and sampling cadence so a missing event or measurement overhead is visible.

| Evidence | Record and derivation |
|---|---|
| Clock and identity | One `process.hrtime.bigint()` clock for parent and worker. Retain the decimal nanosecond samples with run, boot, scanner tick, job and generation. Record wall time as a receipt label and record each monotonic interval's own endpoints. |
| m and M | Keep each seven-lane pair start and compute end. Derive pair p99 for m and the observed worst pair compute duration for M. Preserve sample counts and timeouts. |
| P, Q and R | Record last compute end, result assembly and `postMessage` return for P. Record certificate value and parent handler entry for signed R, keyed by the exact generation. Q uses the larger of zero and the separate observed maxima for post-return-to-certificate and post-return-to-receipt. A handler can run before the certificate is stored. Report signed deltas, missing endpoints and trace gaps. Preserve raw cycle start, C, S and F. The Dec 17 amendment gives the in-force cutoff. |
| G | Record word-1 store return, certificate value and store return, and the last rejected and first accepted watchdog or observation read times. Validate generation, word and certificate as in (97'). The first valid read bounds visibility from above at the observer's sampling resolution. Freeze the first 30 minutes' maximum word-1-return-to-first-valid-read bound as G, then report the count and share exceeding it in the second 30 minutes. Retain censored samples and trace gaps. Use only the registered F and F+G reads for grading. |
| Caught error | Force the original caught error path. Retain the error send receipt, cleanup end, word-1 store, result-post return, exact same-generation certificate and watchdog reads, with all times relative to F. Run a pre-F certificate control, an at-or-after-F or stale-generation control, and the pre-F error receipt with unfinished cleanup. Show classification and liveness as separate outputs. Keep the raw sample if the intended timing crosses F in either direction. A throwing post must publish the error on a new generation and leave no finish certificate for that generation. |
| Timers and ticks | Record CentralClock monotonic emission and prior emission on every tick. Cover both OHLC cleanup schedules with independent timer identities, nominal due time or arm plus cadence, actual start/end and eviction count including zero. Record feed-integrity requested or scheduled time and actual start/end by occurrence or auxiliary identity. Keep queued before-arm work and both boundary edges, including any drain after the observation end. Match timeout and settlement against expected ticks and check observed edges back against those ticks by boot, clock run and original tick. Derive arms by due time and pulse gaps and the registered stall-band count from the full tick population. |

Feed the measured maximum feed-integrity and cleanup lengths into (100') and (103')'s sweep over the actual arm schedule, jitter, and runs starting before a boundary and overlapping an arm. Reprice the sweep if natural or queued start spacing is shorter. Apply the 120-per-arm and 600-per-side floors and retain the observed stall-band count in the separately labelled union prediction. Keep the registered timeout void and under-reserved budget dispositions. The incumbent's drift warnings and cleanup eviction messages lack those raw inputs, as Coltrane's controls verified.

#### Dec 17 Step 2 offline checkpoint

Coltrane at 16:47:56 UTC accepted standalone fixture implementation and serving-observer preparation at `1b3af13b177333528264d335035effa67b070649`. Step 2 remains open. Run these from the repository root with Node and retain stdout as the raw receipt.

- `node scripts/analysis/row124b-timing-fixture.mjs` uses real worker threads, a shared monotonic clock and actual structured clone with synthetic seven-lane inputs. Traced and untraced results match. With P = 1 ms and signed R = +2 ms fixed, the deterministic control adds 4 ms between post return and certificate. Post-return-to-receipt grows from 2 to 6 ms and receipt moves from F−1 to F+3. This changes on-time to latched. Other controls verify signed negative R, an actual pre-F parent-observed exit, a same-generation error certificate before F, strict equality at F, a stale generation, a received error with cleanup held past F, and real throwing sends with the new error generation held across F and with pre-F completion. No throwing send publishes a finish certificate.
- The fixture places samples in labelled 30-minute calibration and holdout ranges. One synthetic complete calibration sample freezes G at 4 ms. Of five holdout cases, two definitely exceed G, one straddles G, one is right-censored and one is missing. The censored sample's lower bound also exceeds G and is included in the two definite exceedances. A barrier holds one real worker's certificate invisible through the F+G grading read even though it was sampled before F. An independent read then observes the valid certificate after release. These are fixture populations and bounds. All live timing maxima and the actual held-out rate remain owed.
- `node scripts/analysis/row124b-observation-fixture.mjs` locates both cleanup timers, counts a zero-eviction event touching the start boundary, and includes a callback starting after the arm end whose footprint reaches the last grading window. The original fixture at `57f2c383` used supplied windows and delay values and counted two stall-band ticks. Amendment 124b-A1 derives windows and delays from the clock readings and counts three stall-band ticks in the corrected five-tick fixture. Four touch a timer and one survives their union. The controls also distinguish a genuine empty overlap from an omitted scheduled callback, a dropped end and an ambiguous duplicate. The queued natural and catch-up cases use actual core times. In four scanner ticks across two boots and a clock reset, one timeout drains after a newer tick starts and counts once. The empty and caught-error outcomes settle on their own ticks. Removing the timed-out tick's settlement leaves its identity unpaired.

**Serving-observer coverage at incumbent `bf656884c9523498dafe1428f7a2ea5bf43d88ba`.** The constructors for `server/services/ohlc-cache.ts:63–68` and `server/services/xstock-ohlc-cache.ts:193–198` independently schedule ten-minute cleanups. Both cleanup bodies log only positive evictions (`:120–135` and `:869–888`). Reprice (100')/(103') with the union of both cleanup streams unless the observed phase relationship can be established and bounded. The single-phase examples cannot clear the 120-per-arm and 600-per-side floors for this two-timer deployment. The offline fixture checks footprint and completeness on supplied fires. The measured sweep and its inputs remain owed.

Feed integrity enters through the natural and missed registrations (`server/jobs/feed-integrity-auto-check.ts:291–329`), boot enqueue (`:351–359`), manual route (`server/routes.ts:15099–15109`) and runner reconciliation (`server/services/cron-occurrence-runner.ts:1068`). The runner queues work (`:529–618`), and admission precedes actual core execution or policy skip (`:812–894`). Keep request, queue, skip or actual core edges. Auxiliary executions use their request identity (`:998–1021`). The audit writer is best effort, so a missing audit line alone cannot clear coverage. CentralClock can reset the tick counter on start (`server/services/central-clock.ts:57–73,98–127`). Scanner timeouts can release the flag while the original work drains, and an empty or caught-error cycle can settle without the standard completion line (`server/asset_classes/xstock_spot/scanner.ts:321–343,550–560,1096–1140,1156–1165`). Capture actual settlement and carry its original clock-run identity through the drain.

**Independent source receipt.** REVIEWER: claim-only · `row124b_timer_reader` · confirmed both cache constructors, all five feed entry forms and original-tick scanner drain, with line anchors at `bf656884c` · re-derived yes.

**Return.** Submit this proposal and fixture to Coltrane for the receipt reserve and the two-stream footprint pricing. The timed run and full pilot remain unbooked. Dec 18 14:30–15:30 UTC capacity-only remains a candidate pending PM's conflict recheck, registration and no-restart crew notice. The capacity read supplies the O-22 incumbent profile. Paired proposed sizes come from the separate matched fixture. Keep ATR Dec 17 21:05 UTC armed and return to joint 8a/8b Step 6 after NEW 9j and a PM staging slot.

#### Dec 17 Step 2 amendment — full receipt reserve and observer reconciliation

ANALYST Codex records Coltrane's 17:44:32 UTC ruling at `57f2c383783c71bee0b561201159a10e2a92bf2f`, exact CI `50116700148` four jobs passed. The review had the offline fixtures only. The exact-build timing read and full pilot are still unbooked, so no decision-grade timing results preceded this amendment. Coltrane approved the method changes and required the observer boundary and reconciliation corrections before serving review. Step 2 remains open.

1. **Reserve time from post return.** The amended cutoff is `S = min(C − m, F − (M + P + Q))`. Q is the greatest of zero, the measured maximum from post return to parent receipt, and the measured maximum from post return to certificate sample. P still covers compute end through post return. Keep signed R for diagnosis and G for certificate visibility. Freeze the exact-build values before the pilot. Pair start must be strictly before S. Publish counts, coverage and trace gaps with both Q maxima. Resolve missing endpoints before adopting a complete reserve. An observed overrun remains `inconclusive — budget-under-reserved`. The two grading reads at F and F+G and the separate error/liveness rules still apply. The corrected timing fixture derives Q = 6 ms from the two fixed receipt cases and verifies the certificate-dominant and zero-floor cases. A second cutoff control rejects a start 4 ms into the cycle which the old 7 ms cutoff would have admitted. The new cutoff is 3 ms in that control. A start exactly at it is excluded. A two-sample control with one missing receipt and one trace gap retains its observed maxima and cannot freeze a complete Q.
2. **Price both cleanup streams.** The amended (100')/(103') and item 9 sweep uses the union of feed integrity and both independently armed 600-second cleanups, with separate measured maxima and independent phases unless evidence bounds their relationship. Sweep the actual arms, feed phase and jitter, and both cleanup phases, retaining zero-eviction, queued and boundary-crossing footprints. Reprice if actual start spacing is shorter. Apply the registered floors to the union and retain the labelled stall prediction. The historical single-cleanup thresholds, means and arm formula above describe their earlier model. The runnable synthetic control uses four 210-second off arms, feed starts at −176, 121, 431, 709, 1010, 1307 and 1629 seconds, cleanup phases 173 and 76 seconds and 30-second runs. The first cleanup leaves 654 of 840, with 148 in the lowest off arm. Including the second leaves 592 of 840, with 117 in the lowest off arm, below the registered 600 and 120 floors. These are synthetic inputs. Serving phases, maxima, spacing and the resulting full sweep remain owed.
3. **Assign by due time and reconcile both directions.** Derive due time from the previous CentralClock emission plus one second. Use the arm containing that due time. For a late tick the grading window is `[due, emission)`. If that interval is empty, use `[previous emission, emission)` as in (56'). The offline control retains tick 25 in the arm ending at 9,000 ms because it was due at 7,050 ms, even though it emitted at 9,300 ms. Its grading window meets the second cleanup. The corrected five-tick case has four timer touches, three stall-band ticks and one tick after the union drop. An early tick uses the elapsed window and a timer beginning exactly at recovery stays outside that window. A tick at 10,000 ms drift is excluded and reported. The scanner controls join expected ticks to observed timeout and settlement edges and check observed edges back against expected ticks by boot, clock run and original tick. The valid timeout counts once after its drain. An orphan timeout, orphan settlement, missing settlement or duplicate timeout leaves the reconciliation incomplete. If any relevant timer endpoint or expected callback is missing, keep `inconclusive — timer-unlocated`. Preserve the registered timeout void when the eventually measured evidence calls for it.
4. **O-22 confirmation.** Coltrane confirmed the capacity census supplies the incumbent at-or-above-2,000-byte counts and shares by eligible class and rejection stage. The later fixture pairs realistic before and proposed sizes, reports eligible, matched and missing, uses the matched denominator, and prices newly crossing rows using their own paired bytes. Keep existing above-threshold rows and down-crossings visible. The decision still requires the matched schema/index/TOAST fixture.

**Regression controls.** Both offline fixtures pass. In separate temporary copies, seven targeted regressions each caused an assertion failure. The controls changed arm assignment to emission time, discarded orphan timeouts, included a timer starting at recovery, removed the certificate reserve, allowed missing receipt coverage, allowed a trace gap, and admitted a pair starting exactly at S. Coltrane at Dec 17 18:50:28 UTC independently reran both fixtures at `f58e2d8bbb7760d0ec482098a7356775f2f81f7e` and passed the offline correction. His nine regression checks also rejected dropping the orphan settlement and omitting the second cleanup. The corrected stall-band count is three of five.

**Next evidence.** Return the amended offline package for confirmation. The Dec 18 14:30–15:30 UTC capacity-only candidate still needs PM's conflict check, published window row and no-restart notice. Timing, full pilot and serving instrumentation remain held. Preserve the 21:05 UTC ATR read and the joint 8a/8b Step 6 return after NEW 9j and a PM slot.

##### Study Framework §3 — amendment 124b-A1

| Record | Entry |
|---|---|
| Prior freeze | [Round 31 at e4cd41fab](https://github.com/kylegjordan/DawnTraderV3/blob/e4cd41fab3a705798257449163be79d33c13b46f/1-system-manual/pm/decisions/2026-12-06_row124b-xstock-filter-axis.md#L276-L295), Dec 6 19:48:40 UTC. Items 5, 9 and 11–13 hold the original receipt reserve, single-cleanup sweep, read and timeout rule. The Dec 7 15:00–16:00 UTC occurrence was abandoned without measurement. |
| Owner, reviewer and new revision | ANALYST Codex records Coltrane's Dec 17 17:44:32 UTC method ruling on `57f2c383783c71bee0b561201159a10e2a92bf2f` and the 18:41:13 UTC Study Framework rider in response to Discord `1583192279965769900`. Coltrane passed the offline corrections at Dec 17 18:50:28 UTC, in response to `1583194141456605250`, on exact `f58e2d8bbb7760d0ec482098a7356775f2f81f7e`. [CI passed all four jobs on that exact revision.](https://github.com/kylegjordan/DawnTraderV3/actions/runs/50129424292) |
| Results already visible to the reviewer | The historical Nov 30–Dec 4 cycle and evaluation extracts and the earlier synthetic receipt, visibility, timer and timeout controls were available. The visible receipt crossed F while P and R held constant. The synthetic two-cleanup placement crossed both sample floors. Neither the replacement exact-build timing read nor the full pilot had taken place, and the capacity census had not read the target-hour archive rows. |
| Effective point and decision | Coltrane accepted the revised method at Dec 17 17:44:32 UTC, before any replacement timing booking or decision-grade collection. Apply the Q reserve, both cleanups and bidirectional timeout reconciliation to the first separately cleared replacement timing read and any eventual pilot. Preserve the timeout void and stopping rules. The separately scoped capacity-only read uses the incumbent sizing run sheet and remains conditional on PM's publication and notice. |

##### Study Framework §4 — run index

Registered local controls for amendment 124b-A1. Both reruns used Node v22.18.0, exact source revision `f58e2d8bbb7760d0ec482098a7356775f2f81f7e` and synthetic inputs embedded in the pinned source. Run each command from the repository root to reproduce the structured stdout receipt and checks. The recorded windows below are actual execution timestamps in UTC.

| Run | Actual start → end, Dec 17 UTC | Procedure and pinned receipt source | Expected result and observed outcome |
|---|---|---|---|
| 124b-A1-T1 | 18:43:57.561 → 18:43:58.916 | `node scripts/analysis/row124b-timing-fixture.mjs`, [fixture source](https://github.com/kylegjordan/DawnTraderV3/blob/f58e2d8bbb7760d0ec482098a7356775f2f81f7e/scripts/analysis/row124b-timing-fixture.mjs). Blob `1e7852d15c1223df8db6d7ce986730145131bc0d`. Read `receiptBudget` and `visibility` in stdout. | Derive the full reserve and enforce the strict cutoff while preserving the original generation, liveness and visibility controls. Exit 0. Synthetic Q 6 ms and start cutoff 3 ms. Of five holdouts, two definitely exceeded G, including one right-censored. One straddled G and one was missing. |
| 124b-A1-T2 | 18:43:59.234 → 18:43:59.429 | `node scripts/analysis/row124b-observation-fixture.mjs`, [fixture source](https://github.com/kylegjordan/DawnTraderV3/blob/f58e2d8bbb7760d0ec482098a7356775f2f81f7e/scripts/analysis/row124b-observation-fixture.mjs). Blob `65028d62e742610e71de3760a2c1613c8d950f3b`. Read `complete`, `scanner`, `orphans` and `nominalPhaseControl` in stdout. | Keep the delayed tick in its due-time arm, pair one timeout with its later settlement, expose orphan edges and price both cleanup streams. Exit 0. Tick 25 stayed in its original arm, and two orphan edges were explicitly reported by the negative control. The synthetic clean sample fell from 654 to 592 of 840, and the smallest off arm from 148 to 117 of 210. |

These are instrument controls. ANALYST owns the separately booked serving-evidence collection and Coltrane reviews its coverage and grade. No staging result or release decision is entered by these fixture runs.

##### Dec 17 Step 2 study-record confirmation

At 19:08:10 UTC Coltrane confirmed amendment 124b-A1 and the two indexed fixture runs at exact revision `47152aa02fdd8a2a210cfa1667deb9988a3e3ea1`, in reply to Discord `1583198603470708924`. He matched both fixture blobs to `f58e2d8bb` and independently reproduced the 6 ms synthetic receipt reserve and the three-of-five synthetic stall-band result. The indexed summaries preserve the original run receipts. [All four CI jobs passed on the reviewed revision.](https://github.com/kylegjordan/DawnTraderV3/actions/runs/50133856257)

**Step 2 remains open.** The Dec 18 14:30–15:30 UTC incumbent capacity census is tentative pending PM's conflict recheck, the published window and the no-restart crew notice. Verify the approved incumbent and window before reading. The timing run, full pilot and serving instrumentation each require separate clearance. Keep the Dec 17 21:05 UTC ATR read armed and return to joint 8a/8b Step 6 after NEW 9j and a PM staging slot.

##### Dec 17 PM clearance — Dec 18 capacity census

PM confirmed the reservation and serving-build checks and cleared the read-only incumbent census for Dec 18 **14:30–15:30 UTC**, with review due by **16:00 UTC**. The window is published at `3bf98aecb73ae392f0fbc61a5ddafb8e85c6c99b`. PM posted the crew no-restart notice at Dec 17 19:41:16 UTC, Discord `1583207473399996488`. The clearance covers the capacity census only. Timing, serving instrumentation and the full pilot retain their separate gates. [Published window](https://github.com/kylegjordan/DawnTraderV3/blob/3bf98aecb73ae392f0fbc61a5ddafb8e85c6c99b/1-system-manual/DEPLOY_WINDOWS.jsonl#L151)

Preparation wakes are armed for 14:27 and 15:29 UTC. Recheck the window and incumbent before starting. Take the approved size and counter read against the same archive leaf at 14:30 and 15:30 UTC. Record the actual sample timestamp, serving commit and boot, staging reflog and PM2 restart count at both boundaries. A deploy or restart during the hour voids the census. Preserve both receipts and coordinate a replacement with PM. The register records the void in the close note, with `abandoned` if the slot ends without a replacement or `replaced` if a new slot supersedes it. Record any missing or late boundary evidence at its actual time. Keep the separate Dec 17 21:05 UTC ATR read and joint 8a/8b Step 6 return after NEW 9j and a PM staging slot.

The register parser reports this window open at both 14:30:00 and 15:30:00 UTC and stale at 15:30:01 UTC if still unclosed. The 16:00 UTC review deadline is for reporting. Check reflog and boot identity through the actual closing sample and report any boundary delay or intervening change with the raw receipts.

##### Dec 18 Step 2 capacity-only readout — closing boundary missed

ANALYST Codex ran the incumbent read-only census under the [approved run sheet](https://github.com/kylegjordan/DawnTraderV3/blob/74466f92c5dfcc95e76f1564fa85c4e5d400fcbd/1-system-manual/pm/decisions/2026-12-06_row124b-xstock-filter-axis.md) and [registered window](https://github.com/kylegjordan/DawnTraderV3/blob/3bf98aecb73ae392f0fbc61a5ddafb8e85c6c99b/1-system-manual/DEPLOY_WINDOWS.jsonl#L151). The measured archive population is the half-open interval [14:30, 15:30) UTC on Dec 18. The study review deadline was 16:00 UTC. The owner reported the missed boundary to PM, OLD and INFRA at 15:33:10 UTC (Discord 1583507423392694424).

| Boundary evidence | Opening | Closing |
|---|---|---|
| Database statement UTC | 14:30:00.456605 | 15:30:17.032172, 17.032172 seconds past the closing boundary |
| Resident bytes, public.signal_eval_archive_2026_12_18 | 989,126,656 | 1,072,898,048 |
| Cumulative inserts on that leaf | 1,487,072 | 1,601,882 |
| Updates, deletes and dead tuples on that leaf | 0 of each | 0 of each |

The first closing attempt captured the host UTC at 15:29:45.694433997 and the Git identity. It failed before the database read because jq was unavailable. The retry captured the host UTC at 15:30:01.627774846 and the process identity. The SQL wrapper refused simultaneous stdin and -c. The third attempt passed -c with stdin closed and dispatched at host UTC 15:30:16.644320885. The database statement timestamps in the table determine the sample span. The laptop receipt save clock is separate.

The retained reflog head was bf656884c at Dec 7 08:39:17 UTC. The opening and successful closing reads record staging HEAD bf656884c9523498dafe1428f7a2ea5bf43d88ba, host boot 6b9e843f-fb4a-42fe-a099-9a1599bd20f1, dawntrader PID 1798845, PM2 start value 1796632774770 and restart count 730. The read before and after the late statement had the same identity and reflog. These controls showed no deployment or restart through the late sample.

The two actual database samples span 3,616.575567 seconds. Resident allocation grew by 83,771,392 bytes and leaf inserts by 114,810 across that span. The separately bounded captured_at query succeeded for the registered hour. It yielded 32 groups by asset class, rejection stage, source, mode and writer label. Its row-payload totals use the approved pg_column_size expression.

| Bounded archive population | Captured rows | Row-payload bytes | Rows at or above 2,000 bytes |
|---|---:|---:|---:|
| crypto_spot | 73,041 | 24,931,562 | 0 |
| xstock_spot | 40,795 | 30,491,432 | 1 |
| Total | 113,836 | 55,422,994 | 1 |

Of the 209 admitted rows, 142 were paper (103 crypto and 39 xStock) and 67 were VTS (9 crypto and 58 xStock). The only row at or above 2,000 bytes was one of the 58 admitted xStock VTS rows. The CSV had zero live-admitted rows. All 63,682 retained pre-filter rows were crypto and labelled, with 19,953,500 payload bytes. The market-scanner paper_sim low_volume subgroup had 20,922 rows, 6,414,930 bytes and zero at or above 2,000 bytes. Other stages had 9,359 crypto rows and 40,795 xStock rows with blank writer labels. The bounded archive showed no xStock pre-filter rows. It cannot count xStock pre-filter rejects that had no archive row. The stage totals and populated crypto labels are positive controls for the grouping. The one large VTS row is a positive control for the size threshold.

The read-only PM2 extract covered 14:29:20–15:31:00 UTC. Of 123 evaluation/completion pairs in that bracket, 119 paired ticks (968550–972090) started in the registered hour. The other four were outside it. Membership uses the logged UTC second and cycle duration with a one-second timestamp uncertainty. The in-hour ticks had no gap on their observed +30 tick grid and no unmatched evaluation in the retained extract. The scanner reported 8,925 attempted (75 per tick), 8,888 ready, 37 insufficient-history skips and 40,611 archived. The scanner log parser found zero scanner timeout lines and zero archive overflow or flush-failure lines in the bracket. Actual evaluation and completion lines and synthetic failure controls checked the parser. The scanner log totals are cycle counters without archive row IDs. The writer flush interval is five seconds and there is no cutoff queue snapshot tying the leaf inserts to the captured_at cohort.

**Disposition.** Abandoned for the capacity grade because the closing sample missed the boundary. The leaf insert delta exceeded the bounded captured row count by 974. The evidence cannot reconcile the late cutoff with queued or delayed writes. Keep the two measurements and the SQL size distribution as partial evidence. The hour yields no storage-amplification or daily capacity grade, data-loss conclusion, or O-22 before/after crossing result. The Dec 4 completed-weekday comparison (1.476) remains historical.

##### Study Framework §4 — run index 124b-CAP-20261218

Raw receipts are retained in the ANALYST evidence directory under row124b. These are the file byte digests.

| Receipt file | SHA-256 |
|---|---|
| 2026-12-18T143000Z-opening.txt | 019e84fa46442423023aac925441339576ed9104e88bc975d835b07baebc1a93 |
| 2026-12-18T153000Z-closing.txt | 51975d6b16c01ee54d3b75c1d93a3407bbde0db200c4c787afa3b6aaae32a316 |
| 2026-12-18T153000Z-closing-recovery.txt | 16a3bc24b00e256aacef5353c72998c5616ba7a52c0ffc06c4fa3a128b714fe0 |
| 2026-12-18T153000Z-closing-late-read.txt | 5320ff5a5082e08e01017f82c1327157ef09e0c126b96f489457745bdbdf8495 |
| 2026-12-18T143000Z-153000Z-archive-census.csv | 258af237fb4f738937e217dada413b33dca2c8cefa404ad8818d5e7a7e2b353d |
| 2026-12-18T143000Z-153000Z-scanner-receipts.txt | 8a3b1d9fb3f9ce56c3d0b46a17ec2e56903bf42d86100b98e258a192da006b88 |

**Next Step 2 action.** PM coordinates a replacement one-hour regular-session capacity window with the fresh no-restart notice and ordinary checks. Dry-run the host-side boundary command in the identical shell and SQL wrapper mode before the next booked hour. Preserve the actual boundary receipts and a queue reconciliation if the approved source yields one. Timing, serving instrumentation and the full pilot retain their separate holds. KD-226 follows row 124b close.

##### Dec 18 Step 2 capacity-only retry — both boundary samples captured

The read-only retry used the existing run sheet and the [published 17:00–18:00 UTC window](https://github.com/kylegjordan/DawnTraderV3/blob/f6b88344389147e7a37003fead98ced15d3376ca/1-system-manual/DEPLOY_WINDOWS.jsonl#L154). PM confirmed the incumbent and sent the no-restart notice at 16:51:14 UTC, Discord `1583527072037343465`. The 16:57 preflight read succeeded at 16:57:01.416241 UTC. The owner sent the result at 18:03:31 UTC, Discord `1583545263170261003`, before the 18:30 review deadline.

| Same archive leaf at both boundaries | Opening | Closing |
|---|---:|---:|
| Host SQL dispatch, UTC | 17:00:00.005952131 | 18:00:00.006830517 |
| Database statement, UTC | 17:00:00.596490 | 18:00:00.618251 |
| Resident bytes, including indexes and TOAST | 1,201,463,296 | 1,285,226,496 |
| Cumulative inserts | 1,780,005 | 1,894,683 |
| Updates, deletes and dead tuples | 0 of each | 0 of each |

Both samples captured the same `public.signal_eval_archive_2026_12_18` leaf and the same staging checkout and serving bundle `bf656884c9523498dafe1428f7a2ea5bf43d88ba`. Boot `6b9e843f-fb4a-42fe-a099-9a1599bd20f1`, process 1798845, PM2 start 1796632774770 and restart count 730 matched before and after each query. The staging reflog head was the same Dec 7 08:39:17 UTC entry.

Across 3,600.021761 seconds between actual database samples, the leaf gained 83,763,200 resident bytes with 114,678 additional cumulative inserts. This is 730.42 resident bytes per counter insert for the observed incumbent interval. Page allocation and reuse and index/TOAST occupancy affect this observed cost. It is an aggregate for this leaf and hour.

The separate indexed census grouped the half-open `captured_at` hour [17:00, 18:00) into 30 combinations of class, rejection stage, source, mode and writer label. It ran at 18:01:57–18:01:59 UTC after the P10 follow-up had exited at 18:00:59 UTC. The log read finished before the 18:12 UTC P10 checkpoint. The reads consumed existing telemetry and left Token Watch and row 19b files and processes untouched.

| Captured archive rows | Rows | Row-payload bytes | Rows at or above 2,000 bytes |
|---|---:|---:|---:|
| crypto_spot | 64,546 | 21,020,479 | 0 |
| xstock_spot | 50,132 | 37,231,411 | 0 |
| Total | 114,678 | 58,251,890 | 0 |

The measured 257 admitted rows comprise 235 paper rows (220 crypto and 15 xStock) and 22 VTS rows (4 crypto and 18 xStock). The 61,874 labelled crypto pre-filter rows take 19,394,686 payload bytes. The market-scanner paper_sim low_volume subgroup has 18,552 rows and 5,685,228 payload bytes. The earlier capacity read returned one xStock VTS row at or above 2,000 bytes with the same sizing expression, a positive control for the threshold. This capture census only describes stored rows. The paired O-22 measurement of newly crossing rows and their sizes still needs the matched fixture.

The read-only scanner extract bracketed 16:59:20–18:01:00 UTC using the previous and current stdout files and the current error stream. Of 123 paired evaluation/completion ticks, 120 started in the registered hour (977490 through 981060, every 30 ticks), with 9,000 attempted, 8,964 ready, 36 insufficient-history skips and 49,975 scanner-archived rows. The parser used logged UTC seconds and cycle duration, allowing one second of timestamp uncertainty. The spanning sources contained no exact scanner timeout or target-archive overflow/flush-failure lines in the bracket. Actual paired records and synthetic target-table failure and non-target controls checked the extraction; the writer ledger is the count of record for loss.

**Disposition.** Complete the capacity-only observation and retain the incumbent aggregate cost for this measured hour. The interval's counter delta and the captured cohort both total 114,678. The incumbent sets the capture timestamp before enqueue and flushes every five seconds. An earlier capture written after the opening and an in-hour capture written after the closing could offset each other. A row-key and committed-write membership reconciliation is unavailable in this read. Keep resident allocation and captured row payload as separate figures. Extrapolation to daily or incremental capacity, row-level loss, and per-stage physical cost remains ungraded. Step 2 stays open for the timing, serving-observer and cleanup evidence. Instrumentation, the timing run and the full pilot retain their existing gates.

REVIEWER: claim-only · What committed row membership could underlie the matching aggregate counts? · A buffered crossover can preserve count equality · re-derived y

##### Study Framework §4 — run index 124b-CAP-20261218-R1

The ANALYST evidence directory under row124b retains the raw files. Hashes identify the retained bytes.

| Receipt file | SHA-256 |
|---|---|
| 2026-12-18T165700Z-retry-slot-preflight.txt | 00efb5a97f8b2f31e3c81051c19af4f9672fc9eb4645a13133722db7486c6291 |
| 2026-12-18T170000Z-opening.txt | 641490758a8532147a30cf87e5565b31eb8a992b5b2bda455c3d935844fbd9ab |
| 2026-12-18T180000Z-closing.txt | ff4ba7d4010d60453089366f0d3f5fa9f7714b694d660a176eb369ecf428fad6 |
| 2026-12-18T170000Z-180000Z-archive-census.sql | 1fd5f0729e0cde3475c862784314ce6db0c2bfa3bcb7f192112fb702f9b59b79 |
| 2026-12-18T170000Z-180000Z-archive-census.csv | 5023df68ffccc36f935e6168bdcf62924fc3f96debb65d33b1134db47d7374b3 |
| 2026-12-18T170000Z-180000Z-log-extract.py | c24038fe130799ce3733329c218f75454447575794156ad6f3dc388daddc51a1 |
| 2026-12-18T170000Z-180000Z-scanner-receipts.txt | b4b6b68739d23d7bd9b33de1652034be33444c9255dc8c3657ccc649ff756d97 |

In plain language, the same running build used about 84 MB more database space over the hour. It retained about 58 MB of row data in the separately bounded capture. The observed cost informs the existing-build baseline. A matched test still owes the extra cost and runtime effects of the proposed capture.

##### Dec 18 Step 2 offline checkpoint — next cleanup coverage

After the [17:00–18:00 UTC capacity-only close](https://github.com/kylegjordan/DawnTraderV3/blob/92ae6eefc4584afdf994c5a27b8cd8776ff93cd7/1-system-manual/pm/decisions/2026-12-06_row124b-xstock-filter-axis.md#L352), apply the existing amendment 124b-A1 observer rules to one next callback for each cache. The previous synthetic observer check took a list of expected callbacks as input. This additional control derives each nominal due time from a separate arm receipt and its 600-second cadence. Within the declared single-opportunity fixture, bind the expected callback to the same boot, timer and generation. Require its start at or after its own due time and its finish within the observed cutoff. Keep a completed zero-eviction callback. Missing, unfinished, duplicate or wrong-identity evidence leaves the result `inconclusive — timer-unlocated`.

At incumbent `bf656884c9523498dafe1428f7a2ea5bf43d88ba`, the crypto and xStock caches arm independently (`server/services/ohlc-cache.ts:59–64,157` and `server/services/xstock-ohlc-cache.ts:193–198,937`). Their cleanup logs require a positive eviction count (`ohlc-cache.ts:120–134` and `xstock-ohlc-cache.ts:869–887`). Initialization identifies TTL. The inspected logs do not establish the arm timestamp, callback identity or completion for a zero-eviction callback. The crypto class can clear its timer through `shutdown()` (`ohlc-cache.ts:147–154`). Serving evidence will need to account for cancellation and carry each expected occurrence across the actual collection boundaries, through callback completion or an explicit coverage gap. No repeated phase, actual timer spacing, maximum duration, or full-window coverage follows from this fixture.

REVIEWER: claim-only · `row124b_cleanup_clock_reader` · independent arms, positive-only eviction logs and one-next-callback evidence limits at `bf656884c` · re-derived yes.

**Study Framework §4 run `124b-A1-T3`.** Node v22.18.0, Dec 18 18:33:58.658–18:33:58.790 UTC. Run `node scripts/analysis/row124b-observation-fixture.mjs` at fixture blob `4a969abaadc83c596ad050ccff83050128c1738a` and inspect `nextCleanup`. The local raw receipt `20261218T183358663Z-offline-next-cleanup-coverage.json` has SHA-256 `067d514cd54a340ba1d7656c8b13db1e445f0b1518b2770a819c25152ea9c326`. The two synthetic due times were 600,100 and 600,300 ms. The callback receipts reported 0 and 2 evictions. Seven controls refused a missing arm, missing zero-eviction callback, finish beyond the read cutoff, wrong generation, wrong boot, early callback and duplicate callback. Five temporary mutations, removing boot, removing generation, ignoring the cutoff, dropping an unfinished duplicate and sharing one arm phase, independently failed assertion checks. The original observation and timing checks still pass.

**AUDIT AIDS RUN — standalone fixture delta.** Working HEAD `74466f92c5dfcc95e76f1564fa85c4e5d400fcbd`, with the fixture change unstaged at the time of the reads.

- `node scripts/crew-tooling/code-refs.mjs locateTimers --file scripts/analysis/row124b-observation-fixture.mjs`. Header `tool=code-refs.mjs, tool_version=1.0, symbol=locateTimers, ts_version=5.6.3, program_files=1457`. It returned `no top-level declaration of "locateTimers" found` because the fixture is outside the TypeScript programs. Its listed unresolved surfaces were raw SQL, string-keyed access, computed imports, JavaScript and other non-TypeScript source, and TypeScript outside the included projects. Direct inspection followed the callers in the standalone file and the exact `node` invocations in the study record.
- `node scripts/crew-tooling/census.mjs --path scripts/analysis/row124b-observation-fixture.mjs`. Header `CENSUS row124b-observation-fixture at 74466f92c + uncommitted changes (working tree)`. The one target had no resolvable import path from the startup file. Direct inspection identified its top-level synthetic cases and study commands. The tool lists no type-aware uses in path mode, no string-keyed access, no shell/Python/systemd importers, no computed imports, no HTTP callers, no untracked host units/cron and no other start shapes such as timeout chains or event listeners. Path mode does not certify scripts entry points.
- `node scripts/crew-tooling/history.mjs scripts/analysis/row124b-observation-fixture.mjs --ref 74466f92c5dfcc95e76f1564fa85c4e5d400fcbd`. The `HISTORY` header gave that exact path and ref, two commits and zero attributed batches. Both hits are `P19-B-DROUGHT-2`: `57f2c3837` introduces the controls and `f58e2d8bb` adds the corrected arm and settlement rules. The tool did not attribute the phase-scoped ID and does not cover commit-body-only IDs, prose-only issue citations, pre-path history, basename ambiguity or multi-hop renames. No ledger zero is used as evidence of absence.

1. **Value lists.** No TypeScript or database enum is involved. Both timer kinds are checked independently against the two incumbent constructors.
2. **Literal copies.** Compare both incumbent interval literals and the fixture cadence. The existing timer phase counterexample remains unchanged.
3. **Properties and fields.** Compare boot, kind, generation, independent arm timestamp and callback start/end/evictions in the fixture and its controls.
4. **Sibling labels.** Read both cleanup implementations and verify the crypto event cannot satisfy the xStock expectation.
5. **Observation meaning.** A positive eviction line is evidence of activity. A zero needs a matching completed callback with a count of zero.
6. **Error paths.** The fixture exercises missing, unfinished, duplicate, early and wrong-identity events and retains inconclusive outcomes.
7. **Library behavior.** The fixture tests one nominal due timestamp per supplied arm and makes no inference about Node timer drift or recurring phases.
8. **Scripts.** Read and run the changed JavaScript directly. The previous observation and timing cases reproduce their approved results.

In plain language, the offline check can distinguish “the cleanup ran and found nothing to remove” from “we cannot tell whether it ran.” Coltrane reviews this additional fixture control before it can support a request for exact-build timing evidence. Serving instrumentation, timing collection, the full two-cleanup sweep and the full pilot retain their separate gates. The matched O-22 size proof still needs the applicable before-and-after inputs and scratch-schema evidence. KD-226 follows row 124b closure.

##### Dec 23 Step 2 offline checkpoint — recurring cleanup chain and amendment 124b-A2 proposal

ANALYST Claude (S10, KD-254; Langston reviews while Coltrane is off) took the offline remainder of Step 2 on PM's 07:22 UTC instruction. No staging read, booking, instrumentation or pilot. The Dec 18 next-cleanup control at `507d47a8d` still awaits review; this checkpoint extends it from one next callback to every callback in a read window, and records one library-behaviour measurement that changes the registered method.

**1. Census at every hop for the two cleanup timers (§9.5(a)).** At shared `0179af8e7` both files are byte-identical to the serving build `bf656884c` (`git diff` empty for both paths).
- **Who schedules:** exactly one scheduler per cache, its own constructor: `setInterval(() => this.cleanup(), 600_000)` at `server/services/ohlc-cache.ts:63` and `server/services/xstock-ohlc-cache.ts:197`. Repo-wide search for the literal found these two only.
- **Who else calls `cleanup()` or `shutdown()`:** nobody. The type-aware search lists 18 uses of `ohlcCache` in 8 files and 15 uses of `xstockOhlcCache` in 6 files; every use is an import, a data read (`getOHLCData`, availability reads) or a test helper (`_resetForTests`, tests only). The same search returning those data reads is the positive control. A text search for either cache followed by `.cleanup`/`.shutdown` in any form also returned nothing. **So in the serving process every cleanup run is the timer's own callback, and the crypto cache's `shutdown()` cancellation path is unreachable at this ref.** The Dec 18 caveat that serving evidence "will need to account for cancellation" reduces to confirming the serving build is unchanged, which it is.
- **One instance each, armed at different moments:** the server is one esbuild bundle (`scripts/build-server.mjs:13`, `bundle: true`, no splitting). In the serving bundle on staging (`dist/index.js`, `BUILD_SHA` `bf656884c`) each cache has one constructor call, inside a run-once lazy initializer (`new XstockOHLCCache()` line 44725, `new OHLCCache()` line 44816). The crypto initializer is called from other modules' static initialization; the xStock initializer is reached only through dynamic imports. **So the xStock timer arms when the first dynamic import runs, which can be after boot.** The arm receipt must be taken in the constructor, never assumed at boot. The prewarm script `scripts/b-new-34b-prewarm-snapshot.ts` runs both ways: inside the server through `server/services/session-lifecycle-controller.ts:148`, sharing the same instance and calling only the prewarm read, and as a separate operator process with its own copy and timer, outside the serving process.

**2. Node reschedules each repeat from that timer's own actual start.** This was the open library-behaviour item ("makes no inference about Node timer drift or recurring phases"). Two objects agree:
- **Node's own source, read from the serving runtime (staging, Node v20.20.0) and from the local v22.18.0 runtime** (`node --expose-internals`, `listOnTimeout`): for a repeat timer both take `start = binding.getLibuvNow()` immediately before the callback and then `insert(timer, timer._idleTimeout, start)`. The next due time is that start plus the interval, not the original phase.
- **Measured** with `scripts/analysis/row124b-interval-probe.mjs` (200 ms cadence, scaled). A first fire held to 450 ms by a blocked loop is followed 205 ms later; a 300 ms callback holds the next fire to 300 ms; the fixed-phase prediction for fire 4 is wrong by 363 ms. A second timer that ran late in the same busy loop turn (505 ms, behind the first timer's 300 ms callback) fired again 204 ms after its own late start, not after the turn's start. A temporary copy that schedules at a fixed phase fails the probe's second-gap assertion (gap 2 ms), so the probe discriminates. The probe ran on the laptop's v22; the serving v20 has the same source lines. A callback's own run moves the next fire only when it outlasts the cadence; cleanup runs are far shorter than 600 s, so in practice only a late START moves the chain. Each repeat also lands slightly after the interval even without a stall (the fresh reader measured about 1% on staging and about 10% on the laptop at a 100 ms cadence), so the chain drifts on its own.

**Consequence for the method.** One late cleanup moves every later cleanup of that cache. Event-loop stalls are exactly what makes a callback late, so **the cleanup phase is not independent of the stall band this study measures.** The registered amendment 124b-A1 item 2 sweep, which places each cleanup stream at a fixed phase (`cleanupStartsSeconds(phase)` = phase + k × 600 s in the fixture), is a valid counterexample for dropping the second stream but cannot price a real window: the real footprints come only from the observed start chain.

**3. The offline chain check.** `locateCleanupChain` in `scripts/analysis/row124b-observation-fixture.mjs` takes each cache's separately captured arm and walks the read window: the first occurrence is due at arm + 600 s, each later one at the previous callback's actual start + 600 s. Each expected occurrence must match boot, cache and generation, start no earlier than its due time less a 1 ms clock tolerance, start less than one full cadence after its due time, finish inside the read, and carry an eviction count, zero included. Any extra callback inside the read is refused.
- The located case has three callbacks per cache with the second crypto fire 3 s late: crypto due times 600,100, 1,200,100 and 1,803,100 ms (lateness 0, 3,000, 0); xStock 600,300, 1,200,400 and 1,800,400.
- The fixed-phase projection would put the third crypto fire at 1,800,100. Reading through 1,801,000, the chain correctly expects no third crypto fire yet; a fixed-phase reader would demand one and report a false `timer-unlocated`.
- Eight refusals: a missing middle callback (`late-beyond-cadence`: without the cadence bound the next callback would silently stand in for the missing one), a start 2 ms before due (`early`; 1 ms is accepted), a callback unfinished at the cutoff, a mid-chain duplicate (`early`), a duplicate after the last occurrence (`unexpected`), a wrong generation, a missing eviction count and a missing arm.
- Six temporary mutations each fail an assertion: fixed-phase due times, no cadence bound, zero clock tolerance, no check for extra callbacks, no identity check, and ignoring the cutoff. The original observation and timing fixture checks still pass.

**4. Proposed amendment 124b-A2, for Langston before any timing booking.** No replacement timing read or pilot has collected decision-grade data, so this is still a method change before results.
1. The due time of every cleanup after the first is the previous actual start plus 600 s. Serving evidence must capture every callback's start, end and eviction count, zero included. One arm receipt locates only the first occurrence.
2. The two-cleanup sweep under 124b-A1 item 2 and (100')/(103') uses the observed start chains of both caches, with their measured lateness. A fixed-phase placement may illustrate a possibility but may not grade a window. The 120-per-arm and 600-per-side floors and the stall-band union prediction apply to the chain-derived footprints.
3. A callback one full cadence or more after its due time is refused as indistinguishable from a skipped occurrence; such a stall would also void the hour under the existing timeout rule.
4. The read extends past the last due occurrence until that callback completes, or the result stays `inconclusive — timer-unlocated`. Early-start tolerance is 1 ms.
5. `shutdown()` cancellation needs no serving capture while the serving build has no caller; a build that adds one reopens it.
6. Each arm is captured in its constructor, because the xStock timer can arm after boot. All times are on the one monotonic clock 124b-A1 already requires; behaviour across a wall-clock step or process suspension is not established.

**Study Framework §4 runs (local, Node v22.18.0, synthetic or scaled inputs, raw receipts in the ANALYST row124b evidence folder).**

| Run | Actual start → end, Dec 23 UTC | Command | Receipt SHA-256 | Observed |
|---|---|---|---|---|
| 124b-A2-T4 | 07:29:46.443 → 07:29:46.754 | `node scripts/analysis/row124b-observation-fixture.mjs`, read `cleanupChain` | `017d404d65d0712a2917401686b06941193e6d42d5756fdd5665625c055bb128` | Exit 0. Chain located with crypto lateness 0, 3,000, 0 ms; eight refusals with the reasons above. |
| 124b-A2-T5 | 07:29:46.940 → 07:29:49.771 | `node scripts/analysis/row124b-interval-probe.mjs` | `66715f76e965dcd67a3b9f58a65c97a0bc6b1aee456b43c2eb9fcb1411370792` | Exit 0. Starts 450, 655, 955, 1,163, 1,367 ms; fixed-phase error 363 ms at fire 4; same-turn late timer's next gap 204 ms. Five earlier local runs also passed. |

**AUDIT AIDS RUN — standalone fixture and probe.** Working HEAD `f14d92258d82946a3a99ebe64dc92bf069bd25e6`, the fixture change uncommitted and the probe untracked at the time of the reads.
- `node scripts/crew-tooling/code-refs.mjs locateCleanupChain --file scripts/analysis/row124b-observation-fixture.mjs`. Header `tool=code-refs.mjs, tool_version=1.0, ts_version=5.6.3, program_files=1470`. It returned `no top-level declaration of "locateCleanupChain" found`, because the fixture is outside the TypeScript programs. Direct inspection followed its one caller, `checkChain`, in the same file.
- `node scripts/crew-tooling/code-refs.mjs ohlcCache --file server/services/ohlc-cache.ts` and `… xstockOhlcCache --file server/services/xstock-ohlc-cache.ts` (same header): 18 and 15 references, every one followed in item 1 above.
- `node scripts/crew-tooling/census.mjs --path scripts/analysis/row124b-observation-fixture.mjs`. Header `CENSUS row124b-observation-fixture at f14d92258 + uncommitted changes (working tree)`. Not reached from any start file; no entry points. Census reads `git status --untracked-files=no`, so the untracked probe did not mark the tree. For the probe it printed `ERROR: --path scripts/analysis/row124b-interval-probe.mjs is not a tracked file`; direct inspection: a standalone script with no importers, run by hand.
- `node scripts/crew-tooling/history.mjs <path> --ref origin/migration/aws-supabase` (ref `0179af8e7`): the fixture has one commit, `507d47a8d` `P19-B-DROUGHT-2`, unattributed by the tool; no `RUNNING_ISSUES`, `DECISIONS` or deleted-log entries. The probe has no history (new path). No ledger zero is used as evidence of absence.

1. **Value lists.** No TypeScript or database enum is involved. The two cache kinds are compared by hand with the two constructors.
2. **Literal copies.** The 600,000 ms literal appears at the two constructor lines only; the fixture's cadence matches both.
3. **Properties and fields.** Boot, kind, generation, arm time and callback start, end and evictions are each checked, and each check is mutation-proved.
4. **Sibling labels.** A crypto callback cannot satisfy an xStock occurrence; the kinds are matched separately.
5. **Observation meaning.** A zero-eviction callback counts only with a recorded start, end and count of zero; a missing log line is not a zero.
6. **Error paths.** Missing, early, beyond-cadence, unfinished, duplicate, unexpected, wrong-identity and uncounted callbacks each stay inconclusive.
7. **Library behaviour.** Node's repeat rescheduling is read from the serving v20.20.0 and local v22.18.0 runtimes' source and measured locally by the probe, with a fixed-phase negative control. The bundler's lazy initialization is read from the serving bundle. Not established: behaviour across a wall-clock step, process suspension or a different Node major version.
8. **Scripts.** Both changed files are JavaScript outside the TypeScript programs and were read and run directly. The census output does not state its `scripts/` exclusion; it is stated here.

REVIEWER: claim-only · Node repeat rescheduling, one scheduler per cache, no other cleanup/shutdown caller · hits: serving Node is v20.20.0, not v22; the prewarm script also runs in-process; the xStock timer arms lazily; a callback shorter than the cadence does not move the phase · re-derived y (staging runtime source, staging bundle, `session-lifecycle-controller.ts:146-148`).

In plain language: each cache tidies itself every ten minutes, but Node counts the next ten minutes from when the last tidy-up actually started, so one delayed tidy-up pushes every later one back. The live run therefore has to record every tidy-up as it happens, rather than predicting them from the first one. Timing collection, serving instrumentation, the full sweep and the pilot keep their separate gates. KD-226 follows row 124b closure.


##### Dec 23 Langston ruling on 124b-A2 — approved, amended text r2

**Ruling.** Langston, 11:00:27 UTC, Discord `1585250731785453610`, replying to the re-sent request `1585225838054482073`: **APPROVED, items 1 and 2.** He re-read both constructor lines and the caller census at `339f245ddeb47e6a6e8b738c61b014165b2fbb6a`, with a positive control (18 and 14 member references; `this.cleanup()` matched three other classes). He ran Node v22.22.1 himself. A 450 ms block at a 200 ms cadence gave starts 201, 651, 851, 1,052, 1,252. **A stall longer than one period produces no catch-up fires:** a 1,000 ms block gave 201, 1,201, 1,401, 1,602, 1,802, 2,002, one late fire and then a new anchor. He set four conditions on the text, none blocking, and tagged the v20.20.0 source read `RULED ON REPORTED FACT` for the serving runtime. ANALYST Claude folds them below. The proposed text in the checkpoint above stays as written, as the pre-registration record.

**Condition 1, the 205 ms, reconciled.** Both numbers measure start to start, and both follow one rule: the next fire is due one cadence after the previous fire's start, and fires on return when the callback itself runs past that. In `row124b-interval-probe.mjs` the loop is blocked *before* fire 1 (`busy(450)` outside the callback), so fire 1 starts at about 450 ms with a short callback and fire 2 starts 205 ms later (450 → 655). In Langston's shape the 450 ms block runs *inside* fire 1's callback, which starts on time at 201, so fire 2 fires on return at 651. The chain arithmetic in items 1–4 uses **start-to-start**. Item 1 captures both start and end; the end is used only for the completion rule (item 4) and the callback-outlasts-cadence case.

**Condition 2, the start clock.** Node takes `start` from the event loop's cached time immediately before the callback, so a reading taken inside the callback is later than that by an amount that grows under load. Load is the quantity graded here. Two consequences: lateness read from the in-callback value is overstated, and the 1 ms early tolerance can falsely refuse a real occurrence whenever the previous callback's in-callback lag exceeded the next one's. Local probe (Node v22.18.0, scratch, not a registered run): inside callback *n*, the interval handle's `_idleStart` held the event-loop start of callback *n*−1 (fire 1 read in-callback at 405 ms on `performance.now()`; callback 2 saw `_idleStart` 396 on the loop clock). Those are two clocks with different origins, so the 9 ms difference is not a measured lag. Resulting rule: **capture the loop time** (the handle's `_idleStart`, read at the next callback) **if the instrumentation review accepts an undocumented internal field pinned to the serving Node version; it is unverified on v20.20.0.** Otherwise the in-callback monotonic reading is declared a proxy. The early-start tolerance becomes a declared proxy bound fixed before the read, not 1 ms, and an occurrence outside it stays inconclusive.

**Condition 3, one chain per process instance.** No caller reaches `shutdown()`, so a process restart is the only event that breaks a chain. A restart inside the read window starts new chains for both caches, each from its own constructor arm (item 6), and the two sides of a restart are never bridged. The instance is pinned from the deploy record, the PM2 restart counter and PID, and the reflog of the deployed sha, never inferred from the window.

**Condition 4, the two chains are independent.** Each cache arms its own timer at its own constructor. The crypto cache arms during other modules' startup; the xStock cache arms on its first dynamic import, possibly after boot. The two-cleanup sweep may not assume the chains are in phase or keep a fixed offset. Each carries its own lateness.

**Library behaviour added to item 2 (Langston's run).** A stall longer than one cadence produces a single late fire and no catch-up fires. **A stall therefore lowers the number of cleanup footprints in a window, so no footprint floor or expected count may be derived from window length ÷ 600 s.** The count comes off the observed chain alone.

**Amended 124b-A2 text (r2), as approved.**
1. The due time of every cleanup after the first is the previous actual start plus 600 s, start to start. Serving evidence captures every callback's start, end and eviction count, zero included. One arm receipt locates only the first occurrence.
2. The two-cleanup sweep under 124b-A1 item 2 and (100')/(103') uses the observed start chains of both caches, each with its own measured lateness, and assumes no phase relation between them. A fixed-phase placement may illustrate a possibility but may not grade a window. A stall produces no catch-up fires, so no count is derived from window length. The 120-per-arm and 600-per-side floors and the stall-band union prediction apply to the chain-derived footprints.
3. A callback one full cadence or more after its due time is refused as indistinguishable from a skipped occurrence. Such a stall would also void the hour under the existing timeout rule.
4. The read extends past the last due occurrence until that callback completes, or the result stays `inconclusive — timer-unlocated`. Early-start tolerance: 1 ms on captured loop time, the chain's only clock (Step 2 fold F-2/F-3; the proxy grades nothing).
5. `shutdown()` cancellation needs no serving capture while the serving build has no caller. A build that adds one reopens this item.
6. Each arm is captured in its constructor, because the xStock timer can arm after boot. All times are on the one monotonic clock 124b-A1 already requires. Behaviour across a wall-clock step or process suspension is not established.
7. Chains are partitioned by process instance. A restart inside the read starts new chains, and the two sides are never bridged (condition 3).

**Line drift since the census (re-read at shared `7b7413e81`).** B-ORCH-BAR-TIME `0919b7be8` changed `ohlc-cache.ts` today, types only: the cached bar type was exported and renamed and its index signature removed. The crypto timer moves from `:63` to `:66` and `shutdown()` to `:150-153`; their text is unchanged. `xstock-ohlc-cache.ts:197` is unchanged. The serving build `bf656884c` keeps the census lines. Before booking, the timing read re-checks the serving build of the chosen hour against these lines.

**Fixture follow-up, owed before any timing booking.** `locateCleanupChain` applied a 1 ms early tolerance by default (no caller overrode it) and recognized only boot identity as an instance. Before the timing method is booked, it takes a declared tolerance parameter and a restart-in-window refusal, each mutation-proved like the checkpoint's six. This is offline work under this row.

**Done, December 23 (offline, synthetic inputs).** `scripts/analysis/row124b-observation-fixture.mjs`:
- **Declared tolerance.** The bound has no default. A missing, non-integer or negative bound refuses the read as `undeclared-tolerance`, and the output records the bound used. A start 4 ms before due is refused at 1 ms and located under a declared 5 ms proxy bound.
- **One instance per chain.** The caller passes restart instants pinned from the deploy record and PM2 counter. Any restart in (0, read cutoff] refuses the read as `restart-in-window`. That includes one exactly at the cutoff; one 1 ms after the cutoff leaves the read intact. An unreadable restart list refuses as `restarts-unreadable`. A callback from another boot inside the read is now `restart-in-window`, not `wrong-identity`. Each instance is graded by its own call, with the read cut at the restart.
- **Mutation proof.** Seven temporary copies each fail an assertion: default tolerance restored, negative tolerance accepted, restart check removed, restart at cutoff excluded, other boot read as a stray identity, unreadable restart list ignored, and the tolerance ignored in favor of a fixed 1 ms. The checkpoint's original chain checks and the observation and timing checks still pass.

| Run | Actual start → end, Dec 23 UTC | Command | Receipt SHA-256 | Observed |
|---|---|---|---|---|
| 124b-A2-T6 | 19:54:16.369 → 19:54:16.689 | `node scripts/analysis/row124b-observation-fixture.mjs` (Node v22.18.0, working tree on `2e6ffd443` plus this change) | `822014bd1ea3267b7e84489ad8859d9333d7f11c92e5bda960b8c5e327966253` | Exit 0. Seven new refusals with the reasons above; `proxyBound` and `restartAfterRead` located. |

Not established: how a real restart's last callback appears in serving evidence (the killed callback is expected to read `unfinished`), and the proxy bound's value, which is set at the instrumentation review.

**Noted, not placed (Langston's §13 disposition).** The crypto cache has a `shutdown()` that clears the interval (`ohlc-cache.ts:147-150` at `339f245dd` and the serving `bf656884c`; `:150-153` at shared `7b7413e81`); the xStock cache has none, and nothing calls either. Disposition: **no work.** An unexercised `clearInterval` guard on a module singleton is not legacy, and this study depends on it staying uncalled (item 5).

##### Dec 23 Step 2 offline checkpoint — the start clock settled, the serving-instrumentation plan, and the paper pre-SQE question

ANALYST Claude (S10, KD-254), on PM Claude's 21:07 UTC instruction: offline only, no staging read, booking or instrumentation. For Langston as one item. Three parts.

**1. Condition 2, the start clock — settled by the implementing line on the serving Node v20.20.0; measured on v22.18.0 as corroboration.**
- **Source, Node v20.20.0 tag, `lib/internal/timers.js` (read verbatim from the tag):** `listOnTimeout` reads `start = binding.getLibuvNow()` for a repeat timer immediately before `timer._onTimeout()`, with only `emitBefore` between; the `finally` block runs `insert(timer, timer._idleTimeout, start)`, and `insert` assigns `item._idleStart = start`. `runNextTicks()` runs before each later timer in the same list, so a `process.nextTick` queued inside a callback runs after that callback's `finally`. `src/timers.cc` `GetLibuvNowImpl` returns `env()->GetNowUint64()`. **Mechanism (Langston re-read at the v20.20.0 tag, `src/env.cc:1487-1488`):** `uv_update_time(event_loop())` is the first statement of `GetNowUint64`, then `uv_now` minus `timer_base`. So the start is a fresh read under every load shape, by the line, not by the sample below.
- **Measured, `scripts/analysis/row124b-loop-time-probe.mjs` (new), Node v22.18.0, 200 ms cadence.** (a) Inside callback *n*, `_idleStart` holds start *n*−1 — the one-occurrence lag condition 2 recorded. (b) **A `process.nextTick` queued inside callback *n* reads start *n*, in the same turn**, so the instrument does not need the next callback (and the last callback before a restart is not lost to the lag). (c) On the loop clock every start-to-start gap is ≥ the cadence, exactly, so a 1 ms early tolerance on loop time is safe. (d) **Corroboration of the mechanism, at one load shape only:** in 10 of 10 paired rounds a sibling timer in the same list blocked 150 ms first; the timer under test started 152–166 ms late (positive control: the block preceded it), yet its offset (in-callback `performance.now()` minus loop start) stayed within 0.6 ms of the unloaded median (v22.18.0). The loaded offsets span 1.00 ms (8.23–9.23) against 0.96 ms unloaded; this sample does not show that load leaves the spread unchanged. (e) Over 30 unloaded fires the offset spread is 0.96 ms (min 8.19, median 8.70, max 9.15, v22.18.0); with an `AsyncLocalStorage` context active, 0.98 ms (v22.18.0). (f) Negative control: clearing the timer inside its callback skips the re-insert, so that fire's nextTick read returns the previous start.
- **What that changes in condition 2.** Its premise was that an in-callback reading trails the loop start by an amount that grows under load. The fresh read at `env.cc:1487-1488` means it does not: load makes the start late and both clocks see the same lateness. **SUPERSEDED BY THE STEP 2 FOLD BELOW** (the 2 ms declared bound was sent back): loop time through the nextTick read is the chain's only clock; the in-callback monotonic start is logged beside it as a cross-check. The probe still runs once on Node v20.20.0 (standalone, not the application) before the booking read; it now confirms the line rather than choosing the method.
- **Mutation proof.** Three temporary copies each fail: no block (assertion 4, lateness 4 ms < 150), the current start read in-callback instead of through the nextTick (assertion 1/2 at fire 2), and the clear deferred out of the callback (assertion 5).

| Run | Actual start → end, Dec 23 UTC | Command | Output SHA-256 | Observed |
|---|---|---|---|---|
| 124b-A2-T7 | 21:09:40.327 → 21:09:51.174 | `node scripts/analysis/row124b-loop-time-probe.mjs` (Node v22.18.0) | `8229623eda775cb001090012bb56fe36b9b0e629e6e7d097e73352afaf5aefda` | Exit 0. Offset spread 0.96 ms; paired lateness 152–166 ms, offsets 8.23–9.23 ms |
| 124b-A2-T8 | 21:09:53.328 → 21:10:04.178 | same, `--hooks` | `cde751ebacded2b13ad8010af301fa2d7fbda242913f9e5185aef3e2ba4c4721` | Exit 0. Offset spread 0.98 ms; paired lateness 152–176 ms |

**2. The serving-instrumentation plan the timing read needs (a plan, not a build; it ships only through its own reviewed increment).**
- **Arm receipt, in each constructor** (`ohlc-cache.ts:66` at shared, `:63` on serving `bf656884c`; `xstock-ohlc-cache.ts:197`), immediately after `setInterval`: one line `[ROW124B-TIMER] event=arm kind=<crypto|xstock> instance=<pid>:<performance.timeOrigin> loop=<handle._idleStart> mono=<performance.now()>`. The pair gives the instance's loop-to-monotonic offset at arm.
- **Every cleanup:** the callback becomes `mono0 = performance.now(); n = this.cleanup(); mono1 = performance.now(); process.nextTick(() => log(event=run, kind, instance, loop=handle._idleStart, mono0, mono1, evictions=n))`. `cleanup()` returns its removal count; **zero is logged**, where today both caches log only when something was removed (`ohlc-cache.ts:135-137`, `xstock-ohlc-cache.ts:885-887` at shared), so a quiet cleanup is invisible. *(The `loop=unavailable` guard that stood here detected a failure that does not occur; replaced in the fold below.)*
- **One chain per process instance:** `instance` is the pid plus the process's time origin, pinned at read time against the deploy record, the PM2 restart counter and the reflog (condition 3). The chain check already refuses a restart inside the read.
- **Stream:** `console.warn`, so the lines land in the long-retained error stream, not the short-lived output stream.
- **Cost to the running app:** per cache, one extra line every 600 s (about 144 a day, ~150 B each: ~43 KB a day for both caches together), two monotonic clock reads and one nextTick per 10 minutes. No new timer, no database write, no change to what either cache evicts.
- **Removal:** the lines are study instrumentation. They are removed at this batch's close through rule 18 unless the reviewed close keeps them, and that is decided then, not now.

**3. Paper rejections before the SQE — covered by the decided capture, no widening needed.** For xStock there is one evaluation and it is the VTS (§0 above): market hours, the global and pattern filters, MCE, the family IMF, the strategies, the target/fill/net-EV checks and TCL all run before the hand-off to the active engine, where the SQE first applies. So every xStock pair that paper trading could have taken and did not, short of the SQE, was refused inside that one shared evaluation. Its later stages are already written (24 h to Dec 23 ~21:00Z: `strategy_internal` 813,123 rows, the `sqe`-labelled target/fill/net-EV refusals 9,491, `tcl` 6,464); **the pre-filter refusals are the only stage with no record (capture pack §3), and the reason is in the code: all seven `capturePreFilterReject` sites (`market-scanner.ts:869, 876, 883, 1024, 1032, 1040, 1048` at `17f6dea84`) hardcode `assetClass: 'crypto_spot'` — the capture was built for crypto and never extended (Langston re-read). KD-225 option B's mandatory part (i) builds exactly that, keyed by the evaluation id + lane.** Capture is gated on the engine being active (am.6, `!isPassiveLearning`), which is the state the paper run is in. **A requirement on part (i), not a construction fact:** the xStock pre-filter refusal record stamps `mode` the way the crypto sites do, `tradingModeToRunMode(mode)` from the engine's run mode (`market-scanner.ts:869`), so in paper active trading it reads paper. Row 124c joins these rows on the evaluation id + lane, never on `mode`. The xStock evaluation-id mint site is still owed at this row's Step 2 (capture pack §5, `NOT RE-READ`).

**AUDIT AIDS RUN — the probe.** HEAD `44db299e0`; the probe is a new untracked file at the time of the runs. `census.mjs --path` refuses untracked paths, so direct inspection: a standalone script, no importers, run by hand. The cache constructors and `cleanup()` bodies were re-read at shared for item 2. Blind-spot lines: (1) value lists N/A — no enum; (2) literal copies: the 600,000 ms literal at the two constructor lines only, unchanged; (3) fields: `_idleStart` is an undocumented Node field, version-pinned in item 1; (4) sibling labels: the two kinds logged separately; (5) observation meaning: a zero-eviction run is a logged zero, a missing line is not; (6) error paths: an unavailable loop read is logged and falls to the proxy; (7) library behaviour: Node timers read at the v20.20.0 tag (fresh read confirmed at `env.cc:1487-1488`) and measured on v22.18.0; (8) scripts: the probe is outside the TypeScript programs and was read and run directly.

In plain language: the ten-minute tidy-ups can be timed on the event loop's own clock, read straight after each tidy-up rather than at the next one, and an ordinary clock reading inside the tidy-up turns out to be almost as good, within about a millisecond. The live app would need one extra log line per tidy-up. And the paper-trading rejections before the SQE are already covered by the capture the group agreed: for xStock they all happen in the one shared evaluation, and the only missing piece, the pre-filter refusals, is the part that capture builds.

##### Dec 23 Step 2 ruling (Langston 21:39Z, Discord `1585410876377141354`, at `17f6dea84`): PROCEED on items 1 and 3, CHANGES on the 2 ms bound — folded

Disposition: all folds into the work in hand. His re-reads at the v20.20.0 tag: `env.cc:1487-1492`, `timers.cc:40-42`, `timers.js:366-369, 544-547, 570-575, 584-587`.

| # | his point | fold |
|---|---|---|
| F-1 | Freshness rests on `env.cc:1487-1488`, not the n=10 sample; drop the `NOT RE-READ` | done in item 1 above; (d) is corroboration; the loaded spread (1.00 ms) is stated, not called unchanged |
| F-2 | The 2 ms bound came from the wrong population (standalone, 200 ms, v22.18.0) and named no quantity | **no declared bound, and no tolerance on the proxy (option (a), Langston confirmation round).** The per-instance spread of in-callback start minus loop start is a **reported cross-check**, not a tolerance (a bound derived from the window it grades could never refuse anything in it). **The only gate on it is the pre-registered 2 ms ceiling:** an instance whose spread exceeds 2 ms is refused, never stretched |
| F-3 | Clock mixing inside a chain carries the whole offset (~8.7 ms on v22.18.0; not transferable to v20.20.0 because `timer_base_` and `performance.timeOrigin` are pinned at different boot moments, `env.cc:814`) | **one clock per chain: loop time.** Gaps are start-to-start on loop time only, where the per-process offset cancels. A chain with any occurrence lacking a loop reading is refused whole; no gap is ever taken across clocks. Absolute comparisons (window edges, the deploy record, restart stamps) use a wall-clock reading `wall=Date.now()` added to the arm and run lines, never the monotonic proxy |
| F-4 | The `loop=unavailable` guard detects a failure that does not occur; the real one is a stale integer start when the interval is cleared inside its callback (`timers.js:585`, `_idleTimeout === -1`) | the run line logs `prev=<the _idleStart it replaced>`; **a start that does not advance is its own typed refusal, `start_not_advanced`**, not a cadence fault. Reachable only in the crypto cache (`ohlc-cache.ts:150-157` at `b7d95120e`, `shutdown()`, with `clearInterval(this.cleanupInterval)` inside it; Langston re-read); the xStock cache has no `clearInterval` and no `shutdown()` |
| F-5 | xStock's `removed` sums two maps (`xstock-ohlc-cache.ts:873-878` cache, `:879-884` availabilityCache) | split into `evictions_cache` and `evictions_availability` |
| F-6 | Never reconcile the new `console.warn` line against the existing `console.log` line | stated: different streams, different retention |
| F-7 | Item 3: put the mechanism of the absence in the text; the mode stamp is a design requirement on part (i) | done in item 3 above |
| F-8 | The probe was not in the tree at `17f6dea84` | **it is:** `scripts/analysis/row124b-loop-time-probe.mjs`, blob `28feb965851fad426706e13a34da24ba8b728c42`, committed at `c8bfd106a`, an ancestor of `17f6dea84` (`git ls-tree 17f6dea84 -- scripts/analysis/row124b-loop-time-probe.mjs`). Its assertions can be re-run |
| F-9 | Name the runtime beside every offset figure | done: v22.18.0 on each probe figure; serving is v20.20.0 |

**The run line, as folded:** `[ROW124B-TIMER] event=run kind=<crypto|xstock> instance=<pid>:<performance.timeOrigin> loop=<_idleStart, read in the nextTick> prev=<the replaced _idleStart> mono0 mono1 wall evictions_cache [evictions_availability, xstock only]`. **The arm line:** `event=arm kind instance loop mono wall`.

**Confirmation round (Langston, Discord `1585414986266705931`, ruling on `b7d95120e`): CONFIRMED F-1 and F-3 to F-9; F-2 text corrected above to option (a); his attack on wall-clock answered and folded.** He re-read F-4 and F-5 at the ref, and retracted his F-8 (an adjacent-object read of "untracked at the time of the runs"; his ledger 233).
- **W-1, wall-clock is the anchor for placement, and only for placement.** Window edges, the deploy record, the PM2 restart counter and the reflog are wall-time stamps, so only wall can be compared with them. Durations stay on loop time; the chain arithmetic never reads wall. **Stated bound:** wall places a loop-time chain against second-grained stamps; it is never asked to resolve milliseconds. **Run lines are ordered by `loop` and placed by `wall`**, so a backward step cannot invert their order.
- **W-2, a typed refusal `wall_step`, scoped to the absolute leg only.** `wall − loop` per occurrence is a series read off the same line; a jump in it is a step. It refuses the placement, never the cadence.
- **W-3, no `wall_step` threshold is pre-registered yet.** Staging runs `systemd-timesyncd` on `ntp.hetzner.com` with a frequency correction of −17.007 ppm (Langston, measured; ≈10.2 ms per 600 s). Whether that correction moves wall alone (so `wall − loop` walks each occurrence) or the timekeeper behind both clocks is a **HYPOTHESIS** — no implementing line cited. The first read logs the offset series and reports its spread; the threshold is set from that spread, before any graded read.
- **W-4,** the main step location (first sync at boot) already falls inside the restart window the fixture refuses (`restart-in-window`, condition 3).
- **Not named in advance:** a hypervisor pause would show as loop time standing still while wall advances (the same series, opposite sign). Measured if it appears.

**The run line, final:** `[ROW124B-TIMER] event=run kind instance loop prev mono0 mono1 wall evictions_cache [evictions_availability]`; typed refusals `start_not_advanced` (cadence leg) and `wall_step` (placement leg).

##### Dec 24 Step 2 offline checkpoint — the fixture carries the confirmed timing method

ANALYST Claude (S10, KD-254), PM Claude's 23:20Z instruction: offline, synthetic inputs, no staging read or booking. `locateCleanupChain` in `scripts/analysis/row124b-observation-fixture.mjs` now grades the run line as confirmed (`1585414986266705931`):
- **Loop time is the chain's only clock.** `startMs` is the captured loop start; the declared tolerance stays a caller parameter (the study declares 1 ms).
- **`start_not_advanced`**, its own refusal, checked before cadence: a start at or below the `prev` it replaced (an interval cleared inside its own callback). Checked first because the stale start would otherwise read as `early`.
- **Proxy cross-check.** The per-instance spread of in-callback monotonic start minus loop start, across both kinds, is reported as `proxySpreadMs`; its only gate is the pre-registered 2 ms ceiling (`PROXY_CEILING_MS`, not a parameter). Exactly 2 ms is admitted; 2.5 ms refuses as `proxy-spread-over-ceiling`; a run with no monotonic reading refuses as `proxy-unreadable`.
- **Placement leg, separate from cadence.** `wall − loop` per run is read as a series; the result carries `offsetSpreadMs` and `maxStepMs`. With no threshold declared (W-3), it reports the series and places nothing (`unthresholded — series reported`). A declared threshold refuses on a larger step (`refused — wall_step`) and leaves the cadence disposition `located`; a negative one refuses as `undeclared-wall-threshold`; a missing wall reading refuses placement only.
- **xStock removals split** (F-5): `evictionsCache` for both kinds and `evictionsAvailability` for xStock; a missing count is `no-count`.
- **Mutation proof.** Nine temporary copies each fail an assertion: start_not_advanced disabled; ceiling made inclusive; ceiling refusal dropped; missing monotonic reading ignored; wall threshold ignored; a wall step pushed onto the cadence refusals; xStock availability count not required; negative threshold accepted; missing wall reading ignored. The earlier chain, observation and timing checks still pass.

| Run | Actual end, Dec 24 UTC | Command | Output SHA-256 | Observed |
|---|---|---|---|---|
| 124b-A2-T9 | 23:23:19 | `node scripts/analysis/row124b-observation-fixture.mjs` (Node v22.18.0, working tree on `1414ba1a0` plus this change) | `e23cc1f69ff17f66d0758b710ce112e04932b8d6ff6975614d24d6d7b1ddf0db` | Exit 0. Four new refusals and four placement dispositions as above |

Not established: the real offset spread on serving (the first read reports it, and the `wall_step` threshold is set from it before any graded read), and the v20.20.0 probe run, still owed before booking.

##### Dec 24 Step 2 ruling (Langston, Discord `1585448678888308751`, at `e01d89726`): PROCEED on the method, CHANGES on three items — folded

He re-ran the fixture at the ref (Node v22.22.1, stdout byte-identical to T9) and wrote his own nine mutations: 9/9 fail on an assertion. Disposition: all three fold into the work in hand.
| # | his point | fold |
|---|---|---|
| C-1 | An empty read passed: no due occurrence gave `located`, and with a threshold `placed` on `maxStepMs 0`; one run did the same. Reachable through the per-instance rule (an instance restarted near the window edge) | an armed kind whose read holds no due occurrence refuses as `no-occurrence`; `placed` needs at least one step, otherwise `refused — no-step` |
| C-2 | Spread and worst step cannot tell a spike from a persistent step, a −17 ppm walk is not recoverable from them, and `Math.abs` dropped the sign separating an NTP step from a pause | the placement result returns the **signed** series (`kind`, `loopMs`, `offsetMs`, ordered by loop time) and signed `steps`; worst step stays absolute. Cases: spike `[0, 120, −120, 0, 0]`, persistent step `[0, 120, 0, 0, 0]`, pause `[0, −120, 0, 0, 0]`, all with the same worst step |
| (a) | One series per instance is right, but only if `wall` is read at the same point as `loop`; read at emit, body durations alone gave an 80 ms spread on a clean instance | **`wall` is read at callback entry, beside `mono0`, never at emit.** A case varying body duration only reports a flat series |
| (b) | Refusing on a missing monotonic reading is right (the ceiling is a gate); the comment "a cross-check only" read as ungated. A missing `prev` refused nothing | comment now says reported and gated by the 2 ms ceiling; a missing `prev` refuses as `prev-unreadable` on the cadence leg. **Stated (split per Langston F-4, below): `start_not_advanced` re-types a case `early` already catches** (`dueMs` is the accepted previous start + cadence, so start ≤ prev implies start ≤ due − cadence) and keeps the F-4 discriminator from vanishing silently; **`prev-unreadable` catches a case nothing else catches** (an on-time chain with `prev` absent would otherwise be `located`) |

**The run line, amended:** `[ROW124B-TIMER] event=run kind instance loop prev mono0 wall0 mono1 evictions_cache [evictions_availability]` — `wall0 = Date.now()` taken immediately after `mono0` at callback entry. The arm line keeps `loop mono wall`, all read at arm.

**Mutation proof.** Thirteen temporary copies each fail an assertion: the nine above plus an empty read located, placed without a step, unsigned steps, and a missing `prev` ignored.

| Run | Actual end, Dec 24 UTC | Command | Output SHA-256 | Observed |
|---|---|---|---|---|
| 124b-A2-T10 | 00:08:18 | `node scripts/analysis/row124b-observation-fixture.mjs` (Node v22.18.0, working tree on `c44fa6586` plus this change) | `7263db6462772b25c4fa1ad28bf1185a93335f18897e90cb10714b4a38c2e739` | Exit 0. Signed series and steps as above; `no-occurrence`, `refused — no-step`, `prev-unreadable` located |

##### Dec 24 — the probe on the serving Node v20.20.0 (PM Claude cleared it, 00:23Z: option (a), probe only, not the timing booking)

Blob `28feb965851fad426706e13a34da24ba8b728c42` (`scripts/analysis/row124b-loop-time-probe.mjs`, unchanged; `git hash-object` of the piped copy matches), piped over stdin to `node --input-type=module -` as the `deploy` user on staging, working directory `/tmp`, nothing written, no app, database, `.env` or log access. One run of each form. Output hashes cover stdout, whose first line is `node -v`.

| Run | Actual start → end, Dec 24 UTC | Form | Exit | Output SHA-256 | Observed |
|---|---|---|---|---|---|
| 124b-A2-T11 | 00:21:47.924 → 00:21:58.733 | plain | 1 | `cfd9c424f7797bccdbbd4b6aa213c04bef5aa3f4ee09f461638d0be2016f8261` | v20.20.0. Chain 30 fires: offset min 1.60, median 2.33, max 2.93, **spread 1.33 ms**. Paired lateness 149–151 ms, offsets 2.12–3.04 ms. Control: stale start read (6034 = 6034). **fails: `4: round 8 lateness 149 < 150`** |
| 124b-A2-T12 | 00:21:59.168 → 00:22:09.852 | `--hooks` | 1 | `89633deef51628a179359d1997c812de569bf9dbe429cb395cdb68a34faac238` | v20.20.0. Chain spread **1.39 ms** (2.49–3.88, median 3.23). Lateness `[151, 151, 149, 150, 150, 150, 150, 150, 150, 150]`. Control stale (6039 = 6039). **fails: `4: round 3 lateness 149 < 150`** |

**Result, as measured (not tuned).** On v20.20.0, assertions 1 and 2 (in-callback read lags one occurrence; the nextTick read is current), 3 (loop-clock start-to-start gap never below cadence, the leg the 1 ms loop tolerance rests on), 5 (a callback that clears its own interval leaves a stale start — the `start_not_advanced` case) and the offset leg of 4 (every paired offset within 2 ms of the chain median) **passed in both runs**. **The positive-control leg of 4 failed by 1 ms in one round of ten, in each run:** B's loop start was 149 ms after A's due time against a 150 ms block.
- **What it does and does not touch.** That leg exists to prove the block preceded B, so a 1 ms shortfall weakens the evidence that the offset leg was measured under load in that one round; the other nine rounds per run show ≥150. It does not bear on the chain clock (assertion 3) or the stale-start case (5).
- **Cause: NOT ESTABLISHED, a hypothesis only.** The lateness is a difference of integer-millisecond loop readings and the block is timed on the sub-millisecond monotonic clock; how a 150 ms busy-wait can show as 149 on the loop clock is not traced to a line. Not tested; not tuned.
- **Measured difference from v22.18.0:** the v20.20.0 offset sits near 2.3–3.2 ms (v22.18.0: ~8.7 ms) with a similar spread (1.33/1.39 against 0.96/0.98 ms). Unloaded, standalone, 200 ms cadence: this is the probe's population, not the serving app's, and the serving spread is read at the first timing read against the 2 ms ceiling.

##### Dec 24 Step 2 ruling 2 (Langston, `1585453170165809163`, at `f62ab8255`): PROCEED, four changes folded in `c2b4481fb3d2e49dac3213d9869ccbab8b7b4c45`

*Record correction (Langston `1585457932550676542`, `1585458399900864523`):* my first dispatch named the fold `5ad22d483`, a pre-rebase local commit whose push was rejected; it was never on the branch and no mirror holds it. The fold on the branch is `c2b4481fb`. That the bytes are the same across the rebase is **ruled on reported fact**; what Langston measured and ruled on is the `c2b4481fb` blob (sha256 `5c71cdcf…`, 37,197 B, his run on Node v22.22.1 byte-identical to T13).

Langston re-ran T10 at the graded ref on Node v22.22.1 (stdout byte-identical) and wrote thirteen mutations of his own: ten killed, three survived. Each survivor now has a fence.

| Item | What he measured | Fold |
|---|---|---|
| F-1 | `Math.max(...steps)` without `abs` passed: the pause `[0,-120,0,0,0]` under a 50 ms threshold went `placed`, `maxStepMs 0` | new case `wallPauseRefused`: the pause under a declared 50 ms threshold refuses `wall_step`, `maxStepMs 120`, cadence leg `located` |
| F-2 | the order of `prev-unreadable` had no case: moved below `early`, an early start with `prev` absent grades `early` | new case `chainEarlyPrevUnreadable` asserts `prev-unreadable`; the comment states the order and why |
| F-3 | `loopMs: run.endMs` passed; the series assertion mapped only kind and offset | the series assertion now includes `loopMs` (each run's loop start) |
| F-4 | the (b) sentence said both refusals re-type an `early` case; that holds only for `start_not_advanced` | sentence split here (row (b) above) and in the fixture comment |

Run 124b-A2-T13: Node v22.18.0, exit 0, stdout sha256 `91d89b31e5b9feb971ccaa9e7f625e48e6688a2eff49a18507e160d70aa9501c`. Langston's three survivors, applied to temporary copies: dropping `abs`, `loopMs` from `endMs`, and `prev-unreadable` moved below `early` each exit 1 on an assertion. This round only added assertions and cases, so the thirteen earlier kills should still apply. **That is an inference, not a re-run:** Langston spot-checked four of the thirteen and they hold; the other nine were not re-run.


##### Dec 24 probe ruling (Langston, `1585455509606105269`): not a blocker, an instrument fault with an established cause; control restated

**What he established, on his own runs and citations** (probe blob `28feb965`): `_idleStart` is libuv loop time, `uv__hrtime(UV_CLOCK_FAST)`, which on Linux is `CLOCK_MONOTONIC_COARSE` when its resolution is at most 1 ms (staging: 1 ms). `performance.now()` and the spin run on `uv_hrtime()`, the precise clock. He measured coarse lagging precise by up to **1.8641 ms** over 300,000 paired samples on staging (Helsinki 1.4381 ms). One clock cannot produce 149: B's start read is at least `armedLoop + 200` before the 150 ms spin, so a single clock gives lateness ≥ 150 by construction. He reproduced the shortfall off v20 entirely: Node v22.22.1, 200 rounds, lateness `{149: 21, 150: 139, 151: 38, 152: 2}`, 21 of 200 under 150 (10.5 %), zero offset-leg failures. **Not a v20 property; the probe's arithmetic.** The T11/T12 offset figures and custody are marked by him RULED ON REPORTED FACT, not load-bearing for this ruling.

**Changes made (`scripts/analysis/row124b-loop-time-probe.mjs`), each from his ruling, `149` not one of them:**

| # | ruling | change |
|---|---|---|
| 1 | the bound sits at the hypothesis separation point | `latenessMs >= BLOCK_MS / 2` (75 ms): block-preceded-B ≈ 150 ms against stale/pre-block ≈ 0-1 ms; header comment names both clocks and the measured envelope |
| 2 | give the control a negative arm | one extra round where A fires and clears **without** blocking; asserts lateness `< BLOCK_MS / 2`; the raw series is printed, `blocked` flag per round |
| 3 | the `> 2` offset ceiling, stated as a multiple of the clock-source floor | `CLOCK_FLOOR_MS = 2` (measured max 1.8641 ms), `OFFSET_TOL_MS = 2 × CLOCK_FLOOR_MS` because the offset and the chain median each carry up to one floor of coarse lag; the bounds are printed in the output |

**The in-callback proxy has a clock-source error floor of about 0-2 ms that does not shrink with more samples.** At the 600,000 ms cadence that is about 3 ppm. The serving instrumentation, when PM places it, must not present the proxy as exact.

**Mutation checks on temporary copies (Node v22.18.0):** A blocks in the negative round too ⇒ exit 1, `4: negative round 11 lateness 156 >= 75 with no block`; B's start replaced by the pre-block value `armedLoop + CADENCE` ⇒ exit 1, `4: round 1 lateness 0 < 75; block did not precede B` and the offset leg (165.94 against median 8.52) in every blocked round.

**Re-run, local only (offline; NOT the serving runtime, which needs PM's clearance for the changed blob):** Node v22.18.0, working tree on `cc7be609e` plus this change. Stdout is `node -v` then the probe output; the hashes cover all of it.

| Run | Actual start → end, Dec 24 UTC | Form | Exit | Output SHA-256 |
|---|---|---|---|---|
| 124b-A2-T14 | 00:36:29.201 → 00:36:39.904 | plain | 0 | `658da86b313d49114c7648c52a09b6b688765d2f70afb582bfed9a4b8a0d8414` |
| 124b-A2-T15 | 00:36:40.016 → 00:36:50.652 | `--hooks` | 0 | `681a908688314493e64b4c0e8a6dd731888526708c3f725842f6c8305d9d14c5` |

T14 full stdout:
```
v22.18.0
{
  "node": "v22.18.0",
  "hooks": false,
  "cadenceMs": 200,
  "bounds": {
    "blockMs": 150,
    "lateBoundMs": 75,
    "clockFloorMs": 2,
    "offsetTolMs": 4
  },
  "chain": {
    "fires": 30,
    "offsetMs": {
      "min": 7.82,
      "median": 8.22,
      "max": 8.77,
      "spread": 0.95
    }
  },
  "paired": [
    {
      "round": 1,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 8.09
    },
    {
      "round": 2,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 8.5
    },
    {
      "round": 3,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 8.45
    },
    {
      "round": 4,
      "blocked": true,
      "latenessMs": 159,
      "offsetMs": 8.41
    },
    {
      "round": 5,
      "blocked": true,
      "latenessMs": 155,
      "offsetMs": 7.89
    },
    {
      "round": 6,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 8.02
    },
    {
      "round": 7,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 8.65
    },
    {
      "round": 8,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 7.88
    },
    {
      "round": 9,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 8.49
    },
    {
      "round": 10,
      "blocked": true,
      "latenessMs": 154,
      "offsetMs": 8.1
    },
    {
      "round": 11,
      "blocked": false,
      "latenessMs": 7,
      "offsetMs": 8.52
    }
  ],
  "control": {
    "inCallbackIdleStart": 6234,
    "tickIdleStart": 6234
  },
  "fails": []
}
```

T15 full stdout:
```
v22.18.0
{
  "node": "v22.18.0",
  "hooks": true,
  "cadenceMs": 200,
  "bounds": {
    "blockMs": 150,
    "lateBoundMs": 75,
    "clockFloorMs": 2,
    "offsetTolMs": 4
  },
  "chain": {
    "fires": 30,
    "offsetMs": {
      "min": 5.47,
      "median": 5.87,
      "max": 6.38,
      "spread": 0.91
    }
  },
  "paired": [
    {
      "round": 1,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 6.26
    },
    {
      "round": 2,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 5.76
    },
    {
      "round": 3,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 6.35
    },
    {
      "round": 4,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 5.5
    },
    {
      "round": 5,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 6.15
    },
    {
      "round": 6,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 5.84
    },
    {
      "round": 7,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 5.6
    },
    {
      "round": 8,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 6.31
    },
    {
      "round": 9,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 6.05
    },
    {
      "round": 10,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 5.49
    },
    {
      "round": 11,
      "blocked": false,
      "latenessMs": 8,
      "offsetMs": 5.87
    }
  ],
  "control": {
    "inCallbackIdleStart": 6248,
    "tickIdleStart": 6248
  },
  "fails": []
}
```

The negative round reads 6 ms here (Windows timer granularity); on Linux it is expected near 0-1 ms. The serving-runtime re-run (Node v20.20.0 on staging, same form as T11/T12) is the booking's own leg and lands here in full when PM clears it.

##### Dec 24 ruling 3 (Langston, `1585457932550676542`, at `cc7be609`): PROCEED on the fixture; F-5 and the leg-4 receipt folded

**F-5, the one survivor of his six mutations.** `loopMs: run.wallMs - WALL0` passed every assertion, because the series was asserted only in the flat case, where wall − `WALL0` equals the loop start. Fold: one `deepEqual` on the stepped case `wallPersistent`'s series (kind, loop start, offset). Run on Node v22.18.0: exit 0, stdout sha256 `91d89b31e5b9feb971ccaa9e7f625e48e6688a2eff49a18507e160d70aa9501c`, byte-identical to T13 (the change adds an assertion and prints nothing). His mutant on a temporary copy: exit 0 before the fold, exit 1 at the new assertion after it.

**Leg 4, the probe** (`scripts/analysis/row124b-loop-time-probe.mjs`). His ruling confirms the bound at `>= BLOCK_MS / 2` already folded at `ab3375bf0` (lateness 149 is the coarse-clock signature: a 1 ms tick plus truncation, measured on staging). Two additions from it:

| # | ruling | change |
|---|---|---|
| 1 | companion bound on the real elapsed: `armedPerf` was captured and never read | blocked rounds need `perfNow − armedPerf ≥ CADENCE + BLOCK_MS − CLOCK_FLOOR_MS` (348 ms); the negative round needs `< CADENCE + BLOCK_MS/2` (275 ms). Printed per round as `elapsedMs`. It does not replace the loop-time bound. |
| 2 | carry the measured `clock_getres` in the receipt | `--clock-res-ns=<n>` prints the run host's `clock_getres(CLOCK_MONOTONIC_COARSE)` beside `clockFloorMs`; Node cannot read it, so the staging run reads it with `python3 -c "import time; print(round(time.clock_getres(time.CLOCK_MONOTONIC_COARSE)*1e9))"` just before. Absent, it prints `null`. |

`BLOCK_MS` is unchanged at 150 and no tolerance was widened. Mutations on temporary copies: `armedPerf` shifted 100 ms later ⇒ exit 1, every blocked round "elapsed 254–256 < 348"; the negative round made to block ⇒ exit 1 on both negative-arm bounds (lateness 155 ≥ 75, elapsed 354.97 ≥ 275).

Runs on this working copy (Node v22.18.0, win32 x64, so `clockResNs` is null here and the negative round reads 6–7 ms from Windows timer granularity):
- **T16**, plain: exit 0, stdout sha256 `69d5a3f253605bd40c0adc3584f6c85072f258c6d35d9551f7f2630e72adf8b6`.
- **T17**, `--hooks`: exit 0, stdout sha256 `f3da1d7da81eabe8306d4f27d6c6d2128b5d9ff4d36c9d9fd26eb7bfc08d0396`.

T16 stdout:
```json
{
  "node": "v22.18.0",
  "hooks": false,
  "cadenceMs": 200,
  "platform": "win32 x64",
  "clockResNs": null,
  "bounds": {
    "blockMs": 150,
    "lateBoundMs": 75,
    "clockFloorMs": 2,
    "offsetTolMs": 4,
    "elapsedMinMs": 348,
    "elapsedNegMaxMs": 275
  },
  "chain": {
    "fires": 30,
    "offsetMs": {
      "min": 7.85,
      "median": 8.42,
      "max": 8.85,
      "spread": 1
    }
  },
  "paired": [
    {
      "round": 1,
      "blocked": true,
      "latenessMs": 155,
      "offsetMs": 8.18,
      "elapsedMs": 354.48
    },
    {
      "round": 2,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 7.87,
      "elapsedMs": 356.6
    },
    {
      "round": 3,
      "blocked": true,
      "latenessMs": 155,
      "offsetMs": 8.61,
      "elapsedMs": 355.07
    },
    {
      "round": 4,
      "blocked": true,
      "latenessMs": 155,
      "offsetMs": 8.19,
      "elapsedMs": 355.19
    },
    {
      "round": 5,
      "blocked": true,
      "latenessMs": 155,
      "offsetMs": 8.72,
      "elapsedMs": 355.71
    },
    {
      "round": 6,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 8.09,
      "elapsedMs": 355.82
    },
    {
      "round": 7,
      "blocked": true,
      "latenessMs": 155,
      "offsetMs": 8.17,
      "elapsedMs": 355.28
    },
    {
      "round": 8,
      "blocked": true,
      "latenessMs": 155,
      "offsetMs": 8.5,
      "elapsedMs": 354.87
    },
    {
      "round": 9,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 8.61,
      "elapsedMs": 356.54
    },
    {
      "round": 10,
      "blocked": true,
      "latenessMs": 155,
      "offsetMs": 8.8,
      "elapsedMs": 355.46
    },
    {
      "round": 11,
      "blocked": false,
      "latenessMs": 7,
      "offsetMs": 8.59,
      "elapsedMs": 206.97
    }
  ],
  "control": {
    "inCallbackIdleStart": 6241,
    "tickIdleStart": 6241
  },
  "fails": []
}
```

T17 stdout:
```json
{
  "node": "v22.18.0",
  "hooks": true,
  "cadenceMs": 200,
  "platform": "win32 x64",
  "clockResNs": null,
  "bounds": {
    "blockMs": 150,
    "lateBoundMs": 75,
    "clockFloorMs": 2,
    "offsetTolMs": 4,
    "elapsedMinMs": 348,
    "elapsedNegMaxMs": 275
  },
  "chain": {
    "fires": 30,
    "offsetMs": {
      "min": 6.51,
      "median": 7.02,
      "max": 7.47,
      "spread": 0.95
    }
  },
  "paired": [
    {
      "round": 1,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 6.97,
      "elapsedMs": 356.3
    },
    {
      "round": 2,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 7.01,
      "elapsedMs": 356.81
    },
    {
      "round": 3,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 7.02,
      "elapsedMs": 356.27
    },
    {
      "round": 4,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 6.75,
      "elapsedMs": 355.6
    },
    {
      "round": 5,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 6.9,
      "elapsedMs": 356.88
    },
    {
      "round": 6,
      "blocked": true,
      "latenessMs": 160,
      "offsetMs": 7.01,
      "elapsedMs": 359.85
    },
    {
      "round": 7,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 7.45,
      "elapsedMs": 356.56
    },
    {
      "round": 8,
      "blocked": true,
      "latenessMs": 153,
      "offsetMs": 7.31,
      "elapsedMs": 353.55
    },
    {
      "round": 9,
      "blocked": true,
      "latenessMs": 155,
      "offsetMs": 7.02,
      "elapsedMs": 355.19
    },
    {
      "round": 10,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 7.23,
      "elapsedMs": 356.68
    },
    {
      "round": 11,
      "blocked": false,
      "latenessMs": 6,
      "offsetMs": 6.86,
      "elapsedMs": 205.64
    }
  ],
  "control": {
    "inCallbackIdleStart": 6234,
    "tickIdleStart": 6234
  },
  "fails": []
}
```

The staging re-run on Node v20.20.0 (both forms, with `--clock-res-ns`) waits for PM's clearance, as before, and lands here in full.

**Hash custody (Langston `1585460980484149279`: the T14/T15 hashes have no verifier).** From T16 on, a published stdout hash is `sha256` of the exact bytes of `node <probe> [--hooks] > file`, which is the embedded JSON block plus one trailing `\n` (LF). Checked from the blob at `f4a17d9de`: T16 and T17 reproduce that way. **T14 and T15 used a different pipeline, `{ node -v; node <probe> [--hooks]; } > file` on Windows:** `node -v` writes its line with CRLF and the probe writes LF, so their hash is `sha256("v22.18.0\r\n" + the rest of the embedded block + "\n")`. Checked from the blob at `be0f61286`: that reproduces `658da86b…` and `681a9086…` exactly, and the capture files' first bytes are `v22.18.0\r\n{\n`. All four hashes stand; each now names the pipeline it covers.

### Dec 24 ruling 4 (Langston, `1585462908836380928`, at `f4a17d9de`) — PROCEED on the three folds; F-6 folded

Langston re-ran all three folds at the ref (Helsinki, v22.22.1): the F-5 kill is attributed to the new assertion alone; the companion bound's two arms are both falsifiable; the receipt prints `clockResNs` (1,000,000 ns there) and `null` when absent. He confirmed the probe blob PM was asked to clear was `58df66e3`.

**F-6 (his new finding from his own run):** `ELAPSED_MIN_MS = 348` sat on the expectation (~350 ms) with a 2 ms allowance, while the two hypotheses it separates are 150 ms apart (B after the block ~350, B not after it ~200). His worst measured margin was 1.4 ms, and on a host with a 4 ms coarse tick a correct run would fail: the T11/T12 shape again. **Folded, one line:** `ELAPSED_MIN_MS = CADENCE + LATE_BOUND_MS` (275), the same separation point the negative arm already used. The header now says why a floor is needed at all (two downward-truncated coarse reads can exceed the true interval by up to one tick, so the host tick sets the error, which is what the receipt records) instead of the earlier "never runs ahead" wording, which bounded the clock level, not the difference. `CLOCK_FLOOR_MS` stays only in `OFFSET_TOL_MS` (his ruling-3 note: no tightening without a measured reason).

| | before | after |
|---|---|---|
| `ELAPSED_MIN_MS` | `CADENCE + BLOCK_MS - CLOCK_FLOOR_MS` = 348 | `CADENCE + LATE_BOUND_MS` = 275 |
| probe blob | `58df66e3c5fb3c5b116daf5531f94e144f9c45ea` | `292c9fb19d863e62bf408b398a5554d424a5f364` |

**Runs on the folded probe (win32 x64, Node v22.18.0, `clockResNs` null; hash pipeline as T16, `node <probe> [--hooks] > file`):**

| run | form | exit | blocked lateness | blocked elapsed | negative lateness / elapsed | stdout sha256 |
|---|---|---|---|---|---|---|
| 124b-A2-T18 | plain | 0 | 153 to 159 | 352.43 to 359.18 | 8 / 208.1 | `d40e2f4de445bea1f75da0cec9185adbc6cbd1f0330f0bd5b7b676a08e81c594` |
| 124b-A2-T19 | `--hooks` | 0 | 153 to 159 | 353.54 to 359.21 | 8 / 208.41 | `76b69d2d3843e4679c233e5028729946f07a6205688a9aacfe6055d64d09cb8f` |

The smallest blocked-round margin over the bound goes from about 6 ms (T16 against 348) to 77.43 ms (against 275).

**Mutations, on temp copies of the folded probe:** `armedPerf = performance.now() + 100` (`:82`) gives exit 1, all 10 blocked rounds failing (`round 1 elapsed 257.58 < 275`), so no discriminating power is lost at 275. `if (blocked) busy(BLOCK_MS)` changed to `busy(BLOCK_MS)` (`:83`) gives exit 1 on both negative-arm bounds (`lateness 158 >= 75`, `elapsed 357.14 >= 275`).

The staging run on Node v20.20.0 (both forms, `--clock-res-ns`) still waits for PM's clearance, now for blob `292c9fb1`, and lands here in full.

Full stdout, T18 (plain), exactly the bytes hashed minus the final LF:

```json
{
  "node": "v22.18.0",
  "hooks": false,
  "cadenceMs": 200,
  "platform": "win32 x64",
  "clockResNs": null,
  "bounds": {
    "blockMs": 150,
    "lateBoundMs": 75,
    "clockFloorMs": 2,
    "offsetTolMs": 4,
    "elapsedMinMs": 275,
    "elapsedNegMaxMs": 275
  },
  "chain": {
    "fires": 30,
    "offsetMs": {
      "min": 6.57,
      "median": 6.92,
      "max": 7.51,
      "spread": 0.94
    }
  },
  "paired": [
    {
      "round": 1,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 7.19,
      "elapsedMs": 357.53
    },
    {
      "round": 2,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 7.42,
      "elapsedMs": 356.64
    },
    {
      "round": 3,
      "blocked": true,
      "latenessMs": 159,
      "offsetMs": 6.65,
      "elapsedMs": 359.18
    },
    {
      "round": 4,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 6.78,
      "elapsedMs": 355.89
    },
    {
      "round": 5,
      "blocked": true,
      "latenessMs": 153,
      "offsetMs": 6.61,
      "elapsedMs": 352.43
    },
    {
      "round": 6,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 6.91,
      "elapsedMs": 356.08
    },
    {
      "round": 7,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 6.81,
      "elapsedMs": 355.94
    },
    {
      "round": 8,
      "blocked": true,
      "latenessMs": 159,
      "offsetMs": 6.9,
      "elapsedMs": 359
    },
    {
      "round": 9,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 6.56,
      "elapsedMs": 356.8
    },
    {
      "round": 10,
      "blocked": true,
      "latenessMs": 158,
      "offsetMs": 6.65,
      "elapsedMs": 358.1
    },
    {
      "round": 11,
      "blocked": false,
      "latenessMs": 8,
      "offsetMs": 7.19,
      "elapsedMs": 208.1
    }
  ],
  "control": {
    "inCallbackIdleStart": 6257,
    "tickIdleStart": 6257
  },
  "fails": []
}
```

Full stdout, T19 (`--hooks`):

```json
{
  "node": "v22.18.0",
  "hooks": true,
  "cadenceMs": 200,
  "platform": "win32 x64",
  "clockResNs": null,
  "bounds": {
    "blockMs": 150,
    "lateBoundMs": 75,
    "clockFloorMs": 2,
    "offsetTolMs": 4,
    "elapsedMinMs": 275,
    "elapsedNegMaxMs": 275
  },
  "chain": {
    "fires": 30,
    "offsetMs": {
      "min": 12.59,
      "median": 12.99,
      "max": 13.79,
      "spread": 1.2
    }
  },
  "paired": [
    {
      "round": 1,
      "blocked": true,
      "latenessMs": 158,
      "offsetMs": 13.04,
      "elapsedMs": 357.95
    },
    {
      "round": 2,
      "blocked": true,
      "latenessMs": 158,
      "offsetMs": 13.11,
      "elapsedMs": 357.93
    },
    {
      "round": 3,
      "blocked": true,
      "latenessMs": 159,
      "offsetMs": 13.19,
      "elapsedMs": 359.21
    },
    {
      "round": 4,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 13.1,
      "elapsedMs": 357.18
    },
    {
      "round": 5,
      "blocked": true,
      "latenessMs": 159,
      "offsetMs": 12.6,
      "elapsedMs": 358.87
    },
    {
      "round": 6,
      "blocked": true,
      "latenessMs": 153,
      "offsetMs": 13.41,
      "elapsedMs": 353.54
    },
    {
      "round": 7,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 13.16,
      "elapsedMs": 357.59
    },
    {
      "round": 8,
      "blocked": true,
      "latenessMs": 157,
      "offsetMs": 13.38,
      "elapsedMs": 357.38
    },
    {
      "round": 9,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 13.32,
      "elapsedMs": 356.58
    },
    {
      "round": 10,
      "blocked": true,
      "latenessMs": 156,
      "offsetMs": 13.56,
      "elapsedMs": 356.93
    },
    {
      "round": 11,
      "blocked": false,
      "latenessMs": 8,
      "offsetMs": 13.08,
      "elapsedMs": 208.41
    }
  ],
  "control": {
    "inCallbackIdleStart": 6296,
    "tickIdleStart": 6296
  },
  "fails": []
}
```

##### Dec 24 — the probe at blob `292c9fb1` on the serving Node v20.20.0 (PM Claude cleared it, 01:12Z, `292c9fb19d863e62bf408b398a5554d424a5f364`)

Same form as T11/T12: the blob read with `git show HEAD:scripts/analysis/row124b-loop-time-probe.mjs` (`git hash-object` of the piped copy = `292c9fb1`), piped over stdin to `node --input-type=module -` as the `deploy` user on staging, working directory `/tmp`, nothing written, no app, database, `.env` or log access. One read-only `python3` `clock_getres` before each run. Output hashes are SHA-256 of the exact stdout bytes received (LF only): the `node -v` line, then the probe's block, then one LF. Plain twice (limit two), `--hooks` once.

| Run | Actual start → end, Dec 24 UTC | Form | Exit | Output SHA-256 | Observed |
|---|---|---|---|---|---|
| 124b-A2-T20 | 01:28:10.656 → 01:28:21.725 | plain | 0 | `a9f99fd6c93c5cf695b542e7d0b50f54edc7152a676e733fd366295f935dc226` | `clockResNs` 0. Chain 30 fires, offset spread **1.61 ms** (3.03–4.64). Blocked rounds (10): lateness 150–151, elapsed 350.39–351.22. Negative round 11: lateness 1, elapsed 200.44. `fails: []`. |
| 124b-A2-T21 | 01:28:48.332 → 01:28:59.163 | `--hooks` | 0 | `7e8851271ec8bc0ad28013850d0e1596637f5b46be8d48dbf7e20fc59edd514d` | `clockResNs` 1000000. Chain 30 fires, offset spread **0.91 ms** (3.12–4.04). Blocked rounds (10): lateness 150–151, elapsed 349.46–350.77. Negative round 11: lateness 1, elapsed 200.45. `fails: []`. |
| 124b-A2-T22 | 01:28:59.620 → 01:29:10.566 | plain | 0 | `639b924e7a264446b70f28e7266928381e0b53818c2e668015bdff60ca2a7e6b` | `clockResNs` 1000000. Chain 30 fires, offset spread **1.16 ms** (2.98–4.14). Blocked rounds (10): lateness 150–151, elapsed 349.4–350.83. Negative round 11: lateness 0, elapsed 200.42. `fails: []`. |

**Result, as measured (not tuned): every assertion passed on the serving runtime, both forms.** Smallest margins on the separation point (275 ms): blocked elapsed minimum 349.40 (T22), **74.40 ms** above it; negative elapsed maximum 200.45 (T21), **74.55 ms** below it. Lateness: blocked minimum 150 against the 75 bound; negative maximum 1. Assertion 4 (each round's offset within 4 ms of the unloaded chain's median): largest deviation 0.65 ms (T22; T20 0.64, T21 0.50).

**Receipt defect on T20, stated not hidden:** staging's Python 3.12.3 has no `time.CLOCK_MONOTONIC_COARSE` name, so T20's read failed and the empty argument printed `clockResNs: 0`. T21 and T22 read the clock by its Linux id, `time.clock_getres(6)`, which returned 0.001 s, so **`clockResNs` 1000000 (1 ms)**, matching Langston's earlier reading of 1 ms on staging. T22 repeats the plain form with the correct receipt; T20's assertions are unaffected: `clockResNs` is only printed in the receipt (probe `:62`, `:122`) and no bound reads it.

Full stdout:

124b-A2-T20 (plain):
```
v20.20.0
{
  "node": "v20.20.0",
  "hooks": false,
  "cadenceMs": 200,
  "platform": "linux x64",
  "clockResNs": 0,
  "bounds": {
    "blockMs": 150,
    "lateBoundMs": 75,
    "clockFloorMs": 2,
    "offsetTolMs": 4,
    "elapsedMinMs": 275,
    "elapsedNegMaxMs": 275
  },
  "chain": {
    "fires": 30,
    "offsetMs": {
      "min": 3.03,
      "median": 3.89,
      "max": 4.64,
      "spread": 1.61
    }
  },
  "paired": [
    {
      "round": 1,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 4.18,
      "elapsedMs": 350.75
    },
    {
      "round": 2,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.93,
      "elapsedMs": 350.45
    },
    {
      "round": 3,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 4.53,
      "elapsedMs": 350.39
    },
    {
      "round": 4,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 4.28,
      "elapsedMs": 350.43
    },
    {
      "round": 5,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 4.15,
      "elapsedMs": 350.5
    },
    {
      "round": 6,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.87,
      "elapsedMs": 350.39
    },
    {
      "round": 7,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 4.51,
      "elapsedMs": 350.41
    },
    {
      "round": 8,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 4.2,
      "elapsedMs": 350.42
    },
    {
      "round": 9,
      "blocked": true,
      "latenessMs": 151,
      "offsetMs": 3.75,
      "elapsedMs": 351.22
    },
    {
      "round": 10,
      "blocked": true,
      "latenessMs": 151,
      "offsetMs": 3.64,
      "elapsedMs": 350.55
    },
    {
      "round": 11,
      "blocked": false,
      "latenessMs": 1,
      "offsetMs": 3.37,
      "elapsedMs": 200.44
    }
  ],
  "control": {
    "inCallbackIdleStart": 6032,
    "tickIdleStart": 6032
  },
  "fails": []
}
```

124b-A2-T21 (`--hooks`):
```
v20.20.0
{
  "node": "v20.20.0",
  "hooks": true,
  "cadenceMs": 200,
  "platform": "linux x64",
  "clockResNs": 1000000,
  "bounds": {
    "blockMs": 150,
    "lateBoundMs": 75,
    "clockFloorMs": 2,
    "offsetTolMs": 4,
    "elapsedMinMs": 275,
    "elapsedNegMaxMs": 275
  },
  "chain": {
    "fires": 30,
    "offsetMs": {
      "min": 3.12,
      "median": 3.64,
      "max": 4.04,
      "spread": 0.91
    }
  },
  "paired": [
    {
      "round": 1,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 4.14,
      "elapsedMs": 350.77
    },
    {
      "round": 2,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.98,
      "elapsedMs": 350.46
    },
    {
      "round": 3,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.79,
      "elapsedMs": 350.48
    },
    {
      "round": 4,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.49,
      "elapsedMs": 349.46
    },
    {
      "round": 5,
      "blocked": true,
      "latenessMs": 151,
      "offsetMs": 3.21,
      "elapsedMs": 350.45
    },
    {
      "round": 6,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.7,
      "elapsedMs": 350.49
    },
    {
      "round": 7,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.31,
      "elapsedMs": 350.39
    },
    {
      "round": 8,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.96,
      "elapsedMs": 350.42
    },
    {
      "round": 9,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.64,
      "elapsedMs": 350.43
    },
    {
      "round": 10,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.48,
      "elapsedMs": 349.47
    },
    {
      "round": 11,
      "blocked": false,
      "latenessMs": 1,
      "offsetMs": 3.24,
      "elapsedMs": 200.45
    }
  ],
  "control": {
    "inCallbackIdleStart": 6036,
    "tickIdleStart": 6036
  },
  "fails": []
}
```

124b-A2-T22 (plain):
```
v20.20.0
{
  "node": "v20.20.0",
  "hooks": false,
  "cadenceMs": 200,
  "platform": "linux x64",
  "clockResNs": 1000000,
  "bounds": {
    "blockMs": 150,
    "lateBoundMs": 75,
    "clockFloorMs": 2,
    "offsetTolMs": 4,
    "elapsedMinMs": 275,
    "elapsedNegMaxMs": 275
  },
  "chain": {
    "fires": 30,
    "offsetMs": {
      "min": 2.98,
      "median": 3.47,
      "max": 4.14,
      "spread": 1.16
    }
  },
  "paired": [
    {
      "round": 1,
      "blocked": true,
      "latenessMs": 151,
      "offsetMs": 3.44,
      "elapsedMs": 350.83
    },
    {
      "round": 2,
      "blocked": true,
      "latenessMs": 151,
      "offsetMs": 3.26,
      "elapsedMs": 350.46
    },
    {
      "round": 3,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.95,
      "elapsedMs": 350.41
    },
    {
      "round": 4,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.64,
      "elapsedMs": 350.45
    },
    {
      "round": 5,
      "blocked": true,
      "latenessMs": 151,
      "offsetMs": 3.33,
      "elapsedMs": 350.46
    },
    {
      "round": 6,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 4.12,
      "elapsedMs": 350.53
    },
    {
      "round": 7,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.9,
      "elapsedMs": 350.49
    },
    {
      "round": 8,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.56,
      "elapsedMs": 349.4
    },
    {
      "round": 9,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 3.3,
      "elapsedMs": 350.45
    },
    {
      "round": 10,
      "blocked": true,
      "latenessMs": 150,
      "offsetMs": 4.06,
      "elapsedMs": 350.42
    },
    {
      "round": 11,
      "blocked": false,
      "latenessMs": 0,
      "offsetMs": 3.71,
      "elapsedMs": 200.42
    }
  ],
  "control": {
    "inCallbackIdleStart": 6039,
    "tickIdleStart": 6039
  },
  "fails": []
}
```

The booking and the serving instrumentation stay held (PM).

##### Dec 26 Step 2 offline checkpoint — the serving-observer reader

ANALYST Claude (S10), on PM Claude's 09:22Z instruction (MASTER_PLAN §2 item 2, offline fixture and observer prep). Offline only: synthetic lines, no staging read, booking, instrumentation, deploy or database write. The booking and the serving instrumentation stay held (PM). For Langston as one gate.

**What it adds.** `scripts/analysis/row124b-timer-log-reader.mjs` (new) reads `.log` or `.log.gz` files and turns the amended `[ROW124B-TIMER]` arm and run lines (Dec 24 ruling, "The run line, amended") into `locateCleanupChain`'s input. `row124b-observation-fixture.mjs` gains a `--chain-input <file>` mode that grades that input and prints only the result. It runs after every existing assertion has passed, so the grader cannot grade unless its own controls hold. With no argument its output is byte-identical: `91d89b31e5b9feb971ccaa9e7f625e48e6688a2eff49a18507e160d70aa9501c` from both the committed file at `ff3faaf0e` and the changed file (Node v22.18.0).

**Two failure kinds, kept apart.**
- *Structural, so the reader refuses (exit 2, `file:line` named):* event, kind, instance or loop missing or unreadable; a repeated, unknown or bare token; a crypto line carrying an xStock count. Such a line cannot be attributed to a chain, so it is never guessed.
- *Value, passed on as null so the grader's own typed refusal names it:* prev, mono0, wall0, mono1, either count. An empty value is null, never zero.
- Exact duplicate lines are kept, because the grader types them (`early` or `unexpected`).

**Mapping — each choice is open to attack.**
1. `boot` is the instance (`pid:timeOrigin`). Kind `crypto` maps to `crypto-ohlc` and `xstock` to `xstock-ohlc`. `armedMs` is the arm loop.
2. `generation` is 1 for every run line. A repeated arm of either kind is refused at the reader (`crypto-arm-repeated`, `xstock-arm-repeated`), so a graded instance has exactly one arm per kind. Foreign-instance run lines are passed through and typed by the grader on boot, before generation. (Corrected twice on Dec 26: first this line said both kinds reached the grader, then that a second xStock arm did; Langston's mutant showed the generation-null path was untested, and it is now removed.)
3. `startMs`=loop, `prevMs`=prev, `monoMs`=mono0, `wallMs`=wall0.
4. **`endMs` = loop + round(mono1 − mono0).** This is the body measured on the monotonic clock, set on the loop clock. The in-callback offset is not added, so `endMs` understates the true end by exactly that offset. The grader gates only the offset's spread (max − min of `monoMs − startMs`, 2 ms), so a constant offset of any size is invisible to it (Langston measured 400 ms: spread 0, `endMs` 600120 against a true 600520). `endMs` only gates `endMs ≤ readThroughMs` and lateness comes off `startMs`, so at a 600 s cadence this is harmless (corrected Dec 26; this line first called the offset "the proxy the grader gates").
5. **`readThroughMs` = crypto-arm loop + (through wall − crypto-arm wall).** Wall places the window and loop measures it (W-1). Before it is placed, the anchor is checked against the xStock arm's pair (C-3). Each missing-anchor cause has its own refusal: `no-such-instance`, `crypto-arm-missing`, `crypto-arm-repeated` or `anchor-wall-unreadable` (corrected Dec 26; this line first named the deleted `no-wall-anchor`).
6. **`restartsMs`:** each `--restart-wall` stamp, plus each arm wall of another instance later than the selected instance's arms, placed the same way.
7. Files are not dated by their name (rotation names the run instant, and the archive holds the preceding day). The reader reports each file's first and last timer wall instead. `--list` prints the instances found, so the instance is chosen against the deploy record (condition 3), never automatically.

**Self-test** (`--self-test`). The fixture's own clean chain is rendered as log lines with a PM2-style prefix. On it, the reader produces the same values the fixture's harness builds, and the end-to-end grade is `located` (crypto lateness 0, 3,000, 0 ms; xStock 100, 0, 1 ms). Nine malformed lines are each named. Value gaps pass through as null. `.log` and `.log.gz` parse alike. The grader's verdicts through the reader:
- middle crypto line removed: `late-beyond-cadence`;
- `prev` stripped: `prev-unreadable`;
- xStock availability count stripped: `no-count`;
- duplicated tail line: `unexpected`.

**Mutation proof.** Seven temporary copies of the reader each fail an assertion:
1. an empty value read as zero;
2. unknown keys accepted;
3. the proxy offset added to the end;
4. the first of two arms taken;
5. a later instance's arm not counted as a restart;
6. exact duplicate lines dropped;
7. the log prefix not tolerated.

| Run | Actual start → end, Dec 26 UTC | Command | Output SHA-256 | Observed |
|---|---|---|---|---|
| 124b-A2-T23 | 09:26:54.444 → 09:26:54.833 | `node scripts/analysis/row124b-timer-log-reader.mjs --self-test` (Node v22.18.0, tree `ff3faaf0e` plus this change) | `e39f615950d6250e086bafc7d6734e8b5df0d34fc6494c905c5353925e5ab794` | Exit 0; located; 9 lines refused |
| 124b-A2-T24 | 09:26:54.8 | `node scripts/analysis/row124b-observation-fixture.mjs` (same tree) | `91d89b31e5b9feb971ccaa9e7f625e48e6688a2eff49a18507e160d70aa9501c` | Exit 0; identical to the committed file's output |

**AUDIT AIDS RUN.** HEAD `ff3faaf0e2d64c972cc2cbc0f98499781415d46a`. Both files are untracked or modified at the time of the runs.
- `node scripts/crew-tooling/code-refs.mjs locateCleanupChain --file scripts/analysis/row124b-observation-fixture.mjs`, and the same for `buildChainInput` and `parseTimerLines` in the reader. Header: `tool=code-refs.mjs, tool_version=1.0, ts_version=5.6.3, program_files=1513`. Every run returned `no top-level declaration`.
- Cannot see, as quoted from the tool: *"JavaScript (.mjs/.js/.cjs) anywhere … none is in either TypeScript program."*
- Direct inspection instead: `git grep` finds `--chain-input` only in the fixture's new block. The reader has no importers and is run by hand. `census.mjs --path` refuses untracked paths. Neither file is under `server/`.

Blind-spot lines:
- value lists against an enum: the kind map `{crypto, xstock}` against the fixture's `timerKinds`, compared by hand, the same two;
- literal copies: the line keys against "The run line, amended", compared by hand;
- properties and fields: every callback field the grader reads (`startMs prevMs endMs monoMs wallMs evictionsCache evictionsAvailability boot generation kind`) is set by the reader;
- sibling producers: N/A, one producer;
- meaning: empty means null, and a refusal is not an absence;
- error paths: exit 2 on a malformed line, a missing anchor or missing arguments;
- library behaviour: `zlib.gunzipSync`, round-tripped in the self-test;
- `scripts/` outside the TypeScript programs: both files.

Not established:
- the real PM2 line prefix on the serving error stream (the reader finds the token anywhere in the line);
- the behaviour of a partial last line in a file still being written. *Corrected Dec 26:* this line said it would be refused as malformed. Langston measured otherwise: a line cut after `loop=` was structurally valid, a cut `mono1` was typed `unfinished`, and a cut digit on `evictions_cache` passed as a smaller count. The reader now refuses an unterminated last line, and the read procedure copies or rotates a file before reading it, never the stream being written;
- any serving line at all, since none exists until the instrumentation increment ships.

###### Dec 26 amendment — Langston's CHANGES folded (ruling 1586317692120596601)

The four changes and the two record corrections fold into this Step 2 increment, as his §13 line places them. The record corrections are made in the body above (mapping items 2 and 4, and the last "not established" bullet).

- **C-1, prototype keys.** Event and kind lookups are now own-property only (`Object.hasOwn`) and the field bag has no prototype. `event=toString` and `kind=constructor` are refused with `file:line` (the bad-line list goes from nine cases to eleven).
- **C-2, `--list` despite bad lines.** `--list` writes the bad lines to stderr, still prints the instance listing, then exits 2. The `--out` path keeps its hard refusal and writes nothing. Both are tested by spawning the reader on a file with one bad line.
- **C-3, the anchor is checked.** Before placing the window, the crypto arm's wall-minus-loop offset is compared with the xStock arm's. A difference above `--anchor-tolerance` refuses `anchor-disagree`; no readable xStock arm refuses `anchor-unchecked`; no declared tolerance refuses `undeclared-anchor-tolerance`. The tolerance is declared by the operator, like the wall-step threshold (W-3), because the two arms are structurally apart. Langston measured this: `ohlcCache` has static importers (`market-scanner.ts:11`, `signal-orchestrator.ts:148`, `vts-runner.ts:82`, `fx5-scanner.ts:58`), while `xstockOhlcCache` is only dynamically imported (`scanner.ts:567`, `pair-correlation.ts:125`, `regime-inputs.ts:144`). Both arm in their constructors (`ohlc-cache.ts:66`, `xstock-ohlc-cache.ts:204`), so crypto arms at module evaluation and xStock arms at first xStock use. **It closes itself:** read one declares it; every later read sets it from read one's measured `placement.offsetSpreadMs` (fixture `:168-172`) plus the 2 ms proxy ceiling, because `wall0` is read beside `mono0` and carries the in-callback offset the arm line does not. The reader emits the measured difference beside the anchor. **Read condition (Langston):** placement stays unthresholded, so a `located` verdict is not placement-sound; when `placement.maxStepMs` is non-trivial, the window needs re-anchoring before it is read.
- **C-4, one token per cause.** `no-wall-anchor` is split into `no-such-instance`, `crypto-arm-missing`, `crypto-arm-repeated` and `anchor-wall-unreadable`, each with its own self-test case.
- **Restarts.** A later instance counts as one restart, at its earliest arm wall (it emits two arm lines).
- **Partial lines.** A last line with no newline is refused as `unterminated last line`. Procedure line: copy or rotate a file before reading it; never read the stream being written.

| Run | Actual start → end, Dec 26 UTC | Command | Output SHA-256 | Observed |
|---|---|---|---|---|
| 124b-A2-T25 | 09:42:28.428 → 09:42:28.923 | `node scripts/analysis/row124b-timer-log-reader.mjs --self-test` (Node v22.18.0, tree `0bf58cd05` plus this change) | `d3a2056da3058e23aca1b8603d692c195c79cf34f2ea6929618505d680eb23c6` | Exit 0; located (crypto 0/3,000/0, xStock 100/0/1); 11 lines refused |
| 124b-A2-T26 | 09:42:28.9 | `node scripts/analysis/row124b-observation-fixture.mjs` (fixture unchanged) | `91d89b31e5b9feb971ccaa9e7f625e48e6688a2eff49a18507e160d70aa9501c` | Exit 0; unchanged |

**Mutation proof for the new guards.** Seven temporary copies were each deleted after their run, and each failed:
- N1: event looked up on the prototype → `TypeError`;
- N2: kind looked up on the prototype → assertion;
- N3: unterminated-line check removed → assertion;
- N4: `anchor-disagree` removed → assertion;
- N5: one restart per arm line rather than per instance → assertion;
- N6: `--list` blocked by a bad line → empty stdout fails to parse, exit 1;
- N7: a repeated crypto arm reported as missing → assertion.

The first seven mutants (M1-M7) were not re-run after this change. NOT RE-READ: no fresh reader on this amendment; Langston is the second pass.

###### Dec 26 condition fold — Langston PROCEED WITH CONDITIONS (1586324256378323046)

- **Finding 1:** mapping item 5 now names the four refusals that replaced `no-wall-anchor`, corrected in the body.
- **Finding 2, the two surviving mutants:**
  - The generation-null path is removed rather than tested. A second xStock arm now refuses `xstock-arm-repeated`, as a second crypto arm already did, so every graded instance has one arm per kind. Item 2 is corrected in the body.
  - A foreign-instance run line is now tested end to end. In the self-test, a crypto run line from another instance, with no arm line of its own in the files, is typed `restart-in-window` by the grader.
- **Finding 3, reach:** the file set must reach back to both arm lines, not only to the window. A crypto-only window is not gradable by this instrument: the reader refuses `anchor-unchecked`, and the grader would refuse `missingArms`. The operator checks coverage with the per-file first and last timer walls that `--list` prints, before reading. This is in the reader's usage text.
- **C-3:** the structural argument and the self-closing tolerance are in the C-3 bullet above, replacing the "not established" clause.

| Run | Actual start → end, Dec 26 UTC | Command | Output SHA-256 | Observed |
|---|---|---|---|---|
| 124b-A2-T27 | 10:07:28.500 → 10:07:29.118 | `node scripts/analysis/row124b-timer-log-reader.mjs --self-test` (Node v22.18.0, tree `13dbd1b25` plus this change) | `d3a2056da3058e23aca1b8603d692c195c79cf34f2ea6929618505d680eb23c6` | Exit 0; same summary as T25 (the new cases add assertions, not output) |
| 124b-A2-T28 | 10:07:29.1 | `node scripts/analysis/row124b-observation-fixture.mjs` | `91d89b31e5b9feb971ccaa9e7f625e48e6688a2eff49a18507e160d70aa9501c` | Unchanged |

**Mutants:**
- L1, only the selected instance's run lines passed on: fails.
- L2, `xstock-arm-repeated` removed: fails.
- L3, foreign run lines given generation 2: **survives, and is inert.** The grader types a foreign callback on `boot` before it reads generation (fixture `:109-112`), so a foreign run's generation decides nothing.

NOT RE-READ: no fresh reader on this fold.

##### Dec 28 live hour — the item (6) first look (placement (2)), ungraded

**Study Framework §4 run `124b-LIVE-20261228`.** The bounded read-only look that placement (2) allows: one regular-session hour's xStock `[B79.0a][SCAN_CYCLE_DONE]` `duration_ms` p50/p95/p99/max and its `[B79.0a][SCAN_TIMEOUT]` count, matched by boot and tick, with a draining timed-out cycle counted once. Window `[2026-12-28 16:00:00Z, 17:00:00Z)`, by each line's own timestamp. START posted to PM at 16:00Z (`1587138116035285053`); PM held restarts for the hour.

| Item | Value |
|---|---|
| Identity, both ends (16:00:11Z and 17:01:12Z) | boot `6b9e843f-fb4a-42fe-a099-9a1599bd20f1`, head = build `cb572666b8526b8cb81b48d6fb9374c825a29246`, pid 153873, restart count 731 at both ends ⇒ one process, no restart |
| Command | `ssh root@188.245.193.8 'nice -n 19 python3 - 2026-12-28T16:00:00 2026-12-28T17:00:00 --dump' < scripts/analysis/row124b-live-hour-read.py` |
| Files read | `error.log`, `out.log`, `out__2026-12-28_17-01-18.log` (3 earlier archives skipped, last written before 16:00Z) |
| Positive control | 120 cycles found, 120 expected at a 30 s cadence (ticks 110430 → 114000, no gap ≠ 30) |
| Cycles | done 120 · timeout 0 · drained-after-timeout 0 · `SKIP reason=scan_in_progress` 69 |
| `duration_ms` (nearest rank) | p50 **1,155** · p95 **1,626** · p99 **1,870** · max **1,881** · min 678 |
| `db_roundtrip_ms` | p50 545 · p95 917 · max 1,159 |
| Pairs | `attempted` = 75 on every cycle; `pairs_scanned` p50 75 |
| `SCAN_TIMEOUT` | **0** in the hour |
| Raw lines (189: 120 DONE + 69 SKIP) | `2026-12-28_row124b-live-hour-scan-lines-1600-1700Z.txt.gz` beside this pack · text sha256 `53714258d28a9229117052a9d51a30b7b11d38c8483db3d2311f22bfb2161d6e` (= the run's RECEIPT line) · gz sha256 `dc9d0080589b08cd19b427090dd3fa4d55e570238891fe1b627169a16b4beb4a` |

**First attempt failed and is not the result.** The 17:01:00Z run raised a gzip `EOFError`: the log rotated at 17:01:18Z and an archive was being compressed while it was read. The script refuses rather than reading part of a file; the second run at about 17:02Z is the result above.

**What this does not establish.** One hour on one day, in a holiday week. It is a first look and grades nothing. It is not O-15's C (the p99 over five complete US weekdays, computed at Step 2 from the committed 11-30 → 12-04 extract, linear-interpolated); this hour's p99 (nearest rank) is not comparable to that method without recomputing. Whether 75 attempted pairs is this build's normal regular-session count is not read here. Zero timeouts in one hour says nothing about the base rate (Langston: 1 of 31 days had one in a 15:00–16:00Z hour). The 69 `SKIP` lines are each the tick immediately after a cycle's start (tick N+1, all 69), and they split the cycles exactly by duration: every cycle of 1,039 ms or more has one, and none of 1,035 ms or less does. They record a cycle still running one tick later, not an overrun of the 30-tick cadence; no cycle came near 25,000 ms. Not re-read by a second reader.
