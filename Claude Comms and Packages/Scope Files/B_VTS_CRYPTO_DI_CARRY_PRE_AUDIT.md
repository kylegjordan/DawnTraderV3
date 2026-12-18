# B-VTS-CRYPTO-DI-CARRY — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture
Row 99a · issue #1273 · owner CC-B (NEW Claude) · KD-240 (Kyle via PM: slot it in wherever best).
Scope: `B_VTS_CRYPTO_DI_CARRY_SCOPE.md` at `e83bc1c4f`. Langston scope PROCEED with amendments A1-A8: Discord msg `1581830216999772363`.
All `path:line` below are at `origin/migration/aws-supabase` `996a226b1` unless a ref is named. The four code files this batch touches are byte-identical between `cbf6e44be` and `996a226b1` (`git diff --stat` empty).
Skills loaded: `workflow-02-audit-and-plan`, `edge-finding-method` (EDGE_FINDING_METHOD r4, KD-184/224).

---

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED (scope) | NOW | REASON |
|---|---|---|---|
| 1 | OBJ-4 does NOT use `kernelDiProvenance` | OBJ-4 reads `kernelDiProvenance` (`measured` / `defaulted`) | A1: row 103's stamp (`43135352f`) is an ancestor of every deployable sha; it separates "carried" from "defaulted" on one row, which a null `realDiAtOpen` cannot. |
| 2 | Population 202,082 crypto VTS rows | Decision population = `vts_open_trades` crypto_spot rows carrying `netEvAtOpen`: Langston 9,424; my re-read 9,425 (7,430 main + 1,995 maker twin, opened ≥ 2026-07-13) | A4: the other ~192,659 rows never carried a kernel decision (0 `netEvAtOpen`, 0 `predictedPwinAtOpen`). The +1 is read under a date filter Langston did not apply; Step 7 re-reads both ways. |
| 3 | Step-7 window 24 h before/after | Count-based: the first 20 post-deploy non-strong-trend kernel opens | A5: last ten days' non-strong-trend kernel opens 24, 15, 24, 19, 4, 10, 7, 6, 5, 3 — a 24 h read could hold 3 rows. |
| 4 | Prediction clause "DI<40 → pWin<0.60" scored live | Stated as an entailment and tested in a unit test (P4b) | A3: it follows from the kernel formula once the carry works; it is not a measurement. |
| 5 | Prediction leg: `net_ev_rejected` share before/after | DROPPED | A2: 11 undeployed commits touch `vts-runner.ts` between `bf656884c` and the ref (§2.6), three of them on the VTS decision path. A before/after share across that deploy cannot be attributed to this fix. |
| 6 | OBJ-2 "or a Step-2 reason" branch | Cold-start fix is `di: p.di`, no branch | A6: the cold-start loop already holds `ActiveFilteredPair`, whose `di` is declared at `active-filter-pool.ts:52`. |
| 7 | OBJ-6 corrects two System Manual sentences | Corrects ONE (the carry sentence) | A7: the honest-absent sentence becomes true when row 103's stamp deploys in the same deploy. |
| 8 | OBJ-5 "bump or IMPACT NAMED" | Bump crypto_spot/vts 8 → 9, with its own ledger row | A8 settled in §2.9: the ledger table does not exist on staging yet; this migration runs after fence-a in the same pass. |
| 9 | Paper control "90.2% of 1,097,063" (earlier "94.3% of 122,643") | 88.75% of 184,710 | Re-measured on a named population: `rtb_shadow_pairings` crypto_spot, non-null DI (163,931 below 40). |
| 10 | Window start = `3aab09d99` commit date | Start after `3aab09d99`'s deploy | Langston footnote: two proxy rows at 2026-07-13 16:01:15Z (value 14.116…) predate the deploy. |
| 11 | Positive control: xStock `kernelDiInputAtOpen` on 7,569 rows | 23,184 numeric rows, 23,180 not 50, 2,247 distinct values | Re-read 2026-12-14 on the same table; the old figure was stale, and key presence alone does not show the read returns real values. |
| 12 | P2 carries `di` only | P2 carries `di` plus `dbsScore`/`dbsCategory`/`dbsSlope` | §2.10: the cold-start push also drops the DBS fields the B63 hard contract requires; folded (disposition 1). |
| 13 | PASS = a `measured` row whose `realDiAtOpen` equals `kernelDiInputAtOpen` | PASS = a `measured` row with finite `realDiAtOpen` in [0,100] excluding 0 and 50, with the non-null population varying | Both fields come from one variable. A9 excludes 50 because it can be the short-history sentinel. |
| 14 | The Step 7 count of epoch-9 crypto kernel rows without `kernelDiProvenance` covers the migration-to-restart gap. | Keep that count and the scored first-20 post-restart rule. For the gap itself, pin the serving writer, schema and UTC migration/restart bounds, then count interval rows by persisted epoch and provenance, including epoch `0` where supported. | The legacy INSERT at `bf656884c` omits `calibration_epoch`. With Fence A's `DEFAULT 0`, a successful legacy write can persist as epoch `0` and fall outside the epoch-9 count. See §2.9 and its audit addendum, confirmed by Coltrane on 2026-12-17 at 23:20:09 UTC at `4b5ff63df`. |

---

## 1. THE SIX SOURCES — WHICH WERE READ

| # | source | read? | what it gave |
|---|---|---|---|
| 1 | Code at the ref | YES | `vts-runner.ts` :907, :1146-1147, :1200-1212, :1648, :2178, :2219-2224, :2572-2573, :2697-2702, :3298-3385, :5290-5309, :5530-5556, :5632, :5591, :5632-5639, :5853-5859, :6107, :6428-6432, :6447-6497, :6554, :6665; `server/core/boot_orchestrator.ts` :110/:126; `server/routes/vts.ts` :543, :658; `m5d-validation-service.ts:139`; `vts-service.ts` :241-247; `net-expectancy-kernel.ts` :73-116; `fx5-scanner.ts` :268-283, :925, :1199, :1583-1607, :1621-1666, :1258-1298, :1333-1375, :1852, :1886-1894; `active-filter-pool.ts` :52, :353, :388, :488, :509, :739-752; `b-outcome-corpus-capture-p3.test.ts` :180-195; staging `module_constants` (kernel knobs); `input-provenance.ts` :28-36; `signal-orchestrator.ts` :1240; `vts-trade-persistence.ts` :185, :509 |
| 2 | Logs + database | YES | staging `dt-sql` reads (§2.4, §2.7, §2.9); PM2 log: `HANDOFF` 330 lines, `COLD_START` 0 |
| 3 | System Impact Map | YES | :109 (VTS honest-capture fields), :2404 (claims DI de-proxied "BOTH lanes" — false for crypto VTS), :3949 (mode tag stamped post-`getIdealPoolPairs()`). **No entry for `getIdealPoolPairs` or the DI carry hop — a gap (P6).** |
| 4 | System Manual | YES | :246, :303-330 (kernel formula, B63 path-aware pWin), :1128-1137 (DI provenance — carry sentence false), :2852-2866 (`ScanBatchPair` interface lists neither `di` nor the DBS fields — silent; P6), :6492 (cycle flow names `getIdealPoolPairs()`) |
| 5 | Batch reports + ledger | YES | `RUNNING_ISSUES` #1273 (header :12034; the scope cited :12031), #500, #498, #206, #399; `BATCH_CATALOG` P19-B8.5b; B-OUTCOME-CORPUS-CAPTURE pre-audit (row 103 P3 stamp); B-EPOCH-PARITY-FENCE pre-audit :231 (P7.2 basis rule). No prior decision that VTS crypto should run on DI 50 — the opposite: #500 ruled the proxy deleted and real DI carried. The break is not a ratified decision (§9.5(b-ii) survives). |
| 6 | `bridge/canonical/` | YES | No coverage of the VTS DI hand-off. Recorded as a finding (Langston footnote); not folded. |

---

## 2. AUDIT

### 2.1 Provenance — what the carry was built to do
Introducing commit `3aab09d99` (Mon Jul 13 19:04:22 2026 +0200), subject verbatim:
> "P19-B8.5b Step-3: pre-flip capture + gate-feed — 6 decision-time scalars + settled-window hash on signal_eval_provenance (#206), real-DI carry + proxy-bridge DELETE both lanes (#500), RTB refresh sourcePool feed (#498)"

