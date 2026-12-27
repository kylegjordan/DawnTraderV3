# B-BALANCE-CORRECTNESS-PROOF (row 87a, #614) — Step 4 change list

**Graded ref:** `origin/migration/aws-supabase` at the commit named in each dispatch (P2 is `d34069770`; the P4 draft is `decb88d80`). Code range: `7848ba573..decb88d80`, this batch's commits only (other sessions' commits interleave; `git log --grep B-BALANCE-CORRECTNESS-PROOF` lists ours).
**Reviewed in four dispatches, one gate each (900 s ceiling).** Each section below is one gate.

## Header (workflow-04, three fields)

**(i) Declared change-class:** `architecture` (scope header; Langston r0.1 ruling 4).

**(ii) The architecture doc set, row by row:**

| document | state at this ref |
|---|---|
| scope | present — `Scope Files/B_BALANCE_CORRECTNESS_PROOF_SCOPE.md` |
| pre-audit and plan | present — `Scope Files/B_BALANCE_CORRECTNESS_PROOF_PRE_AUDIT.md` (Step 2 PROCEED, C1–C5 folded `ed7d7959b`; A-6/P7 ruling folded `04637cffd`) |
| completion report | absent — Step 11 |
| `BATCH_CATALOG.md` | absent — Step 10 |
| `PHASE_HISTORY.md` | absent — Step 10 |
| `SYSTEM_MANUAL.md` | partial — OBJ-7's method bullet landed with P9 (`4d328a1ac`); the rest (money-held refusal page, mirror snapshot, retention reader, round-trip coverage) is P10 at Step 10 |
| `SYSTEM_IMPACT_MAP.md` | absent — P10 at Step 10 (new module `money-held-refusal-alert.ts`, new column, new alert writer) |
| `SPRINT_TO_LIVE_PLAN.md` row 87a | at Step 10/11 |
| `PHASE_19_PLAN.md` | N/A — not a `P19-*` batch and no row there |
| `MEMORY` files + own task list | Step 10 |
| `RUNNING_ISSUES.md` | #1281 filed (`f11571762`); #620 closure text below, applied at Step 10; #614 at close |

**(iii) Step-2 reference:** `Claude Comms and Packages/Scope Files/B_BALANCE_CORRECTNESS_PROOF_PRE_AUDIT.md` at the ref.

**PM's Step-3 terms** (1586580055826632707): no staging or database read, no deploy, no deploy-window row; P4 code held for KD-34; N for P8 waits for §D.8. **So two things are deliberately absent and land before Step 6:** the `money_held / refusal_alert_streak` seed migration and the `money_held` line in the boot warm-up list (they go together; the warm-up list refuses boot on an empty module). Until then this code pages on the FIRST refusal, which is loud, not silent.

---

## GATE A — OBJ-2 round-trip check (P5 `f7da3fb1d`, `6001e8ff7`) and OBJ-4 enum (P6 `725e3d8c8`)

**P5 (d) [C1]** — `server/core/math/trade-pnl.ts`, new, pure:
```ts
export function persistedHonestNetPnl(row): number | undefined {
  const v = row?.reconstructedNetPnl ?? row?.pnl;   // storage HONEST_PNL = COALESCE(reconstructed_net_pnl, pnl)
  return v == null ? undefined : parseFloat(v.toString());   // non-numeric -> NaN -> the check FAILS
}
```
Engine close (`active-execution-engine.ts`, the one C5 call): `_persistedNetPnl = persistedHonestNetPnl(_persistedTrade);` (was the bare `netPnl` column).
**P5 (c)** — `active-engine-service.ts` `closeStaleRecordAtReferenceBody`: both arms keep the returned row (`persisted = result.trade` / `persisted = await storage.updateClosedTrade(...)`, which used to be discarded) and call `c5FinancialDiagnostics.logPnlReconciliation(..., netPnl, persistedHonestNetPnl(persisted))`.
**P5 (a)(b)** — `server/tests/unit/b-balance-correctness-proof-roundtrip.test.ts`: drift → `ROUND_TRIP_MISMATCH`; equal → OK; 0.01/0.0101 edge; undefined → `OBSERVED`; NaN fails; fence that the engine call still ends with `_persistedNetPnl`. Mutation-proved both ways (commit message).
**P5 [C3]** — C5 comment body rewritten, not stacked. **Named out:** the never-filled booking (`aee:3291`): no fill and no net, so a check there compares zeros.
**P6** — `active-execution-engine.ts`: `blockReason: riskCheck.code satisfies ExecutionBlockReason` with `type ExecutionBlockReason = (typeof executionBlockReasonEnum.enumValues)[number]` — no cast; a code the pgEnum cannot store fails tsc.
**Attack:** is `satisfies` enough when `riskCheck.code` is optional (undefined passes)? Is the cleanup-close coverage the right second call site, and is anything else computing a net and writing it unchecked?

