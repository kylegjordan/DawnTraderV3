# B-DEAD-CODE-REACHABILITY-CENSUS — scope intake

change-class: non_architecture

Owner INFRA Codex · reviewer Coltrane · Step 1 draft · Sprint to Live row 78 · MASTER_PLAN Infra item 6.

## Decision and boundary

Determine which legacy items can safely wait until after live under KD-16. An item can wait only when the evidence shows isolation from both paper and live trading. Direct order paths, exits, guards, inputs consumed by trading, and shared state or resource effects can all defeat isolation. A gap in the evidence never qualifies an item for deferral. PM coordinates placement under the Sprint to Live intake rule. The owners of the existing removal and mitigation batches retain their assignments.

KD-215, KD-207 r4 §3 and row 78 allow this first independent slot after 19b starts. Kyle's Dec 18 directive places actionable P10 launcher work and row 19c work first. This scope authorizes repository and approved retained-evidence reads for the census. Any further runtime evidence needs its existing clearance. The census makes no code removals, service or configuration changes, database writes, app requests, or deploys. Preserve P10 Step 9, row 19b observations, row 19c Step 3 and the row 124b protected slot.

## 1. Reconcile the registered population

The intake is pinned at `0c5f29adef7489b4c3f8d4253b400fafede446ad`. Row 78's historical 22-item wording at `4f3668af2` names 17 after-live entries and five removals. The source at that ref already displays six adjacent removal rows, 79 through 84. The current source adds row 84a and explicitly includes #1254. Count actual entries in the sources below. Several entries have related code or existing owners, so the count is of intake records.

| Source | Count at pinned ref | Entries |
| --- | ---: | --- |
| Sprint to Live, rows whose removal is referred to the census | 7 | 79 legacy trading engine, 80 dead SQE copy, 81 trailing-percent exits, 82 #589 calibrated-profit calculator, 83 first-generation Kraken WebSocket residue, 84 #218 legacy fee function, 84a #1236 one-time VTS file purge |
| PRE_LIVE_SPRINT, Legacy and dead-code cleanup | 26 | #1086, B-AI-CHAT-REMOVAL residual, #1267, #1264, #1263 residual, B-JANUARY-LIMB-CLEANUP, #422, #1042, #507 rider, #1055, #154, #518, #528, #537, #625, #686, B-ASSET-CAPS-REMOVAL, B-ORPHAN-ROOT-SCANNER, B-SCANNER-DEDUPE-DEAD-TABLE, 16.2, 16.3, 16.4, 16.5, 16.8, 16.9, row 3n.b |
| Explicit row 78 addition | 1 | #1254 regime archiver, including writer, scheduler, route and client consumers |

Total 34 source entries. Keep #686 as an existing governed disposition and cross-reference ANALYST's KD-248 receipt. Keep the separately placed AI chat action removal, #1263 active work, and normalizer (row 80a) outside reassignment. For overlapping sources attach the same evidence to both entries and record the reason. Cross-check sub-items in broad entries against their own frozen lists before grading. A broad entry with unidentified parts cannot pass as isolated.

**Verification.** Recount the two plan files at the pinned ref and reconcile one stable identifier per source entry. The count fails if an added or closed item disappears, appears twice in the same lane, or is treated as an independent disposition where it already has a governing owner. Record any mismatch or overlap and its source. Evidence is the numbered census matrix in the Step 2 pre-audit.

## 2. Establish trading reachability with reproducible evidence

For each retained candidate, identify original intent and present behavior, distinguishing code or configuration that names it from an entry point that can reach it. Map import and call edges, mounted routes and UI callers, boot and recovery entry points, worker registrations, package commands, deployed scripts visible in approved records, scheduling and mode or configuration conditions. For data or file writers, inventory surviving readers and trace their downstream decisions. Check effects through shared resources only where a credible mechanism has a bounded witness. Trace paper and live separately, including VTS or historical state entering either mode.

Use the System Manual and System Impact Map for declared architecture and boundaries. Use exact source and proof of registration for present behavior, and use the BATCH_CATALOG, RUNNING_ISSUES and introducing commits for recorded intent. At audit, follow each tool hit to its caller or explain why it is irrelevant. Check literal routes, package and shell entry points, historical names, independent runtime registrations and state readers separately from TypeScript references. Keep missing or ambiguous access and dynamic configuration explicit.

**First architectural and provenance check.** The System Manual's Regime Archiver section records VTS metric preservation for Phase 12. Its route-mounting section records the router mount via `server/routes.ts`. The System Impact Map and Batch 70.2 catalog record the intentional scheduler deprecation and retention of historical readers. Commit `5617ad723` records the directive: “the old regime archive (logs/regime_archive/) should be deprecated since B70 captures the same metrics at higher granularity.” At the pinned ref the bootstrap call is commented out and the router is mounted. The router body still has three authenticated POST handlers. The `/trigger` handler calls the archival writer directly and the Machine Learning page contains a caller. The other POST handlers verify archive integrity and compress older archives. This checks the retired scheduler and the surviving static entry points. Audit the archive outputs, their consumers and any trading dependency before grading paper or live effects. The introduction `a1b44622d` records preservation of regime metrics for reporting and the Regime Archive panel.

**Verification.** The static trace must find the mounted #1254 writer route while identifying its commented scheduler separately. Use the registered #578 manual live-close branch, which calls the legacy engine, as a second known connected case. At audit, prove the fixture exercises the exact branch and distinguish that edge from a naturally used close in live mode. Add an inert synthetic case and an intentionally omitted entry point or shared-state reader to prove the census detects a missing edge. Run controls offline with synthetic or already authorized retained evidence. An absent log, a disabled default, a missing client caller, or zero results from name search alone never proves isolation. If a necessary route, flag or state reader cannot be evaluated, mark that evidence gap and the owner who can supply it.

## 3. Produce the KD-16 handoff

Record one evidence-linked finding for each candidate and its paper/live disposition. A verified trading effect or unresolved isolation enters PM's before-live decision path under KD-16 and Sprint to Live §2. A verified isolated item may remain after live. Maintain existing owner and batch assignments, including any independently approved placement. A candidate already removed at the pinned ref needs evidence of the removal and of surviving state consumers, if applicable.

**Verification.** The handoff reconciles the entire approved population. Every item has its scope, owner, exact evidence, separate paper/live assessment, residual uncertainty and disposition. Coltrane independently rederives at least one reachable path and one isolation claim or evidence gap from their underlying source. The handoff fails if any entry is ungraded, unsupported, or silently moved. This scope produces the evidence and recommendation. Removals retain their own review and authority.

## Step 1 return

Intake started Dec 18. Before scope dispatch, reconcile overlapping and already adjudicated source rows, finish the relevant architectural and provenance anchors for the full proposed population, and reread the numbered verification criteria against those anchors. The Step 1 scope is open for Coltrane review after that preparation. No census verdict is recorded in this draft.
