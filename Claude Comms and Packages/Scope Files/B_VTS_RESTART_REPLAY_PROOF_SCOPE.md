# B-VTS-RESTART-REPLAY-PROOF — SCOPE

change-class: non_architecture
owner: CC-C (ANALYST Claude) · issue: KD-121 (`1-system-manual/pm/DECISIONS.md:145`; slot-check `1-system-manual/pm/slot-checks/20261125T113635Z_CC-C_kd-121-bounded-24-hour-saved-vts-trade-o.md`) · parent pack: `Claude Comms and Packages/Change Lists/B_DB_REGIME_ENUM_ALIGN_KD119_PROVENANCE.md` §6 · status: STEP 1 of 11
placement: plan row 17 return order (`SPRINT_TO_LIVE_PLAN.md`, "Row 17 return order (KD-121)") — after 8c OFF-removal (CLOSED 2026-12-02), before the remaining KD-19 entry increment; B-COST-ENV-CAPTURE (KD-142) follows.
facts cited at: `origin/migration/aws-supabase` = `7c716ba7be3ce5ce53c76da494fe726932c687ae`.

⛔ **KD-121 APPROVES PROOF ONLY.** No old code removal, no reconnect, no storage build, no cost capture, no boot wiring. The KD-119 hold on the dormant January limbs stays exactly as placed.

---

## 0. What the batch is for (plain language)

The FX5 scanner's ideal-pool ranking is built from the last 24 hours of VTS telemetry, held only in memory. Every restart empties it, so after a deploy the scanner ranks from nothing until VTS trades refill it. KD-119 asked whether the ranking could be rebuilt after a restart from trade records we already save, before anyone builds a new store. This batch answers that with a proof: rebuild the ranking offline from saved rows, compare it to what the running system actually showed, show the comparison fails when the inputs are deliberately corrupted, and name any field the saved rows cannot supply.

**Finished outcome:** a proof report stating, with numbers, whether saved rows reproduce the live ranking, and a typed list of any fields that are genuinely missing. Nothing changes in the running system.

---

## 1. Objectives (verbatim from the KD-119 pack §6, with the proof each needs)

| # | objective (verbatim) | PROOF |
|---|---|---|
| 1 | build a bounded 24-hour replay reader over the existing durable VTS/open-close/outcome substrate; | a read-only extractor (via `dt-sql`, stdin only) producing the event stream for `[T−24h, T]` from `vts_open_trades` + `exit_decision_archive`, committed with its SQL; join coverage reported with a denominator (closes with an archive outcome row / closes in window). |
| 2 | reproduce a pre-restart `getTopPairs` ordering exactly from that replay, including latest-value ordering, the known-zero retired `finalScore`, event time and close success; | the replay feeds the REAL `TelemetryAggregator` code (`recordPairTelemetry` → `getTopPairsWithPool` / `getRankedPairs`) offline; output compared to live `/api/pairs/ranked` snapshots taken over `[boot, T]`: same symbol set, same order, same score to 4 dp, `lastUpdated` within a stated tolerance (§3.3). |
| 3 | mutate asset class, session/epoch identity and open-versus-close event identity and require the proof to fail; | three mutation runs (class flip; inject pre-boot / other-epoch events; relabel open↔close) each MUST produce a mismatch against the same snapshot. A mutation that does not change the result is recorded as a finding (the proof does not discriminate on that axis), not passed. |
| 4 | name any field the existing corpus genuinely cannot reconstruct instead of pre-supposing a new store; | a field-by-field table: each `recordPairTelemetry` input → durable source column, or "NOT RECONSTRUCTABLE" with the evidence. |
| 5 | name any proven-missing fields as typed, class/source/build/session-stamped capture; rows 103 and 123 are related contracts but are not approved homes; | for each NOT RECONSTRUCTABLE row: its type, and the class/source/build/session stamps a capture would need. Stated as a proposal for Kyle; no home taken. |
| 6 | no DSE, AMR, confidence, rank or scanner-authority change; do not flip `FORCE_PERSIST`, start either old rehydrator, or retain the unused cascade file helper. | the diff touches only the proof harness, its SQL and governance documents; zero runtime files. Checked at Step 4 by the path list. |

