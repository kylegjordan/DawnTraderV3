# B-XSTOCK-ATR-RECORD (KD-165, row 196a) — Step 7 first-pass verification record (CC-C)

Build under test: `864127d7c896435dedc9c39d2f502f2481b81605`, `dt-deploy` record `deployed_at` 2026-12-05T03:20:57Z, pm2 `restart_time` 728 (Step-6 record: `B_XSTOCK_ATR_RECORD_STEP4.md`, commit `330c828ec`). Every read below re-checked `restart_time` = 728 and `dist/BUILD_SHA` = the sha above at the moment of reading. All database reads via `dt-sql` (`dt_reader`).

## Interim reads, Saturday 2026-12-05 (xStock market shut until ~2026-12-07 01:00Z)

### Objective 4 — `exit_decision_archive`, rows `captured_at > 2026-12-05T03:20:57Z`

Positive control: the table's whole-population `count(*)` / `max(captured_at)` read 9043 / 02:31:58Z at 03:25Z, 9044 / 05:44:51Z at 06:24Z, 9045 / 08:03:51Z at 10:25Z, so the reader sees new rows as they land.

| read at | cell (source × class) | rows | `atr_at_exit` non-null | source `mce_context` | `atr_at_exit` ≠ `atrAtOpen` |
|---|---|---|---|---|---|
| 04:24Z | all four | 0 | — | — | — |
| 10:25Z | vts-runner × crypto_spot | 2 | 2 | 2 | 2 |
| 10:25Z | active-execution-engine × crypto_spot | 0 | — | — | — |
| 10:25Z | vts-runner × xstock_spot | 0 (market shut) | — | — | — |
| 10:25Z | active-execution-engine × xstock_spot | 0 (market shut) | — | — | — |

Row detail (first row): `vts_NEAR_EUR_mean_reversion_1796448052055`, SL_hit, held 23.98 min, `atr_at_exit` 0.1460785714 vs `atrAtOpen` 0.1455142857, `atrAtExitAsOf` 2026-12-05T05:43:51.660Z (60 s before the 05:44:51Z capture), `atrAtExitStaleValue` null.

**Status: PARTIAL.** The vts × crypto cell is filled (2/2, fresh `mce_context`) and meets the discriminator. The other three cells have no post-deploy population yet. The active crypto cell needs a paper crypto exit (8 in the 48 h before deploy; 0 since). Both xStock cells wait for the reopen.

### Objective 1 — opens after deploy

- `vts_open_trades` crypto opened after deploy: 4 of 4 had `context.atrAtOpen > 0` at 04:24Z. This is the crypto control and was already true before the fix.
- `closed_trades` opened after deploy: 0 rows at 04:24Z and 10:25Z, in either class. All 20 `active_open_positions` rows predate the deploy: 16 xStock with `atr_at_open` 0 (the pre-fix baseline) and 4 crypto with `atr_at_open` > 0.
- **Status: not yet readable** for xStock.

### Objectives 2, 3, 5, 6, 7

These need xStock opens and closes on this build, so the earliest read is after the 2026-12-07 ~01:00Z reopen. Objective 5 needs closes of xStock positions **opened after deploy**, so it is due after the first such close; the read window stays [03:20:57Z, read] on restart 728. I make no restart or build change of my own before these reads.

## Producer per leg — Langston's fold (KD-186 r1 ruling, Discord 1578770475318779915, relayed by PM Claude 2026-12-05)

Since the `864127d7c` deploy (03:20:57Z) there are **zero ACTIVE opens and zero ACTIVE closes in either class** (re-read 10:25Z: `closed_trades` opened after deploy 0; `exit_decision_archive` active-execution-engine rows 0). **The VTS crypto 2-of-2 above is a VTS-producer result and does not stand for the ACTIVE arm.** So every objective that has both legs states its producer:

| objective | VTS leg (producer `vts-runner`) | ACTIVE leg (producer `active-execution-engine`) |
|---|---|---|
| 1 — ATR at open recorded | crypto 4/4 (control, pre-fix true) · xStock owed after reopen | **unproven: 0 opens since deploy**, either class |
| 4 — ATR at exit recorded | crypto 2/2 filled from `mce_context` · xStock owed | **unproven: 0 closes since deploy**, either class |
| 5 — xStock closes of positions opened after deploy | owed after reopen | owed after reopen, **and it needs an ACTIVE xStock open on this build first** |

