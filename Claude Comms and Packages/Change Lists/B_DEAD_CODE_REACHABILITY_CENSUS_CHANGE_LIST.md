# B-DEAD-CODE-REACHABILITY-CENSUS — KD-16 handoff

Step 3 · Sprint to Live row 78 · INFRA Codex · reviewer Coltrane

## Approved evidence and decision boundary

The intake contains 34 records. Coltrane approved the offline pre-audit at
`2ebf5d5105e1253f88f840afa22699c4e37b638f` on Dec 18 at 23:37:10 UTC, in response to
Discord `1583627908876861651`. All four jobs passed at that exact ref in CI `50406524906`.
The original scope is `ac9a825fe6765d2e5f62d90c9d6f30e413868221`. A4 in the approved
[B_DEAD_CODE_REACHABILITY_CENSUS_PRE_AUDIT.md](../Scope%20Files/B_DEAD_CODE_REACHABILITY_CENSUS_PRE_AUDIT.md)
owns the numbered evidence, A41 maps both architecture documents and A42 pins the disposition sources.
The table below keeps those numbering and ownership boundaries.

Four records carry a verified prior removal of the named limb, with surviving components preserved.
The other 30 have an existing governed disposition or evidence still needed. KD-16 requires before-live
removal of dead or one-time code whose isolation from paper and live trading cannot be established.
Send unresolved cases and confirmed dependencies to PM for that before-live decision path. Preserve
existing owner commitments and separately approved placements, including KD-117 below. This handoff
proposes no new deferrals, changes no running system, removes no code and grants no data access.

## Placement and evidence for each intake record

