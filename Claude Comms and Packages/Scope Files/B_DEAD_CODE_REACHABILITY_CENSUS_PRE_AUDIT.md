# B-DEAD-CODE-REACHABILITY-CENSUS — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

Step 2 opening checkpoint, Dec 18 UTC. Scope approved by Coltrane at `ac9a825fe6765d2e5f62d90c9d6f30e413868221`, request `1583513891445538920`, ruling 16:04:05 UTC. The scope roster remains pinned to `0c5f29adef7489b4c3f8d4253b400fafede446ad`. This checkpoint pins the current source read to shared `5552998064cbb489204a3096219264ef1237dba2`.

## Previously stated versus now

The approved source roster has 34 records. This checkpoint does not change it. The Sprint to Live description associates three POST handlers with the archive. They invoke distinct archive-write, verify and compress functions. Include all three in the census and record each effect.

## Audit

**A1. #1254 entry points.** **NOT RE-READ — Machine Learning caller and separate direct handler-to-operation mapping.** The Machine Learning action calls the mounted authenticated trigger (`client/src/pages/machine-learning.tsx:1188`, `server/routes.ts:21234`, `server/routes/regime-archive.ts:222–239`). It calls the writer in `server/scripts/archive-regime-metrics.ts`, separate from the archive query module. Verify and compress call their own scripts from the same router at lines 241 and 260. Bootstrap is commented out in `server/index.ts:1234–1240`. The System Impact Map B70.2 at line 2431 records deprecation of scheduling and retention of historical readers. The System Manual §12 still says Active and describes Phase 12 seeding. Both records are needed to distinguish the retired schedule from the retained entry points. Complete the repo-wide scheduler, route and command census before using any count as exhaustive.

**A2. #1254 and §16.8 shared state.** **NOT RE-READ — adjustment input, its placement in the archive record, and synchronous I/O as a possible shared-resource effect.** The writer reads the predictive-adjustment log through `getAdjustments` and places the resulting count in the archive record (`server/scripts/archive-regime-metrics.ts:194–195,247`). The reader ensures its directories exist and performs synchronous listing and file reads (`server/core/logging/predictive-adjustments.ts:81–90,234–268`). The writer uses synchronous archive file I/O. Verify and compress append to the system event log (`server/scripts/verify-archive-integrity.ts:42–51`, `server/scripts/compress-old-archives.ts:32–41`), and compress can delete an original archive after creating a replacement. Their effect on any trading input or shared resource is pending enumeration and graded evidence.

**NOT RE-READ — §16.8 scope amendment and stale removal wording.** The Step 1 provenance pins the B70.2 deprecation and the introducing commit. The October 3 amendment in POST_AUDIT_ROADMAP §16.8, line 545, preserves the adjustment sink, routes, independent writers and archive reader. The same section's line 550 still describes the sink as orphaned and calls for deletion or chosen loss. Carry the amendment as the operative instruction and flag the conflicting line for the owner. Consult the canonical architecture and calibration formula as intent evidence only. Track every writer, reader, mutator, deleter and scheduler for each affected object. The code review and scratch reviewer evidence establish the named edges. Hosted use and paper/live effects remain ungraded.

**A3. Prior dispositions.** **NOT RE-READ — application of the existing owner and closure records to current audit dispositions.** Carry #537 under #441, #1055 under Infra's P-2 retrofit and #686 under ANALYST's KD-248 handoff. Preserve #507, #154, #528 and absorbed root scanner as disposition checks. Start the rest of the matrix from the approved 34-record roster. Keep duplicate sources linked while every entry has its own recorded outcome.

### #1254 output and entry-point follow-through

Read at shared `41035cdbcf41ca3e19893eef391114bd16561090`. The archive, adjustment, routing and UI source files checked at the opening checkpoint have no diff between the two shared refs. The notes below are source results, with the historical staging evidence identified separately.

