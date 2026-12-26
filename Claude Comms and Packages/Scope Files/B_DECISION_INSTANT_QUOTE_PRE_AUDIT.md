# B-DECISION-INSTANT-QUOTE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**December 17, 2026 · Step 2 of 11 · Offline audit and proposed evidence method · Owner ANALYST Codex · Reviewer Coltrane.**

**PREVIOUSLY STATED:** The DASH/USD example in #1060 amendment 8 had a 28,058 ms gap between two stamps. The earlier ratios used to rank side versus drift were withdrawn. **NOW:** The historical stamp gap still stands for that one example. Coverage and the size of either effect remain ungraded. **REASON:** The two stamps describe distinct observations, and the historical witness does not identify the quote used by the winning decision (`52a1a51f3`, `a91ced201`, `084b82c46`). No new cohort number is reported.

**PREVIOUSLY STATED:** Phase 19 `3n.n` carries a historical 20 of 24 crypto maker comparison, a reviewer comparison of 14 of 24 that was withdrawn, and an earlier 2.6–3.6× ranking. **NOW:** These are historical accounts of different comparisons. The ranking is withdrawn, and no replacement estimate is graded. **REASON:** The decision and witness time and source differ, and the original rule about falling outside the spread was withdrawn in `a91ced201`.

Row 112, Phase 19 `3n.n`, #1060 amendment 8. Scope approval is recorded in [the Scope](B_DECISION_INSTANT_QUOTE_SCOPE.md) at reviewed ref `dfa007914d8256871356c7e6c83e37024e219ea7`. Source is pinned to shared `6de53ac23827e750ed94c57915b9a957e2f54005`. The audit below enumerates repository paths and proposes how to qualify retained evidence. Effective settings, actual row coverage, the approved Study Framework freeze and any eligible staging verification window remain open.

## 1. Repository audit

### Entry points before the writer trace

The engine creates one regular position-monitor timer per running instance in `start` (engine `:2019,2180–2206`), with boot outage recovery before the first pass and an immediate initial pass. The service start/resume paths (`active-engine-service.ts:801,867,958,1718`) reach the same engine start via the manager (`active-portfolio-manager.ts:190–241`). The promotion interval, market-data subscription/watchdog and signal-orchestrator start feed the engine. Their entry points do not themselves settle exits. The manager owns paper single and bulk closes through the two HTTP routes in A5. Stop service reconciliation (`active-engine-service.ts:1352`) can settle through its own call outside the regular monitor. Ledger reconciliation and the outage retry therefore belong in the writer population even though the regular timer has one creation site.

The shared mode gate and process-wide position latch serialize attempts for the same position. The hard-reset database step takes the mode gate exclusively (`position-close-latch.ts:2–35`). The durable open condition arbitrates engine/reconciliation overlap. The paper xStock transaction adds the exact position check and atomic removal described in A6. The in-memory monitor latch is scoped to the process. The archive writers, VTS runner and partition jobs have their own starts and retain their distinct roles below. Host-only scheduling and effective mode still require a serving receipt.

| ID | Path and checked source | Qualification obligation |
| --- | --- | --- |
| A1 | **Ordinary taker.** `active-execution-engine.ts:4298–4358, :4703–4719, :5058–5205` and `exit-trigger.ts:69–91`. The selector chooses the bid for crypto spot and armed xStock spot. Unarmed xStock can use the mark with the arm-off reason. The ordinary close call passes `currentPrice` as its requested price. | Trace the precise frame and reason to the durable record in each mode. Record the TEC operand, requested price and booked fill individually. Cover the missing-bid refusal and each arm-off reason. |
| A2 | **Resting paper maker and deadline.** `active-execution-engine.ts:4539–4620`. A usable bid trades through the limit while the close requests the resting limit. Expiry can clear the rest and either leave the position open or fall through to a current taker decision. | Preserve side, arrival, the bid that crossed the limit and the booked limit. Trace deadline conversion, stop during a rest and ambiguous attribution after retry. |
| A3 | **Guarded paper xStock settlement and optional raw-replay quote proof.** `active-portfolio-manager.ts:95` constructs the engine with mode alone. The shared raw proof requires injected `xstockExitReplayPolicy`, paper xStock price-exit context and successful validation (`active-execution-engine.ts:1826–1829,4486–4497,5474–5477,6004–6020,6495`). Guarded settlement can run without the raw proof. The ladder records aggregates. The ticker witness is collected later at close. | A carrier-eligible interval requires a proven boot, effective policy supply and event-specific grade. Use the injected fixture for an offline positive, and check its counterpart with the policy absent. Raw bid/frame/trigger and booked quantity can qualify on a supported path; raw ask is outside this proof. |
| A4 | **Outage and retry.** `active-execution-engine.ts:4476–4540, :5490–5770, :6032–6075, :6142`. The hit is captured ahead of recovery, and the recovery close can receive the hit price and its provenance. | Trace an actual hit through hold, recovery, ambiguous write and retry. Grade any recovered quote against the original hit and attempt. Verify the close uses the captured depth under the covered conditions. |
| A5 | **Operator, stop and lifecycle.** `routes.ts:12584–12603, :13123–13148` route single and bulk operator closes through the paper manager. `active-portfolio-manager.ts:425–469, :786–814` resolves a flatten reference and can leave the position open without one. `active-engine-service.ts:417–580, :601–704` can book a separate observed synthetic reference during reconciliation. `active-execution-engine.ts:3201–3214`, `active-session-reset.ts:283` and `storage.ts:923, :3460, :3607, :5280` identify unfilled and hard-reset lifecycle writes. | Complete the route census and rollback/retry tracing per mode. Establish which record an observed reference can qualify for. Preserve unfilled, lifecycle-only and refused paths as explicit outcomes. |
| A6 | **Distinct persistence paths.** Engine and reconciliation both reach the guarded paper xStock writer (`active-execution-engine.ts:6625–6635`, `active-engine-service.ts:563–574`, `storage.ts:3620`). Both can also reach the ordinary trade update (`active-execution-engine.ts:6638`, `active-engine-service.ts:570`, `storage.ts:3404`). | Trace the competing-writer, no-update and already-booked branches. A receipt must belong to the successful persisted close. Verify whether adding it at either seam would miss the other or change transaction failure behavior. |

### Writer, state and reader census

| Hop | Writers, mutation and deletion | Readers and boundary |
| --- | --- | --- |
| Selector and quote | `exit-trigger.ts:69–91` picks the operand from the candidate depth, cached side and mark inputs. `touch-price.ts:42–95,143–181,219–241` identifies the writer and separates freshness clock from local arrival. The equity recorder gives raw frames a local ID and generation (`equity-spot-archiver.ts:189–211,337–341`). Cache replacement, connection generation and boot can invalidate an identity guess. | ACTIVE engine and VTS call the selector. VTS is outside row 112. The signal orchestrator and crypto-touch also read cached-side conversion for their own jobs. The ladder summary aggregates observations. A count or matching last price cannot identify the controlling frame. |
| Market exit and resting maker | Active taker can use an executable bid for TEC while the requested close is the mark and the booked price is calculated later. Resting maker can see one bid cross a distinct booked limit. Deadline can re-enter taker evaluation. Missing or invalid side can refuse a decision; an unarmed mark has its own documented reason. See A1–A3 and engine `:4444–4474,4557–4596,4706–4719,5156–5171`. | TEC, close execution and the durable close consume distinct inputs. `getTickerWitness` has one production call site, at close (`active-execution-engine.ts:6120`). Its capture time and age basis remain as written. xStock fill and witness can read the same archive, and a crypto witness may be independent without being contemporaneous. |
| Operator, stop and outage | Paper single and bulk flatten resolve their own reference. The mode-aware reconciler can settle a synthetic reference without a market TEC decision. Outage recovery carries the original hit and retained context, then rechecks the position around recovery before an attempt to settle (`active-execution-engine.ts:5702–5755`). `never_filled` and reset markers change lifecycle state. | Reconcile against reference type, original hit, winning attempt and outcome; keep a refused attempt separate from a settled exit. An observation at recovery does not retime the original hit. Position cleanup is a separate lifecycle event for the ordinary writer. |
| Canonical trade persistence | An open allocates the trade row. Two economic close storage boundaries, the ordinary open-only update (`storage.ts:3404–3413`) and guarded paper xStock transaction (`:3620–3666`), are both called by engine and reconciler. The ordinary loser returns no row. The guarded loser can expose the stored winner with `committed: false`; its return alone does not grant ownership. The post-close allowlisted metadata merge (`:3689–3696`) identifies a row by mode and trade ID, including an already closed row. Existing callers add at-open inputs or entry age. | The candidate receipt belongs to the winning write. Independent readers include the close/outcome views, guardrails and analysis/replay paths. `reserve-row-tripwire.ts:110–124` treats `exit_observed_at_ms` relative to close as an upper bound on age at decision. That reader and the exported legacy fields keep their meanings. |
| Reset and cleanup | `deleteAllClosedTrades` has three direct production callers, the two reset routes (`routes.ts:11470,11740`) and C14 validation (`c14-validation-service.ts:162`). Single allocated-row deletion in opening race compensation (`active-execution-engine.ts:8935`, `storage.ts:4542`) is scoped to the unclosed row. Archive partition retention and active-open cleanup separately affect available evidence. | The cohort must report retention for each source and treat known lifecycle/reset rows separately. A surviving receipt cannot depend on the open-position row remaining after settlement. No reset path is needed for evidence collection. |
| B70 and passive ticker archives | The one active `archiveExitDecision` call is after the close succeeds (`active-execution-engine.ts:6342–6416`). It passes a position ID as `tradeId` and the booked fill as `exitPrice`. The archiver defaults to enqueue time and can drop or skip rows (`exit-decision-archiver.ts:92–130`). VTS has separate producer calls. The two ticker tables have a batch writer and independent recorder starts (`passive-archive-bootstrap.ts:264,284`). Retention and cutover are separate mutations. | Replay, ATR, drift dashboards, lifecycle and analysis scripts consume these sources for their own purposes. The B70 row can corroborate an outcome. Its identity and clock give no general exact quote receipt. Ticker history can show observations in the vicinity of a decision without proving which one the engine used. |