Query key, for every leg: ATR at open is `vts_open_trades.context->>'atrAtOpen'` (VTS), `active_open_positions.metadata->>'atr_at_open'` / `closed_trades.metadata->>'atr_at_open'` (ACTIVE), and `state_snapshot->>'atrAtOpen'` in the exit archive — **never `atr`, which reads as a false zero.** An ACTIVE leg with no post-deploy population at the deciding read is reported **NOT EXERCISED**, never PASS.

## Read 2026-12-05 ~16:30Z (restart 728, `dist/BUILD_SHA` = `864127d7c…`, re-checked at the read)

Positive control: `exit_decision_archive` whole table 9056 rows, `max(captured_at)` 16:01:11Z (was 9045 at 10:25Z).

| cell (source × class), `captured_at > 03:20:57Z` | rows | `atr_at_exit` non-null | source `mce_context` | ≠ `atrAtOpen` |
|---|---|---|---|---|
| vts-runner × crypto_spot | 12 | 12 | 12 | 12 |
| **active-execution-engine × crypto_spot** | **1** | **1** | **1** | **1** |
| vts-runner × xstock_spot | 0 (market shut) | — | — | — |
| active-execution-engine × xstock_spot | 0 (market shut) | — | — | — |

**The ACTIVE crypto exit cell is now exercised:** ALGO/USDT, trade `7ee67b3a-…`, TP_target_hit at 16:01:11Z, `atr_at_exit` 0.0048871429 vs `atrAtOpen` 0.0035135714, `atrAtExitAsOf` 1796486395472 = 15:59:55.472Z (76 s before capture), `atrAtExitStaleValue` null. That position opened 2026-12-03 11:51Z, **before** the deploy, so it proves the exit writer on this build, not an open on this build.

**Objective 1, ACTIVE leg (crypto):** one ACTIVE open since deploy — ZEC/USD 16:01:12Z, `active_open_positions.metadata.atr_at_open` = 48.5443 (> 0). Crypto was already > 0 before the fix, so this is the crypto control on the ACTIVE producer; the xStock ACTIVE leg is still owed after the reopen.
**Instrument note (measured, not a claim of cause):** the ACTIVE objective-1 object is `active_open_positions.metadata.atr_at_open`, not `closed_trades`. Over the last 10 days `closed_trades.metadata.atr_at_open` is present on **0 of 18** still-open rows (crypto 0/4, xStock 0/14) and on **42 of 186** closed rows (crypto 7/27, xStock 35/159), so its absence on a `closed_trades` row cannot grade objective 1. The new ZEC `closed_trades` row (id `632c4b0e-…`) shows it absent, like every other open row in the window.

## Read 2026-12-07 05:00:43Z — first xStock session on this build (restart 728, `dist/BUILD_SHA` = `864127d7c…`, re-checked at 05:00Z)

Window for every cell: opened or captured after the deploy instant **2026-12-05T03:20:57Z**, up to the read. Positive control: `exit_decision_archive` 428 rows in 3 days, `max(captured_at)` 04:59:05Z.

**Objective 1 / 3 — ATR at open (> 0 / zero / null):**

| object | class, lane | rows | > 0 | 0 | null |
|---|---|---|---|---|---|
| `vts_open_trades.context.atrAtOpen` | xStock own | 12 (9 symbols) | 12 | 0 | 0 |
| same | **xStock shadow** (`context.shadow='true'`) | **4 (2 symbols)** | **4** | 0 | 0 |
| same | crypto own / shadow | 127 / 45 | 127 / 45 | 0 | 0 |
| `active_open_positions.metadata.atr_at_open` | crypto | 4 | 4 | 0 | 0 |
| same | xStock | 0 | — | — | — |
| `closed_trades` (ACTIVE, opened after deploy) | xStock | 1 (SNDK `5785ecde…`) | 1 (1.22286) | 0 | 0 |

Shadow xStock baseline before the fix: 4,319 rows, all 0. **The one ACTIVE xStock open (SNDK 01:41:29Z) never filled** — closed 02:41:29Z `never_filled` — so it carried ATR into the order but is not a held position.

**Objective 2 — no fabricated 0:** zero rows with ATR at open = 0, any table, any class, opened after deploy.

**Objective 4 — exit record:**