| Surface | Connected source operations | Pending evidence |
| --- | --- | --- |
| Archive files and manifest | The writer verifies a temporary JSON file, renames it and adds a manifest entry (`server/scripts/archive-regime-metrics.ts:302–340`). The manifest is read by the archive views, verification, compression and scheduler status. The Machine Learning page consumes the list, summary and manifest (`client/src/pages/machine-learning.tsx:1151–1173`). The query helper reads JSON or decompresses an archived file synchronously (`server/core/archival/regime-archiver.ts:174–209`). Compression writes a gzip file, removes the original and updates the manifest (`server/scripts/compress-old-archives.ts:54–64,125–137`). The fresh-start clear at `regime-archiver.ts:346–361` is a separate deletion export. | The scoped repository search matched that clear's definition. Prove what invokes it, if anything, using the full registration and command census before grading it. Account for readers that still need historical data. |
| Shared event log | Verification and compression append before reading the manifest (`server/scripts/verify-archive-integrity.ts:144–158`, `server/scripts/compress-old-archives.ts:82–84`). Predictive-adjustment logging, recalibration and canonical bridge sync have independent append sites at `server/core/logging/predictive-adjustments.ts:217`, `server/scripts/recalibrate-predictive-weights.ts:302` and `server/scripts/sync-canonical-bridge.ts:100`. | Bound deployed readers and any pressure on the serving process. Keep the unrelated writers and the B-DISK-FILE-TIERING log-growth disposition (`RUNNING_ISSUES.md:11673`). |
| Scheduler, status and manual entry | The startup call is commented. The module still defines its schedule and startup catch-up (`server/core/archival/archival-scheduler.ts:91–151`), plus manual wrappers at lines 210–249. The status route calls `getSchedulerStatus` at `server/routes/regime-archive.ts:175–177`, while the three action handlers call their archive operations directly. | Match the current serving installation and relevant runtime entry points before grading usage. Separate retained archive readers from evidence of new archive writes. |

`RUNNING_ISSUES.md:11828–11836` is the existing #1254 home. The Nov 13 receipt covered the last dated archive and retained log intervals. The DB Pool Guard ruling withdrew the database-pool leg because the then-reviewed import closure did not touch the database. Those results do not establish current usage, filesystem or event-loop effects, or isolation from both trading modes. The canonical architecture document records Directive 11.7E in the Phase 11 history. BATCH_CATALOG B70.2 records the later scheduling retirement and historical retention.

REVIEWER: fresh claim-only read at `41035cdb` · independently traced mounted manifest, archive rename, compression, event-log writers and the historical coverage limit · confirmed named edges and both-mode evidence still open · re-derived yes.

### Missing-edge trial

**NOT RE-READ — trial design and four control results.**

An in-memory TypeScript 5.6.3 probe read the exact two Git blobs. Expectations come from the approved #1254 source paths. The positive found both edges. Removing the trigger registration refused only that edge, replacing the adjustment-reader call with an empty list refused only that edge, and an inert string-only fixture refused both. The probe checks the named source edges. Mount registration was read separately. The complete call graph and runtime behavior remain to be verified. Run this from the repository root using `node -` with the following code on stdin.

```javascript
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const ts = require('typescript');
const ref = '41035cdbcf41ca3e19893eef391114bd16561090';
const routePath = 'server/routes/regime-archive.ts';
const writerPath = 'server/scripts/archive-regime-metrics.ts';
const route = execFileSync('git', ['show', ref + ':' + routePath], {encoding:'utf8'});
const writer = execFileSync('git', ['show', ref + ':' + writerPath], {encoding:'utf8'});
function search(root, predicate) {
  if (predicate(root)) return root;
  return ts.forEachChild(root, child => search(child, predicate));
}
function functionCall(node, name) {
  return ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === name;
}
function collect(routeSource, writerSource) {
  const routeTree = ts.createSourceFile(routePath, routeSource, ts.ScriptTarget.Latest, true);
  const writerTree = ts.createSourceFile(writerPath, writerSource, ts.ScriptTarget.Latest, true);
  const trigger = search(routeTree, n => ts.isCallExpression(n)
    && ts.isPropertyAccessExpression(n.expression)
    && n.expression.expression.getText(routeTree) === 'router'
    && n.expression.name.text === 'post'
    && n.arguments[0] && ts.isStringLiteral(n.arguments[0])
    && n.arguments[0].text === '/vts/regime-archive/trigger'
    && n.arguments[2] && search(n.arguments[2], c => functionCall(c,'archiveRegimeMetrics')));
  const archive = search(writerTree, n => ts.isFunctionDeclaration(n)
    && n.name?.text === 'archiveRegimeMetrics' && n.body);
  const adjustments = archive && search(archive.body, n => functionCall(n, 'getAdjustments'));
  return { trigger, adjustments, routeTree, writerTree };
}
function grade(routeSource, writerSource) {
  const {trigger, adjustments} = collect(routeSource,writerSource);
  const missing = [];
  if (!trigger) missing.push('trigger-registration');
  if (!adjustments) missing.push('adjustment-reader');
  return missing;
}
const edges = collect(route,writer);
assert(edges.trigger && edges.adjustments);
function replaceNode(source, tree, node, replacement) {
  return source.slice(0,node.getStart(tree)) + replacement + source.slice(node.getEnd());
}
const routeOmission = replaceNode(route,edges.routeTree,edges.trigger,'void 0');
const readerOmission = replaceNode(writer,edges.writerTree,edges.adjustments,'[]');
const cases = [
  ['exact positive', route, writer, []],
  ['missing trigger', routeOmission, writer, ['trigger-registration']],
  ['missing reader', route, readerOmission, ['adjustment-reader']],
  ['inert resemblance', 'const note = "router.post with archiveRegimeMetrics";', 'const note = "getAdjustments";', ['trigger-registration','adjustment-reader']]
];
for (const [label,routeSource,writerSource,expected] of cases) {
  const actual = grade(routeSource,writerSource);
  assert.deepEqual(actual,expected,label);
  console.log(label + ': ' + (actual.length ? 'refused ' + actual.join(', ') : 'pass'));
}
```