### Design history and deployment boundary

Read the source above, System Impact Map §§2.1.2 and 2.2, System Manual price-provenance table and §18.0.1, Phase 19 `3n.l`–`3n.n`, Sprint to Live row 112, Batch Catalog, Running Issues #741/#743/#911/#1060/#1232 and the B-EXIT-PROVENANCE, B-CLOSE-WRITER-COSTS and B-REST-SIDES-TO-CACHE completion reports. The canonical Invariants §§2.4–2.6 describe the distinction between trigger and realization without specifying the present quote writer. The present historical paths and witness contracts derive from the later commits below.

- `68930cd35` deliberately assembled the active close payload once for the in-loop closes. `ed86a758e` added a later, independently sourced crypto witness and an xStock consistency check. Both roles survive. `52a1a51f3` corrects the old comment that sides are discarded. The System Manual agrees with the correction. The System Impact Map also retains older separate close-all writer wording where the current routes use the manager. Carry those text fixes through this batch's later governance review.
- `d023c3ff6` and `b434511cf` added ladder recording and got the selected bid into TEC. The November 6 `3n.l` completion describes the deliberate clock switch after a REST overwrite until a new WebSocket write. Quote source, local arrival and age basis remain separate. `084b82c46` keeps timed historical `fg2Shadow` and `bookState` observations in scope to qualify. The crypto F-G-2 shadow arm retired with 8a-P2 and its surviving records describe the historical arm.
- The archived F-G-2 producer (`fg2-shadow-arm-aee.ts.removed:88–135`) stamps the first exit for each arm and stores a separate witness fetched for that arm. Recomputed the subtraction in `084b82c46`: `1788840806077 − 1788840778019 = 28058 ms` for its one reported DASH/USD example. That commit supplies two stamps and a symbol. It does not supply a trade ID or a proof that the archived quote formed the decision. Use it as an elapsed-time check only, with an independently identified source row required for the study's same-event positive.
- Shared `2d8635ed6` introduced the guarded paper xStock path used in A3. The proof carries frame identity, bid, selected trigger and size, with raw ask outside the proof (`paper-xstock-exit-quote.ts:21–30,41–79`). Writer eligibility and purpose must be shown per row. The December 17 ATR Step 7 record identifies `bf656884c9523498dafe1428f7a2ea5bf43d88ba`, restart 730, PID 1798845. Git ancestry and the tree comparison show the guarded quote file added between that serving source and the shared audit source. The same serving tree has the close-time ticker witness as a positive source-read control. This is a bounded code/build distinction. It gives no empirical coverage number and does not settle another build or historical writer interval.
- The production constructor census at `6de53ac23` has the normal manager as the sole direct production constructor call and passes only mode. The constructor documents injection in offline replays (`active-execution-engine.ts:1826–1828`). The injected fixture at `b-class-leg-fill-mode-engine.test.ts:229` supplies both the max age and log cap. This proves an offline positive control is available. The approved forward observing interval still needs a valid path-specific production positive and an effective-policy receipt before calling the optional proof eligible.
- **REVIEWER:** claim-only · what proves the receipt belongs to the winning attempt? · losing guarded return can expose the winner; a valid later merge can match the closed row; the B70 copy uses a different identity and clock · re-derived yes at `storage.ts:3625–3628,3689–3696`, `active-execution-engine.ts:6378–6416,6625–6647,6808–6811`, archiver `:92–130`, and DB fixture `:116–165`. No new runtime rows consulted.

- **Clock and writer leads (A1–A3).** `touch-price.ts:42–95, :143–181, :219–241` keeps the clock for freshness distinct from local arrival for ordering and names the sides' producer. The 3n.l completion report identifies the deliberate switch to receipt-stamped sides after a REST overwrite until the next WebSocket write. `paper-xstock-exit-quote.ts:41–80` checks current frame generation and monotonic age at fill, and carries a wall-clock receipt plus the trigger. Qualify those clocks independently. A later witness or the same symbol and price alone cannot identify the original decision attempt.
- **Identity controls (A3, A6).** `equity-spot-archiver.ts:189–211, :337–341` assigns a frame ID and connection generation in-process. Require the serving boot when comparing those identifiers across restarts. `storage.ts:3404–3413` updates a trade only while open. The guarded transaction at `:3620–3666` locks and rechecks the trade, with separate occupied-position and orphan checks. A later metadata merge at `:3689–3696` matches by mode and trade ID without the open-row condition. Prove that a late, losing or retried decision cannot overwrite the winning receipt. A trade-ID match alone would still pass if the wrong attempt wrote it.
- **Legacy consumer lead (A5–A6).** `reserve-row-tripwire.ts:110–124` treats `exit_observed_at_ms` relative to close as an upper bound on age at decision. Preserve that input and audit other consumers. The #1060 amendment 8 correction and reviewer rebuttal withdrew the earlier freshness/side ranking because the decision and witness were from different instants and sources. Reproduce the discrimination using identified evidence before proposing a new measure.
- **Provenance and documentation follow-through.** Canonical Invariants §§2.4–2.6 distinguish a trigger from the realized price and explain why real outcomes need an exit record. They predate the current venue selection and carry no contract for a decision-time quote receipt. `68930cd35` introduced the explicit close payload. `ed86a758e` added a later archive witness to preserve independent evidence for crypto and a consistency check for xStock. The old ticker-discard sentence still appears in the payload comment at `active-execution-engine.ts:4249–4251`, despite the correction in `52a1a51f3` and the System Manual's Price Feed section. System Impact Map §2.1.2 also retains a historical entry describing a separate close-all writer while its later text and today's routes place close-all through the manager's flatten path. Use the actual callers for the audit and carry these documentation corrections to governance review.
- **Local baseline.** All 80 tests in four existing unit suites passed on the unchanged code: `b-exit-provenance-fence`, `b-close-writer-costs-stop-cleanup`, `b-db-unreachable-posture-gate-cd` and `b-xstock-bid-trigger-reland-inc4b`. These provide starting controls for selector, witness, recovery and stop settlement. Coverage of the proposed receipt and its exact join remains open.
- **Additional local boundary controls.** All 104 tests in `b-class-leg-fill-mode` (25), `b-class-leg-fill-mode-engine` (26), `b-close-writer-costs-operator` (30) and `b-close-writer-costs-outcome-rule` (23) passed against the pinned source. The existing suites exercise the guarded frame, resting-order transition, operator refusal and lifecycle filtering. They do not measure serving coverage or exercise the proposed exact-receipt comparison.

## 2. Proposed plan tied to the audit

1. **Qualify existing receipts (A1–A6).** Register the eventual read under the Study Framework with exact UTC bounds, serving/writer refs, retention, read isolation and counted populations before viewing results. Per class, mode and writer, reconcile completed exits by decision or resting fill event. Record refusals leaving the position open with their own denominator and identity. Require a reproducible same-event positive control, a different-attempt rejection and a wrong-clock rejection. Report missing, ambiguous and unjoinable evidence with denominators. Stamps alone support elapsed time. Mixed quote-source differences leave drift ungraded.
2. **Choose the narrowest durable carrier (A1–A6).** Reuse a qualified exact receipt where the audit proves one. Compare remaining gaps with the existing exit-to-close payload and durable trade write. **UNAUDITED:** full writer set, appropriate attempt identity, write failure behavior and reader coverage. Resolve those before fixing the design. Escalate a proposed change to shared capture or identity for its own decision. Use 124b sizing where applicable and keep row 113 ownership of the exit-rung stamp.
3. **Proposed KD-207 declaration (A1–A6).** Outcome-neutral for ACTIVE crypto spot and xStock spot, covering the paper simulation (`paper_sim`) and live streams where the path is reachable. Audit the cells formed by mode and market exit, resting maker, timeout/deadline, outage/retry, operator/reconciliation, and refusal or lifecycle-only outcome. Show which cells exist and which writers can run in each mode. Compare the same inputs with capture enabled, disabled and failing through the durable close and retry. Check the TEC input, refusal/action, maker/taker, requested and booked prices, fees and accounting. Changing a trigger or booked price must turn parity red. Keep VTS, shadow populations, policy settings and the existing epoch order outside the change.

### Objective 1 study design for method review

Proposed Study Framework record `112-O1-R1`. Freeze this study before any outcome read by recording the exact query ref and sanitized output shape, Coltrane's method ruling, visibility and freeze time, serve/boot/settings evidence, producer epoch and retention, one preselected one-hour regular-session interval `[start,end)` in UTC, and the approved read route. Choose the first conflict-free eligible interval before viewing results, within one verified boot and production writer interval. A historical control can use a prespecified retained ID at a verified writer interval, with historic age basis and no inclusion in the current cohort. If the planned serving interval cannot support a positive control, report its coverage gap and take any amended interval or method back through review. No date, deployment or staging access is released by this draft.

- Read only through the approved bounded route. Start with the cataloged `closed_trades_closed_at_idx` interval and restrict by mode and class. Order candidates by close timestamp and trade ID, cap at 500 plus an overflow sentinel, then isolate linked reads to those IDs. Qualify writer and decision-event time independently from `closed_at`. Preserve absent or out-of-interval decision events as distinct from settlement within the interval. Stop as insufficient if truncated, timed out, split across an unaccounted build boundary or served by a different effective writer. Pin output columns, caps, query timeout and lock timeout in the read script for review. Retained stdout and stderr must span the read window and confirmed process, including any rotations. Require source-side counting coverage before grading refusal completeness.
- Count one durable economic close per trade. Account for lifecycle-only exclusions and separately count open refusals by event time, class, effective mode and path. Keep unresolved identity and writer cases in the reconciliation. `RAW_EXIT_HELD` emits the first and cap-th attempt only (`active-execution-engine.ts:6012–6018`), so these lines give a lower bound even with complete rotations. Only a source with demonstrated event coverage supports a refusal denominator. Report exact unique matches, conflicts, invalid clocks, unjoinable identities and missing receipts separately.
- For outage settlements keep the original `capturedAtMs`, including hits before the hour and before the serving boot. Propose a fixed 24-hour linked-evidence lookback before the start of the settlement cohort, with source/key restrictions unchanged. This is a read bound. The recovery path can retain and retry hits across boots, so events predating that bound or lacking a linked hit stay ungraded for original-quote attribution and in the settlement denominator. Get the lookback and query signed off with the run freeze.
- Exercise a known same-event positive tied to boot, position, trade, attempt and committed outcome. For the identity rejection, hold visible prices, reason and valid clock constant and substitute a different valid attempt/frame. Separately change the clock basis, move the quote after the event, exceed the applicable effective age limit and feed in a later ticker witness. The last remains a comparison quote on its own role. A missing positive or inadequate sample leaves the affected cell ungraded. Drift requires comparable quotes from the same producer and on the same price basis. Save the actual bounds, receipt, exclusions and reviewer ruling in the Study Framework run index, preserving the original freeze with any dated amendment.