| A4 | Candidate and recorded owner | Paper mode evidence | Live mode evidence | Placement or next evidence |
| --- | --- | --- | --- | --- |
| 1 | Row 79 Legacy TradingEngine · OLD | Legacy manual close reachable in source | Separate legacy close branch reachable in source | Keep the existing before-live review. Witness serving responder and legacy rows, and keep the retired automatic monitor separate. A18/A30. |
| 2 | Row 80 SQE copy · NEW | No named caller in assessed source, active birth and RTB sources present | Candidate installed and computed callers unknown | Preserve the canonical evaluator and row 80a. Require installed and external caller coverage before changing placement. A27. |
| 3 | Row 81 trailing-percent residue · INFRA | Metadata flows to API and cancellation receipt. The tested display and exit cases are insensitive to the old value. | Live bracket and metadata readers ungraded | Preserve distinct ATR and SMA inputs. Establish served exits, metadata and archive coverage. A7/A14/A15/A18. |
| 4 | Row 82 #589 calibrated-profit calculator · OLD | Legacy export has no literal call in the scoped search. Coefficient and display paths remain connected. | Same source boundary, serving use unverified | Preserve learning, coefficient history, predictions and VTS boot or refresh. OLD to grade actual consumers. A25. |
| 5 | Row 83 Kraken WebSocket V1 · INFRA | V1 fixtures bypass both old handlers. Current paper exits depend on surviving spot state. | Shared spot feed, separate gated live entry and bracket branches | Preserve V2 writers, reconnect and diagnostic state. Grade both modes and retained labels separately from the prior #507 removal. A8–A10/A18. |
| 6 | Row 84 #218 legacy fee helper · OLD | Legacy helper has no named call in scope. Class-aware fee path remains active in source. | Installed callers and use ungraded | Preserve signed fees and friction inputs. OLD to verify actual consumers with both asset-class controls. A25/A41. |
| 7 | Row 84a #1236 one-time VTS file purge · OLD | Shared maintenance route can rewrite retained files and reset rolling results | Same shared file and state boundary | Retain row 84a and its authority. Verify the installed and external caller population without invoking the purge. A28. |
| 8 | #1086 guardrail-policy residue · ANALYST | Legacy helper has no tracked direct invocation. Canonical controls and classifier survive. | Installed rule inputs and consumers ungraded | Preserve 4.b2 handoff and active classifiers. Establish actual edges in both modes. A21. |
| 9 | AI Chat Removal residual · ANALYST | Registered conversation route. Watchlist callback needs populated cards. | Same source path, serving and cache effects open | Keep the existing residual scope and earlier trade-action retirement. Confirm mounted use and retained data before changing either. A31. |
| 10 | #1267 user-link census · NEW | Present rows and writer use open | Present rows and writer use open | KD-117 places NEW's census and any subsequent enforcement after live. Row 78 assigns no isolation grade. Require visible catalog rows, grants and actual readers and writers for any change. A33. |
| 11 | #1264 AI Brief residue · NEW | Prior schedule shutdown verified. Manual and history paths registered in source. | Shared routes, serving use open | Preserve existing after-live placement and history. Separate the remaining reads from the CLE input and the previous badge evidence. A32. |
| 12 | #1263 leftover enum values · ANALYST | Residual labels traced in source and archived catalog, runtime use open | Same shared labels, actual consumers ungraded | Preserve approved after-live residue and active canonical regime and typed-cost work. Require current writer and population witness. A34. |
| 13 | January Limb Cleanup · ANALYST | SQL restart reader already removed. Separate file timer, ranking and DSE reads remain open. | Same source boundary. Historical paper-mode replay gives no live grade. | Resolve the named helper and phase 2 rows with ANALYST and OLD. Preserve current telemetry under KD-142. A35. |
| 14 | #422 FX5 diagnostic · NEW | Registered route reads the paper-mode window | Registered route reads the live-mode window | Preserve the independent FX5 provider. Require exact serving build, positive scanner log control, bounded access history and old client use evidence. A6/A17. |
| 15 | #1042 calibration authority flag · NEW | Scoreboard API carries the flag. Downstream decision use remains open. | Same projection, with independent fee resolver | Preserve P19-B12 ownership. Check actual schema and customers of the projection before proposing a removal. A20. |
| 16 | #507 monitor wrapper · NEW | Named wrapper already removed. Surviving monitor and separate book breaker traced. | Same shared source. Installed coverage remains open. | **Carry verified prior removal** `cdf74ab5d`. Preserve the monitor and breaker. A36. |
| 17 | #1055 reviewer legacy writer · INFRA | Dispatch depends on parts and composition state, independent of trading mode | Same source behavior. Current reviewer layout ungraded. | Preserve P-2 and its self-test order. Verify installed Helsinki layout and the four dispatch cases. A28. |
| 18 | #154 ARM constructor argument · ledger OLD | Constructor argument removed, independent ranked allocation and retained history remain | Same source, serving coverage open | **Carry verified prior removal** `e3a22c15a`. Preserve allocation and file compatibility. A36. |
| 19 | #518 commented guardrail block · NEW | Wrapper reached, old commented body inert | Same tested source boundary, actual installed callers open | Preserve the Phase 20 decision, settings, active wrapper and outcomes. A21. |
| 20 | #528 bespoke trades screen · NEW | Paper query and event refresh run in fixture, preserving venue-quiet display | Paper query/refresh disabled and placeholder shown. Shared hooks and cache adaptation still ran in fixture. | **Carry verified prior removal** `a8dc548de` and P19-B8.7. Preserve shared behavior and require separate actual traffic and cache evidence for further changes. A36/A39. |
| 21 | #537 freshness monitor · intake NEW | Current invocation and output effects open | Same evidence gap | Carry KD-48: the #441 replacement watch and Rule 18 retirement of the rescued July draft belong to `B-XSTOCK-SESSION-FRESHNESS` row `3b.f-c`, with OLD building and ANALYST owning scope and governance. Inventory row 63 `RETAIN_GOVERNED_DIRECT` remains until reconciled at retirement. A19, `c65813bcd`, approved pre-audit `ecc395cbe5`. |
| 22 | #625 governance deadline keys · NEW | Indirect deployment dependency through checker and alerts | Same deployment dependency | Preserve true overdue and correct clearing paths. Require exact installed checker and retained-key use. A23. |
| 23 | #686 learned weights · ANALYST | Existing preservation dependency in status, writer and scheduler | Same shared dependency | Retain KD-248 pre-D preservation handoff and obtain its independent allowed acceptance. A38. |
| 24 | #917 legacy Asset Capabilities · ANALYST | Mode-independent authenticated reads and manual sync, separate from venue grid | Same registered path. Current rows and outside callers open. | Preserve F-G-1 sequence and both controls. Grade the legacy upsert and sizing refresh separately from the live grid. A37. |
| 25 | Orphan Root Scanner · original ANALYST, successor NEW | Old copies removed. Current FX5 remains connected in source. | Same source. Previous boot proof applies to its exact build. | **Carry verified prior removal** `5674c012b`, release `ad01f5339`, absorbed row 2a0d. Preserve FX5 and the duplicate-clock fence. A36. |
| 26 | Scanner Dedupe Dead Table · ANALYST | Legacy table and active filter pool both reach the source decision. Current rows open. | Same source and coverage limit | Preserve active pool. Require current writer and reader population. Keep entry 1's manual close separate. A24/A30. |
| 27 | §16.2 storage isolation · unassigned in intake | Connected legacy storage example | Remaining domains and installed live effects open | Freeze exact domains and obtain owner through PM. Preserve §21.4.3 sequence. A26. |
| 28 | §16.3 schema simplification · unassigned in intake | Connected legacy reports and storage operations | Shared schema, exact live use ungraded | Freeze actual tables, enum and migration history. Require custody, restore and role-scoped caller evidence. A26. |
| 29 | §16.4 old safety service · unassigned in intake | Mounted administrative switch and current entry guard | Mounted administrative switch and legacy entry guard | Connected through the safety state. Bring PM the timing and owner gap, preserving both transition paths. A22/A41. |
| 30 | §16.5 editor diagnostics · unassigned in intake | No frozen candidate files or diagnostics | Same evidence gap | Freeze exact diagnostic and paths, with compiler roots, server build entry and installed effects. Preserve separately governed fixes. A38/A41. |
| 31 | §16.8 teardown/#174 · OLD | Shared adjustment writers and archive count still connected | Same source boundary, named retirement limbs open | Preserve the October 3 amendment, shared sink and readers. Pin the exact remaining teardown with OLD. A29. |
| 32 | §16.9 login reset/#936 · ANALYST | Production guard reached in source. Actual non-production dependency ungraded. | Same source boundary and deployment limit | Preserve existing after-live #936 scope. Need authorized retained process and isolated account-store evidence. A29. |
| 33 | Row 3n.b legacy level tables · ANALYST | Named legacy relations in retained catalog, actual rows and callers open | Same scope and limit | Preserve existing ANALYST scope. Require current role-scoped catalog and reader/writer census with custody and restore. A26. |
| 34 | #1254 Regime Archiver · INFRA | Shared file and app-loop effects ungraded against the paper monitor | Shared effects ungraded against live feed or route. Live execution has no witness. | Require installed working directory and device, closed source inventory and privately verified restore, plus four work-positive resource controls. Keep the existing holds. A1/A2/A12/A13/A16/A40. |

