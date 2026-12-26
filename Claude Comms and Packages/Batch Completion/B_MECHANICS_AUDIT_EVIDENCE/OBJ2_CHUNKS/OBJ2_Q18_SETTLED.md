# OBJ-2 class A — chunk Q18 settled (stratum N2, A293-A302)

Pin `8c8b46bf6`. Q18 has **no lead row** (method r3 section 2): two new readers read it independently under the same brief (`OBJ2_Q18_READER_B.md`, `OBJ2_Q18_READER_C.md`; reader C was told not to open reader B's file). Diff: `OBJ2_DIFF_NEW.py Q18`. The B:C count for the no-lead strata is kept apart from the lead chunks' A:B tally.

## Counts

| class | rows |
|---|---|
| AGREE (verdict, and log mark for RECLASS-C) | **10** (A293-A302) |
| DISAGREE | **0** |

Per-row: A-CONFIRMED 4 (A293, A294, A297, A302) · RECLASS-C 5 (A295 silent-absent / logged-throw, A296 same with a w1 on absent, A298 logged, A299 silent, A301 logged) · NOT-FAIL-CLOSED 1 (A300).

Sub-cell differences, none changing the verdict or mark, recorded not tallied:
- **A298** — reader B splits the callers: the open gate, the paper close and the stop clean-up fail closed (A); the VTS exit books the top bid without the beyond-depth penalty (C, logged). Reader C gives C without the split. The row verdict (the least safe arm) is C logged in both. Handler: `depth-gate-config.ts:75-79` / `:88-93` set `null`; VTS exit `vts-runner.ts:4359-4366` -> `vts-exit-booking.ts` `top('no_depth_config')`.
- **A301** — both say A on the boot prime and C on the background refresh (logged). Reader B adds a w2 wildcard (exchange dropped, class matches), which is a configuration line and not a C (amendment 1); reader C reads no live wildcard. Handler: `trailing-exit-controller.ts` `refreshTECConfigForClass` (`:419`).

## Handler per row

| id | settled | handler at the pin |
|---|---|---|
| A293 | A-CONFIRMED | `xstock_spot/fill-safety-config.ts:80` resolver refuses when a key is missing; no catch continues |
| A294 | A-CONFIRMED | `xstock_spot/price-liveness.ts:107` resolver refuses; no catch continues |
| A295 | RECLASS-C (absent silent, throw logged) | `data-archive/archive-config.ts:62` `refreshArchiveConfig` keeps the coded default |
| A296 | RECLASS-C (absent silent, throw logged; w1 on absent) | same function, `:71` |
| A297 | A-CONFIRMED | `execution/close-fill-contract-config.ts:74` resolver refuses |
| A298 | RECLASS-C logged | see the sub-cell note above |
| A299 | RECLASS-C silent | `exit-strategy-ablation-aggregator.ts:174` coded default in the aggregation |
| A300 | NOT-FAIL-CLOSED (flag-gated: only when `b73_replay_enabled` is on, `:93-94`) | root: `:95` declares a required-keys list that is empty and never read (one occurrence in the file), so no completeness check runs; symptom `exit-strategy-replay-service.ts:96-108`, `toNum` bare `Number(v)` (`:115-117`): `toNum(undefined)` is `NaN`, the declared `required` list (`:95`) is empty and never checked, and the config with NaN knobs is cached and returned, so a replay runs with NaN thresholds (comparisons false, variants inherit the realized exit). `b73_replay_enabled` absent reads as false (silent C); a throw returns null at `:109-111` (A) |
| A301 | RECLASS-C logged | `trailing-exit-controller.ts:419` boot prime refuses (A); background refresh keeps the previous config (C) |
| A302 | A-CONFIRMED | `core/trading/level-build-config.ts:46-48` `assertLevelBuildKnobsAtBoot` throws at boot |

**Spot-checked at the pin by me:** A300 (`exit-strategy-replay-service.ts:86-111`, text as above). Others NOT RE-READ beyond the two readers.

**Write-up item and rule-18 disposition:** the empty, never-read `required` array at `exit-strategy-replay-service.ts:95` is a dead declaration that reads as a completeness check and is not one; it is the root of A300's NFC. DISPOSITION: folded into this batch (OBJ-2 write-up finding under A300, no new row; its removal or completion rides the fix proposal the audit report puts to Kyle). Also on the "false fail-closed assurance" list beside A067 and `amr-gates.ts:174-175`.

**Running totals:** lead chunks Q01-Q17 unchanged at 5 A : 101 B : 1 neither over 107 scored (A085 proposal pending Langston). No-lead strata so far: Q18 10 agree, 0 disagree.