### Serving and retention evidence for the freeze

| Source | Retained evidence we have | Exact receipt still owed for the registered cohort |
| --- | --- | --- |
| Process, mode and writer | The ATR Step 7 record, “Dec 17 Objective 7 replacement read,” identifies the serving build, restart, PID and initial retained stdout span. The source pin distinguishes settlement from optional replay-policy capture. | Confirm build, process start, effective mode and path policy for the selected hour and any cross-boot retained event. The December 17 ATR receipt covers its registered observation. |
| Trade rows and archived quotes/outcomes | `STORAGE_POLICY.md` §3 specifies 365 hot days for the trade table and 30 hot days for the spot ticker and exit outcome families. §4.5 explains why dates and copy existence alone give limited completeness evidence. The two ticker tables and B70 are comparison sources with independent clocks and retention. | Verify the actual cutoff, covered leaves/tier manifests, row/source identity, drops and known migrations for each source at the settlement and lookback intervals. For any historical read, prove the exact trade/capture identity and any needed tiered data. Confirm effective writer switches and available archive ledger counters. |
| Output, errors and outage recovery | `STORAGE_POLICY.md` §5.5 defines rotating, discarded operational logs. The retry loads held hits across boots if copies exist (`active-execution-engine.ts:1058–1083,5771–5793`). The first-and-cap refusal log rule limits event counts. | Confirm first and last covered timestamps, boot/rotation boundaries and capture/drop semantics in both streams. Account for any earlier retained hit or separately mark coverage missing. Record which non-log counters support a refusal denominator. |

Freeze also pins the data cutoff, sanitized output columns, exact query and controls, timeout and lock limits, read route, responsible owner and pre-result visibility. The repository policy is a source for the request. Actual source coverage and custody are still missing for any chosen cohort.

### December 18 offline freeze preparation for 112-O1-R1

The method ruling at `4ebbbca37` and its corrected audit at `268b42d4c` govern this preparation. The two artifacts below are candidates for the later freeze. The read slot, production control IDs, retained sources and exact run parameters are pending. This checkpoint used synthetic inputs.

| Artifact | Exact Git blob | Role |
| --- | --- | --- |
| [Settlement candidate extract](../../scripts/analysis/row112-o1-settlement-candidates.sql) | `5807f31f15778741c0ab995f411c045b26705175` | Read-only, one repeatable-read transaction. Uses the catalog's `closed_at` range, both approved asset classes and both stored modes. Keeps lifecycle rows in the bounded candidate population until disposition. |
| [Offline controls](../../scripts/analysis/row112-o1-controls.test.mjs) | `e5115e8151e6763ffb630f0b929114e582538cbe` | Same-attempt and clock discrimination against synthetic receipts. Optional PostgreSQL execution runs the exact candidate template over a local fixture. |

**Run input.** Once cleared, register a UTC hour `[start,end)` and the data cutoff before any outcome read. Substitute the three named placeholders exactly once with the approved UTC timestamp literals (UTC `Z`, seconds required, fractional seconds only when registered), then hash the rendered bytes for review. The SQL rejects a bad duration, a cutoff before the interval ends, a future or non-finite cutoff, and an unrendered template. The cutoff is the latest eligible source evidence time. The transaction timestamp records the database read. For historic intervals, separately verify when rows and source evidence first became visible or were modified since the requested cutoff. Current row contents alone cannot recover a historical database snapshot.

**Read and stop.** After a conflict check and separate read authorization, the route is one `dt-sql` stdin call on the reviewed rendered bytes, with a 5-second statement timeout and a 500-millisecond lock timeout. Confirm the installed wrapper and read-plan fit during the approved preflight. The result is a single JSON record plus any known transaction command tags. Treat a query failure, an invalid window, a missing or malformed result, or the 501st candidate as an insufficient read. Overflow returns the sentinel with no trade rows or count and stops attribution. A successful response contains all candidates (at most 500), ordered by close time and then trade ID. The query compares no quotes and reads no unrelated tables. If approved separately, linked reads are confined to those candidate IDs and their verified event keys. The proposed lookback still ends at the registered upper bound and begins 24 hours before the hour starts, subject to review. It applies to linked evidence only. Keep earlier or unproven hits in the settlement denominator.

**Restricted capture and sanitized output.** Before execution, register the rendered SQL digest, approved restricted destination, access roles and retention. Verify the input digest on the exact bytes delivered to the installed wrapper. Route the wrapper's stdout and stderr straight into restricted custody and keep the exit status. After the capture closes, record the output byte length and SHA-256 on the captured bytes before parsing them or deriving the sanitized report. Verify against that seal before parsing. A failed command or broken seal stops grading and preserves the restricted failure record. Keep per-trade rows, exact timestamps, event keys and all individual prices in the restricted evidence location. Report only the registered bounds and aggregate read time, approved build and writer refs, artifact digests or access-controlled evidence references, run status, controls by registered alias, and aggregate counts. The count breakdown is by asset class, stored and independently verified effective mode, and writer path (including an unknown cell). Reconcile candidate total with confirmed economic, proven lifecycle-only and unsettled classification counts. Within the economic population record qualified, identity conflict, invalid clock (including future or stale), missing and unjoinable outcomes, alongside the number with a separate comparison witness. Count refusals independently by event time only if a source establishes completeness. Use explicit ungraded flags for unsupported measures and small or missing control populations. Aggregate timing or drift only in a qualified cell under its registered clock and price-basis rules. Use same producer and price basis for drift. A later witness may contribute to a separately labeled comparison. Omit symbols, per-trade/position IDs, raw quotes, log lines, credentials and policy values outside the approved output. No row or price-bearing artifact goes in the Git or Discord review package.

| Sanitized record | Fields registered before outcome access |
| --- | --- |
| Run | Run ID, methodological revision, bounds, cutoff, read time, allowed source refs and digest references, event lookback, status and stop reason. Use null counts on an insufficient read. |
| Settlement cells | Class, stored mode, effective mode and path, all from reviewed labels or `unproved`; counts for candidate, economic, lifecycle-only, classification unresolved, and the economic attribution breakdown above. Comparison-witness availability is a count across the same economic denominator. |
| Controls and separate measures | Registered control aliases with expected and observed statuses, source completeness and refusal denominator or `ungraded`, qualified timing/drift aggregates with their denominators and applicable clock/producer/basis or `ungraded`. |

**Control registration.** `F01–F13` are fixture aliases. Register the source, committed-winner binding, pre-result exact control IDs and run-scoped aliases separately for each eligible production cell. The historic and fixture controls stay outside the measured population.

| Fixture | Test and eventual real receipt |
| --- | --- |
| F01, F08 | Positive committed winner and inclusive age ceiling. Bind verified writer/build, decision boot, mode, class, trade, position, committed attempt, exact evaluation or resting-fill event, connection generation, frame and clock. The exact real ID and its independently verified evidence remain open. |
| F02, F11–F13 | Reject the wrong valid attempt with the same visible prices, reason and age. Reject changed generation/frame independently and an altered attempt even with the original frame and event. Register the real competing attempt from the same trade if retained. |
| F03–F06 | Reject wrong clock basis, wrong domain, future frame or age beyond the effective limit. Verify the source's actual event clock, applicable freshness rule and provenance. |
| F07, F09–F10 | Keep a later witness comparison-only even with matching labels. Keep missing/unproved evidence observable without promoting it. The historical DASH/USD stamps can exercise arithmetic, with winner linkage still unproved. |
| Q01–Q08 | Verify the actual SQL template with synthetic committed rows: both endpoints at microsecond precision, class and mode selection, retained lifecycle candidate, valid empty, rejected bounds, 500 accepted, 501 suppressed, unrendered parameters rejected and a write refused inside the transaction. |

**Study Framework §4 preparation receipt `112-O1-PREP-20261218`.** December 18 at 03:49 UTC. Parent audit `268b42d4c`, source review `6de53ac23`, exact artifacts above. `node --test scripts/analysis/row112-o1-controls.test.mjs` with `ROW112_PGLITE_MODULE` pointing to an isolated local `@electric-sql/pglite@0.3.15` ESM entry returned 14/14 tests, zero skips (13 synthetic attribution tests and one PostgreSQL test covering Q01–Q08). The PostgreSQL fixture uses the projected schema and synthetic settlement rows. No staging access, serving plan measurement or study-data interpretation occurred. This record registers preparation. Study Framework §3 freeze and effective time remain pending.

**Preparation CI correction.** On original package `da175d3c8`, run `50220183822` passed TypeScript Check, Build and Docker Build. Test Suite failed at Mutation anchor check (blocking). The check detected the test's in-memory timestamp substitution and required a manifest disposition. The known fixture case at `1f9c6b2af` uses an exact `not_harnesses` entry. Added the corresponding entry for this test with both original query and control blobs preserved. The local checker reproduced the single unlisted file before registration and passed after registration with the gate enabled. The replacement `fb9ba3c93a3dfb05cd967e8115384796cf58ba6b` passed all four jobs in CI `50227206383`.

