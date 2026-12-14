# B-VTS-CRYPTO-DI-CARRY — STEP 1 SCOPE

change-class: architecture
Plan: `MASTER_PLAN.md` §2 NEW item 6, row **99a** (KD-240, `99405f874`: Kyle, *"Ok on the DI-issue batch. Slot it in wherever best."*) · Issue `#1273` (`RUNNING_ISSUES.md:12031`) · Owner: CC-B (NEW Claude) · Reviewer: Langston
Timing (KD-240 placement): Steps 1-5 run during the KD-185 hold; deploys in the KD-185 staging order after 2d, before row 100. Row 103 resumes after this row's Step 5.
Status: Step 1 drafted 2026-12-14; every code ref read at `origin/migration/aws-supabase` (head `ca14db490`); the deployed build is `bf656884c`; database reads through `dt-sql` on 2026-12-14.

**Why `architecture`:** the change alters an input to the Net Expectancy kernel on the crypto VTS lane, which feeds the VTS EV floor and the maker/taker choice, and the System Manual states the opposite of what the code does today (§2.4). A one-line code change, but the class is a doc-set selector, not a size rating.

---

## 0. What this batch is for

On 2026-07-13, P19-B8.5b deleted the crypto VTS lane's DI stand-in and built a carry so the kernel would read the FX5 scanner's real DI. The carry was broken at ship: the VTS runner rebuilds each scan-batch pair field by field and never copies `di`, so the kernel has run on its default DI of 50 for every non-strong-trend crypto VTS decision since. This batch reconnects the carry so the crypto VTS lane uses the same scanner DI that paper mode already uses, and records it honestly.

**Finished outcome:** fresh crypto VTS opens carry the scanner's real DI into the kernel and onto the record (`realDiAtOpen` non-null for pairs the scanner measured); the System Manual says what the code does; the calibration boundary this creates is either epoch-bumped or named.

---

## 1. What the code does today (read at the ref)

### 1.1 The break
- `server/services/vts-runner.ts:3300` `getIdealPoolPairs()` returns `Array<{ symbol; pool; filterTier?; sourcePool?; dbsScore?; dbsCategory?; dbsSlope?; atr? }>` — **no `di`**.
- The scan-batch rebuild `:3338-3348`, under the comment *"B63: Also propagate DBS fields — hard pipeline contract (no fallback downstream)"*, pushes `symbol, pool, filterTier, sourcePool, dbsScore, dbsCategory, dbsSlope, atr` — **no `di`**.
- The cold-start fallback `~:3356-3378` (used when the scan batch is too small, from `activeFilterPool.getActivePool('paper')` with at least 10 pairs) pushes `{ symbol, pool: 'rotational', sourcePool: 'quant-trend' }` and logs `[37][COLD_START]` — **no `di`** (and no DBS either).
- The consumer `:6107` passes `(pair as any).di as number | undefined` into `generatePhase10Signal` — always `undefined`. It flows to `propagatedDi?: number` (`:1648`) → `const DI = propagatedDi;` (`:2178`) → `decideMakerTaker` (`:2219`, `diPWinFactor` from `directional_integrity | di_pwin_factor` `:2224`) → `_vtsKernelDi = stampInput(DI, KERNEL_DEFAULT_DI)` (`:2572`) → `realDiAtOpen: propagatedDi ?? null` (`:2697`).
- The pattern this batch mirrors is the DBS carry `pairPropagatedDbs` (`:5853-5859`).

### 1.2 The source already has the value
- FX5 scanner: `server/services/fx5-scanner.ts:281` declares `di?: number`; `:1893` sets `di: s.DI`.
- Active filter pool entries carry it: `server/services/active-filter-pool.ts:52` (`di?: number; // Directional Integrity [0-100], routing-time survivor snapshot`), written at `:353`, `:388`, `:488`; `getFX5DataForSymbol` returns it (`:739-752`).
- **Paper mode already uses it:** `server/services/signal-orchestrator.ts:1240` passes `DI: fx5Data?.di ?? undefined` to the same kernel (*"Same at-queue DI/DBS basis as the diAtQueue/dbsScoreAtQueue snapshot"*). So the fix brings the VTS crypto lane into parity with paper, not onto a new input.

### 1.3 What DI does inside the kernel
`server/core/calculations/net-expectancy-kernel.ts:110-116`:
- `sourcePool === 'quant-strong_trend'` → `pWin = clamp(minPWin + |dbsScore|/2)` — **DI is ignored**.
- otherwise → `pWin = clamp(minPWin + DI / diPWinFactor)`, clamped to `[minPWin, maxPWin]`.
- `KERNEL_DEFAULT_DI = 50` (`:80`).

Live values (`module_constants`, read 2026-12-14, all global `*` rows): `pwin_floor` 0.40, `pwin_ceiling` 0.60, `di_pwin_factor` 200.