### A4. Approved census population and first dispositions

Recounted the two intake files at `0c5f29adef7489b4c3f8d4253b400fafede446ad`. The seven removal rows are the seven named below in `SPRINT_TO_LIVE_PLAN.md:419–426`. The 26 after-live bullets are the `Legacy and dead-code cleanup` block in `PRE_LIVE_SPRINT.md:167–195`. Row 78 explicitly adds #1254 at line 418. This gives 34/34 intake records. Row 80a, referrals 51c/77/85, and the active parts of #1263 and AI chat are outside that count. Cross-references retain one row per source entry and one controlling disposition per component. The review below pins current source and current governing documents to `41035cdbcf41ca3e19893eef391114bd16561090`; dates on historical receipts bound their measurements.

REVIEWER: exact intake ref and 34-record claim · independently identify the two source populations and ownership overlaps · re-derived seven removal rows, 26 after-live bullets and one explicit addition, and found the old removal count short by one · re-derived yes.

The two REVIEWER records cover their named archive edges and intake population only. Claim-level labels below apply to repeat references, summary text and plan criteria that depend on the same evidence.

In the mode columns, **open** means isolation is unestablished. **Connected** means a source edge exists under the stated condition. **Removed** applies only to the named retired artifact. The last column names the current disposition or the evidence needed to judge it. An open item remains in the KD-16 before-live decision path until isolation is established. Owners shown below come from the intake unless the evidence identifies a controlling disposition.