## Regime Archiver review conditions

- **Custody.** The fixture verifier reported success with one missing payload, and success with zero
  files when the manifest was missing or malformed while both payloads existed. An independent inventory
  comparison refused all three cases. Require a pinned source manifest and payload inventory with hashes
  and a restore that fails each case. Missing and unreadable manifests, missing payloads and bad custody
  all yield unknown for the original store. No current hosted proof is claimed.
- **Actual work.** A list limit of one still read both fixture files, and compression returned success
  without doing compression until a file qualified by age. Observe archive reads, trigger, verify, and
  age-eligible compression separately on the bounded file population. Compare the same baseline and
  candidate footprints, plus A40's planted failures. Witness the paper monitor and live feed or route
  independently. A live execution grade also needs its own positive witness.
- **Historical provenance.** The boot call in `6f6569a70:server/index.ts:792–793` was removed by
  `1be844baf954c4b8857e2ea2aea38aa524f2e035`, which retained the deletion export. The current checked
  source still registers the three manual operations separately. The historical change can establish
  neither current external caller coverage nor permission to exercise those routes.

## Verification and return

Reconcile this table against the same 34 A4 positions and A42's exact evidence at Step 4. In addition
to the four verified prior removals, ask Coltrane to independently derive one connected decision or
scope limit and one remaining evidence gap from the pinned source. A duplicated or missing intake
record, a claim of isolation without positive controls in both modes, or a proposed change to an
existing owner or placement without the applicable decision fails the handoff.