| cell (`captured_at` after deploy) | rows | `atr_at_exit` non-null | sources seen | ≠ `atrAtOpen` | no value and no source |
|---|---|---|---|---|---|
| active × crypto | 7 | 5 | `mce_context`, `mce_context_stale`, `mce_no_context` | 5 | 0 |
| active × xStock | 2 | 2 | `mce_context` | ungradable — `atrAtOpen` absent on both | 0 |
| vts × crypto | 46 | 44 | `mce_context`, `mce_context_stale` | 44 | 0 |
| **vts × xStock** | **12** | **12** | `mce_context` | **12** | 0 |

The two active xStock exits (NKE `2f674348…` 01:28Z, VICI `9cbecbbb…` 01:41Z, both SL_hit) are positions opened **before** the deploy, with no `atrAtOpen` key — they prove the exit writer, not the discriminator.

**Objective 5 — TEC state machine (headline):**
- `ATR_FLOOR` lines, `error.log` + archives (file named D+1 holds day D; `zcat -f`): 12-05 before 03:20:57Z **40**, 12-05 after **0**, 12-06 **0**, 12-07 to 05:03Z **2** — NKE and VICI above, both pre-deploy opens on `ATR<=0=0`. Instrument shown live by those 42 lines.
- **For positions opened after the deploy: 0 floor lines — but the ACTIVE population is 0 filled xStock opens, so the ACTIVE leg is NOT EXERCISED, not PASS.**
- VTS xStock exits: 12 (8 SL_hit, 4 TP_target_hit); 11 were opened before deploy. The one post-deploy open, RBLX `vts_xstock_spot_1796608347304_97czr2t` (opened 12-07 01:52:27Z), hit SL at 59.60 against stored SL 59.64486 — a tick-crossing fill at the stored level. No break-even, trailing or moonbag exit reasons anywhere in the window (KD-36 keeps them off).

**Objective 6 — friction divergence:** re-anchors since deploy **0** (`portfolio_anchor_events`, 7 rows total, latest 2026-11-20 `auto_divergence`; two `auto_divergence` rows prove the table can show one). ⚠️ **The "non-zero xStock volatility term" has no instrument:** `getDivergenceStats()` has no caller, is in-memory, and holds neither class nor sigma. The seam's input is `signal.metadata.atr` (`active-execution-engine.ts`, the B8.2 seam); SNDK's trade row carries 1.22286, consistent with a non-zero term — `NOT DIRECTLY OBSERVED`.

**Objective 7 — RTB `GEO_DROP`:** `console.log` ⇒ `out.log` stream. 0 lines in every `out__*` archive and `out.log` from 2026-11-30 00:01Z to 2026-12-07 05:03Z — **pre-deploy 0/day, post-deploy 0/day, within range.** ⚠️ No known positive in reach (the scope pre-measured 1 floor failure in 4,112 matched rows over 7 days), so this zero is consistent with the criterion but the instrument is not proven live.

**Still owed:** objective 5 ACTIVE leg (needs a filled ACTIVE xStock open on this build); objective 6 term (no instrument — Step 8 question for Langston); Chrome UI check on a trades tab. A restart before the next filled xStock open does not void these reads; it voids nothing already recorded here.

## UI check 2026-12-07 ~05:10Z — Claude-in-Chrome, Virtual Simulations (`/virtual-simulations`), browser clock Europe/Warsaw (UTC+1)

- **No ATR surface on the trades tabs.** The Closed and Open Trades tables have 30 columns, and none of them carries ATR (header read by script). The UI can therefore show that the affected xStock rows render, but it cannot show the ATR value itself. The ATR evidence stays the database cells above.
- **Closed Trades** (3,000 rows, last 7 days): the post-deploy RBLX `vts_xstock_spot_1796608347304_97czr2t` renders whole. The row reads 12/07 02:52 → 03:11 local (01:52 → 02:11Z), 19m, STOP LOSS. Entry $60.2802, exit $59.6000, target $61.5509, stop $59.6449, net −$1.89. That matches the stored SL 59.64486 and the 59.60 fill recorded above. The pre-deploy NKE and VICI rows render the same way.
- **Open Trades**: 358 rows, 283 of them xStock, with 0 rows showing `$--` or `NaN`. Samples PALL (03:21Z), FFIV (03:10Z) and FTNT (02:47Z) render with entry, current, target and stop.
- **Population check behind the screen, `dt-sql` 05:1xZ:** `vts_open_trades` xStock opened after 2026-12-05T03:20:57Z:
  - own lane: 5 closed + 7 open = **12**, all `atrAtOpen` > 0, 0 zero or null;
  - shadow lane: 2 + 2 = **4**, all > 0.

  These are the same 12 and 4 as the 05:00Z read. The other 243 open own-lane rows were opened before the deploy (12-02..12-05) and carried over the weekend. The UI's 283 is a different object (it includes twin rows) and is not compared.

