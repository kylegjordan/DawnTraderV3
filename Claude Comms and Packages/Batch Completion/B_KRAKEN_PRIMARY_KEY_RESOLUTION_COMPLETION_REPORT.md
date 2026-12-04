# B-KRAKEN-PRIMARY-KEY-RESOLUTION — COMPLETION REPORT

Sprint row 14a · owner CC-C · change-class `non_architecture` (Coltrane ruling, alert `359913cf`, filed in `GOVERNANCE_EXCEPTIONS`) · issue `#1146` gap (2).

## Left open — stated first

Nothing in scope is left open. Two items leave the batch with a declared home:

1. **Whether a cold-only ratio is worth re-reading at all.** Langston's Step-8 point 3: on the accept-source axis the ratio is 1.000 by construction, so its only informative content is a refusal rate. **DISPOSITION: decision required — no work, on Step-8 record `4d3cce6d5`.** It is a scope question for Kyle's list through PM; nothing is folded here and nothing runs until it is slotted.
2. **`#1229` prerequisite.** Before anyone changes `REVERSE_ASSET_TRANSLATIONS`, the key-parse refusal (`AssetSymbolKeyRefusal`) thrown at `price-cache.ts:1035` must be caught. **DISPOSITION: added to `#1229`** (owner: whoever builds `#1229`), recorded in `RUNNING_ISSUES` and the shared `MEMORY.md`.

## What the batch was for

The live price cache takes crypto quotes from several writers (the Kraken WebSocket feeds and four REST writers). Two things could not be measured: whether a REST write ever replaces a newer WebSocket bid/ask pair with an older one, and, per symbol, how often the level-basis funnel accepts a quote from the REST adapter when that adapter is the symbol's only writer (the "cold-only" ratio from `B-REST-SIDES-TO-CACHE` V6). The batch adds those two readouts. It changes no price choice, routing, admission, order or setting.

## Objectives

| # | objective | result | evidence |
|---|---|---|---|
| 1 | Count REST writes that replace an incumbent WebSocket pair with an earlier pair, per actual cache key, on both write paths | **YES** — narrowed per Step 8 | Fixtures 29/29 on staging at the deployed sha; `<`→`<=` mutation killed at Step 3 (positive control). Live at Langston's 00:51:25Z read on pid 3336203: rest_poller 2,715 eligible / 0 inversions, rest_adapter 208 / 0. **rest_batch and rest_engine are ungraded for want of opportunity**; rest_batch reach is entailed by the shared `storeRow`, not observed. |
| 2 | Make the V6 cold-only ratio formable by canonical symbol inside the existing funnel, preserving the aggregate contract | **YES** | 1,352 covered symbols, 0 global gaps, 10/10 reconciliation rows. Captured grade: XRP/USD, `active:crypto_spot:active_signal_birth:ladder`, rest_adapter accepts / ladder attempts = 3/3 at 2026-12-04T00:32:09Z, pid 3336203. Every other (lane, class, stage) ungraded, stated as ungraded. Default endpoint and the 15-minute JSONL snapshot keep their prior shape (top-level keys and 16 row fields unchanged). |

Scope boundary held: no change to admission, resolution, price choice, routing, recency limits, orders, settings, schema or history.

## Steps and evidence

| step | result |
|---|---|
| 1 Scope | PROCEED at `e814538d4` |
| 2 Pre-audit and plan | PROCEED 2026-11-25 22:44:27Z at `c0e7c06d1` |
| 3 Implementation | Focused fixtures incl. mutation controls; TypeScript at the 314-signature baseline |
| 4 Code review | Coltrane PROCEED at `fa48f737b` (2026-11-25 23:37:40Z, 114 focused checks); route (b) re-cut `282dbcdeb` on the serving sha `a885776ab`, Langston PROCEED on the single gate (`B_KRAKEN_PRIMARY_KEY_RESOLUTION_RECUT_REVIEW.md`) |
| 5 CI | Run 47229200750 at `282dbcdeb`: TypeScript Check, Test Suite, Build, Docker Build — 4/4 success |
| 6 Deploy | `dt-deploy` 2026-12-04 00:28:27Z, pid 3336203, restart 723, `--by cc-c` |
| 7 CC verification | `56ecb8b9b` — fixtures on staging, live readouts, UI pages in Claude-in-Chrome rendered unchanged (Crypto and xStock Filter Diagnostics) |
| 8 Langston verification | PROCEED, Discord 1578213705081028619, recorded `4d3cce6d5`; board Review = Approved |
| 9 Iterate | No objective unmet; nothing to iterate |
| 10 Governance | `1e1db3088` (ledger below) |

