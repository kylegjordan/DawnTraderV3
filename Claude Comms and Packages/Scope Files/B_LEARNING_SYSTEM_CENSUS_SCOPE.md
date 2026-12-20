# B-LEARNING-SYSTEM-CENSUS — scope

change-class: non_architecture

Sprint to Live row 77 · Master Plan Infra item 7 · #661 with the #630 Q2 carry · INFRA Codex · Coltrane · Step 1 draft.

Kyle asked how the crew could tell whether outcome learning was current or one of the older systems that should have been retired. RUNNING_ISSUES #661 records that question and three neighboring systems that need a census. KD-207 adopts the r4 sequencing at `2dcd85012` and directs INFRA to return the learning/model-sync receipt to CC-B for row 2a0e. The current Sprint to Live row and Master Plan assign this census to INFRA after row 78. The historical #661 entry names CC-A for the original intake. Row 78's writer/reader method and evidence at `52642e9cb95ea40b9ae07a2927c626c2f63176d1` are the baseline.

This batch traces the registered systems and produces a decision record. It authorizes repository inspection, bounded offline controls and the use of already approved retained evidence. Service changes, state writes, restarts, trading changes, retirement and new live access each require their own authority. Findings that could affect a calibration population go to the corresponding owner before that population is used.

## 1. Reconcile intent with current entry points and effects

For each of #661's three systems, plus its direct model-sync, state and outcome-learning boundaries, record the originating directive, boot/scheduled/manual/recovery entry points, mode and configuration conditions, and every in-scope writer, reader, mutator and deleter. Trace paper mode, live mode and VTS separately. Read past an import or registration to show what each path can write and which downstream decisions or diagnostics could consume it. Keep source reach, installed behavior and historical observations separate.

The System Manual Part III chapter 6, Part IV startup flow, and System Impact Map layers 7–8 describe the registered learning, sizing, calibration and shared-state boundaries. The 2026-08-07 Learning and Storage Audit supplies historical positive controls for the calibration scheduler and awareness state producer. Those observations establish activity on their recorded dates. The audit still owes current consumer evidence.

| Registered item | Original intent and prior decision | Step 2 proof needed |
| --- | --- | --- |
| Adaptive Learning Repository | Directive 11.1B, SQL-backed weight rehydration with time decay. System Manual chapter 6 §11 and B-DB-REGIME-ENUM-ALIGN record the KD-119 dormant-limb disposition (5), with deletion held. KD-142 placed cleanup after live. | Check the difference between the historical #661 sizing lead and the reviewed dormant route. Reconcile sizing and telemetry entry points, database lifecycle and any surviving reader at the pinned source. Keep the existing retirement placement. |
| ML Calibration Scheduler and direct output boundary | Directive 11.7I-04 schedules VTS-derived recommendations and centralized logging. Current source `server/index.ts:1244–1245` imports and calls the scheduler. OLD's §16.8 / #174 records disposition (4) for the old routine and scheduler and preserves the shared predictive-adjustment sink, its routes and other writers. | Trace the scheduled and manual recommendation writers to the shared sink, then any direct and indirect consumers. Keep the OLD teardown and its preserved routes separate. An initialized scheduler alone supplies no consumer proof. |
| Awareness Core | Phase 8.94 aggregates autonomy, cognitive and system-health state and persists awareness records. **Provisional disposition (1), limited to the Phase 8.94 admin state/history diagnostic path at the pinned source.** Keep that diagnostic path. The source connects the state writer to the admin history route and the Systems Awareness tab. The August audit supplies a historical producer witness. | The census assigns the service-wide disposition. Revise the provisional call if authorized evidence shows an installed-path break or the owner confirms a different current purpose. Grade any decision consumers on their own evidence. Inventory scheduled and route-driven writers, read/reset/delete paths, storage and event consumers. Name the evidence owner and return trigger for any missing witness. Preserve existing behavior during the census. |
| Current outcome learning and model-sync boundary | #661 records B67.4 outcome feedback as used in the live confidence chain. **Disposition (1) for the recorded B67.4 control.** Retain that path for the census. Its current wiring is a check to reproduce. The adjacent model-sync boundaries are read for effects and qualify the handoff if a consumer can be proved. System Manual chapter 6 §2 records source-, asset-, regime- and strategy-keyed learning. System Impact Map §8.4 describes the canonical weights artifact. | Reproduce the registered outcome-feedback positive control. Trace the direct model-sync and shared settings boundary for notices, replay, and calibration consumers. Label display, shadow and decision paths by evidence. Reuse row 78's shared writer/reader checks and preserve #1254 as a separate installed-evidence carry. |