REVIEWER: e108b0927 handoff and approved 2ebf5d510 pre-audit · Do the 34 records preserve the intake and governed dispositions? · Clarify KD-16 fallback, KD-117 placement, #537 classification and the removal/release distinction · re-derived y from DECISIONS.md KD-16/KD-117, A19/A33/A36 and removal 5674c012b before release ad01f5339.

Keep P10's Dec 19 00:02:01 and 00:12 UTC natural readbacks, row 19b observation, and row 19c's
installed-reader, database-owner and cleared-slot conditions. Prioritize those protected returns.

## Step 5 — Shared placement and CI

- Sole parent `c1745d31808b5e6d8ac5320506e9b9149b5e8fa1`, CI `50602278333`: TypeScript Check, Test Suite, Build and Docker Build succeeded.
- Exact candidate `1011e3e0c96b54bf1f9a5611de5798ccb22a6136`, CI `50603186345`: the same four jobs succeeded. Coltrane's Step 4 ruling at `f6a4b2ab8929bc3dcf42d8faff42cfdac73c132d` accepted the three census documents. Their Git blobs match the shared commit, byte for byte.
- Shared fast-forward of that exact candidate verified at 09:18 UTC, zero behind and zero ahead. Shared CI `50606689733`: the same four jobs succeeded.

## Step 6 — Staging deploy does not apply

The whole placement is five Markdown files: the census Scope, Pre-Audit and Change List, the SPRINT_TO_LIVE_PLAN row 78 and the session POSITION. The DawnTrader app, trading sources and staging UI assets match the parent. The build embeds its commit SHA, so this is a source comparison. The plan update is consumed by governance tools. It has no installable staging change from this batch.

## Step 7 — First-pass verification

- At the pinned intake `0c5f29adef7489b4c3f8d4253b400fafede446ad`, read the seven plan rows 79–84 and 84a, the 26 top-level bullets under Legacy and dead-code cleanup in PRE_LIVE_SPRINT, and the explicit #1254 addition in plan row 78. Row 80a is the independent normalizer and is outside this population. Map the source identities in order to A4, then compare the A4 label and number to the handoff and require one A42 evidence row per number. All 34 matched. An identical-count label swap, missing row and duplicated row failed the check.
- The four marked prior removals are entries 16/#507 at `cdf74ab5d`, 18/#154 at `e3a22c15a`, 20/#528 at `a8dc548de` and 25/root scanner at `5674c012b`. The latter was released at `ad01f5339`. Confirm the owner and evidence constraints on the other 30. KD-16 sends connected and unresolved items down the before-live decision path. KD-117 still governs #1267 after live, and #537 retains its #441 classification.
- Compare parent to placement with `git diff-tree --no-commit-id --name-status -r 1011e3e0`, then compare the three approved path objects at both `f6a4b2ab` and `1011e3e0` using `git rev-parse REF:PATH`. No app or UI path was touched. An equivalent runtime-path check detected 16 changed runtime paths at the historical `a8dc548de^..a8dc548de` control. There is no staging screen that renders the new evidence.
- The plan feeds the existing governance census and alert owner resolution. Run `scripts/governance-checker/census.mjs`'s exported `parsePlan` against the plan Git blob at each ref. Row 78 changed from queued to named and in flight, with the same owner. The other 331 section-4 rows and the parsed section 0, 5 and 6 records match. Renumbering the row made the row-78 check fail. Run `comms-infra/discord/alert_owner_route.py`'s `parse_plan`, `parse_register` and `batch_owners` on those exact plan and register blobs. The plan adds only the row-78 CC-INFRA fallback. All 232 effective owners match because the register already names the same owner. Removing that register entry from the fixture exposed the plan fallback.
- REVIEWER: exact placement `1011e3e0` · Is the intake intact and is there a runtime or staging UI change? · independent source parse matched 34/34 and caught a same-count #537-for-#625 substitution; historical control detected runtime paths; exact alert parser and planted warning matched ownership · re-derived yes at placement. The separate weekly census parser sample is NOT RE-READ.
- This step grades the published census and its governance inputs. Serving and external callers, private restore proof, host resource use, removals and cross-owner placement still have their original gates.

## Step 8 challenge and correction