**Consequence, computed:** the default DI 50 gives `0.40 + 50/200 = 0.65`, clamped to **0.60, the ceiling**. A real DI of 40 or more also gives 0.60; only a real DI below 40 gives less (DI 15 → 0.475; DI 0 → 0.40). **So the fix can only lower pWin or leave it unchanged — never raise it.** Today every non-strong-trend crypto VTS decision is priced at the most optimistic pWin the kernel allows.

The VTS gates on the result: `vts-runner.ts` skips a signal when the policy-chosen net EV `<= VTS_NET_EV_FLOOR` (`:628`, `-0.01`, `net_ev_rejected`). So the fix changes which crypto VTS signals open, and possibly maker versus taker, for pairs with DI below 40.

### 1.4 What the records show (database, read 2026-12-14)
Crypto VTS opens in `vts_open_trades` since 2026-07-13: **202,082 rows; 0 with a non-null `realDiAtOpen`.**

| sourcePool | `realDiAtOpen` key present | count |
|---|---|---|
| not strong_trend | no | 107,815 |
| not strong_trend | yes, null | 2,432 |
| strong_trend | no | 11 |
| strong_trend | yes, null | 6,992 |
| no sourcePool on the row | no | 84,832 |

**Positive control** (the store does record a DI when one arrives): xStock VTS rows since 2026-11-14 carry `kernelDiInputAtOpen` on 7,569 rows with varying real values (e.g. 50.67, 48.06, 54.29), while the 4,122 crypto rows in the same window carry no `kernelDiInputAtOpen` key at all — the deployed writer sets `kernelDiInputAtOpen: DI` (`bf656884c` `vts-runner.ts:2653`) and `DI` is undefined, so the key is dropped when the record is stored as JSON. `#1273` reported 610 plain crypto opens in its own window; this table is the full-window census.

⚠️ **Population caveat for Step 2:** only a minority of crypto rows carry the `realDiAtOpen` key at all (last 30 days: 1,233 of 4,122). The other rows come through a writer that does not stamp it. Step 2 must name every writer of `vts_open_trades.context` for crypto before the Step-7 read is defined, or the positive control will read a different population than the fix reaches.

---

## 2. Provenance (TIER 1 — this batch changes behaviour)