**Direct source read at the scope pin.** Dynamic sizing calls its internal weight reader, which imports and calls `loadAdaptiveWeights`. The open question is which ordinary entry points still reach dynamic sizing under each mode. The server startup calls the ML Calibration Scheduler, which registers its scheduled callback and startup check. The original implementation header at `ff97cce4e` attributes the schedule and centralized logging to Directive 11.7I-04. The commit message below records the surrounding report and log changes. For Awareness Core, the scheduler source defines two jobs and a boot callback, and the admin reflection route calls `reflectAndRespond`. The diagnostic source chain is `server/services/awareness-core.ts:180` (state insert), `server/routes.ts:18980` (admin history read), and `client/src/components/system/enhanced-system-monitoring.tsx:1072` and `:1229` (query and render in the Systems Awareness tab). Installed reach and any other downstream effects remain census questions.

**Verification.** At the frozen source, the census finds a known wired output and its actual consumer, distinguishes the current scheduler boot path from a retired scheduler control in row 78, and detects an intentionally omitted reachable reader or writer in an offline control. Each claimed isolation requires independently checked entry and shared-state coverage or an explicit ungraded cell with the evidence owner and return condition. File presence, an unused import, a successful schedule tick and a quiet log window are insufficient isolation evidence.

## 2. Qualify the VTS evidence carried from #630

Follow the rotational lane from effective maker/taker decision to the retained entry-mode record, including family-specific branches and absent stamps. Keep the two #661 questions separate: whether each relevant decision was reached and whether its effective mode was recorded. Count evaluated, recorded, absent and ungradable rows over the same declared population. Capture role, timeframe, class, build, close/entry identity and relevant epoch where retained evidence supports it.

The #661 August intake records the removal of the 11.7S posture damper as a cohort boundary. B-SIZING-DEC-RESTORE names `213e162dc` as the Aug 7 production build for that removal. Pin the actual cutover timestamp and source record before assigning rows to an era. If the timestamp, route or input evidence is missing, keep the affected cell ungraded. The historical #630 missing-stamp figure remains a lead until independently re-derived over its own population.

**Verification.** Confirm the read can find a stamped positive case and catch a deliberately omitted stamp. Reject an attempt to pool pre- and post-cutover records or to count an unknown mode as maker or taker. If the candidate corpus cannot support the claimed conclusion, record the exact missing witness and the owner who can obtain it. Any new retained-data access or runtime evidence beyond existing authority goes through the Step 2 review and approval path.

### Study Framework test plan — row 77 #630 Q2, revision 1

Registered 2026-12-20 at 19:32 UTC. Owner INFRA Codex. Reviewer Coltrane. The already visible evidence is the #630 issue's historical pool split and #661's 11.7S boundary. This scope uses those records to define the test. Publish the exact procedure and data pins for review in Step 2 before inspecting fresh outcome counts.

| Record | Scope-stage test plan |
| --- | --- |
| Question and decision | Decide which VTS entry-mode evidence CC-B may use in maker-versus-taker calibration. The historical typed mode field was present in 1,980 of 41,320 rotational closes and 421 of 421 ideal closes in the #630 post-B7.2b cohort. Reproduce the historical split where the source survives. Then distinguish a lane that bypasses the entry-mode decision from a lane that reaches it and loses the value on the way to storage. Direct evidence of a decision with an absent or conflicting stamp overturns a bypass-only explanation. A proved bypass can explain absence for its verified path. Both mechanisms may apply to different cells. |
| Population and source | The unit is one VTS close matched back to its retained entry and decision through a stable trade identity. Start with the #630 Q2 close population and prove the underlying reader and retention. Use the typed VTS entry-mode record, available matching decision evidence and the reviewed deploy records. Partition rotational and ideal, by relevant family and class where supported, and split by the exact B7.2b and 11.7S cutovers. Use entry-time build to qualify the mode decision. Keep close-time build for the historical reconciliation and report crossed-cutover or unknown builds separately. Step 2 pins the precise date range, clock alignment, environment/build, configuration, source locator, retention and cutoff before grading. Preserve duplicates, unmatched cases, missing fields and unexplained gaps in the audit. Q1's exit archive can provide a labeled corroboration only. |
| Design and controls | Compare eligible rotational and ideal closes within each build era, then test both pathways offline against the pinned source. Reproduce a known stamped ideal case and a rotational example if retained. Drop a known stamp and separately route a fixture around the decision. The instrument must distinguish the two. Use only a decision-time witness to grade what an entry knew. Historical pool comparisons are descriptive and retain the cutover separation, because pool mix, retention and reporting changes may also explain a difference. |
| Measures and decision rules | Publish close counts per lane and era, linked-entry and decision-witness counts, decision reached or bypassed, eligible stamped, missing, conflicting and ungradable. Show stamped counts over verified eligible cases with matched decision evidence, alongside completeness over all eligible closes. Any reproducible wrong stamp or missing stamp after a verified decision defeats completeness in its cell. Zero qualifying cases, ambiguous joins, missing epoch or decision witnesses and failed controls leave that conclusion inconclusive. Exact counts describe the retained corpus. This test makes no population-rate or strategy-performance inference. Stop at the frozen cutoff, and amend an extension before inspecting its results. |
| Run and recovery | INFRA prepares and reviews the source trace, approved read-only extract procedure and offline controls with Coltrane. Start after scope approval, pinned sources and permissions, and any needed protected read window. Stop on lost custody, unsafe resource impact, untrusted joins or unproved controls. Keep restricted rows in their approved store. Publish counts, ref/cutoff, exclusions and reproducible control receipts in the batch record. Coltrane grades evidence use and CC-B receives the bounded handoff for row 2a0e. If a necessary witness is unavailable, record its owner, retrieval dependency and concrete return trigger instead of admitting the affected cell. |