**Step 7 for this batch is complete on what the data allows.** Two legs remain open, and both go to Step 8:
- objective 5, the ACTIVE leg, is NOT EXERCISED — there has been no filled ACTIVE xStock open on this build;
- objective 6, the volatility term, has no instrument.

## Step 8 — Langston, objectives 1-4: PROCEED (Discord 1579381611592421477, 2026-12-07T06:18:41Z, read at `0f3e367da7d617da0033f656a2b5c3ca8cf974fa`)

He re-derived every cell himself; none is ruled on reported fact. He confirmed `864127d7c…` is an ancestor of the running `63dd2aba7a65…` and that the ATR path is byte-unchanged between them. **His `Review` field is held until objectives 5-7.**

**Two conditions, binding on the Step-11 report:**
- **C-1** — the `active-execution-engine` × `xstock_spot` copy-discriminator cell of objective 4 is **UNMEASURED, not passed.** Its only rows (NKE 2026-11-24, VICI 12-04) are pre-deploy opens with no `atrAtOpen`. Successor: **PANW/USD `d2703ce7-54c7-4966-9eb1-5e8b509f715d`'s exit**, or the next post-deploy xStock paper fill that exits on price. No silence from this cell may be cited for it.
- **C-2** — the objective-4 fill read straddles restart **728 → 729 at 2026-12-07T05:46:52.154Z** (build `63dd2aba7`, deploy by cc-a). The 05:00Z read above said 728 and that no longer holds. Report the fill rate **split at that instant**: pre 67/71 (94.4%), post 2/5 (40%), the post drop being 3 `mce_no_context` rows on `vts-runner` × `crypto_spot` (45/47 → 1/4). xStock cells 17/17 pre, 1/1 post.

**Surfaced, folded into the Step-11 report (disposition 1, no new slot):** on `closed_trades`, `metadata.atr_at_open` survives only on `never_filled` closes (post-deploy 5/5 never_filled vs 0/9 filled-exit or open; pre-deploy crypto 10/10 vs 0/46, xStock 42/42 vs 0/216). Pre-existing and class-symmetric; mechanism unread ⇒ HYPOTHESIS. The key that carries the value on filled closes is `metadata.atr` — KD-169's forward study and KD-164's backtest key on `metadata.atr`.

**Objectives 5-7 — state at 06:2xZ, for the dispatch that follows:**
- **5, ACTIVE leg:** PANW/USD opened **06:00:28Z** (paper, after restart 729), `atr_at_open` = `atr` = 3.123185714285711, stop 480.58, target 508.69; the engine is evaluating it (121 `[3n.q7][XS_FRAME]` lines in `error.log`). ⚠️ **Its 0 `ATR_FLOOR` lines are NOT evidence:** both emit sites (`tec-evaluator.ts`, inside `if (!input.useTrailing || atrUnavailableForTrailing)`) log only on a stop or target HIT, so an open position emits none on either branch. Instrument live today: 2 lines (NKE 01:28:34Z, VICI 01:41:27Z). **The ACTIVE leg is exercised only at PANW's exit.** The 14 other open xStock paper positions are pre-deploy opens carrying `atr_at_open` = 0 and will take the floor when they exit — expected, not a regression.
- **6:** the evaluator logs only on a breach (cooldown-suppressed or AUTO RE-ANCHOR) and `getDivergenceStats()` has no caller, so the volatility term has no per-evaluation instrument. What is observable: PANW is the first filled ACTIVE xStock open on this build and its `metadata.atr` is 3.1232, and that is the seam's input (`active-execution-engine.ts:8609` at `0f3e367da`, `atr: Number(signal.metadata.atr ?? 0)`) ⇒ sigma ≈ 64 bps of entry if the seam ran for it. **Whether it ran for PANW is NOT OBSERVED** — a non-breach evaluation leaves no trace. Re-anchors since deploy: 0.
- **7:** per Langston, the `GEO_DROP` comparison is bounded to a matching session type. Pre-deploy regular sessions Mon 11-30 to Fri 12-04 read 0/day; the first post-deploy regular session is **Mon 12-07 14:30-21:00Z**. Read after it closes.