Coltrane at Dec 20 10:17:53 UTC independently rederived the 34 records, four prior removals, exact placement, governance census and alert routing inputs (request `1584151809239552112`). His disposition challenge failed on record 21 because the handoff carried #441's inventory classification without the KD-48 replacement and retirement placement. Corrected A19, A4 record 21, A42 and the handoff under the exact KD-48 and approved #441 sources above. Current staging or external invocation and actual retirement remain governed by their own evidence and approval. The correction returns to independent Step 8 review.

Coltrane accepted the KD-48 correction at `29eeaf2bf1b8c892af1260513426d18490732533` on Dec 20 at 10:54:07 UTC in response to `1584160574114373733` (CI `50612732132`, four green). The weekly census remained held pending the W51 format repair. Record 21 keeps `RETAIN_GOVERNED_DIRECT` until the replacement and retirement reconciliation pass.

Coltrane confirmed Step 8 on Dec 20 at 12:54:14 UTC in response to `1584191452119040091`. Shared `6cce9520638ddf5e4610b8df1084494a693d6e87` passed all four jobs in CI `50625217436`. Its one-file W51 repair matches the reviewed `0b521d26d0261624e0f6ec9c67a4a5875dbc16cc` handover blob. Both owners replayed at Dec 21 09:00 UTC with offline sinks (OLD `1584186205766033550`, INFRA `1584186195116687391`). The reviewer independently derived one W52 intent and one exact-ref result box, placing 526 of the 529 open issues. His original and shared-parent controls each emitted only the failure intent and wrote no box. Reverting either adjusted line independently failed the parser. The five disposition rows survived intact, and the repaired fixture gave identical counts and lists at the original placement and KD-48 correction.

Step 9 has no outstanding census correction after those checks. Proceed to the Step 10 document ledger for the repository-only census. The staging and external-use checks, removal authority and cross-owner placement gates stay with their recorded owners and follow-on work.

## Step 10 — Governance ledger

CHANGE-CLASS: non_architecture

This ledger records the document dispositions at the exact review candidate. Step 11 carries its own closeout and completion-report links.

