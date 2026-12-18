# KD-248 · #686 learned-weight preservation — Change List draft

Step 3 evidence for the eventual Step 4 review. ANALYST Codex, December 18, 2026. Preserve the learned prior across Entry Gate D and its reviewed fallback. This record covers offline implementation. The first transition remains held.

**Declared change-class:** `architecture`, carried from the governing P19-B-FEEVIABILITY scope. The additional preservation boundary and priority come from KD-248 and the exact #686 pre-audit.

**Step 2 reference:** `Claude Comms and Packages/Scope Files/P19_B_FEEVIABILITY_686_PRE_AUDIT.md` at `df9b095a41fb0f1abf07cbfa4c3ed5d0a2c657b0`, CI `50276717983` four jobs passed. Coltrane’s Dec 18 11:10:31 UTC reply to `1583439745869152319` approves offline design and holds the transition.

| Document | Disposition at this checkpoint |
|---|---|
| Scope | Present as `Claude Comms and Packages/Scope Files/P19_B_FEEVIABILITY_SCOPE.md`, the cited #686 pre-audit and KD-248 in `1-system-manual/pm/decisions/2026-12-18_686-learned-weights.md`. |
| Pre-audit | Present at the exact Step 2 ref above. |
| Change List | Present here as a Step 3 draft. The review candidate and CI are to be pinned after the checkpoint. |
| Completion Report | Absent, due at close after verification. |
| `BATCH_CATALOG.md` | Applicable after verification. #686 completion status is pending. |
| `PHASE_HISTORY.md` | Applicable after verification. Phase close entry is pending. |
| `SYSTEM_MANUAL.md` | Applicable. Record the verified runtime state, failure behavior and recovery. |
| `SYSTEM_IMPACT_MAP.md` | Applicable. Record the verified state and affected archive, recalibration, status and deployment dependencies. |
| `CHANGES_AND_FIXES.md` | Applicable when the verified fix lands. |
| `RUNNING_ISSUES.md` | Present, #686 is open. Closure depends on both exact first-transition receipts. |
| `POST_AUDIT_ROADMAP.md` | N/A for this increment. KD-248 places the existing item in the Master Plan. |
| `DELETED_COMPONENTS_LOG.md` | Applicable to retirement of the old runtime write and prune paths. Preserve the tracked legacy bytes and retained copies. |
| `ADJUSTMENT_FRAMEWORK.md` | N/A. No tunable, weight formula or coverage policy changes. |
| `PHASE_19_PLAN.md` | Applicable at close. Parent row carries the established follow-up. |
| `SPRINT_TO_LIVE_PLAN.md` | Applicable where the existing Entry Gate D dependency is recorded. KD-248 order is fixed by Master Plan item 2a. |
| Session and reviewer memory | Analyst CURRENT POSITION carries the pickup and holds. Shared and reviewer memory follow the reviewed result. |
| Session task list | ANALYST entry follows Master Plan item 2a. Other session task lists are N/A for this owner. |
| `STORAGE_POLICY.md` | Applicable. Record the reviewed storage and continuity contract after actual custody and restore verification. |

## Changed paths and review questions

The implementation branch is `review/analyst-kd248-686-step3-ci-recovery` with CI alias `migration/analyst-kd248-686-step3-ci-recovery`. Its parent is the reviewed, four-job-green Step 2 ref above. The original resolver/archive checkpoint `204bdc84d003bd0f3ca928170b3a55c62fda2856` remains reachable. In CI `50290050418`, the mutation-anchor discovery step classified its in-memory fixture's string replacement as a source mutation. The revised test independently constructs the changed bytes and checks the same length and unequal contents. The same mutation-anchor checker locally found all 48 listed harnesses and zero unlisted harnesses or findings across 10,892 tracked files.

| Change | Evidence and challenge |
|---|---|
| New external state reader and writer, `server/core/archival/predictive-weights-state.ts` | Check the independent held pin, five canonical vectors and exact raw file checks. Challenge the publication and recovery boundaries under an interrupted or competing writer. |
| Archive `server/scripts/archive-regime-metrics.ts` and `server/core/archival/regime-archiver.ts` | The archive uses one verified prior for the operation. The old tracked-path export and default-weight fallback are retired. Check refusal occurs before any archive output. |
| Recalibration `server/scripts/recalibrate-predictive-weights.ts` | Keep the prior blend and existing producer math. Challenge the exact unchanged criterion, validation of sparse/non-normalized results, and history repair before another calculation. |
| Calibration router, generic scheduler router, actual weekly task and registry, `server/routes/calibration.ts`, `server/routes.ts`, `server/services/autonomy-scheduler.ts`, `server/services/scheduler-registry.ts` | Existing auth remains in force. Both manual entry points and the weekly task use the same writer. Check held/refused results and scheduler status against the transparency record, with an unrelated task as a control. The calibration status reports the serving bundle's embedded build SHA, PID and start time. |
| Focused state, scheduler and route tests, `server/tests/unit/predictive-weights-{state,scheduler,routes}.test.ts` | Check stale-pair pin refusal, writer exclusion, pointer preservation and the true registered task via both routes and coincident timer callbacks. Native directory-flush tests run on Linux. |