| # | Registered entry and owner | Exact record or first source observation | Paper | Live | Disposition or evidence owed |
| --- | --- | --- | --- | --- | --- |
| 1 | Row 79, legacy TradingEngine (OLD) | **NOT RE-READ** (legacy paper/live branch, separate current paper close and before-live carry). #578 and `server/routes.ts:113–114,4775–4792` select the legacy engine by mode. The paper Active Trades route at `12584–12604` has a distinct current close chain. | Connected to the legacy manual close | Connected to the legacy manual close | Keep before live with OLD. Prove the static positive independently and establish serving reach and current legacy-row coverage. |
| 2 | Row 80, dead SQE copy (NEW) | Row 80 names the copy with fewer gates. Row 80a identifies the separate normalizer on known trading paths. | Open | Open | NEW identifies the exact duplicate and the canonical admission controls in both modes. Keep the 80a sequence separate. |
| 3 | Row 81, trailing-percent residue (INFRA) | Roadmap §16.6 and row 81 tie the cleanup to the older exit calculation. | Open | Open | Map older config, stored exit state and surviving automatic or manual exit readers separately from current stop logic. |
| 4 | Row 82, #589 profit calculator (OLD) | Row 82 identifies the calibrated calculator. | Open | Open | OLD supplies the declaration and any caller, stored output and P&L or calibration reader. |
| 5 | Row 83, WebSocket V1 residue (INFRA) | Row 83 identifies first-generation Kraken handlers. The #507 wrapper removal is independently governed. | Open | Open | Pin V1 registrations and routes, compare with current subscriptions and trace book/price consumers in both modes. |
| 6 | Row 84, #218 fee function (OLD) | Row 84 identifies the hardcoded default. | Open | Open | Separate legacy fee fallback from active per-mode fee tables and any error-path lookup. |
| 7 | Row 84a, #1236 VTS file purge (OLD) | **NOT RE-READ** (surviving purge route and its recorded retirement boundary). `RUNNING_ISSUES.md:11692` records a surviving one-time rewrite route. | Open through VTS readers | Open through VTS readers | Track archive, rehydrate and calibration consumers of the files. Preserve the existing governed retirement. |
| 8 | #1086 guardrail-policy residue (ANALYST) | `RUNNING_ISSUES.md:10518` records an orphan import and block-code list. | Open | Open | Compare the exact lists with active guards and trace exception/default consumers. |
| 9 | B-AI-CHAT-REMOVAL residual (ANALYST) | **NOT RE-READ** (current residual chat and opportunity-tab boundary). Intake preserves the mounted `ai-opportunities-tab` and assigns the action paths separately to 2e. | Open for the residual | Open for the residual | Inventory retained chat storage, endpoints and consumers. Preserve the action and mounted-opportunity boundaries. |
| 10 | #1267 user-link census (NEW) | `RUNNING_ISSUES.md:11975` and KD-117 govern inventory only. | Open | Open | Use the approved catalog and later authorized writer/orphan counts; distinguish code links and enforced constraints. Keep permission to enforce separate. |
| 11 | #1264 AI brief residue (NEW) | **NOT RE-READ** (retained 25-hour scheduling receipt, manual route and remaining downstream scope). `RUNNING_ISSUES.md:11944` and `B_AI_BRIEF_OFF_COMPLETION_REPORT.md` distinguish schedule shutdown and remaining code. The Nov 24–25 receipt covers a 25-hour window with registry, journal and transparency positives for Market Scan. | Open for manual invocation/shared reads | Open for manual invocation/shared reads | Reconcile the remaining route and cadence reader. Keep KD-127's historical badge effect separate from the CLE error-log input. |
| 12 | #1263 leftover enum values (ANALYST) | **NOT RE-READ** (completed regime leg and separately governed active work versus enum residue). `RUNNING_ISSUES.md:11925` distinguishes completed regime leg and separately governed active alignment from the residue. | Open | Open | Classify values against actual writes and historical reads. Keep active alignment and entry 13 separate. |
| 13 | B-JANUARY-LIMB-CLEANUP (ANALYST) | KD-142 and the intake govern the rehydrate helper, DSE boundary and phase-2 dependencies. | Open | Open | Check the 60-second rehydrate helper and DSE state. Phase 2 rows 2/9 retain KD-121 and cost-environment dependencies. |
| 14 | #422 FX5 diagnostic (NEW) | **NOT RE-READ** (diagnostic route and independent scanner summary consumer). `server/routes.ts:13421–13441` registers a diagnostic that reads the requested mode via `get24hSummary`. `fx5-24h-window.ts:166` reads the mode-specific window; `fx5-scanner.ts:1726,1749,1767` records scan observations and reads the summary independently. | Connected diagnostic read | Connected diagnostic read | Keep the scanner's shared provider outside any route-only disposition. A mounted read leaves actual UI callers and serving resource effects open. Verify authorized access-log coverage. |
| 15 | #1042 calibration authority flag (NEW) | `RUNNING_ISSUES.md:9363` and `docs/database-map/tbls/public.calibration_ledger.md` describe the flag and its column. | Open | Open | Trace field creation, policy reads and dated false authority; generic `decisionGrade` names are insufficient. |
| 16 | #507 monitor wrapper (NEW) | **NOT RE-READ** (verified wrapper removal and surviving monitor). `DELETED_COMPONENTS_LOG.md:1347–1359`; exact method at `e400fed12`, removal `cdf74ab5d`. The current monitor class survives. | Removed wrapper | Removed wrapper | Record the stale intake as an existing removal. Preserve the replacement book circuit breaker. |
| 17 | #1055 reviewer legacy write (INFRA P-2) | **NOT RE-READ** (continuing P-2 ownership and partially migrated residue). `RUNNING_ISSUES.md:9959` scopes the partially migrated direct-write limb. | Open for host coupling | Open for host coupling | Keep under the existing P-2 retrofit and pin installed host paths through authorized evidence. |
| 18 | #154 ARM constructor argument (ledger OLD) | **NOT RE-READ** (ARM constructor removal and existing closure). `RUNNING_ISSUES.md:2254–2256`; `e3a22c15a` and the ARM Removal completion record remove the owning file. | Removed argument | Removed argument | Carry the existing closure and distinguish archive/comment references from the deleted constructor. |
| 19 | #518 commented guardrail block (NEW) | After-live entry identifies an inactive block; Roadmap §16.4 separately lists the old service. | Open for related active readers | Open for related active readers | Pin the exact commented block and compare named controls with the active guard chain. |
| 20 | #528 bespoke trades screen (NEW) | **NOT RE-READ** (bespoke page removal and replacement mounts in both modes). `DELETED_COMPONENTS_LOG.md:249–257`; paper/live mounts route through `PaperOpenTradesTab` at `paper-trading.tsx:43` and `live-trading.tsx:46`. | Removed bespoke UI; replacement mounted | Removed bespoke UI; replacement mounted | Carry the existing P19-B8.7 disposition and preserve the mode-specific shared mounts. |
| 21 | #537 freshness monitor (intake NEW) | **NOT RE-READ** (tracked monitor, governed-retention disposition and schedule evidence limit). `c65813bcd` rescued the original path. `server/scripts/b-xstock-freshness-monitor.ts:12–29,60,334` identifies superseded design, an example schedule and alert metadata. `scripts/db-helper-retire/disposition-ledger.json` entry 63 records `RETAIN_GOVERNED_DIRECT`. | Open for runtime use/output effects | Open for runtime use/output effects | Keep the governed monitor under #441. The example alone is not an installed schedule. Verify actual invocation and readers before considering residue. |
| 22 | #625 governance deadline keys (NEW) | **NOT RE-READ** (deadline tick and separate orphan sweep). `RUNNING_ISSUES.md:2572` and `scripts/governance-checker/poller.mjs:184,830,1256` distinguish the sweep and a separate tick. | Open for operational dependencies | Open for operational dependencies | Verify deadline ownership and any deployment-gate consumers. Use script-specific evidence outside the TypeScript tools. |
| 23 | #686 learned weights (ANALYST) | **NOT RE-READ** (existing before-Entry-Gate-D placement and preservation dependency). `MASTER_PLAN.md:54`, `DECISIONS.md:272` and Step 2 `df9b095a4`. | Existing dependency, preservation review | Existing dependency, preservation review | KD-248 is the controlling before-Entry-Gate-D placement. Preserve owner and runtime handoff gate. |
| 24 | B-ASSET-CAPS-REMOVAL (owner per Phase 19 3b) | **NOT RE-READ** (orphan census and F-G-1 dependency). Scope identifies Phase 19 3b's orphan census and F-G-1 dependency. | Open | Open | Reconcile existing dependency with present cap metadata, writer and active guard readers. |
| 25 | B-ORPHAN-ROOT-SCANNER (original ANALYST; successor NEW) | **NOT RE-READ** (absorbed scanner removal and its completed successor). `PHASE_19_PLAN.md:92` transfers it to 2a0d; `SPRINT_TO_LIVE_PLAN.md:280` records deployed closure and reviewer proof. | Removed duplicate in existing record | Removed duplicate in existing record | Preserve current FX5 and retain the prior duplicate-clock control. No duplicate removal assignment. |
| 26 | B-SCANNER-DEDUPE-DEAD-TABLE (ANALYST) | **NOT RE-READ** (mode-keyed scanner table reader and dated row evidence). `PHASE_19_PLAN.md:69`; `market-scanner.ts:664` and `storage.ts:1788–1797` carry a mode-keyed `trades` reader. | Source reader; row population unverified | Source reader; row population unverified | Regrade actual writers and active readers. The Aug 30 row census is historical. Cross-reference entry 1's separate use of legacy trades. |
| 27 | 16.2 storage isolation/modularization (unassigned in intake) | **NOT RE-READ** (existing sequencing requirement and the cross-phase dependency). `POST_AUDIT_ROADMAP.md` §§16.2, 21.4.3 require modularization before drops. | Open | Open | Freeze named storage domains, identify owners and reconcile precedence with §21.4.3 before changing placement. |
| 28 | 16.3 schema simplification (unassigned in intake) | **NOT RE-READ** (schema-wave scope and predecessor requirement). §16.3 names Waves 3, 6, 10 and legacy enums; §§16.2 and 21.4.3 govern the sequencing. | Open | Open | Map each exact relation, enum and migration, plus readers/writers and history. Cross-reference 12 and 33. |
| 29 | 16.4 old safety service (unassigned in intake) | §16.4 names the old service and remaining consumers; source still includes `server/services/safety-guardrails.ts`. | Open | Open | Separate the service from the active guard hierarchy, then trace registrations and error paths. |
| 30 | 16.5 editor-error cleanup (unassigned in intake) | §16.5 includes legacy deletions and a distinct active-code fix leg. | Open for legacy files | Open for legacy files | Freeze legacy file list, entry points and build/runtime loaders. Keep active fixes in their existing governance. |
| 31 | 16.8 teardown/#174 (OLD) | **NOT RE-READ** (preserved adjustment sink and archive reader under §16.8). §16.8 Oct 3 amendment preserves the shared sink, independent writers, routes and the archive reader in entry 34. | Open for the named limbs | Open for the named limbs | Identify each removable limb and any downstream reader. Preserve the retained sink and reconcile stale text with OLD. |
| 32 | 16.9 login reset/#936 (unassigned in intake) | **NOT RE-READ** (boot call, production guard and conditional effects). `server/index.ts:630–631` invokes `resetRateLimiter`. `server/startup/rate-limiter-reset.ts:4–22` guards on `NODE_ENV` and otherwise has auth/transparency effects. | Production guard shown in source; coverage open | Production guard shown in source; coverage open | Preserve the historical production finding and verify the long-lived non-production test fork from authorized records. No login action. |
| 33 | 3n.b orphan level tables (ANALYST) | **NOT RE-READ** (identity of the three tables and historical row evidence). `PHASE_19_PLAN.md:93` names the three tables and a dated zero-row observation. | Open for current readers/data | Open for current readers/data | Verify exact readers, writers and schema/retention authority. Reconcile with Phase 16.3 when the same relations occur. |
| 34 | #1254 Regime Archiver (INFRA) | A1/A2. Historical filesystem archive and adjustment inputs have current source edges. | Open for shared state/resource effects | Open for shared state/resource effects | Keep historical readers protected. Verify retained evidence and mode-specific effects before removal or deferral. |

