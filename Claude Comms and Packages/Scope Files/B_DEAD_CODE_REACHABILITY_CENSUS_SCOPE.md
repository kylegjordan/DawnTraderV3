# B-DEAD-CODE-REACHABILITY-CENSUS — scope intake

change-class: non_architecture

Owner INFRA Codex · reviewer Coltrane · Step 1 draft · Sprint to Live row 78 · MASTER_PLAN Infra item 6.

## Decision and boundary

Determine which legacy items can safely wait until after live under KD-16. An item can wait only when the evidence shows isolation from both paper and live trading. Direct order paths, exits, guards, inputs consumed by trading, and shared state or resource effects can all defeat isolation. A gap in the evidence never qualifies an item for deferral. PM coordinates placement under the Sprint to Live intake rule. The owners of the existing removal and mitigation batches retain their assignments.

KD-215, KD-207 r4 §3 and row 78 allow this first independent slot after 19b starts. Kyle's Dec 18 directive places actionable P10 launcher work and row 19c work first. This scope proposes repository reads and already authorized retained evidence for the census. Any further runtime evidence needs its existing clearance. The census makes no code removals, service or configuration changes, database writes, app requests, or deploys. Preserve P10 Step 9, row 19b observations, row 19c Step 3 and the row 124b protected slot.

## 1. Reconcile the registered population

The intake is pinned at `0c5f29adef7489b4c3f8d4253b400fafede446ad`. Row 78's historical 22-item wording at `4f3668af2` names 17 after-live entries and five removals. The source at that ref already displays six adjacent removal rows, 79 through 84. The current source adds row 84a and explicitly includes #1254. Count actual entries in the sources below. Several entries have related code or existing owners, so the count is of intake records.

| Source | Count at pinned ref | Entries |
| --- | ---: | --- |
| Sprint to Live, rows whose removal is referred to the census | 7 | 79 legacy trading engine, 80 dead SQE copy, 81 trailing-percent exits, 82 #589 calibrated-profit calculator, 83 first-generation Kraken WebSocket residue, 84 #218 legacy fee function, 84a #1236 one-time VTS file purge |
| PRE_LIVE_SPRINT, Legacy and dead-code cleanup | 26 | #1086, B-AI-CHAT-REMOVAL residual, #1267, #1264, #1263 residual, B-JANUARY-LIMB-CLEANUP, #422, #1042, #507 rider, #1055, #154, #518, #528, #537, #625, #686, B-ASSET-CAPS-REMOVAL, B-ORPHAN-ROOT-SCANNER, B-SCANNER-DEDUPE-DEAD-TABLE, 16.2, 16.3, 16.4, 16.5, 16.8, 16.9, row 3n.b |
| Explicit row 78 addition | 1 | #1254 regime archiver, including writer, scheduler, route and client consumers |

Total 34 source entries. Keep #686 as an existing governed disposition and cross-reference ANALYST's KD-248 receipt. Keep the separately placed AI chat action removal, #1263 active work, and normalizer (row 80a) outside reassignment. For overlapping sources attach the same evidence to both entries and record the reason. Cross-check sub-items in broad entries against their own frozen lists before grading. A broad entry with unidentified parts cannot pass as isolated.

**Verification.** Recount the two plan files at the pinned ref and reconcile one stable identifier per source entry. The count fails if an added or closed item disappears, appears twice in the same lane, or is treated as an independent disposition where it already has a governing owner. Record any mismatch or overlap and its source. Evidence is the numbered census matrix in the Step 2 pre-audit.

## Architecture and existing dispositions

The declared architecture below supplies the intended roles and the boundaries to verify. Source findings are for the pinned intake ref.