## 3. Deliver the learning/model-sync handoff

For each in-scope path, record original intent, current behavior, an evidence-linked disposition and the claimed or unresolved effect on paper mode, live mode and VTS. Retain prior governed decisions. New findings get an owner, placed home, closing condition and failure condition. A path that can change shared inputs, or whose isolation is unproved, constrains the affected comparison under KD-207 r4. Pass CC-B a compact receipt for row 2a0e with the known current and retired controls, applicable use conditions, and open dependencies. The receipt is evidence for CC-B's distinct review, including the separate 2a0c census.

**Verification.** Reconcile each receipt entry with the approved census population. Pin relevant build/accounting boundaries and reproduce positive and negative controls. The receipt is incomplete if a recommendation has no evidence, a shared writer or reader is omitted, an owner is left unspecified, or an ungraded cell is promoted to a comparison clearance.

## Step 1 review

Source intake is pinned to shared `52642e9cb95ea40b9ae07a2927c626c2f63176d1`. Searched RUNNING_ISSUES #661/#630, BATCH_CATALOG, the two cited completion reports, the August audit, the System Manual and System Impact Map, bridge/canonical, the KD-186 r4 record and repository history. Read the underlying source for the three intake leads and retained the open runtime and consumer questions above. Delivery Board item `PVTI_lAHODmulEM4BfQP4zhTReKg` is #661 in Scope. Coltrane rules on scope before Step 2. P10 and rows 19b and 19c retain their existing return conditions.

Coltrane's 2026-12-20 20:37:29 UTC AMEND on request `1584307901600890911` at `bb0499d6fded61d253dd85cbc9894485fb3465a0` requires the provisional diagnostic disposition above and accepts the row placement, inherited dispositions, B67.4 control and Objective 2 study design. In Step 2, pin both VTS cutovers and the exact entry-to-decision join before inspecting any fresh counts. The amended scope returns for exact Step 1 approval.

## Verbatim introduction records

### Adaptive Learning Repository at `99f75413b7fac6b4c04cfbc510f62034d04bb7f9`

```
Improve adaptive learning weight persistence and rehydration

Implement Directive 11.1B to persist and rehydrate adaptive learning weights with timestamp propagation and time-based decay, ensuring stale learning data does not negatively impact trading.

Replit-Commit-Author: Agent
Replit-Commit-Session-Id: 4ce4eda7-9328-4da9-a57f-39c864befb43
Replit-Commit-Checkpoint-Type: intermediate_checkpoint
Replit-Commit-Event-Id: adb66c3b-6a8c-44fc-9b4e-a86bf05231dc
Replit-Commit-Screenshot-Url: https://storage.googleapis.com/screenshot-production-us-central1/66dcd496-0974-4ab6-b0bf-174ce5b27c58/4ce4eda7-9328-4da9-a57f-39c864befb43/p7YDQtj
```

### ML Calibration Scheduler at `ff97cce4e29eb01b817a1795857ed1558d9ae2bb`

```
Update report generation timestamp and add new data logs

Updated report generation timestamp in 'audit/phase30-fx4-6-report.md' and added new entries to log files 'logs/data_aggregates/hourly/passive_2026-01-26T14.json', 'logs/data_aggregates/passive_2026-01-26.json'.

Replit-Commit-Author: Agent
Replit-Commit-Session-Id: 4ce4eda7-9328-4da9-a57f-39c864befb43
Replit-Commit-Checkpoint-Type: intermediate_checkpoint
Replit-Commit-Event-Id: f11ccef0-6a99-4e61-928b-67c7b85024d5
Replit-Commit-Screenshot-Url: https://storage.googleapis.com/screenshot-production-us-central1/66dcd496-0974-4ab6-b0bf-174ce5b27c58/4ce4eda7-9328-4da9-a57f-39c864befb43/5cm2JxO
```

### Awareness Core at `7fd748d845300d13c7ac65f9009aecf7e615ca6d`

```
Update system monitoring and add awareness core service functionality

Updates system metrics and introduces the AwarenessCoreService for comprehensive state assessment, logging, and event emission.

Replit-Commit-Author: Agent
Replit-Commit-Session-Id: 28c78586-2a62-43cb-a07e-a62cc3a96bde
Replit-Commit-Checkpoint-Type: intermediate_checkpoint
Replit-Commit-Screenshot-Url: https://storage.googleapis.com/screenshot-production-us-central1/66dcd496-0974-4ab6-b0bf-174ce5b27c58/28c78586-2a62-43cb-a07e-a62cc3a96bde/4Gp1BsI
```