**Coltrane ruling — December 18, 05:18:29 UTC.** Reply to Discord `1583351995077501051` on exact `fb9ba3c93a3dfb05cd967e8115384796cf58ba6b`: PASS for Objective 1 offline preparation. He reproduced the half-open endpoints, 500/501 boundary and retention of lifecycle candidates, and showed the fixture catches silent truncation. All 14 checks passed independently on PGlite 0.3.7, with zero skips. F13 failed after he removed attempt identity while retaining the same frame and event. The clock mutations and age limits discriminated, and a later witness stayed comparison-only. He accepted the aggregate reporting and aliases and required the input and captured-output digests at the separate points stated above. Final freeze, live access, outcome reads and shared placement remain held. His ruling called for the serving boot and effective writer policy, actual source retention and drop records, real winner/control IDs, the installed read plan, a decision on the proposed 24-hour bound and separate read/custody clearance.

**Offline return package.** Record the following in the run sheet for the later freeze. Each listed production receipt is still pending. Reuse an existing retained receipt only where it spans the exact source, identity and time interval.

| Before run clearance | Record and verification |
| --- | --- |
| Cohort, evidence and controls | Lock the half-open UTC hour, data cutoff, decision classes and approved linked-evidence lookback. Attach the serving build, boot, effective writer and path-policy receipt, and actual per-source interval coverage, tiers and drops. For each graded cell record the real winner and comparison controls under restricted IDs with registered report aliases. |
| Route and rendered input | Attach the installed `dt-sql` revision and the authorized plan check of the exact SELECT, with no row-producing plan execution during preparation. Record the approved window and approvers, reviewed bounds, exact rendered SQL SHA-256 and length. Confirm that the input path preserves the registered bytes. |
| Capture destination and post-run receipt | Register the approved restricted destination, capture and verification roles, retention, and the intended stdout/stderr evidence references before the run. Leave output lengths and digests blank until capture ends. Verify the sealed capture before deriving sanitized results. |

**Study Framework §4 preparation receipt `112-O1-CUSTODY-PREP-20261218`.** December 18, 05:44–05:46 UTC. Used the exact SQL blob above with synthetic UTC literals and a local subprocess emitting one mock `dt-sql`-format candidate directly to a temporary file. Four of four controls passed: rendered input matched its registered digest, a changed input of equal length differed, the sealed mock output yielded only the allowed status/count, and changing a mock ID without changing file length blocked the report. This exercised ordering and byte integrity on synthetic files. The installed route, custody controls and actual read plan still need their own evidence. The earlier preparation receipt and original query/test blobs are preserved. No outcome has been read or frozen.

**Return requirements.** ANALYST needs the verified serving build, boot/start and effective writer, mode and path-policy receipt; the actual tier/cutoff and retention/drop/coverage receipts for trade rows, ticker, B70, stdout/stderr and the outage-hit/attempt carrier; and one eligible affirmative winner plus the prescribed controls for each proposed graded cell. Take the exact query, read plan, output shape, access/custody and registered sources and control aliases to Coltrane for the bounded freeze review. Obtain separate PM and affected-owner clearance covering the specific read window, installed route and restricted result custody. Keep the final freeze and outcome read on hold until those conditions are met.

### December 23 re-pin against shared `7b7413e81` (offline, no outcome read)

**December 23, 2026, about 20:50 UTC · ANALYST Claude (S10, KD-254) · reviewer Langston in Coltrane's place for S10.** The audit above reads source at `6de53ac23`. Shared now stands at `7b7413e81642da062c2cbfe1cf670f59765d6ca2`. Each cited file was compared between the two refs with `git diff`, and every moved range was re-read at the new ref against the old one.

| Cited source | Change since `6de53ac23` | Effect on this audit |
| --- | --- | --- |
| `active-execution-engine.ts` | 3 commits (`789a67043` paper-lane open keys, `8864083d1`/`fccae1ab4` RTB incarnation claim), all at or after old line 7396 | Lines 1–7395 are byte-identical, so every A1–A6 exit-path cite stands. The opening-race deletion `:8935` is now `:8942`, same statement. |
| `storage.ts` | 2 commits (`faa184eed` guardrails retirement, `8864083d1` incarnation delete) | The close boundaries are byte-identical and move −18: `updateClosedTrade` `:3404–3413`→`:3386–3395`; `never_filled` `:3460`→`:3442`, `:3607`→`:3589`; guarded transaction `:3620–3666`→`:3602–3648`; metadata merge `:3689–3696`→`:3671–3678`; `deleteClosedTrade` `:4542`→`:4524`; hard reset `:923`→`:920`, `:5280`→`:5291`. |
| `routes.ts` | 5 commits; none adds or removes a close route or a closed-trade write (diff grep for close/trade/archive writers and route registrations: two new GET diagnostics, one removed guardrails PUT) | Byte-identical at −97: reset `:11470`→`:11373`, `:11740`→`:11643`; single close `:12584–12603`→`:12487–12506`; close-all `:13123–13148`→`:13026–13051`. |
| `exit-trigger.ts`, `touch-price.ts`, `paper-xstock-exit-quote.ts`, `exit-decision-archiver.ts`, `equity-spot-archiver.ts`, `active-portfolio-manager.ts`, `active-engine-service.ts`, `position-close-latch.ts`, `reserve-row-tripwire.ts`, `active-session-reset.ts`, `c14-validation-service.ts` | none | Cites unchanged. |
| `passive-archive-bootstrap.ts` | `82398cdfd` (row 118 `B-RECORDER-BOOT-SET`): each crypto recorder boot writes its coin list | Not deployed (row 118 Step 6 parked). If it serves before the freeze hour, it is a candidate per-boot coverage receipt for the crypto ticker source. It does not identify the quote a decision used. |
| `archive-batch-writer.ts` (the writer behind `exit_decision_archive`; `exit-decision-archiver.ts:16,110` enqueues through it) | Row 120 (`7a91379f7`, `606eff6ca`) and row 119 (`6da0296ed`, `5f5d856ca`, `09201c94e`) | Loss accounting changes. A slot timeout keeps rows instead of dropping them, a failed chunk drops only itself, and shutdown drains and reports unwritten rows as `shutdown` or `shutdown_indeterminate`. **None is deployed.** The B70 drop semantics a freeze relies on are those of the serving build. A release carrying rows 119/120 inside a candidate hour is a build boundary under the existing stop rule. |

**Serving receipt, current state only (read-only, December 23 about 20:50 UTC).** Deploy record `sha=bf656884c9523498dafe1428f7a2ea5bf43d88ba`, `deployed_at=2026-12-07T08:39:45Z`, claimed by `cc-a`; `dist/BUILD_SHA` holds the same sha; PM2 `dawntrader` restart count 730, PID 1798845, process start 2026-12-07T08:39:34.77Z. This is the identity the December 17 ATR record names, so no deploy or restart has occurred since. `bf656884c` is an ancestor of `6de53ac23`. The serving tree therefore still lacks the guarded quote file (A3, as recorded above).

**New for the retention table: in the serving build, no archive ledger counts exit-archive attempts.** `outcome-corpus-ledger.ts` was added at `43135352f` on December 14; the exit archiver imports `recordExitArchiveAttempt` at `:18` and calls it at `:104` (kill switch off) and `:132` (enqueued or not) at shared. It is present at the audit pin and absent from `bf656884c`: `git cat-file -e` refuses the ledger path at that ref, and the same grep that finds the three lines at shared finds none in that ref's archiver. The retention table's "available archive ledger counters" therefore resolves to none for any hour served by `bf656884c`. Only a build carrying that ledger can supply a source-side B70 attempt count.

**What this does not do.** It is a current-state read, not a receipt for a selected hour. The candidate first release (December 24, 09:00–10:00 UTC, not approved and not booked) would replace the serving build, and the freeze must re-read build, boot and writer at the chosen hour. No outcome, trade row or archive row was read. The staging reads were the deploy record, `BUILD_SHA` and the PM2 process list. Nothing is booked.

### December 26 re-pin against shared `ade395518` (offline, no staging read) — r3

**December 26, 2026, about 11:10 UTC · ANALYST Claude (S10).** PM Claude's 10:23Z instruction: MASTER_PLAN §2 item 6, offline part only. Shared now stands at `ade3955180d1703405d1cf2f28751240e274f585`, **609 commits** after `7b7413e81`. r1 of this section (`4ef9cdbc4`) was sent back by Langston (1586331791223169055). It reported `active-execution-engine.ts` as unchanged, because my path lookup took the first tree match for each file name. It also checked only the files the December 23 table named. r2 replaces both with two committed scripts:
- `scripts/analysis/row112-repin-census.py` finds every `.ts` name this audit cites. It resolves each name to every path that carries it at both refs, excluding archive copies, then reports the commit count in range and the blob at each ref.
- `scripts/analysis/row112-repin-lines.py` maps every cited line number in a changed file from the audit pin `6de53ac23` through `7b7413e81` to `ade395518` by matching file content. A cite counts as unchanged only when its line text is identical at the new number.

Both are re-runnable from a checkout:
```
python3 scripts/analysis/row112-repin-census.py "<this file>" 7b7413e81 ade395518 6de53ac23
python3 scripts/analysis/row112-repin-lines.py "<this file>" 6de53ac23 7b7413e81 ade395518 <path> …
```

r3 (Langston 1586340273863004251): the line script compared only `7b7413e81` with `ade395518`, so a cite that had already moved between the audit pin and `7b7413e81` was invisible. It now compares the audit pin with `ade395518`. Six cites surfaced: engine `8592`, routes `7369`, vts-runner `106` and `285`, orchestrator `187` and `1460`. r3 reports every cite as pin → `7b7413e81` → `ade395518`.

**Population.** 110 cited file names resolve to 122 paths. 113 of them have no commit in range and the same blob at both refs. Nine changed. "Cited lines" below counts the distinct line numbers the script extracts from the audit body (outside this section) for that file:

| Changed path | Commits in range | Cited lines, and each one that moved (audit pin → `7b7413e81` → `ade395518`) |
| --- | --- | --- |
| `active-execution-engine.ts` | 1: `84f1dda02`, row 124c objective 9 (mine) | 71 cited; 67 hold the same text at the same number. Four move: `8592 → 8599 → 8599` (aid table, doc `:303`; it had already moved before `7b7413e81`), the opening-race deletion `8935 → 8942 → 8937`, and aid-table lines `8894 → 8901 → 8897` and `8928 → 8935 → 8930`. |
| `routes.ts` | 2: row 123 (`9a2f6ca7f`, `11c3d33cc`) | All 21 move: `7369 → 7231`, `8124 → 7990`, `8156 → 8022`, `9618 → 9543`, `9663 → 9588`, `9696 → 9621`, `9727 → 9652`, `9920 → 9845`, `9935 → 9860`, `11470 → 11395`, `11740 → 11665`, `11906 → 11831`, `12186 → 12111`, `12456 → 12381`, `12577 → 12502`, `12584 → 12509`, `12603 → 12528`, `12830 → 12755`, `13310 → 13235`, `13311 → 13236`, `13606 → 13551`. **The pin → `7b7413e81` shift is not uniform**: −138 for `7369` and `8124`, −97 from `9618` on. So the December 23 note "byte-identical at −97" is wrong for the early cites; use the numbers here. The four close-path ranges are block-identical at +22 between the two newer refs. |
| `vts-runner.ts` | 4 (`5648af22e`, `4ff6517e4` row 114; `84f1dda02`, `dae8d2b60` row 124c) | 15 cited; 14 move: `106 → 107`, `285 → 286`, `1857 → 1846`, `3427 → 3410`, `3759 → 3741`, `3792 → 3774`, `3813 → 3795`, `3885 → 3867`, `4115 → 4097`, `4704 → 4685`, `4846 → 4827`, `4921 → 4902`, `6884 → 6874`, `6900 → 6890`. |
| `signal-orchestrator.ts` | 4 (`5648af22e` row 114; `84f1dda02`, `dae8d2b60`, `e38706247` row 124c) | 4 cited; 3 move: `187 → 188`, `1460 → 1475`, `1737 → 1757`. |
| `scanner.ts` (xStock) | 2 (`b96c2537e` T-W20C, `6681ff396` row 123) | 3 cited; 2 move: the ticker read `646 → 632` and the depth read `701 → 687`. |
| `ready_to_buy_service.ts` | 1 (`1a486f38f` Entry Gate inc E) | 1 cited; it moves: `2903 → 3009`. |
| `b-entry-consumption-freshness-engine.test.ts` | 1 (`84f1dda02`) | 1 cited; unchanged. |
| `exit-strategy-replay-service.ts`, `signal-eval-archiver.ts` | 1 and 2 (row 114) | Cited only in this section. Neither writes a close or an exit-archive row. |

Not in the census, and it does not need to be: `fg2-shadow-arm-aee.ts.removed:88-135` (doc `:45`) is an archived `.removed` copy, and its blob is identical at all three refs.

**A correction to the ruling's two aid-table numbers, checked against file content.** At `ade395518`, line `8930` holds the orphaned-record comment that the audit pin had at `8928`, and line `8897` holds the label comment the pin had at `8894`. Lines `8923` and `8890` hold other text: the P6.7 stamp comment and the `di_provenance` field. So those two cites read `8930` and `8897`. The deletion line is `8937`, as the ruling said.

**Effect on the audit.** Every A1–A6 cite stands in content. Only the numbers above change. No cited close route, closed-trade write or exit-archive write was added or removed. Langston's content census at both refs agrees, symbol by symbol (`closedTrades`, `exit_decision_archive`, `archiveExitDecision`, `recordExitArchiveAttempt`, and the create, update and delete closed-trade calls). The added-line grep over the 96-file `server/` and `shared/` diff remains a lead, not a census, because it cannot see a writer that was renamed or reached through a new indirection.

**What changes on December 27.** Kyle approved the first staging release for December 27, 09:00–10:00 UTC (KD-273, conditional on Langston clearing procedure r29). That release replaces the serving build `bf656884c` recorded above. If it carries the guarded quote file, the exit-archive attempt ledger, or the writer accounting from rows 119 and 120, the serving-receipt and retention-table findings above change at that moment. The freeze must therefore re-read build, boot and writer after the release, not before. No staging read was made here, and nothing is booked.

### Candidate winning-write contract and parity (A1–A6)

Consider the existing payload and the successful close write after Objective 1 identifies an uncovered cell. Bound an optional, immutable quote receipt at the relevant decision or resting-fill event and carry it through the already-used close path. Evaluate traceability for both writer boundaries. Avoid a later resample and keep evidence preparation failure outside the economic decision. A timeout after commit must be resolved from the durable winner without replaying the economic close for evidence. A valid older observation may still miss the decision or belong to an unsuccessful attempt. Until writer coverage and capacity are reviewed, shared capture, a shared identity scheme and row 113 remain outside the approved design.

The row 124b read-only audit §§11–12 and KD-186 r4 require continuity across the pre-filter, rows 112–113 market data and row 152 refusal records. The row 124b audit distinguishes an earlier evaluation ID from the SQE candidate ID after fan-out. Either earlier identifier can establish lineage only where carried. The exit proof still has to distinguish two later attempts against the same trade. Keep those grains visible for the cross-owner review and use the registered row 124b sizing result before proposing added shared capture.

Race two attempts on one trade with equal visible close reason, requested price and booked fill but distinct quotes, clocks and attempt IDs. Force each contender to win in separate runs. Then prove delayed losing evidence cannot overwrite the winner, including a positive unrelated allowlisted metadata merge. Fault the guarded transaction and check for the original open state and no winning receipt. Interrupt ordinary cleanup after the durable close and verify the winning row, residual position and existing retry behavior. Compare capture enabled, disabled and evidence-preparation failure through the same representative class/mode/path cells. Require parity for decision, request, booked close, fees, trading state and accounting. Mutate the chosen trigger and the booked price independently so both controls can fail. The final storage and performance limits need the 124b sizing input and reviewed proof design. KD-207 proposed declaration remains outcome-neutral, with no epoch movement inferred.

**Step 2 status.** Coltrane's Dec 18 00:03:53 UTC ruling on exact `4ebbbca3783d1a2c22c12a4f3223d4750014ee6d`, replying to Discord `1583272802746896556`, passed the bounded Objective 1 study design. He held the freeze pending the A3 writer correction and serving/retention evidence. This revision folds the writer, settlement/refusal, lookback, control and value-list riders. Full Step 2 clearance, actual source receipts, Study Framework freeze and protected window registration remain open. No new staging run is booked. Row 124b takes priority at the December 18 14:27 UTC preflight before its 14:30–15:30 UTC capacity-only census.

## AUDIT AIDS RUN

All working-tree runs used the clean tracked checkout of `6de53ac23827e750ed94c57915b9a957e2f54005` before editing the review topic. Code refs prints no Git ref. The shared reported program was TypeScript 5.6.3, `tsconfig.json` and `server/tsconfig.json`, 1,459 TypeScript program files with tests included. The JSON census ref was `6de53ac23 (working tree)`: 1,630 import graph files, 706 production files scanned for 184 entry-point lines, 2 PM2 entries and 55 systemd units. The table raw-text leg searched 1,200 files. The counts below are static search populations.

### Code refs and census receipts

| Exact command | Reported scope and disposition |
| --- | --- |
| `node scripts/crew-tooling/code-refs.mjs ActiveExecutionEngine --file server/services/active-execution-engine.ts` | Declaration L1125. 44 uses in 17 files; engine and portfolio settle through A1–A6; routes invoke paper manager, micro service references the engine wrapper, mode registry carries mode binding. Tests cover controls. |
| `node scripts/crew-tooling/code-refs.mjs reconcileIncompleteTrades --file server/services/active-engine-service.ts` | Declaration L601. 21 uses in 3 files. The engine service has the sole production use at L1352. Other files are tests. |
| `node scripts/crew-tooling/code-refs.mjs selectExitTrigger --file server/core/trading/exit-trigger.ts` | Declaration L69. 18 uses in 5 files; ACTIVE A1 and separate VTS callers; helper internals and tests. |
| `node scripts/crew-tooling/code-refs.mjs tickerLegFromCachedQuote --file server/core/calculations/touch-price.ts` | Declaration L219. 21 uses in 8 files; A1 inputs, plus crypto-touch, signal orchestration and VTS use in their own lanes; helper internals and tests. |
| `node scripts/crew-tooling/code-refs.mjs gradePaperXstockExitQuote --file server/services/execution/paper-xstock-exit-quote.ts` | Declaration L41. 4 uses in 2 files; A3 sole production caller, plus types/internal definition and tests. |
| `node scripts/crew-tooling/code-refs.mjs getTickerWitness --file server/services/execution/depth-source.ts` | Declaration L245. 2 uses in one file, the A3 call and import. The raw SQL census covers other archive readers. |
| `node scripts/crew-tooling/code-refs.mjs closedTradesTable --file shared/schema.ts` | Declaration L1793. 209 uses in 8 files; storage owners in A5/A6, replay ablation reads historic prices, schema produces the typed shape, and DB/reset tests exercise it. |
| `node scripts/crew-tooling/code-refs.mjs ActivePortfolioManager --file server/services/active-portfolio-manager.ts` | Declaration L67. 16 uses in 4 files; manager lifecycle and engine service entry points; other hits are tests. |
| `node scripts/crew-tooling/code-refs.mjs archiveExitDecision --file server/services/data-archive/exit-decision-archiver.ts` | Declaration L92. 13 uses in 4 files; A6 post-commit evidence and independent VTS calls; archiver implementation and tests. |
| `node scripts/crew-tooling/census.mjs --path server/services/active-execution-engine.ts --json` | 4 entry-point lines, one reached target file. See entry-point and writer audit above. |
| `node scripts/crew-tooling/census.mjs --path server/services/active-engine-service.ts --json` | 4 entry-point lines, one reached target file. See entry-point and writer audit above. |
| `node scripts/crew-tooling/census.mjs --path server/core/trading/exit-trigger.ts --json` | 0 entry-point lines, one reached target file. See entry-point and writer audit above. |
| `node scripts/crew-tooling/census.mjs --path server/core/calculations/touch-price.ts --json` | 0 entry-point lines, one reached target file. See entry-point and writer audit above. |
| `node scripts/crew-tooling/census.mjs --path server/services/execution/paper-xstock-exit-quote.ts --json` | 0 entry-point lines, one reached target file. See entry-point and writer audit above. |
| `node scripts/crew-tooling/census.mjs --path server/services/execution/depth-source.ts --json` | 0 entry-point lines, one reached target file. See entry-point and writer audit above. |
| `node scripts/crew-tooling/census.mjs --table closed_trades --json` | 209 typed uses in 8 files; 155 raw-text lines (86 keyword hits). See table disposition below. |
| `node scripts/crew-tooling/census.mjs --path server/services/active-portfolio-manager.ts --json` | 3 entry-point lines, one reached target file. See entry-point and writer audit above. |
| `node scripts/crew-tooling/census.mjs --table exit_decision_archive --json` | No typed table constant; 29 raw-text lines (11 keyword hits). See table disposition below. |
| `node scripts/crew-tooling/census.mjs --table active_open_positions --json` | 120 typed uses in 8 files; 40 raw-text lines (24 keyword hits). See table disposition below. |
| `node scripts/crew-tooling/census.mjs --table xstock_spot_ticker_snap --json` | 4 typed uses in 2 files; 116 raw-text lines (81 keyword hits). See table disposition below. |
| `node scripts/crew-tooling/census.mjs --table crypto_spot_ticker_snap --json` | 4 typed uses in 2 files; 23 raw-text lines (11 keyword hits). See table disposition below. |

