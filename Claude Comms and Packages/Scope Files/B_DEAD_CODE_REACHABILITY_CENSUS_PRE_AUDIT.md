# B-DEAD-CODE-REACHABILITY-CENSUS — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

Step 2 opening checkpoint, Dec 18 UTC. Scope approved by Coltrane at `ac9a825fe6765d2e5f62d90c9d6f30e413868221`, request `1583513891445538920`, ruling 16:04:05 UTC. The scope roster remains pinned to `0c5f29adef7489b4c3f8d4253b400fafede446ad`. This checkpoint pins the current source read to shared `5552998064cbb489204a3096219264ef1237dba2`.

## Previously stated versus now

The approved source roster has 34 records. This checkpoint does not change it. The Sprint to Live description associates three POST handlers with the archive. They invoke distinct archive-write, verify and compress functions. Include all three in the census and record each effect.

## Audit

**A1. #1254 entry points.** The Machine Learning action calls the mounted authenticated trigger (`client/src/pages/machine-learning.tsx:1188`, `server/routes.ts:21234`, `server/routes/regime-archive.ts:222–239`). It calls the writer in `server/scripts/archive-regime-metrics.ts`, separate from the archive query module. Verify and compress call their own scripts from the same router at lines 241 and 260. Bootstrap is commented out in `server/index.ts:1234–1240`. The System Impact Map B70.2 at line 2431 records deprecation of scheduling and retention of historical readers. The System Manual §12 still says Active and describes Phase 12 seeding. Both records are needed to distinguish the retired schedule from the retained entry points. Complete the repo-wide scheduler, route and command census before using any count as exhaustive.

**A2. #1254 and §16.8 shared state.** The writer reads the predictive-adjustment log through `getAdjustments` and places the resulting count in the archive record (`server/scripts/archive-regime-metrics.ts:194–195,247`). The reader ensures its directories exist and performs synchronous listing and file reads (`server/core/logging/predictive-adjustments.ts:81–90,234–268`). The writer uses synchronous archive file I/O. Verify and compress append to the system event log (`server/scripts/verify-archive-integrity.ts:42–51`, `server/scripts/compress-old-archives.ts:32–41`), and compress can delete an original archive after creating a replacement. Their effect on any trading input or shared resource is pending enumeration and graded evidence.

The Step 1 provenance pins the B70.2 deprecation and the introducing commit. The October 3 amendment in POST_AUDIT_ROADMAP §16.8, line 545, preserves the adjustment sink, routes, independent writers and archive reader. The same section's line 550 still describes the sink as orphaned and calls for deletion or chosen loss. Carry the amendment as the operative instruction and flag the conflicting line for the owner. Consult the canonical architecture and calibration formula as intent evidence only. Track every writer, reader, mutator, deleter and scheduler for each affected object. The code review and scratch reviewer evidence establish the named edges. Hosted use and paper/live effects remain ungraded.

**A3. Prior dispositions.** Carry #537 under #441, #1055 under Infra's P-2 retrofit and #686 under ANALYST's KD-248 handoff. Preserve #507, #154, #528 and absorbed root scanner as disposition checks. Start the rest of the matrix from the approved 34-record roster. Keep duplicate sources linked while every entry has its own recorded outcome.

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

## Implementation plan (draft)

1. **A1 and A2.** Pin the expected trigger registration and the adjustment-reader edge independently of the census output. In scratch controls, omit the trigger registration with the reader edge intact and require a refusal naming the missing trigger. Separately omit the adjustment read while retaining the trigger and require a refusal naming the missing shared-state edge. The exact unmodified positive and a synthetic disconnected component are separate controls. Run no live route.
2. **A1 and A2.** Trace outputs and synchronous archive work to concrete decision or resource consumers. Establish retained evidence coverage before any claim of absence or observed behavior. An open question enters PM's before-live path under KD-16. Any new hosted read needs its own clearance.
3. **A3.** Reconcile each remaining roster record with its owner and prior decision. Record separate paper and live evidence, including the registered #578 manual-close control under synthetic paths only. Hand PM the disposition inputs in Step 2 after review. All removals remain separate.

The first check found the old archive can still be run manually and still depends on shared records. The next check will trace who uses what it reads and writes, then test that the census detects each missing connection independently.
