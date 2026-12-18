# B-DEAD-CODE-REACHABILITY-CENSUS — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

Step 2 opening checkpoint, Dec 18 UTC. Scope approved by Coltrane at `ac9a825fe6765d2e5f62d90c9d6f30e413868221`, request `1583513891445538920`, ruling 16:04:05 UTC. The scope roster remains pinned to `0c5f29adef7489b4c3f8d4253b400fafede446ad`. This checkpoint pins the current source read to shared `5552998064cbb489204a3096219264ef1237dba2`.

## Previously stated versus now

The approved source roster has 34 records. This checkpoint does not change it. The Sprint to Live description associates three POST handlers with the archive. They invoke distinct archive-write, verify and compress functions. Include all three in the census and record each effect.

## Audit

**A1. #1254 entry points.** The Machine Learning action calls the mounted authenticated trigger (`client/src/pages/machine-learning.tsx:1188`, `server/routes.ts:21234`, `server/routes/regime-archive.ts:222–239`). It calls the writer in `server/scripts/archive-regime-metrics.ts`, separate from the archive query module. Verify and compress call their own scripts from the same router at lines 241 and 260. Bootstrap is commented out in `server/index.ts:1234–1240`. The System Impact Map B70.2 at line 2431 records deprecation of scheduling and retention of historical readers. The System Manual §12 still says Active and describes Phase 12 seeding. Both records are needed to distinguish the retired schedule from the retained entry points. Complete the repo-wide scheduler, route and command census before using any count as exhaustive.

**A2. #1254 and §16.8 shared state.** The writer reads the predictive-adjustment log through `getAdjustments` and places the resulting count in the archive record (`server/scripts/archive-regime-metrics.ts:194–195,247`). The reader ensures its directories exist and performs synchronous listing and file reads (`server/core/logging/predictive-adjustments.ts:81–90,234–268`). The writer uses synchronous archive file I/O. Verify and compress append to the system event log (`server/scripts/verify-archive-integrity.ts:42–51`, `server/scripts/compress-old-archives.ts:32–41`), and compress can delete an original archive after creating a replacement. Their effect on any trading input or shared resource is pending enumeration and graded evidence.

The Step 1 provenance pins the B70.2 deprecation and the introducing commit. The October 3 amendment in POST_AUDIT_ROADMAP §16.8, line 545, preserves the adjustment sink, routes, independent writers and archive reader. The same section's line 550 still describes the sink as orphaned and calls for deletion or chosen loss. Carry the amendment as the operative instruction and flag the conflicting line for the owner. Consult the canonical architecture and calibration formula as intent evidence only. Track every writer, reader, mutator, deleter and scheduler for each affected object. The code review and scratch reviewer evidence establish the named edges. Hosted use and paper/live effects remain ungraded.

**A3. Prior dispositions.** Carry #537 under #441, #1055 under Infra's P-2 retrofit and #686 under ANALYST's KD-248 handoff. Preserve #507, #154, #528 and absorbed root scanner as disposition checks. Start the rest of the matrix from the approved 34-record roster. Keep duplicate sources linked while every entry has its own recorded outcome.

## Implementation plan (draft)

1. **A1 and A2.** Pin the expected trigger registration and the adjustment-reader edge independently of the census output. In scratch controls, omit the trigger registration with the reader edge intact and require a refusal naming the missing trigger. Separately omit the adjustment read while retaining the trigger and require a refusal naming the missing shared-state edge. The exact unmodified positive and a synthetic disconnected component are separate controls. Run no live route.
2. **A1 and A2.** Trace outputs and synchronous archive work to concrete decision or resource consumers. Establish retained evidence coverage before any claim of absence or observed behavior. An open question enters PM's before-live path under KD-16. Any new hosted read needs its own clearance.
3. **A3.** Reconcile each remaining roster record with its owner and prior decision. Record separate paper and live evidence, including the registered #578 manual-close control under synthetic paths only. Hand PM the disposition inputs in Step 2 after review. All removals remain separate.

The first check found the old archive can still be run manually and still depends on shared records. The next check will trace who uses what it reads and writes, then test that the census detects each missing connection independently.