## Dec 17 recovery of the Dec 7 observations for Step 8

- **Objective 4, condition C-1 — one ACTIVE xStock copy-discriminator witness.** The PANW/USD paper position `d2703ce7-54c7-4966-9eb1-5e8b509f715d` opened Dec 7 at 06:00:28.784Z after restart 729. The `active_trade_logs.position_closed` entry links it to closed trade `3da9abd8-02c0-4f53-bb5e-1c27c3324059`. Its ACTIVE archive row 35311 has the matching stop exit at 10:51:12.402Z, ATR at open 3.123185714285711 and ATR at exit 2.1957142857 with source `mce_context`. The adjacent VTS row 35312 has the same ATRs and a distinct trade identity. Signal provenance row 371232799 provides a matching same-symbol, same-strategy context value at 10:50:02.488Z. The exact serving signal identity is unproved. Preserve C-2 and its original restart-split population.
- **Objective 5 — ACTIVE stop exercised, same-tick branch unproved.** The PANW paper close has a 480.62 fill, 480.78 recorded exit decision price and 480.58 stored stop. The 480.10 exit price belongs to the distinct VTS trade. The archived Dec 7 stderr slice from 10:50:30Z inclusive to 10:52:30Z exclusive contains 1,171 records, 31 matching PANW or the position, including 29 `XS_FRAME` records. It contains zero `ATR_FLOOR` records. The same Dec 7 stderr archive contains NKE and VICI `ATR_FLOOR` positive controls. At serving ref `63dd2aba7a650a80b374bf67dd1190874e842c04` the ACTIVE evaluator takes the real-time position ATR and the close archive separately re-fetches position ATR. Retained state and fallback can yield the same stop. The exit and log absence support the registered no-floor metric for this trade. The exact decision-tick ATR and the branch that consumed it remain unproved.
- **Objective 6 — volatility term still unobserved.** The PANW data prove the input was available. The retained evidence still lacks a read of the value at the divergence calculation.
- **Objective 7 — Dec 7 regular-session result unavailable from staging retention.** The registered 14:30–21:00Z stdout window is outside the 28 currently retained stdout archives. The earliest archive is `out__2026-12-10_12-01-36.log.gz`; its first record is timestamped Dec 10 at 06:01:07Z. `STORAGE_POLICY.md` classifies PM2 stdout as rotate-and-discard. Check for an independently retained exact session extract before grading. The weekend-only read and later trading sessions cannot grade the original window.

REVIEWER: claim-only · Can the PANW exit prove the ACTIVE xStock copy and evaluator branch? · The ACTIVE/VTS records and ATR values are distinguishable; same-tick branch remains unproved · re-derived y. The bounded stderr and stdout-retention checks are NOT RE-READ by a fresh internal reader. Step 8 remains partial pending Coltrane's ruling on the three objectives.

### Independent replay commands

Run this SQL through staging's read-only `dt-sql`:

```sql
select id, captured_at, trade_id, symbol, source, asset_class, mode, strategy, exit_reason,
       exit_price, atr_at_exit, state_snapshot->>'atrAtOpen' as atr_at_open,
       state_snapshot->>'atrAtExitSource' as atr_at_exit_source
from exit_decision_archive
where captured_at >= '2026-12-07 10:50:00+00' and captured_at < '2026-12-07 10:55:00+00'
  and id in (35311, 35312)
order by id;

select id, position_id, trade_id, timestamp, event_type
from active_trade_logs
where timestamp >= '2026-12-07 10:51:11+00' and timestamp < '2026-12-07 10:51:14+00'
  and position_id = 'd2703ce7-54c7-4966-9eb1-5e8b509f715d'
  and event_type = 'position_closed';

select id, symbol, opened_at, closed_at, close_reason, exit_decision_price, stop_loss,
       exit_price, actual_exit_price
from closed_trades
where id = '3da9abd8-02c0-4f53-bb5e-1c27c3324059';

select archive_id, captured_at, symbol, strategy, asset_class, ind_atr
from signal_eval_provenance
where captured_at >= '2026-12-07 10:50:01+00' and captured_at < '2026-12-07 10:50:05+00'
  and archive_id = 371232799;
```

Run this read-only Python on staging for the bounded stderr slice and current stdout retention:

```python
from collections import Counter
from glob import glob
import gzip

counts = Counter()
with gzip.open("/var/log/dawntrader/error__2026-12-08_00-00-04.log.gz", "rt", errors="replace") as log:
    for line in log:
        clock = line[:19]
        if "2026-12-07 10:50:30" <= clock < "2026-12-07 10:52:30":
            counts["lines"] += 1
            counts["floor"] += "ATR_FLOOR" in line
            if "PANW" in line or "d2703ce7" in line:
                counts["position"] += 1
                counts["frames"] += "[XS_FRAME]" in line
        if clock.startswith("2026-12-07") and "ATR_FLOOR" in line:
            if "NKE/USD" in line or "VICI/USD" in line:
                counts["controls"] += 1
print(dict(counts))

archives = sorted(glob("/var/log/dawntrader/out__*.log*"))
print("stdout archives:", len(archives))
if archives:
    oldest = archives[0]
    open_log = gzip.open if oldest.endswith(".gz") else open
    with open_log(oldest, "rt", errors="replace") as log:
        print(oldest, log.readline()[:26])
```

## Coltrane Step 8 ruling — Dec 17 14:22:16 UTC

Exact evidence `048603a13c07e1c44c44571599c7e37359eefcca` on `review/analyst-kd165-dec17-atr`, redispatch `1583127051836334101`. Coltrane reran the staging SQL and logs. **Step 8 remains PARTIAL.**

- **Objective 4 C-1 passed.** Only archive 35311 joins to the PANW paper close through the position identity. Keep it as a separate restart-729 witness. Coltrane reproduced the original C-2 split of 67/71 at restart 728 and 2/5 at 729.
- **Objective 5 paper stop confirmed.** The position-keyed frame at 10:51:12Z shows the 480.10 bid crossing the 480.58 stop and returning `stop_hit`. The paper fill was 480.62. The separate VTS trade filled at 480.10. The log check reproduced the 1,171-line denominator and the two `ATR_FLOOR` controls. Decision-tick ATR and the TEC branch remain unobserved. Five post-deploy shadow closures in the bounded review carried positive entry ATR; zero joined to an exit archive by trade ID. Shadow exit behavior remains unproved.
- **Objective 6 remains unobserved.** PANW's stored values imply 63.74 bps if the calculation ran. The deployed evaluator can skip before calculating sigma, and the retained statistics omit it. The review found no anchor events from deploy through the Dec 7 close and reproduced two historical auto-reanchor controls.
- **Objective 7 remains ungradable for Dec 7.** The exact 14:30–21:00Z staging stdout aged out. A bounded search of the two Dec 7 CC-C transcript files and the repository record found the intended read but no exact session extract. Process stdout rotates out under `STORAGE_POLICY.md`. Coltrane allowed one fresh 14:30–21:00Z regular session on a verified ATR build, with complete stdout, build and restart coverage, xStock RTB population, a known `GEO_DROP` control and the matching pre-deploy comparison.

### Dec 17 Objective 7 replacement read

Candidate interval is Dec 17 14:30–21:00 UTC. Fixed the interval before inspecting its `GEO_DROP` outcome. Initial verification actually ran at 14:33:26 UTC. The deploy record and build ID agree on `bf656884c9523498dafe1428f7a2ea5bf43d88ba`, restart 730; PID 1798845 had started Dec 7 at 08:39:34 UTC. At 14:33:45 UTC the open stdout file's first timestamp was Dec 17 12:01:34 UTC. The ATR deployment is an ancestor, and the ATR record, ACTIVE engine and RTB producer files match the Dec 7 reviewed serving build `63dd2aba7a650a80b374bf67dd1190874e842c04`.

Read after 21:00 UTC. Local wake set for 21:05 UTC (`7cd25e2e-2ce6-4d1e-a175-556365d3522f`). Reconcile the complete half-open interval across rotations, with file identity and time bounds, full build and PID/restart continuity, xStock RTB population and the actual marker at the serving writer. The serving marker logs symbol, strategy and price geometry without an asset class. Attribute any matching records through a verified class-aware source and keep ambiguous symbols unresolved. Preserve the extract and receipt before rotation. Read the matching pre-deploy regular-session comparison. A pre-session archive check of the rotation named `out__2026-12-17_12-01-14.log` returned no marker. The known genuine marker control is still owed. If continuity, qualifying population, control or the comparison cannot be verified, keep the leg ungradable and ask Coltrane for the next eligible read. The candidate carries no staging reservation.

#### Dec 17 replacement read receipt — Objective 7 ungradable