### A5. Six-source applicability

These are the sources applied to this checkpoint. **NOT RE-READ — source applicability and retained-evidence limits wherever the two named independent reads do not cover the claim.** The matrix names remaining item-level coverage. A current runtime observation or missing per-component evidence cannot be inferred from these document checks.

| Workflow-02 source | Actual object read / status | Contribution and limit |
| --- | --- | --- |
| 1. Code | Exact shared `41035cdb`, A1/A2 and A4 paths. Read both route bodies for the legacy and current manual-close paths, the archive route mount and direct calls, manifest and adjustment readers, diagnostics and the login fork. | Shows static call and state flow. Both the mount and the specific handler are needed. Installed variants and runtime caller populations remain open. |
| 2. Runtime logs and database | Retained #1254 Nov 13 journal/artifact and DB Pool Guard disposition (`RUNNING_ISSUES.md:11828–11836`); retained #965 Aug 30 control in Phase 19 row 3b.j; DB Map index and `tbls/public.trades.md` and `tbls/public.calibration_ledger.md` (schema baseline `13154e33e`). | #1254 bounds the retained log/error intervals and last archive; it leaves current filesystem resource effects open. #965 is a historical row count. The catalog confirms schemas and its RLS caveat. A4 names rows needing a fresh or independently retained witness. Any new host, database or UI read needs the existing owner clearance; no observation window is registered by this checkpoint. |
| 3. System Impact Map | B70.2 at `SYSTEM_IMPACT_MAP.md:2426–2433`; current sections named in the Scope. | B70 archives replace the old scheduled writers while historical readers remain. The manual archive action and independent log writers need their own edges. For the other families, complete component-level cross-checks against A4 before final review. |
| 4. System Manual | **NOT RE-READ — Active status versus current scheduler retirement and retained manual routes.** `SYSTEM_MANUAL.md:6988–7015` and its Regime Archiver references; Scope names the trading, archive, interface and schema sections per family. | §12 says Active and describes Phase 12 seeding. B70.2 documents scheduler retirement while the source retains manual routes. Treat the whole chain as the object and flag the status wording for reconciliation. |
| 5. Ledger and reports | `BATCH_CATALOG.md:231` (B70.2 has no separate report), `RUNNING_ISSUES.md` cross-references in A4, `DELETED_COMPONENTS_LOG.md` #507/#528, ARM Removal, AI Brief Off and Root Duplicate Scanner Retire completion reports. | Preserve existing closures, owners and schedules. The #1254 pool ruling covers the then-reviewed import path only. KD-248 governs #686 and the historical plans are retained as provenance. |
| 6. Canonical and introducing history | **NOT RE-READ — original Phase 12 seeding purpose and the relationship between the introducing and deprecation commits.** `bridge/canonical/Phase_11_Implementation_History.md:872–901` and `DawnTrader_System_Architecture_Execution_Flow.md:915`; verbatim `a1b44622d`/`5617ad723` provenance in the exact Scope. | Original design is VTS-to-file, with manifest/checksums and historical display. Use these records for intent. Per-item archaeology remains open where A4 has only intake or later history. |