### Publication boundary

The old path could truncate the one mutable canonical file and prune existing backups before proving the replacement. The new path validates the calculated bytes, installs an immutable verified generation, then moves the pointer while maintaining the writer lock.

```ts
const descriptor = { sha256: digest(bytes), bytes: bytes.length, version: current.version + 1, previousSha256: current.sha256 };
if (!isPositiveInteger(descriptor.version)) throw new Error('Predictive weight version cannot advance');
parseWeights(bytes, descriptor.version);
const filename = path.join(generationsDirectory(state.root), `${descriptor.sha256}.json`);
installDurableFile(filename, bytes, temporary => {
  try {
    linkSync(temporary, filename);
  } catch (error) {
    if (!isFsError(error, 'EEXIST') || !readRegularFile(filename).equals(bytes)) throw error;
  }
});
```

### Audit receipt before a second calculation

The older result conflated refusal and no change. The new writer verifies the current byte identity and repairs a missing receipt before it can blend another snapshot.

```ts
const history = readHistory();
const currentReceipt = matchingHistory(current, history);
if (current.descriptor.previousSha256 && !currentReceipt) {
  // The current pointer moved on a previous call. Repair its receipt
  // before any further smoothing, even if the latest snapshot changed.
  const recorded = recordHistory(current, history);
  return result("recovered", current, recorded ? current.weights._metadata.updatedAt : null, !recorded);
}
const previous = generationVectors(current);
const newWeights = computeNormalizedWeights(loadLatestSnapshot(), previous);
```

## Offline evidence at this checkpoint

| Population | Observed result |
|---|---|
| Legacy real writer at the exact Step 2 source, three synthetic VTS snapshots using the same normalized prior | Full input produced all five vectors `[0.560, 0.200, 0.240]`. Sparse input published three of five. Zero score published five vectors at 0.994 each. These are legacy producer outputs. The reviewed implementation preserves the last complete generation when the latter two cannot pass validation. Coverage and arithmetic changes would need a separate policy ruling. |
| New real writer in a disposable local process with frozen synthetic input | Complete input reproduced the same five vectors, retained the predecessor and wrote matching history. Sparse, zero-score, held, unchanged and before-pointer fault cases preserved the prior. One additional OS process contending on the same lock returned busy. A post-pointer history failure and an injected post-rename sync failure each recovered the already-published generation without another smoothing calculation. Windows scratch writer controls substituted directory flush only, including the named injected fault. |
| Real archive from one synthetic five-regime snapshot and verified generation | Five archive rows shared the tested generation. Held, altered bytes and old regime keys each produced no archive directory or output. |
| Focused local test execution | Eight tests passed and three tests that exercise native publication were skipped on Windows. The real routes refused missing/bad credentials and refused held or wrong-pin writes. The valid status showed the verified bytes and serving PID. The actual registered weekly task refused both coincident first-boundary callbacks and the wrong-pin interval callback; one unrelated scheduled task retained its normal response and successful transparency result. A separate local run also passed both route fixtures, including all three active publishes, with only Windows directory flush substituted. |

Repeat the focused proof from the repository root with `node node_modules/vitest/vitest.mjs run server/tests/unit/predictive-weights-routes.test.ts server/tests/unit/predictive-weights-scheduler.test.ts server/tests/unit/predictive-weights-state.test.ts`. Linux also runs the two native state tests and a route fixture that calculates, publishes and audits three real generations through the two authenticated paths and the weekly task. Scratch archive and fault controls are preliminary local evidence; retain the exact reviewed results before claiming P3 complete.

## First transition and remaining proof

- INFRA still owes the installed-writer inventory, persistent mount and serving identity, restricted custody and independent restoration of the actual incumbent and retained predecessors. The previous witnessed 857-byte digest is recorded in the Step 2 audit. A new valid incumbent requires fresh provenance.
- OLD coordinates the fence and drain for both manual entry points, the archive trigger, legacy timer, process and supervisor, and the normal deploy-tool rehearsal. The old process cannot participate in the new lock. Claim recovery after a dead writer requires the approved independent recovery procedure.
- NEW owes both migration-compatible exact revisions with the same reviewed preservation code, four-job CI and review, the seven live #1263 telemetry columns, the ledger-only rollback contract, renewed per-leg gates and serving-process readback. The original D and return remain held. Both revised legs must prove the same current weight bytes against INFRA’s independently held receipt before any later release.
- Coordination receipt `1583452813390905445`. This round starts no live read, staging action, data migration, deployment or write release. Return to row 112 Step 2 during review waits; preserve row 124b’s Dec 18 14:27 UTC preflight, 14:30–15:30 UTC capacity-only observation and 15:29 UTC end check, and joint 8a/8b after NEW 9j and a PM slot.