---

## 2. What the census found (at `7c716ba7b`)

### 2.1 The ranking (what must be reproduced)
- Composite score `getCompositeScore` (`server/services/telemetry-aggregator.ts:893`): the LATEST entry per symbol, `finalScore·0.4 + hybridScore·0.3 + regimeWeight·0.2 + predictiveConfidence·0.1`, clamped to [0,1]. Weights from `SCANNER_PARAMS.TELEMETRY` (`server/config/system-guards.ts`): 0.4 / 0.3 / 0.2 / 0.1; `HISTORY_WINDOW_MS` 86,400,000. ⛔ **`MIN_SAMPLES` 3 is NOT APPLIED on this path** (Langston r1 F): `this.minSamples` (`:131`) has no reader and the ranking path dropped it (`:924`); the only live `MIN_SAMPLES` is a local `= 10` in the drift check (`:452`/`:512`). The harness must not apply it (it would delete one-entry symbols such as POPCAT). Disposition on the dead private field: no work, named only; the System Manual §10 wording folds into §5.
- **"Latest" is WRITE ORDER, not max timestamp** (Langston r1 2): `getCompositeScore` reads `entries[entries.length - 1]` (`:900`), and `lastUpdated` is stamped inside the writer (`:210`, `:250`) — it is not an input.
- **Defaults are live values** (Langston r1 B): `hybridScore ?? 0`, `regimeWeight ?? 0`, `predictiveConfidence ?? 0.5` (`:246-249`). A durable NULL replays as `undefined`, never 0.
- `getTopPairs` (`:917`) → `getTopPairsWithPool` (`:926`): 24h window filter (`:934`), score (`:937`), excludes `|score−0.5|<0.001` and `score≤0.001`, stable descending sort — **ties keep Map insertion order, i.e. the order of each symbol's FIRST write since boot.**
- `getRankedPairs` (filter score>0) serves `/api/pairs/ranked` (`server/routes.ts:691-703`). ⇒ the `getTopPairs` order equals the ranked order minus the ≈0.5 band AND the (0, 0.001] band (`:943` requires `score > 0.001`; `:1326` only `score > 0`), so the API is a valid observable once both bands are removed.
- `finalScore` is the retired field, coalesced to 0 at both writers (#558 A2) — every composite carries a 0.4×0 term.

### 2.2 The writers (exactly two, both in `server/services/vts-runner.ts`)
- **Signal/open write** `:6164` — crypto pairs at signal time, from `tradeRecord` (carries `volZ`, `trendZ`).
- **Close write** `:4435` — all classes, from `trade`; `success = netPnl > 0`; no `volZ`/`trendZ`.
- Write guard: `caller !== 'vts'` is blocked (`telemetry-aggregator.ts`, `recordPairTelemetry` :180-210).
- **Shadow closes never write telemetry** (comment `vts-runner.ts:935`, allowlist `:4597`); twins (`mtTwin`) are excluded.
- Window-filter sites (`historyWindowMs`, at `037ad3693`): `:219` (write prune), `:659`, `:934` (ranking), `:973`, `:1101`, `:1181`, `:1240`, `:1320` (ranked); eviction `flushStaleTelemetry` `:617`. *(r0 listed `:1024`, which is not a filter site, and omitted `:659`/`:1320` — corrected.)*
- Repo-wide entry-point enumeration and the full who-writes/reads/mutates/deletes census are Step 2 work (`workflow-02` §9.5(a)); the two writers above are the census so far, labelled **NOT RE-READ** until then.

### 2.3 Spot checks — the design holds (snapshot `snap1`, `/api/pairs/ranked`, 2026-12-02T17:04:33Z, 134 pairs: crypto 8, xStock 126)
| symbol | rank · score | durable row | reproduced | event-time offset |
|---|---|---|---|---|
| POPCAT/USD | 1 · 0.4555 | crypto open, `opened_at` 14:53:05.396; h 0.95, rw 0.77323, pc 0.15840 | 0.3·0.95 + 0.2·0.77323 + 0.1·0.15840 = **0.45549** ✓ | telemetry 14:53:05.495 = open **+99 ms** |
| ARKG/USD | 90 · 0.3512 | xStock non-twin close, opened 15:02:05.096; h 0.7304, rw 0.56991, pc 0.18095 | 0.21912 + 0.11398 + 0.01809 = **0.35120** ✓ | telemetry 15:49:04.927 = `closed_at` 15:49:04.960 **−33 ms** (telemetry precedes the durable close) |

**Unexplained, must be modelled or named:** a third ARKG row (opened 15:08:56.244, h 0, rw 0.797, pc 0.4009, closed 15:49:05.643) did NOT move telemetry. Candidate causes (shadow, a different close path, a later write overwritten in order) are hypotheses until Step 2 reads them.

### 2.4 Boot and comparable window
Serving deploy `dffd30c0e0eb353124ae86500eae5c25c61075d6` (2026-12-02T11:45:10Z), process start 11:45:00Z, restart 719. The in-memory map began empty then, so **exact reproduction is graded over `[boot, T]`**; a real restore would replay `[T−24h, T]`, which the same reader produces. A snapshot after the next restart (the 22:15Z slot) is the empty-map control.

---

## 3. Method

1. **Extract** (read-only, `dt-sql` stdin): every non-shadow, non-twin VTS open (crypto) and close (all classes) in window, with the score inputs, class, epoch, event time; join the close outcome from `exit_decision_archive` (`exit_price IS NOT NULL`, `captured_at` ≈ `closed_at` within 1 s).
2. **Replay** offline through the real `TelemetryAggregator` with a controllable clock — reuse, never fork, the ranking code.
3. **Compare** against ≥2 live snapshots across `[boot, T]`: set, order, score (4 dp), `lastUpdated` within tolerance. ⇒ **Tolerance:** ±1 s on event time, because the telemetry timestamp is not durable (measured +99 ms open, −33 ms close); ties ordered by first-write are graded separately and reported.
4. **Mutate** (objective 3) and require failure.
5. **Report** field table (objectives 4-5) and join coverage with denominator.

Change-class `non_architecture`: no runtime change. Step 6 (deploy) and Step 7 UI navigation are judged at Step 2 — the harness runs offline and nothing deploys; the snapshots are read from the staging API and the ranking page is NOT the main Dashboard (its host page is checked at Step 2 before any UI step).

---

## 4. Provenance read (§9.5(b))
- Telemetry ranking introduced under Directive 10.8 (`ed9b10ab0`); `c5afe0134` added the caller guard and the restart flush.
- **Why the map is empty after every restart — THREE independent reasons, recorded at `RUNNING_ISSUES` `#624` (Langston r1 C; r0 named only one, wrongly as the cause):** (1) the class method `rehydrateTelemetryState` (`telemetry-aggregator.ts:788`) has **zero callers** — that, not paper mode, is the cause; (2) even if wired it loads `mode: 'live'` only, so it would restore nothing in paper mode, and the entry it builds sets **no `assetClass`**, so it is excluded from the class vote by construction; (3) the **module-level function of the same name** (`:1656`) restores only `cascadeHistory` and sets `rehydrated = true` (`:1667`) whenever the state file exists, which would suppress the method even if wired. The shared name is how this gets mis-stated; it bears on objective 6 and on KD-119's repair-then-delete duty.
- `bridge/canonical/` covers the ideal pool only as "Top telemetry scores" (`Execution_Flow:353`, `Phase_11:293`) and is **silent on restart behaviour — that silence is itself a finding** (recorded, Step 10).

## 3a. Conditions from Langston's scope review (r1, Discord `1577735891340890163`, PROCEED TO STEP 2 WITH CONDITIONS) — all accepted; Step 2 carries each
1. **Window:** `[boot, T]` is the exactness window; transfer to `[T−24h, T]` is NOT implied. Add a **coverage-only** run over `[T−24h, T]`: rows per `exit_decision_archive` daily partition (cutover 2026-12-01, `daily-partition-cutover.ts:68`), the retention tier read (`b75-retention-sweep.ts:221`), and any gap at the 12-01 boundary.
2. **Time axis replaces the ±1 s band as the ordering instrument:** name the clock-faking mechanism (no runtime-file edit — objective 6); replay in strictly ascending reconstructed event time with a **monotonicity assertion**; **per-writer signed offsets** (open +, close −), not a symmetric band; measure and state the **minimum same-symbol inter-event gap** in window; **positive control: an event at T−25h must be pruned and absent.** Tolerance applies to the `lastUpdated` comparison only.
3. **Mutations:** mutation 2 inserted at its true ascending position, not appended; **pre-register per mutation the field expected to differ, before the run.**
4. **Snapshots:** all snapshots in one comparison from ONE process start; a restart mid-collection voids the set. File the `open` row in `DEPLOY_WINDOWS.jsonl` in the Step-2 commit (KD-56) or state there why it is not an observation window. Ranked-page host checked before any UI step.
5. **"Exactly two writers"** goes to a fresh reader as an absence claim, with a positive control (both writers and the `caller !== 'vts'` guard at `:206`) and former filenames (P19-B-RENAME).
6. **A — chain observable:** set + order + score tests only the LAST entry per symbol. Add `/api/telemetry/summary` (`routes.ts:673-680`) → `pairCount` + `totalSamples`; grade `sampleCount`/`successRate` inside the harness. "Close success" enters only `successRate` (`:253-255`), which `/api/pairs/ranked` does not return.
7. **B — objective 4 table gets a third state:** absent-at-write-and-defaulted, carrying the default.
8. **E — archive join:** key join if the archiver carries a trade id (`exit-decision-archiver.ts`, Step-2 read); if not, pre-register the mis-join rate with its denominator and name the 1 s window a defect, not a method (two ARKG closes are 683 ms apart).
9. **G — join coverage pre-registered:** the PROCEED level and the named-finding level stated before measuring.
10. **H — empty-map control:** bounded by Δ before the new process's first VTS write, emptiness read from the snapshot's own content (`pairCount` 0), with a fallback named if the restart does not happen.
11. **Third ARKG close is load-bearing:** had it written, ARKG reads 0.19949 not 0.3512. Add the candidate `[11.4C.1][BLOCKED]` log line (`:207`) to its investigation.

## 5. Governance gaps found (fold into Step 10)
- **System Impact Map §7.6** records the KD-119 row-2 duty but never states that the in-memory telemetry map is empty after a restart, nor the composite formula.
- **System Manual §10** says "ranked by score" without the formula, lists `volZ`/`trendZ`/`successRate` as ranking inputs, and still lists Pool-Level Aggregates and `getPoolPerformanceComparison`, which B-ARM-REMOVAL deleted.
- DISPOSITION (both): folded into this batch, Step 10.

## 6. Constraints the replay must REPRODUCE, not fix (objective 6)
- `#597` (plan row 138, CC-B) and `#1024` (plan row 19, CC-A — `pairTelemetry`). The replay reproduces current behaviour including these; any fix stays with its owner.
- Restart duty (KD-119 row 2: repair the replay duty, then delete the old body) stays where Coltrane's §8 ruling placed it — this batch supplies its evidence, not its implementation.

## 7. Objective-4 candidates already visible (to be proved or struck at Step 2)
1. Fire-and-forget archive writes can be lost → a close with no outcome row (join coverage measures it).
2. Event time is not durable (±ms offsets above).
3. `volZ`/`trendZ` absent from durable rows (they do not enter the composite, so ranking is unaffected; named for completeness).
4. Same-ms ordering / tie order = first write since boot — reconstructable only if event order is.
5. BTC absent from the ranked set (benchmark path) — confirm before grading set equality.
6. The non-writing third ARKG close (§2.3).

## 8. NOT RE-READ (load-bearing claims not yet sent to a fresh reader)
- "exactly two writers" (§2.2) — mechanism/absence claim; Step 2 census + mode-B reader.
- "signal-time `tradeRecord` score fields equal the open row's saved fields" — hypothesis behind the POPCAT match; one row is not a population.
- "shadow closes never write telemetry" — read at the code (`:935`, `:4597`), not yet re-derived on rows.