### AUDIT AIDS RUN

**NOT RE-READ — tool population counts and the source-positive mount check against the census import graph.**

Audit only. No application code is changed, so the changed-file aid requirement is **N/A — no code touched**. Ran the aids voluntarily on #1254, the registered positive control, before editing this document. The clean topic tree was `88360fbc66fbdadd05b8fb7c4f729dc076eff6eb`. `git diff --name-only HEAD origin/migration/aws-supabase -- server/routes/regime-archive.ts server/scripts/archive-regime-metrics.ts server/core/archival server/services/trading-engine.ts server/routes.ts` reported an empty diff for the named files. The audit derives decisions from exact shared source and retained records.

1. `node scripts/crew-tooling/code-refs.mjs archiveRegimeMetrics --file server/scripts/archive-regime-metrics.ts`. Printed JSON header `"tool": "code-refs.mjs"`, `"tool_version": "1.0"`, `"symbol": "archiveRegimeMetrics"`, `"ts_version": "5.6.3"`, `"program_files": 1459`. The eight references comprise the declaration at writer `:160`; the scheduler import at `:24` and paths at `:52`, `:73`, `:103`, `:217`; and the route import at `:34` and call at `:226`. `server/index.ts:1233–1240` comments out scheduler startup. The manual wrapper and the registered route call each have their own entry edge to inspect. Imports account for two of the seven non-definition references.
2. `node scripts/crew-tooling/chores/../census.mjs --symbol archiveRegimeMetrics --file server/scripts/archive-regime-metrics.ts`. Printed `CENSUS archiveRegimeMetrics at 88360fbc6 (working tree)`. Main graph reported `reach (0 reached, 3 not)` and `entry points touching the target (0)` for its 1,630 import-graph files and sole start `server/index.ts`. The three files are the same writer, scheduler and router. Source positive control contradicts an application-wide interpretation of this result: `server/index.ts:561,564` registers and mounts `/api`, `server/routes.ts:21233–21234` imports and mounts the archive router, and `server/routes/regime-archive.ts:222–239` registers the direct authenticated handler. Treat the reported zero as a limit of the graph and keep all three missing graph paths accounted for. The explicit mount and the independently omitted trigger in the trial are checks for this blind spot. The shared archive file operations and siblings are covered in A1/A2.
3. `node scripts/crew-tooling/history.mjs server/scripts/archive-regime-metrics.ts --ref 41035cdbcf41ca3e19893eef391114bd16561090`. Printed `HISTORY server/scripts/archive-regime-metrics.ts at 41035cdbcf41ca3e19893eef391114bd16561090 (41035cdbcf41; no fetch performed): 2 commits, 0 attributed to 0 batches, 2 unattributed`. `a1b44622d` introduces the writer stack; `6e38ab313` changes checksum ordering. The two issue hits are #686, whose active preservation runs separately, and #1254, governing this audit. B70.2 changed bootstrap rather than the writer path, which explains why writer-only history needs the Scope's `5617ad723` provenance.