Measured the registered `[14:30:00, 21:00:00)` UTC interval on Dec 17. At 21:05:44 UTC the serving checkout, build marker and deploy record still agreed on `bf656884c9523498dafe1428f7a2ea5bf43d88ba`. PM2 still reported PID `1798845`, restart `730`, online since Dec 7 08:39:34.770 UTC. The latest checkout reflog entry was Dec 7 08:39:17 UTC. The deploy record still read Dec 7 08:39:45 UTC and restart 730. This matches the opening read at 14:33:26 UTC.

| Stdout source as read | Inode | Observed timed bounds UTC, Dec 17 | Timestamped lines inside the interval | Exact `RTB_RANKED` | Exact `GEO_DROP` |
|---|---:|---|---:|---:|---:|
| `out__2026-12-17_16-01-43.log.gz` | 258163 | 12:01:34–16:02:00 | 4,968,928 | 54 | 0 |
| `out__2026-12-17_20-00-05.log` | 255697 | 16:02:02–20:00:22 | 13,338,396 | 9 | 0 |
| `out.log` through the sampled byte boundary | 289330 | 20:00:23–21:07:23 | 3,132,316 | 1 | 0 |

The three sources bracket both session bounds. They contain 21,439,640 matching timestamped lines over 23,399 of the interval's 23,400 seconds. There is no timestamped line for 16:02:01 UTC at the first copy-truncate boundary. Whether a line was lost or never emitted at that boundary is unproved. Per-file SHA-256 over the verbatim timestamped lines in the interval, in table order: `1240525a1061c478c7a3275860e28d5a09f9e8a96b3262b61cf342d70d15c251`, `fc254f4300c2db010fcd7210b3e046559016b87c9eea30c75fb848c26b49b28b`, `277e363c49459d05184268940f2caa3b0fdc5f9ca110cace1ac1dfa59a88c2cb`.

The [retained RTB stdout extract](B_XSTOCK_ATR_RECORD_DEC17_RTB_STDOUT.txt) contains all 64 exact ranking lines selected by the command below and zero exact drop-marker lines. The extract's LF SHA-256 is `4312c995bd53f7485210202c524d0247be1a438d489e4f22bc93e8a87014678e` across 8,776 bytes. The ranking lines are a positive control for the stdout source and timestamp filter. They do not prove the drop writer emitted in a reject case. Neither the three searched sources nor the earlier bounded archive and repository searches supplied a genuine drop marker. The pre-deploy comparison remains the historical Nov 30–Dec 4 regular-session read of zero per session with the same missing genuine control. Its raw stdout is outside current retention, whose earliest archive is dated Dec 10. The pre-audit's one floor failure in 4,112 proxy-matched archive rows is a replay input, not a genuine emitted marker.

The `dt-sql` read at 21:07:06.510 UTC found 2,357 captured xStock members, 130 distinct symbols and 159 distinct signal IDs across 64 paper `all` ranking cycles. The same 64-cycle query returned 1,503 crypto members across 40 symbols and 41 signal IDs. Both classes span cycle-clock 14:30:02.121–20:58:45.151 UTC. `nextShadowCycleKey` at `vts-runner.ts:1022–1023` sets the decision-cycle bounds used here. On `bf656884c`, the ACTIVE engine calls RTB across classes at `active-execution-engine.ts:5648`. `ready_to_buy_service.ts:1981–2032` removes refreshing and active-symbol rows before the floor test. `:2039–2057` passes only survivors to capture, which has further geometry, shadow-open and write exclusions. These rows establish xStock participation. They do not count xStock candidates tested or rejected by the floor. The marker has no class or signal ID. No xStock drop can be inferred or attributed from the zero matching lines.

**Disposition.** Objective 7 remains **ungradable**. The first rotation boundary, the genuine marker control and the complete class-aware pre-floor census are unproved. Keep the matching baseline and the Dec 17 14:22:16 UTC partial ruling. Objective 4 C-1 and the paper-stop result stand, alongside the open TEC, shadow-exit and volatility legs. Ask Coltrane to reproduce this receipt and specify the smallest eligible control for a future read. No repeat session or instrumentation is approved by this receipt.

**REVIEWER:** claim-only · `atr_session_controls_reader` · identified pre-floor exclusions, survivor-only capture, classless marker and the replay-only historical control at the exact source · re-derived yes.