OBJ-2 line from its body, verbatim:
> "crypto DI carried ScanBatchPair->vts-runner kernel; predictiveConfidence x100 proxy deleted; realDiAtOpen/kernelDiInputAtOpen honest capture."

Langston's Step-4 PROCEED was on packet `55033d8f4`. The commit added `di` to the scanner pair type (`fx5-scanner.ts:276-282`, comment quoted in §2.3) and the reader at `vts-runner.ts:6107`, but not the middle hop: `getIdealPoolPairs()` (origin `30ca69712`, 2026-01-12) rebuilds each pair field by field and never copied `di`. **Disposition 3 — disconnected, should be RECONNECTED.** Intent is established from the commit, not inferred.

### 2.2 Entry points (enumerated first)
`node scripts/crew-tooling/census.mjs --symbol getIdealPoolPairs --file server/services/vts-runner.ts`: 1 type-aware use in 1 file; two entry points touch it (the census also lists `server/index.ts:990` as a reach; that line imports `rehydrateOpenVtsTrades`, not this function — a census artifact, not an entry point) — `[setInterval] vts-runner.ts:6481` (the autonomous loop) and `[start] vts-runner.ts:6554` (`vtsService.start()` inside `initVTSRunner` — read at `vts-service.ts:241-247`, it only sets `isRunning` and logs; it does NOT start the simulation, so the census's "entry point" here is a false lead). **Exactly one caller, `:5632`, inside exactly one cycle function, `runPhase10SimulationCycle` (:5591).** That function runs from two sites inside `startAutonomousSimulation` (:6447): the first cycle at `:6473` and the interval at `:6481`/`:6497`, which skips a tick while `vtsCycleInFlight` (:369, :6491) is set. `startAutonomousSimulation` has **four call sites, six triggers** (repo-wide `git grep`, tests excluded): `server/core/boot_orchestrator.ts:110` (gated on passive learning), `:126` (the catch-block fallback — it is NOT gated on passive and can fire while active trading is on), `POST /run-passive` (`server/routes/vts.ts:543`), and `startM5CValidationSession` (`vts-runner.ts:6665`), which is itself called from `server/routes/vts.ts:658` and `server/services/m5d-validation-service.ts:139`. **Which trigger started the crypto VTS during paper-active trading is NOT established here;** it does not bear on the carry, which is the same on every trigger. Its `isAutonomousRunning` guard is set only after the first cycle (Fix 16B), so two near-simultaneous triggers could run two first cycles. **Mutual-exclusion check for this change: not needed** — `getIdealPoolPairs` reads the scan batch (or the active pool) and returns a fresh array. Its scan-batch branch writes nothing; its cold-start branch calls `getActivePool('paper')`, which first runs `removeExpiredEntries` (`active-filter-pool.ts:509`/`:511`, body :167-186) — it deletes only entries whose `expiresAt` has passed and is synchronous (no `await` inside), so two prunes cannot interleave and reach the same end state. Neither branch writes anything the carry reads back, so concurrent first cycles cannot interfere with it. The concurrency itself predates this batch and is unchanged by it.
Census "cannot see" lines, quoted: raw SQL strings; string-keyed access; computed `import()`/`require()`; JavaScript and shell/Python/systemd files; TypeScript outside both tsconfig includes; routes reached by HTTP string; host cron/systemd not in the repo; entry points not using `.start`/`setInterval`/`cron.*` (setTimeout chains, event listeners, queue consumers). **Added by hand: the census does not state that `scripts/` is outside both programs; `git grep getIdealPoolPairs` over `scripts/` at the ref returns nothing.**

### 2.3 The carry chain, hop by hop (census at each hop)
| hop | site | writes | reads | finding |
|---|---|---|---|---|
| scanner computes DI | `fx5-scanner.ts` IMF classify | `s.DI` | filter locals | carried |
| scanner batch | `:1893` `di: s.DI` inside `updateCurrentBatch` (:1852) | `currentBatch` | `getCurrentScanBatch` | carried raw — the `?? 0` (:1264, :1295) and `?? 50` (:1337, :1373) defaults are local filter variables and never reach the batch |
| pair type | `:281` `di?: number` | — | — | declared, comment: "undefined = honest-absent (kernel applies its documented default) — NEVER proxy-fabricated" |
| **VTS hand-off** | `vts-runner.ts:3300` return type, `:3338-3348` push | `validPairs` | `:5632` | **DROPPED: return type has no `di`; push copies sourcePool + DBS fields + atr, not `di`** |
| **cold start** | `:3363-3377` | `validPairs` from `getActivePool('paper')` (`active-filter-pool.ts:509`) | `:5632` | **DROPPED: pushes `{symbol, pool, sourcePool:'quant-trend'}` only.** Source has it: `ActiveFilteredPair.di?: number` (`active-filter-pool.ts:52`, "routing-time survivor snapshot") |
| consumer | `:6107` `(pair as any).di` → `:1648` `propagatedDi` | — | — | reads a field nobody wrote ⇒ always `undefined` |
| kernel input | `:2178` `const DI = propagatedDi` → `:2219/:2224` `decideMakerTaker(…diPWinFactor…)` | — | — | `DI` undefined ⇒ kernel default 50 |
| capture | `:2572-2573` `stampInput(DI, KERNEL_DEFAULT_DI)`, `:2697` `realDiAtOpen`, `:2702` `kernelDiProvenance` | open-trade context | Step 7 | at the ref this stamps `defaulted` on every crypto kernel open |
| not a second crypto writer | `:5286-5310` `registerOpenVtsTrade` (:5241) stamps from `input.kernelDiInputAtOpen` / `input.realDiAtOpen` | open-trade context | — | **this is the xStock path**: its only caller is `eval-cycle.ts:1393`, which passes the xStock lane's own DI. Crypto has ONE stamp site, :2572 and :2697-2702 (realDiAtOpen census at the ref, tests excluded: eval-cycle :1234; vts-runner :891/:900 type+comment, :2697, :3591 close/record copy, :5230, :5305 — no other crypto writer) |

Mirror pattern: DBS rides the same hand-off with a hard contract, `:5853-5859`.
**Upstream reach (not measured):** the scanner declares and passes DI — survivors carry the IMF-computed `DI` (`fx5-scanner.ts:1118`, :1228 for pattern-only pairs; :1424 on the pattern pool), `updateCurrentBatch`'s input type declares `DI?: number` and maps `di: s.DI` (:1893). Every entry in `taggedVtsSurvivors` (`fx5-scanner.ts:1621-1666`, including the VTS-relaxed fallback at :1659-1666) is a `{ ...s, sourcePool }` spread over `vtsFilteredSurvivors` (:1607) = `vtsQuantSurvivors` (:1583, spread over `familyQualifiedUnion`) + `patternOnlyImfSurvivors` (:1591, spread over `patternPoolSurvivors`), so each carries whatever `DI` its source object had. Whether every survivor reaching `:1687` carries a non-undefined `DI` at runtime is NOT measured here; the Step-7 rule (at least one `measured` among 20) is what settles it, and the `defaulted` share by `sourcePool` reports the gap.
**Stand-in left alone:** `:2690` `diAtOpen: 50` with `diAtOpenProvenance: 'defaulted'` is the trailing-engine stand-in, a separate field from `kernelDiProvenance`. It stays `defaulted` after the fix; `b-outcome-corpus-capture-p3.test.ts:180-195` pins it and the capture lines above.
**Strong trend:** the kernel ignores DI on `quant-strong_trend` but `kernelDiProvenance` is still stamped from DI presence there. The Step-7 population excludes strong trend (§2.12).

### 2.4 Writer census — who writes a crypto VTS open row (A4)
`insertOpenTrade` (`vts-trade-persistence.ts:185`) is the single INSERT. Callers at the ref:
| caller | lane | kernel decision? | carries DI after fix? |
|---|---|---|---|
| `vts-runner.ts:1208` shadow open | mirrors an active-pipeline decision | no (`stampInput(…, 50)`; 0 `netEvAtOpen`) | not applicable — disposition 5, see §2.10 |
| `:2738` main crypto open | crypto VTS | yes | YES (P1-P3) |
| `:5397` `registerOpenVtsTrade` from `xstock_spot/eval-cycle.ts:1393` | xStock VTS | yes, own lane DI (`laneRealDi`) | out of scope — xStock positive control |
| `:5551` maker twin | crypto VTS | inherits | YES — the twin spreads `...chosenTrade` (`:5540-5546`), so it inherits the parent's `realDiAtOpen`/`kernelDiProvenance` |
| `vts-trade-persistence.ts:509` bootstrap | reload of open rows | no new decision | not applicable |

Staging, `vts_open_trades` crypto_spot, `opened_at ≥ 2026-07-13`, grouped by key presence:
| `netEvAtOpen` key | shadow / twin | `realDiAtOpen` key | rows | dates |
|---|---|---|---|---|
| absent | — | absent | 12 | |
| absent | shadow | absent | 192,647 | |
| present | — | present | 7,430 | 07-13 16:01 → 12-14 02:43 |
| present | twin | present | 1,995 | 07-13 19:03 → 10-15 16:14 |
Key-present 9,425; non-null `realDiAtOpen` among them 0 (Langston, 9,424/0). Of those, 2 rows (2026-07-13 16:01) also carry `kernelDiInputAtOpen` as a number; the other 9,424 key-present rows (latest 12-14 03:12) carry `realDiAtOpen` as JSON null and no `kernelDiInputAtOpen` key.
**Positive control for the instrument (Dec 14 early read with latest xStock row at 03:23 UTC):** xStock `vts_open_trades` rows with `kernelDiInputAtOpen` as a number: **23,184** (07-13 → 12-14 03:23), of which **4 are exactly 50** (one value) and **23,180 are not, across 2,247 distinct values after rounding to two decimal places** (latest three 54.81, 57.29, 50.47). The same `dt-sql` read over the same table and JSON path returns real, varying DI values where they are written — so a crypto zero is the writer, not the read. ⚠️ **xStock `realDiAtOpen` cannot be the control:** at the serving sha `bf656884c` `eval-cycle.ts:1229` hard-codes `realDiAtOpen: null` (comment: the FX5 pool is crypto-only); the ref writes `laneRealDi` (`:1234`, row 103's code), so that key carries values only once a sha containing row 103 serves. `kernelDiProvenance` exists on 0 staging rows today (row 103 P3 undeployed); 99a's sha contains row 103's capture by construction, so the Step-7 population key appears with the same deploy.

**Step 2 review read:** Langston’s 2026-12-14 12:04 UTC ruling (`1582005309927596084`) reports 0 non-null `realDiAtOpen` among 9,440 crypto kernel rows and 4 exact-50 values among 23,212 xStock numeric control rows. He also reported 18,382 distinct raw values for the control behind the two-decimal count. These are historical reads with different times.

### 2.5 The kernel — what the fix can and cannot do
`net-expectancy-kernel.ts:79-80` `KERNEL_DEFAULT_DI = 50`; :110-116: strong-trend `pWin = clamp(minPWin + |dbs|/2)`, otherwise `pWin = clamp(minPWin + DI/diPWinFactor)`. Floor, ceiling and factor are DB knobs passed at `vts-runner.ts:2222-2224`; staging `module_constants` at `*/*/*/*` (read 2026-12-14, all `updated_at` 2026-05-05): `directional_integrity.di_pwin_factor` = 200, `expectancy_kernel.pwin_floor` = 0.40, `expectancy_kernel.pwin_ceiling` = 0.60. **DI 50 already clamps to the ceiling 0.60, so the carry can only LOWER pWin (any DI < 40), never raise it.** No threshold or constant changes. Across the deploy gap the kernel differs by one behavioural line, `DI = 50` → `DI = KERNEL_DEFAULT_DI` (value 50): arithmetically identical (Langston A2, measured).
DI is ignored on `quant-strong_trend` — 6,992 of 9,424 (74%). The fix reaches the other 2,432: pattern 1,084 · quant-reversal 820 · quant-trend 523 · quant-oscillator 5.

### 2.6 What else moves on the VTS decision path in the same deploy (A2)
11 commits touch `vts-runner.ts` between `bf656884c` (serving) and the ref:
| commits | content | on the decision path? |
|---|---|---|
| `43135352f`, `ee641ca41`, `ecd3f720c`, `71264767e`, `a85026321`, `4df40d4ec` | provenance stamps, telemetry, epoch stamp, comments, xStock exits | no |
| `2dbc2b568` | recorder | no |
| `485bbfb8b` | import only | no |
| `2e01fd0e7` (P9), `c5140ed6a` (P8 regime-phase age), `d3935c422` (P6b price cache keyed by asset class + symbol) | VTS replay / identity | **yes — confounders** |
⇒ the net-EV-rejected share leg is dropped; verification is a within-epoch positive control (§3).

### 2.7 Paper parity and the size of the effect
Paper reads the real DI at `signal-orchestrator.ts:1240` (`DI: fx5Data?.di ?? undefined`). `rtb_shadow_pairings` crypto_spot: non-null DI 184,710, of which below 40: 163,931 (88.75%). Pattern rows with null DI: 6,076 of 107,814 (5.6%) — a proxy for how often a pattern pair reaches the hand-off without DI (A5 cold-cache reach, `active-filter-pool.ts:747-750`). **Not the same population as VTS pattern opens; Step 7 measures the VTS reach directly as the `defaulted` share by `sourcePool`.**
Counterfactual bound over the 2,432 historical non-strong-trend kernel opens, re-run through the kernel at a uniform DI: DI 30 refuses 521, DI 15 refuses 1,139, DI 0 refuses 1,519. So the fix is expected to cut crypto VTS non-strong-trend opens materially. That is the intended effect: today VTS takes trades paper would refuse.

### 2.8 Bands, DI scale and #399
DI is 0-100, price-only (`calculateDirectionalIntegrity`). No new band, threshold or cut-off is introduced. #399 (DI threshold history) is read and unaffected: the IMF DI gates sit in the scanner, upstream of this hop.

### 2.9 Calibration epoch and ledger (A8)
Staging `module_constants`, `module_name='calibration_epoch'`, `constant_name='vts'`: `*` = 3 (b47-chunkA, 2026-06-09); **crypto_spot = 8** (b-price-side-kd19, 2026-11-07 15:14:58Z); xstock_spot = 11 (b-price-side-1250).
`calibration_epoch_boundaries` **does not exist on staging** — the read errors "relation does not exist", consistent with fence-a (`2026-12-07-b-epoch-parity-fence-a.sql`, code `ecd3f720c`) being in the held, undeployed set. Its hard-coded back-fill carries crypto_spot/vts events 10 (create-derived, B-5 Obj-15a), 11 (F-G-2 OBJ-5c), 17 (8a-P3), 22 (8a-P4c inc3), 25 (KD-19, to 8). So at deploy the ledger's latest crypto_spot/vts `to_epoch` is 8 and this batch's bump is **8 → 9, kind `bump`, kd207_verdict `class-local`.**
Ordering: MANIFEST order is strict; fence-a, then `2026-12-13-b-epoch-ledger-basis-check.sql`, then this migration, all in one `db-migrate` pass at the same deploy. Of the held migrations after fence-a, only basis-check mentions the epoch (11 hits, ledger mechanics only, no epoch write); a2-shadow-source, open-refusal-enum, open-refusal-durable-row, r2doubleprime, open-trade-wait, correlation-skip, stale-book-depth-refusal and outcome-corpus-capture-ledger have 0 hits.
**What opens in between:** `dt-deploy` runs build → `db:migrate` → `pm2 restart` (`scripts/dt-deploy.sh:40`, restart at :542). So for the seconds between the migration committing and the restart, the OLD code (`bf656884c`, no DI carry, no `kernelDiProvenance` stamp) still serves, and a crypto VTS open in that gap could be stamped epoch 9 with the old behaviour. At the measured rate (3-24 non-strong-trend kernel opens a day) that is unlikely but not impossible, so the gap is made separable rather than assumed empty: such a row lacks the `kernelDiProvenance` key, which the new code always writes. **The Step-7 population therefore requires `context ? 'kernelDiProvenance'`** (§2.12), and Step 7 reports the count of epoch-9 crypto kernel rows without it (expected 0). Before that, opens carry epoch 8 and the old behaviour; after the restart, epoch 9 and the carry. The epoch separates the populations, which is why a bump (not IMPACT NAMED) is right: the fix changes which signals open.
Basis (B_EPOCH_PARITY_FENCE_PRE_AUDIT.md:231, P7.2): `db-migrate` sets `dawntrader.deploy_sha` from `dist/BUILD_SHA` (`scripts/db-migrate-session.ts`); basis `runner` when set, `runner-unstamped` when not. Boot check `server/startup/calibration-epoch-ledger-check.ts`: per cell the chain starts at a creation, each `from` equals the previous `to`, the last `to` equals the live value, duplicates are flagged; a break logs and raises one warning alert and does not refuse boot.

### 2.10 Out-of-scope findings — dispositions (§9.4)
- **Shadow writer stamps DI 50 (`:1208`).** Shadow rows carry no kernel decision (0 `netEvAtOpen`). Its `diAtOpenProvenance` comes from `stampInput(input.diAtQueue, 50)` (`:1147`, written :1179/:1182): `defaulted` when `diAtQueue` is absent, `measured` when present — a different field from `kernelDiProvenance`, so any count of "rows carrying DI" must filter on the kernel field, not this one. DISPOSITION: no work — withdrawn, citing A4's table (0 of 192,647 shadow rows carry a kernel decision).
- **xStock lane.** Carries its own lane DI in `kernelDiInputAtOpen` (23,184 numeric rows, 2,247 distinct values). DISPOSITION: no work — withdrawn, citing the positive control in §2.4.
- **System Manual `ScanBatchPair` interface (:2852-2866) lists neither `di` nor the DBS fields.** DISPOSITION: folded into this batch (P6).
- **`bridge/canonical/` has no coverage of this hand-off.** DISPOSITION: no work — a §13 surface, recorded here (Langston footnote).
- **Cold-start push also drops the DBS fields (`vts-runner.ts:3361-3377`).** The main push carries `dbsScore`/`dbsCategory`/`dbsSlope` under the B63 "hard pipeline contract" comment (:3338-3348) and the MCE reads them at :5853-5860 (absent ⇒ computes without); the cold-start push carries none. Same push, same branch P2 already rewrites, branch unexercised (`COLD_START` 0 in the PM2 log), inside the same epoch bump. DISPOSITION: folded into this batch (P2).
- **The `[21][DI_DIST]` log loop (`vts-runner.ts:6428-6432`) reads uppercase `(pair as any).DI`, a key no pair has**, so the DI distribution log is dead with or without the fix. Same hand-off, same field. DISPOSITION: folded into this batch (P3 — read the typed `pair.di`).

### 2.11 Blind-spot lines (eight)
1. Two value lists agreeing (type vs enum / literal list): N/A — no enum or list is added; `InputProvenance` values read at `input-provenance.ts:28-36` (`measured`/`defaulted`/`missing`).
2. Literal copies of a list: the fence lists `EPOCH_MENTION_ROLLBACKS` and `PRE_LEDGER_WRITERS` are compared by hand in P5.
3. Properties and fields: `di` on three types — scanner pair (`fx5-scanner.ts:281`), `ActiveFilteredPair` (`active-filter-pool.ts:52`), `getIdealPoolPairs` return type (`vts-runner.ts:3300`, absent) — read by hand, §2.3.
4. Sibling producers of one label or panel: N/A — no UI or label changes; the two `validPairs` producers (main push, cold start) are both fixed.
5. What a site MEANS: `stampInput` treats a stored 0 as `measured` (`:29-30`); the scanner carries raw `s.DI` (`:1893`). One upstream site does assign a default 0: `fx5-scanner.ts:1199` `ohlcPrices.length > 0 ? calculateDirectionalIntegrity(ohlcPrices) : 0` for a pattern-only pair with no OHLC. The DI function itself returns 50 for fewer than three prices (`analysis-utils.ts:108`), and the quant caller (`fx5-scanner.ts:1070`) has no length guard. The pattern DI floor is NOT the `DI>=30` in the stale comment at `:925`: it is the database `di_min` (`DI_TRENDING_MIN = patternImfThresholds.DI_MIN`, `:1245-1248`, loaded at `:769-771`, applied at `:1271` and `:1296`), read from `screener_filters` on the path chosen at `:715` (`vts_pattern` when passive, else `active_pattern`). Staging crypto_spot, paper and live identical, read 2026-12-14: `active_pattern` 5, `vts_pattern` 3 (quant 25/15, trend and breakout 10, oscillator/reversal/strong-trend 0). A default-0 pair fails a 3 or 5 floor, so it should not reach the hand-off. If the thresholds row is missing, the scanner logs CONFIG_MISSING and skips pattern filtering (`:762-765`); if the thresholds are null, nothing passes (`:1259`). Separately, a quant survivor with undefined DI passes the quant filter as 50 (`?? 50`, `:1337`, `:1373`) and reaches the batch still undefined, so it stamps `defaulted` — the honest-absent arm, not a fabricated value. `stampInput` marks any non-null value `measured`, including 0 and NaN, so both hand-offs pass only finite values (A11). Step 7 reports measured-zero or non-finite findings and counts measured-exactly-50 separately. An exact 50 could be the short-history sentinel even with measured provenance.
6. Error paths: `getIdealPoolPairs` catch returns `[]` (`:3381-3384`) — unchanged.
7. A library's own behaviour: N/A — no library call changes.
8. Files outside the TypeScript programs (`scripts/`): `git grep -E "getIdealPoolPairs|propagatedDi|realDiAtOpen" <ref> -- scripts` returns two hits, both text in `scripts/inventory/items_v3.json` (a plan-item description), no code; `scripts/dt-deploy.sh` read for the migrate-then-restart order (§2.9). The migration and its tests are covered by the fence tests. Inside the programs but outside the pair path: `server/scripts/audit_bluechip_inclusion.ts` and `diagnostic-11.4G.ts` call `getCurrentScanBatch` directly, not `getIdealPoolPairs`, so they are unaffected. One more direct consumer of the batch, not of the hand-off: `server/routes/vts.ts:1417` reads `getCurrentScanBatch('paper')` for a route; unaffected. **Knob scope:** the kernel knobs are wildcard-only on staging (`*/*/*/*`, read 2026-12-14 via `dt-sql`), so no per-class override can mask the change.

### AUDIT AIDS RUN — retrospective amendment, 2026-12-17 UTC

Coltrane requested this amendment at 21:47:50 UTC on `1583238895737249843`. The original Step 2 audit body was introduced in `3f88e4dc4` and approved on `31de9010a` (Langston `1582005309927596084`). The tool runs below took place on Dec 17. The original observation and approval dates remain attached to their own evidence.

**Exact objects.** Clean original code baseline `996a226b109e31f267a360c3e47d0bc0f6bfd71e` and clean landed Step 5 ref `c6f6f7ed78a1858bc81a7fb25cc973015faf38a3`. Both working tree phases checked `git status --porcelain` and `git rev-parse HEAD` before and after the runs. Coltrane’s reviewed replacement `d47c904d68e2b41b2f9e0226777ead9e8ef5d641` and the landing share the same original audit blob, `9300003ef32ea5c3b9c7a6af47f3ab11219171d5`. The Steps 4 and 5 path rosters match across 11 paths. Ten resulting blobs are identical, and the same A9 record was appended to the newer Deploy Windows register. The four-code-file statement in the original introduction describes its own baseline comparison. The final roster below includes all eight implementation and test files and all three records.

#### Commands, headers and search populations

For every symbol row the exact commands are `node scripts/crew-tooling/code-refs.mjs SYMBOL --file FILE` and `node scripts/crew-tooling/census.mjs --symbol SYMBOL --file FILE`, substituting the two table fields verbatim. The two start times are shown in command order. All commands returned 0.

| Tree | SYMBOL | FILE | Starts, UTC | Printed census header |
|---|---|---|---|---|
| Baseline | `getIdealPoolPairs` | `server/services/vts-runner.ts` | 22:39:08Z / 22:39:08Z | `CENSUS getIdealPoolPairs at 996a226b1 (working tree)` |
| Baseline | `fx5Scanner` | `server/services/fx5-scanner.ts` | 22:39:37Z / 22:40:08Z | `CENSUS fx5Scanner at 996a226b1 (working tree)` |
| Baseline | `activeFilterPool` | `server/services/active-filter-pool.ts` | 22:40:09Z / 22:40:37Z | `CENSUS activeFilterPool at 996a226b1 (working tree)` |
| Baseline | `decideMakerTaker` | `server/core/math/maker-taker-decision.ts` | 22:41:00Z / 22:41:23Z | `CENSUS decideMakerTaker at 996a226b1 (working tree)` |
| Baseline | `computeNetExpectancyKernel` | `server/core/calculations/net-expectancy-kernel.ts` | 22:41:23Z / 22:41:51Z | `CENSUS computeNetExpectancyKernel at 996a226b1 (working tree)` |
| Baseline | `stampInput` | `server/services/input-provenance.ts` | 22:42:13Z / 22:42:36Z | `CENSUS stampInput at 996a226b1 (working tree)` |
| Baseline | `insertOpenTrade` | `server/services/vts-trade-persistence.ts` | 22:42:36Z / 22:43:00Z | `CENSUS insertOpenTrade at 996a226b1 (working tree)` |
| Baseline | `checkCalibrationEpochLedger` | `server/startup/calibration-epoch-ledger-check.ts` | 22:43:13Z / 22:43:26Z | `CENSUS checkCalibrationEpochLedger at 996a226b1 (working tree)` |
| Landed | `getIdealPoolPairs` | `server/services/vts-runner.ts` | 22:44:03Z / 22:44:03Z | `CENSUS getIdealPoolPairs at c6f6f7ed7 (working tree)` |
| Landed | `VtsPoolPair` | `server/services/vts-runner.ts` | 22:44:19Z / 22:44:31Z | `CENSUS VtsPoolPair at c6f6f7ed7 (working tree)` |

- **Baseline code-refs JSON header** `{"tool": "code-refs.mjs", "tool_version": "1.0", "root": "C:\\DawnTraderV3-new", "ts_version": "5.6.3", "tsconfigs": ["tsconfig.json", "server/tsconfig.json", "(test files added)"], "program_files": 1457}` with the row’s `SYMBOL` printed in `symbol`. The clean HEAD is recorded above because the JSON has no ref field.
- **Landed code-refs JSON header** `{"tool": "code-refs.mjs", "tool_version": "1.0", "root": "C:\\DawnTraderV3-new", "ts_version": "5.6.3", "tsconfigs": ["tsconfig.json", "server/tsconfig.json", "(test files added)"], "program_files": 1459}` with the row’s `SYMBOL` printed in `symbol`. The clean HEAD is recorded above because the JSON has no ref field.

| Tree | Exact table command | Start, UTC | Printed `population.ref` | Text hits / files scanned |
|---|---|---|---|---|
| Baseline | `node scripts/crew-tooling/census.mjs --table calibration_epoch_boundaries --json` | 22:43:27Z | `996a226b1 (working tree)` | 14 / 1198 |
| Baseline | `node scripts/crew-tooling/census.mjs --table vts_open_trades --json` | 22:43:40Z | `996a226b1 (working tree)` | 101 / 1198 |
| Landed | `node scripts/crew-tooling/census.mjs --table calibration_epoch_boundaries --json` | 22:44:33Z | `c6f6f7ed7 (working tree)` | 14 / 1200 |
| Landed | `node scripts/crew-tooling/census.mjs --table vts_open_trades --json` | 22:44:48Z | `c6f6f7ed7 (working tree)` | 101 / 1200 |

Table mode searched `shared/schema.ts` and `shared/diagnostic-schema.ts` for declarations and found neither table there. The Git SQL files below establish the schema. The table pass searches text across its selected source and script files, keeps comments, marks same-line SQL keywords and misses computed names. It excludes the `drizzle/migrations` tree. The type-aware pass excludes `scripts/` and cannot follow the table’s raw SQL.

`code-refs` `unresolved_surfaces` (verbatim, applies to each corresponding run above):

```text
raw SQL strings (table and column names in sql`...` or text queries)
string-keyed access (obj[name], route strings, config keys, JSON)
dynamic import() with a computed path, require() of a computed path
JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files: none is in either TypeScript program. scripts/ holds most of the JavaScript, including the crew tooling itself
TypeScript outside both tsconfig includes (client/src, shared, server): scripts/ is the largest (about 40 files), then docs/, e2e/, tests/, types/, chaplet/, diagnostics/ and the root config files (drizzle, vite, vitest, playwright, tailwind); and server/legacy and build output, excluded
```

Symbol census `cannot see` (verbatim, applies to each corresponding run above):

```text
  - raw SQL strings (table and column names in sql`...` or text queries)
  - string-keyed access (obj[name], route strings, config keys, JSON)
  - dynamic import() with a computed path, require() of a computed path
  - JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files: none is in either TypeScript program. scripts/ holds most of the JavaScript, including the crew tooling itself
  - TypeScript outside both tsconfig includes (client/src, shared, server): scripts/ is the largest (about 40 files), then docs/, e2e/, tests/, types/, chaplet/, diagnostics/ and the root config files (drizzle, vite, vitest, playwright, tailwind); and server/legacy and build output, excluded
  - import() with a computed path, and require() of a computed path (no edge in the reach graph)
  - routes reached by HTTP string (an API path is reach by request, not by import)
  - systemd units and cron on a host but not in this repo; PM2 runs dist/ build output, mapped back to server/index.ts by assumption
  - entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)
```

JSON table census `unresolved_surfaces` (verbatim, applies to each corresponding run above):

```text
type-aware uses: --path and --table run no language-server search, so readers of the target are seen only as import edges (leg 2) or raw text (--table)
string-keyed access (obj[name], route strings, config keys, JSON)
shell, Python and systemd files are read for entry-point lines only, never as importers
import() with a computed path, and require() of a computed path (no edge in the reach graph)
routes reached by HTTP string (an API path is reach by request, not by import)
systemd units and cron on a host but not in this repo; PM2 runs dist/ build output, mapped back to server/index.ts by assumption
entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)
```

#### Symbol and reach dispositions

Each row accounts for the declaration, reference files and reach leads for that command pair. Counts are type-aware uses, including imports or test references where reported. Baseline paths are at the baseline ref. The census includes files containing the declaration in its reach list.

| Target | Uses | Evidence and disposition |
|---|---:|---|
| Baseline `getIdealPoolPairs` | 1 | Definition `vts-runner.ts:3300` and sole caller `:5632`. Followed from two `validPairs` pushes to the cycle (§§2.2–2.3). The `:6481` interval reaches the cycle, `:6554` only sets the VTS service flag, and `index.ts:990` imports the rehydration function. The latter two reach leads do not establish cycle entry. |
| Baseline `fx5Scanner` | 14 | `vts-runner.ts:79,3305,5644,5764` are import, hand-off batch, cycle diagnostic and cycle metadata reads. `fx5-scanner.ts:1904` exports the producer. `fx5-scanner-bootstrap.ts:25–26` starts it and `fx5-scanner.ts:513` starts its clock. `routes.ts` and `routes/vts.ts` are API/status/config references. `audit_bluechip_inclusion.ts` and `diagnostic-11.4G.ts` are stand-alone direct scanner reads. The route and the two scripts are outside this hand-off even when the import reach tool cannot find their entry. |
| Baseline `activeFilterPool` | 73 | Followed the singleton declaration and `vts-runner.ts:71,3359` to `getActivePool('paper')`, its expiry prune and the cold push. `fx5-scanner.ts` publishes or checks scanner snapshots. Separate production consumers are `routes.ts`, active execution, guardrail policy, market indicators, market scanner, signal orchestrator and unified filter gateway. `index.ts` starts the pool, its `:112` interval emits telemetry, and `clear-routines.ts` does cleanup. REB harness/certification and the Price Side quote-admission, symbol-class identity and Reorg B3 test files exercise their own readers. None of those hits makes a second VTS pair writer. |
| Baseline `decideMakerTaker` | 41 | `vts-runner.ts:89,2205` identify the crypto VTS caller and `maker-taker-decision.ts:279` is the definition. `eval-cycle.ts:72,859` is the xStock sibling. RTB, fill economics and signal orchestrator calls belong to the separate trading path. The xStock signed-fees, P19-B7.2 maker/taker, P19-B7.2d xStock and P19-B8.5c units files are tests. The xStock sibling is real even though the import graph lists it as unreached. |
| Baseline `computeNetExpectancyKernel` | 29 | `maker-taker-decision.ts:47,350,375` imports and calls the definition at `net-expectancy-kernel.ts:91` for both maker and taker. Followed through `vts-runner.ts:2178,2205–2224` and verified the strong-trend and DI arms (§2.5). `expectancy.ts`, fill economics and signal orchestrator are separate callers. P19-B7.1 ranking, P19-B7.2 maker/taker and Reorg B3 are test consumers. Their existence does not make them downstream of the changed pair. |
| Baseline `stampInput` | 18 | `input-provenance.ts:28` defines defaulting. Runner import plus shadow `:1146–1147`, crypto `:2572–2573`, and xStock `:5290–5291` are all accounted for in §§2.3–2.4. `active-execution-engine.ts` stamps a separate path. The Outcome Corpus P3 test is a provenance control, not a writer. |
| Baseline `insertOpenTrade` | 11 | Followed runner `:1207,2737,5396,5548` to shadow, main crypto, xStock and maker-twin calls, plus persistence `:509` bootstrap, through the single production insert at `vts-trade-persistence.ts:185–209` (§2.4). Fence VTS policy, B79 VTS persistence and Reorg B4 shadow isolation are tests. The cohort predicate still separates the crypto main and twin opens from bootstrap, shadow and xStock. |
| Baseline `checkCalibrationEpochLedger` | 20 | `b72-warmup.ts:257–258` imports and calls the boot gate. `calibration-epoch-ledger-check.ts:189–211,266` trace the DB join and invoked check (§2.9). Fence ledger, rollback boot and rollback integration tests exercise good/refusing inputs. These are boot and fixture leads, and do not show the current staging ledger. |
| Landed `getIdealPoolPairs` | 1 | Definition at `vts-runner.ts:3305` and cycle caller `:5646`. Both producers now copy finite DI, and the typed consumer is at `:6121`. The loop at `:6495` is relevant. The lifecycle setter at `:6568` and the rehydrate import at `index.ts:990` still have the baseline disposition. |
| Landed `VtsPoolPair` | 3 | Declaration `vts-runner.ts:3296`, return type `:3305` and both branch arrays `:3321,3369`. Hand-read the spread to `:5646`, the `pair.di` signal argument and the diagnostic. The same three reach leads above arise from the containing file. |

**Table hits, both refs.** The 14 `calibration_epoch_boundaries` text hits comprise the boot gate (`calibration-epoch-ledger-check.ts:3,194,304`), deploy migration/ledger checks (`dt-deploy.sh:17,350,399,414`), migration-session commentary (`db-migrate-session.ts:9`) and six deploy-window fixture references. The boot join and deploy checks are leads for §2.9. The session comment and fixture references describe migration mechanics without creating a runtime writer. The exact forward and rollback SQL and their test fixtures need the separate object read above the manifest boundary.

The 101 `vts_open_trades` hits at each ref include 56 lines marked by the SQL-keyword heuristic. Persistence owns the open insert and its updates, rehydration and bootstrap reads. The runner hits describe those calls and their error, replay or metadata paths. `server/index.ts` is the boot/rehydration surface. `routes.ts` and `routes/vts.ts` are API reads, `asset-name-resolver.ts` is a symbol lookup, and `vts-rail-reporting.ts` reads durable close state. `exit-strategy-replay-service.ts` and `factor-replay-core.ts` read historical state. `archive-count-estimate.ts`, `partition-exporter.ts` and `b75-retention-sweep.ts` concern archival or closed-row retention. Price cache, session lifecycle and VTS service references document existing market-data, reconciliation and identity dependencies. The analysis SQL/Python (B1250, VTS Replay Gaps, xStock Fee Contract, cohort composition, IR, KD-121 and KD-170) and Venue Quiet Alerting verification SQL are offline readers. Comments and diagnostics are text hits only. At both refs `git grep -ni -E 'INSERT[[:space:]]+INTO[[:space:]]+vts_open_trades' <ref> -- server scripts drizzle` finds the production insert at `vts-trade-persistence.ts:191` and test assertions on the insert string. The production hit confirms that the grep detects the known writer. The cohort conclusions still come from the writer/caller trace in §2.4.

#### History for each landed path

Each run used `node scripts/crew-tooling/history.mjs "FILE" --ref c6f6f7ed78a1858bc81a7fb25cc973015faf38a3`, substituting the full path from its printed header below. History reads the named Git object and performs no fetch. All runs returned 0.

```text
22:44:59Z
HISTORY 1-system-manual/DEPLOY_WINDOWS.jsonl at c6f6f7ed78a1858bc81a7fb25cc973015faf38a3 (c6f6f7ed78a1; no fetch performed): 116 commits, 106 attributed to 35 batches, 10 unattributed
22:45:02Z
HISTORY Claude Comms and Packages/Change Lists/B_VTS_CRYPTO_DI_CARRY_STEP4_CHANGE_LIST.md at c6f6f7ed78a1858bc81a7fb25cc973015faf38a3 (c6f6f7ed78a1; no fetch performed): 1 commits, 1 attributed to 1 batches, 0 unattributed
22:45:03Z
HISTORY Claude Comms and Packages/Scope Files/B_VTS_CRYPTO_DI_CARRY_PRE_AUDIT.md at c6f6f7ed78a1858bc81a7fb25cc973015faf38a3 (c6f6f7ed78a1; no fetch performed): 2 commits, 2 attributed to 1 batches, 0 unattributed
22:45:06Z
HISTORY drizzle/migrations/2026-12-14-b-vts-crypto-di-carry-epoch-rollback.sql at c6f6f7ed78a1858bc81a7fb25cc973015faf38a3 (c6f6f7ed78a1; no fetch performed): 1 commits, 1 attributed to 1 batches, 0 unattributed
22:45:07Z
HISTORY drizzle/migrations/2026-12-14-b-vts-crypto-di-carry-epoch.sql at c6f6f7ed78a1858bc81a7fb25cc973015faf38a3 (c6f6f7ed78a1; no fetch performed): 1 commits, 1 attributed to 1 batches, 0 unattributed
22:45:07Z
HISTORY drizzle/migrations/MANIFEST.txt at c6f6f7ed78a1858bc81a7fb25cc973015faf38a3 (c6f6f7ed78a1; no fetch performed): 191 commits, 153 attributed to 91 batches, 38 unattributed
22:45:08Z
HISTORY server/services/vts-runner.ts at c6f6f7ed78a1858bc81a7fb25cc973015faf38a3 (c6f6f7ed78a1; no fetch performed): 327 commits, 174 attributed to 89 batches, 153 unattributed
22:45:09Z
HISTORY server/tests/integration/b-rollback-epoch-forward-db.test.ts at c6f6f7ed78a1858bc81a7fb25cc973015faf38a3 (c6f6f7ed78a1; no fetch performed): 9 commits, 9 attributed to 2 batches, 0 unattributed
22:45:10Z
HISTORY server/tests/unit/b-rollback-epoch-forward-fence.test.ts at c6f6f7ed78a1858bc81a7fb25cc973015faf38a3 (c6f6f7ed78a1; no fetch performed): 8 commits, 8 attributed to 3 batches, 0 unattributed
22:45:11Z
HISTORY server/tests/unit/b-vts-crypto-di-carry-epoch.test.ts at c6f6f7ed78a1858bc81a7fb25cc973015faf38a3 (c6f6f7ed78a1; no fetch performed): 1 commits, 1 attributed to 1 batches, 0 unattributed
22:45:12Z
HISTORY server/tests/unit/b-vts-crypto-di-carry.test.ts at c6f6f7ed78a1858bc81a7fb25cc973015faf38a3 (c6f6f7ed78a1; no fetch performed): 1 commits, 1 attributed to 1 batches, 0 unattributed
```

Printed history limits (verbatim, applies to each corresponding run above):

```text
not covered: batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path; phase-scoped sub-batch ids (e.g. P19-B8.5l): the parent-document fallback matches only B<number> ids; ledger rows are matched by BASENAME, so a duplicated basename (index.ts, types.ts, friction.ts and others) cites every file of that name; former names are proven by one rename (paper-portfolio-manager.ts); multi-hop renames are not tested
```

| Path or path group | History disposition |
|---|---|
| `DEPLOY_WINDOWS.jsonl` | `3f88e4dc4` opens the row and `c6f6f7ed7` adds its A9 record. Compared the exact appended record between `d47c904d6` and the landing, including absence of edits to prior records. Other window owners and the #1249 reference have separate registrations and supply no authority for row 99a. |
| `B_VTS_CRYPTO_DI_CARRY_STEP4_CHANGE_LIST.md` | The single landing provides reviewed R2 scope and verification. Use it for what landed and the original review refs with their separate approvals. |
| `B_VTS_CRYPTO_DI_CARRY_PRE_AUDIT.md` | `3f88e4dc4` supplies the original audit, and `c6f6f7ed7` carries the A9 and implementation refinements. The original blob at `31de9010a` and the landed blob belong to their own dates. |
| Forward SQL | Row 99a introduces the file. Read the actual fence history, single class-local boundary and atomic registration, and compare the two lineage fixtures. |
| Rollback SQL | Row 99a introduces the operator-run successor. Read its owned boundary and failure paths. There is no forward manifest entry for this file. |
| `MANIFEST.txt` | Followed Fence A/A2, the Outcome Corpus predecessors and row 99a's forward entry to the exact order. The #1008 deploy-control lead led to the separate guard read. The #441 storage citation and two deletion-log citations are unrelated migrations/cleanup. Remaining historical batch entries are other manifest changes. The manifest is a registration source and only a measured staging read can establish application. |
| `vts-runner.ts` | Followed the carry intent at #500/`3aab09d99`, loader provenance `30ca69712`, the serving-to-baseline decision-path confounders in §2.6, Outcome Corpus stamps and current row 99a. Other ledger/rename/commit results concern sibling batches or other seams of the runner. Reviewed the exact before/after functions and persistence path rather than assigning behavior from subject attribution. The tool shows 40 of 153 unattributed rows in text mode. The unprinted rows support no absence claim, and the complete scoped Git diff is the change control. |
| `b-rollback-epoch-forward-db.test.ts` | The earlier rollback suite, including `a59b27f40`, supplies the reusable PostgreSQL fixture. The row 99a additions exercise staged and bootstrap lineage, rollback and transaction-marker controls. Fixture results are offline evidence. |
| `b-rollback-epoch-forward-fence.test.ts` | The rollback batch introduces the fence and row 99a updates its exact lists. The Open Refusal Durable Row entry concerns an existing related fence population and adds no DI writer. |
| `b-vts-crypto-di-carry-epoch.test.ts` | Row 99a adds source/manifest and lineage guards. Followed through to the underlying SQL and integration fixtures. |
| `b-vts-crypto-di-carry.test.ts` | Row 99a adds both loader arms, absence and nonfinite controls, and kernel behaviour controls. A12 live cold-start verification remains owed. |

#### Eight manual blind-spot checks

1. **Lists that must agree.** Compared the runner's shared `VtsPoolPair` field list with both producers and the signal and diagnostic consumers at landed `vts-runner.ts:3296–3303,3350–3352,3383–3386,6121,6443–6444`. Compared the forward filename against `MANIFEST.txt:285` and the forward SQL's own `_migrations` registration at `:75`. The operator rollback is tracked and absent from the forward manifest. SQL and manifest checks supplement the symbol and table searches.
2. **Literal copies.** Reconciled the rollback sets in `b-rollback-epoch-forward-fence.test.ts:76–94` with the tracked SQL files and the manifest. The test names 14 epoch-mention rollbacks and 10 epoch-moving rollbacks. The forward-file controls keep 13 pre-ledger writers and three differently classified nonwriters. The old summary comment grouping 16 files provides no writer count. The class-local 8→9 staging path, the 6→7 fresh-bootstrap path, and the corresponding rollback advances were read from both SQL files and compared with the fixture assertions in the three migration test files in the history table.
3. **Properties and fields.** Hand-read `ScanBatchPair.di` (`fx5-scanner.ts:281`), its `di: s.DI` producer (`:1893`), the `ActiveFilteredPair` snapshot (`active-filter-pool.ts:52`), and the baseline producer omissions (§2.3). Landed `vts-runner.ts:3352` and `:3386` retain finite values on both paths. The consumer at `:6121` and diagnostic at `:6443–6444` use the typed field. The `insertOpenTrade` calls and twin spread were traced through the shared writer (§2.4).
4. **Sibling producers.** No UI label or panel changes. The two sibling `validPairs` producers are both covered by the landed unit tests. Separately traced `realDiAtOpen` through the main crypto writer, the inherited maker twin, the active-pipeline shadow and the xStock registration path before assigning the crypto decision population (§2.4).
5. **What a site means.** A type-aware hit on the scanner, routes or a persistence writer establishes visibility. The hand-read branches in §§2.2–2.5 and §2.11 establish whether that use supplies the crypto kernel. `stampInput` treats defined values as measured, and the DI calculator can produce 50 on short history. The landed transfer requires finite DI and the registered witness excludes exact 0 and 50. Pattern-only zero and scanner floors remain documented in §2.11 using the Dec 14 readings. The archived database measurements and xStock positive control in §2.4 retain their original times. No staging sample was collected by this amendment.
6. **Error paths.** Compared the baseline and landed `getIdealPoolPairs` catch arms returning `[]`, scanned absent/nonfinite inputs on both landed paths, and followed SQL lineage refusals to transaction abort and the deploy guard. The independently started cold-pool path still needs its live A12 witness. The legacy-write distinction immediately below limits what the original gap count can establish.
7. **Library behavior.** Existing TypeScript and PostgreSQL dependencies suffice. Read the migration marker's primary key and conflict-safe post-script insert in `scripts/db-migrate.ts:66–70,193–194`, plus the paired SQL transaction and the marker/interruption controls. A second runner insert after the atomic forward marker is a no-op on conflict. The operator rollback advance and ledger write share their own transaction.
8. **Files outside the TypeScript programs.** The symbol search excludes `scripts/`, shell, Python, SQL, host units and cron. Compared the exact manifest and tracked forward and rollback SQL and hand-read build → migration → restart in `scripts/dt-deploy.sh:530–542` and the boot check in `server/startup/b72-warmup.ts:257–258`. The direct `getCurrentScanBatch` consumers in the two `server/scripts` diagnostics and the VTS route bypass the changed hand-off. A Git text read of `scripts/` found the historical inventory descriptions named in §2.11. The inventory script suite was left idle. The active runtime ledger, independently approved deploy instructions and operating state are outside this source rerun.

**Correction to the §2.9 gap interpretation.** `bf656884c:server/services/vts-trade-persistence.ts:138–160` omits `calibration_epoch` from the `INSERT`. Its pre-restart writer, if still the old serving build and able to write after Fence A applies, takes Fence A's database default **0** (`2026-12-07-b-epoch-parity-fence-a.sql:110–113`), even after the epoch constant reaches 9. The landed writer explicitly inserts the resolved epoch (`vts-trade-persistence.ts:185–209`). A different previously serving writer or removal of the default requires a fresh read of that exact build and schema. Keep the registered post-restart epoch-9 population and the separately reported epoch-9-without-provenance count. For the actual migration/restart gap, first pin the serving writer, schema and UTC migration/restart interval. If evidence exists, report interval rows by persisted epoch and provenance (including 0). The already registered epoch-9 count alone cannot cover all legacy opens. This source correction carries no live claim and leaves the Step 7 rule in §2.12 intact.

`REVIEWER: claim-only · which relevant files and writer behaviours could the original audit and the landed source checks miss? · HIT: final file roster, migration marker path, legacy write default and epoch-gap sensitivity · re-derived y at the named Git objects.`

### 2.12 STUDY_FRAMEWORK record (short form — a bounded correctness check)
Registered 2026-12-14T03:05:33Z, before any post-deploy row exists.
- **Question / decision:** does the crypto VTS kernel receive the scanner's real DI after the fix? Decision: Step 7 PASS closes OBJ-4; FAIL reopens Step 3.
- **Population / source:** `vts_open_trades`, `asset_class='crypto_spot' AND context ? 'netEvAtOpen' AND context ? 'kernelDiProvenance'`, `sourcePool <> 'quant-strong_trend'`, maker twins excluded by `NOT coalesce((context->>'mtTwin')::boolean, false)` (the twin flag set at `vts-runner.ts:826-832`; twins copy the parent, :5540-5546), opened after the deploy restart, epoch 9. Staging, read through `dt-sql`.
- **Expected behaviour / control:** pre-deploy 9,425 key-present, `realDiAtOpen` non-null 0. Positive control: xStock `kernelDiInputAtOpen` numeric on 23,184 rows, 23,180 not 50, 2,247 distinct values after rounding to two decimal places (§2.4).
- **Decision rule:** the discriminating field is `realDiAtOpen` non-null (pre-fix 0 of 9,424 crypto key-present rows). PASS = among the first 20 qualifying rows, at least one has `realDiAtOpen` non-null, finite, neither 0 nor exactly 50, within [0, 100], with `kernelDiProvenance='measured'`; AND across the 20 the non-null values are not all one constant. FAIL = 20 qualifying rows with no such row, or a single repeated value. (No equality check against `kernelDiInputAtOpen`: both come from the same `DI` variable at `:2572`/`:2697`, so equality is a tautology and cannot fail.) Consistency only, not scored, since it reads the same source object: for a sampled row, a `[21][DI_DIST]` log line for the same symbol in the same cycle shows the same value. Reported alongside, not scored: the `defaulted` share by `sourcePool` (the pattern cold-cache reach — a `sourcePool` with zero `measured` among its rows is reported as a finding even when the PASS rule is met, since one `measured` row cannot expose a partial gap) the count of `measured` rows whose `realDiAtOpen` is exactly 50, and any observed `[37][COLD_START]` tied to a boot or cold-cache condition. Step 11 carries A12 explicitly: the cold-start hand-off is fence-verified only, with no live exercise in existing evidence. Silence in a boot-free window supplies no live verification.
- **Receipt:** the committed SQL file and its output, at Step 7.
Edge-finding method: steps 1-2 are in the scope (decision: the VTS EV gate's pWin input; population above). Steps 3-7 (baseline, split, frozen gain, scoring) do not apply: the batch fits nothing and adopts no prediction — it restores a carry the kernel already specifies. Recorded so PM's framework check sees the reasoning.

---

## 3. IMPLEMENTATION PLAN (every item names its finding)

**P1 — hand-off type and push** (§2.3 "VTS hand-off").
Add `di?: number` to the `getIdealPoolPairs` return type (`vts-runner.ts:3300`) and `di: p.di` to the push at `:3339-3348`, in the same form as the DBS fields beside it. Typed read, no cast: `getCurrentScanBatch` returns `ScanBatchPair[]` (`fx5-scanner.ts:1844`), and `ScanBatchPair` declares `di?: number` (:281).

**P2 — cold start** (§2.3 "cold start"; A6).
`:3365` local type gains `di?`, `dbsScore?`, `dbsCategory?`, `dbsSlope?`; the push carries `di: p.di` plus the three DBS fields from the `ActiveFilteredPair` in hand (`active-filter-pool.ts:32-61` declares all four). Undefined stays undefined. `atr` and `filterTier` are not on `ActiveFilteredPair`, so they stay absent; `pool: 'rotational'` and the B37 `sourcePool: 'quant-trend'` default are unchanged (`ActiveFilteredPair.sourcePool` uses a different vocabulary, `quant`/`pattern`). **The DBS carry is a §9.4 fold (disposition 1, below).**

**P3 — remove the cast at the consumer** (§2.3 "consumer").
`:6107` `(pair as any).di as number | undefined` → `pair.di`, so a future drop is a compile error, not a silent `undefined`. Same for the `[21][DI_DIST]` loop (`:6428-6431`, §2.10): `(pair as any).DI` → `pair.di`, so the log finally prints the carried value. Side effect, stated: once it works the loop logs one line per pair per cycle (today it logs none); Step 7 records the observed line rate. `pairs` is `allPairs` (:5632, :5639), the `getIdealPoolPairs()` result plus `sourceMode`, so both reads type-check once P1 lands.

**P4 — tests** (§2.3, §2.5; A3, A6).
(a) hand-off carries `di` on both branches, and an absent `di` stays `undefined` (honest-absent arm);
(b) entailment: non-strong-trend DI 30 gives pWin 0.55, DI ≥ 40 gives 0.60, DI 0 gives 0.40;
(c) OBJ-3: strong-trend pWin unchanged by DI;
(d) capture: DI present stamps `measured` with the value; absent stamps `defaulted` 50.
The existing pins in `server/tests/unit/b-outcome-corpus-capture-p3.test.ts:180-195` (`const DI = propagatedDi;`, `stampInput(DI, KERNEL_DEFAULT_DI)`, `realDiAtOpen: propagatedDi ?? null`, the `diAtOpen: 50` / `'defaulted'` stand-ins) are untouched: the plan changes no capture line, only what reaches it.

**P5 — epoch bump, ledger row, rollback** (§2.9; A8).
- Forward `drizzle/migrations/2026-12-14-b-vts-crypto-di-carry-epoch.sql`, registered last in `MANIFEST.txt` after the outcome corpus ledger, using `git add -f`. The staging lineage moves 8 → 9 and the bootstrap lineage moves 6 → 7. Both require the same five Fence A crypto VTS events in order, the expected creation parent for that lineage, and a live value matching the ledger. One transaction advances the cell by exactly one, records the class-local boundary and inserts the file into `_migrations`. The runner's later conflict-safe insert is redundant for this file, so an interruption after SQL commit leaves the forward registration intact. The boundary retains the same runner SHA, clock and basis rules.
- Rollback `…-epoch-rollback.sql` is tracked and excluded from the MANIFEST. It verifies the current row 99a boundary's owner, file, class-local verdict and adjacent epochs before advancing 9 → 10 on staging or 7 → 8 on bootstrap, recording the operator-run boundary and removing one forward registration in that transaction. A later reintroduction still needs a reviewed successor migration because the forward guard requires the pre-99a lineage.
- Migration test on the `kd19-vts-epoch-migration.test.ts` pattern.
- Fence registration: add the rollback to `EPOCH_MENTION_ROLLBACKS` after the 11-08 entry; the epoch-moving slice 9 → 10; rename "thirteen" → "fourteen", "nine" → "ten"; confirm the keyed-write population stays 34 (the rollback keys on `module_name`/`asset_class`, not `updated_by`) or update it with the reason. The forward file is an epoch writer outside `PRE_LEDGER_WRITERS`, so `b-epoch-parity-fence-migrations.test.ts` P7.6 requires its ledger INSERT — which it has.

**P6 — governance** (§1 rows 3-4, §2.10; A7).
System Manual :1128-1137 — correct the carry sentence only; System Manual :2852-2866 — add `di` (and the DBS fields) to the `ScanBatchPair` interface; System Impact Map :2404 — correct "BOTH lanes" for crypto VTS, plus a new entry for the `getIdealPoolPairs` hand-off hop (feeders, consumer, the two branches); `RUNNING_ISSUES` #1273; `ADJUSTMENT_FRAMEWORK` epoch event judged at Step 10. The Step 10 ledger must name `BATCH_CATALOG` and `PHASE_HISTORY` (required for `architecture`) and `SPRINT_TO_LIVE_PLAN.md` row 99a. `PHASE_19_PLAN` is conditional and is N/A for this sprint row.

- P5 fails closed if Fence A has not created and backfilled the epoch ledger. Its transactional guard aborts the bump and `db:migrate` before `dt-deploy` can proceed to restart.
- A13 (record only): the main push still carries `atr`, which this route does not read. The open capture takes ATR from `mceContext.indicators.atr`; the cold-start pair has no `atr` field.

**DEPLOY_WINDOWS** — the original `open` row and the A9 amendment carry the Step-7 count window.

**UNAUDITED items:** none.

---

## 4. PLAIN-LANGUAGE SUMMARY
The VTS crypto lane has been pricing every trade as if the market's direction strength (DI) were a middling 50, because one hand-off step between the FX5 scanner and the VTS drops the real number. At 50 the kernel gives the most optimistic win chance it allows, so the VTS has been taking crypto trades paper mode would refuse — about nine in ten paper crypto pairs score below 40. The fix copies the number across in two places, records whether each trade got the real DI or the default, and starts a new calibration epoch so old and new trades are never pooled. Verification waits for the first 20 qualifying trades after the deploy and checks that at least one carries the real DI.

REVIEWER records: see §5.

---

## 5. FRESH-READER RECORD (`WORKFLOW_SHARED_CONTRACT.md` §1)
- `REVIEWER r1: claim-only · what other states are consistent with C1-C6 · leads (a)-(g) · re-derived y`
- `REVIEWER r2: object at origin/migration/aws-supabase · what other states are consistent · 7 called-out (pool prune, trigger callers, defaulted DI=0, fallback-survivor DI, DI_DIST volume, shadow measured case, cite range) · re-derived y`
- `REVIEWER r3: object at origin/migration/aws-supabase · what other states are consistent · 8 called-out (prune cite + sync, call-site count + :126 fallback + start trigger unknown, index.ts:990 artifact, xStock second-writer mislabel, positive-control key-presence, PASS equality tautology + mtTwin, DI_MIN DB floor, cold-start DBS drop + routes/vts.ts:1417 + knob scope) · re-derived y`
- **Cap reached (three rounds).** r3's eight items were re-derived at the ref and folded without a fourth reader, so the r3 corrections themselves are unreviewed by a fresh reader. The full round record goes to Langston with this document.
