# B-DISPLAY-TRIGGER-PRICE (row 3c, #1152) — STEP 4 CHANGE LIST

change-class: architecture (unchanged; OBJ-4 amended at P7 to declare the schema add)
Author: CC-B · written 2026-12-27, offline under PM's terms (code and history only; no staging, database or log read; R-1..R-7 owed after release-done)
Graded ref: `6fa21378e` (CI pending at push). Read every commit below with `git show <sha>` at `origin/migration/aws-supabase`.

## 0. What the batch does, in one paragraph

The paper Open Trades screen showed the live midpoint, so a position could read safely above its stop while the exit check, on the bid, was at or through it. After this batch the Open Trades row shows the price the exit check compared (the bid, or on xStock the labelled mark), with its age, or says in the cell why there is none. Ready to Buy's "Price" column, which printed the queue-time plan level a second time, becomes "Ask · age": the ask the RTB refresh last read for the entry decision. Totals on the page state their basis. Nothing that decides reads any of the new state: this is display only.

## 1. The commits

| plan item | sha | what |
|---|---|---|
| P8 | `66b7f59c7` | delete the unmounted `PortfolioSummaryStrip` (rule 18; log + archive) |
| P1/P2/P9 | `0d070fe43` | engine records what each exit check decided on: pure `server/core/trading/exit-trigger-record.ts`; per-position `finally` composes one record per position per cycle; prune at cycle end; fence `b-display-trigger-price-record.test.ts` |
| P4/P5/P6 | `5fabc0fd2` | route `GET /active-engine/active-trades` reads the record through `getEngine('paper').getExitTriggerView` → `openTradeShownPrice`; header midpoint total; client note, costs guard, entry-basis `$ Value`; rule-18 deletions |
| P9 fix | `e97e870dd` | registers the record fence with the mutation-anchor check (CI red at `0d070fe43` was this; trailer `MISTAKE: ci-gate-unrun`) |
| P7 | `660a238e5` | Ready to Buy "Ask · age" from two new `rtb_signals` columns; `isPriceVenueQuiet` + `peekCachedPrice` removed |
| P10 | `23d94412f` | System Manual §18.0.1 display row + totals note, §18.0.2 age identity; System Impact Map registry + §4.3 + §2.1.2/§2.1.3; matrix row 5 divergence note; `#573` two-panel note |
| — | `891e3301d`, `6fa21378e` | `#1279` filed (§5 below), this change list, its §3 correction |

P3 (storage of the record, OBJ-1): settled as **M, engine memory** by the pre-registered rule on R-4/R-5 (§14, §15). No storage code beyond P1's map; the decision is written at the map's declaration.

## 2. Every absence case — the render arm and the exact text

### Open Trades (shared table `client/src/components/vts/vts-open-trades-table.tsx`, paper mount; adapter `client/src/lib/paper-trade-adapter.ts:208-221`)

Route state → adapter note (`shownPriceNote`) → cell. With no shown price, the route ships `currentPrice: null` and P&L, current value, est exit fee and est total cost as null; the table's Current cell renders the note (`:360`), Total Costs renders `—` (`:413`, guard `currentPrice !== null`, Langston ruling `1586566931257884810`).

| state (`openTradeShownPrice`) | cell text (exact) |
|---|---|
| `pending_entry` | `pending entry, not filled yet` |
| `never_checked`, engine not running (`paper_engine_unavailable`) | `paper engine not running` |
| `never_checked`, engine running, no record yet (e.g. after a restart) | `not checked yet since restart` |
| `no_decision` | `no exit price (<reason>)` |
| `held_for_booking` | `held for booking after an outage (<reason>)` |
| `priced`, basis `mark` | price shown, note under it: `mark, bid not armed (<reason>)` |
| `priced`, basis `bid` | price shown, no note |
| any state with `stale` | `… · stale: <staleReason>` appended (or `stale: <reason>` alone) |

The VTS mount renders the same table; its rows carry no note, so its `'Stale'` fallback at `:360` is unchanged.

### Ready to Buy (`client/src/components/trading/ready-to-buy-table.tsx:452-480`, state decided server-side by `rtbAskDisplay`)

