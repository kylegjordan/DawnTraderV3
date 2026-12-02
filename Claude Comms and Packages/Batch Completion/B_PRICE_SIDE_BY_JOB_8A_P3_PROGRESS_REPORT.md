# B-PRICE-SIDE-BY-JOB rows `8a-P3` + `8a-P4` — PROGRESS REPORT — OPEN: waiting on `8a-P4c` (VTS xStock) and the xStock trigger re-land

**Status:** `STEP: 10 of 11` (governance landed 2026-09-22) · `NEXT STEP: 11 of 11`, as an honest progress report. **This is not a completion report.** Kyle, 2026-09-15: the exit/fill-side work is one batch in two halves and is not presented as complete until both land. The crypto half (`8a-P3`) and the paper xStock half (`8a-P4a`, `8a-P4b` with C1) are live; `8a-P4c` (VTS xStock) is not built. *(Until 2026-09-22 this line read "STEP 8 … the xStock half has not started"; the file keeps its `8A_P3` name because every citation points at it.)*
**Scope / audit / plan:** `Scope Files/B_PRICE_SIDE_BY_JOB_8A_P3_SCOPE_AUDIT_AND_PLAN.md` (r4 approved `0b6c93d20`, OBJ-6 restated at Step 4 r3). **Change list:** `Change Lists/B_PRICE_SIDE_BY_JOB_8A_P3_CHANGE_LIST.md` (§6-§7 carry every review round).

---

## 1. WHAT IS LIVE

| deploy | sha | pm2 restart | `pm_uptime` (the anchor) | what it carried |
|---|---|---|---|---|
| 1 | `7e3d64c842becab7d1ad7395919ceae02477e80d` | #622 | 2026-09-15T11:59:22.448Z | the seven crypto cells, the refusal rails, the epoch migration |
| 2 | `91647c9b99e2c0c1c548bab6127134301fd5f6a0` | #623 | **2026-09-15T12:15:04.144Z** | twin log lines tagged with asset class and a literal reason token (`af86443ad`); the VTS no-decision rail made crypto-only (`91647c9b9`) |

**Reviews:** Langston Step 4 approved `aecb8b15d`, cleared `68b270867` and `7e3d64c84`, approved `af86443ad` + `91647c9b9` together. **CI, per job, all four green:** `16ab0293b` run 34962177445 · `57d89095e` 34963990727 · `aecb8b15d` 34965015133 · `68b270867` 34965361128 · `7e3d64c84` 34965754189 · `af86443ad` 34966716982 · `91647c9b9` 34967136817.
**Rollback:** `66ff8d70299fde2ff2a9e4cd050b460739d78f4d`, after running `2026-09-15-b-price-side-8a-p3-vts-crypto-epoch-rollback.sql` by hand.

⛔ **EVERY `8a-P3` MEASUREMENT WINDOW ANCHORS ON `pm_uptime` OF DEPLOY 2 — 2026-09-15T12:15:04.144Z** — not on `deployed_at` (a post-check stamp that runs late), and not on deploy 1: between the two, the twin lines were class-blind.

**`pm_uptime` IS THE CODE-LIVENESS BOUNDARY, NOT THE DATA-VALIDITY BOUNDARY (Langston).** State that cold-starts after boot gets its own, separately named instant, and a row is cited only from it:
| state | data-validity instant | read |
|---|---|---|
| VTS crypto touch sides (the `vtsSimulation` bucket) | first `[PriceCache][vtsSimulation] refreshed` after boot: **2026-09-15 12:16:07Z** | out.log; the first `[8a-P3][VTS_TOUCH]` after boot is the same second (`exitLooks=39`, `exitNoTransactableSide=0`) |
| paper crypto entry-fill sides (the `openTrade` lane) | first `[PriceCache][openTrade] refreshed` after boot: **none yet** — no crypto position is held, so the lane has no members | read per window at Step 7 |
| book state, per xStock symbol | the first frame with `validated=true` after that symbol's seed. MDB/USD seeded 12:15:12.373Z and read `validated=false framesSinceSeed=0` at 12:15:13Z | read per symbol at Step 7. ⚠️ No `8a-P3` crypto figure reads book state; this row exists so a book-state window never cites seeded frames |

## 2. THE DEPLOY-TIME RECORD (Langston's carries, written at the deploy, not afterwards)

**Carry 1 — the stale alert.** `651193b5-ca7d-4782-b2b8-3199615f8125` (`book-state-hollow-paper-MDB/USD`) resolved 2026-09-15T12:00:05.932Z by `cc-c` with the deployed sha as evidence, freeing the dedupe key so MDB/USD can mint the corrected body (`68b270867`).

**Carry 2 — a population boundary.** Deploy 2's `pm_uptime` (12:15:04.144Z) splits every window whose instrument reads book-state. Deploy 1 (11:59:22.448Z) is a second boundary inside a 16-minute pre-window that nothing in this batch is measured across.

**Carry 3 — what the cold seed is NOT.** MDB/USD re-seeded at 12:15:12.373Z (`mid=377.25 spread=0.00663`) on an empty retained-spread ring, i.e. **vacuously plausible**. That clears the absorbing state without exercising any clear path. ⛔ **Post-deploy quiet on MDB/USD is not evidence that `B-BOOK-STATE-RESEED-ESCAPE` (`3b.f-e`) is unneeded, and may not be cited for it.** The same held at deploy 1: 0 `REFUSE unvalidated` lines on MDB/USD in the five minutes after 11:59:22Z, against 1,481 frames before it.
⚠️ **MDB/USD is simultaneously in the exit freshness-skip class** (alert `02944001`, mark 360 s against a 300 s ceiling, still active). No MDB cold-seed observation is read without saying so.

## 3. WINDOW-OPEN STATE (Langston's `af86443ad` conditions)

**Excluded pre-window, 11:59:22.448Z → 12:15:04.144Z — counted, not assumed empty.** Instrument: `grep` over staging `out.log` + `error.log`, whose reach starts 06:55:26Z and therefore covers the window; `TWIN_SKIPPED` returning 2 is the positive control that the pattern matches.

| line | count in the excluded window |
|---|---|
| `[VTS][TWIN_OPENED]` | 0 |
| `[VTS][TWIN_SKIPPED]` | **2 — per class: xStock 2, crypto 0.** 12:07:57Z `MARA/USD/sma_trend_ride` and 12:08:27Z `OKLO/USD/sma_trend_ride`. ⚠️ The class is read from the SYMBOL against the xStock universe, not from the line (the line carried none) — an out-of-band reading, stated as such |
| `[VTS][TWIN_FAIL]` | 0 |
| `[VTS][TWIN] … not in openVirtualTrades` | 0 |
| `MAKER_RESTED` (paper + VTS) | 0 (crypto 0, xStock 0) |
| `[8a-P3][VTS_TOUCH]` passes (deploy-1 code) | 6 in 12:03:25-12:08:25Z, crypto `exitLooks=39` each — excluded from every window, cited only in §4 as path evidence |

For the OBJ-5 and OBJ-6 lines, every other excluded count is 0 in both classes, so their exclusion cannot correlate with what they measure at a size that matters.
⚠️ **OBJ-2 IS DIFFERENT: its own population WAS excluded** — about **234 VTS crypto exit looks** (6 passes × `exitLooks=39`) ran on deploy-1 code in the span. They are OBJ-2's measured population, not an adjacent one, and they are excluded from both of OBJ-2's windows.

**Twin switch at window open** — read site `module_constants` (`module_name='maker_taker'`, `constant_name='twin_enabled'`), by psql on staging at **2026-09-15 12:15:55Z**: `crypto_spot` = 1, `xstock_spot` = 1, both `updated_by p19-b7-2c` 2026-07-02. **Re-read at the same site at window close.**
⛔ **FLIP RULE, pre-registered before any data:** a flip on either class mid-window **splits** the window at the flip instant; if either side of the split is below its n-floor, the twin arm is **void** for that window (the F-G-2 A4 precedent). Neither side alone may claim a result below its n-floor.

**n-floors, named before the window collects anything:**