Code-reference unresolved surfaces, also printed by census:

```text
raw SQL strings (table and column names in sql`...` or text queries)
string-keyed access (obj[name], route strings, config keys, JSON)
dynamic import() with a computed path, require() of a computed path
JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files: none is in either TypeScript program. scripts/ holds most of the JavaScript, including the crew tooling itself
TypeScript outside both tsconfig includes (client/src, shared, server): scripts/ is the largest (about 40 files), then docs/, e2e/, tests/, types/, chaplet/, diagnostics/ and the root config files (drizzle, vite, vitest, playwright, tailwind); and server/legacy and build output, excluded
```

Additional census limitations as printed:

```text
import() with a computed path, and require() of a computed path (no edge in the reach graph)
routes reached by HTTP string (an API path is reach by request, not by import)
systemd units and cron on a host but not in this repo; PM2 runs dist/ build output, mapped back to server/index.ts by assumption
entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)
```

History limitation as printed:

```text
not covered: batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path; phase-scoped sub-batch ids (e.g. P19-B8.5l): the parent-document fallback matches only B<number> ids; ledger rows are matched by BASENAME, so a duplicated basename (index.ts, types.ts, friction.ts and others) cites every file of that name; former names are proven by one rename (paper-portfolio-manager.ts); multi-hop renames are not tested
```

1. **Value lists across type/enum/literal boundaries.** #1254's model in `SYSTEM_MANUAL.md:7003–7015` names VTS as the archive source; #1263 and §16.3 span schema declarations, exact values and writers and need their own matrix before isolation. A type-aware hit gives no value-set equivalence.
2. **Literal copies.** Compared the archive URL in `machine-learning.tsx:1188` with the registered route `regime-archive.ts:222` plus upstream `/api` mount. Literal guard-block copies under #1086 remain unresolved until the named lists are compared with the active policies.
3. **Properties and fields.** Compared the writer's adjustment count (`archive-regime-metrics.ts:194–195,247`) and manifest entry (`:325–338`) with the manifest read/write (`regime-archiver.ts:118–164`). #1042's `decision_grade` needs exact field access inspection through its source-of-truth schema and downstream policy. Top-level name matching cannot certify either.
4. **Sibling producers.** Verify and compress write to the system event log before reading the manifest. Predictive adjustments, weight recalibration and canonical-bridge sync independently append (A2). #422's mode-specific summary has a route consumer and a scanner consumer; the latter also records scan observations. Keep both consumers and the producer in the census.
5. **Site semantics.** The in-code HTTP edge and the dated runtime record answer different questions; both are needed. A surviving paper/live route branches by mode. The current paper close is a separate route; the historical empty `trades` result has a bounded date and present rows remain unknown.
6. **Error paths.** Writer verification precedes renaming (`archive-regime-metrics.ts:308–328`), and the route catches failures (`regime-archive.ts:233–239`). The event-log write may already have occurred before a manifest read fails for verify/compress. Keep separate evidence for refusal, shared resource use, and completed effects.
7. **Library behavior.** The scheduler declares calls via `node-schedule`, while startup is commented. Current process state, lock or overlap behavior and scheduling under outside entries need their own evidence. The tools do not establish library semantics, synchronous I/O timing or trading-process interference.
8. **Files outside the TypeScript programs.** Checked archive script/function names against tracked package and PM2 configuration and the `scripts`, `deploy` and `comms-infra` roots. The TypeScript route and scheduler are named matches. The top-level `scripts/` TypeScript and most JavaScript, shell and service files fall outside the reference programs. Host-only cron, unit and deployed PM2 entry points need an authorized retained witness. The #625 JavaScript checker is a concrete out-of-program source in A4.