| Population | Declared architecture and original role | Scope treatment |
| --- | --- | --- |
| Rows 79–82 and 84, #518, #1086, #1042, 16.4 | System Impact Map §§4.2, 4.3, 6.1–6.5 and 7.1–7.3. System Manual sections Signal Quality Evaluator, Fee Model, GuardrailPolicy, SafetyGuardrails, VTS Service and ML Calibration. Legacy engine execution, SQE admission, trailing exits, VTS calibration and fee computation came from separate decision points. The policy list and disabled LPCP block arose in safety enforcement; #1042 is a recorded calibration authority flag. | Prove paper and live admission, manual and automatic exits, fee and guard sources and the corresponding state consumers separately. The active engine and canonical SQE are controls. The obsolete code is ungraded pending the census. |
| Row 83, #507 rider, #422, B-ORPHAN-ROOT-SCANNER, B-SCANNER-DEDUPE-DEAD-TABLE | System Impact Map §§2.1, 3.2, 10.2 and 11.1. System Manual Kraken adapter, FX5 Scanner and database definitions. The old handlers received prices or scanner events, the diagnostic reported throughput, and the old dedupe consulted a legacy trade table for already-open positions. | Separate current Kraken/FX5 entry points from older modules and diagnostic or schema names. Follow a file or table's readers independently of its writer. Keep the #507 removal record as a control, then reconcile the stale intake line. |
| Row 84a, #1254, #686, B-JANUARY-LIMB-CLEANUP, 16.8 | System Impact Map §§6.3, 7.1–7.3 and B70.2. System Manual VTS Service, ML Calibration and Regime Archiver. The #1236 purge was a one-time VTS file rewrite, #1254 preserves regime metrics, and the January limb was telemetry and rehydration. Phase 16.8 retains the shared adjustment sink used by other writers and the archiver. | Trace VTS files into any active loaders, caps or calibration and track shared outputs under both rows. #686 remains ANALYST's governed weights transition. Audit only the separately named 16.8 limbs and their boundaries. |
| B-AI-CHAT-REMOVAL residual, #1264, #528, 16.5 | System Impact Map §§10.2–10.4, 11.3–11.4 and its B-AI-BRIEF-OFF entry. System Manual Application Shell, Page Inventory and Automation. Chat, brief and legacy trades page supported interaction, reporting and display. Phase 16.5 targets editor errors and includes a separately described active-code portion. | Follow mounted endpoints and downstream state. Exclude the separately governed paper-action removal and any active-code fixes in 16.5. #1264 scheduling was closed under KD-111/KD-127; include the residual manual route and readers in this intake. |
| #1263 residual, #1267, 16.2, 16.3, row 3n.b | System Impact Map §11.7 and the schema records. System Manual Chapter 11 and POST_AUDIT_ROADMAP §§16.2–16.3. These govern storage boundaries, user links, legacy schema and older opportunity-level tables. | Use the exact residue and named writer/reader definitions. Preserve the active enum alignment and the governed order for storage modularization, and keep #1267 a user-link inventory under KD-117. An unlisted migration or table stays unresolved. |
| #1055, #154, #537, #625, B-ASSET-CAPS-REMOVAL, 16.9 | RUNNING_ISSUES and the deletion records supply the individual intent. These cover reviewer memory writes, ARM telemetry, xStock freshness monitoring, deadline alert cleanup, old exposure caps and the test login limiter. System Impact Map §§3.2, 6.3 and 11.7 and System Manual Application Shell, trading guards and server-boot descriptions frame the current component boundaries. | Reconcile #154 and the #537 claim before scheduling any cleanup. Check whether remaining operational helpers share any runtime trigger with trading. For 16.9 audit the long-lived test-login fork in #936; no changes to login. |

Historical descriptions to reconcile in the census matrix before judging any affected component:

- **#507 rider.** The October 20 DELETED_COMPONENTS_LOG entry and removal commit `cdf74ab5d` pin the removal. In the exact monitor file, the prior code at `e400fed12` contains the method body. The pinned current file retains the monitor class and explanatory mention, without the method body. Preserve the shipped circuit breaker and use the exact before/after texts as a control.
- **#154 and #528.** RUNNING_ISSUES closes #154 and the ARM Removal completion verifies the original implementation archived at `e3a22c15a`. The July 17 DELETED_COMPONENTS_LOG entry describes both #528 mount replacements, and the pinned tree carries the archived old page and the current shared page. Reconcile both old intake entries against the existing dispositions and check surviving readers.
- **#537.** The stale untracked-file description and the deletion ledger differ. The exact tree contains the freshness monitor under its original path and the ledger and `c65813bcd` record its claim under #441. Keep it as an owner reconciliation. Use authorized evidence to verify how the monitor is invoked and where its output goes before grading any actual residue.
- **Root scanner, scanner dedupe and asset caps.** Phase 19 row 3n.a was absorbed and closed in row 2a0d. Its completion report and planted duplicate-clock test provide an existing removal control. Phase 19 row 3b.j's empty-table reading is a dated observation. Phase 19 row 3b records the asset-cap orphan census and its F-G-1 dependency; retain that owner's prerequisite and cite the current after-live line for placement.
- **#1254 / 16.8.** The manual archive writer reads predictive-adjustment records. POST_AUDIT_ROADMAP §16.8 narrows the proposed removal to the old calibration limb and its own calls. Preserve the shared sink, independent writers and their readers inside the evidence boundary. Keep `51c`, `77` and `85` as downstream referrals under the r4 plan, with their own scopes.

## 2. Establish trading reachability with reproducible evidence

For each retained candidate, identify original intent and present behavior, distinguishing code or configuration that names it from an entry point that can reach it. Map import and call edges, mounted routes and UI callers, boot and recovery entry points, worker registrations, package commands, deployed scripts visible in approved records, scheduling and mode or configuration conditions. For data or file writers, inventory surviving readers and trace their downstream decisions. Check effects through shared resources only where a credible mechanism has a bounded witness. Trace paper and live separately, including VTS or historical state entering either mode.

Use the System Manual and System Impact Map for declared architecture and boundaries. Use exact source and proof of registration for present behavior, and use the BATCH_CATALOG, RUNNING_ISSUES and introducing commits for recorded intent. At audit, follow each tool hit to its caller or explain why it is irrelevant. Check literal routes, package and shell entry points, historical names, independent runtime registrations and state readers separately from TypeScript references. Keep missing or ambiguous access and dynamic configuration explicit.

**First architectural and provenance check.** The System Manual's Regime Archiver section records VTS metric preservation for Phase 12. Its route-mounting section records the router mount via `server/routes.ts`. The System Impact Map and Batch 70.2 catalog record the scheduler deprecation and retention of historical readers. The introducing commit added the archiver, scheduler and router together. The later B70.2 commit records the deprecation rationale. Their complete messages are preserved below.

At the pinned ref the bootstrap call is commented out and the router is mounted. The router body still has three authenticated POST handlers. The `/trigger` handler calls the archival writer directly and the Machine Learning page contains a caller. The other POST handlers verify archive integrity and compress older archives. The recorded read-only description needs updating to match the surviving static entry points (provenance disposition 2). The evidence at this step establishes those paths and the retired scheduler. Audit the archive outputs, their consumers and any trading dependency before grading paper or live effects.

**Verification.** The static trace must find the mounted #1254 writer route while identifying its commented scheduler separately. Use the registered #578 manual live-close branch, which calls the legacy engine, as a second known connected case. At audit, prove the fixture exercises the exact branch and distinguish that edge from a naturally used close in live mode. Add an inert synthetic case and an intentionally omitted entry point or shared-state reader to prove the census detects a missing edge. Run controls offline with synthetic or already authorized retained evidence. An absent log, a disabled default, a missing client caller, or zero results from name search alone never proves isolation. If a necessary route, flag or state reader cannot be evaluated, mark that evidence gap and the owner who can supply it.

## 3. Produce the KD-16 handoff

Record one evidence-linked finding for each candidate and its paper/live disposition. A verified trading effect or unresolved isolation enters PM's before-live decision path under KD-16 and Sprint to Live §2. A verified isolated item may remain after live. Maintain existing owner and batch assignments, including any independently approved placement. A candidate already removed at the pinned ref needs evidence of the removal and of surviving state consumers, if applicable.