To reproduce the bounded marker extract on staging, use the same three content segments. Follow each archive's current compressed name and resolve the final segment from its first timestamp (20:00:23 UTC) after `out.log` rotates. In the first read the final segment was pinned at byte 364,971,421. For coverage, count all matching `YYYY-MM-DD HH:MM:SS +00:00: ` lines in the half-open interval before filtering for either marker. De-duplicate header timestamps at one-second resolution across the three segments and compare this set with the 23,400 expected seconds.

```bash
set -o pipefail
cd /var/log/dawntrader
zcat -f out__2026-12-17_16-01-43.log.gz out__2026-12-17_20-00-05.log out.log |
  LC_ALL=C grep -aF -e '[P19-B7.1][RANK][GEO_DROP]' -e '[8.8.4-C.14.B][RTB_RANKED]' |
  LC_ALL=C awk 'substr($0,1,19) >= "2026-12-17 14:30:00" && substr($0,1,19) < "2026-12-17 21:00:00" && substr($0,20,9) == " +00:00: "'
```

The cycle bounds are Unix milliseconds for 14:30 and 21:00 UTC. Run through `dt-sql`:

```sql
SELECT asset_class, count(*) AS captured_members,
       count(DISTINCT cycle_key) AS cycles, count(DISTINCT symbol) AS symbols,
       count(DISTINCT signal_id) AS distinct_signals,
       min(split_part(cycle_key, '|', 3)) AS first_cycle_ms,
       max(split_part(cycle_key, '|', 3)) AS last_cycle_ms
FROM public.rtb_shadow_pool_members
WHERE mode = 'paper'
  AND cycle_key >= 'paper|all|1797517800000|'
  AND cycle_key <  'paper|all|1797541200000|'
GROUP BY asset_class ORDER BY asset_class;
```

#### Dec 17 Step 8 independent disposition

Coltrane ruled at 21:20:10 UTC in reply to dispatch `1583231279728435364` on exact evidence `f089e613575396e79023baaef7674282ea64d44e`. **Step 8 remains PARTIAL. Objective 7 is UNGRADABLE.** [Exact CI passed all four jobs.](https://github.com/kylegjordan/DawnTraderV3/actions/runs/50158300024)

He independently matched the three stdout hashes and the committed extract hash. He reproduced the 23,399 of 23,400 seconds covered, the uncovered second at 16:02:01 UTC, the 64 rank records, and the zero exact drop-marker lines in the retained slice. The genuine drop-writer control is still missing, and loss of a record at the rotation boundary remains unproved.

His additional check joined all 64 paper capture cycles to unique stdout rank timestamps. Every rank was present and each matched cycle had `total = valid = captured`, including 2,357 xStock members from 130 symbols and 1,503 crypto members. In each challenge, shifting one timestamp or increasing one starting count reduced the exact match to 63 of 64. On the serving build, the intervening filters only remove candidates (`ready_to_buy_service.ts:1981`, `:2017`, `:2044`, `:2054`). This reconciles the class-stamped candidates reaching the floor in those 64 observed cycles. Whole-session coverage remains unproved.

Both prerequisites must be established before booking another read:

1. **One genuine, class-attributed reject.** Recover an actual writer emission from a verified equivalent build and pass it through the same collection and parser, or propose a separately cleared isolated run through that path. Preserve the stamped xStock candidate, cycle and signal ID, class, entry, stop, ATR and effective thresholds. Show it reached the floor after the upstream guards, passed the absolute floor, failed the ATR floor and emitted the exact marker. The next session must capture continuously across rotation and reconcile each cycle by class. Where `total` exceeds `valid`, record the candidates immediately before the floor to distinguish upstream removals from floor rejects.
2. **A reproducible comparison.** Preserve Nov 30–Dec 4 as the historical regular-session record of zero per day. Grading needs the matching 14:30–21:00 UTC pre-deploy extracts or equivalent contemporaneous evidence with build identity, coverage, class attribution and per-session counts. The one rejection among 4,112 proxy-matched archive rows exercised the floor arithmetic only. If the baseline cannot be recovered, submit a comparison method for review before collecting another session.

Objective 4 C-1 stays PASS, with the separate restart-729 PANW witness and C-2 split of 67/71 and 2/5. The PANW paper stop stands. Decision-tick ATR, the TEC branch, shadow exits and the volatility term remain open. No new ATR session has been booked. Return to row 124b Step 2 and its Dec 18 capacity-only window. Joint 8a/8b remains held.