**Corpora searched:** `RUNNING_ISSUES.md` (#1273, #500, #502), `BATCH_CATALOG.md`, `P19_B8_5b_COMPLETION_REPORT.md`, `DELETED_COMPONENTS_LOG.md`, `git log -S` (not path-limited), `bridge/canonical/`.

- **The carry's origin, verbatim:** `3aab09d99` (2026-07-13), subject *"P19-B8.5b Step-3: pre-flip capture + gate-feed — 6 decision-time scalars + settled-window hash on signal_eval_provenance (#206), real-DI carry + proxy-bridge DELETE both lanes (#500), RTB refresh sourcePool feed (#498)"*; body *"OBJ-2: crypto DI carried ScanBatchPair->vts-runner kernel; predictiveConfidence x100 proxy deleted; realDiAtOpen/kernelDiInputAtOpen honest capture."* It deleted `const DI = Math.min(100, Math.max(0, predictiveConfidence * 100));`. Langston gave Step-4 PROCEED on packet `55033d8f4`. The rebuild that drops `di` sat at `3aab09d99` `vts-runner.ts:2672-2681` and was never touched by that commit.
- **The rebuild's origin:** `30ca69712` (2026-01-12), where `validPairs` was introduced; the DBS fields were added to it later under B63, `atr` later still — `di` was never added.
- **Why it was missed:** B8.5b's Step-8 evidence was survivors carrying real DI at the scanner, one hop before the rebuild; the scope's live check on a crypto VTS row was never run (`#1273`, settled by Coltrane 2026-12-13 22:54Z with Langston's counts).
- **`bridge/canonical/`:** consulted; 10 files mention the VTS, none covers the DI hand-off between scanner and VTS kernel. No coverage of this component — recorded as a finding.
- **Classification (rule 24):** outcome (1), a real defect. The 2026-07-13 intent (real DI to the kernel, proxy deleted) stands and the code does not deliver it.

**Disposition: (3) disconnected, should be RECONNECTED.**

**TIER 2 (read, not changed):** the kernel pWin branches (B63 path-aware pWin, intent: DBS supersedes DI for strong trends — unchanged); `decideMakerTaker` (P19-B7.2b, maker/taker choice — unchanged); `VTS_NET_EV_FLOOR` (Batch 52 Fix 19, a hardcoded constant — out of scope, not touched); `diAtOpen: 50` at `:2685` and `:5369` (the trailing engine's stand-in, a separate field — unchanged).

---

## 3. Objectives and verification

| # | Objective | Verified by |
|---|---|---|
| **1** | Add `di?: number` to the `getIdealPoolPairs` return type and copy `di` in the scan-batch rebuild, beside the DBS fields. | Unit test: a scan-batch pair with `di: 23` reaches `propagatedDi` and produces `realDiAtOpen: 23` and a kernel DI of 23; a pair with no `di` still produces `realDiAtOpen: null` and the kernel default (the HONEST-ABSENT contract). |
| **2** | Cold-start fallback: carry the active filter pool entry's `di` (the pool already holds it), or record at Step 2 why not. | Unit test on the fallback path, or the Step-2 ruling cited. |
| **3** | Prove the strong-trend branch is unaffected. | Unit test: a `quant-strong_trend` pair with a real DI gets the same pWin before and after. |
| **4** | Step-7 positive control on fresh crypto VTS rows after deploy: count rows with non-null `realDiAtOpen`, split strong-trend / not, and by writer (per §1.4 caveat). Raw counts against the pre-deploy zero. | `dt-sql` read with the population named; at least one non-null row per writer the fix reaches, or the writer is named as unreached. `kernelDiProvenance` is NOT used: it ships with row 103, which deploys after this row. |
| **5** | Calibration boundary: either bump `crypto_spot / vts` `calibration_epoch` with a `calibration_epoch_boundaries` row (row 99's ledger, `kd207_verdict`), or write the IMPACT NAMED, NOT EPOCH-BUMPED form (`ADJUSTMENT_FRAMEWORK` epoch rule 2) naming the population (every non-strong-trend crypto VTS open since 2026-07-13) and why no bump. Decided at Step 2 with Langston. | The ledger row, or the named-impact text in the completion report. |
| **6** | Governance: correct the System Manual passage (`SYSTEM_MANUAL.md:1128-1137`, which claims the carry works "never recomputed downstream"); add the scanner → VTS DI hand-off to the System Impact Map (it has no entry for `getIdealPoolPairs`, `realDiAtOpen` or `propagatedDi` — a governance gap); update `#1273`. | Step 10 tier ledger. |

**My lean on objective 5:** bump. The fix changes which crypto VTS signals open (§1.3), so outcomes before and after are not one population. Row 99 defines the rule; the call is the group's at Step 2.

---

## 4. Edge-finding method (KD-184, `EDGE_FINDING_METHOD.md` r4; skill `edge-finding-method` loaded)

This batch fits nothing and changes no threshold or constant. It reconnects an input the method-approved design (P19-B8.5b) already chose. The seven steps:

1. **What decision would a better prediction change?** The crypto VTS EV floor (open or skip) and the maker/taker choice. Who acts: the VTS runner, every cycle. Error costs: today's ceiling pWin admits low-DI signals the kernel would price below the floor (a polluted learning record); after the fix, a mis-measured DI could wrongly skip a signal (a thinner record).
2. **Whose outcomes will we see?** Crypto VTS opens that are not strong-trend, from the writers named at Step 2. Strong-trend opens are excluded (DI is not read on that branch).
3. **Which observation could distinguish the explanations?** N/A as a study: there is no competing model; the question is only whether the carry arrives. Objective 4 is the observation.
4. **How do we fit and choose a model?** N/A: nothing is fitted; the formula and its constants are unchanged.
5. **How large an improvement would justify acting?** N/A: adoption is justified by restoring the approved design, not by a measured gain. No gain is claimed.
6. **What did the next cases teach us?** A before/after count of `net_ev_rejected` and maker/taker share on crypto VTS, read at Step 7 and again at the first weekly read after deploy — recorded, not used to tune anything.
7. **Retain, change, park or retire:** retain the carry; any change to `di_pwin_factor`, the pWin bounds or the floor is Phase-25 calibration, not this batch.

**Prediction, written first:** among fresh non-strong-trend crypto VTS decisions after deploy, those whose scanner DI is below 40 will price at a pWin below 0.60, and the `net_ev_rejected` share on crypto VTS will rise or stay level — it cannot fall, because pWin cannot rise. Horizon: the first 24 hours of crypto VTS cycles after deploy. Baseline: the pre-deploy 24 hours. Score: the share of decisions with pWin below 0.60 (today 0%), and the `net_ev_rejected` share.

---

## 5. Out of scope, named
- **Two formulas share the name DI** (`#502`, Phase 25): crypto DI is direction-blind straightness 0-100; xStock's IMF DI is signed. Untouched; never join across classes.
- `diAtOpen: 50` (trailing engine stand-in) — separate field, unchanged.
- `VTS_NET_EV_FLOOR` as a hardcoded constant — noted, not touched here.
- Row 103 P3's `kernelDiProvenance` stamp is the instrument that will later show measured versus defaulted on the same rows; it ships with row 103, after this row.

## 6. Blast radius (from the reads above; Step 2 deepens it against the System Impact Map)
One field added to one internal type and one push (two if the fallback carries it). Readers of `propagatedDi`: the kernel input, `realDiAtOpen`, and (after row 103) the provenance stamp. The xStock lane has its own DI path (`server/asset_classes/xstock_spot/eval-cycle.ts:1234`) and is not affected. Paper mode is not affected (it reads the pool directly).
