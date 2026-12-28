# B-OUTCOME-CORPUS-CAPTURE (row 103) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. Lands only after 103 is live and its Step 7 read (P6) is done.** Written offline 2026-12-24 at PM's request. Code cited at `origin/migration/aws-supabase`. Change-class: **architecture**. Each item closes a governance gap the pre-audit flagged (G1-G6) or a Step 2/4 carry. ⚠️ **G5 depends on deploy order:** row 99a (`B-VTS-CRYPTO-DI-CARRY`) reconnects the crypto DI carry that G5 describes as dropped (A9 is slotted as 99a). Write G5's crypto half for whichever is true at 103's Step 10.

## 1. System Manual corrections (in place)
- **G2 (`:12034`):** `logs/virtual_trades/*.jsonl` → `logs/virtual_trades/<YYYY-MM-DD>.json`.
- **G3 (`:12363`):** "partitioned monthly" → "monthly to 2026-11, daily from 2026-12-01".
- **G4 (`:12378`):** the VTS call site cited as `vts-runner.ts:~L2161` → re-read at the deploy ref (`:3412` when drafted).
- **G5 (`:1128-1136`, kernel DI provenance):** capture now records `kernelDiInputAtOpen` (the value the kernel used, its documented default 50 when no lane DI) and `kernelDiProvenance` (`measured` / `defaulted`), separately from `diAtOpen` (the trailing engine's stand-in) and `diAtOpenProvenance`. **Crypto carry:** if 99a is NOT live, say the scanner DI carry is dropped at `vts-runner.ts` and the crypto kernel input is the default (open until 99a); if 99a IS live, say the carry is restored by 99a. **xStock:** strike any "no real-DI source" wording; xStock has a lane-native DI (IMF evaluator) since `#500`, and `realDiAtOpen` now carries it (`laneRealDi ?? null`).
- **C-10, new line beside G5:** **the two lanes' `realDiAtOpen` are different formulas under one name.** Crypto's is trend-straightness, direction-blind (`analysis-utils.ts`); xStock's is signed direction, `(net/abs)×50+50` (`imf-evaluator.ts`). Never pool or compare them across lanes.
- **Provenance flags (P3):** every VTS and paper open records, beside each stand-in input, whether it was `measured`, `defaulted` or `missing` (`input-provenance.ts`, `stampInput`; a measured 0 is measured). Values unchanged, record-only.
- **G6:** the trade file sink (`logs/virtual_trades`) has eight readers and is now covered by disk-file tiering: files older than `data_lifecycle.disk_file_hot_days_virtual_trades` (92) move to the archive, never the current UTC day, fail-closed per spec (a missing key skips this spec only, no fallback to the global 35). A nightly guard checks, before selecting, that no file still needed by the factor replay's pending or old-label rows would move. An operator relabel run over a tiered date rehydrates first (`b75-rehydrate.ts --disk-file`).

## 2. System Impact Map
- **G1 (`:2405`):** exit archiver "LIVE — pending first close event" → live, writing since 2026-05; `state_snapshot.schema_version` 2 (set after the caller spread), carrying the open-time inputs and their provenance (VTS and paper).
- **G6, file sink entry:** its eight readers; disk-file tiering covers it; **the folder path is defined in three independent places** — `factor-replay-core.ts:60`, `vts-service.ts:173`, and a hardcoded absolute path at `drift-dashboard-aggregator.ts:61` — so a move must change all three.
- **C-9 coupling line:** a tiered file makes the archive arms unreachable to the rescore (which refuses) and leaves the drain as the unguarded reader.
- **New table `outcome_corpus_capture_ledger`** (P4e): per-minute written / lost counts for the exit archive (VTS and engine) and the paper closed-trade input merge (`CLOSED_TRADE_MERGE`), zero minutes included; a sibling of the refusal ledger, not a reuse of it.

## 3. Other rows
- `STORAGE_POLICY` F.2: the file sink's size and "no backup" line updated, and its tiering recorded.
- `STORAGE_POLICY` §3 (and §9A if it applies): a row for `outcome_corpus_capture_ledger`. It is registered `archive: true` in the retention sweep (`server/scripts/b75-retention-sweep.ts:306`, `minute_start`, `outcome_corpus_capture_ledger.hot_retention_days`) but has no STORAGE_POLICY row (absent at `a7021a89c`; the same search finds `signal_eval_archive` 6 times). Under §2.5 a table absent from §3 is unreviewed, and a missing retention key aborts the whole sweep, so the row states the key, its seeded value and the archive tier. Routed by Langston at row 1e Step 1 (`1587110162781708299`, disposition 2), relayed by OLD (`1587112318536388762`, 14:17:44Z).
- `PHASE_19_PLAN` 2.4g-4 member (iii): annotate the xStock `realDiAtOpen` fill and the C-10 formula difference.
- `RUNNING_ISSUES` `#596`: settled per P7 (the exit archive is authoritative for filled non-twin closes; the file sink for twins and never-filled).
- `SPRINT_TO_LIVE_PLAN` row 103 (line 455 when drafted): QUEUED → the live state.
- Row 103 key seed owes both C-7 floors at enablement.