## Governance files changed — copied from the Step-10 ledger

CHANGE-CLASS: non_architecture

| document | verdict | line |
|---|---|---|
| Scope | ✅ existing | Written at e814538d4. |
| Pre-audit | ✅ existing | Step-2 review folded at c0e7c06d1. |
| Completion report | ✅ | This file. |
| BATCH_CATALOG | ✅ | New entry: why, what shipped, verified, owed. |
| PHASE_HISTORY | ✅ | 2026-12-04 Step-10 entry. |
| SYSTEM_MANUAL | ✅ | New §16.5: the two crypto price-source readouts, restart-zeroes and same-process limits. |
| SYSTEM_IMPACT_MAP | ✅ | S27 writer/reader census re-derived; #1146 note rewritten; new S31 row. |
| CHANGES_AND_FIXES | ✅ | FIX-2026-12-04-A. |
| RUNNING_ISSUES | ✅ | #1146 gap (2) discharge, #1076 ruling (b) first use, #1229 prerequisite (disposition 2, owner whoever builds #1229). |
| POST_AUDIT_ROADMAP | N/A | No roadmap item moves; telemetry only. |
| DELETED_COMPONENTS_LOG | N/A | Nothing removed. |
| ADJUSTMENT_FRAMEWORK | N/A | No tunable, threshold or epoch changes. |
| PHASE_19_PLAN | N/A — no row there | The row lives in the sprint plan. |
| SPRINT_TO_LIVE_PLAN | ✅ | Row 14a status to Step 10; closes with this report. |
| Shared MEMORY.md | ✅ | One line: the #1229 prerequisite. |
| MEMORY_CC_C.md | ✅ | Row 14a position. |
| Langston MEMORY | ✅ | 00-legacy.md: row 14a now counts REST-over-newer-WS (part sha eaa697c018a6). |
| T1 · the four session task lists | ✅ mine / N/A — not mine ×3 | `CC_C_SESSION_TASK_LIST.md`: row 14a status, closes with this report. CC_A, CC_B and CC_INFRA lists are not mine to touch. |
| Observation / progress report | N/A | No observation window; the readouts are standing telemetry. |
| DEPLOY_WINDOWS | ✅ | Close row at 01:11:28Z. |

Asset-class onboarding: no new learning; `ASSET_CLASS_ONBOARDING_WORKFLOW` not touched.

## Honest residual

- Both readouts are process-lifetime and **zero on every restart** by design; no figure pools across processes (System Manual §16.5).
- The cold-only cohort only shrinks within a lifetime, so the one grade is a captured one-off on one symbol and one ladder stage. A later grader run returning no grade is expected, not a regression.
- rest_batch and rest_engine inversions were not observed; absence there is ungraded, not zero.
- The REST counter compares local capture times only; Kraken's own observation time for REST is unavailable on this path.
- `MISTAKE: wrong-object [B-KRAKEN-PRIMARY-KEY-RESOLUTION]` is recorded in `4d3cce6d5` (Step 7 said "per REST writer" and "grade pending volume").

## Numeric deltas

PREVIOUSLY STATED (Step 7): "per REST writer", OBJ-2 "grade pending volume". NOW: two of four REST writers graded; OBJ-2 is a captured 3/3 grade with nothing owed on volume. REASON: Langston's Step-8 corrections 1 and 2.