| Tier | Document | Disposition | Evidence or remaining condition |
| --- | --- | --- | --- |
| T1 | BATCH_CATALOG | ✅ | Adds the scoped classification, census result and Step 8 verification to the catalog. |
| T1 | PHASE_HISTORY | ✅ | Records the 34 intake records, four historical removals and retained #1254 dependency. |
| T1 | SPRINT_TO_LIVE_PLAN | ✅ | Row 78 records Step 10 and the verified 34-record intake, with the completion report link owed at Step 11. |
| T1 | MASTER_PLAN | ✅ | PM recorded item 6 at Step 10 on shared `19830cd34`. |
| T1 | PHASE_19_PLAN | N/A | Row 78 is a Sprint to Live row, and neither its ID nor title is in the Phase 19 plan. |
| T1 | Shared MEMORY and Infra POSITION | ✅ | The shared memory points to #1254 and KD-16, and INFRA recorded the Step 10 return on the separate verified owner topic at `779f24b8a`. |
| T1 | Census Scope | ✅ | Published the approved 34-record intake and the paper and live isolation criteria at 1011e3e0c. |
| T1 | Census Pre-Audit | ✅ | This candidate carries the accepted A19, A4 record 21 and A42 corrections from `29eeaf2bf` into the evidence originally published at `1011e3e0c`. |
| T1 | Completion Report | BLOCKED — Step 11 | The final report follows exact Step 10 review and shared placement. |
| T1 | Observation | N/A | The scope specifies a repository census with follow-on runtime proof owned by the relevant items. |
| T1 | CC_INFRA_SESSION_TASK_LIST | ✅ | PM recorded the matching Infra item at Step 10 on shared `19830cd34`. |
| T1 | CC_A_SESSION_TASK_LIST | N/A | OLD owns this task list. |
| T1 | CC_B_SESSION_TASK_LIST | N/A | NEW owns this task list. |
| T1 | CC_C_SESSION_TASK_LIST | N/A | ANALYST owns this task list. |
| T1 | Coltrane reviewer memory | ✅ | Coltrane recorded #537 and #1254 with their separate removal gates in his 14:39:07 UTC ruling on `1584217228474327072`. |
| T2 | SYSTEM_MANUAL | ✅ | Corrects the Regime Archiver status and distinguishes the retained manual operations from the retired schedule. |
| T2 | SYSTEM_IMPACT_MAP | ✅ | Records the disabled Regime Archive schedule, retained source operations and ungraded shared-resource effects in §8.3 and B70.2. |
| T2 | RUNNING_ISSUES | ✅ | Records the three actual #1254 callees, bounded log and file evidence, and the owner and KD-16 return. |
| T2 | CHANGES_AND_FIXES | N/A | The row 78 diff contains documentation only. |
| T2 | POST_AUDIT_ROADMAP | N/A | OLD retains §16.8 and #174 under `1584199240379269242`, and row 78 records the owner's cross-reference in #1254. |
| T2 | ADJUSTMENT_FRAMEWORK | N/A | The census traces existing adjustment state and has no parameter change. |
| T2 | AUTHORITY_BASELINE | N/A | KD-16 and the existing owner decisions govern each disposition. |
| T2 | STORAGE_POLICY | N/A | The census leaves archive location, retention and restore authority with the existing items. |
| T2 | MULTI_ASSET_VTS_EXPANSION_PLAN | N/A | The A–F 15-minute recalibration working list was reviewed and the census introduces no outcome or calibration boundary. |
| T2 | Database map | N/A | No schema, index or retention change appears in the batch diff. |
| T2 | STUDY_FRAMEWORK and EDGE_FINDING_METHOD | N/A | There is no trading calibration, threshold, strategy or score change. |
| T2 | ASSET_CLASS_ONBOARDING_WORKFLOW | N/A | The census introduces no asset-class onboarding work. |
| T2 | BUILD_METHOD_PLAYBOOK | N/A | The census follows the existing role and review workflow. |
| T2 | LANGSTON_ARCHITECTURE | N/A | The evidence records existing reviewer-tool use and changes no reviewer build. |
| T2 | CLAUDE and CONDUCT | N/A | No standing rule changed. |
| T2 | CLAUDE_MD_RULE_HISTORY | N/A | CLAUDE is outside the census diff. |
| T2 | DELETED_COMPONENTS_LOG | N/A | The census verifies four prior removals and removes no component. |
| T2 | MISTAKE_PATTERNS | N/A | The existing weekly census control was exercised and the row 78 work introduced no MISTAKE trailer or weekly mistake pass. |
| T2 | GOVERNANCE_EXCEPTIONS | N/A | No matching row 78 exception appears in the shared register, and the census scope has no observation period. |
| T2 | ALERT_HANDLING_PROTOCOL | N/A | The row 78 plan fallback was verified against the existing dispatcher owner map and changes no alert process. |
| T2 | DELIVERY_BOARD_PROTOCOL | N/A | The row 78 card moved to Governance under the existing board protocol. |
| T2 | CLAUDE_CODE_FEATURE_WATCH | N/A | The batch has no daily reviewer model or feature check. |

OLD's Dec 20 13:22:12 UTC disposition `1584199240379269242` reviewed the two wording sites and A29/A41 against shared `ece51b899`. It permits the #1254 cross-reference under Step 10 review and keeps ownership of §16.8 and #174 with OLD. The checked independent writes, Machine Learning reads and Regime Archiver count reader are source findings. Installed use, any sink changes and any retirement retain their existing scope and reviews.

The local candidate's production census parser compared its placement results with exact parent `19830cd343426b05574cf957b0702d751e5f271e` using the parent's 593 report filenames and the current plan and issue ledger. Only row 78 changed among 332 sprint rows. All 529 open issues kept their placement, including the explicit #1254 home. Renumbering row 78 failed the check, and removing its #1254 marker made the census lose that placement.

The alert owner's plan and register parsers returned the same 232 effective owners. In a control, mutating the row 78 plan owner changed the fallback only after removing that batch's register entry. The accepted KD-48 Pre-Audit blob matches `29eeaf2bf` byte for byte. The local census test suite passed all 228 assertions.

The Dec 20 14:39:07 UTC review on `1584217228474327072` accepted the census and routing at `097535d79` and requested these documentation corrections. The current candidate grades §8.3 and #1254 against the actual three route operations, and carries no per-session memory change. The latest verified outside copy came from the separate P10 owner topic `779f24b8a` (24,474 bytes, SHA-256 `f99422d38d38825679a6923b466bf362241d58d9ffd87c1dd337f83913ee5fce`). PM owns the close-link placement across the plans and register.