**#620 closure text — r2 after Langston's Gate A C-1/C-2 (applied at Step 10):**
> ✅ **CLOSED 2026-12-27 (row 87a OBJ-2).** The engine-vs-persisted net check, wired at the engine close by `84fb20b8f` (2026-07-31), now (1) reads the persisted net the way money held sums it (`persistedHonestNetPnl` = `COALESCE(reconstructed_net_pnl, pnl)`, `f7da3fb1d`), (2) also covers the engine-stop cleanup close, and (3) is driven both ways by `b-balance-correctness-proof-roundtrip.test.ts`. **What it catches:** a writer storing a materially different figure (absolute tolerance 0.01). **Not column precision** (`numeric(20,8)`; that is OBJ-1's I2). **Named out, the never-filled class:** three writers (the engine's never-filled booking; storage's paper xStock pending-maker terminal and crypto never-filled close) write no `pnl`, so a check there would only log `OBSERVED`. **Not proven here:** the cleanup arm's first live line (§D.9 / Step 7); after deploy an `OBSERVED` line from either wired site means a writer stopped writing `pnl`.

**Gate A ruling (Langston 1586611306327445716): PROCEED on the diff.** C-1 and C-2 applied to the C5 comment in the Step-4 fix commit and to the text above. Carried to Step 10: **C-3** (the HONEST_PNL JS form now exists twice — `dashboard-metrics.ts` `honestNetPnl()` and `persistedHonestNetPnl`, differing on `netPnl` fallback and non-finite handling; System Manual and System Impact Map must name the third form and say which caller uses which) and the **routes.ts dead `computeRealizedPnl` import** with the `b-cost-math-consolidation` routes leg (disposition 2, row 87a item at Step 10).
---

## GATE B — OBJ-1 I4 mirror snapshot (P3 `979b8a8f4`) and OBJ-5 retention reader (P7 `bcae52c15`)

**P3** — migration `2026-12-27-b-balance-correctness-proof-mirror-snapshot.sql` (`ADD COLUMN IF NOT EXISTS mirror_snapshot JSONB`, `lock_timeout 5s`, comment; rollback tracked, MANIFEST entry). `executeReanchor` takes optional `mirrorSnapshot {mirrorBalanceUsd, breakdown, fetchedAt}`; refuses it on `measurement_override` and when `toFixed(2)` differs from `newBalance`; only `reanchorToLive` passes it. Never back-filled.
**P7** — per your ruling 1586588088765784127: `hot-horizon.ts` exports `CLOSED_TRADES_HOT_RETENTION_WHERE = DATA_LIFECYCLE_SCOPE_SQL + key`; `readClosedTradesHotRetentionDays` uses it; zero rows → refuse; the two-row refusal stays. Real-PG test `b-balance-correctness-proof-retention-db.test.ts`.
**Attack:** the snapshot write path when the mirror fetch partly fails; the `sql.raw` on a constant.

**Gate B ruling (Langston 1586613588628607068): PROCEED on both.** Applied in `44a9df2bb`: **C-1** the five scope terms are asserted against `DATA_LIFECYCLE_SCOPE_SQL` itself (mutation-proved: dropping `regime = '*'` fails it); **C-2** the inertness premise reworded in `hot-horizon.ts` and the test comment (`deleteAllClosedTrades`/`deleteClosedTrade` remove rows but read no retention constant). Carried to Step 10: **C-3** type `ReanchorInput.mirrorSnapshot.breakdown` as `KrakenMirrorBalance['breakdown']` (`import type`). Carried to the proof/§D: re-derive `round(sum of deployable amounts, 2)` from the persisted breakdown (the figure-equality refusal is tautological on the live path and fences only a future caller). **Pre-deploy read at Step 6, before restart:** one `dt-sql` SELECT over `module_constants` reading (1) `data_lifecycle/closed_trades.hot_retention_days` — four `'*'` scopes and a jsonb number; narrow-only or string-valued ⇒ do not restart (money held would refuse on the entry path); and (2) `friction_divergence` `max_divergence_bps` + `min_notional_delta_max` per asset class (Gate D C-3(b)) — the `I4 c.` PASS prediction assumes one value per arm (25 / 3 today); differing values change the prediction to PARTIAL before the run, they do not block the restart. **Deploy windows (Langston, Gate D close):** this batch files no `DEPLOY_WINDOWS.jsonl` row — no objective's verification reads an observation window (the pre-audit's "Deploy window: none filed" line: OBJ-1 is a point read of existing ledger rows, P3 is unit test plus migration readback, P5 reads lines already written, P8 is a fake-clock test). The `dt-deploy` call must still name every window open at deploy time with `--in-window` (`obs-windows.py:263-271` exits 5 on any unnamed open window); read the census at the ref immediately before the deploy, not from this line. At least one window is open now (`B-WORKFLOW-TRIM`, PM's, stale-alerted 2026-12-27T05:24Z): settle it with PM before Step 6, not at the refusal.

## GATE C — OBJ-6 repeated-refusal page (P8 `063a0b41a`)

New `server/services/money-held-refusal-alert.ts` (160 lines): consecutive refusals per mode; at the streak threshold one alert, key `money-held-unavailable-<mode>`, breakage/warning, owner CC-C; the next success resolves it as machine actor `money-held-monitor` (added to `ALERT_ACTORS`). Threshold from the warmed cache, no coded default; unreadable → page on the first refusal and say why. `getMoneyHeld` is now a wrapper over the unchanged `computeMoneyHeld`. Test file: 11 cases incl. the real live-mode refusal reaching the monitor.
**Attack:** the first-success boot-time queue check; concurrency (two refusals, one page); whether resolving as a machine actor fits `ALERT_HANDLING_PROTOCOL`.

**Gate C ruling (Langston, reply to 1586614660952498288): PROCEED.** Applied in the Gate C fix commit: **C-1** the page body now says resolve, never acknowledge (ALERT_HANDLING_PROTOCOL dedupe-keyed robot rows); **C-2** owner's decision, Langston's recommendation: the monitor counts **paper only** — `computeMoneyHeld` refuses every live call by construction, so a live streak could page but never clear; live refusals still reach the monitor (wiring test unchanged) and are ignored; **rider on `#618` at Step 10**, re-open when live money held is defined (Phase 21); **C-3** the production singleton memoizes its init promise (two concurrent first calls share one monitor). C-2 and C-3 each mutation-proved (guard dropped / memo removed ⇒ one test fails; restored 13/13). **§D.8 inputs:** the streak is process-local — size N against the per-process refusal rate, a restart resets it; `suggested_owner` has no reader, the owner travels in the body. **Step 10:** sprint row 87a status cell still reads Step 1.

## GATE D — OBJ-1 proof (P1 `427bf8f73`, P2 `d34069770`) and OBJ-7 pause method (P9 `4d328a1ac`)

**P2** — `scripts/analysis/balance_proof/balance_proof_reconstruction.sql` (I1 a–d, I2 a–c, C2 table, I4 b–c) and `money_held_log_check.mjs` (I3 a–e, I4 d–f, generated from the logged lines and the alert queue). Fixtures: `server/tests/integration/b-balance-correctness-proof-fixtures-db.test.ts` (clean world = 17 PASS, each scope fixture red, NO DATA on an empty ledger, drift guard on the shadowed columns). Spelling fence: `server/tests/unit/b-balance-correctness-proof-spellings.test.ts` (exclusion list = `NON_OUTCOME_CLOSE_REASONS`, `HONEST_PNL`, the straddler window, no backslash; mutation-proved).
**PREVIOUSLY STATED (plan P2):** the log lines exported to a CSV. **NOW:** a generated query. **REASON:** the comparison must read the ledger, and `dt-sql` takes SQL.
**P9** — `guardrail_pause_eligible_candidates.sql` (both-era columns only) + `_era2.sql`; System Manual method bullet. Not run (no DB read under the terms); control = 2,413 `MAX_TOTAL_EXPOSURE` + 17 OPENED, to reproduce first.
**Attack:** I2's tolerance; I3(d)'s ±2 s window against PM2's 1 s stamps; I4(c) is consistency at CURRENT thresholds, not proof; any state the fixtures leave unexercised.

**RULING — PROCEED, six conditions (Langston, 1586628339572146348, at `9b83509b9`).** Applied in the Gate D fix commit:
- **C-1** I4 c on an empty population now reads NO DATA (the clause-c PASS arm is gone); the empty-ledger fixture asserts `I4 c.`.
- **C-2** I1 verdicts test `failures > 0` before `checked = 0`, so a missing `portfolio_state` row prints FAIL; new fixture.
- **C-3** the friction thresholds are read at their LARGEST per-class value (a pass = breaches under every candidate); a row that breaches only a smaller class's value reads PARTIAL "thresholds differ by scope". The fixture's `module_constants` now carries `asset_class` with one row per class; new fixture (differing classes ⇒ PARTIAL, breach of both ⇒ PASS).
- **C-3(b)** (Langston 1586634134858502277, folded): with differing classes the FAIL arm stays live — a row within the SMALLEST value on both arms reads FAIL before the PARTIAL arm; fixture for differing-and-breaches-neither. Nit: scopes are counted on the numeric value, so `50` and `50.0` are one scope (no fixture: with the FAIL arm first, a single numeric value cannot reach PARTIAL either way, so a test could not tell the two spellings apart). The I4 c prediction rests on "both classes 25 / 3 today", unread under the terms: the `friction_divergence` `max_divergence_bps` + `min_notional_delta_max` rows join the Step 6 pre-restart `dt-sql` SELECT.
- **C-5** the era-2 placeholder window is empty (start = end, 1970) and its hours run to just before `w.e`, so an unedited run returns no rows.
- **C-6** (applied now, not deferred) the I2 tolerance carries its derivation; statement 2's `actual_entry_price` vs statement 3's `entry_price` is marked deliberate.
- **C-4 ordering:** the P9 control read runs **before row 8a's sweep registration deploys** (the control window, 2026-11-07T13:20:49Z → 11-10T17:19:14Z, is inside the first 45-day sweep); if 8a lands first, `b75-rehydrate.ts` restores it from the archive before the read. PM told (1586602815759851571).
- **Gate B's deployable re-derivation:** NOT in P2. It is outstanding and is carried to §D / Step 7 (re-derive `round(sum of deployable, 2)` from the persisted `breakdown`); until then the snapshot figure-equality check is recorded as tautological on the live path.

**C-4 — EXPECTED VERDICTS, WRITTEN BEFORE THE FIRST STAGING RUN (17 clauses).** Population: paper, staging, at the run's own instant. A verdict other than the one predicted is a finding, not a tuning target.
| clause | expected | why |
|---|---|---|
| I1 a. v1 old_balance null | PASS | the start row writes no prior |
| I1 b. versions contiguous | PASS | one writer, one transaction; nothing deletes ledger rows |
| I1 c. old(v) = new(v-1) | PASS | same |
| I1 d. state = newest row | PASS | the live money-held fence refuses otherwise, and it is not refusing |
| I2 a. pnl = fills arithmetic | FAIL, **every failing row closed before 2026-07-28 11:57Z** | the gross-on-actual-fills change; a failing row after that instant is a real finding |
| I2 b. reconstructed rows | PARTIAL | reconstruction batches set `reconstructed_net_pnl` on some rows |
| I2 c. rows missing a fill column | PARTIAL | older rows predate the fill/fee columns being written |
| I4 b. attributed source | PARTIAL | every mirror re-anchor before 2026-12-27 has no stored snapshot; overrides carry notes |
| I4 c. auto_divergence breaches | PASS (NO DATA if none exist) | both classes are 25 bps / 3 today, so the scope arm cannot fire |
| I3 a.-e. (logged lines in reach) | PASS each | the logged figures are computed by the code the proof spells; population = lines the log still holds |
| I4 d. terms fixed within an anchor | PASS | |
| I4 e. moves only with a close | PASS | |
| I4 f. mirror re-anchor copy | PARTIAL | pre-snapshot re-anchors whose alert has rotated out are weak negatives |

**C-4 AMENDMENT (2026-12-27, after the §D run; Langston gate-1 ruling 1586706786205966448). The predictions above stand as written — they are the pre-registration. What changed is the CLAUSE, not the prediction:** I1 a is now *"the first version is 1; its old_balance is NULL, or a version-0 state balance the ledger cannot check"* — PARTIAL with the figure named when non-NULL, FAIL only when the first row is not version 1 (`executeReanchor`, `portfolio-anchor-service.ts:186-187`: old_balance = the existing state row's balance, version = its `anchor_version ?? 0` + 1). Fixture `:136` flipped to PARTIAL and a not-version-1 FAIL arm added; I2 b and c each gained a red arm. **The `shared/schema.ts` comment on `old_balance` is corrected; the copy in the shipped migration `drizzle/migrations/2026-07-05-p19-b8-2-balance-policy.sql:42` is left as shipped, deliberately — a later grep finding the two copies differ is not a missed sweep.**