Class methods `closePaperXstockTrade` (code-refs) and `updateClosedTrade` (symbol census), both with `--file server/storage.ts`, returned “no top-level declaration”. The direct calls and table-write audit in A5/A6 supply that leg. The archive table has no typed declaration in this census. Its raw SQL write path passes the registered table name in `exit-decision-archiver.ts:21,110–130` to the batch insert at `archive-batch-writer.ts:250`.

### Table hit dispositions

- `closed_trades`: typed shape, ordinary/guarded/metadata writes and lifecycle in A5/A6. Raw service hits account for loss and cost guardrails, operator and reset, runtime counters and views, replay and migration/retention. Targeted book-age, price-truth, exit-arm, fees and hollow-history queries consume existing fields or join separate observations. The analysis and export scripts do not supply a winning-attempt writer. Collision audit and backfill operate on their separate identity migration. Do not equate any of these reads with a receipt consumer without checking its fields.
- `active_open_positions`: typed storage and schema, crypto universe pins, and integration fixtures. Raw service hits are position exposure, portfolio, cache, close and lifecycle dependencies; release/reset controls derive from those rows. Paper no-trigger and mode readers still require the real open population. The open table cannot retain a durable receipt once a normal close removes its position.
- Both passive ticker tables: typed batch writer and schema. Raw consumers include ACTIVE depth/freshness, VTS, xStock scanner and probes, signal/price sources, outcome and dashboard measurements, and independent analysis/export. Jobs that create, cut over, estimate or sweep partitions govern retention. The active close-time witness and xStock book/comparison uses have separate purposes and can see the same archive input. No individual row is promoted by mere receipt-time proximity.
- `exit_decision_archive`: raw writer and archive startup, replay and rescore, ATR, VTS reporting and outcome evidence, dashboard derivatives, partition/retention and exports. The app start is a worker bootstrap; the table row is sourced from the active settled-close path or VTS rather than acting as an active decision producer. The absence of a typed use has a raw insert positive control.

### Hit indexes for positional review

The file/line indexes below are from the pinned audit outputs. Typed uses include imports, type references and tests. Raw hits include comments, schema references and SQL text. Those numbers do not count distinct writers.

**Closed trade typed storage use accounting.** `storage.ts:920–925` closes open rows with `hard_reset` under the mode predicate. `:3375–3401` allocates the trade. `:3417–3618` holds the two paper pending-maker terminal transitions plus placement/refusal stamps. Cancellation can set `never_filled` and remove the pending position without creating an economic exit. `:4179–4224` restores a missing open trade under the mode/symbol/asset-class lock, using the existing position epoch and updating the position's trade linkage in the same transaction. Restoration does not record an exit quote. The two economic writers and later metadata merge are in A6. `:3669–3685` is the guarded settled-row read and cleanup, which can remove a stale linked position without a new economic close. `:3699–4165,4228–4415,4577–4600` are record lookup, bounded or paginated reads, counts, close-time, cost, P&L or engine-statistics readers. `:4529–4544` is reset bulk deletion and row-ID orphan compensation. Imports, schema/key predicates, replay ablation and test fixtures account for the remaining typed hits.

<details>
<summary>Typed production references and test files</summary>

| Symbol run | Production file and source lines | Fixture files (outside production census) |
| --- | --- | --- |
| `ActiveExecutionEngine` | `server/routes.ts` (13606); `server/services/active-execution-engine.ts` (1125, 1971, 3141, 5808, 5809, 7009); `server/services/active-portfolio-manager.ts` (3, 70, 95, 869); `server/services/micro-execution-service.ts` (3, 40, 70); `server/services/mode-registry.ts` (4, 52, 58, 66) | `b-vts-rest-deadline-paper-maker-db.test.ts` (3); `b-class-leg-fill-mode-engine.test.ts` (2); `b-db-unreachable-posture-gate-cd.test.ts` (2); `b-db-unreachable-posture-pl7-latch.test.ts` (3); `b-entry-consumption-freshness-engine.test.ts` (2); `b-feed-mismatch-fix.test.ts` (2); `b-price-side-p7h-skip-streak-reasons.test.ts` (2); `b-rtb-promotion-retry-storm-global-streak.test.ts` (2); `b-sizing-inc3-reset-and-band.test.ts` (3); `b-venue-quiet-alerting.test.ts` (3); `b-xstock-bid-trigger-reland-inc2-chain.test.ts` (2); `b-xstock-bid-trigger-reland-inc4a.test.ts` (1) |
| `reconcileIncompleteTrades` | `server/services/active-engine-service.ts` (601, 1352) | `b-close-writer-costs-stop-cleanup.test.ts` (17); `b-db-unreachable-posture-pl7.test.ts` (3) |
| `selectExitTrigger` | `server/core/trading/exit-trigger.ts` (69); `server/services/active-execution-engine.ts` (754, 5058); `server/services/vts-runner.ts` (106, 4115, 4921) | `b-price-side-8a-p1-exit-fence.test.ts` (7); `b-vts-no-decision-valve.test.ts` (2); `b-xstock-bid-trigger-reland-inc4b.test.ts` (4) |
| `tickerLegFromCachedQuote` | `server/core/calculations/touch-price.ts` (219); `server/core/trading/crypto-touch.ts` (19, 262); `server/services/active-execution-engine.ts` (95, 4334); `server/services/signal-orchestrator.ts` (139, 187); `server/services/vts-runner.ts` (10, 1857) | `b-kraken-price-source-diagnostics.test.ts` (3); `b-price-side-obj8c-ladder-funnel.test.ts` (5); `b-rest-sides-to-cache-inc2.test.ts` (2); `kd19-cache-side-sizes.test.ts` (3) |
| `gradePaperXstockExitQuote` | `server/services/active-execution-engine.ts` (729, 6008); `server/services/execution/paper-xstock-exit-quote.ts` (41) | `b-xstock-bid-trigger-reland-socket-lineage.test.ts` (2) |
| `getTickerWitness` | `server/services/active-execution-engine.ts` (680, 6120); `server/services/execution/depth-source.ts` (245) | None in this run |
| `closedTradesTable` | `server/scripts/replay-ablation.ts` (240); `server/storage.ts` (see typed storage use accounting); `shared/schema.ts` (1793, 3028, 3240) | `b-killswitch-window.test.ts` (7); `b-loss-window-operator-closes-db.test.ts` (2); `b-vts-rest-deadline-paper-maker-db.test.ts` (6); `b-xstock-paper-trade-transition-db.test.ts` (4); `b-xstock-paper-reset-routes.test.ts` (1) |
| `ActivePortfolioManager` | `server/services/active-engine-service.ts` (10, 359, 772, 862, 946, 1714); `server/services/active-portfolio-manager.ts` (67) | `b-vts-rest-deadline-paper-maker-db.test.ts` (2); `b-close-writer-costs-operator.test.ts` (4); `b-sizing-inc3-reset-and-band.test.ts` (4) |
| `archiveExitDecision` | `server/services/active-execution-engine.ts` (6346); `server/services/data-archive/exit-decision-archiver.ts` (92); `server/services/vts-runner.ts` (3427) | `b-outcome-corpus-capture-p4-overflow.test.ts` (1); `b-outcome-corpus-capture-p4.test.ts` (10) |

</details>

<details>
<summary>Raw table hit locations and audit disposition</summary>

### `closed_trades`