### A6. #422 route and FX5 summary provider

**NOT RE-READ — provider registration, shared callers, persistence and synthetic mode results.** At `41035cdb`, the #422 route requests a mode's summary at `server/routes.ts:13421–13441`. The scanner imports the provider independently and records observations in `fx5-scanner.ts:1721–1762`. Its early-cycle diagnostic reads the same summary at `:1764–1768`. `active-engine-service.ts:18` and `active-session-reset.ts:19` also import the reset functions. At `fx5-24h-window.ts:82–105,166–188,302–324`, active-cycle writes, summary reads and reset operations use the mode key. The module rehydrates on import and schedules one process-local persistence callback at `:356–407`. Both mode payloads go into its own `window_24h.json`. Removing a route and deleting its provider therefore have different dependency footprints. Preserve the provider and its reset and persistence behavior in any #422 route-only disposition.

An offline TypeScript 5.6.3 trial transpiled the exact provider blob and loaded it in a VM with a memory-only filesystem and a captured timer callback. Start with empty paper and live windows. Record active paper cycles with evaluated counts 3 and 4, one active live cycle with count 5, and an inactive live cycle with count 99. The two mode summaries returned two paper cycles and seven evaluations, and one live cycle and five evaluations. Invoke the captured five-minute persistence callback against the same fake file and load a fresh module. Both summaries recover those values. Reset paper and the live total stays five. Refill paper with one six-evaluation cycle, reset live and paper stays at six. All checks passed. This exercises the provider with synthetic inputs. Serving route usage, stored-file current coverage, and response load during trading still need their own evidence.

**NOT RE-READ — tracked caller search and scanner-card positive controls.** At the same ref, `git grep -n -i -E 'scan.?24h|get24hSummary'` across `client`, `server`, `shared`, `e2e`, `tests`, `scripts`, `deploy` and `comms-infra`, excluding `scripts/inventory`, found the mounted handler, independent scanner call and one client comment. The client comment at `vts-filter-diagnostics-panel.tsx:17` is stale relative to that component's `apiFetch` at `:224`, which uses `/scan-latest` for the Paper/Live scanner stage. The visible rolling count reads its diagnostics prop at `:233,253`; the VTS tab parent fetches `/api/vts/filter-diagnostics` at `vts-tabs.tsx:163–164`. The Ready to Buy watchlist's `/scan-latest` fetch at `watchlist.tsx:108–109` is a second concrete client control. The search found no executable client call to `/scan-24h` in these tracked roots. Independently grade generated paths, external operator calls and serving access evidence before deciding the mounted route's disposition.

## Implementation plan (draft)

1. **A1 and A2.** Pin the expected trigger registration and the adjustment-reader edge independently of the census output. In scratch controls, omit the trigger registration with the reader edge intact and require a refusal naming the missing trigger. Separately omit the adjustment read while retaining the trigger and require a refusal naming the missing shared-state edge. The exact unmodified positive and a synthetic disconnected component are separate controls. Run no live route.
2. **A1 and A2.** Trace outputs and synchronous archive work to concrete decision or resource consumers. Establish retained evidence coverage before any claim of absence or observed behavior. An open question enters PM's before-live path under KD-16. Any new hosted read needs its own clearance.
3. **A3 and A4.** Reconcile the remaining owner records and freeze the exact subitems under the broad roadmap rows. Use the #578 source control to distinguish the legacy branch from the current paper close without running either. Complete separate paper and live evidence and send the KD-16 disposition inputs to PM after review. All removals remain separate.
4. **A5 and AUDIT AIDS RUN.** Before requesting Coltrane's ruling, complete the per-component source and mode evidence or state the exact retained observation, access owner and review gate that prevents a grade. Use the source-positive route as the check on automated graph misses. Add any separately approved staging observation to the register before it runs.
5. **A4 #422 and A6.** Reconcile remaining route callers from pinned repository source and authorized access-log coverage. Keep the provider, resets and persistence out of any route-only disposition. Use both modes and the independent scanner consumer as controls.

The audit records all 34 candidates and distinguishes verified removals, surviving paths and unresolved evidence. The old archive still has a manual entry, and the legacy manual-close route still points to the old engine. The next check covers exact triggers and readers for the open items before any removal or deferral decision.
