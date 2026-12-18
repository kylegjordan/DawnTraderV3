# KD-248 · #686 learned-weight preservation — Change List draft

Step 3 evidence for the eventual Step 4 review. ANALYST Codex, December 18, 2026. Preserve the learned prior across Entry Gate D and its reviewed fallback. This record covers offline implementation. The first transition remains held.

**Declared change-class:** `architecture`, carried from the governing P19-B-FEEVIABILITY scope. The additional preservation boundary and priority come from KD-248 and the exact #686 pre-audit.

**Step 2 reference:** `Claude Comms and Packages/Scope Files/P19_B_FEEVIABILITY_686_PRE_AUDIT.md` at `df9b095a41fb0f1abf07cbfa4c3ed5d0a2c657b0`, CI `50276717983` four jobs passed. Coltrane’s Dec 18 11:10:31 UTC reply to `1583439745869152319` approves offline design and holds the transition.

| Document | Disposition at this checkpoint |
|---|---|
| Scope | Present as `Claude Comms and Packages/Scope Files/P19_B_FEEVIABILITY_SCOPE.md` and the cited #686 pre-audit. The placement decision is recorded separately in `1-system-manual/pm/decisions/2026-12-18_686-learned-weights.md` at shared `70ec9d7656cee820a18770bca05052238408004a`. |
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

The implementation branch is `review/analyst-kd248-686-step3-retry` with CI alias `migration/analyst-kd248-686-step3-retry`. Its parent is the reviewed, four-job-green Step 2 ref above. The original resolver/archive checkpoint `204bdc84d003bd0f3ca928170b3a55c62fda2856` remains reachable. In CI `50290050418`, the mutation-anchor discovery step classified its in-memory fixture's string replacement as a source mutation. The revised test independently constructs the changed bytes and checks the same length and unequal contents. The same mutation-anchor checker locally found all 48 listed harnesses and zero unlisted harnesses or findings across 10,892 tracked files.