| state | cell |
|---|---|
| `not_yet_priced` (no stored ask, or no observation instant) | `not yet priced`, title: *No Ready to Buy refresh pass has priced this row since it was queued, so there is no ask to show yet.* |
| `unpriced` (`consecutive_unpriced_passes > 0`) | `unpriced N pass` / `unpriced N passes`, title: *The latest refresh passes held no usable ask for this row (none, or too old for the venue), so no number is shown.* |
| `priced`, age > `VENUE_QUIET_MS` (60 s) | `VenueQuietPrice` treatment with the age |
| `priced` | `$ask` with `Ns old` / `N min old` under it |

Sort on "Ask · age" uses the ask; rows with none sort last (-1).

⚠️ **Transient, stated:** rows already queued when the migration lands have `last_priced_at` set but no stored ask; they read `not yet priced` until their next priced pass writes both columns. The title's "since it was queued" is untrue for those rows for that one pass.

## 3. Shorts — reachable at either mount?

**No, by construction at both writers.** Paper: the active engine's open writes the literal `side: 'buy'` (`active-execution-engine.ts:8952`; the long-only premise is stated at `server/core/trading/entry-booking.ts:24-26`, the signal is `type: 'LONG'`). VTS: the open writer (`insertOpenTrade`, `server/services/vts-trade-persistence.ts:185-218`) writes `vts_open_trades`, which has NO side column — the VTS is long-only by convention and its maker-fill check passes `side: 'buy'` (`vts-runner.ts:4079`); bearish pattern directions are filtered to BUY before any open (`signal-orchestrator.ts:2628`, `:3753`; `vts-runner.ts:6093`, `:6158`), and the DHMA short returns early `short_disabled_long_only` (`strategy-engine.ts:1566-1568`). **The protection is code convention, not a constraint:** `active_open_positions.side` has no CHECK (`shared/schema.ts:2143`, no migration adds one). The header's directional wording ("Dist. T/S (from entry)", per unit, Langston ruling `1586565085936095334`) therefore never meets a short row from current code. **Not established offline:** that no pre-existing `sell` row sits in `active_open_positions` — that is a database read, added to the owed list as R-7 (`select side, count(*) from active_open_positions group by side`).

## 4. Census and fences

**§9.5(a-ii) deletion census** — in `DELETED_COMPONENTS_LOG.md`, the three 2026-12-27 entries (`:2080`, `:2089`, `:2098`): the strip (P8); the route's price-fed and unrendered fields (state written: none, all response fields or locals; readers by `git grep` over `server shared client scripts`: `positionValue` had one reader, the paper adapter, now `entryValue`; `scripts/i7-map-ver.sh` reads `.positions[].symbol` only; **`server/utils/export-csv.ts` builds closed-trade CSVs and reads none of these fields**; **the 13-test paper-adapter parity suite** `server/tests/unit/paper-trade-adapter.test.ts` updated in the same commit — distance tests pin "N/A", new cases pin the absent price and the entry basis); and `isPriceVenueQuiet` / `peekCachedPrice` (callers `routes.ts:72,:4763,:4765` all removed; the peek is read-only, the predicate pure; the route fields were read only by `ready-to-buy-table.tsx`, replaced in the same commit).