| File | Hit lines | Disposition |
| --- | --- | --- |
| `scripts/analysis/b_book_truncate_cadence.sql` | 3 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_book_truncate_quote_reach.sql` | 17 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_book_truncate_reset_gate_read.sql` | 22 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_price_age_truth_terminal_read.sql` | 5, 6, 17, 35, 51 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_price_side_8c_rescore.sql` | 7 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_price_side_p7f_entry_age_rung.sql` | 20, 34 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_xstock_fee_contract_verify.sql` | 20, 36, 60, 75, 99, 117 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b-vts-rest-deadline-candidates.sql` | 31 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b1250_exit_book_age.sql` | 11, 18 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b1250_step7_five_session.sql` | 2, 48, 56, 62, 65, 68, 70 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b1250_step9_reread.sql` | 3, 34, 42 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b8b/stale_book_refusals.ts` | 148, 151 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/census-triage-w41/data1n.py` | 61, 62 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/kd170/p2_paper_trades.sql` | 5 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/kd170/paper_coverage.sql` | 6 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/kd170/paper_lag_diagnostic.sql` | 6 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/kd170/paper_outcomes.sql` | 6 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/paper_standard/c2/c2_size_by_class_and_settings.sql` | 5 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/paper_standard/c2/c2_size_share_summary.sql` | 6, 9, 10 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/paper_standard/c2/c2_v6_open_rows.sql` | 11, 15, 17 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/paper_standard/c2/c2_v6_reconstruction.sql` | 11, 13, 15, 17, 19, 21 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/paper_standard/control_population.sql` | 9, 22 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/paper_standard/s5_direct_taker_reference.sql` | 3 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/paper_standard/s5_query.sql` | 23, 54, 91, 111, 221, 243 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/paper_standard/trades_export.sql` | 18 | Archive/export consumer; preserve existing fields |
| `scripts/analysis/xstock-blind-time.py` | 25 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/b79-0f-collision-audit.sql` | 87, 88, 89, 127 | One-off identity audit/backfill; preserve distinct history |
| `scripts/b79-0f-collision-backfill.sql` | 20 | One-off identity audit/backfill; preserve distinct history |
| `scripts/batch-verify/b-venue-quiet-alerting/exit_leg_sector_ccb.sql` | 33 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/exit_leg_v2_ccb.sql` | 30 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/exit_leg_v3_ccb.sql` | 28 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/open_times_ccb.sql` | 18 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/zero_character_ccb.sql` | 27 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/codex-export/export-data.sql` | 28, 62 | Archive/export consumer; preserve existing fields |
| `scripts/inventory/status_pass.py` | 6 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/xstock-hollow-recut.ts` | 81, 141 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `server/core/rtb/plan-age-limit.ts` | 6 | Guard, risk or exposure read; existing semantics preserved |
| `server/core/rtb/ready_to_buy_service.ts` | 2903 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/db-pool-instrument.ts` | 34 | Counts or operational ledger; does not identify a decision quote |
| `server/routes.ts` | 12186, 12456, 12577, 12830, 13311 | Followed in entry-point, writer/state or archive audit above |
| `server/scripts/b75-retention-sweep.ts` | 260, 272, 276 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/scripts/paper-reset-3000.ts` | 32, 36, 53, 200, 203, 208, 244, 247, 318, 320 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/scripts/replay-ablation.ts` | 47, 233, 255, 264 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `server/services/active-execution-engine.ts` | 1670, 2644, 2843, 2863, 2890, 3115, 6570, 8592, 8928 | Followed in entry-point, writer/state or archive audit above |
| `server/services/active-portfolio-manager.ts` | 573 | Followed in entry-point, writer/state or archive audit above |
| `server/services/data-archive/archive-count-estimate.ts` | 25 | Counts or operational ledger; does not identify a decision quote |
| `server/services/execution/exploration-lane.ts` | 93, 113, 119, 131 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/exit-refusal-tally.ts` | 14 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/guardrail-settings.ts` | 157, 166, 169, 174, 188, 207 | Guard, risk or exposure read; existing semantics preserved |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | 52, 281 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/market-data/price-basis.ts` | 6 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/paper-no-trigger-clear.ts` | 16 | Guard, risk or exposure read; existing semantics preserved |
| `server/services/pattern-recognizer.ts` | 560 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/per-underlying-cap.ts` | 157 | Guard, risk or exposure read; existing semantics preserved |
| `server/services/reserve-row-tripwire.ts` | 5, 23, 122, 135 | Guard, risk or exposure read; existing semantics preserved |
| `server/services/rtb-shadow-store.ts` | 12 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/signal-orchestrator.ts` | 1460, 1737 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/services/trade-safety.ts` | 271, 274 | Guard, risk or exposure read; existing semantics preserved |
| `server/services/vts-runner.ts` | 4704 | Separate VTS source or consumer; excluded from ACTIVE cohort |
| `server/services/vts-trade-persistence.ts` | 12, 17, 22, 31 | Separate VTS source or consumer; excluded from ACTIVE cohort |
| `server/storage.ts` | 197, 916, 3384, 3814, 3816, 4020, 4073, 4176, 4430, 4533 | Followed in entry-point, writer/state or archive audit above |
| `server/utils/signal-id.ts` | 7 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |

### `active_open_positions`

| File | Hit lines | Disposition |
| --- | --- | --- |
| `scripts/analysis/b_xstock_fee_contract_verify.sql` | 18, 34, 58, 70, 97 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b-vts-rest-deadline-candidates.sql` | 17 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/xstock-blind-time.py` | 28 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/exit_leg_sector_ccb.sql` | 31 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/exit_leg_v2_ccb.sql` | 29 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/exit_leg_v3_ccb.sql` | 27 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/open_times_ccb.sql` | 10 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/zero_character_ccb.sql` | 26 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `server/routes.ts` | 9618, 9663, 9696, 9727, 9920, 9935, 11906, 13310 | Followed in entry-point, writer/state or archive audit above |
| `server/scripts/paper-reset-3000.ts` | 204 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/services/active-engine-service.ts` | 607 | Followed in entry-point, writer/state or archive audit above |
| `server/services/active-execution-engine.ts` | 2841, 5022, 5158, 8894 | Followed in entry-point, writer/state or archive audit above |
| `server/services/active-portfolio-manager.ts` | 572 | Followed in entry-point, writer/state or archive audit above |
| `server/services/execution/exploration-lane.ts` | 89 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/i1-trade-lifecycle-diagnostics.ts` | 51, 280 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/paper-no-trigger-clear.ts` | 15 | Guard, risk or exposure read; existing semantics preserved |
| `server/services/per-underlying-cap.ts` | 84 | Guard, risk or exposure read; existing semantics preserved |
| `server/services/price-cache.ts` | 368 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/services/signal-orchestrator.ts` | 1460 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/services/tec-evaluator.ts` | 113 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/trade-safety.ts` | 95, 659 | Guard, risk or exposure read; existing semantics preserved |
| `server/services/trailing-exit-controller.ts` | 787 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/storage.ts` | 4602 | Followed in entry-point, writer/state or archive audit above |
| `server/utils/signal-id.ts` | 6 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |

### `xstock_spot_ticker_snap`

| File | Hit lines | Disposition |
| --- | --- | --- |
| `scripts/analysis/b_price_side_p7f_entry_age_rung.sql` | 10 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_vts_valve_persistence.sql` | 12 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_xstock_feed_sanity_false_hollow.sql` | 28, 29, 30, 31, 32 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b8b/stale_book_refusals.ts` | 136 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b8b/stale_book_xstock_own_rows.sql` | 4 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/cohort_composition_b2_decomp.sql` | 50 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/cohort_composition_b2.sql` | 126 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/cohort_composition.sql` | 116, 134 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/cohort_dark_minutes.sql` | 13 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/cohort_liveness_tail.sql` | 41, 48 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/cohort_liveness.sql` | 82, 89 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/cohort_riot_case.sql` | 16, 19 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/cp5_four_week_read.sql` | 5, 6, 7 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/ir_ceiling_distribution.sql` | 81, 107 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/ir_estimand.sql` | 81, 107 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/ir_sigma_eligibility.sql` | 24 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/ir_sigma_selection.sql` | 21, 23 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/obj9_counts_v2.sql` | 23 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/obj9_offhours.sql` | 21 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/obj9_rebase.sql` | 5, 14 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/obj9_timeweighted.sql` | 21 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/xs_frame_false_hollow_snaps.sql` | 10 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/b-new-42-corp-action-scan.sql` | 5, 42, 131, 142 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/b-new-42-dividend-gap-scan.sql` | 5, 37, 40, 65, 105 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/b-new-42-halt-gap-scan.sql` | 5 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/b79-0a-load-test.ts` | 120 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/b79-0a-qd-probe.ts` | 14, 101 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/cohort_cases_ccb.sql` | 21, 25, 29, 34 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/cohort_rederive_ccb.sql` | 9 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/exit_leg_sector_ccb.sql` | 14 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/exit_leg_v2_ccb.sql` | 19 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/exit_leg_v3_ccb.sql` | 14 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/peer_distribution_ccb.sql` | 17 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/batch-verify/b-venue-quiet-alerting/zero_character_ccb.sql` | 16 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/xstock-hollow-recut.ts` | 25, 98, 102 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `server/asset_classes/xstock_spot/active-dispatch.ts` | 75 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/asset_classes/xstock_spot/entry-spread-plausibility.ts` | 48 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/asset_classes/xstock_spot/price-liveness.ts` | 29, 61, 141, 156 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/asset_classes/xstock_spot/qd-probe-metrics.ts` | 38 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/asset_classes/xstock_spot/qd-probe-service.ts` | 9, 144 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/asset_classes/xstock_spot/scanner.ts` | 15, 646, 701 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/asset_classes/xstock_spot/sigma-rate-cache.ts` | 7 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/asset_classes/xstock_spot/sigma-rate.ts` | 65, 92, 160 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/markets/xstock-grid-refresher.ts` | 64 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/routes.ts` | 7369, 8124, 8156 | Followed in entry-point, writer/state or archive audit above |
| `server/scripts/b-xstock-freshness-monitor.ts` | 142, 172 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/scripts/b74-create-daily-partitions.ts` | 7 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/scripts/b74-create-monthly-partitions.ts` | 40, 87 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/scripts/b75-retention-sweep.ts` | 190, 431 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/services/active-execution-engine.ts` | 758, 4238, 4715, 6569 | Followed in entry-point, writer/state or archive audit above |
| `server/services/data-archive/daily-partition-cutover.ts` | 6, 39 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/services/data-archive/refusal-outcome-resolver.ts` | 92 | Archive bootstrap, auxiliary reader or storage lifecycle; audit above |
| `server/services/data-archive/storage-client.ts` | 107 | Archive bootstrap, auxiliary reader or storage lifecycle; audit above |
| `server/services/data-archive/sweep-slicing.ts` | 72 | Archive bootstrap, auxiliary reader or storage lifecycle; audit above |
| `server/services/drift-dashboard-aggregator.ts` | 1100 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/execution/depth-source.ts` | 10, 65, 144, 182, 228, 251, 263 | Followed in entry-point, writer/state or archive audit above |
| `server/services/vts-runner.ts` | 285, 3759, 3792, 3813, 3885, 4846, 6884, 6900 | Separate VTS source or consumer; excluded from ACTIVE cohort |
| `server/startup/passive-archive-bootstrap.ts` | 50, 90 | Followed in entry-point, writer/state or archive audit above |

### `crypto_spot_ticker_snap`