**Verification.** The handoff reconciles the entire approved population. Every item has its scope, owner, exact evidence, separate paper/live assessment, residual uncertainty and disposition. Coltrane independently rederives at least one reachable path and one isolation claim or evidence gap from their underlying source. The handoff fails if any entry is ungraded, unsupported, or silently moved. This scope produces the evidence and recommendation. Removals retain their own review and authority.

## Step 1 return

Intake started Dec 18. Review the 34 source entries, the preserved owner and scope boundaries, the historical overlaps and the three acceptance criteria. Confirm that the proposed audit catches the surviving archiver route and its shared state reader, and distinguishes old intake text from a removal already proved. Coltrane rules on the scope before Step 2. Broad group sub-items, exact entry-point proofs and any hosted evidence request belong to the independently reviewed pre-audit.

## Verbatim provenance records

### Introducing commit (`a1b44622dd48a04a48bafba469f9df0cc4b43b06`)

```
Improve regime archive data handling and reporting

Introduce new interfaces for regime archive records and summaries, add a `RegimeArchivePanel` component for displaying this data, update API route manifest to include regime archive endpoints, and adjust timestamps and counts in aggregated logs.

Replit-Commit-Author: Agent
Replit-Commit-Session-Id: 4ce4eda7-9328-4da9-a57f-39c864befb43
Replit-Commit-Checkpoint-Type: intermediate_checkpoint
Replit-Commit-Event-Id: bf5fb017-c849-4f91-991e-aa718bdb967e
Replit-Commit-Screenshot-Url: https://storage.googleapis.com/screenshot-production-us-central1/66dcd496-0974-4ab6-b0bf-174ce5b27c58/4ce4eda7-9328-4da9-a57f-39c864befb43/5GpcFJg
```

### B70.2 deprecation commit (`5617ad723392f2e27e101abadee8f5c94072ec02`)

```
B70.2 — gap-fill trade fields + storage size in dashboard + deprecate regime archive

Per Kyle directive 2026-05-05 review: B70 must capture every field the open/closed
simulated trades CSVs export, dashboard panels need disk-usage display, and the
old regime archive (logs/regime_archive/) should be deprecated since B70
captures the same metrics at higher granularity.

vts-runner.ts:
- exit-decision archive stateSnapshot expanded from 6 fields to 30+, mirroring
  every column in the closed-trades CSV (rawExitReason, originalStopPrice,
  latchTriggerPrice, rungTargetHistory, dollarValue, quantity, target/stopLoss,
  grossPnl/netPnl/fees, signalType/patternType/pool, filterTier, hybridScore,
  expectedEdge, decayPenalty, globalRegime, pairFriction, globalFriction,
  pairDirectionalBias[Score], globalDirectionalBias[Score], regimeWeight,
  regimeConfidenceRaw/Modulated, macroModifierValue, phase/phaseAgeSeconds,
  strategyPhaseWeight, pairIdHash, atrAtOpen)
- signal-eval admit hook features expanded from 3 fields to 25+, mirroring
  every column in the open-trades CSV with at-entry context

drift-dashboard-aggregator.ts:
- Added formatBytes helper (shared across panels)
- DataArchiveStatusResponse: per-table diskBytes/diskPretty + totalDiskBytes/Pretty
- PassiveArchiveResponse: per-universe diskBytes/diskPretty + totalDiskBytes/Pretty
- Both queries use pg_partition_tree to walk all monthly partitions and sum
  pg_total_relation_size (covers indexes + TOAST too)

analytics.tsx:
- DataArchiveSection: new "Disk" column per table + "Total disk: X.X GB" header
- PassiveArchiveSection: new "Disk" column per universe + total in header

server/index.ts:
- Regime Archive scheduler bootstrap commented out + deprecation log line.
  Reader endpoints (/api/vts/regime-archive/*) intentionally left intact —
  they serve historical filesystem JSON read-only. No new writes.
- Justification: B70 pair_scan_archive (per-pair × per-cycle) +
  exit_decision_archive (per-trade-close) + regime_factor_alternates capture
  every regime metric at higher granularity than the legacy filesystem archive.
  strategic_memory_archive DB table separately confirmed at 0 rows.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
```