| quantity (crypto only, from deploy 2's `pm_uptime`) | n-floor below which only counts are published, never a ratio |
|---|---|
| OBJ-6 primary rests, per lane — numerator `MAKER_RESTED … ask=none` | denominator A (all `MAKER_RESTED`) ≥ **30**; denominator B (+ `MARKETABLE_TAKER_FALLBACK` + `MAKER_MARKETABLE_DROPPED`) ≥ **30** |
| OBJ-6 twins — numerator `TWIN_OPENED` maker `ask=none` | denominator (`TWIN_OPENED` maker + `TWIN_SKIPPED … reason=marketable_maker`) ≥ **30** ⚠️ at the ~5-hour base rate of 3 opens / ~26 skips across BOTH classes, this may take days |
| OBJ-5 honest crypto maker fill rate | ≥ **30** post-epoch crypto maker placements |
| OBJ-2 REAL-LANE VTS crypto exit rate per open position-hour, split by close reason — see the OBJ-2 window rule below | Per reason arm, per window: ≥ **30** real-lane crypto closes; AFTER also ≥ **1,000** exit looks. Shadow lane: counts only. ⚠️ The look floor binds AFTER only: `[8a-P3][VTS_TOUCH]` has one emit site and did not exist before deploy 1, so BEFORE is closes over open position-hours. Below any floor, both windows publish counts only and no rate comparison is made |

**OBJ-2 WINDOW RULE — fixed before the data (Langston's objections folded; the r1 clock-keyed burst rule is WITHDRAWN).**
- **The population is keyed on the LANE, not on the clock.** The VTS crypto close population holds two lanes: `context->>'shadow' = 'true'` is the **reorg-B4 shadow lane** marker (`vts-runner.ts:1006`, the flag that splits boot rehydration), NOT F-G-2's shadow arm. Langston's read of BEFORE (`vts_open_trades` closed crypto, 12:36:07Z): **1,107 closes, 1,056 shadow-lane, 51 real-lane**, and the shadow lane's mass arrives in bursts unrelated to the clock (125 closes in 7 seconds at 12:32:07Z). ⇒ **OBJ-2 is measured on the REAL lane** (`context->>'shadow'` absent); **the shadow lane is published as its own arm, counts only.** A clock burst rule would have removed 94% of BEFORE and still left a residue 61% shadow. *Withdrawn with it, one line each: the bursts were "scheduled at 00:00, 07:00 and 19:00Z" — one day read as a pattern; "both spans contain a 00:00Z hour, so it bites symmetrically" — false, BEFORE holds that hour whole and AFTER holds 16 minutes of it.*
- **Split by close reason, not pooled.** A bid trigger moves stop-outs and target-hits in opposite directions, so a pooled rate can read flat while both legs move. Real-lane reasons come from `[11.6][Exit] … closed via <reason>` (`vts-runner.ts:3984`, `resolveOpenVirtualTrades`); `vts_open_trades` and its `context` carry no close reason. That line carries no asset class and no trade id, so reasons reach the real-lane crypto rows only through a join.
  - ⛔ **THE JOIN RULE, pre-registered.** Key = (`symbol`, `closed_at` truncated to the second) on `vts_open_trades` real-lane crypto rows, against (`symbol`, log timestamp second) on `[11.6][Exit]` lines. A key with exactly one row and one line is **matched**. A key whose row count and line count differ, or whose lines disagree on reason, is **ambiguous**: its rows get a reason only if every line in the group carries the same one, otherwise they stay unassigned. A row with no line at its key is **unmatched**. **Matched, ambiguous-group and unmatched counts are published beside the reason split, on both windows.** ⛔ **Ambiguity is directional** (a group's majority reason is `stop_hit` almost every time, so assigning it can only pad the leg that moves), so OBJ-2 is published twice from the same counts: **PRIMARY = matched rows only; SENSITIVITY = matched + ambiguous-assigned**, each with its n. Different sign ⇒ the read is published as **not comparable** and superseded onto `B-EXIT-LINE-IDENTITY`. ⚠️ The preserved BEFORE file's 101 lines (97 / 4) span BOTH classes: they are never set beside the real-lane crypto denominator (51 in BEFORE).
  - **The UNMATCHED FRACTION is published per window, side by side.** Unmatched rows leave the reason numerators but stay in the open-position-hours denominator, so they bias every arm down; if the fraction differs BEFORE vs AFTER, the comparison is confounded in a direction nothing else here catches.
  - ⛔ **WHAT INCONCLUSIVE-EXTEND BUYS, SAID NOW:** with `target_hit` at about 1 real-lane crypto close per 12 hours, a 30-floor on that arm needs roughly 15 days PER WINDOW. So "stop leg moves, target leg below floor" is the near-certain outcome, and a longer clock is not the instrument that fixes it. ⇒ **OBJ-2 is published at the fixed extract as a descriptive read — both legs' counts, the stop-leg rate pair, the unmatched fractions — and is NOT the batch's verdict on the bid switch.** ⛔ **That includes the stop-leg rate pair:** it is computed off the same symbol-and-second join, so it may not be quoted anywhere as a partial verdict — the extract says so in its own words when it is published. That verdict rests on OBJ-1 (divergent fixtures plus stamped decision prices) and OBJ-3 (booking at the bid). The target-leg comparison is not extended inside `8a-P3`: a multi-day real-lane read of both legs starts once `B-EXIT-LINE-IDENTITY` puts the trade id on the reason line, and it is not held against this batch's close. *(The key is not 1:1 — Langston measured on BEFORE's 51 real-lane crypto rows: 6 duplicate groups, e.g. CRV/USD 09:12:23 with 3 rows and 2 lines; three groups with 2 rows and 1 line; AKE/USD 10:34:23 with no line. The emitter is NOT changed mid-window, which would split it; its fix is homed below.)*
  - ⛔ **THE TARGET LEG CANNOT BE READ, SO THE SPLIT CANNOT BE EXERCISED, AND THAT IS PRE-REGISTERED.** On BEFORE's 51 real-lane crypto closes the split is about **49 `stop_hit` / 1 `target_hit`** (Langston, first-match). The target leg is the countervailing signal a bid trigger would move the other way, so at n = 1 it is unreadable. ⇒ **`target_hit` publishes counts only; if the stop leg moves while the target leg is below its floor, the read is published as not comparable and superseded onto `B-EXIT-LINE-IDENTITY`** (no clock is extended inside this batch). A stop-leg-only move is not this batch's answer.
- ⛔ **BEFORE's reasons are preserved NOW, not at extraction** (`out.log` rotates on a ~2-day floor): all 101 `[11.6][Exit]` lines in 2026-09-14 23:59:22.448Z → 2026-09-15 11:59:22.448Z, from `out__2026-09-15_00-00-00.log`, `out__2026-09-15_06-55-22.log` and `out.log`, saved at 12:38Z (file mtime) to staging **`/home/deploy/8ap3_before_exit_lines_2026-09-15.txt`** (outside the deploy worktree). Both classes, by reason: `stop_hit` 97, `target_hit` 4. The shadow lane has no per-close reason line (`[9.2][EXIT]` is per tick; `[reorg-B4][SHADOW_RESOLVE]` is a per-pass count), so its arm has **no reason split**.
- **Spans, equal and fixed:** BEFORE = 2026-09-14 23:59:22.448Z → 2026-09-15 11:59:22.448Z; AFTER = 2026-09-15 12:16:07Z → 2026-09-16 00:16:07Z; **extracted at 2026-09-16 00:16:07Z.** BEFORE crosses no restart (pm2 `restart_time` 621 at the 09-14T21:33:29Z deploy, 622 at deploy 1, 623 at deploy 2 per Langston's read).
- ⛔ **RESTART RULE, for every `8a-P3` window:** any restart or deploy inside a window **splits** it at that restart's `pm_uptime`; neither side below its n-floor may claim a result.
- **Window ends are fixed instants only.** OBJ-2 as above; OBJ-5 and OBJ-6 end at **2026-09-22 12:16:07Z**. If Step 11 would land before an end, the objective is published as-of that moment with its n and marked **INCONCLUSIVE-EXTEND** — except OBJ-2, whose below-floor and different-sign outcomes take the not-comparable, superseded-onto-`B-EXIT-LINE-IDENTITY` wording above, never this marking — the author does not get to choose the stop either.

**Reading rules carried from review:** `TWIN_FAIL` and the not-in-openVirtualTrades warn are published beside every twin figure, even at zero; the twin numerator is read as a ratio only once at least one crypto `ask=none` line exists in the window, otherwise it is "0 of N with no observed positive"; and every figure here is `console.log` in `out.log` (rotates several times a day, ~2-day floor), so lines are **extracted inside the window as it runs**, not looked back at.

**Pre-registered, from the plan:** VTS exit touch refusal ≈ 0 with the `vtsSimulation` bucket at 157-159 symbols per pass; paper entry-fill STEADY-STATE refusal ≈ 0 while the `openTrade` lane is healthy (FIRST-LOOK refusals are expected and are counted separately).

## 4. STEP 7 EVIDENCE SO FAR

- **The new code is the running code.** `EVAL_EXIT` prints the new `entryFillLooks / entryFillRefusedFirstLook / entryFillRefusedSteady` fields after deploy 1 (fields that do not exist in the prior build).
- **Epochs moved exactly as asserted** (read after deploy 1): `vts/crypto_spot` 5 → **6**; `paper_sim/crypto_spot` **created at 3** (= `paper_sim/*` 2 + 1); every other epoch row unchanged (`*/live` 2, `*/paper_sim` 2, `*/vts` 3, `xstock_spot` live 3 / paper_sim 4 / vts 7).
- **VTS crypto exits are being decided on the bid, with no refusals, between the deploys:** `[8a-P3][VTS_TOUCH]` 12:03:25-12:08:25Z, six passes, `exitLooks=39` each, `exitNoTransactableSide=0`, `bookedNoBidClamp=0`. Shadow lane `looks≈990`, `noTransactableSide=0`. ⚠️ **Pre-window evidence, deploy 1 — cited only as "the path runs and does not refuse", never as a window figure.**
- **No VTS no-decision escalation fired** (0 lines, and 0 `no-trigger-vts-*` alert rows, read 12:16:37Z). ⚠️ That is because deploy 2's restart reset the streaks before any reached 10 minutes, not because the rail was quiet on its merits.
- **UI (Claude-in-Chrome, `/paper-trading`, 12:04Z):** the Paper Trading page renders — open trades 5 / 15, realized balance, activity, per-class and per-strategy tables. ⚠️ No crypto close has happened since the deploy, so OBJ-7's "new crypto closes render with sane exit prices" is **not yet verifiable**; the tab-level check waits for one.
- **Deploy-drift rung 2 (`87b7b591`) cleared on its own after deploy 2** — absent from the active, unacknowledged set at the next read, as expected with staging at the branch head.
- **Not caused by this batch, measured:** the KrakenWS `Cannot read properties of undefined (reading 'toUpperCase')` parse error ran 4 times today before deploy 1 and once after.

## 5. STEP 7 FINDING — THE VTS NO-DECISION RAIL PAGED ON THE WRONG POPULATION (fixed in deploy 2)

After deploy 1 the rail's open-streak map grew 0 → 53 → 55 → 60 between 12:04:25Z and 12:08:25Z while crypto `exitLooks` held at 39 and `exitNoTransactableSide` at 0. The rail keyed on every trade the evaluator could not decide, whatever its class, so it was heading for pages at ~12:15Z on a population this crypto batch never scoped — including, possibly, the off-hours xStock staleness case Kyle's `#994` ruling says must not page.
⛔ **THE CLASS MIX OF THOSE STREAKS IS UNMEASURED, AND NOW UNRECOVERABLE (Langston Step-4 C1).** `no_usable_mark` fires before `no_transactable_side` in the evaluator, so BOTH classes can produce it; `exitNoTransactableSide = 0` bounds crypto's no-side count and says nothing about the mix. Langston asked for the streaks to be enumerated by class before deploy 2; his condition arrived at 12:16:51Z, after deploy 2 had reset the map at 12:15:04Z. ⇒ **If any were crypto `no_usable_mark`, a crypto page after deploy 2 is the rail working, not the fence failing** — pre-registered here. The `vts-runner` code comment beside the fence still says the extra streaks "were xStock"; it is corrected with the `8a-P4` twin-line edits (a comment-only change is not worth a runtime file sitting undeployed and re-arming the drift rung). **Fix (`91647c9b9`):** the streak opens only for `crypto_spot` trades; crypto `no_usable_mark` still counts, as Langston's r2 ruling requires. An xStock no-decision rail belongs to `8a-P4` under the `#994` notify rules.
*Correction, one line:* I first wrote that at least 21 of the 60 streaks were xStock; that was an inference, not a measurement. The map size prints before the pass-end prune, so it gives no floor at all; only a post-prune count is citable.
⚠️ **FROM DEPLOY 2, `openNoTriggerStreaks` IS A CRYPTO-ONLY GAUGE (Langston C2).** It is never set beside the pre-fence 53-60: two populations across a deploy boundary.

## 5b. THE EXTRACT — 2026-09-16 00:16:07Z, run to the pre-registration

**Window integrity:** pm2 `restart_time` 623 and `pm_uptime` 2026-09-15T12:15:04.144Z at the extract — unchanged, so **no restart split either window**. `twin_enabled` re-read at close: `crypto_spot` 1, `xstock_spot` 1, `updated_by p19-b7-2c` — **unflipped, so the flip rule has nothing to split.** Epochs at close: `vts/crypto_spot` 6, `paper_sim/crypto_spot` 3.

### OBJ-2 — real-lane VTS crypto exits (DESCRIPTIVE, not the verdict; the stop-leg pair rides the same join and may not be quoted as a partial verdict)

| | BEFORE (12h to 11:59:22.448Z) | AFTER (12h from 12:16:07Z) |
|---|---|---|
| real-lane crypto closes | **51** | **63** |
| open position-hours (real lane) | 655.2 | 302.8 |
| closes per open position-hour | **0.078** | **0.208** |
| matched / ambiguous groups (rows) / unmatched | 37 / 6 (13) / 1 | 34 / 14 (28) / 1 |
| **unmatched fraction** | **0.020** | **0.016** |
| PRIMARY (matched only) | stop 36 · target 1 | stop 32 · target 2 |
| SENSITIVITY (+ambiguous-assigned) | stop 49 · target 1 | stop 56 · target 4 · timeout 2 |
| exit looks (floor binds AFTER only) | n/a by construction | **18,032** ≥ 1,000 ✔ |

⛔ **The target leg is below floor on both sides (1 and 2 against 30), so OBJ-2 is published as NOT COMPARABLE and superseded onto `B-EXIT-LINE-IDENTITY`.** The stop leg is above floor on both PRIMARY and SENSITIVITY and both move the same direction with the rate, but per the pre-registration that is a descriptive read only. The unmatched fractions are close (2.0% vs 1.6%), so the denominator bias does not differ materially between windows.
**Shadow lane, counts only:** BEFORE 1,056 closes, AFTER 433.

### OBJ-3 — VTS crypto booked exits (`exit_decision_archive`, `mode='vts'`)
AFTER: 45 `SL_hit`, 3 `TP_target_hit`, 2 `time_stop`, **all 50 with a booked exit price**; BEFORE: 44 `SL_hit`, 1 `TP_target_hit`. Stop-leg average R: **−1.0762 AFTER vs −1.0777 BEFORE**. ⚠️ **LIMIT, STATED: the archive does not record the bid**, so "booked at the bid" is not directly readable from it. What is readable: **`bookedNoBidClamp = 0` over 720 passes** — no crypto close fell to the clamp arm — plus the resolver's own fence. OBJ-3 is therefore **partially verified**: the arm that would show a failure is silent and proven live by its unit fence, but no row-level bid comparison exists in the DB.

### OBJ-5 and OBJ-1's paper legs — NO POPULATION, and the instrument is proven live
The paper crypto lane **opened nothing in the window**. Controls: `closed_trades` opened since the cutover = **10 rows, all xStock**; closed inside AFTER = **11, all xStock**; the newest crypto paper row opened **2026-09-14 23:29:25Z**, ~13 h before the cutover; open positions at the extract = **4, all xStock**. The same queries return xStock rows, so this is a real **0 of 0**, not a dead instrument. ⇒ **OBJ-5 (honest crypto maker fill rate) and OBJ-1's paper entry/exit legs are UNMEASURED for this window and carry forward.**

### OBJ-6 — the permissive no-ask arm, crypto only
| arm | window count |
|---|---|
| numerator `ask=none` (rests and twins, all lanes) | **0** |
| denominator A — crypto `MAKER_RESTED` | 16 (paper 9, VTS 7) |
| denominator B — A + crypto `MARKETABLE_TAKER_FALLBACK` 4 + `MAKER_MARKETABLE_DROPPED` 34 | 54 |
| twins — `TWIN_OPENED` 16 + `TWIN_SKIPPED reason=marketable_maker` 9 | 25 |
| `TWIN_FAIL` · not-in-`openVirtualTrades` | 0 · 0 |
⛔ Every denominator is **below its 30-floor except B (54)**, and the numerator is 0 with **no observed positive anywhere in the window** — so this is "**0 of N with no observed positive**", never a rate. xStock twins in the same window: 139 `marketable_maker`, 9 `degenerate_fallback` — the class tags work, and pooling them would have been the contamination Step 4 r3 CONDITION-1 caught.

### The rails, over 720 VTS passes and 28,783 paper frames
`exitLooks` 18,032 · `exitNoTransactableSide` **72 (0.40% of looks)** · `entryFillLooks` 156 with **0** first-look and **0** steady-state refusals · `bookedNoBidClamp` 0 · **0** escalations · **0** `ENTRY_FILL_RECORD_FAILED` · paper `noTriggerRefusals` 0 · **`exitEvalHit` 15 — the first non-zero hit count on this path, which `8a-P2` closed without.**
⚠️ The 72 no-transactable-side refusals sit **above** the pre-registered "≈ 0" for the VTS exit ceiling. They are 0.40% of looks and produced no escalation (no single trade reached 10 minutes), but the pre-registration said ≈ 0 and this is not 0: **carried to Step 8 as an open question for Langston, not explained away here.**

## 5c. STEP 8 — LANGSTON CONFIRMED THE EXTRACT (2026-09-16 00:33:51Z) ON TWO CONDITIONS, DISCHARGED 2026-09-18

**Read state:** pm2 `restart_time` **623**, `pm_uptime` **2026-09-15T12:15:04.144Z** — unchanged, so every in-memory counter below is deploy 2's LIFETIME, not the §3 window. Funnel snapshots on staging: `/home/deploy/8ap3_funnel_20260918T190235Z.json`, `…_20260918T190309Z.json` (T2), `…_T3.json` (T3, 19:04:46Z) — `/api/xstocks/filter-diagnostics` → `vtsEvaluation.levelBasisFunnel`.

### C1 — the 72 by reason
| cell (crypto, lifetime to T3) | attempted | accepted | refused | refusals by reason |
|---|---|---|---|---|
| `vts_exit_trigger` **ladder** (the decision) | 463,596 | 462,259 | **1,337** | **`implausible_ticker_spread` 1,337** · `stale_ticker` **0** · every other reason 0 |
| `vts_exit_trigger` book rung (NOT summed with the ladder) | 463,062 at T2 | 21,870 | 441,192 | `no_book` 396,691 · `stale_book` 44,493 · `implausible_spread` 8 — each falls through to the ticker rung |

⇒ **The 90,000 ms age ceiling refused nothing in ~79 hours: its pre-registered ≈ 0 holds.** **Every refusal is the 0.02 spread ceiling — 0.29% of looks.** The pre-registration and the measurement are now in contact on both ceilings.
**Control.** The lifetime check (`ladder.attempted` = lifetime Σ `exitLooks`) is **NOT REACHABLE**: `out.log` now rotates roughly hourly at ~1 GB and keeps 14 files, so its reach on 2026-09-18 starts 06:43:11Z. **The 72 are a subset of the 1,337 by construction** — same process (`restart_time` 623), and the correspondence is mechanical: `tec-evaluator.ts:317` (predicate) / `:322` (reason literal) returns `no_transactable_side` exactly when `triggerPrice === null`, i.e. on the ladder's own refusal, and `vts-runner.ts:3364` increments `exitNoTransactableSide` only on that reason. So `stale_ticker = 0` over the superset means none of the 72 was an age refusal. *(A delta control was also run, T2 → T3: Δ`attempted` 534 = Σ `exitLooks` 267 + 267 carries a positive; its refusal leg was 0 = 0 and is UNEXERCISED.)*
**The entry-fill pointer:** `vts_entry_fill` ladder 4,839 / **9** refused, all `ticker_age_unknown` (not `stale_ticker`); `active_entry_fill` 542 / 0.

### C2 — the rail fired at least four times; four is a floor · **Step 8: C1 and C2 DISCHARGED by Langston 2026-09-18 19:38Z (re-derived at `efd3820e0`)**
- Langston's measurement, 12-hour extract window: longest unbroken run **9 passes, 22:17:07Z → 22:25:07Z, 8 minutes**, against `VTS_NO_TRIGGER_ALERT_AFTER_MS` = 10 minutes.
- ⛔ **The escalation branch has fired live FOUR times, on two symbols** (`created_at`; each `no_transactable_side`, i.e. the 0.02 spread ceiling):
  | id | symbol | created | resolved by |
  |---|---|---|---|
  | `97b42aac` | KII/USD | 09-16 06:49:08.307Z | `langston` |
  | `4c78851e` | FOLD/USD | 09-17 00:57:09.234Z | `langston` |
  | `21c7e12e` | FOLD/USD | 09-17 07:05:09.546Z (`fired_at` 07:07:26.966Z), trade `vts_FOLD_USD_strong_bull_trend_1789598409624` | `cc-c`, after 36 h active |
  | `11b62e77` | KII/USD | 09-17 23:32:10.704Z | `langston` — *"CONDITION STILL LIVE at resolve time"* |
- ⛔ **FOUR IS A FLOOR, NOT A COUNT.** The dedupe key is per SYMBOL (`no-trigger-vts-${symbol}`) while the streak is per TRADE, and a non-resolved row blocks every later mint on that symbol — so the rail reports at most one event per symbol per human resolve.
- **The cost is per-trade minutes, not per-look percentage:** ≥ 4 crypto VTS trades went more than 10 minutes with no exit evaluation in ~79 h, and a refused cycle is a dropped observation — high-water mark, latches, rung ladder and the 2-tick detector do not advance — the early return at `tec-evaluator.ts:317-324` sits above `tecUpdatePosition` (`:401`) and `tecShouldClose` (`:475`).
- **0.02 is KEPT (Langston agrees), because it fails safe:** a stop booked off a spread wider than 2% is a price nobody would take.
- **§9.4 dispositions (Langston):** (1) **added to `8a-P4`** — key the rail's dedupe on the trade id, and give it a re-arm that does not depend on a human resolving a row; (2) **`HOME: B-VTS-NO-DECISION-VALVE, owner CC-C, placed in PHASE_19_PLAN at 3n, after 8a-P4`** — a refusal has no time bound, and the trade ages toward the 7-day max-hold, which books a timeout at the mark. A policy decision, not a fix.
- Retained reach, 2026-09-18 06:43:11Z → 19:06:13Z, **744 passes**: `exitNoTransactableSide` **103 / 185,720 looks (0.055%)** · longest run **8 passes, 15:36:13Z → 15:43:13Z, 7 minutes** · max `openNoTriggerStreaks` 4 · `bookedNoBidClamp` 0.
- `openNoTriggerStreaks = 1` is the simplest reading of a line that carries no trade id, **not a measurement** — it cannot tell one 8-minute trade from eight 1-minute ones. **§9.4 disposition 2: the trade id on the streak line is ADDED to `B-EXIT-LINE-IDENTITY`.**
- ✅ **`openNoTriggerStreaks` = `exitNoTransactableSide` in all 720 extract passes and all 744 retained passes ⇒ ZERO crypto `no_usable_mark` in both.** Every crypto no-decision was a no-side. This discharges the §5 carry in the negative.
- **The SENSITIVITY `timeout 0 → 2` row is fenced:** both are `VVV/EUR` and `VVV/USD`, `duration_min` 10,080.52 — seven days to the second — both booked 23:40:07Z. A max-hold cohort clock landing inside AFTER, **not an exit mode the bid switch created.**

## 5d. THE PAPER CRYPTO POPULATION ARRIVED — read 2026-09-18 ~19:00Z

Since deploy 2: **15 paper crypto opens, 12 closes** (8 `target_hit`, 4 `stop_hit`), 3 still open.

### OBJ-1, paper legs — PASS on the legs the DB can read
| leg | post-deploy | pre-deploy control (crypto, 2026-09-01 → deploy 2) |
|---|---|---|
| **C2** rested target exits: `exit_decision_price` **strictly below** `exit_book_mid` | **8 / 8**, and ≥ the rested limit 8 / 8 | **0 / 18** below; **18 / 18 equal the mid** ⇒ the criterion fails on old rows, as required |
| **C1** maker entry fills: `entry_decision_price` **below the limit** (the ask) | **4 / 4** | **29 / 29 equal the limit** |

⚠️ **C1's "strictly above the mid" leg is NOT READABLE** — no entry-side mid is persisted (metadata keys checked on `05b66d74…`). Stated as unmeasured.
**VTS C3:** `[P19-B7.2c][VTS][MAKER_FILLED]` over the retained reach — **52 crypto fill lines, ask ≤ limit in 52 / 52.** *(The line was missing from the collector's patterns until this read; backfilled from all 14 retained files.)*

### The taker stops — `8a-P2`'s trigger, not an `8a-P3` cell, reported because the question was whether the closes were right
4 `stop_hit`. `exit_decision_price` is the **mark** (`aee` `:2661` `decisionPrice: currentPrice`) and equals `exit_book_mid` on 4 / 4. **In 3 / 4 (CRV, INJ, FOLD) that mark was still ABOVE the stop when the stop fired ⇒ the trigger was not the mid.** Fills walk the book: CRV 0.007%, INJ 0.08%, FOLD 0.13% below the stop; **WLD 0.90% below** — its mark was already below the stop at the decision (gapped between ticks), book 13 ms old, depth 4 ms.
⚠️ The comment at `aee` `:2656-2658` says the decision price *"IS the exit price … by construction"*; on crypto the fill walks the book (CRV 0.30636 vs 0.306605). A label, not behaviour. **Disposition: added to `8a-P4`**, which reworks this path for xStock.

### OBJ-5 — counts only
- **Exit rests:** **8 fill / 0 convert** post-epoch (n = 8, below the 30-floor).
- **Entry rests:** 4 fills over the whole window (DB). Placements are readable only in the retained reach: **77 paper crypto `MAKER_RESTED` lines = 2 real placements (USELESS, AERO — both filled) + 75 PHANTOM rests** (RAY 61, UAI 11, VVV 3) whose position insert then failed on **`#1063`** (`pattern_type` `"ABCD"`), joined by symbol within 3 s in `error.log`. ⛔ **A `MAKER_RESTED` line is printed BEFORE the insert commits, so a line is not a placement.** **Disposition: the rest line moves after the insert — added to `8a-P4`** (it already owns the no-ask placement policy on both lanes). The `ABCD` failure itself is `#1063`, placed at `3m-ENUM`; still firing — 392 to 2,486 failed inserts a day on 09-14 → 09-17 (one log line per failure, read by file date).
- **Age refusals beside the rate:** `active_entry_fill` 542 / 0 · `vts_entry_fill` 4,839 / 9 (`ticker_age_unknown`) · VTS pass counters in reach `entryFillLooks` 1,399, refused first-look 2, steady 2.

### OBJ-6 — retained reach 2026-09-18 06:43:11Z → 19:06:13Z
Numerator `ask=none` **0 on every lane.** Paper A = **2** real rests (77 lines − 75 phantom) · B ≤ **66** (2 + fallback 53 + dropped 11; the fallback lines were not joined to `#1063` failures, so B is an upper bound) · VTS A 5, B 8 · **twins, crypto: `TWIN_OPENED` maker 63 + `TWIN_SKIPPED reason=marketable_maker` 46 = 109 ⇒ 0 / 109**, above its floor. The paper dropped-arm count excludes 11 untagged `[OPEN_FAILED] stage=MAKER_MARKETABLE_DROPPED` companion lines, one per drop.
⛔ **EXCLUDED SPAN, counted as UNKNOWN, not assumed empty: 2026-09-16 00:16:07Z → 2026-09-18 06:43:11Z** — the lines were not extracted while retained. `MISTAKE: skipped-the-gate [B-PRICE-SIDE-BY-JOB 8a-P3] — §3 pre-registered extraction inside the window; I did not keep it running and the rotation (now ~hourly) took the span.` The collector `/home/deploy/8ap3_collect.sh` now greps each rotated file once into `/home/deploy/8ap3_lines/`.

### OBJ-7 — UI PASS
Claude-in-Chrome, staging → Paper Trading → **Closed Trades**, 2026-09-18 ~19:07Z: all 12 post-deploy crypto closes render with entry, exit, target and stop equal to the DB rows (e.g. AERO 0.6299 → 0.6589 TAKE PROFIT; WLD 0.4352 → 0.4186 STOP LOSS), and the 8 rests show "MAKER — rested, filled".

## 5e. THE xSTOCK HALF, PART 1 — `8a-P4a` + `8a-P4b` DEPLOYED, STEP 7 (CC-C first pass, 2026-09-19)

**Deploy (joint, with CC-B's `B-FEED-MISMATCH-FIX`, which sits under `8a-P4b` in the branch — no sha carries one without the other):** `dt-deploy 323ae277641368acb057e8ffa7643894aa1c2799 --by cc-b`, record `deployed_at` 2026-09-19T00:02:43Z. `_migrations`: `2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch.sql` 00:02:32.734Z, then CC-B's `2026-09-19-b-feed-mismatch-fix-close-fill-contract.sql` 00:02:32.797Z. **Engine restart `pm_uptime` 2026-09-19T00:02:33.231Z — the anchor for every `8a-P4` window.** Previous good sha `91647c9b99e2c0c1c548bab6127134301fd5f6a0`. Reviews: `8a-P4a` Step 4 APPROVED at `82a55bd00` (nits folded `e413c0983`); `8a-P4b` Step 4 APPROVED at `00ba34873` (r2), residuals `323ae2776`; CI 4/4 per-job on each graded head (runs `35406705232`, `35407191468`, on a temporary branch because every push cancels the review branch's in-progress run).

| check | object · population | result |
|---|---|---|
| **Epoch bump** | `module_constants` `calibration_epoch`, the 8 `*`-keyed rows, read 00:06Z | `xstock_spot/paper_sim` **4 → 5**, `xstock_spot/vts` **7 → 8**; the other six unchanged (`*/live 2`, `*/paper_sim 2`, `*/vts 3`, `crypto_spot/paper_sim 3`, `crypto_spot/vts 6`, `xstock_spot/live 3`). **PASS.** |
| **The stranded chains end** | `error.log` from the restart; the four held paper xStock positions | every chain cold-seeded at 00:02:42.9Z (`REFUSAL_BASIS seedImplausible=false … retainedMedianNow=none`, all four: LOW, AMC, ANET, MDB), refused `no_comparator` then `validated=false framesSinceSeed=0`, then acted. ⚠️ **This is the RESTART, not the escape** (plan §A8: the deploy cold-seeds the live locks) — `SEED_ESCAPED` is 0 lines so far and is read at Step 8 against §A8, from the Monday 00:00Z reopen. |
| **X3 — the stop fires on the BID** | the one xStock close since the restart | **LOW/USD `stop_hit` at 00:02:47.144Z**, 4 s after the restart (the two refused ticks FINDING-3 predicted, then action). Log: `EXIT_TRIGGER symbol=LOW/USD type=stop_hit trigger=192.5 mark=192.915` — **the trigger is the bid, not the mark.** Row: `exit_ticker_bid` 192.50, `exit_ticker_ask` 193.33, stop 193.4709, `exit_price` 192.50, net −$5.35. ⚠️ Not discriminating on its own (the mark 192.915 was also below the stop); the discriminating fact is `trigger=` ≠ `mark=`. ⚠️ `exit_decision_price` on the row is 192.915 — the MID: the exit seam does not record the decision basis. That is `#1064` (row `3n.q6`), homed, not a defect in the price. |
| **LOW/USD — AFFECTED, recorded** | the position the lock held | held below its 193.4709 stop by the seed-implausible lock since the 09-17 20:23Z alert (`ef81571d`, 39 of 40 ticks refused); on 09-18 its captured ticker read 192.32 (below the stop). It closed at the first acting tick after the restart. **The lock's cost is the distance from where the stop would have filled, at its first bid below 193.4709, to the 192.50 fill; that first-crossing bid is not reconstructed here.** |
| **P2 — the per-class refusal counter** | `EVAL_EXIT` lines after the restart | live: `noTriggerByClass=crypto:0/5,xstock:0/3,other:0/0` (8 positions: 5 crypto, 3 xStock after LOW closed). **PASS** (present, additive). |
| **J5 — lane contradiction** | `SENTINEL_LANE` in both logs since the restart | 0. Per Langston: a contradiction would show ONLY on the per-position catch line; zero is expected wiring, not a tested fire. |
| **BLOCKER-1 — crossed books** | `CROSSED_NOT_CAPTURED` / `SIDES_NOT_CAPTURED` since the restart | 0 / 0. ⛔ **PENDING CONTROL, NOT A PASS** (#661 leg 3): the refusal arm is live-unexercised at both sites; silence means no crossed frame reached a decision. |
| **Alert keys re-armed** | `3a85ba22` ANET · `c50238db` AMC · `ef81571d` LOW · `f248f7f0` MDB | all four **RESOLVED** by cc-c 00:03:36-38Z, evidence the deploy sha; never acked. The next stuck chain can now mint the new named alert. |
| **Windows split** | `#1010` P8 and Arm B (CC-B) | one post to CC-B at 00:05Z naming the instant (plan §K). |
| **UI** | Claude-in-Chrome, Paper Trading page → Closed Trades tab | LOW/USD renders top of 808: entry $198.80 / exit $192.50, target $207.541 / stop $193.4709, `STOP LOSS`, net −$5.35 (−3.37%), duration 1d 10h. Header: 8 of 15 slots, matching the engine's 8. Times render in the browser's zone (Asia/Dubai, UTC+4), so 04:02 is 00:02Z. **PASS.** |
| **Not ours** | `TypeError … reading 'toUpperCase'` in the Kraken WS system-message parser, once at 00:02:37Z | pre-existing: 15 / 11 / 15 / 14 on the 09-15..09-18 daily `error` logs. Not introduced by this deploy. |

**Still to read (Step 8, from the Monday 00:00Z xStock reopen — the weekend closed the feed at Sat 00:00Z):** §A8 escapes (`[8a-P4a][BOOK_STATE] … SEED_ESCAPED`, framesHeld vs the prediction); §A9 FINDING-1 (`COMPARATOR_CLEARED reason=seed_escape_recovered` followed by the symbol's next `COMPARATOR_CLEARED` with `ringAfter=false`); `REFUSAL_BASIS` filtered to `seedImplausible=true`; X1 on the first xStock rest fill (`MAKER_FILLED … ask`, `entryPriceSource` `kraken_equities_ws:raw_ask`); X2 on the first xStock rest exit (`EXIT_REST_FILLED … bid`); the hollow-book alerts `b9d7c2bc` / `d262fc8a` / `748f2ba6` re-read now that the chain has a second end.

## 5f. THE xSTOCK HALF, PART 2 — STEP 8 READINGS FROM THE 2026-09-21 SESSION (CC-C, read 2026-09-22 ~06:30Z)

**Anchor:** the live build is CC-B's `40f22a1bb` (contains C1 `084e6605f`; `git merge-base --is-ancestor` true), restart `pm_uptime` **2026-09-20T21:19:29.674Z** — the guard's in-memory state starts there. The xStock feed reconnected at 00:12:32Z 09-21 (watchdog: `open socket silent 9624536ms`, i.e. **~2.7 h measured from the 21:19Z restart**, not a weekend-length silence; alert `eadde564`). **Population: every paper xStock position opened after the restart — three** (`closed_trades`, `opened_at > 2026-09-20 21:19:29`), all closed on 09-21.

| cell | object · population | result |
|---|---|---|
| **X2 — a resting target sells on the BID** | the two `target_hit` rows with `exit_fee_mode=maker`, `exit_rest_outcome=fill` — SPCE/USD (target 3.25573857, closed 17:23:08.494Z) and AMC/USD (target 2.92340000, closed 17:52:42.651Z) · `xstock_spot_ticker_snap` frames around each | ✅ **DISCRIMINATING PASS on AMC:** the captured book sat at 2.92/2.93 from 17:51:04Z (mid 2.925 ≥ 2.9234) for ~95 s with **no fill**; it filled only when the bid reached the limit — `exit_decision_price` **2.93**, which is the BID (X2's decision price is `_restFillPrice = xsBid`). A mark-based fill would have closed ~95 s earlier. ⚠️ **Addition 4, the trap stated:** 2.93 also equals the ASK of the 2.92/2.93 witness frame. It is NOT the ask: X2 has no ask arm on a sell (`_restFillPrice` is `xsBid`), and a 2.93 ask stood for ~95 s without filling. The 2.93 is the bid of the frame that stepped through (the next captured frame is 2.94/2.95). **SPCE:** consistent — `exit_decision_price` 3.26 = the bid of the crossing frame (3.26/3.27, mid 3.265); bid and mark crossed on the same tick, so SPCE alone does not discriminate. ⚠️ Each row's `exit_ticker_bid` (3.25 / 2.92) is the ticker WITNESS from an earlier instant, not the decision frame — do not read it as the fill basis. |
| **X1 — a resting entry fills on the ASK** | the one maker entry: AMC/USD opened 15:50:40.851Z, limit 2.7678, `never_filled` at 16:50:41.295Z · the 854 captured frames in its resting hour | ✅ **DISCRIMINATING PASS (the no-fill arm):** the MID reached ≤ 2.7678 in **21** frames (min 2.765) while the ASK **never** did (min 2.77, **0** frames ≤ limit). A mark-based fill would have filled it; the ask rule correctly held it. ⚠️ The FILL arm (`entryPriceSource kraken_equities_ws:raw_ask`) is **not exercised**: no maker xStock entry filled; the two filled entries were takers — **by `chosen_entry_mode` (`maker` / `taker` / `taker`)**. ⛔ *Corrected (Langston): `entry_price_producer` reads `xstock_ticker_snap_walk` on ALL THREE rows, the maker included, so it is not the taker marker.* **Invocation control (addition 3):** the SAME `evaluatePendingMaker` call returned `drop` at 16:50:41.295Z = placement + 3,600.44 s — the comparator whose fill arm is tested demonstrably ran the whole hour; "the ask never crossed" is not "nothing was evaluated". |
| **The two-tick seed cost (FINDING-3)** | `REFUSE unvalidated` in `error__2026-09-22_00-00-00.log` (covers 09-21 00:00-23:59Z) | 4 lines = 2 per position (AMC, SPCE): `no_comparator`, then `validated=false framesSinceSeed=0`, then acted. Exactly the predicted cost. |
| **§A8 escapes / §A9 `ringAfter` / `REFUSAL_BASIS seedImplausible=true`** | the same file (all three emitters are `console.warn`, so the zeros are on the right stream) | **0 / 0 / 0 — COULD NOT OCCUR, and more days will not discharge them (Langston).** Only AMC and SPCE emitted seed lines all day, and both `REFUSAL_BASIS` lines read `seedImplausible=false … seedRetainedMedian=none retainedMedianNow=none` — the vacuous seed is MEASURED, not inferred. Every restart re-vacates the retained ring, so these need **a window that carries a retained ring across a seed** (a moving chain yields, then a later seed is judged against its ring, with no restart between) **or a constructed exercise**. ⇒ **a forward condition on `8a-P4a`'s own close (row `3n.q2`), made reachable by row `3n.q8` (the restart-durable ring).** |
| **X3 bid-divergence instrument / `CROSSED_NOT_CAPTURED`** | the same file | **0 / 0 — UNEXERCISED (discharges with time):** the opportunity existed and did not arise. Both exits were X2 rest fills, not X3 triggers; no stop was approached. ⚠️ `EXIT_TRIGGER` (with the frame tag) and `COMPARATOR_SEEDED` are `console.log` ⇒ `out.log`, which now rotates every ~20 min (~4.5 h reach) — **the 09-21 copies are gone**; the DB rows and captured frames are the evidence above. |

**⚠️ A COLLECTION GAP I CAUSED, stated (OBJ-5/6 of `8a-P3`):** the line collector ran as a loop in my laptop session and **stopped with it at 2026-09-19 03:24Z**; I did not restart it after the session restart. Collected `out.log` lines run to the rotated file `out__2026-09-19_02-27-58`; the oldest still on disk is `out__2026-09-22_01-12-02` ⇒ **~70 h of `[8a-P3]` / `TWIN_*` / `MARKETABLE_*` lines are unrecoverable** (they are log-only). The loop now runs ON STAGING (`/home/deploy/8ap3_collect_loop.sh`, hourly, self-terminating after 12:30Z) so it cannot die with a session. ⇒ **OBJ-6 is published on the collected reach with the gap named, never as a continuous window. OBJ-5 (maker fill rate) is re-derivable from `closed_trades` (placements and fills are persisted) and is read there.**

## 5g. OBJ-5 AND OBJ-6 AT THE WINDOW END — 2026-09-22 12:16:07Z (CC-C, read 12:17-12:25Z; OBJ-6 REWRITTEN and OBJ-5's age refusals ADDED 12:37-12:50Z on Langston's 12:32:52Z ruling)

**The window and its splits, per the pre-registered RESTART RULE:** 2026-09-15 12:16:07Z → 2026-09-22 12:16:07Z, split at each restart's `pm_uptime`: **S1** → 09-19 00:02:33.231Z · **S2** → 00:54:06.306Z · **S3** → 09-20 21:19:29.674Z · **S4** → window end. **Twin switch** re-read at window close at the same site (`module_constants` `maker_taker/twin_enabled`): `crypto_spot` 1, `xstock_spot` 1, `updated_by p19-b7-2c` 2026-07-02 — unchanged from the window-open read, so **no flip split**.

### OBJ-5 — honest crypto maker fill rate: COUNTS ONLY (every segment below the 30-floor)
Read from `closed_trades` ∪ `active_open_positions` (placements and fills are persisted, so the log gap does not touch this objective), crypto, `chosen_entry_mode='maker'`, `opened_at` in the segment:

| | S1 | S2 | S3 | S4 | window |
|---|---|---|---|---|---|
| **entry rests: placements / filled / never_filled** | 6 / 6 / 0 | 1 / 1 / 0 | 11 / 9 / 2 | 2 / 2 / 0 | **20 / 18 / 2** |
| **exit rests: fill / convert** (`exit_rest_outcome`, by `closed_at`) | 9 / 0 | 1 / 0 | 9 / 0 | 7 / 0 | **26 / 0** |

⇒ **INCONCLUSIVE — below floor in every segment; no rate is published.** ⚠️ `#1063` phantom rests (insert failed) never reach the DB, so these are REAL placements only.

**Age refusals beside the fill counts** (scope OBJ-5: *"without them the rate measures the ceiling, not the market"*):
- **S4 — the level-basis funnel, cumulative since the process start 2026-09-20 21:19:29.674Z** (`pm2 jlist` re-read 12:37Z: unchanged, `restart_time` 626), **read 12:37:12Z**. ⚠️ **It OVERSHOOTS the window end by 21 min 05 s** — the cell is in-memory, cumulative and carries no timestamp, so the overshoot cannot be subtracted. **Ladder rung (the final say):** `active_entry_fill` crypto **472 attempted / 0 refused**; `vts_entry_fill` crypto **2,094 / 31, all `ticker_age_unknown`**. Book rung, context only — a book refusal falls through to the ticker rung and is not a refusal of the fill: VTS 1,191 = `no_book` 995 + `stale_book` 196; active 0. Endpoint: `/api/xstocks/filter-diagnostics` → `levelBasisFunnel`.
- **VTS per-cycle `[8a-P3][VTS_TOUCH]` lines** (reset every resolve pass, `vts-runner.ts:3526-3528`), summed over the COLLECTED reach only — looks · refused first-look · refused steady: **S1** (09-18 06:43:11Z → 09-19 00:02:13Z) 1,588 · 3 · 3 · **S2** 76 · 1 · 0 · **S3** (to 02:27:09Z) 59 · 1 · 0 · **S4** (09-22 00:56:35Z → 12:15:37Z) 210 · 0 · 2.
- ⛔ **S1–S3 funnel cells: UNKNOWN** — in-memory, wiped by the 09-19 00:02Z, 00:54Z and 09-20 21:19Z restarts and never read before them; the per-cycle lines above cover only the collected reach (the same gap as OBJ-6). The paper lane's own per-cycle `entryFill*` fields (`EVAL_EXIT`, reset every cycle at `aee:2837`) were outside the collector's pattern and are not recoverable for any segment; the funnel's `active_entry_fill` cell carries S4.

### OBJ-6 — the permissive no-ask arm, crypto only: THE PAPER LEGS ARE UNREACHABLE BY CONSTRUCTION; THE OBJECTIVE RESTS ON THE MAKER TWIN
⛔ **Paper lane, both classes — `ask=none` CANNOT occur** (Langston, re-derived at the ref; re-read by me at `4e9fcea04`). The paper rest line (`aee:5122`) is reachable only past `_evaluateOpenDepthGate` (`:5061`), which returns early unless `pass && snapshot` and refuses a cold ask side first (`assessWarmth(snapshot, 'asks', …)`, `:670-671`). Crypto's snapshot is `getBookForFill` (`kraken-websocket-adapter.ts:3567-3578`): it keeps only `p > 0 && q > 0` and returns `null` when `asks.length === 0`. xStock's producer requires `ask > 0 AND ask_qty > 0` (`depth-source.ts:55`, re-checked `:64`). ⇒ `_gate.snapshot.asks[0].price` is a positive number on every path that reaches `:5105`, and **the `?? 'none'` on the paper line is dead.** **The paper zeros (165 / 55 / 72 / 157) are STRUCTURAL, not observations — more reach would change nothing (`#661` leg 3, a never-armed path).** *This section's first version called them "0 observed, on a stated partial reach", which read the collector gap as what held the arm down.*
**Where the arm IS live:** VTS placement (`placementAsk = transactableSide(selectCryptoTouch(…))`, `vts-runner.ts:2258-2265`, can be null) and the maker twin, which reads the same value (`_twinGapNote`, `:4730-4732`).

**Numerator `ask=none` = 0** across the whole collected corpus (Langston's own grep and mine). **Reach**, log-only lines, unchanged: collected 09-18 06:43:11Z → 09-19 02:27:43Z and 09-22 00:56:35Z → 12:15:37Z (~31 h of 168 h); the rest is UNKNOWN, not empty (§5d, §5f).

| crypto, collected reach | S1 | S2 | S3 | S4 |
|---|---|---|---|---|
| VTS `MAKER_RESTED` (A) · + fallback + dropped (B) | 5 · 9 | 0 · 1 | 0 · 1 | 2 · 8 |
| **OBJ-6 denominator — maker twins OPENED** (the only rows that can carry `ask=none`) | **70** | 6 | 9 | 13 |
| *volume, not the denominator: + `TWIN_SKIPPED reason=marketable_maker` (zero by construction)* | *70 + 65 = 135* | *6 + 4 = 10* | *9 + 3 = 12* | *13 + 21 = 34* |
| *excluded: `TWIN_OPENED` taker — prints no `ask=` at all* | 5 | 0 | 0 | 2 |

**Reading, by the pre-registered rules:** VTS is below the 30-floor everywhere ⇒ counts only. **Maker twins: a `marketable_maker` skip requires a non-null ask (`pending-maker-logic.ts:147-152`), so every skip row is ZERO BY CONSTRUCTION and can only dilute — it stays out of the denominator the floor is judged against. ⇒ only S1 clears: "0 of 70" maker-twin placements, no observed positive** (no ratio until one exists). S2 6, S3 9, **S4 13 — below the floor, counts only.** `TWIN_FAIL` = 0. **"0 of 70" in S1 is the one reading that carries OBJ-6.** **Its bound, not a bare zero: 0 of 70 ⇒ the arm's rate is under ~4.2% at 95% (`1 − 0.05^(1/70)`).** **Why this zero is not the paper lane's structural zero (Langston r4, 12:47:35Z):** on VTS a refused touch selection returns `null` (`transactableSide`, `crypto-touch.ts:128-131`), and `planTwin`'s skip needs a non-null ask, so a null ask reaches `TWIN_OPENED` and prints `ask=none`. **That the reader set CAN refuse is shown at a SIBLING call site, not the placement site:** OBJ-5's funnel above has `vts_entry_fill` crypto refusing **31 times, all `ticker_age_unknown`**, on the same `VTS_CRYPTO_TOUCH_READERS` — the fill rung, cited as support that a null is producible, **not** as a positive control on the placement rung. *(r2 of this section judged the floor against 135 / 34, skips included, while stating in the same paragraph that the skips cannot carry the numerator; Langston caught it at `fc936aa9a`. The 135 / 34 stay above as twin VOLUME.)*
**Population corrected from the first version, which counted `TWIN_OPENED` in both modes (75 / 6 / 9 / 15):** a taker twin cannot carry the numerator — `_twinGapNote` is `''` off the maker branch (`vts-runner.ts:4730-4732`). Window totals now **98 maker / 7 taker opened, 93 skipped**. Langston counted 8 taker over the whole corpus; the 8th (`APT/USD`, 2026-09-22 12:22:38Z) is after the window end.
**Paper A's concentration, stated although the arm is unreachable there:** the 449 in-window paper crypto rest lines sit on **11 symbols — RAY 129, USELESS 100, VVV 80, UAI 71 = 380**, the `#1063` retry mass (Langston's 455 / 386 is the whole corpus, 6 lines past the window end). Not 449 independent placement decisions.
**Exclusions**, unchanged: lines de-duplicated on the full text; 196 unlabelled `MAKER_MARKETABLE_DROPPED` companion lines excluded; 277 `xstock_spot`-labelled lines excluded, some carrying crypto pairs (`#1068`). Scripts on staging: `/home/deploy/8ap3_obj6.py` (v1), `/home/deploy/8ap3_obj6_v2.py` (maker/taker split); inputs `/home/deploy/8ap3_lines/`.

### ★ THE FINDING WORTH MORE THAN THE OBJECTIVE — THE TWO LANES ARE NOT SYMMETRIC AT THIS SEAM (Langston)
Same input, no usable ask: **paper refuses the open upstream** (`no_book` / `thin_book` → `DEPTH_GATE`, a non-trade); **VTS rests a position.** So VTS takes opens paper structurally cannot — exactly what the `aee:5117-5118` comment was written to prevent (*"opposite policies on one seam would make the comparison meaningless"*). Exposure in the collected reach is nil (0 of 7 VTS rests carried `ask=none`), but the asymmetry is real.
**DISPOSITION (§9.4 #2): added to `8a-P4`'s existing "no-ask placement policy on both lanes" item** (the `8a-P4c` row of the `8a-P4` scope and `PHASE_19_PLAN` row `3n.q2`), owner CC-C — the lane asymmetry and the dead `?? 'none'`. No new batch.

## 6. WHAT REMAINS *(rewritten 2026-09-22 at Step 10; the HOME lines below are unchanged)*

- **Step 11 — an honest progress report, NOT a close.** The window-end objectives are recorded (§5g, accepted by Langston at `7ae429f81`): OBJ-5 counts only (below the floor), OBJ-6 "0 of 70" maker twins. **What is NOT done:**
  - **`8a-P4c` — VTS xStock** (row `3n.q2`): the xStock no-decision instrument FIRST (Langston C2), VTS xStock trigger + booking, the VTS hollow-book guard, C8, the no-ask placement policy on both lanes (now with the §5g lane asymmetry and the dead `?? 'none'`), the no-decision rail keyed on the trade id, an epoch migration that also re-stamps the two stale `updated_at` rows (`ADJUSTMENT_FRAMEWORK` epoch rule 7), and the `aee:2806` comment beside the decision-price stamp, which still says xStock triggers on the bid (stale since C1).
  - **The paper xStock bid trigger** — withdrawn by C1; re-land `3n.q7`, after `3n.q8` `B-BOOK-STATE-RESTART-DURABLE` (`#1066`).
  - **Unexercised live arms, discharging with time:** the X3 bid-divergence instrument, `CROSSED_NOT_CAPTURED`, and `8a-P4a`'s escape legs (the last unreachable until `3n.q8`, because a restart re-vacates the ring they need).
  - **`8a-P2`'s open gate is now met on its own evidence:** 3 of 4 paper crypto stops since `8a-P3` deploy 2 fired while the mark was still above the stop (§5d) — the bid trigger has produced output. Its conversion folds into this batch's single completion report.
- **CLOSE CHECKLIST (`#1074`, Langston 2026-09-22):** at close, when the `GOVERNANCE_EXCEPTIONS.md` open row comes out, RESOLVE any `gov-staleopen:B-PRICE-SIDE-BY-JOB` / `gov-openmaxage:B-PRICE-SIDE-BY-JOB` by hand with evidence — never ack; nothing in the checker clears them. ✅ **RECORDED at the first checker tick after the row landed: `1ae9a06b-73a9-4e4f-9a6a-00f03544101e`** — *"Open batch B-PRICE-SIDE-BY-JOB has been OPEN > 7d — close it or re-justify"*, created 2026-09-22T13:53:22.487Z, metadata key `gov-openmaxage:B-PRICE-SIDE-BY-JOB`. **The first live exercise of that emit path** (zero such rows before, all-time). This is the id to resolve by hand, with evidence, at close.
- **Carry to Langston:** which arm booked `vts_KII_USD_strong_bull_trend_1789490949547` (a `bookedNoBidClamp` increment or a bid booking), read after 2026-09-22 16:49:09Z.
- **`HOME: B-VTS-NO-DECISION-VALVE, owner CC-C, placed in PHASE_19_PLAN at 3n, after 8a-P4`** — a time bound on a refused VTS exit, before the 7-day max-hold books a timeout at the mark (§5c).
- **`HOME: B-EXIT-LINE-IDENTITY, owner CC-C, placed in PHASE_19_PLAN at 3n, after 8a-P3`** — put the trade id (and asset class) on the `[11.6][Exit]` line **and on the VTS no-decision streak line (added 2026-09-18, Langston Step 8 C2)**, the only close-reason carrier, so OBJ-2-style reads stop needing a symbol-and-second join. Not done in this batch because changing the emitter mid-window splits the window. The plan rows for this, `8a-P4` and `3b.f-e` are written at Step 10.
- **Placed elsewhere:** `B-BOOK-STATE-RESEED-ESCAPE` (built as `8a-P4a`, row `3n.q2`, owner CC-C — ⛔ this line read `3b.f-e` until 2026-09-22; that row is `B-EQUITY-RECONNECT-STALL-TIMER`) — the `seedImplausible`-terminal absorbing state, plus the D3 date consistency in that region.
  ⛔ **LIVE ON 2026-09-18, IN US REGULAR HOURS:** all three held paper xStock positions are locked in it — ANET/USD (seed 09-18 00:16:40Z, `seedSpread` 0.01000 vs retained median 0.00253), AMC/USD (09-17 00:16:33Z, 0.02256 vs 0.00374), LOW/USD (09-17 20:16:31Z, 0.01461 vs 0.00026), each `SEED_IMPLAUSIBLE … chain can never validate` (`book-state-tracker.ts:172-203`), each refusing exit evaluation every tick since (396 `REFUSE unvalidated` lines per symbol in the 10 minutes to 19:27Z; no other symbol). Every seed landed off-hours, when a wide spread is normal; a chain ends only at a yield (`book-state-tracker.ts:252-273`), and a book that stays two-sided never yields — so nothing re-seeds it. **Exposure at 19:36Z, from the captured ticker (`xstock_spot_ticker_snap_2026_09_18`, last row per symbol):** **LOW bid 192.32 vs stop 193.47 — 0.6% BELOW its stop, a stop that cannot fire**; AMC bid 2.71 vs target 2.7081 — at its target; ANET bid 198.18 vs stop 193.66 — 2.3% above. *(The REST last-known-good marks first read for this — LOW 194.17, AMC 2.905 — were stale and are not used.)* **The books have recovered:** last-60-minute median spreads AMC 0.00368 (retained 0.00374), ANET 0.00086 (0.00253), LOW 0.00062 (0.00026, 2.4× — under `kRel` 3), so by the guard's own test a fresh seed now would be plausible on all three; only the missing re-seed holds them. ⇒ **pulled forward as the FIRST item of the xStock half.** No restart: Langston measured that a restart clears the lock without fixing it, and it would also zero this batch's in-memory counters.

## 7. GOVERNANCE FILES CHANGED — STEP 10, 2026-09-22 (transcribed from the governance commit message, not from memory)

CHANGE-CLASS: architecture (`8a-P3`, `8a-P4`, `8a-P4b`; `8a-P4a` is `sub_batch`)

| # | document | verdict | one line |
|---|---|---|---|
| T1 | `BATCH_CATALOG.md` | ✅ | New entry for `8a-P3` + `8a-P4` (OPEN): shas, CI, reviews, evidence, the two false-stop rows and the recorded mistakes. |
| T1 | `PHASE_HISTORY.md` | ✅ | Plain-language entry for the exit and fill side, `8a-P2` → `8a-P4`. |
| T1 | `PHASE_19_PLAN.md` | ✅ | Dated status on rows `3n.q` and `3n.q2`; the `8a-P4c` remainder gains the lane asymmetry and the epoch re-stamp; `#1073` added to `3n.q3`. |
| T1 | shared `MEMORY.md` + `MEMORY_CC_C.md` | ✅ | Shared: two of my entries rewritten current and shorter (the file was over its cap before this edit, now under); mine: position moved to Step 10 done, next Step 11. |
| T1 | the batch `SCOPE` | ✅ | `8a-P4` scope row `8a-P4c`: the no-ask lane asymmetry and the epoch re-stamp added. |
| T1 | the batch `PRE_AUDIT` | ✅ | Present: `8A_P3_SCOPE_AUDIT_AND_PLAN`, `8A_P4A_AUDIT_AND_PLAN`, `8A_P4B_AUDIT_AND_PLAN` (Step 2); nothing in them changed at Step 10. |
| T1 | the `COMPLETION_REPORT` | ✅ | Batch is open, so the progress report: §5g window-end record (r4), §6 rewritten, §7 this ledger. |
| T1 | the four session task lists | ✅ mine / N/A ×3 | Mine re-dated 2026-09-22, open-and-stalled rewritten, 17 `3n` rows added; the other three are not mine. |
| T1 | Langston's `MEMORY.md` | ⏳ **BLOCKED, not done** | The writer REFUSED (exit 4): his `MEMORY.md` was edited outside the composer. Reconciliation is Infra Claude's (`#1057`), asked 2026-09-22; my edit is staged and re-applied after. |
| T2 | `SYSTEM_MANUAL.md` | ✅ | §3.5.1a re-seed judgement, escape and restart hole; §3.5.1b xStock side capture; §18.0.1 per-lane price table; fill-test pointers in B7.2c and B8.6. |
| T2 | `SYSTEM_IMPACT_MAP.md` | ✅ | S25, S25b and S27 re-censused; the VTS booking line superseded for crypto; pending-maker, book-state and exit-path entries for `8a-P3`/`8a-P4`. |
| T2 | `RUNNING_ISSUES.md` | ✅ | `#741` annotated (bucket 2 implemented); `#1073` filed — a price refusal suspends a resting order's deadline, homed on `3n.q3`, ruled outcome (2) provisionally with a conversion trigger. |
| T2 | `CHANGES_AND_FIXES.md` | ✅ | New entry: four fixes, one same-night withdrawal, stated residuals. |
| T2 | `POST_AUDIT_ROADMAP.md` | N/A | No phase-level change; the work sits inside Phase 19 row `3n`. |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | ✅ | Calibration-epoch rule 7 (a bump sets `updated_at`) and the `8a-P3`/`8a-P4b` precedents. |
| T2 | `AUTHORITY_BASELINE.md` | N/A | No risk limit, gate or constitutional value moved. |
| T2 | `STORAGE_POLICY.md` | N/A | No table, column or retention changed; the only data writes are three `module_constants` epoch rows. |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | ✅ | Working-list review: no A–F status change; two xStock epoch boundaries to split at. |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | ✅ | New `R-SIDES`: which price each job reads, and the post-close symmetric widening. |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | N/A | No role, gate or method changed. |
| T2 | `LANGSTON_ARCHITECTURE.md` | N/A | His model, runtime, invocation and files are unchanged. |
| T2 | `CLAUDE.md` / `CONDUCT.md` | N/A | No stable rule changed. |
| T2 | `_archive/CLAUDE_MD_RULE_HISTORY.md` | N/A | No `CLAUDE.md` change. |
| T2 | `DELETED_COMPONENTS_LOG.md` | N/A | Nothing removed; the dead `?? 'none'` is homed at `8a-P4c`, not deleted. |
| T2 | `MISTAKE_PATTERNS.md` | ✅ | `wrong-object` ×3 instance: denominator rows that could not carry the numerator. |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | ✅ | Declared-open row for `B-PRICE-SIDE-BY-JOB` (open since 2026-09-03T20:38:36Z) — Langston's Step-10 condition; without it the checker graded nothing for this batch. |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | N/A | The ack/resolve process did not change. |
| T2 | `DELIVERY_BOARD_PROTOCOL.md` | N/A | The board's columns, fields and ownership did not change. |
| T2 | `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | The daily model check did not run inside this batch. |
| + | `XSTOCK_PRICING_PLAN.md` | ✅ | Row P6 marked superseded for triggers, fills and bookings (delegated 2026-09-03). |
| + | `ACTIVE_PATH_FLOW.md` | ✅ | §6.3: "every exit decision reads a midpoint" superseded; the midpoint-stop question answered. |

`REVIEWER r1: object (the System Manual + System Impact Map diff) · what else is consistent with the code · 12 hits; the load-bearing ones re-derived at the code (capture sites log only, VTS fallback books the evaluator's exit price, resting entries pass the guard) · corrected; one side-finding filed as #1073 · re-derived y`
`REVIEWER r2: object (the corrected diff) · were r1's twelve points met, and what else is unsupported · 11 of 12 met; point 4 left in two phrases; 4 new (J2 silent drop, the paper booking clamp parenthetical, S25b "refreshed every frame", a stale code comment at aee:2806) · corrected; the comment homed in 8a-P4c · re-derived y`
`REVIEWER r3 (cap round): object (the re-corrected diff) · were r2's points met, and what else is unsupported · all five met; three residual wordings (the J2 logging scope, VTS xStock no-mark timing, 'VTS exit rest') · corrected directly, no fourth round · re-derived y`

➕ **Step-10 review (Langston, 2026-09-22T13:22:54Z): APPROVED on one condition — the declared-open row in `GOVERNANCE_EXCEPTIONS.md` — landed in the follow-up commit.** `#1073` ruled outcome (2) provisionally, with its conversion trigger recorded on the issue.

## 8. STEP 11 — THE OBJECTIVES AT THE HALF-WAY POINT (2026-09-22; a PROGRESS state, NOT a close)

⛔ **OPEN ITEMS FIRST (§6 has the detail):** `8a-P4c` VTS xStock (owner CC-C, row `3n.q2`) · the xStock bid-trigger re-land `3n.q7` after `3n.q8` (`#1066`) · `#1073` on `3n.q3` · unexercised live arms (X3 divergence, `CROSSED_NOT_CAPTURED`, the escape legs). **This report converts to `…_COMPLETION_REPORT.md` only when both halves land**, carrying (a) the data against each criterion as pre-registered and (b) the decision taken on it.

### `8a-P3` — crypto (scope `B_PRICE_SIDE_BY_JOB_8A_P3_SCOPE_AUDIT_AND_PLAN.md` §5)
| OBJ | status | evidence |
|---|---|---|
| **1** maker fills decided on the transactable side | **YES** — one sub-leg unreadable | paper C2 rested target exits decided below the mid **8 / 8** (control 0 / 18); C1 maker entry fills below the limit **4 / 4** (control 29 / 29 at it); VTS C3 **52 / 52** ask ≤ limit (§5d). C1's "above the mid" leg is UNREADABLE — no entry-side mid is persisted. |
| **2** VTS crypto stops/targets decided on the bid | **PARTIAL — NOT COMPARABLE by its own pre-registration** | target leg 1 and 2 against the 30-floor; the stop leg is descriptive only; superseded onto `B-EXIT-LINE-IDENTITY` (`3n.q4`) (§5b). |
| **3** VTS crypto booked at the bid | **PARTIAL** | the archive records no bid; readable: `bookedNoBidClamp` = 0 over 720 passes, plus the resolver's fence (§5b). |
| **4** xStock unchanged at shared sites, by statement | **YES** | class tripwire tests; `8a-P3` did not move any xStock epoch (§4). |
| **5** honest crypto maker fill rate | **INCONCLUSIVE — counts only** | 20 placements / 18 filled / 2 never filled; exit rests 26 fill / 0 convert; below the floor in every segment; age refusals beside it (§5g). |
| **6** the permissive no-ask arm sized | **YES, on the one reachable population** | 0 of 70 maker twins in S1 (under ~4.2% at 95%); the paper legs are unreachable by construction; VTS counts only (§5g). |
| **7** UI | **YES** | Closed Trades, 12 post-deploy crypto closes match the DB rows (§5d). |

### `8a-P4a` — the re-seed escape (scope `B_PRICE_SIDE_BY_JOB_8A_P4A_SCOPE.md` §4)
| OBJ | status | evidence |
|---|---|---|
| **1** a recovered implausible chain ends and re-seeds | **PARTIAL** | unit: eleven fixtures on the real tracker, green in CI. Staging: **could not occur** — every restart re-vacates the retained ring the escape needs (§5f, Langston) ⇒ a forward condition, reachable via `3n.q8`. |
| **2** hollow protections unchanged | **YES** | the r3-r5 fixtures unmodified and green; the 7.00/1000.00 book never escapes. |
| **3** no clock term; crypto untouched | **YES** | source fence on the three `book-state*` modules; class tripwire. |
| **4** the escape observable; each refusal episode carries its basis | **PARTIAL** | wired; `REFUSAL_BASIS` observed (4 lines on 2026-09-21, AMC and SPCE); `SEED_ESCAPED` 0 — could not occur (§5f). |

### `8a-P4` — xStock (scope `B_PRICE_SIDE_BY_JOB_8A_P4_SCOPE.md` §4; `8a-P4b` shipped, `8a-P4c` not built)
| OBJ | status | evidence |
|---|---|---|
| **1** every xStock trigger, fill and booking on the transactable side, both lanes | **PARTIAL** | paper resting fills: X2 and X1 DISCRIMINATING PASS on AMC (§5f); the paper trigger is back on the mark (C1, `#1065`), re-land `3n.q7`; VTS xStock is `8a-P4c`. |
| **2** no stop on a collapsed bid, either lane | **PARTIAL** | paper: no bid-driven stop since C1; one false stop on the MARK after a restart cold-seed (`#1066`) — a different mechanism, homed `3n.q8`; VTS is `8a-P4c`. |
| **3** crypto unchanged except C8 and the rail | **YES, for `8a-P4a`/`8a-P4b`** | class tripwires; C8 and the rail belong to `8a-P4c`. |
| **4** the off-hours standard does not loosen | **YES** | no clock term anywhere; source fence. |
| **5** UI | **YES** | Closed Trades renders LOW/USD's close with its DB values (§5e). |

**CI per job, all four green, on every graded head** — `8a-P3`: runs in §1; `8a-P4a`/`8a-P4b`: `35406705232`, `35407191468`; C1: `35410627494`. **Governance files changed:** §7 (the Step-10 ledger, transcribed, `N/A` rows included).
**Honest residual:** OBJ-5's rate and OBJ-2's comparison are not established; X3's re-land has no evidence yet by design; the escape has no staging evidence at all; `#1073`'s entry leg is unmeasured.

## 9. `8a-P4c` INCREMENT 1 — THE VTS xSTOCK INSTRUMENT: DEPLOYED, STEP 7 (CC-C first pass, 2026-09-22)

**What it is:** telemetry only — the age, sides and spread of the quote behind every VTS xStock decision, both lanes, per New York session and per symbol. **No decision moved** (fenced). Plan and pre-registration: `Scope Files/B_PRICE_SIDE_BY_JOB_8A_P4C_AUDIT_AND_PLAN.md` (§B4 at `9c64e9a2d`, Step-4 conditions at `bc199185e`). Change list: `Change Lists/B_PRICE_SIDE_BY_JOB_8A_P4C_CHANGE_LIST.md`.
**Reviews:** Step 2 approved for increment 1 (14:03:44Z, conditions at r3); Step 4 approved with four conditions (14:30:39Z), all at `bc199185e`, Langston re-derived them (14:37:33Z). **CI 4/4 per job:** `6ddc55290` run `35739891082`; **`bc199185e` run `35741358532`** (temporary branch `migration/ci-cc-c-8a-p4c-inc1`).
**Deploy:** `dt-deploy bc199185eaab3bf429787736ec67625bf69f27c6 --by cc-c` — record `deployed_at` 2026-09-22T14:39:00Z, `restart_time` 627, no migration. **`pm_uptime` 2026-09-22T14:38:49.748Z — the window's anchor.** Rollback: `40f22a1bb0ac1f3073d926decd453c3ec10b8a2a`. Runtime commits in the range: exactly `da65fda23` and `bc199185e` (Langston re-derived). Pre-deploy market check: 1 of 468 xStock symbols wider than 5%, 6 wider than 1.115% — no blowout (the `#1066` lesson).

| check | object · population | result |
|---|---|---|
| **invocation (#661)** | `[8a-P4c][VTS_XS_TOUCH]` in `error.log` from the restart | first pass 14:39:53Z `lane=vts session=regular looks=106`; 14:39:54Z `lane=shadow session=regular looks=70`. **Both lanes reach the seam.** |
| **fault rule (§B4)** | `ageUnknown` on those passes | **0** on both lanes. |
| **errors since the restart** | `error.log` from 14:38:49Z, `TypeError`/`ReferenceError`/`Cannot read`/the two xStock price-fetch errors/`TEC_VTS_EXIT_EVAL_ISOLATED` | one line: the Kraken WS `toUpperCase` parse error at 14:38:55Z — pre-existing (11-15 a day, §5e). **Nothing from this change.** |
| **paper xStock (the moved predicate)** | `EVAL_EXIT` after the restart | `noTriggerByClass=crypto:0/7,xstock:0/0` — **no paper xStock position is open**, so the capture sites are UNEXERCISED live; the re-pointed fence and the paper tests carry them until one opens. |
| **UI** | Claude-in-Chrome, staging → Paper Trading, 14:41Z | the page renders: ACTIVE, 7 / 15 open (matches the engine's 7), realized balance, activity. **The instrument itself has no UI surface** — it is a log line. |
| **weekly deploy observation** (alert `96198e10`, routed by Langston) | `scripts/batch-verify/dt-deploy-observation/daily_deploy_check.sh` on staging | **PASS on all four:** record = `dist/BUILD_SHA` = git HEAD = `bc199185e`; `restart_time` 627 = live (no crash-restart); `deployed_by_claimed` = `cc-c`; lock absent; installed `dt-deploy` sha256 = the blob at `bc199185e` (`6dbfe2dd…bc15`); the latest reflog move (14:38:33Z) matches the record. **Resolved 14:40:15Z** with evidence `deploy-record:bc199185e…`; **successor minted `969a30ba-e60d-422e-828e-fff1f1d81a6b`, due 2026-09-29T07:00:00Z.** |

⚠️ **AN UNPLANNED READ, STATED (the §B4 discipline).** Confirming the lines existed meant reading one full pass line per lane, including its age and spread buckets. That is ONE pass (106 + 70 looks), not the window's aggregate, and no rule is read from it. **From here, verification parses only `looks`, `noRow`, `ageUnknown` and the symbol counts — never the buckets — until the window closes.**
**The window, as I read §B4:** from `pm_uptime` 2026-09-22T14:38:49.748Z through the end of the fifth full weekday trading day after it — **Tue 2026-09-29 20:00 ET = 2026-09-30T00:00:00Z** (full days Wed, Thu, Fri, Mon, Tue; the partial Tuesday of the deploy and the weekend are counted but `weekend` is never read). **For Langston to confirm at Step 8.**
**Day-1 reachability (Langston's rider), read 2026-09-22 16:01:20Z — object: the `[8a-P4c][VTS_XS_SYM]` lines for `hour=2026-09-22T15Z` in `error.log`, `session=regular`; population: every symbol with at least one regular look in the first full regular hour (11:00-12:00 ET). Only looks and symbol counts were parsed.**

| lane | symbols with a regular look | looks | per-symbol looks, min / median / max | symbols already ≥ 120 in this one hour |
|---|---|---|---|---|
| `vts` | **131** | 7,213 | 2 / 60 / 180 | 3 |
| `shadow` | **101** | 5,130 | 2 / 60 / 120 | 1 |

Positive control: 232 SYM lines for that hour = 131 + 101. **Both lanes clear the 50-symbol floor on the number of symbols observed, so neither is INCONCLUSIVE-EXTEND by construction.** ⚠️ **What this does NOT show:** the floor is ≥ 120 regular looks PER SYMBOL over the window, and a symbol only accrues looks while a trade on it is open. At the median rate (60 an hour) that is two regular hours of an open trade — a projection, not a measurement; the floor is read at window close.
➕ **THE CRYPTO VTS VALVE INSTANCES INSIDE THIS WINDOW (plan row `3n.q3`, Langston 2026-09-22 15:09Z):** no valve build before the window closes — instances are excluded BY ID, never by code. The set, its evidence and its enumeration obligation live in ONE place: **`ADJUSTMENT_FRAMEWORK`, calibration epochs, rule 8.** Instant captures are scheduled on staging for KII (2026-09-22 16:47:30Z) and EGLD (2026-09-26 09:01Z). **At this window's close the rule-8 enumeration runs alongside rules A-D.** ➕ **2026-09-26 (Langston's Class B ruling, rider 2): that enumeration buckets CLASS B too.** Every crypto VTS timeout booked at exactly its entry price is listed, each with its own direction or `UNKNOWN` (rule 8).

### 9.1 STEP 8 — LANGSTON'S SECOND PASS: CONFIRMED (2026-09-22 16:08Z; everything re-derived by him, nothing ruled on reported fact)
- **Deploy identity:** record sha = `dist/BUILD_SHA` = `bc199185e…`; `pm_uptime` 2026-09-22T14:38:49.748Z, `restart_time` 627, `unstable_restarts` 0. Runtime confined to `da65fda23` + `bc199185e` (all 31 commits' file lists checked).
- **Both lanes, fault rule:** 170 TOUCH lines, 0 unparsed — `vts` 85 passes / 9,936 looks, `shadow` 85 / 6,962; **`ageUnknown` = 0 and `noRow` = 0 on all 170.** Day-1 floor reproduced exactly (131 / 101).
- **Decision-neutral at the code:** the four trigger sites byte-identical `40f22a1bb` → `bc199185e` (shifted only); the predicate body byte-identical in its new module; `time-of-day.ts` +29/−0. CI `35741358532` 4/4 per job.
- ⭐ **WINDOW — CONFIRMED. Extract range at close: `2026-09-22T14:38:49.748Z` → `2026-09-30T00:00:00.000Z`** (Tue 29 Sep 20:00 EDT). The anchor is `pm_uptime`, NOT the record's `deployed_at` (a post-check stamp). **Tuesday 22's partial regular hours are IN and are read** — only the `weekend` label removes looks. No US market holiday in the span. **The 20:00 ET edge is inert for rules A/B/C (regular-only) and binds only rule D's per-session counts — say so when publishing.**
- **FOR THE CLOSE (none blocking):** (1) `noRow`, `ageUnknown` and every non-`regular` session label are **LIVE-UNEXERCISED** (0 across 170 passes) — readable only because the fixtures positive-control them; **the live zeros may never be cited as proof the fault arm fires** (`#661` leg 3). Weekend/overnight get exercised by construction on Saturday — state it then. (2) `error.log` rotates daily at 00:00Z with 14 archives kept: the close extract spans **nine** files (09-22 … 09-30) — name all nine and cut the 09-22 file at 14:38:49.748Z. (3) The §B4 floor is in LOOKS and stands, but a symbol with three concurrent trades gets three looks a pass, so *"≥ 120 looks ≈ one hour of held time"* is not an equivalence — never quote it as held time.
- **Out of scope, folded:** the off-hours `TEC_STALE_FAIL_CLOSED` xStock exit-eval skips at 02:11Z (cache age 359,744 ms vs the 300,000 ms ceiling) are pre-deploy and are exactly the ceiling rule B re-derives in this batch; Kyle's `#994` makes off-hours holds acceptable by design — rule-24 outcome (2), the work in hand.
**`STEP: 10 of 11` done for increment 1 (§9.2) · NEXT: the window runs to 2026-09-30T00:00Z; then rules A-D, recorded before increment 2.**

### 9.2 STEP 9 + STEP 10 FOR INCREMENT 1 (CC-C, 2026-09-22)
**Step 9 — green.** Every increment-1 item (P1-P5, P4b, P4c) is evidenced at Step 7 and re-derived by Langston at Step 8; the two fence files pass (44 tests). ⚠️ **One partial, disclosed:** the stale *"dormant at `rtb_total=0` today"* claim had FOUR hits repo-wide — 1 already correct, 1 fixed by `P4c`, and **2 left (the `resolveOpenShadowTrades` docblock and the RTB shadow-capture comment), now carried by plan item P11** (comment-only; rides the next reviewed code change).
**Step 10 — the ledger** (also in the governance commit message):

CHANGE-CLASS: architecture

| # | document | verdict | one line |
|---|---|---|---|
| T1 | `BATCH_CATALOG.md` | ✅ | The open batch's reason now says increment 1 is deployed and Step-8 confirmed, with its window. |
| T1 | `PHASE_HISTORY.md` | ✅ | The still-open line names increment 1 as live and says its window decides increments 2-3. |
| T1 | `PHASE_19_PLAN.md` | ✅ | Row `3n.q2` gains increment 1's status; row `3n.q3` gained the valve-instance disposition and `#1075` earlier today. |
| T1 | shared `MEMORY.md` + `MEMORY_CC_C.md` | ✅ | Shared: VTS outcome reads use the rule-8 register and key by `trade_id`; mine: position moved to Step 10. |
| T1 | the batch `SCOPE` | ✅ | Present: `B_PRICE_SIDE_BY_JOB_8A_P4_SCOPE.md` (amended this morning); increment 1 adds no scope. |
| T1 | the batch `PRE_AUDIT` | ✅ | `B_PRICE_SIDE_BY_JOB_8A_P4C_AUDIT_AND_PLAN.md`: P11 now carries the two remaining stale-comment sites (Step 9). |
| T1 | the `COMPLETION_REPORT` | ✅ | Progress report §9 / §9.1 / §9.2: Step 7, the day-1 floor, Step 8 and its riders, the valve note, this ledger — batch stays OPEN. |
| T1 | the four session task lists | ✅ mine / N/A ×3 | `CC_C_SESSION_TASK_LIST.md`: `3n.q2` rows show increment 1 live and the window; the CC-A, CC-B and CC-INFRA lists are not mine. |
| T1 | Langston's `MEMORY.md` | ❌ BLOCKED | The writer refuses (exit 4: `MEMORY.md` was edited outside the composer, `#1057`); reported to Infra Claude 13:07Z; the edit is staged. |
| T2 | `SYSTEM_MANUAL.md` | ✅ | §18.0.1 gains the VTS xStock increment-1 paragraph: decisions still on the mark, the instrument decides the guard's shape. |
| T2 | `SYSTEM_IMPACT_MAP.md` | ✅ | New runtime-state row S28: the two instrument singletons, their writers and their restart behaviour. |
| T2 | `RUNNING_ISSUES.md` | ✅ | `#1075` opened (the archive labels class from the ticker) and given its real MET/USD instance. |
| T2 | `CHANGES_AND_FIXES.md` | N/A | Increment 1 fixes no defect; `#1075` is open and homed in `RUNNING_ISSUES`. |
| T2 | `POST_AUDIT_ROADMAP.md` | N/A | No phase-level change; the `3n` rows live in `PHASE_19_PLAN`. |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | ✅ | Calibration-epoch rule 8: the by-id register, three buckets, the price-match discriminator, the EUR reach limit. |
| T2 | `AUTHORITY_BASELINE.md` | N/A | No constitutional baseline touched. |
| T2 | `STORAGE_POLICY.md` | N/A | No table or retention changed (the `error.log` rotation was measured, not changed). |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | N/A | Working list reviewed: items A-F unchanged by a telemetry-only increment. |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | ✅ | Item 10 records that the quarterly collision re-audit never had a trigger (`#1075`). |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | N/A | No role, gate or method changed. |
| T2 | `LANGSTON_ARCHITECTURE.md` | N/A | The reviewer's build is unchanged. |
| T2 | `CLAUDE.md` / `CONDUCT.md` | N/A | No stable rule changed. |
| T2 | `_archive/CLAUDE_MD_RULE_HISTORY.md` | N/A | No `CLAUDE.md` change. |
| T2 | `DELETED_COMPONENTS_LOG.md` | N/A | Nothing removed; the predicate was relocated byte-identical (Langston verified). |
| T2 | `MISTAKE_PATTERNS.md` | ✅ | A `silence-not-evidence` instance: three timeouts filed as non-members on an alert's silence. |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | N/A | The declared-open row, re-justified 13:24Z today, is unchanged; alert `1ae9a06b` is the `#1074` class. |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | N/A | The ack/resolve process is unchanged. |
| T2 | `DELIVERY_BOARD_PROTOCOL.md` | N/A | The board's columns and fields are unchanged. |
| T2 | `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | No daily model/feature check was run by this session. |

### 9.3 NO DEPLOY UNTIL THE WINDOW CLOSES — THE DRIFT ALERT IS LEFT OPEN (CC-C, 2026-09-23; Langston: no objection, 08:57Z)
- **Staging stays on `bc199185e` until 2026-09-30T00:00Z, so the 8a-P4c window is not split.** The branch is ahead only by `server/storage.ts` (comment lines only, `23f81527a`) and a test file. A crew post at 07:53Z asks anyone who deploys earlier to post the sha and the time.
- **Alert `93480f03-35bc-4f9e-8b4c-926eb73ce437` (`deploy-drift-rung-2`) is left ACTIVE: no ack, no resolve.** The script owns the clear, so the next deploy clears every rung. The key carries the rung (`dt-deploy-drift.sh:804`), so rung 3 (24h, about 2026-09-23T14:42Z) and rung 4 (72h, about 2026-09-25T14:42Z) mint on their own keys. A hand resolve only re-mints rung 2 an hour later, which is what happened to `06c23657`.
- ⚠️ **The open row MISDESCRIBES until rung 3 mints (Langston's rider).** A re-surfaced row replays its mint-time snapshot, so if real runtime code lands while rung 2 is open, the row still says *"comment-only, 17h"*. Rung 3's fresh mint, with a fresh file list, bounds that window to about 6 hours.
- ⚠️ **The "comment lines only" count is RULED ON REPORTED FACT.** It does not bear on leaving the row open, since that choice fails loud. **Anyone citing it to discharge a rung re-runs the filter and its control at that ref:** `git diff -U0 <deployed> <head> -- server/storage.ts`, then keep the +/- lines that are not comments. On 2026-09-23 that gave 0 of 22 changed lines. The control, the same filter on `bc199185e^..bc199185e -- server`, gave 14.

### 9.4 AN INCIDENTAL LOOK AT THE BUCKETS, RECORDED SO IT IS NOT HIDDEN (CC-C, 2026-09-24 20:39Z)
- **What was seen:** while grepping `error.log` for `CSCO/USD` to triage alert `25172bf5-976d-4339-9759-76dfb94b94ee` (an ENTRY fill-age refusal, not part of this instrument), the output included six `[8a-P4c][VTS_XS_SYM]` lines for **CSCO/USD only, hours 06Z-08Z on 2026-09-24, both lanes**, with their age buckets.
- **What was not done:** nothing was computed from them, no other symbol or hour was read, and rules A-D are unchanged (their text is fixed in the plan's §B4). The window's read is still the one pre-registered for 2026-09-30.
- **The guard for next time:** any grep on a symbol during the window pipes through `grep -v VTS_XS_SYM` first. That is how the follow-up greps in the same triage were run.

### 9.5 THE HELD DEPLOY CARRIES TWO BATCHES, AND EACH NAMES THE OTHER'S FILES (CC-C, 2026-09-26; Langston's Step-4 note on `3n.l`)
- **Staging is on `bc199185e`.** The next deploy carries `3n.q8` `B-BOOK-STATE-RESTART-DURABLE` (`book-state-ring-store.ts`, `book-state-tracker.ts`, `server/index.ts`, `shared/schema.ts`, its migration, plus comment-only `storage.ts`) AND `3n.l` `B-REST-SIDES-TO-CACHE` increment 1 (`kraken-symbol-map.ts`, `price-cache.ts`, `market-data/rest-write-keys.ts`). **Each batch's Step 7 and Step 8 names the other batch's files and excludes them by mechanism, never by assuming them inert.**
- **The drift rungs (`93480f03`, `5d6b67cf`, `d9caf6f5`) are NOT hand-resolved and the drift run is NOT hand-triggered** (Langston, 21:23Z). After the deploy, the next UNATTENDED hourly `dt-deploy-drift.sh` run clears them through `clear_open_rows()` (`:477`, called from the `ZERO`, `NO_RUNTIME_PATHS` and `BELOW_FLOOR` exits), which names the discharging condition. **A rung that survives two consecutive unattended post-deploy runs is a finding against `#1021`'s repair, taken to Langston.**

### 9.6 THE WINDOW CLOSED — RULES A-D READ AS PRE-REGISTERED (CC-C, extracted 2026-09-30 00:01:00Z; the buckets were read for the first time here)
**Extract (§9.1 range `2026-09-22T14:38:49.748Z` → `2026-09-30T00:00:00.000Z`, per-line timestamp cut):** nine archives named `error__2026-09-22` … `error__2026-09-30` plus the live `error.log`. `error__2026-09-22` (it holds 09-21) returned **0** instrument lines (negative control); the live file's **220** lines are all after 00:00Z and excluded; 0 unparsed timestamps. First line 14:39:53Z, last 23:59:11Z. **No restart and no build change in the window** (`restart_time` 627 and `pm_uptime` 2026-09-22T14:38:49.748Z unchanged, `dist/BUILD_SHA` = `bc199185e`), and the per-pass `regular` looks equal the per-symbol roll-up's on both lanes (vts 284,105 = 284,105; shadow 203,607 = 203,607) — no partial hours lost. Script: `p4c_extract.py` (fixture-tested on a synthetic file before the close; every rule hand-checked).
**Fault rules — clean.** `ageUnknown` = **0** in every session on both lanes; `regular` looks > 0; `noRow` > 0 in `regular` (vts 1,250, shadow 706). **Langston's §9.1 rider (1) is now discharged by exercise:** `noRow` and every non-`regular` label (pre, after, overnight, weekend) carry live counts.
**Symbol floor — clears on both lanes.** `regular` symbols with ≥ 120 looks: **vts 308 of 346**, **shadow 295 of 336** (floor: ≥ 50).

| rule | `lane=vts` | `lane=shadow` |
|---|---|---|
| **B — `regular` age-refusal share** at 15 / 30 / 60 / 120 / 300 s | 2.32% / 1.47% / 1.09% / **0.76%** / 0.44% | 1.91% / 1.19% / **0.86%** / 0.59% / 0.35% |
| **B — `c*`** (smallest ≤ 1%) | **120 s** | **60 s** |
| **A — K** (floor symbols with own union share > 50% at `c*`) | **0** | **0** |
| **A — U** (union refusal share of `regular` looks at `c*`) | **1.76%** (floor symbols only: 1.72%) | **1.47%** (1.46%) |
| **A — verdict** | **K ≤ 2 and U ≤ 5% ⇒ the STATELESS guard** | **the STATELESS guard** |

**Beside rule B (§B4, free):** the paper lane's entry ceiling is 15 s (`xstock_fill_safety.active_fill_max_age_ms`); **39** `xStock active fill blocked — stale price` alerts were minted inside the window (105 all-time) — **a LOWER BOUND on the paper lane's refusals** (Langston): all rows share one dedupe key and a re-raise is suppressed while a row is open, so refusals behind an open row are not minted.
**Rule A, both lanes:** build the stateless guard — the age ceiling `c*`, the 1.11% spread ceiling (re-derived at build from the then-current p10 stop distance), and the shared usable-side predicate. **The lanes differ only in `c*` (vts 120 s, shadow 60 s), so increment 3's Step 2 carries both and says why** (FINDING-4).
**Rule C (descriptive; off-hours is accepted by design, Kyle 2026-09-03, `#994`):** union refusal share at `c*` — vts pre 61.3% · after 47.4% · overnight 64.2%; shadow pre 63.8% · after 52.2% · overnight 65.7%. Logged, never notified; a `regular`-hours streak notifies.
**Rule D (descriptive; `bidFiresStop` is a LOWER BOUND — static stop; the 20:00 ET edge binds only this rule):**

| session | vts `bidFiresStop` | vts `lastFiresTarget` | shadow `bidFiresStop` | shadow `lastFiresTarget` |
|---|---|---|---|---|
| regular | 2,020 / 284,105 (0.71%) | 98 (0.034%) | 1,512 / 203,607 (0.74%) | 60 (0.029%) |
| pre | 28,835 / 205,671 (14.0%) | 18 | 20,890 / 126,976 (16.5%) | 13 |
| after | 17,232 / 211,691 (8.1%) | 25 | 15,129 / 163,326 (9.3%) | 67 |
| overnight | 29,477 / 333,929 (8.8%) | 13 | 19,195 / 208,775 (9.2%) | 7 |

**Resting entries (real lane):** 2,124 pending looks (regular 44, after 78, overnight 1, weekend 2,001); `askAtOrBelow` 0 and `lastAtOrBelow` 0 — no resting entry would have filled by either rule in the window. The shadow lane rests none.
**What follows (plan §C):** increment 2 (X0), then increment 3 — the stateless guard per lane — each through its own Step 2. The results are recorded here BEFORE increment 2, as the plan requires.

### 9.7 THE RULE-8 ENUMERATION AT THE WINDOW CLOSE (CC-C, 2026-09-30; `ADJUSTMENT_FRAMEWORK` calibration-epoch rule 8, Classes A and B)
Population: `exit_decision_archive`, `mode = 'vts'`, `exit_reason = 'time_stop'`, `trade_id NOT LIKE 'vts_xstock_spot_%'`, 2026-09-15T11:59:22Z → 2026-09-30T00:00:00Z, keyed by `trade_id` (45 distinct; xStock control 53). Discriminator per rule 8: the booked price against the nearest `crypto_spot_ticker_snap` frame within 60 s — equal to the bid and to neither other side ⇒ non-member; Class B ⟺ exit = entry; instant captures settle KII, FOLD, ETH/GBP and EGLD. Direction of an undetermined row = the booked price against the nearest frame's bid (its gap is shown), UNKNOWN with no frame.
**45 crypto VTS `time_stop` closes, 2026-09-15T11:59:22Z to 2026-09-30T00:00:00Z** - members 1 (all Class B) / non-members 6 / undetermined 38.

| closed (UTC) | symbol | bucket | why | direction if a member |
|---|---|---|---|---|
| 09-15 23:40:07.871 | VVV/EUR | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |
| 09-15 23:40:07.970 | VVV/USD | NON-MEMBER | the bid alone (before 24.5 s) | - |
| 09-19 02:50:09.898 | MET/USD | UNDETERMINED | no frame within 60 s | UNDERSTATED vs bid 0.268 (1556.7 s) |
| 09-22 16:49:53.628 | KII/USD | NON-MEMBER | capture: booked the bid | - |
| 09-22 21:21:53.984 | ALIGN/USD | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |
| 09-23 22:40:56.224 | FOLD/USD | NON-MEMBER | capture: not the mark | - |
| 09-24 00:58:56.368 | DASH/EUR | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |
| 09-24 01:50:56.416 | DASH/USD | UNDETERMINED | frame 50.6 s before: not the bid alone | UNDERSTATED vs bid 57.186 (50.6 s) |
| 09-24 02:50:56.442 | TRAC/USD | UNDETERMINED | no frame within 60 s | OVERSTATED vs bid 0.3666 (97.1 s) |
| 09-24 03:36:56.465 | ZEC/USD | UNDETERMINED | frame 3.3 s before: not the bid alone | OVERSTATED vs bid 1499.9 (3.3 s) |
| 09-25 01:33:59.125 | CFG/USD | UNDETERMINED | frame 33.7 s after: not the bid alone | UNDERSTATED vs bid 0.1489 (33.7 s) |
| 09-25 02:34:59.144 | WLD/USD | NON-MEMBER | the bid alone (after 4.4 s) | - |
| 09-25 03:20:59.165 | CRV/EUR | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |
| 09-25 03:20:59.197 | CRV/USD | UNDETERMINED | frame 23.9 s before: not the bid alone | OVERSTATED vs bid 0.34154 (23.9 s) |
| 09-25 03:23:59.153 | ARB/EUR | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |
| 09-25 05:16:59.210 | NPC/USD | UNDETERMINED | frame 8.4 s after: not the bid alone | OVERSTATED vs bid 0.022038 (8.4 s) |
| 09-25 10:59:59.423 | SKY/USD | UNDETERMINED | frame 2.3 s before: not the bid alone | OVERSTATED vs bid 0.07446 (2.3 s) |
| 09-25 13:24:59.837 | NIGHT/USD | UNDETERMINED | frame 15.0 s after: not the bid alone | OVERSTATED vs bid 0.0246 (15.0 s) |
| 09-25 17:55:01.051 | EIGEN/USD | UNDETERMINED | no frame within 60 s | OVERSTATED vs bid 0.2451 (94.8 s) |
| 09-26 00:11:01.432 | AVL/USD | UNDETERMINED | no frame within 60 s | UNDERSTATED vs bid 0.024749 (458.4 s) |
| 09-26 03:17:01.677 | PIEVERSE/USD | UNDETERMINED | no frame within 60 s | UNDERSTATED vs bid 1.5815 (180.2 s) |
| 09-26 07:01:01.776 | XTZ/EUR | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |
| 09-26 07:41:01.947 | POL/USD | NON-MEMBER | the bid alone (before 3.7 s) | - |
| 09-26 08:35:02.083 | AR/USD | UNDETERMINED | frame 44.1 s before: not the bid alone | AT BID vs bid 4.612 (44.1 s) |
| 09-26 09:04:02.102 | EGLD/USD | MEMBER B | capture; exit = entry | OVERSTATED (+0.03) |
| 09-26 14:37:02.503 | XTZ/USD | UNDETERMINED | no frame within 60 s | UNDERSTATED vs bid 0.3288 (66.5 s) |
| 09-26 19:04:02.835 | INJ/EUR | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |
| 09-26 19:04:02.875 | ZAMA/USD | UNDETERMINED | no frame within 60 s | OVERSTATED vs bid 0.08931 (93.5 s) |
| 09-26 19:24:02.844 | INJ/USD | UNDETERMINED | frame 2.6 s after: not the bid alone | AT BID vs bid 7.65 (2.6 s) |
| 09-27 01:55:03.321 | ZBCN/USD | UNDETERMINED | frame 31.6 s after: not the bid alone | UNDERSTATED vs bid 0.002105 (31.6 s) |
| 09-27 03:37:03.559 | MORPHO/USD | UNDETERMINED | frame 34.9 s before: not the bid alone | UNDERSTATED vs bid 2.76397 (34.9 s) |
| 09-27 13:19:04.324 | ALGO/USDT | UNDETERMINED | no frame within 60 s | OVERSTATED vs bid 0.11586 (268.7 s) |
| 09-27 18:36:05.357 | AKE/USD | UNDETERMINED | frame 2.3 s after: not the bid alone | OVERSTATED vs bid 0.0322292 (2.3 s) |
| 09-27 20:09:05.474 | S/USD | UNDETERMINED | no frame within 60 s | AT BID vs bid 0.0404 (139.6 s) |
| 09-28 01:47:05.668 | PTB/USD | UNDETERMINED | no frame within 60 s | OVERSTATED vs bid 0.000963 (137.5 s) |
| 09-28 03:46:06.078 | MINA/USD | UNDETERMINED | frame 52.5 s after: not the bid alone | OVERSTATED vs bid 0.14007 (52.5 s) |
| 09-28 09:29:07.242 | BTC/EUR | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |
| 09-28 09:35:07.252 | ETH/GBP | NON-MEMBER | capture: bid arm | - |
| 09-28 09:50:07.195 | ETH/EUR | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |
| 09-28 09:55:07.184 | BTC/AUD | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |
| 09-28 17:36:08.287 | CHIP/USD | UNDETERMINED | no frame within 60 s | UNDERSTATED vs bid 0.04392 (334.2 s) |
| 09-28 19:16:09.319 | VET/USD | UNDETERMINED | frame 42.8 s after: not the bid alone | UNDERSTATED vs bid 0.008788 (42.8 s) |
| 09-28 20:30:08.558 | DGAI/USD | UNDETERMINED | no frame within 60 s | OVERSTATED vs bid 1.00922 (196.9 s) |
| 09-29 00:27:08.933 | WIF/EUR | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |
| 09-29 08:38:10.012 | XRP/EUR | UNDETERMINED | no frame (non-USD pair or archiver gap) | UNKNOWN |

Undetermined, direction if members: {'UNKNOWN': 12, 'UNDERSTATED': 10, 'OVERSTATED': 13, 'AT': 3}

### 9.8 LANGSTON CONFIRMED BOTH GATES (2026-09-30 00:17Z; re-derived from the nine archives with his own parser, not ruled on reported fact)
**§B4 was not touched during the window:** byte-identical at `bc199185e` (window open) and `a054002a8` (sha `bd6b803c843b`, 5,431 B); its only change, `9c64e9a2d`→`bc199185e`, is his three Step-4 conditions, landed BEFORE the window opened. Every figure in §9.6-§9.7 reproduces, including `error__2026-09-20/21/22` at 0 lines.
- **Attack 1 (the 60 s frame window) — survives, and is a READ-TIME judgement, published as one** (`ADJUSTMENT_FRAMEWORK` rule 8 says only *"no frame close enough to decide"*). It is load-bearing for one row of 45: the bid-only matches sit at 24.5 s (VVV/USD), 4.4 s (WLD), 3.7 s (POL), so any window ≥ 25 s gives the same list and 15 s moves only VVV/USD to UNDETERMINED. **No window can move a row INTO member, so members = 1 is invariant.** Widening is the dangerous direction (S/USD reads AT BID at 139.6 s).
- **Attack 2 (U over all regular looks vs floor symbols) — settled by §B4's text:** *"over ALL regular looks — not reach-conditioned"*; 1.76% / 1.47% carry the verdict, the floor-only pair is a sensitivity, same verdict.
- ⚠️ **FOR INCREMENT 3's STEP 2 (his sharpest point):** vts's `c*` turns on **0.0887 percentage points** — 1.0887% at 60 s against the 1% line, **252 looks of 284,105**. The read stands (120 s), but *"the lanes differ only in c*"* rests on 252 looks: increment 3 must justify carrying TWO ceilings against that margin or adopt 120 s on both. **A 0.09 pp margin must not harden into a two-guard design by default.**
- **Correction 1 — the per-symbol roll-up's last hour is cut by the line-timestamp rule.** A `VTS_XS_SYM` line is emitted ~5 s AFTER the hour it describes; 218 lines stamped ≥ 00:00:00Z describe `hour=2026-09-29T23Z` (an `after` hour) and carry exactly the `after` gaps (vts 8,638, shadow 6,825 looks). **No decision impact** (rules A-D read the per-pass TOUCH lines; the floor and K read `regular` SYM, which reconciles). **Folded into increment 2's Step 2 (disposition 1): the extract cuts SYM lines on their `hour=` field, not the emitting line's stamp.** Owner CC-C.
- **Correction 2** — the 39 stale-fill alerts are now labelled a LOWER BOUND (§9.6).
- **Correction 3 — the UNKNOWN direction cell is split by its real reason:** of the 12, **10 are EUR pairs** (measured reach limit: the frame table holds 0 `/EUR` rows, `/USD` control positive), **1 is BTC/AUD (AUD reach UNMEASURED** — ALGO/USDT did return a frame, and ETH/GBP resolved by capture, so "non-USD" is not the mechanism), and **1 is ALIGN/USD** (the `#1072` archiver gap).
- **Stated plainly for every later reader:** the VTS crypto corpus now carries **38 time-stop rows of unknown price basis**, and the 12 with unknown direction correlate with quote currency — the `#596` representativeness shape. **Nothing outcome-sourced may rank off this window without saying so.** The enumeration re-arms at `B-VTS-NO-DECISION-VALVE` (rule 8), so the 38 need no new home.
- **The deploy is NOT unblocked by the window closing alone:** staging stays held to ≥ 2026-10-02T20:10Z by `B-XSTOCK-FEE-CONTRACT`'s deploy-hold row (CC-B) and `3n.q8`'s Step-2 condition C3; the drift rungs clear on the first unattended run after that deploy.
**`8a-P4c` increment 1: the window is closed and read, confirmed. `NEXT: increment 2 (X0), Step 2 — with correction 1 folded — then increment 3 (the guard), whose Step 2 carries the c* margin question.`**

### 9.9 INCREMENT 2 (X0) — STEP 2 APPROVED, STEP 3 BUILT (CC-C, 2026-09-30)
Langston PROCEED 01:31Z (census re-derived at `7fc76ca43`) with BLOCKER-1 + four conditions; ruling and as-built at plan §C2.3, change list `Change Lists/B_PRICE_SIDE_BY_JOB_8A_P4C_INC2_CHANGE_LIST.md`. **The zero-defaulted xStock sides are deleted and the types forbid them; the crypto projection went with them.** **Correction 1 is closed by the committed extract (`scripts/analysis/p4c-window-extract.py`)** — and what closes it is two things (Langston Step-4 FINDING-1): **the negative control** (the old cut reproduces the after-session gap, vts 8,638 · shadow 6,825, exactly ⇒ the script reads the original corpus; the `hour=` cut takes the gap to 0 · 0) and **construction** (`flushSymbols` reads the ended hour before `beginPass` overwrites it, so the `hour=` label is right by design). ⚠️ The per-(hour, session) SYM = TOUCH equality is an identity of how the instrument counts, so it proves the lines arrived whole and were keyed consistently — not the label. **The informative corroboration is the cell count:** graded cells exceed graded hours by exactly +5 on both lanes (vts 182 over 177 hours, shadow 179 over 174), the five 09:30 ET regular-session opens in the window, the only session boundaries that are not on an hour. 0 hours excluded (the window's only restart is its own start; PM2's log reaches back to 2026-03-30). §9.6's readings are unchanged. **Step 4 APPROVED (four conditions + a nit, all built — plan §C2.4); `NEXT: increment 2 is at Step 5, deploy with the held window; then increment 3 Step 2 (the guard; the c* margin question, §9.8).`**

### 9.10 `8a-P4c` INCREMENTS 2-3 (sprint row 3, `B-VTS-MARK-SIDE`) — ✅ CLOSED 2026-11-06: STEP 11 CONFIRMED by Langston (Langston, Discord `1568265055860949133`)

**OPEN ITEMS AND LIMITS, FIRST.** (1) The arms that ADD a half-spread back are unexercised live: entry basis `level` 0 of 720 closes; no close booked on `clamp_no_bid` / `clamp_no_mark` this boot (239 / 189 historically in `rtb_shadow_pairings`); crypto's taker-at-ask entry 0 of 96 (Langston, Discord `1568259937438535682`). (2) The refusal arm (`refused`: log + alert + counter) has never fired — the alert carrier has never minted — so it is fence-verified only; no live silence may be cited for it. (3) The pre-registered single-boot plateau read (scope §369) was never executed — its boot is gone. **The substitute is Langston's own Step-8 read of the 720 real-lane closes since the 2026-11-05T14:39:52Z boot:** all 720 carry the stamp and the per-leg formula, and 0 open VTS trades predate the 10-06 stamp deploy. It is entailed, not observed as a trajectory, because the 7-day max hold forces every pre-stamp trade to close within a week of the stamp deploy, so by this boot the legacy population must be empty. (4) The parent `B-PRICE-SIDE-BY-JOB` stays OPEN for rows `8c`, `8d` and KD-19 (b)/(c).

**What shipped.** Increment 2 (X0): the xStock VTS real lane's zero-defaulted bid/ask deleted and the lookup helper made price-only (a missing side was fabricated as 0; nothing read it). Increment 3, two commits reviewed separately, merged `6eaac010d` (CI run `36711002437`, 4/4 per job, at head `04ffb5fd7` — four commits ahead of `6eaac010d` with a governance-only delta (docs, `.gitattributes`, `comms-infra/staging/*`; no `server/` `client/` `shared/` `drizzle/` path); there is no run at `6eaac010d` itself): **3a** — one shared stateless guard `guardXstockQuote` (`vts-xs-guard.ts`) and its selectors (`vts-xs-select.ts`): xStock VTS exits trigger on the guarded BID (age ≤ c*, spread ≤ `vts_xstock_touch.exit_max_spread_fraction` 0.0107), `null` ⇒ `no_transactable_side`, no decision; the booking resolver's xStock seam removed so xStock takes crypto's arms; the no-decision rail covers xStock; **P14 (`#1118`)** — booked friction PER LEG (`server/core/trading/vts-friction.ts` `composeVtsLegFriction`, recomposed at close by `recomposeVtsCloseFriction`, counted by `vts-friction-ledger.ts`): a leg carries a half-spread only when booked at a level that is not a side. **3b** — entries on the guarded ASK (the scanner carries `ask` + `captured_at`; placement marketability, resting fill and taker booking all on it; no usable ask ⇒ taker refused, maker rests); `generatePhase10Signal` refuses a non-crypto symbol; `data-freshness.ts` deleted (rule 18). Epoch: `crypto_spot/vts` 6 → 7 and `xstock_spot/vts` 8 → 9 at 2026-10-06T15:44:53Z (`updated_at` set, rule 7).

**Steps.** Step 2 approved per increment (§C2.3, §C3.4-C3.8 of `Scope Files/B_PRICE_SIDE_BY_JOB_8A_P4C_AUDIT_AND_PLAN.md`); Step 4 approved per commit (3a-i, 3a-ii at `2d42ad42a`, 3b); deployed in release deploy B `3576d39810fa7428501b68ce341ee46533c24935` 2026-10-06T15:45:04Z (`dt-deploy --by cc-b`). **Step 7** (`Change Lists/RELEASE_DEPLOY_B_STEP7_CCC.md` row 12 and its 2026-11-06 section): refused 0, legacyBasis 16 → 0, recomposed counting. **Step 8 CONFIRMED (Langston, Discord `1568259937438535682`)**, re-derived on live rows: **720 of 720** real-lane closes since the 11-05 boot match the per-leg formula to 1e-12, **0 of 720** the deleted full-spread form; mean overstatement avoided per row crypto-limit 16.0 %, xStock-ask 61.5 %, xStock-limit 202.6 % of booked friction; the recomposed figure is persisted to `frictionCost`; the unpriced partition is total (3,313 shadow / 720 real, none between); the build set grades the reviewed code (`vts-runner.ts` differs only by 16 `B-ENTRY-GATE` lines).

**Step 10 — the ledger.** CHANGE-CLASS: architecture (scope `Scope Files/B_PRICE_SIDE_BY_JOB_8A_P4_SCOPE.md`).

| tier | document | verdict | line |
|---|---|---|---|
| R | scope | ✅ | `Scope Files/B_PRICE_SIDE_BY_JOB_8A_P4_SCOPE.md` r2 |
| R | pre-audit | ✅ | `Scope Files/B_PRICE_SIDE_BY_JOB_8A_P4C_AUDIT_AND_PLAN.md` §C2, §C3 |
| R | completion record | ✅ | this section — the parent batch is OPEN, so its record stays this progress report and converts at the parent's close |
| R | `BATCH_CATALOG.md` | ✅ | the `8a-P3` + `8a-P4` entry gains the increments 2-3 line |
| R | `PHASE_HISTORY.md` | ✅ | the exit-and-fill-side entry gains the increments 2-3 line |
| R | `SYSTEM_MANUAL.md` | ✅ | the price-by-job table's VTS xStock column was corrected 2026-11-05; now the per-leg booked-friction rule below the table |
| R | `SYSTEM_IMPACT_MAP.md` | ✅ | §7.1 VTS Runner: the stale `composeBookedFriction` bullet replaced by the per-leg rule (`vts-friction.ts`, the ledger, persisted `frictionCost`) and the guard/selector pair |
| judged | `ADJUSTMENT_FRAMEWORK.md` | ✅ | epoch rule 6's precedents gain this boundary (crypto 6 → 7, xStock 8 → 9, 2026-10-06T15:44:53Z) |
| judged | `CHANGES_AND_FIXES.md` | ✅ | `FIX-2026-11-06-F` — the crypto VTS exit half-spread charged twice since 2026-09-15 (`#1118`) |
| judged | `DELETED_COMPONENTS_LOG.md` | ✅ | `composeBookedFriction` and `data-freshness.ts`, logged at Step 3 (2026-09-30) |
| judged | `RUNNING_ISSUES.md` | ✅ | `#1118` closed with this record |
| judged | `GOVERNANCE_EXCEPTIONS.md` | ✅ | the parent's declared-`open` rows stay `open` (the parent is open; a progress report cannot satisfy the completion-report row); the newest re-justification row's owed list struck in place, and the 2026-09-26 row annotated (Langston's Step-11 amendment 1) |
| judged | `PHASE_19_PLAN.md` | N/A | no row for these increments there (the parent's rows are sprint rows) |
| plan | `SPRINT_TO_LIVE_PLAN.md` | ✅ | row 3 closed, record linked; row 17 updated |
| — | shared `MEMORY.md` | N/A | the shared VTS-cost-truth line already stands |
| — | `MEMORY_CC_C.md` | ✅ | position |
| — | Langston's `MEMORY.md` | ✅ | his "Owed, CC-C: `8c` + `8d`, `8a-P4c` inc 2-3 Step 7/10" shortened to `8c` + `8d` through `langston-memory-write` (the part shrinks) |
| T1 | session task lists (`CC_A`, `CC_B`, `CC_C`, `CC_INFRA`) | ✅ mine / N/A ×3 | `CC_C_SESSION_TASK_LIST.md` row 17 · 3 · 2 |


### 9.11 KD-19 (b) + EXIT-LEG (c) — STEPS 3-10 (CC-C; Step 10 landed 2026-11-13)

**What it is for.** Kyle's KD-19 (2026-11-04): VTS exits are priced like paper's — (b) booked with the same order-book walk paper uses, not the single best price; (c) the fixed 0.05% per-leg slippage allowance removed once the walk carries the impact. This increment does (b) on both classes and lanes, and (c) on the EXIT leg only; the entry leg is owed as a later KD-19 increment on plan row 17.

**Steps.** Scope `Scope Files/B_PRICE_SIDE_BY_JOB_KD19_SCOPE.md` (Step 1 approved by Langston 2026-11-07; D-1 ruled by Coltrane) · audit and plan `Scope Files/B_PRICE_SIDE_BY_JOB_KD19_PRE_AUDIT.md` (Step 2 r2 PROCEED) · change list `Change Lists/B_PRICE_SIDE_BY_JOB_KD19_CHANGE_LIST.md` (Step 4 r2, Langston) · deployed in the 2026-11-07 joint deploy, KD-19 head `6c39f14cb`, restart 15:15:11Z · Step 7 48 h read and Step 8 (Coltrane CONFIRMED at `8a19a33c7`) in `Change Lists/B_PRICE_SIDE_BY_JOB_KD19_STEP7.md` §1-§6 · Step 9 event wait registered §7, met 2026-11-13 §8 (first live unpriced close, SYY 2026-11-11, carries no `exitWalk`; 3 of 3; alert `7e20ed0f` resolved).

**Unproven, stated as unproven.** The `no_depth_config` arm has never fired live (pre-registered count zero); the crypto REST size is impact-priced on only 12 of 26 REST exits in the 48 h read, so most of those still carry the allowance; the entry leg is untouched.

**Step 10 governance ledger (copied from the governance commit):**

CHANGE-CLASS: architecture

| # | document | verdict | one line |
|---|---|---|---|
| T1 | `BATCH_CATALOG.md` | ✅ | KD-19 (b)+(c) exit-leg entry under the parent: what shipped, deploy, epochs, Step 7-9 evidence. |
| T1 | `PHASE_HISTORY.md` | ✅ | Dated 2026-11-13 line under the parent's exit/fill entry. |
| T1 | `SPRINT_TO_LIVE_PLAN.md` (row 17) | ✅ | KD-19 status moved from "NEXT Step 3" to Steps 3-9 done, Step 10 landed, next Step 11. |
| T1 | `PHASE_19_PLAN.md` (row 3n, in flight) | ✅ | Status cell gains a 2026-11-13 pointer: per-piece status is on sprint row 17. |
| T1 | shared `MEMORY.md` + `MEMORY_CC_C.md` | ✅ | Own file: KD-19 at Step 10; shared file unchanged, its price-side line already points at System Manual §18.0.1. |
| T1 | the batch `SCOPE` | ✅ | Present: `B_PRICE_SIDE_BY_JOB_KD19_SCOPE.md` (Step 1, approved 2026-11-07). |
| T1 | the batch `PRE_AUDIT` | ✅ | Present: `B_PRICE_SIDE_BY_JOB_KD19_PRE_AUDIT.md` (Step 2 r2, Langston PROCEED). |
| T1 | `COMPLETION_REPORT` | SUSPENDED by the declared-`open` row (`GOVERNANCE_EXCEPTIONS.md`, B-PRICE-SIDE-BY-JOB 2026-11-10) | A `*_PROGRESS_REPORT.md` cannot satisfy the checker's completion-report key; this increment's record is §9.11, converted at the parent's close. |
| T1 | the `Observation` column | N/A | KD-19's only observation (the first live unpriced close) was met 2026-11-13; nothing left to wait on for this increment. |
| T1 | the four session task lists | ✅ mine / N/A ×3 | `CC_C_SESSION_TASK_LIST.md` row 17: KD-19 at Step 10, next Step 11; CC_A, CC_B, CC_INFRA: N/A, not mine. |
| T1 | Langston's `MEMORY.md` | ✅ | His owed-work line rewritten in place via `langston-memory-write` (stale `8d` and a line-number cite out, KD-19 state in); loaded set 143,768 → 143,761 B, ceiling 143,856. |
| T2 | `SYSTEM_MANUAL.md` | ✅ | §18.0.1: both VTS booking cells now read the walk; new paragraph with the order, `exitWalk`, size certainty, (c) exit leg, three paper/VTS divergences. |
| T2 | `SYSTEM_IMPACT_MAP.md` | ✅ | Registry entry (side sizes on cached feed rows), §2.2 sizes rule, §7.1 `bookVtsExit`, §9.14 the paper seam's split and refusal. |
| T2 | `RUNNING_ISSUES.md` | N/A | KD-19 opened, closed or annotated no issue; its homes are plan row 17 and the decisions log. |
| T2 | `CHANGES_AND_FIXES.md` | N/A | No bug or risk entry; the one folded defect (P-8e) is annotated in the Codex findings register. |
| T2 | `POST_AUDIT_ROADMAP.md` | N/A | No phase-level change; KD-19 is a piece of plan row 17. |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | ✅ | Epoch precedent line: `crypto_spot/vts` 7→8, `xstock_spot/vts` 9→10, `updated_at` set (rule 7). |
| T2 | `AUTHORITY_BASELINE.md` | N/A | No constitutional baseline touched; the diff is VTS booking, friction and feed shape. |
| T2 | `STORAGE_POLICY.md` | N/A | No table or retention change; `exitWalk` is a field inside existing JSON and archive snapshots. |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | ✅ | Working-list review note: no item A-F changes; one xStock VTS epoch boundary (9→10). |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | N/A | No onboarding learning; both classes use the same walk. |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | N/A | The method did not change. |
| T2 | `LANGSTON_ARCHITECTURE.md` | N/A | The reviewer's build did not change. |
| T2 | `CLAUDE.md` / `CONDUCT.md` | N/A | No rule changed. |
| T2 | `_archive/CLAUDE_MD_RULE_HISTORY.md` | N/A | No `CLAUDE.md` rule changed. |
| T2 | `DELETED_COMPONENTS_LOG.md` | N/A | No component removed; the doubled slippage term was split per leg, not deleted. |
| T2 | `MISTAKE_PATTERNS.md` | ✅ | `wrong-object` instance: a full sha typed from memory into an alert's evidence (`9bbc55f06`). |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | ✅ | The parent's declared-`open` row amended in place: its Step-9 wait clause struck, Step 9 met and alert `7e20ed0f` resolved recorded; state stays `open` (Langston's Step-11 condition). |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | N/A | The ack/resolve process did not change. |
| T2 | `DELIVERY_BOARD_PROTOCOL.md` | N/A | Board columns and fields did not change. |
| T2 | `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | The daily model check did not run in this batch. |

**NEXT: Step 11** — Langston (or Coltrane) confirms this increment's record; the parent stays open for `8c`, `#1250` and the KD-19 entry leg.

**✅ STEP 11 CONFIRMED by Langston 2026-11-13 (Discord `1570834226595766403`), everything re-derived by him at `dc18a0228` and on staging** (1,652/1,652 priced selected rows carry `exitWalk`; 3/3 unpriced carry none; epochs live 8 and 11). His one condition, folded the same turn: the parent's `GOVERNANCE_EXCEPTIONS` open row amended in place (above). His two notes, folded: the completion-report cell reads SUSPENDED, not ✅; `MISTAKE_PATTERNS` carries the full correct sha. **At the parent's close: flip every `B-PRICE-SIDE-BY-JOB` open row to `open-retired` BEFORE resolving `1ae9a06b`.** The KD-19 exit increment is done; the parent stays open for `8c`, `#1250` and the KD-19 entry leg.

## #1250 midnight report repair — Step 3, 2026-11-26

Coltrane cleared the row 8a audit and plan at `792a51f8743dd77dd95fa48f78010ad8ff520b71` at 11:04:41 UTC. The reader now looks in both the live file and the correct archived file for the final hour. If a lane had looks stamped inside that hour and its final rollup is missing, the reader refuses with a clear error. Another lane's or hour's rollup cannot cover the gap. 38/38 local checks pass, and the four mutation controls confirmed the new tests discriminate. A fresh reader then found and the owner reproduced a pass that starts before midnight and logs its activity after midnight. Existing TOUCH lines lack the start hour, so the reader cannot establish that missing rollup from the late line alone. See the Midnight END Pre-Audit and the row 8a section in the 8a-P4c Increment 2 Change List. Step 4 must settle that limit before the controlled read and next midnight-ended report.

**Step 4 SEND BACK, 11:26:37 UTC.** Coltrane reproduced both the late-activity ambiguity and loss of both records with the same missing rotation at exact code `46c4373c981fa3d576c0ff39b40b79bcffb671d4`. The owner re-derived both lane results and checked the actual same-day live source. The Step 2 r3 Midnight END Pre-Audit now requires independent daily-source coverage and same-lane attribution. Exact amendment approval gates the reader-only correction, followed by new Step 4 evidence and the controlled read before grading.

**Step 3 r5, November 26.** Coltrane cleared the amended plan at `0e35edf8e01ca53d8194b4db4b82acad9d4c297c` at 12:17:10 UTC. The reader now requires complete stamped coverage from the actual chosen files and refuses if late activity still lacks the matching lane's final-hour rollup. All 51 synthetic checks pass. With the END archive removed, a live file starting in the stamped midnight second returns status 2 and no JSON. Restoring the exact archive while holding that live successor fixed grades 2/2 cells and exposes the nine-look discrepancy from the different clocks. The same evidence in one independently spanning file grades identically. Four mutants each made the intended control fail. Step 4 and a controlled read still precede the next midnight-ended grade. See the 8a-P4c Increment 2 Change List for the full controls and source limits.

### #1250 Step 4 correction — damaged selected archive

Coltrane's 2026-11-26 13:41:11 UTC review of `3f8388121843fa26c6b7e7b68296f4db5f3f9417` reproduced the 51 prior controls, all four boundary mutations, and independent two-lane source/rollup controls. CHANGES NEEDED: a damaged selected gzip's DEFLATE layer raised `zlib.error`, exiting 1 with a traceback and no archive/window diagnostic.

The existing log reader now normalizes that exception into the same exit-2 unreadable-input path as filesystem and truncated archive failures. Boundary files identify their required UTC opening-hour interval; other required reads identify the report interval. The fixture retains the exact same valid gzip and changes only the first DEFLATE block type in the negative arm. Intact yields 2/2 VTS cells, equal counts. Corrupt, before the catch, yielded exit 1 and empty stdout. Corrupt, with the catch, yields exit 2, zero stdout bytes, and names `error__2026-01-07_00-00-03.log.gz` and `[2026-01-06T00:00:00+00:00, 2026-01-06T01:00:00+00:00)`. All 52 synthetic assertions pass. Original r5 source predicates, approval boundary, and controlled-read gate remain. No report grade, writer change or restart.

### #1250 controlled midnight END read — Step 7

The controlled read uses the exact shared extractor at `59bfa6d49cbc83ed2b9988311d200ae04ae8ebcf`, whose blob `04adf09391e48ecf6a98f226798d61eada4d7a64` matches Coltrane's 14:07:28 UTC Step 4 PROCEED on `b3154025a84d19e9f06e6a097e8c1bb78050c9b0`. Candidate CI `45832844198` and exact shared CI `45836659933` both passed TypeScript Check, Test Suite, Build and Docker Build individually. The change is a command-line reader of retained error output and restart evidence. It writes JSON to stdout and has no UI, app writer, database writer or deploy dependency.

**Object and source reach.** The two-hour UTC sample is [2026-11-25T22:00:00Z, 2026-11-26T00:00:00Z). It has one observed `after` session per lane. The retained `error__2026-11-26_00-00-05.log` begins 2026-11-25T00:01:46Z and ends 2026-11-26T00:00:07Z. Its decoded SHA-256 is `ccee3c2368be87108c9e9479d1d89459d4964f88e9909073602aecbdd3917d8b`. Live `error.log` begins 00:00:08Z and was read beyond 01:00Z, proving the entire opening-hour source interval. It may become the Nov 27 archive before a re-read. The seven-second delay before the archive ends leaves the final rollups in that predecessor. The PM2 restart log starts March 30 and supplied 756 positive start records overall. No restart was recorded in [22:00Z, 01:00Z), the sample and its attribution interval. The same staging build `5ecd7ee24fb7a741e8e015e0e6a262a464e7d016`, restart 716, PID 235604 and uptime epoch 1795660326222 were read before and after.

| Lane | In-window TOUCH looks | 22Z SYM, stamped in window | 23Z SYM, stamped after midnight | Hour-cut SYM total | 21Z SYM, stamped after START | Stamp-cut SYM total | Net stamp gap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| shadow | 23,617 | 11,769 | 11,848 | 23,617 | 7,524 | 19,293 | 4,324 |
| vts | 52,371 | 25,880 | 26,491 | 52,371 | 16,559 | 42,439 | 9,932 |

Hour cut has two fully covered, matching hourly cells per lane, four total. The stamp cut intentionally keeps the same internal per-hour comparison. It changes window totals, admitting the preceding 21Z flush after START and losing the true final 23Z flush after END. The reported gap is net of the two boundary effects. The raw structured TOUCH and SYM records independently reproduce all table quantities. Neither run grades live freshness or a regular-hours policy. This real sample exercises the delayed rotation with final flush in its predecessor. The next-day gzip, missing source and corrupted stream are the separately controlled synthetic cases in the Change List and selftest.

```bash
ref=59bfa6d49cbc83ed2b9988311d200ae04ae8ebcf
for cut in hour stamp
do
  git show "$ref:scripts/analysis/p4c-window-extract.py" |
    ssh deploy@188.245.193.8 "nice -n 12 python3 - --start 2026-11-25T22:00:00Z --end 2026-11-26T00:00:00Z --sym-cut $cut"
done
```

Independent raw recount on staging reads the immutable archive once, by labels rather than by report output. The first command measures the stable log contents after either plain or delayed gzip rotation. The second groups the looks by type, lane, session and the hour encoded in SYM, with membership set independently by the line timestamp. The successor is needed to prove coverage even though all report-window lines counted here were in the predecessor.

```bash
cd /var/log/dawntrader
archive=error__2026-11-26_00-00-05.log
if [ -r "$archive" ]; then cat "$archive"; else gzip -cd "$archive.gz"; fi | sha256sum
if [ -r "$archive" ]; then cat "$archive"; else gzip -cd "$archive.gz"; fi |
  awk '
    /^2026-11-25 (22|23):|^2026-11-26 00:/ {
      if ($0 !~ /\[8a-P4c\]\[VTS_XS_(TOUCH|SYM)\]/) next
      lane=session=hour=looks=""
      for (i=1; i<=NF; i++) {
        if ($i ~ /^lane=/) lane=substr($i,6)
        if ($i ~ /^session=/) session=substr($i,9)
        if ($i ~ /^hour=/) hour=substr($i,6)
        if ($i ~ /^looks=/) looks=substr($i,7)
      }
      cut=($1=="2026-11-25" ? "inside" : "after")
      type=($0 ~ /\[VTS_XS_TOUCH\]/ ? "TOUCH" : "SYM")
      count[type,lane,session,hour,cut]+=looks
    }
    END { for (key in count) { looks=count[key]; gsub(SUBSEP," ",key); print key,looks } }
  ' | sort
```

**REVIEWER:** exact two output objects plus extractor claim · what else could give apparent agreement? · the stamp gap could hide opposite boundary effects and the shared per-hour counters cannot validate stamp membership · re-derived from the immutable archive above, isolating the 21Z gain and 23Z loss by lane. The complete sample supports using the reviewed extractor for this class of report, subject to its normal refusal rules. Coltrane's independent Step 8 controlled read is next.

### #1250 midnight END — Steps 8–10 record

**Step 8 PROCEED, 2026-11-26 14:37:31 UTC (Coltrane).** Reviewed exact shared 59bfa6d49cbc83ed2b9988311d200ae04ae8ebcf and approved blob 04adf09391e48ecf6a98f226798d61eada4d7a64. The mirror could read the shared executable. Evidence branch 71e9d9104cc87dfbfaa01372b0f943323ed8d215 was still fetching, so the reviewer independently ran both cuts, re-counted the two boundary movements, verified the extractor blob and checked restart exclusions against the separate stream. Step 7 recorded the decoded archive SHA-256 in its Source coverage evidence above. He reproduced four equal after-hours lane/hour cells for hour cut and a stamp-control deficit of 4,324 shadow and 9,932 VTS looks, with the missing final rollup and added preceding flush demonstrated separately. Same Phase A process, no restart. Dispatch 1575519885696442451.

**Step 9 disposition.** The approved reader is the manual report path. The CI selftest is its second repository invocation. The source writer remains the paired xStock VTS instrument and its error stream. The real read covered one midnight and the synthetic cases separately exercised next-day archived data, split/missing or corrupt sources and early reads. The controlled sample supports the reviewed report, with future readers still required to prove their own source coverage.

**Step 10 record.** This amendment carries the architecture parent's doc set. Only the row 8a report repair is being recorded as verified here. The original #1250 xStock level-basis item, the open #961 xStock exit booking dependency, 8c, the approved KD-121 replay sequence and the remaining KD-19 entry increment retain their recorded status. The scoped work has no new observation window. The shared reviewer handback memory was updated through its guarded writer; part 00-legacy.md 46bd1b710352 to d047eaaa65ac, reviewer ledger and retractions unchanged.

Sanitized guarded writer receipt from the completed handback:

```text
WRITTEN part 00-legacy.md (46bd1b710352->d047eaaa65ac) [resolved: explicit]; MEMORY.md 115199c10d5c -> 41b881320630 (69202 -> 69170 B; retractions 0 -> 0; ledger bullets 31 -> 31); size 69170 B; loaded set 139370 B vs ceiling 143856 B (under by 4486 B; row 2.8b)
```

CHANGE-CLASS: architecture

| Tier | Document | Verdict | One line |
|---|---|---|---|
| T1 | BATCH_CATALOG.md | ✅ | Records the verified row 8a report repair under its open parent. |
| T1 | PHASE_HISTORY.md | ✅ | Records the controlled hour-cut result and independent approval. |
| T1 | SPRINT_TO_LIVE_PLAN.md | ✅ | Row 17 links the scoped result and retains the parent order. |
| T1 | PHASE_19_PLAN.md | ✅ | The 3n.q2 row records the scoped report repair. |
| T1 | MEMORY.md + MEMORY_CC_C.md | ✅ | Records the shared rollup rule and the ANALYST return point. |
| T1 | B_PRICE_SIDE_BY_JOB_8A_P4_SCOPE.md | ✅ | Records the report reader residual and its verification. |
| T1 | B_PRICE_SIDE_BY_JOB_8A_P4C_MIDNIGHT_END_PRE_AUDIT.md | ✅ | Appends the exact r5 and controlled-read rulings. |
| T1 | B_PRICE_SIDE_BY_JOB_8A_P3_PROGRESS_REPORT.md | ✅ | Records the amendment disposition in the open parent's Progress Report. |
| T1 | Observation column | N/A | The r5 controlled read is complete and defines no continuing observation window. |
| T1 | CC_A, CC_B, CC_C and CC_INFRA SESSION_TASK_LIST.md | ✅ CC_C / N/A CC_A, CC_B, CC_INFRA | CC_C records row 17's verified report repair on the same working order. |
| T1 | Langston MEMORY.md | ✅ | Updates the parent sprint-gate note; measured loaded set 139,402 to 139,370 bytes with 31 reviewer ledger bullets retained. |
| T2 | SYSTEM_MANUAL.md | ✅ | Describes the VTS hour cut and coverage and refusal rules. |
| T2 | SYSTEM_IMPACT_MAP.md | ✅ | Maps the VTS instrument, rotated inputs, reader and Test Suite. |
| T2 | RUNNING_ISSUES.md | ✅ | Closes only the November 20 row 8a extractor amendment of #1250. |
| T2 | CHANGES_AND_FIXES.md | ✅ | Records the silent rollup loss and the verified report repair. |
| T2 | POST_AUDIT_ROADMAP.md | N/A | The extractor repair keeps its existing row 8a placement. |
| T2 | ADJUSTMENT_FRAMEWORK.md | N/A | The reader changes report attribution, with no parameter or epoch changes. |
| T2 | AUTHORITY_BASELINE.md | N/A | The reader keeps its existing read-only invocation and adds no authority. |
| T2 | STORAGE_POLICY.md | N/A | The extractor reads existing files and changes no storage tier or retention. |
| T2 | MULTI_ASSET_VTS_EXPANSION_PLAN.md | N/A | Reviewed 15-minute recalibration items A–F; the extractor changes no bar, outcome, epoch or threshold. |
| T2 | ASSET_CLASS_ONBOARDING_WORKFLOW.md | N/A | The reader consumes the existing xStock VTS instrument only. |
| T2 | BUILD_METHOD_PLAYBOOK.md | N/A | The repair uses the existing audit, CI and controlled-read gates. |
| T2 | LANGSTON_ARCHITECTURE.md | N/A | The reader changes no reviewer infrastructure or invocation. |
| T2 | CLAUDE.md / CONDUCT.md | N/A | Date attribution and coverage are extractor rules with no crew-rule change. |
| T2 | _archive/CLAUDE_MD_RULE_HISTORY.md | N/A | CLAUDE.md has no change in this patch. |
| T2 | DELETED_COMPONENTS_LOG.md | N/A | Both extractor files remain and the stamp control is retained. |
| T2 | MISTAKE_PATTERNS.md | N/A | No mistake trailer or weekly pattern pass in this repair. |
| T2 | GOVERNANCE_EXCEPTIONS.md | N/A | The read followed the normal control and reviewer gates without an exception. |
| T2 | ALERT_HANDLING_PROTOCOL.md | N/A | No alert behavior or disposition changed in this report repair. |
| T2 | DELIVERY_BOARD_PROTOCOL.md | N/A | The report repair changes no board field, stage definition or ownership. |
| T2 | CLAUDE_CODE_FEATURE_WATCH.md | N/A | The reader repair uses no new Claude Code capability and ran no feature check. |

### #1250 midnight END — Step 11 scoped closeout

**Closeout scope.** November 20 row 8a midnight-END extractor repair. The parent Progress Report stays open.
ANALYST owns the original #1250 xStock level-basis work under sprint row 17. The #961 exit-booking dependency stays
with ANALYST in Bid Trigger Reland, row 2, at Step 6 after the recorded staging gates. The remaining row 17 order
stays full 8c OFF-removal after the Phase A release and deploy gates, then the bounded KD-121 restart replay proof,
then the remaining KD-19 VTS entry increment. The Sprint Plan and ANALYST task-list placements for KD-121 are
recorded at review ref `70eb681cba72a74305393240c0618cd0f14a24dc`; shared Step 10 `101ec2d73` does not contain those
entries. The #677 Dec 16 reminder keeps its separate evidence boundary.

**Pre-registered r5 criterion.** Coltrane approved exact `0e35edf8e01ca53d8194b4db4b82acad9d4c297c` at 12:17:10Z.
Item 4 requires “physical evidence for the complete boundary interval `[END, END + 1h)` before judging silence or
applying restart exclusions”. It also requires “a complete line stamped at/after END+1h from the source that actually
spans or finishes the interval” and states “a positive TOUCH from a non-excluded lane requires that lane's exact
final-hour rollup.” The registered copy contains the exact normal rotation, one-file and refusal conditions.

**Controlled outcome and disposition.** Step 7 read `[2026-11-25T22:00:00Z, 2026-11-26T00:00:00Z)` under Phase A
`5ecd7ee24fb7a741e8e015e0e6a262a464e7d016` with restart 716 unchanged. The decoded predecessor archive SHA-256 was
`ccee3c2368be87108c9e9479d1d89459d4964f88e9909073602aecbdd3917d8b`; the opening successor established boundary
coverage. The hour cut reconciled two UTC hours per lane, four cells total: 23,617 shadow and 52,371 VTS looks.
There was one after-hours session label per lane. The stamp control lost the final flush and admitted the earlier
flush, leaving a net deficit of 4,324 shadow looks and 9,932 VTS looks. Step 7 record `71e9d9104cc87dfbfaa01372b0f943323ed8d215`
records the source identities, both cut summaries and reproduction commands. At 14:37:31Z Coltrane independently reproduced the four cells
and both boundary movements from exact shared extractor `59bfa6d49cbc83ed2b9988311d200ae04ae8ebcf`, executable blob
`04adf09391e48ecf6a98f226798d61eada4d7a64`. He cleared use for the scoped report. The next midnight-ended report
uses the reviewed hour cut when its own source coverage is proved. The stamp cut remains a control.

| Objective | Verdict | Evidence |
|---|---|---|
| Use the correct hour when the flush is logged after midnight | YES | Step 7 table and Step 8 independent recount of four after-hours cells and both timestamp boundary movements. |
| Require proof of source coverage and refuse an unprovable final-hour attribution | YES | r5 amendment, four discriminating mutants in the 8a-P4c Increment 2 Change List and all 52 synthetic assertions at the shared ref, including damaged-archive refusal. Real delayed-rotation source pair in Step 7. |
| Verify the reader before its next midnight-ended use | YES | Coltrane Step 8 PROCEED at 14:37:31Z on exact shared extractor. Exact reviewed blob retained at Step 10. |
| Carry the architecture governance set | YES | The 31-row Step 10 tier ledger immediately above records every verdict including N/A, the System Manual, the System Impact Map and the guarded reviewer-memory receipt. |

**Governance and CI.** The complete governance-files-changed list is the Step 10 tier ledger directly above in this
report, including its N/A dispositions. Shared `101ec2d73c97965ee6ebed320f161b6195d33f3c`, run `45857728978`:
TypeScript Check (baseline gate) success, Test Suite success, Build success, Docker Build success. The manual reader
verified the staging sample without a restart. The board census found one parent Verify card among 210 items and no
separate card for the November 20 amendment. The parent stays in Verify.

**Evidence limits.** Agreement covers the recorded two lane histories in one real after-hours midnight read. Both
streams can agree while an upstream gap affects both, or while balanced omissions or duplicates cancel out. A
coverage check must be repeated for each report window. The real sample exercised delayed rotation with the final
flush in the predecessor. Separate synthetic cases covered early reads, successor gzip and missing or corrupt sources.
Live quote freshness, regular-hours policy and exit booking retain their separate evidence requirements.

**REVIEWER:** exact shared `101ec2d73c97965ee6ebed320f161b6195d33f3c` and scoped closeout claim · could the same
counters agree with an upstream gap or a wrong window, and what remains open? · the stamp cut shares the hourly
comparison and the real sample only covers delayed after-hours rotation · re-derived yes from the distinct clock
cuts, exact archived recount, independent Step 8 review and the task-list placements at the refs named above.

**Step 11 confirmed.** Coltrane confirmed the November 20 report repair at 16:54:50Z on exact candidate
`fc0aaa3e2deb7f148728ef0415570cbbec458879`. He reproduced all 52 synthetic assertions and the damaged-gzip refusal
mutation, and matched the 31-row ledger to shared Step 10. The Step 7 source citation and the branch-specific
KD-121 citation above incorporate his two corrections. The parent retains its Verification card.

### 8c follow-up 1 — Steps 4-5 record (CC-C, 2026-12-02)

Follow-up 1 adds the deciding age and width to the hourly `[8a-P4c][VTS_XS_SYM]` refusal line; it is telemetry only and rides the 8c Phase B deploy. **Step 4:** PROCEED with two conditions, both carried by `936a3fc14` and confirmed by Langston at the graded ref `5e5bc7e1e` (Discord `1577484656217948256`). **Step 5:** CI run `46780851148` on `d3935c422` (which carries `936a3fc14` and `14383cd00`), 4/4 green, verified by Langston at the Actions API (Discord `1577491867535147130`). His Step-6 condition: the 8c Phase B deploy needs a green run at the sha it actually carries, not this one.

**Residual, disposition (5) — no work, withdrawn on this citation.** The exit-lane census at `server/tests/unit/b-price-side-8a-p4c-inc3-guard.test.ts:63` (at `d3935c422`) counts `selectVtsXstockExitBid(trade.symbol,` and requires exactly 2. The two call sites at that ref are `server/services/vts-runner.ts:3984` (`_xsExit`, real lane) and `:4812` (`_sx`, shadow lane), both passing `trade.symbol` first, and the read fence at `:74` covers exactly those two bindings. A call site passing a different first argument would be counted by neither `:63` nor `:74`. No such call site exists at the ref, so nothing is unguarded today. The citation that dissolves it is the two-site set above. The trigger to reopen it is a third exit lane, or either existing site changing its first argument: whoever adds it must widen `:63`'s pattern in the same commit.

### 8c OFF-removal Phase B (+ follow-up 1) — Steps 6-10 record (CC-C, 2026-12-02)

**What it is for.** Active crypto signals are now born on the real sides of the book — entry on the ask, stop and target re-derived onto the bid — with no midpoint fallback; a failed build refuses the signal. Phase B deletes the switch that could turn this off, so it is permanent. Follow-up 1 adds the deciding age and width to the hourly VTS xStock refusal line.

**Step 6.** `dt-deploy dffd30c0e0eb353124ae86500eae5c25c61075d6 --by cc-c` at 11:44:40Z; migration 11:44:56Z; pm2 restart 719. Langston post-hoc deploy confirm Discord `1577652734214279220`.
**Step 7.** Record `Change Lists/B_PRICE_SIDE_BY_JOB_8C_OFF_REMOVAL_STEP7.md` (commit `7655d06bc`): three knob rows unchanged, switch row gone, migration once, running build = deployed head, boot verified the knobs, funnel under the new build (book 252/20/232, ladder 252/245/7), seven refusal warn lines = the funnel's seven, VTS stays unstamped, fu1 fields populated. Staging UI checked in Claude-in-Chrome (Paper Trading and Crypto Filter Diagnostics serve).
**Step 8.** Langston PROCEED, Discord `1577658914516901961`, re-derived at the objects; only the UI row ruled on reported fact (not load-bearing).
**Step 9.** One correction (`be9db0253`): P8-k's "58 lines on 8 symbols" was a wrong-object count; the window holds 476 `maker_not_positive` lines = 266 active-lane on 16 crypto symbols + 210 VTS-lane. No objective failed; no code changed.
**Step 10.** P9 retired the one-time cutover gate (`6e74c4b59`; change list §P9). System Manual and System Impact Map content (`8ae570024`). Ledger below.

**UI limitation, stated.** The Paper Trading page cannot show whether a signal was born `sided` or `mid`; the stamp lives in row metadata only. UI checks prove the pages serve, not the geometry.
**What this does not establish.** A `sided` stamp on a naturally opened crypto row (no active crypto open since deploy — a later re-check, not a gate). The no-side population is not claimed unchanged; the old predicate PASS is never cited for that. The installed `dt-deploy` still differs from the repo until it is hand-installed (sha256 `a3b7dd01…`).

CHANGE-CLASS: sub_batch

| tier | document | verdict | one line |
|---|---|---|---|
| T1 | `BATCH_CATALOG.md` | ✅ | one 8c Phase B line: deployed, switch deleted, gate retired |
| T1 | `PHASE_HISTORY.md` | ✅ | 2026-12-02: active crypto signals born on the real sides, permanently |
| T1 | `SPRINT_TO_LIVE_PLAN.md` | ✅ | row 17 Phase B deployed, Step 8 PROCEED, Step 10 done, next Step 11; row 14a no longer waits on 8c B |
| T1 | `PHASE_19_PLAN.md` | N/A | no row there — not a `P19-*` batch |
| T1 | shared `MEMORY.md` | N/A | it names no 8c state and points per-lane price-side state at the System Manual, which is updated |
| T1 | `MEMORY_CC_C.md` | ✅ | position block to Step 10 done, next Step 11, with the new refs |
| T1 | the batch `SCOPE` | N/A | objectives unchanged; P9 was already scoped |
| T1 | the batch `PRE_AUDIT` | N/A | P9 obligations discharged against it, no content change |
| T1 | completion report | SUSPENDED by the parent's declared-open row (`GOVERNANCE_EXCEPTIONS.md`, `B-PRICE-SIDE-BY-JOB` 2026-11-10T15:17Z) | the checker's completion-report key is a basename glob a progress report cannot satisfy; this section is the record and converts at parent close (corrected per Langston's Step 11 confirm `1577719557991309354`) |
| T1 | `Observation` column | N/A | no observation window; the natural-row stamp is a re-check, not a gate |
| T1 | `CC_C_SESSION_TASK_LIST.md` | ✅ | row 17 records Phase B deployed and Step 10 done |
| T1 | CC-A / CC-B / CC-INFRA task lists | N/A | not mine |
| T1 | Langston's `MEMORY.md` | ✅ | sprint-gate line replaced via `langston-memory-write` (part `00-legacy.md`): switch deleted, gate retired, install owed; loaded set 140,829 → 140,826 B vs ceiling 143,856 |
| T2 | `SYSTEM_MANUAL.md` | ✅ | states the sided arm; the printed net-geometry formula is marked as the `mid` arm only |
| T2 | `SYSTEM_IMPACT_MAP.md` | ✅ | new S30 entry for the active crypto birth level build; S27 funnel entry updated |
| T2 | `RUNNING_ISSUES.md` | ✅ | #1252 and #1253 annotated (homes unchanged) |
| T2 | `CHANGES_AND_FIXES.md` | N/A | no bug or risk opened or closed; a planned retirement |
| T2 | `POST_AUDIT_ROADMAP.md` | N/A | no phase-level change |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | N/A | it never listed the switch (grep at HEAD: 0); the three knobs are unchanged |
| T2 | `AUTHORITY_BASELINE.md` | N/A | no constitutional change |
| T2 | `STORAGE_POLICY.md` | N/A | no table or retention change |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | N/A | VTS behaviour unchanged |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | N/A | no onboarding learning |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | N/A | method unchanged |
| T2 | `LANGSTON_ARCHITECTURE.md` | N/A | reviewer build unchanged |
| T2 | `CLAUDE.md` / `CONDUCT.md` | N/A | no stable rule changed |
| T2 | `_archive/CLAUDE_MD_RULE_HISTORY.md` | N/A | no `CLAUDE.md` change |
| T2 | `DELETED_COMPONENTS_LOG.md` | ✅ | gate block, verifier and census logged with blast radius and archive paths (`6e74c4b59`) |
| T2 | `MISTAKE_PATTERNS.md` | N/A | no `MISTAKE:` trailer this step (the P8-k correction was recorded at Step 9) |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | ✅ carried | no new row; the parent's declared-open row (2026-11-10T15:17Z) is what suspends this close's completion-report cell (corrected per Langston's Step 11 confirm `1577719557991309354`) |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | N/A | process unchanged |
| T2 | `DELIVERY_BOARD_PROTOCOL.md` | N/A | board unchanged |
| T2 | `CLAUDE_CODE_FEATURE_WATCH.md` | N/A | not this batch |
| — | `ACTIVE_PATH_FLOW.md` (mine) | N/A | it maps the feed and exit hops, which this batch did not change; it has no birth-level section |
| — | change list | ✅ | P9 section: removed pieces, census with control, install sha |

### 8c OFF-removal Phase B (+ follow-up 1) — Step 11 completion record (CC-C, 2026-12-02)

**Open items, stated first.**
1. **The `sided` stamp on a naturally opened crypto row is still not exercised.** Re-read 15:59:40Z: active and closed rows opened at or after 11:45:10Z are 8 open + 12 closed, all `xstock_spot`, zero `crypto_spot`. Control that the stamp is readable on real rows: 103 closed `crypto_spot` rows carry `sided` (latest opened 01:26:57Z, before this deploy). Owner CC-C. Closing condition: the first crypto active open after `dffd30c0e` reads `sided`. Failure condition: it reads `mid` or carries no stamp, which reopens this sub-batch at Step 9. Home: the parent's close checklist (row 17); a re-check, not a gate on this close. **Carrier: scheduled alert `db22b96b-d7e1-495b-94ec-2ffaa4e98ca2`** (owner CC-C, dedupe key `b8c-phase-b-natural-crypto-sided`, first fire 2026-12-03T12:00Z): it carries the union read (`active_open_positions` and `closed_trades`, `crypto_spot`, `opened_at >= 2026-12-02T11:44:40Z`, `metadata->>'levelGeometry'`) and, while no crypto open exists, rolls forward +24 h ADD-FIRST: the next row is added under a dated key (`b8c-phase-b-natural-crypto-sided-<YYYYMMDD>`; the same key would be refused while this row is unresolved) and only then is the current row resolved, and only if the add exited success AND a read-back finds the new dated row `scheduled` (a same-date retry is refused by the dedupe check; a refused add must never be followed by the resolve). The standing row `db22b96b` still carries the UNDATED key; the dated form starts at its first roll, when the first dated row will briefly coexist with it (Langston, Discord `1577722951749607456`). A missed or failed roll leaves the current row active, and the per-turn due-alert read lists it to CC-C every turn until handled; the parent's close checklist (row 17) is the second backstop (Langston flag, Discord `1577721261243764939`, the `#1074` hand-chain shape). Re-read 16:16Z before arming: 8 open + 14 closed after the deploy, all `xstock_spot`; control: 3 `crypto_spot` closed rows opened since 2026-12-01 read `sided`.
2. **The fossil allowlist names a file that does not exist.** `server/tests/unit/b8c-off-removal.test.ts:34` lists `Batch Completion/B_PRICE_SIDE_BY_JOB_8C_OFF_REMOVAL_COMPLETION_REPORT.md`. This sub-batch's completion record is this section of the parent's progress report, so that path is never created here, and the allowlist's positive control (`:48`) only checks listed paths that exist, so the line is unexercised. Langston's P9 condition: when the parent's progress report converts, either a file carrying the literal backs that line, or the line is dropped. Disposition (2): added to the parent's conversion step.
3. **Entry admissibility on a symbol whose book never permits an exit check** (follow-up 2, VIA/USD). Disposition (2) stands: decided under KD-19's entry-open question, not here.

**Objectives (scope `Scope Files/B_PRICE_SIDE_BY_JOB_8C_OFF_REMOVAL_SCOPE.md` §1).**

| # | objective | verdict | evidence |
|---|---|---|---|
| OBJ-1 | crypto birth is always sided | YES | code at the ref, `crypto-birth-levels.ts:126-127`, `:194-195`, `levelGeometryStampOf` `:39-43` (Step 7 P8-j); live funnel under the new build: book 252/20/232, ladder 252/245/7, the 7 refusals = 7 warn lines (P8-g/h/i). Natural-row stamp: open item 1 |
| OBJ-2 | midpoint removed as an active-crypto choice, kept where truthful | YES | Phase A `5ecd7ee24` (Coltrane PROCEED 2026-11-25 10:19:14Z); VTS stays unstamped across the deploy, crypto 14 / xStock 8 `<none>` after vs 11 / 172 before (Step 7 §12 control) |
| OBJ-3 | retire the switch row without an unsafe gap | YES | row count 0, the three knob rows unchanged in value and provenance (P8-a/b); migration recorded once (P8-c); code-first order enforced by the locked gate in the deployer that ran it; Langston Step 8 PROCEED `1577658914516901961` |
| OBJ-4 | birth-stamp and hop safety | YES | Phase A/B focused tests 58/58 and 111/111 covering birth → HYBRID → RTB → open; open refusal for an absent or malformed crypto stamp kept (change list "Proof and execution sequence") |
| OBJ-5 | remove the switch machinery completely and recoverably | YES | switch fragment archived and logged (`DELETED_COMPONENTS_LOG.md`, Phase A); the one-time cutover gate, its verifier and census retired and archived in P9 `6e74c4b59`; fossil test rejects any occurrence outside the allowlist, with the SIM added at `9b91036fe` and the slot-check directory rule carried (rebase checklist item done, `isSlotCheckRecord` present at HEAD). Open item 2 is the one unexercised allowlist line |
| OBJ-6 | deploy and prove without a new observation hold | YES | `dt-deploy dffd30c0e … --by cc-c` 11:44:40Z, restart 719, running build = deployed head (P8-d); no new grade created; nothing called PASS from an empty natural population (open item 1 stated as unexercised) |

**Follow-up 1 (telemetry on the VTS xStock refusal line):** YES. Step 4 PROCEED (`1577484656217948256`), deployed with Phase B, fields populated and consistent with the counts (Step 7 fu1).

**P9 (cutover gate retired) — review, CI and install.**
- Step 4: Langston SENT BACK round 1 (`1577701557825310825`: SIM missing from the allowlist, plus a wording fix); round 2 PROCEED at READY_REF `76f80739b` (`1577715217041989703`), re-derived at the ref.
- CI on `76f80739b`: run `46915096778`, TypeScript Check, Test Suite, Build and Docker Build all success. The two reds before it were mine and fixed at `9b91036fe` (fossil allowlist) and `3bbfcde27` (database-map registers: the deployer no longer names the governed reader; the test harness does, as a tripwire fixture).
- Install (`#1004`, the deployer does not install itself): `/usr/local/bin/dt-deploy` replaced from the blob at `76f80739b`; read back sha256 `a3b7dd0108a412803aaf6c691c4fb9d688031c69ec00441ede21febd1e5125d9`, 0755 root:root, 28,740 B, `bash -n` clean, `B8C_` lines 0 (control: the previous copy, kept at `/root/dt-deploy.pre-p9.1309425d2`, has 10). Row `76f80739b40ff6dfe0677552c28b182cfeca7a81 scripts/dt-deploy.sh` appended to `/var/lib/dt-install-drift/installed.sha`. Crew told (`1577715709918711952`), including that deploys no longer print an 8c line.

**CI for the deployed ref.** `dffd30c0e` (Phase B + fu1): run `46850759122` on branch `migration/b-price-side-8c-phase-b-fu1-claude`, conclusion success, all four jobs (read from the Actions API 2026-12-02 ~16:05Z). This is the green run at the deployed sha that Langston's Step-6 condition required.

**Governance files changed** — copied from the Step 10 ledger above, unchanged: `BATCH_CATALOG.md`, `PHASE_HISTORY.md`, `SPRINT_TO_LIVE_PLAN.md` (row 17, row 14a), `MEMORY_CC_C.md`, this progress report, `CC_C_SESSION_TASK_LIST.md` (row 17), Langston's `MEMORY.md` (part `00-legacy.md`), `SYSTEM_MANUAL.md`, `SYSTEM_IMPACT_MAP.md`, `RUNNING_ISSUES.md` (#1252, #1253), `DELETED_COMPONENTS_LOG.md`, and the change list. N/A, with the reasons in the ledger: `PHASE_19_PLAN.md`, shared `MEMORY.md`, the scope, the pre-audit, the Observation column, the other sessions' task lists, `CHANGES_AND_FIXES.md`, `POST_AUDIT_ROADMAP.md`, `ADJUSTMENT_FRAMEWORK.md`, `AUTHORITY_BASELINE.md`, `STORAGE_POLICY.md`, `MULTI_ASSET_VTS_EXPANSION_PLAN.md`, `ASSET_CLASS_ONBOARDING_WORKFLOW.md`, `BUILD_METHOD_PLAYBOOK.md`, `LANGSTON_ARCHITECTURE.md`, `CLAUDE.md`, `CONDUCT.md`, `_archive/CLAUDE_MD_RULE_HISTORY.md`, `MISTAKE_PATTERNS.md`, `ALERT_HANDLING_PROTOCOL.md`, `DELIVERY_BOARD_PROTOCOL.md`, `CLAUDE_CODE_FEATURE_WATCH.md`, `ACTIVE_PATH_FLOW.md`. Carried, not edited: `GOVERNANCE_EXCEPTIONS.md` (the parent's declared-open row suspends the completion-report cell). Added at Step 11: this section. Corrected at Step 11 per Langston's confirm: the completion-report and `GOVERNANCE_EXCEPTIONS.md` ledger cells, which this list had copied as ✅ and N/A. The install changed staging state only, no governance document.

**New findings.** None owed.

**Honest residual.** This sub-batch does not establish a `sided` stamp on a real crypto open (open item 1), and does not claim the no-side population unchanged; the old predicate PASS is not evidence for that. The boot check is now the only guard against a missing or unparseable knob row; there is no deploy-time check of the three rows any more, by design.

**Owed at the parent's conversion (Langston, non-blocking):** the S30 System Impact Map entry should put the line's text beside each line number it cites, and should reconcile "xStock active stamps `mid`" with xStock rows carrying no `levelGeometry` key.

**Close.** ✅ **CLOSED 2026-12-02 — Langston's Step 11 confirm, Discord `1577719557991309354`**, with the two ledger corrections above and the carrier for open item 1. Before the confirm: pending. The parent `B-PRICE-SIDE-BY-JOB` stays open (KD-19 entry leg, #1250, the KD-121 replay), and its progress report converts at parent close.