| File | Hit lines | Disposition |
| --- | --- | --- |
| `scripts/analysis/b_book_truncate_cadence.sql` | 5 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_book_truncate_quote_reach.sql` | 5, 22, 23, 24, 25 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_price_side_8c_rescore.sql` | 6 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_vts_valve_persistence.sql` | 31 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b8b/stale_book_refusals.ts` | 136 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/rule8_register_enumeration.sql` | 8, 26, 29 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `server/core/trading/crypto-touch.ts` | 203 | Price, scanning, entry or exposure dependency; separate from winning close write |
| `server/scripts/b74-create-monthly-partitions.ts` | 42 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/scripts/b75-retention-sweep.ts` | 192 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/services/data-archive/daily-partition-cutover.ts` | 65 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/services/data-archive/refusal-outcome-resolver.ts` | 91 | Archive bootstrap, auxiliary reader or storage lifecycle; audit above |
| `server/services/drift-dashboard-aggregator.ts` | 1102 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/execution/depth-source.ts` | 224, 250, 257, 259 | Followed in entry-point, writer/state or archive audit above |
| `server/startup/passive-archive-bootstrap.ts` | 52 | Followed in entry-point, writer/state or archive audit above |

### `exit_decision_archive`

| File | Hit lines | Disposition |
| --- | --- | --- |
| `scripts/analysis/b_vts_no_decision_valve_step7.sql` | 20 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_vts_replay_gaps/b2_man.sql` | 1 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_vts_replay_gaps/b2_rows.sql` | 18 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/b_vts_replay_gaps/q_obj3.sql` | 20 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/kd121_coverage.py` | 9, 39 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/kd170/p2_join.py` | 9 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/kd170/vts_coverage.sql` | 21 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/kd170/vts_outcomes.sql` | 21 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `scripts/analysis/rule8_register_enumeration.sql` | 6, 19 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `server/index.ts` | 1228 | Archive bootstrap, auxiliary reader or storage lifecycle; audit above |
| `server/scripts/b70-create-monthly-partitions.ts` | 37 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/scripts/b70-table-export.ts` | 47 | Archive/export consumer; preserve existing fields |
| `server/scripts/b75-retention-sweep.ts` | 225 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/scripts/replay-rescore.ts` | 80, 253 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `server/services/atr-record.ts` | 20 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/data-archive/daily-partition-cutover.ts` | 68 | Reset, partition or retention surface; affects cohort reach, not receipt identity |
| `server/services/data-archive/exit-decision-archiver.ts` | 21 | Followed in entry-point, writer/state or archive audit above |
| `server/services/data-archive/outcome-corpus-ledger.ts` | 17, 18, 58 | Counts or operational ledger; does not identify a decision quote |
| `server/services/drift-dashboard-aggregator.ts` | 901 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/services/factor-replay-core.ts` | 40, 300, 318 | Analysis, control or diagnostic lead; existing fields or separate observations |
| `server/services/vts-rail-reporting.ts` | 382 | Existing lifecycle, reporting or price-provenance reference; no additional receipt writer claimed |
| `server/startup/data-archive-bootstrap.ts` | 69 | Followed in entry-point, writer/state or archive audit above |

</details>

### History receipts

Each exact command is `node scripts/crew-tooling/history.mjs <path> --ref origin/migration/aws-supabase --json` with the row's path. All report exact `6de53ac23827e750ed94c57915b9a957e2f54005`.

| Path | Commits / attributed / batches | Audited role |
| --- | --- | --- |
| `server/services/active-execution-engine.ts` | 410 / 256 / 86 | close payload, selector, outages, witness and #961 |
| `server/services/active-engine-service.ts` | 110 / 37 / 18 | service start/resume and fallback at stop |
| `server/core/trading/exit-trigger.ts` | 2 / 2 / 1 | bid versus mark and arm reason |
| `server/core/calculations/touch-price.ts` | 13 / 9 / 5 | 3n.l REST clock and normalized cached leg |
| `server/services/execution/paper-xstock-exit-quote.ts` | 1 / 1 / 1 | #961 guarded fill carrier |
| `server/services/execution/depth-source.ts` | 13 / 13 / 8 | #911 / #1232 and independent/comparison split |
| `server/storage.ts` | 210 / 71 / 36 | mode-aware canonical writer and close arbitration |
| `server/services/active-portfolio-manager.ts` | 55 / 26 / 15 | paper operator flatten and lifecycle |
| `server/services/data-archive/exit-decision-archiver.ts` | 6 / 4 / 4 | B70 active/VTS outcome writers and enqueue time |
| `shared/schema.ts` | 301 / 90 / 66 | legacy field, mode and class definitions |

Tool-reported limits, quoted by run family (apply to each matching row above):

- **Code refs.** ``raw SQL strings (table and column names in sql`...` or text queries)`` · `string-keyed access (obj[name], route strings, config keys, JSON)` · `dynamic import() with a computed path, require() of a computed path` · `JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files: none is in either TypeScript program. scripts/ holds most of the JavaScript, including the crew tooling itself` · `TypeScript outside both tsconfig includes (client/src, shared, server): scripts/ is the largest (about 40 files), then docs/, e2e/, tests/, types/, chaplet/, diagnostics/ and the root config files (drizzle, vite, vitest, playwright, tailwind); and server/legacy and build output, excluded`.
- **Census path and raw-only archive.** `type-aware uses: --path and --table run no language-server search, so readers of the target are seen only as import edges (leg 2) or raw text (--table)` · `string-keyed access (obj[name], route strings, config keys, JSON)` · `shell, Python and systemd files are read for entry-point lines only, never as importers` · `import() with a computed path, and require() of a computed path (no edge in the reach graph)` · `routes reached by HTTP string (an API path is reach by request, not by import)` · `systemd units and cron on a host but not in this repo; PM2 runs dist/ build output, mapped back to server/index.ts by assumption` · `entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)`.
- **Census typed table.** ``raw SQL strings (table and column names in sql`...` or text queries)`` · `string-keyed access (obj[name], route strings, config keys, JSON)` · `dynamic import() with a computed path, require() of a computed path` · `JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files: none is in either TypeScript program. scripts/ holds most of the JavaScript, including the crew tooling itself` · `TypeScript outside both tsconfig includes (client/src, shared, server): scripts/ is the largest (about 40 files), then docs/, e2e/, tests/, types/, chaplet/, diagnostics/ and the root config files (drizzle, vite, vitest, playwright, tailwind); and server/legacy and build output, excluded` · `import() with a computed path, and require() of a computed path (no edge in the reach graph)` · `routes reached by HTTP string (an API path is reach by request, not by import)` · `systemd units and cron on a host but not in this repo; PM2 runs dist/ build output, mapped back to server/index.ts by assumption` · `entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)`.
- **History.** `batch-ids only in commit bodies` · `issues citing the component by prose name, not file name` · `history before the first commit of the path` · `phase-scoped sub-batch ids (e.g. P19-B8.5l): the parent-document fallback matches only B<number> ids` · `ledger rows are matched by BASENAME, so a duplicated basename (index.ts, types.ts, friction.ts and others) cites every file of that name` · `former names are proven by one rename (paper-portfolio-manager.ts); multi-hop renames are not tested`.

The census also cannot see TypeScript under `scripts/` outside its program, even though its raw table search reads text there. The database map `docs/database-map/tbls/public.{closed_trades,active_open_positions,xstock_spot_ticker_snap,crypto_spot_ticker_snap}.md` was used for catalog shape and reference leads; its stored-row coverage was not used. Close-out matrix was not run for this pre-audit. The search index is unavailable.

### Eight blind spots checked by hand

1. **Value lists.** Compare `TradingMode` and `assetClass` with the trade row's `mode`, `trade_mode` and `asset_class` declarations. Paper/live are settlement modes. The separate `trade_mode` check admits `TARGET` and `TRAILING_TAKE` (database map, `paper_sim_trades_trade_mode_chk`). Qualify runtime mode separately.
2. **Literal copies.** Inspect the two caller-level paper/xStock guards, the ordinary and guarded storage predicates and the selector's arm-off reasons. Match raw values in each writer rather than giving them a common field meaning.
3. **Properties and fields.** Read the AEE payload, `fg2Shadow`, `bookState`, `paperXstockExitFill`, archive `tradeId` and `exit_ticker_*` assignments plus the allowlisted metadata merge. Their declaration references alone do not prove presence or attempt identity.
4. **Sibling producers.** Distinguish active versus VTS archive records, operator and synthetic references versus an evaluated price, both ticker recorders and the later witness. Follow the raw insert when the table constant has no typed hit.
5. **Meaning and population.** A booked price, TEC operand, requested mark or resting limit and later observation are different objects. A guarded loser can expose the winner. Refusal populations are separate from accepted closes.
6. **Error paths.** Read no usable side, no eligible position/trade, stop/outage recovery, guard rollback, ordinary retry, archive skip and post-close evidence failure. The accepted trade stays attributed to the winning write.
7. **Library semantics.** Read how Drizzle `returning`, row locking and the guarded transaction are used, and inspect the existing real-Postgres loser/rollback controls. Check the producer's wall and monotonic clock usage explicitly. Neither locking nor a same-second timestamp proves that a later observer saw the decision frame.
8. **Files outside TypeScript programs.** Cross-read raw SQL, export/replay tools and migration/retention scripts in the affected tables' inventory, plus HTTP/PM2/systemd entry surfaces. Host-only scheduling and real SQL coverage remain part of the serving audit. No inventory scripts or staging read were executed.

### Positional reread before method review

Reopened the pinned close writers and metadata merge, archive input and enqueue defaults, serving/shared trees and tool output above. This distinguishes the successful booking from a loser that returns the settled row, the close-request mark from the trigger, and the archive's position ID and enqueue clock from the winning attempt. Final coverage, effective mode, eligibility and window bounds need their own evidence before full Step 2 dispatch.

For the December 18 preparation, also compared the query projection and time index with the tracked database map, the read-only transaction and marker placeholders with the checked-input wrapper, and the test outcomes with the exact query and fixture blobs above. These added files are isolated analysis artifacts, with no change to the audited serving paths or the eight blind-spot dispositions.

## Plain-language summary

One exit can involve the price that triggered it, a different price booked for the trade and a quote seen later. The source audit shows which records can contain each and why a matching symbol, price or close record can still point to the wrong exit attempt. The proposed read will check which existing records carry the original quote before we choose what else to save. Keep current close behavior and use the scheduled capacity read separately.