CI `50294374489` at superseded `8f40d60b7c4506445f79adbd3e03e114050e0cf1` passed build, Docker and TypeScript. The database-map check in the Test Suite failed before the application tests ran. The local database-helper validator detected the new route fixture's test connection string. The revised route fixture substitutes the database module, blocks unexpected queries, and exercises the real routes, authentication and scheduler through the existing test storage fixture. The guard and its inventory are unchanged.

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
if (parseWeights(bytes, descriptor.version)._metadata.recalibration?.previousSha256 !== current.sha256) {
  throw new Error('Predictive weight successor must bind its snapshot and current predecessor');
}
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
let recovered: PublicationReceipt | undefined;
if (current.descriptor.previousSha256 && !currentReceipt) {
  // The current pointer moved on a previous call. Repair its receipt
  // before any further smoothing, even if the latest snapshot changed.
  recovered = recordHistory(current, history);
  if (recovered.historyPending) return result("recovered", current, null, recovered);
}
const lastRun = recovered ? current.weights._metadata.updatedAt : currentReceipt?.timestamp ?? null;
const { snapshot, sha256: snapshotSha256 } = loadLatestSnapshot();
if (hasAppliedPredictiveSnapshot(current, snapshotSha256)) {
  return result(recovered ? "recovered" : "already_applied", current, lastRun, recovered);
}
```

## Offline evidence at this checkpoint

| Population | Observed result |
|---|---|
| Legacy real writer at the exact Step 2 source, three synthetic VTS snapshots using the same normalized prior | Full input produced all five vectors `[0.560, 0.200, 0.240]`. Sparse input published three of five. Zero score published five vectors at 0.994 each. These are legacy producer outputs. The reviewed implementation preserves the last complete generation when the latter two cannot pass validation. Coverage and arithmetic changes would need a separate policy ruling. |
| New real writer in a disposable local process with frozen synthetic input | Complete input reproduced the same five vectors, retained the predecessor and wrote matching history. Sparse, zero-score, held, unchanged and before-pointer fault cases preserved the prior. One additional OS process contending on the same lock returned busy. A post-pointer history failure and an injected post-rename sync failure each recovered the already-published generation without another smoothing calculation. Windows scratch writer controls substituted directory flush only, including the named injected fault. |
| Real archive from one synthetic five-regime snapshot and verified generation | Five archive rows shared the tested generation. Held, altered bytes and old regime keys each produced no archive directory or output. |
| Focused local test execution | Nine tests passed and three tests that exercise native publication were skipped on Windows. The real routes refused missing/bad credentials and refused held or wrong-pin writes. The valid status showed the verified bytes and serving PID. The actual registered weekly task refused both coincident first-boundary callbacks and the wrong-pin interval callback. An unrelated scheduled task retained its normal response and successful transparency result. |

Repeat the focused proof from the repository root with `node node_modules/vitest/vitest.mjs run server/tests/unit/predictive-weights-routes.test.ts server/tests/unit/predictive-weights-scheduler.test.ts server/tests/unit/predictive-weights-state.test.ts`. Linux also runs the two native state tests and a route fixture that calculates, publishes and audits real generations through the two authenticated paths and the weekly task. Scratch archive and fault controls are preliminary local evidence; retain the exact reviewed results before claiming P3 complete.

### Same-snapshot retry

A claim-only second reader returned a counterexample at `8f40d60b7c4506445f79adbd3e03e114050e0cf1`. I then re-ran it through the real loopback scheduler route with a five-regime synthetic snapshot. A forced DB transparency insert failure came after generation v3 and its file history entry had committed. The route returned 503. Repeating the request with the identical snapshot published v4 and returned 200. All five vectors moved from `[0.400, 0.250, 0.350]` to `[0.760, 0.100, 0.140]` then `[0.904, 0.040, 0.056]`. Both version receipts survived. The Windows fixture substituted directory flushing only. No staging access.

Coltrane’s Dec 18 12:26:32 UTC reply to `1583460063597699083` approved applying a snapshot's exact bytes once in the entire verified committed lineage, including deliberate repeats and delayed A after B. New bytes at the same filename remain eligible. The writer hashes and parses the same buffer and commits that digest and its predecessor with the generation. The reader verifies each traversed ancestor by hash and version. The legacy incumbent supplies its verified weights with no inferred applied-input identity. A committed result retains its outcome when history or transparency reporting fails and discloses each reporting fault separately. An unrelated task keeps its original reporting. First transition remains held.

The active route fixture exercises a lost response, file-history and DB receipt faults, concurrent attempts, changes at the same filename, A→B→A, and a tampered ancestor. It checks the current digest, publication history and all predecessor files. Both route fixtures passed locally with only directory flush substituted, including a retry that repairs one generation's history and accepts a newer input in the same invocation. The negative control disabled only the snapshot lookup. The repeat returned `committed` where the fixture required `already_applied`, generated a second history entry, and blended all five vectors from `[0.760, 0.100, 0.140]` to `[0.904, 0.040, 0.056]`. The separate held-route control still passed. Native publication remains a Linux CI check.

The first pointer-fault and history-repair witnesses are repeatable in an isolated runtime root. In a separate local process test, terminating the fixture owner left its lock in place and the fresh process refused publication. After verification that the fixture owner had terminated, removing its fixture lock allowed one generation to publish. The production recovery procedure still needs separate review and authority.

## First transition and remaining proof

- INFRA still owes the installed-writer inventory, persistent mount and serving identity, restricted custody and independent restoration of the actual incumbent and retained predecessors. The previous witnessed 857-byte digest is recorded in the Step 2 audit. A new valid incumbent requires fresh provenance.
- OLD coordinates the fence and drain for both manual entry points, the archive trigger, legacy timer, process and supervisor, and the normal deploy-tool rehearsal. The old process cannot participate in the new lock. Claim recovery after a dead writer requires the approved independent recovery procedure.
- NEW owes both migration-compatible exact revisions with the same reviewed preservation code, four-job CI and review, the seven live #1263 telemetry columns, the ledger-only rollback contract, renewed per-leg gates and serving-process readback. The original D and return remain held. Both revised legs must prove the same current weight bytes against INFRA’s independently held receipt before any later release.
- Coordination receipt `1583452813390905445`. This round starts no live read, staging action, data migration, deployment or write release. Return to row 112 Step 2 during review waits; preserve row 124b’s Dec 18 14:27 UTC preflight, 14:30–15:30 UTC capacity-only observation and 15:29 UTC end check, and joint 8a/8b after NEW 9j and a PM slot.

## Step 4 round 2 — keep success truthful after publication

Coltrane's Dec 18 13:13:28 UTC HOLD, reply to Discord `1583470915092746361`, applies to `b3eca3b6e0d5909f1252b1a7651068ed66af9d7e` (CI `50297508274`, four jobs passed). He verified all 12 focused native tests, the duplicate lookup mutation, and the five-row archive control. His three new cases expose a single contract gap after a verified save.

| Injected fault | Original result | Revised rule |
|---|---|---|
| Releasing the writer lock fails after publication | Both triggers returned invalid even though the new version and its history had committed. A repeat found the lock busy. | Both triggers return the committed version and digest with a lock-release fault. The residual lock still fences a repeat. An error during the operation keeps its original meaning even if lock cleanup also fails. |
| The dedicated trigger cannot obtain the verified file timestamps | The trigger returned HTTP 500 after publication. The generic retry saw the existing version. | Return the verified path, size, version and digest together with a separate timestamp availability field. An identical retry sees the same save. |
| Repairing older history records a failed event-log append and a later generation publishes | The response dropped the older failure. | Report the event log failure with the affected older version and digest and keep the newer verified version as the publication outcome. |
| Weekly timer runs the same repair-and-publish path | The timer discarded structured result fields. Its saved summary showed only the new generation. | Keep the exact older version and digest in the retained summary and scheduler log alongside the new committed result. |
| The generation's legacy audit checksum calculation throws | The first calculation took place after pointer verification and could turn a saved result into invalid. | Calculate the audit checksum before moving the pointer and reuse the result for both history and the returned receipt. SHA-256 verification still validates the published bytes. |

```ts
try {
  rmdirSync(lock);
} catch (error) {
  lockReleased = false;
  console.error('Predictive weights writer lock could not be released:', error);
}
// Return the verified operation result independently of cleanup.
return { outcome, lockReleased };
```

The round-2 route fixture injects each failure independently, rereads the committed descriptor and history, and checks whether the next attempt is fenced or recognizes the exact snapshot. The event control reads the actual event log to distinguish the absent older append from the newer append, and the weekly callback must record the older fault in its transparency summary. The checksum control injects only a legacy SHA-1 failure, requires an unchanged descriptor and no history entry, then proves a normal invocation can publish. All five route cases passed in the isolated Windows fixture with directory flush substituted beyond the fixture's existing boundaries. Native Linux durability and the full four-job exact CI remain gates for round 2. The live custody, first transition and rollback gates remain held.

REVIEWER: `kd248_round2_reader` challenged the exact intermediate `3b8e17d1c3dbe246b5627a7a08442488a43d3bff`. The reader exercised the reporting function and the actual scheduler callback in separate in-memory harnesses pinned to that source. The checksum harness substituted publication and history storage, and the scheduler harness substituted the recalibration result and transparency sink. A five-regime control published a synthetic v2. A SHA-1-only fault returned invalid after that same v2 publication. The timer recorded the same retained summary for a clean v3 and a v3 that carried an older v2 append failure. Current route fixtures cover both findings using the actual isolated application paths.

## Step 4 round 3 — preserve audit faults through an input refusal

Coltrane at Dec 18 13:55:58 UTC held exact `a9cf4545efa58097d111d46cfe864080318f0518`, reply to `1583481822115930337`. Exact CI `50305055805` passed four jobs and he independently ran all 15 focused Linux tests. His lock, timestamp and weekly summary reversions each failed their targeted tests. Two gaps remained.

- A previous generation's history repair can succeed while the event append fails, then the current attempt can refuse the missing snapshot. Preserve the refusal and the separate failed append by exact version and SHA-256 in the response and transparency summary. The isolated route fixture verifies the saved pointer is unchanged, only the previously missing history row is added, the event append stays absent, and restoring the same snapshot yields `already_applied` at that pointer.
- The checksum test now faults the second SHA-1 call in the same invocation, the successor calculation. The published pointer and history must remain unchanged, and the normal invocation afterward must still advance. Coltrane's control moved only the successor calculation after publication and observed that the old test passed while faulting the successor exposed the order defect. Native Linux durability and exact CI remain gates for round 3.

```ts
const reportingFaults = recovered?.eventLogFailures ? { eventLogFailures: recovered.eventLogFailures } : {};
if (error instanceof PredictiveWeightsPublicationUncertainError) {
  return { outcome: "publication_unknown", message, ...reportingFaults };
}
return { outcome: "invalid", message, ...reportingFaults };
```

The isolated Windows run passed all five route cases, including the missing-snapshot refusal with its earlier audit fault and the successor checksum failure before any new publication. The run substituted directory flush and extended the fixture timeouts for the local laptop. The native Linux run still grades the exact candidate.

P4 first-transition handoff, both original D and return legs, data movement and all staging changes remain held.

## Step 4 round 4 — report lock cleanup when recalibration refuses

Coltrane at Dec 18 14:50:18 UTC held exact `0fc41ba4cee8d68fea977297d6fea9b20bd8d433`, reply to `1583495803828310068`. CI `50312551515` passed four jobs. He ran all 15 focused Linux tests and independently reproduced both round-3 mutation controls. Adding a failed lock removal to the refusal exposed one more reporting gap. The authenticated request returned 503 and retained the v9 event-append failure, but omitted that the lock remained in place and would return 409 on retry.

The state helper keeps the original exception when lock removal succeeds. If the operation and lock removal both fail, the helper preserves the original exception as the cause of a typed lock-release error. Recalibration keeps the original response classification and exact audit receipt and adds the existing `writerLockReleased: false` field. The response and transparency summary carry the independent cleanup fault. A residual writer lock continues to fence all later writers until independent recovery.

The combined regression fails against round-3 production code at the absent lock receipt. The corrected local Windows run passed all five route cases, with only directory flush substituted and the fixture timeouts extended. The combined case proved the refusal and the generation's exact event-append failure remained visible, history contained the repaired row, the event append remained absent, and a restored snapshot returned 409 while the residual lock was present. After fixture-only cleanup, the same retry returned `already_applied` with pre- and post-retry pointer and history bytes equal. Exact native Linux CI and review remain required.

The three changed server files applied to both round-3 proof trees. The resulting fallback `d553ddc3e0d2cee4e43dd96180a37a3eeeb5bd0b` and D `0ff16ef2b43759abe6e7e741f6fcb93b2636c331` match across all eleven common server files. Each keeps all 232 migration-manifest members and the historical tracked v1 blob. The 16-path D diff stayed byte-identical across the two rounds. These are proof trees only. The first transition and both original Entry Gate D legs remain held.

## Dec 18 Step 4 exact ruling and Step 5 placement preparation

Coltrane at 16:08:15 UTC approved the offline code candidate 93133015cc6c11fdb78c1feb123984fcec67d709 in reply to Discord 1583515259384365210. All four exact CI jobs in 50321697716 and all 15 focused Linux tests passed. Coltrane independently reproduced the authenticated 503 refusal, exact v9 append failure, separate lock cleanup receipt, v9 history repair and unchanged pointer. With restored input, the surviving lock returned 409. Fixture-only lock cleanup restored already_applied with byte-identical pointer and repaired history. Suppressing the cleanup field or only its transparency text failed their respective assertions.

Step 5 opened with the shared-parent comparison at 41035cdbcf41ca3e19893eef391114bd16561090. The server-only diff from df9b095a41fb0f1abf07cbfa4c3ed5d0a2c657b0 to 93133015cc6c11fdb78c1feb123984fcec67d709 applied to a temporary index against that parent. All 11 resulting server blobs equal the reviewed blobs. The proof-only tree is 78111012405edd2ed42d45bc904d6cc630a6f97a. CI 50334096807 on the sampled shared parent was still running. Discord 1583517818278641745 handed the server-only patch and remaining obligations to NEW, OLD, INFRA and PM. The reviewed R4 pin remains unchanged.

The code-review approval covers the offline candidate. Shared placement awaits the current green parent, coordinated placement and the revised exact D/fallback evidence. INFRA owes independently restricted recovery and custody of current and retained generations. OLD owes the ingress and timer fence, drain and rehearsal. NEW owes the revised exact migration-compatible pair with seven #1263 telemetry columns, the ledger-only rollback contract, renewed per-leg and Phase B/OLD checks, and exact review. Original D and fallback, the first transition, data move, deploy and restart remain held.