**C-B fences named (Langston `1586557308190720106`):**
- `b-rtb-admission-newest-wins.test.ts:101-102` — insert/SET parity of `upsertRtbSignal`. The new columns are in neither, so the queue upsert cannot write them; passes.
- `b79-0n-rtb-schema-legacy.test.ts` — the RTB schema fence; passes with the two added columns.
- New `b-display-trigger-price-rtb-ask.test.ts` (11 cases): helper states, source constant, quiet; the observation instant hoisted, assigned once, from `readAtMs - ageMs`; the columns in the priced arm only, with an in-memory mutation control (`once()`); `upsertRtbSignal` and `queueSQESignal` never write them; the route uses `rtbAskDisplay` with no peek; schema + migration checks with a positive control. Registered on `not_harnesses` in `mutation-anchor-manifest.json`.
- **Edited fence, named:** `b-entry-gate-priced-pass.test.ts` (B-ENTRY-GATE's) — its regex follows the new priced arm; the reset it guards (`consecutiveUnpricedPasses: 0`, `lastPricedAt: now`) is unchanged.

**The reset is the guarantee (Langston):** an unpriced pass increments `consecutive_unpriced_passes` and writes neither ask column; `rtbAskDisplay` returns `unpriced` whenever that counter is above zero, so an ask from an earlier pass is never shown as current.

Checks at P7: 8 related test files 90/90; mutation-anchor-check 0 findings (54/54) with the new file tracked; tsc baseline 301 = 301.

## 5. The `modeRegistry` break — out of scope, dispositioned

The plan cited `modeRegistry.getEngine('paper')` (pre-audit `:107`). `mode-registry.ts` has never exported `modeRegistry` (`git log -S modeRegistry -- server/services/mode-registry.ts` returns no commit; it exports `getEngine`, `registerEngine`, `ModeRegistry`). P4 uses the typed `getEngine('paper')` (`routes.ts:11872-11875`). The two routes that use the broken form — `/diagnostics/price-tick-cadence` (`:6903-6907`) and `/active-engine/last-cycle` (`:13563-13566`) — throw on every call and have since 2025-10-26 / 2025-12-04; tsc reports it and the error sits in the frozen baseline. Diagnostic only; nothing that trades reads either route.
`DISPOSITION: decision required — no work in row 3c, on #1279` (proposed to PM for Kyle's list; Kyle 2026-10-19 rule).

## 6. The midpoint-total design (F-11, Q-1)

`portfolio.midpointUnrealized` = net unrealized at the MIDPOINT over open rows; pending entries excluded (not a position yet); rows with no usable midpoint excluded and counted, never valued at entry. The header renders realized balance + that total, labelled *(unrealized, midpoint)* with its coverage count. The rows show the exit decision's price and the header estimates value at the midpoint: deliberately different prices, stated in the System Manual §18.0.1 totals note.

## 7. The P7 deviation and its one guard

The plan's P7 was a relabel of the Price column. Code read: `rtb_signals.current_price` is written from the same expression as `entry_price` (orchestrator `:1718` passes `currentPrice: rawSignal.entryPrice`; queue upsert `ready_to_buy_service.ts:3116`), so a relabel would print the plan level twice. Langston PROCEED `1586576136584826891` on points 1-5, condition: name the ask's ONE source → option 1, the refresh's retirement ask.

```ts
// ready_to_buy_service.ts — hoisted beside _rpx / _rpPriced
let _rpObservedAtMs: number | null = null;
...
_rpPriced = _rpUse ? { ok: true, price: _rpUse.ask, ageMs: _rpUse.ageMs, source: _rpUse.basis } : { ok: false, reason: ... };
_rpObservedAtMs = _rpUse ? _rpUse.readAtMs - _rpUse.ageMs : null;
...
// per-pass UPDATE
...(_rpPriced?.ok && _rpObservedAtMs !== null
  ? { lastPricedAt: now, consecutiveUnpricedPasses: 0, lastPricedAsk: _rpPriced.price.toString(), lastPricedAskObservedAt: new Date(_rpObservedAtMs) }
  : { consecutiveUnpricedPasses: (Number((signal as any).consecutiveUnpricedPasses) || 0) + 1 }),
```

**The `&& _rpObservedAtMs !== null` guard:** both values come from the same `_rpUse`, so the second predicate is true exactly when the first is. Named so it is visible: it changes no outcome today and keeps the columns from being written half-set if the two assignments ever diverge.

Age identity (P10, on §18.0.2's display line): shown age = `now − last_priced_ask_observed_at` = `ageMs + (now − readAtMs)`, the current age `decideRetirement` judges (`rtb-price-retirement.ts:58`).

**Expectation for Step 7, not a claim:** the refresh runs micro passes every 15 s and macro every 120 s across 8 buckets; a row priced only on macro passes will often show an age above 60 s and wear the venue-quiet treatment between passes. That is the shown ask's true age. R-list read: the share of priced rows showing quiet, per class.

## 8. `current_price` — removed at Step 9, writers first (Langston's four riders)

After P7 the column has no reader. At Step 9 of this batch, one commit removes its writer chain (orchestrator `:1718`, the queue insert, the upsert `set`) and drops the column:
1. "No reader" means the field stops reaching the client — the route ships `...signal`, so the drop removes it from the payload; the client type already dropped it at P7.
2. Remove `'currentPrice'` from `SNAPSHOT` at `b-rtb-admission-newest-wins.test.ts:47`; never the test.
3. Hand-written DROP SQL with rollback; no drizzle-kit diff (`migrations/meta/0001_snapshot.json` is stale, `#1006`).
4. A `DELETED_COMPONENTS_LOG` entry and an `_archive` copy at the drop.

No Kyle slot needed (inside this batch), not on an off-limits page.

## 9. Migration and deploy order

`drizzle/migrations/2026-12-27-b-display-trigger-price-rtb-ask.sql`: `BEGIN; SET lock_timeout = '5s'; ADD COLUMN IF NOT EXISTS` × 2 (nullable, no default); comments; `COMMIT`. Rollback drops both and deletes its `_migrations` row. MANIFEST entry appended. **Not applied.** Code without the columns fails every refresh UPDATE and every RTB read, so the migration runs before the restart; the rollback runs only after the previous sha is deployed.

## 10. Owed reads (after PM's release-done post)

R-1..R-6 as registered in the pre-audit `:213` (R-4/R-5 settle OBJ-1's storage choice, then P3). New: **R-7** — count of `active_open_positions` by `(mode, side, state)` (§3; `state` added at Step 4, a pre-existing sell is most plausibly a pending row), read-only `dt-sql` under PM's pool rule. Step 7 adds: the share of priced RTB rows showing venue-quiet, per class (§7).

## 11. Residuals, stated

- P3 chose M (§15): the record is in engine memory and lost at restart by design (rows read `not checked yet since restart` until their first cycle). A cross-process display (row 179) must solve that itself.
- The metrics strip above the tab still values a priceless position at entry under "marked live" (F-13): its route also feeds off-limits pages; the strip's own fix is a proposal to PM.
- The stored position mark (`current_price` on `active_open_positions`) stays the midpoint: named beside matrix row 5, not closed (`#1152`).

REVIEWER: claim-only · shorts unreachable at both mounts; `modeRegistry` never exported · both consistent with the objects; VTS writer has no side column (corrected §3); no DB CHECK on side (added) · re-derived y

## 12. Step 4 round 1 — Langston `1586591433316630539` at `a0d869e80`: CHANGES-NEEDED on F-1, F-2; folded

| # | Langston | fold |
|---|---|---|
| F-1 | the `&& _rpObservedAtMs !== null` conjunct sent a display-side gap down the UNPRICED arm, which skips `lastPricedAt` (read by B-ENTRY-GATE P7 promotion) | the arm is chosen by `_rpPriced?.ok` ALONE; the three display columns nest inside it on `_rpObserved !== null` (`ready_to_buy_service.ts`, the reconfirm UPDATE). A gap now writes the three as NULL (r2, below), so the cell fails closed to `not yet priced` — the failure lands in the cell, not the entry path. Both fences move: `b-entry-gate-priced-pass.test.ts` (P7 record) and `b-display-trigger-price-rtb-ask.test.ts` (arm shape + a mutation control that re-inserts the conjunct and is caught). |
| F-2 | `readAtMs − ageMs` is a RECEIPT instant on the crypto book leg and on xStock; three texts said "when the venue observed" | **persisted the clock** (the "better" option): `RetirementAsk` ok-arm gains `clock: ClockBasis` (`rtb-price-retirement.ts`); the producer carries it — crypto `selection.quote.clockBasis`, xStock `'receipt'` (`rtb-retirement-ask.ts`); new column `rtb_signals.last_priced_ask_clock TEXT` with `CHECK (… IN ('venue','receipt'))`, same migration (not yet run anywhere), rollback drops it first; written in the same nested arm, all three or none; `rtbAskDisplay` returns `ageClock` and treats a row missing any of the three as `not_yet_priced`; the age line's hover says which clock. Texts corrected: migration comments, `rtb-ask-display.ts` doc + field, `schema.ts`, `routes.ts`, the client header title, System Impact Map §4.3 bullet, System Manual §18.0.1 display row + §18.0.2 age line. |
| F-3 | `ad.ask === null \|\| ad.ageMs === null` printed "unpriced 0 passes" | `unpriced` only on `state === 'unpriced'`; anything that is not a complete priced answer falls through to `not yet priced` (`ready-to-buy-table.tsx`). |
| F-4 | the strip's entry fallback needs an id | **`#1280`** filed (`RUNNING_ISSUES.md`), outcome (2), decision required, proposed to PM for Kyle's list; the Step-11 record carries it. |
| R-7 | add `state` to the group-by | R-7 is now: count of `active_open_positions` by `(mode, side, state)`. |
| CI | the 4/4 cited (52047875005 at `ed7d7959b`) did not contain P7 or P10 | agreed — that run proves only the anchor fix. Step 5 is graded on the first run whose head contains the round-1 fold. |

Tests: 45 files / 621 tests across every RTB, entry-gate, retirement and batch suite pass locally; tsc 301 = 301; mutation-anchor check 0 findings on this batch's harnesses (the one finding it prints is `b-balance-correctness-proof-roundtrip.test.ts`, another batch's unlisted file).

## 13. Step 4 round 2 — Langston `1586597437731246214` at `84b2ca96a`: PROCEED; three text items + one offer, folded

| # | Langston | fold |
|---|---|---|
| 1 | the manifest's `not_harnesses` reason still described ONE control | reason rewritten for TWO controls and how each proves uniqueness; `requires` gains `expect(anchor).toHaveLength(1);` so the second control's anchor is presence-checked too (`mutation-anchor-manifest.json`) |
| 2 | test header said "two columns" | header rewritten: three columns, arm on `_rpPriced?.ok` alone, explicit nulls, clock CHECK, both uniqueness forms |
| 3 | `venue-quiet-price-cell.tsx` still said "venue observation age" and its hover named no clock on the quiet arm | docblock corrected; new optional `ageClock` prop — when given (Ready to Buy passes `ad.ageClock`) the quiet hover names the clock; when absent (Open Trades, the VTS table) the hover is unchanged, so no other surface moves |
| offer | nested else `{}` would let a reset counter render the previous ask as current | **taken**: the nested else writes `{ lastPricedAsk: null, lastPricedAskObservedAt: null, lastPricedAskClock: null }`, so a gap fails the cell closed while `last_priced_at` stays on the trading side; fences pin the null object and the counts move to 2 |
| CI | pin a completed run, all four green, whose head has `84b2ca96a` as an ancestor | agreed; graded at Step 5 |

The offer is a behaviour change on an unreachable path (`_rpPriced.ok ⟺ _rpObserved !== null`); it is listed here for Langston's ack at his next read.

## 14. Step 2 reads R-1..R-7 — RESULTS (2026-12-27, PM slot 4; staging serves `cb572666b`, which does not contain this batch)
- **R-1 gap at exit:** `[EXIT_TRIGGER]` lines in out logs Dec 20 12:01Z → 11:38Z Dec 27 (37 files): **66 exits** (xStock 59 = 42 stop + 17 target, all `basis=bid`; crypto 7 stop). `|trigger − mark| / mark`: **xStock median 0.073 %, p95 0.437 %, max 0.493 %; crypto median 0.164 %, p95 = max 0.479 % (n 7)**. No exit had trigger = mark. Population: exits only, not every tick.
- **R-2 xStock basis:** `book_state.spread_blown_enabled` = 1 for `xstock_spot` (since 2026-10-16). `[3n.q7][XS_FRAME]` per-tick lines in error logs Dec 19-25 (8 files): **1,619,167 frames, every one `frame=ok basis=raw_guarded on=bid`; `frame=none` 0, `on=mark` 0** (Dec 26-27 none: venue closed). So on every evaluated xStock tick in the week the exit was decided on the bid, which the screen does not show.
- **R-3 BEFORE (Claude-in-Chrome, 11:38-11:39Z, Sunday):** Open Trades 20/20 rows: 4 crypto with a live current price; **16 xStock, each showing Current = Entry, `venue quiet`, gross P/L $0.00**. Ready to Buy: 3 crypto signals (CC, CAP, CRV), Price = Entry; no xStock row. Screenshots in the session's tool-results.
- **R-4 database readers:** no view, materialized view, function, trigger or rewrite rule references `active_open_positions`. Positive control: the same catalog reads see 2 public views, 135 public functions, 168 triggers.
- **R-5:** `active_execution.monitoring_interval_ms` = **1500** (global, since 2026-05-05). Open paper positions per hour over 169 h (from `closed_trades.opened_at/closed_at`): **crypto median 5, peak 8; xStock median 15, peak 16**. Control: open now 4 + 16 = R-7.
- **R-6 pending rows:** **0 in the week.** 83 `[AJ10.3][OPEN_POSITION_OK]` lines Dec 20-27, none with the pending-maker receipt; `closed_trades.metadata ? 'paperMakerPlacement'` = 0 ever; `active_open_positions` has no `pending` row now. (Maker entries still happen — `closed_trades.chosen_entry_mode='maker'` 1,346, latest 09:15Z today — they do not rest as pending rows.) Case 6 is code-reachable and unexercised in the window.
- **R-7 side and state:** paper / buy / open: crypto 4, xStock 16. No `sell` row, no `pending` row.
**§5 rule applied, as pre-registered:** `I` = 1500 ms. Even `P` = 1 gives `A = 1000/1500 = 0.67`/s, above the 0.2 bar that applies with no reader (R-4 found none); at the week's per-class peaks (`P` ≤ 24) `A` ≤ 16/s. **⇒ M, engine memory. No new columns, no migration for OBJ-1.** `H` (free pool connections) was not read; it can only push toward M, which is already the outcome. P3 is built as M next, offline.

## 15. P3 — STORAGE SETTLED AS M (2026-12-27, laptop only; for Step 4 delta review)
- **Rule (pre-audit §5, written before the reads):** choose S if R-4 finds a reader and `A ≤ 1.0`/s, or no reader and `A ≤ 0.2`/s; otherwise M. **Inputs (§14):** R-4 no database reader (positive control: the same catalog reads see 2 views, 135 functions, 168 triggers); `I` = 1500 ms, so `A = P × 1000 / 1500` ≥ 0.67/s for any `P` ≥ 1, above 0.2. **⇒ M.** `H` (free pool connections) was not read; the burst term can only push toward M.
- **What changed:** one comment at the record's declaration (`active-execution-engine.ts`, above `_exitTriggerRecords`) stating the decision, its inputs, the restart behaviour and that adding columns needs the rule re-run. No behaviour change, no migration. §1's P3 line and §11's residual corrected.
- **Step 10, SIM (corrected after Langston's delta review `1586726…`):** the System Impact Map entry already landed at P10 (`23d94412f`, `SYSTEM_IMPACT_MAP.md:78`: per-engine state, writer, deleter, the one reader, lost at restart by design, display only). The pre-audit `:46` silence it answered is closed. **Only one clause is outstanding at Step 10:** the `getEngineSessionStart` precedent (another in-process engine value a route reads). This line previously said the whole entry was owed; it was written from the pre-audit without re-reading the SIM at head.

## 16. P3 DELTA — LANGSTON PROCEED (`744930821`), three items folded (2026-12-27)
- **PROCEED** on the P3 delta; he re-derived I = 1500 and R-4's zero on staging himself, with his own positive control on the function-body search.
- **Item 1 (SIM):** §15's owed line corrected above: the SIM entry landed at P10; only the `getEngineSessionStart` precedent clause is owed at Step 10.
- **Item 2 (for the Step 11 record, stated plainly):** the outcome was named before the rule was applied. P10 (`23d94412f`, 03:26:56Z) wrote *"lost at restart by design"* into the System Impact Map; the §5 rule was applied to R-4/R-5 at 12:29:11Z. The outcome is right (M), but on this decision the pre-registration carried no force: P3 is recorded as **rule-consistent, not rule-decided**.
- **Item 3 (comment, `active-execution-engine.ts` P3 block):** now says the 0.67 is a WORST CASE (every check a skip transition); that 0.67 sits between §5's two bars (0.2 no reader, 1.0 with one), so the decision turns on R-4's zero; and that R-4 measured the database catalog only, the repo's analysis/verify SQL reads being dispositioned separately. Comment only, no behaviour change.
