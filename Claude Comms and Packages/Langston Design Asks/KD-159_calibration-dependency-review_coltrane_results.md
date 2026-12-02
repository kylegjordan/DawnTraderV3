# KD-159 calibration dependency review

Coltrane for PM and Langston · 2026-12-02

Calibration needs reproducible evidence of **which opportunities reached each decision, which could actually fill, and how the resulting trades performed after costs under a known policy**. Row 100's test catches changes to recorded closes. It also needs to account for changes to who gets scanned, admitted, refused, simulated or selected, and to which rows survive and can be joined. Those changes can invalidate a result even when every surviving close looks correct.

## Decision rule

- **DEPENDS** identifies an essential outcome or proof for one or more named A4/A5 studies. An xStock-only dependency stops the affected xStock cells. A cross-population issue can stop the shared clean epoch.
- **PARTLY** identifies a necessary subset, a conditional reachability or exposure question, or a result that can be supplied by an equivalent source or an explicitly qualified cohort. Each reason identifies the scope.
- **DOES NOT DEPEND** identifies independent work, a live-only successor, or redundant scheduling of work already assigned elsewhere. A closed prerequisite can still have a substantive dependency, as row 11 illustrates.

Counts cover all 243 items in sections 1–3 of the pack. The 45 A4/A5 rows define the target. Counts describe dependency judgments, and include rows whose mechanism is already delivered or is shared with another row. They do not measure outstanding batches or prescribe a single serial gate. No field check, runtime test or deployment was performed for this planning review. Source: `1-system-manual/SPRINT_TO_LIVE_PLAN.md` at `709a2e072002f7a75cd2917171f2c0f03c98a760`. The item selection and PM marks come from the KD-159 pack at `8fa3dab88340ad9d3d891cdffb1fc497cd8d9ca3`. **Plan** below means that exact sprint plan and **RI** means `1-system-manual/RUNNING_ISSUES.md` at the same plan ref.

## Results

| Population | Items | Depends | Partly | Does not depend |
| --- | ---: | ---: | ---: | ---: |
| Waves 0, A1, A2 and A3 | 166 | 69 | 55 | 42 |
| Track B | 57 | 5 | 20 | 32 |
| Pre-sprint items without a sprint row | 20 | 6 | 4 | 10 |
| **Pack total** | **243** | 80 | 79 | 84 |

| PM mark | Items | Depends | Partly | Does not depend |
| --- | ---: | ---: | ---: | ---: |
| Yes | 54 | 38 | 9 | 7 |
| No | 169 | 36 | 66 | 67 |
| Unmarked | 20 | 6 | 4 | 10 |

### Differences from the PM chain

- **PM yes → DOES NOT DEPEND.** 1t, 10, 60, 61, 117, 124, 124a. Row 1t remains covered under 59, row 10 refers to test-endpoint sizing, row 60 has shrunk to test and legacy-live routes, row 61 concerns live grid parity, row 117 is a historical gap, row 124 is assigned to 141b, and row 124a concerns the future AMR decision.
- **PM yes → PARTLY.** 2, 39, 68, 109, 110, 119a, 122, 124b, 124c. Retain the scopes in the table for the relevant studies or populations.
- **PM no → DEPENDS in Waves 0/A1/A2/A3.** 2a0, 2a1, 3b, 4b, 8, 8a, 8b, 9e, 9j, 11, 14b, 19a, 27, 30, 34, 37, 45, 49, 52c, 54, 55, 56, 59b, 59d, 80a, 86, 87a, 89, 93, 94, 95. Row 11 is already closed in the issue ledger. The additions include maker refusal/expiry, the opportunity denominator, active regime/score inputs, paper execution, and the integrity of persisted balance and P&L.
- **PM no → DEPENDS in Track B.** 166b, 166b1, 172, 183b, 196a. These govern xStock closures, restart exit behavior, reset-adjacent paper loss accounting and recorded xStock ATR.
- **Pre-sprint items without a PM mark → DEPENDS.** Plan lines 18, 33, 38, 44, 45, 49. These address availability, entry and plan-price inputs, feed and book coverage, and VTS replay classifications.
- **PM no → PARTLY in Waves 0/A1/A2/A3.** 2a0j, 3a2, 2a0f, 2a2, 4c, 7, 9b, 9g, 9h, 9i, 14a, 21, 22, 23, 24, 25, 26, 28, 29, 35a, 36, 48, 50, 52a, 52b, 57, 59g4, 59c, 63, 69, 73, 75, 76, 77, 78, 85, 85a, 90, 91, 92, 96, 97, 97a, 98, 101, 102.
- **PM no → PARTLY in Track B.** 162, 163, 164, 164a, 166, 167, 168, 169, 170, 174, 177, 182, 183b1, 183b2, 183c, 185, 188, 189, 192, 196.
- **Pre-sprint items without a PM mark → PARTLY.** Plan lines 23, 37, 51, 71.

## Plan gaps that affect decision-grade calibration

1. **Give row 125 a per-study evidence receipt before opening its accumulation clock.** Row 100 stamps epochs and row 125 requires sample and field counts. The plan needs a named owner and sign-off for each study's exact source-of-record query, class/instrument, eligible opportunities and dates, coverage and abstention counts, cost basis, settings/build/epoch, and one reason per excluded cohort. Include joins through hot and cold storage, scheduled closures, downtime, late data, resets, positions spanning a boundary and censored closes. Prove the receipt with a known eligible row and an intentionally misclassified or missing row. Add the field-capture start dates to row 125, so elapsed time alone cannot qualify rows. The study framework already specifies the method. Plan 435–437, 445–468, 477. `1-system-manual/STUDY_FRAMEWORK.md:11–17, 39–48`.

2. **Make the rejected arm a deliverable with its own coverage test.** Rows 8a, 98, 103, 106 and 114 cover pieces of capture, retention and joining. Rows 131, 150, 152 and 153 need the pipeline from original eligible opportunity to exact gate verdict, point-in-time price and verifiable simulated outcome. Assign the remaining integration to those existing homes. Specify counts for refused, filled, never-filled, pending/expired and unmatchable rows, separate exploration from organic selection, and prove that missing outcomes and duplicate retries cannot turn into presumed losses or extra observations. Row 152 still carries DATA-BLOCKED and the instructions to name its instrument. No decision-grade rejected-arm claim can precede that proof. Plan 292, 288, 432, 437, 445, 448, 457, 483, 514–517. RI 223.

3. **Specify what the ranking test can identify from selected outcomes.** Row 148b requests per-cycle cross-sectional selection IC with ACTIVE outcomes, and row 134a already calls out the missing promoted-trade join and gross shadow P&L. Closed paper trades can test ordering within observed selections if those selections provide enough comparable outcomes. A claim that the ranker picked better than the rest of the eligible queue requires the recorded same-cycle offered set and comparable, costed counterfactuals, or a deliberately registered comparison design with coverage and overlap. Require the ranker test to state its estimand, join proof and the result if that evidence cannot be collected. The bounded KD-121 proof can qualify one restart's reconstruction. If the study needs restart-spanning opportunities, account for the warm-up in the epoch receipt or get separate approval for rehydration. Plan 318, 488–489, 493–494, 510. RI 133–140, 170–172. `Claude Comms and Packages/Scope Files/B_VTS_RESTART_REPLAY_PROOF_SCOPE.md:8, 14–16, 24–29`.

4. **Put row 141b's data clock on the face of the plan.** Row 141a audits existing confidence after row 125; row 141b lands dark and waits for that audit to name the consumer. Those steps can proceed in that order using available evidence. Any deliverable that needs the new active factors must start a fresh factor-present cohort only after the approved capture switch, with versioned identifiers and coverage. Pin the consumer, the first usable date and its own sufficiency read before fitting. Treat existing-data audit and design as a separate milestone from trained pWin/ablation. Use the same rule for paper ATR (196a), excursion capture (104), market-cost capture (pre-sprint line 51) and optional news/on-chain (124c). Plan 51, 446, 471, 477, 499–500, 509, 602.

5. **Schedule frozen confirmation and combined portfolio evidence in A5.** Row 125 gives cell counts, row 148b names a clustered check, and A5 names size/concurrency and the paper run. The Phase 25 framework also requires a registered baseline and candidate per strategy, unused confirmation dates, treatment of linked outcomes and multiple trials, and the survivors run together at comparable risk under shared capital, depth and slots. Assign the A5 receipt and owner, and set success, downside and independent-sample requirements before looking. Continuously collected evidence can serve as discovery and operational validation. Use fresh dates for confirmation after each material tuning change. Record Kyle's risk and performance standard (row 8), the as-run calendar and fee schedule, net expectancy per fill and eligible opportunity, downside, and what each retained strategy adds at the same portfolio risk. Plan 291, 477, 510, 521–526. `1-system-manual/STUDY_FRAMEWORK.md:25–35, 54`. `1-system-manual/pm/reviews/2026-11-30_OPENING_RANGE_AND_CALIBRATION_FRAMEWORK.md:30–42`.

6. **Tie probability calibration and the cost baseline to explicit acceptance evidence.** The scoring pre-study already specifies per-class probability reliability, per-bin counts and Brier decomposition, and records the old #501 replay as a starting-threshold check on selected historical VTS. In row 148a, point to those acceptance measures and register the comparison against the class base rate on untouched ACTIVE rows. In rows 125–128, require a dated, paper-applicable per-class and per-side fee basis, same-unit spread and slippage, and a measurement of field and fill coverage. Keep the historical #501 result as a reference and treat unobserved, unexecutable or underpowered cohorts accordingly. This does not require the future account's key or live fee confirmation. Plan 450, 477–480, 509, 592, 598–599. RI 223. `Claude Comms and Packages/Scope Files/P25_SCORING_STACK_PRESTUDY.md:135–142, 148, 153–157`.

## Ordering implications for the second read

- **Before row 100**, prove the affected normal trading paths, event attribution and epoch fence, then run 101m under KD-22. Add selection changes to the boundary decision. Where a change affects only a named cell, follow row 100's deploy-dated cell restart or publish the cell's explicit exclusion. Verify row 183b's reset safety before opening an A5 run that uses the proposed Stage 5 reset. Its generic Track B predecessor is a live maker cleanup, while the plan already assigns the paper proof first at pre-sprint line 25. Plan 25–26, 435–439, 577–578.
- **Start capture as soon as the relevant contract is sound.** Open separate clocks for feature-present or availability-qualified cells. Row 196a belongs before accumulating ATR-dependent xStock paper evidence, despite its Track B4 placement. An independently verified capture/exclusion decision also governs row 19a. Finish still-running observation and acceptance legs at their existing gates. Plan 326, 390–391, 445–471, 477, 602.
- **Keep underpowered and structurally unobservable separate.** A cell with valid signals and too few independent outcomes can publish underpowered. A disabled or unevaluated strategy, a broken recorder or a rejected arm lacking outcomes requires an explicit reachability or coverage finding. Settle the targeted exploration decision in row 154 early enough to collect any required evidence before its affected cells are due. Persist expiry and eligible unsuccessful maker attempts before estimating pFill. Plan 368, 477, 493–496, 518–519.
- **Resolve the actual study rather than the whole wave.** Paper and VTS calendar behavior for 166b/166b1 and paper restart/exit integrity for 172 are prerequisites for affected evidence. The live-integration legs can follow. Row 101-O/102 can collect runtime evidence during the clean run. Row 101r and the live flip stay downstream. The specific KD-73 SBT xStock comparator is already named in 129 and 131, and its insufficient transferability verdict does not block the rest of the geometry cohort. Plan 438–439, 481–483, 552–559, 605–606.

## Item-by-item findings

### Waves 0, A1, A2 and A3

| Row | Verdict | Reason |
| --- | --- | --- |
| 1a (Plan 232) | DOES NOT DEPEND | Auditing why inventory candidates were pruned improves plan traceability without changing the calibration corpus. |
| 1b (Plan 233) | DOES NOT DEPEND | Normalizing batch IDs changes which work the governance checker sees, while calibration keys observations by trade, instrument and epoch. |
| 1f (Plan 234) | DOES NOT DEPEND | Renumbering ledger issues fixes citations, and a calibration study can disambiguate its source issues by date and description. |
| 1j (Plan 235) | DOES NOT DEPEND | The checker’s enrolment window governs workflow grading and supplies no observation window or sample to A4/A5. |
| 1j1 (Plan 236) | DOES NOT DEPEND | Parsing governance exceptions and enabling the checker’s second parser do not change the data or mechanics the studies measure. |
| 1c (Plan 237) | DOES NOT DEPEND | Making inventory scripts fail closed protects the plan file without changing a trading or measurement path. |
| 1d (Plan 238) | DOES NOT DEPEND | Removing stale plan-window notices improves coordination, and the calibration run has its own dated observation contract. |
| 1e (Plan 239) | DOES NOT DEPEND | This open scope closes out policy and documentation for retention already shipped, while any historical backfill would require a separately identified consumer. |
| 1g (Plan 240) | DOES NOT DEPEND | Reclassifying the Phase 19 plan as history is administrative once its last batch closes. |
| 1k (Plan 241) | DOES NOT DEPEND | Detecting removed plan rows and tally drift improves the task register independently of the trade record. |
| 1l (Plan 246) | DOES NOT DEPEND | Persisting alert owners changes operator assignment without changing what the calibration sample contains. |
| 1i (Plan 247) | DOES NOT DEPEND | Same-day routing of feature-watch findings changes crew follow-up, and produces no calibration input. |
| 1m (Plan 248) | DOES NOT DEPEND | A reviewer’s ability to read a side branch is workflow tooling with other review paths available. |
| 1z (Plan 257) | DOES NOT DEPEND | Crew wake, handover and board automation improve availability of reviewers without supplying a calibration operand. |
| 1za (Plan 258) | DOES NOT DEPEND | Making the census recognize pre-sprint placements and the skip syntax changes governance reporting alone. |
| 1qa (Plan 260) | DOES NOT DEPEND | Bounding the crew wake log is maintenance and only becomes a calibration availability concern if measured shared storage headroom is threatened. |
| 1t (Plan 261) | DOES NOT DEPEND | The stale-level fix is a real entry prerequisite already owned by row 59, so 1t is a duplicate work item. |
| 2 (Plan 262) | PARTLY | Executable xStock bid/ask and guarded exits are essential to costs and geometry (126, 129–134), while the deployed legs already cover much of that contract and the remaining ring, reset and timing proofs should gate only the data they can invalidate. |
| 2a0 (Plan 263) | DEPENDS | A long-session stop already interrupted paper and can compromise A5 run continuity and its start/stop accounting. |
| 2a0i (Plan 266) | DOES NOT DEPEND | The missing live banner state is an operator-display defect and matters once both engines are running. |
| 2a0j (Plan 267) | PARTLY | A silently lost paper running-state write would invalidate start/stop coverage if reachable during the clean run, while the named fresh-live initialization case can follow it. |
| 3a2 (Plan 271) | PARTLY | The reconnect backoff can create missing crypto quote intervals, so prove covered periods or fix it before counting affected intervals. |
| 2a0e (Plan 274) | DOES NOT DEPEND | A census of old multi-server services has no established calibration consumer, and any reachable sample-changing defect can be handled on its own evidence. |
| 2a0f (Plan 275) | PARTLY | Pattern identity is needed if the xStock pattern-level attribution or pattern-versus-quant study consumes it, while strategy-by-class cells can use their recorded strategy key. |
| 2a1 (Plan 276) | DEPENDS | A bad print can relabel a regime through shared true range, contaminating rows 145–147 unless the input and clip are made trustworthy. |
| 2a1a (Plan 277) | DOES NOT DEPEND | The removed risk-index module has no importers and adds no evidence to the live concentration estimator. |
| 2a2 (Plan 278) | PARTLY | The live DSE route readers need disposition if a calibration or evidence reader consumes the dead fallback, while cached-volatility cleanup alone can follow. |
| 3b (Plan 281) | DEPENDS | A maker/taker comparison is subject to invisible selection bias if refusal and missing-twin counts are absent from its denominator. |
| 3c (Plan 282) | DOES NOT DEPEND | Showing the bid or ask in Open Trades corrects operator display, while the actual trigger and quote lineage belong to 17, 65 and 113. |
| 4b (Plan 286) | DEPENDS | Placement time and the true deadline are needed to identify late or invalid maker fills before rows 126, 134 or 154a count those fills. |
| 4c (Plan 287) | PARTLY | The trading-time versus wall-time decision gates comparable xStock shadow hold and max-hold outcomes, while other arms can use their own registered clocks. |
| 5 (Plan 288) | DOES NOT DEPEND | Replicating the rulings file preserves governance history and produces no trade or study record. |
| 7 (Plan 290) | PARTLY | Keep database headroom demonstrated for the run, but this particular context-log TTL is only a blocker if the existing headroom plan cannot sustain capture. |
| 8 (Plan 291) | DEPENDS | A5 needs Kyle’s paper performance and risk thresholds fixed before reviewing confirmatory outcomes. |
| 8a (Plan 292) | DEPENDS | Without durable fill-stage refusals, rows 137–140 and 150–154 cannot distinguish eligible candidates that failed to book from candidates that never reached the gate. |
| 8b (Plan 293) | DEPENDS | Venue depth and our stale cache generate different refusals, so costs, gate comparisons and fill-rate denominators need truthful refusal provenance. |
| 9b (Plan 296) | PARTLY | Only the unset settings proved to reach eligibility, selection or sizing need repair before using the affected outcomes. |
| 9b1 (Plan 297) | DOES NOT DEPEND | The broader test file walk strengthens the deletion regression fence while already proven sizing paths can be measured. |
| 9c (Plan 298) | DOES NOT DEPEND | These balance, loss and position readers are scoped to future live mode, while A5 judges paper books. |
| 9d (Plan 299) | DOES NOT DEPEND | Removing an editable but unenforced strategy knob cleans up controls without changing actual capacity. |
| 9e (Plan 300) | DEPENDS | The ranker switch and portfolio comparisons need a meaningful clamp statistic because the retired ratio only measured one scaling factor. |
| 9g (Plan 302) | PARTLY | Work is needed before attribution only if the harness census shows its live routes can write state into the paper calibration population. |
| 9h (Plan 303) | PARTLY | Resolve one consistent duplicate-position rule if the conflicting index changes paper admission, with live-only branches outside that gate. |
| 9i (Plan 304) | PARTLY | Measure capacity and xStock starvation before claiming a representative two-class portfolio, then change allocation only if Kyle chooses a different paper policy. |
| 9j (Plan 305) | DEPENDS | Retry storms can turn one refused opportunity into hundreds and bias ranking, starvation and gate denominators unless events are deduplicated and their effect measured. |
| 10 (Plan 306) | DOES NOT DEPEND | The two #628 sizing calls are test endpoints and the real paper sizing path was separately verified, so exclude any synthetic results and drop this from the restart chain. [RI 2167–2182] |
| 11 (Plan 307) | DEPENDS | Active-engine liveness is needed to interpret blank paper intervals, and the issue ledger marks #521 already closed so the queued row needs status reconciliation. [RI 363] |
| 12 (Plan 308) | DOES NOT DEPEND | Fixing duplicate plan IDs improves tracking without changing any study identity or outcome. |
| 14a (Plan 311) | PARTLY | The per-symbol funnel and overwrite counter are diagnostic evidence for price-source coverage, with only windows relying on that proof waiting for them. |
| 14b (Plan 312) | DEPENDS | Crypto symbol translation must link the same instrument across scanning, quotes and outcomes to avoid silent missing or mismatched samples. |
| 17 (Plan 316) | DEPENDS | The outstanding decision-price path must use the right executable side and freshness contract before the affected cost, geometry and gate data qualify. |
| 18 (Plan 324) | DEPENDS | One authoritative universe refresh is needed where duplicate refreshes change which instruments can enter the clean cohort or which close wins. |
| 19 (Plan 325) | DEPENDS | Coin and xStock sharing a ticker must carry distinct identity through the open guard and records before stratifying P&L and coverage. |
| 19a (Plan 326) | DEPENDS | The xStock friction study and re-anchor evidence need actual ask-side liquidity recorded on eligible opens, or an explicit measurable exclusion for that scope. |
| 20 (Plan 327) | DEPENDS | RTB signals need stable class-aware identity to link a candidate, rejection and eventual outcome without collisions. |
| 21 (Plan 328) | PARTLY | Backfill or exclude the mislabelled VTS history for any study that uses it, while clean correctly tagged post-restart VTS rows can accrue. |
| 22 (Plan 329) | PARTLY | Repair or exclude wrong-class paper history before using it as a baseline, while a correctly stamped post-restart active cohort can accrue. |
| 23 (Plan 330) | PARTLY | The clean RTB cohort must demonstrate zero mystery class labels or exclude them, while enforcing the database constraint may follow that proof. |
| 24 (Plan 331) | PARTLY | A declared USD universe is needed for common-cost and P&L comparisons, with exclusion at ingestion required only if cohort filtering cannot isolate affected pairs. |
| 25 (Plan 332) | PARTLY | Apply the denomination rule before counting impacted quote legs, while a demonstrably isolated USD-only cohort can proceed. |
| 26 (Plan 333) | PARTLY | The allowed-list census gates calibration only where a surviving list still changes the declared investable universe. |
| 27 (Plan 334) | DEPENDS | Correct quote legs or explicit quarantine are necessary to prevent wrong-unit prices, costs and outcomes in the eligible corpus. |
| 28 (Plan 335) | PARTLY | Keep a defined baseline admission floor and track what it screens out, then settle the replacement depth rule before claims about the affected low-price population. |
| 29 (Plan 336) | PARTLY | Changed venue grid steps affect fills and refusal rates for affected markets, which can be excluded until registration uses the updated rules. |
| 30 (Plan 337) | DEPENDS | A scan-breadth baseline is needed to distinguish actual strategy or ranker scarcity from the scanner never seeing eligible pairs. |
| 31 (Plan 338) | DEPENDS | The xStock feed choice and class-keyed caching determine which instrument and executable price the paper and simulation evidence describe. |
| 34 (Plan 341) | DEPENDS | Reconnect stalls leave xStock exits unobserved, so affected hold, loss and execution evidence needs per-symbol coverage or a confirmed fix. |
| 35a (Plan 343) | PARTLY | Seal any subscription caller shown to admit a wrong class into the measured feed, while already fenced callers can support clean cohorts. |
| 36 (Plan 344) | PARTLY | Book unsubscription becomes a data dependency where leaked subscriptions crowd out active symbols or distort quote coverage during the study. |
| 37 (Plan 345) | DEPENDS | Representative maker/taker and depth diagnostics require usable books across the eligible pool, with missing books counted explicitly. |
| 38 (Plan 346) | DEPENDS | The crypto mark age and spread posture changes whether a usable exit exists and thereby changes hold and realized outcome. |
| 39 (Plan 347) | PARTLY | The open-position refresh leg already shipped, so check remaining selection freshness against 39a before assigning a separate restart gate. |
| 39a (Plan 348) | DEPENDS | A stale birth quote moves entry, stop and target together, biasing crypto reach, gate and profit-room comparisons. |
| 42 (Plan 350) | DEPENDS | One indexed xStock decision intent keeps intended entry, geometry and executable price on the same frame. |
| 43 (Plan 351) | DEPENDS | Trace post-grid mutations before fitting geometry because an overwritten stop changes the real risk denominator that the row appears to describe. |
| 44 (Plan 352) | DEPENDS | VTS must read the agreed price accessor or its independently sourced quotes make its costs and geometry incomparable to paper. |
| 45 (Plan 353) | DEPENDS | Missing volume and invented trade counts change liquidity eligibility and confound strategy, gate and absence studies. |
| 46 (Plan 354) | DEPENDS | xStock volatility values around the session edges are needed for honest reach and strategy inputs in affected opening and closing intervals. |
| 47 (Plan 355) | DEPENDS | Fixing lagged volatility or using a faithful point-in-time baseline is required before judging regimes or ATR-normalized outcomes. |
| 48 (Plan 356) | PARTLY | The cited book/ticker lag lead and affected pricing paths warrant a targeted truth check, while the architecture-wide review need not gate verified cohorts. |
| 49 (Plan 362) | DEPENDS | Real drift and volume context and a disposition of fabricated stability gates are needed before regime and SQE tuning at 145–151. |
| 50 (Plan 363) | PARTLY | An honest xStock volume source or an explicitly volume-free baseline is essential to volume-dependent strategy cells and any proposed re-fit using that input. |
| 51c (Plan 367) | DOES NOT DEPEND | Removing shadowed duplicate route handlers is maintenance unless a separately established calibration reader hits a wrong response. |
| 52a (Plan 369) | PARTLY | Correctly attributed null reasons matter to absence diagnoses, while the bounded measurement can determine whether unambiguous archives suffice without the broad refactor. |
| 52b (Plan 370) | PARTLY | The two named xStock candidates need detection on valid completed 15-minute bars before activation or interpreting their silence, while other cells can proceed. |
| 52c (Plan 371) | DEPENDS | Normalizing range-trade identity at the archive and close join is needed before declaring that strategy starved or fitting its outcomes. |
| 53 (Plan 372) | DEPENDS | Fabricated targets put trades into geometry and gate samples with outcomes the strategy never proposed. |
| 54 (Plan 373) | DEPENDS | Real volatility inputs and a direct shadow-sink provenance check are required before ranking and pWin-floor evidence based on that sink is admissible. |
| 55 (Plan 374) | DEPENDS | The remaining refresh/rescore behavior and choice of Net EV backstop define which candidates survive for the RTB cadence and SQE tests. |
| 56 (Plan 375) | DEPENDS | A bucket that announces refresh without refreshing corrupts the baseline for per-class cadence and promotion selection. |
| 57 (Plan 376) | PARTLY | Actual stale RTB membership would bias the opportunity set for ranking and cadence, while stale UI alone can follow calibration. |
| 59 (Plan 378) | DEPENDS | Fill-time level rechecks remove dead-on-arrival opens that otherwise look like genuine short-hold losses in the learning record. |
| 59g4 (Plan 387) | PARTLY | A detectable database outage matters to coverage and abstention accounting wherever no existing writer or health signal marks the interval. |
| 59b (Plan 390) | DEPENDS | The resting-order stop policy and crypto maker/taker posture change which entries fill, so the relevant rows must accrue under the chosen policy. |
| 59c (Plan 391) | PARTLY | The taker-entry-band measurement is needed for stale-signal versus execution attribution, with xStock evidence dependent on paper ATR availability. |
| 59d (Plan 392) | DEPENDS | Refusing targetless candidates across all three sites removes artificial geometry and a source of misleading gate examples. |
| 60 (Plan 393) | DOES NOT DEPEND | The remaining manual test and legacy live paths should be fenced or excluded by provenance and do not require a separate restart dependency for normal paper fills. |
| 61 (Plan 394) | DOES NOT DEPEND | Live order-grid parity is a rollout requirement, while the A4 baseline uses already-defined paper and VTS price grids. |
| 62 (Plan 395) | DEPENDS | Maker deadline processing must work on both usable and refused quotes so fill probability and hold time are not measured on expired orders. |
| 63 (Plan 396) | PARTLY | A reproducible maker deadline exercise is needed if row 62 supplies no equivalent proof of the branch, while an extra standalone batch is optional once covered. |
| 65 (Plan 397) | DEPENDS | Exit-side propagation governs which tradeable bid/ask actually triggers and prices closes used in the cost and geometry studies. |
| 67 (Plan 398) | DEPENDS | Repair or reject corrupt-scale xStock stops before calculating distance, risk multiples or result attribution. |
| 68 (Plan 399) | PARTLY | Removing the second exit implementation is required if it can book an eligible paper/VTS close with different semantics, while demonstrably unreachable code can follow. |
| 69 (Plan 400) | PARTLY | Resolve whether latch behavior changes actual target exits before using that subset, while comment and display corrections can follow. |
| 70 (Plan 401) | DOES NOT DEPEND | Mapping exit-audit findings to their owners changes the work register, with any discovered exit defect assessed separately. |
| 71 (Plan 402) | DEPENDS | A stale TEC cache or a misclassified cache refusal changes close timing and must be fixed or scoped out before using affected outcomes. |
| 73 (Plan 404) | PARTLY | Control duplicated scheduled runs that can write, replay or remove learning records, while idempotent and unrelated jobs do not gate the study. |
| 74 (Plan 405) | DOES NOT DEPEND | The documented malformed-session case left exits and trading operating, so its status-record repair adds no blocker once coverage is established independently. |
| 75 (Plan 406) | PARTLY | Correct string truthiness wherever a reachable paper or VTS decision or recorder reads the value, while generic hygiene can wait. |
| 76 (Plan 407) | PARTLY | Prove active gate coverage and attribution where the pipeline audit needs it, with no additional dependency if 101m already supplies that proof. |
| 77 (Plan 408) | PARTLY | Trace any reachable legacy learner that can alter scores or training records, and defer a general census where isolation is verified. |
| 78 (Plan 409) | PARTLY | Only reachability questions that can change trade outcomes, score inputs or study data need close before the affected study. |
| 79 (Plan 410) | DOES NOT DEPEND | The documented real-money legacy close reachability is a safety gate for live, with the clean paper/VTS cohorts requiring their own normal-writer fence. |
| 80 (Plan 411) | DOES NOT DEPEND | Purging the unused SQE copy has no sample effect if the census confirms that the measured paths do not call it. |
| 80a (Plan 412) | DEPENDS | The reachable normalizer applies a different ATR to trade admission and is the pattern lane’s only birth RR guard, so geometry and family reach require disposition first. |
| 81 (Plan 413) | DOES NOT DEPEND | Removing unreachable trailing-exit code adds no input to the currently configured paper exit studies. |
| 82 (Plan 414) | DOES NOT DEPEND | The unused calibrated-profit calculator can be removed separately from validating the formula epoch and any actual consumer in 122. |
| 83 (Plan 415) | DOES NOT DEPEND | Retiring an unreachable old price handler has no effect on the executable feeds being measured. |
| 84 (Plan 416) | DOES NOT DEPEND | Removing a dead fee-default function does not change the fees used by eligible paper or VTS rows. |
| 84a (Plan 417) | DOES NOT DEPEND | Retiring the dormant VTS maintenance route is a protection task, while the run can establish artifact integrity through immutable inputs and permitted-writer checks. |
| 85 (Plan 418) | PARTLY | Verify paper-mode filtering for readers actually used by A4/A5, while a repo-wide cleanup or live-only readers can follow. |
| 85a (Plan 419) | PARTLY | Pin any positional user lookup reaching the study’s settings, trades or ownership predicate, while unrelated admin and test-user cleanup can follow. |
| 86 (Plan 420) | DEPENDS | Calibrating slippage, geometry and evidence from paper requires detecting fills that could not have happened under the booked quote and size. |
| 87a (Plan 422) | DEPENDS | The balance and persisted net P&L need reconciliation against anchors before comparing sizing, capacity, after-cost performance and drawdown. |
| 89 (Plan 424) | DEPENDS | Separate signal-to-order delay from executable-price or fill friction so row 126 can estimate cost and the geometry studies do not fit stale-entry loss. |
| 90 (Plan 425) | PARTLY | The grid-refusal denominator is needed for gate, feasibility and opportunity studies if the same events cannot be reconstructed from refusal provenance. |
| 91 (Plan 426) | PARTLY | Validation instrumentation gates evidence only when silent validation failures would otherwise be confused with ordinary abstentions or no opportunity. |
| 92 (Plan 427) | PARTLY | Fix response-status handling in diagnostics consumed as data, while unused dashboards need no place on the calibration path. |
| 93 (Plan 428) | DEPENDS | xStock setup-null, pre-evaluation skip and decline counts are necessary to distinguish unreachable, unselected and underpowered cells. |
| 94 (Plan 429) | DEPENDS | Hardcoded evaluated-strategy counts misstate the eligible denominator in the family and starvation diagnostics. |
| 95 (Plan 430) | DEPENDS | Error-aware funnel counts are needed to distinguish missing processing from genuine absence in family reach and gate evaluation. |
| 96 (Plan 431) | PARTLY | Most #549 gaps are historical or display-only, but any unresolved at-open liquidity or pool attribution used in rows 137–138 needs a proved canonical source. [RI 221] |
| 97 (Plan 432) | PARTLY | The #561 display adapter can follow calibration, while the separate thin-book question matters if the canonical capture or executable-depth control for the affected xStock records fails. [RI 194, 196] |
| 97a (Plan 433) | PARTLY | Any A5 metric or selection task still reading the retired table needs a canonical source, while the withdrawn dashboard work and unused routes do not gate calibration. |
| 98 (Plan 434) | PARTLY | The #547 bundle’s durable refusal history, same-basis fee metric and organic/exploration split are study inputs, while retired-knob cleanup and handoff hygiene can follow. [RI 223] |
| 99 (Plan 435) | DEPENDS | Stamped, deploy-dated calibration epochs are needed to separate incompatible rows and permit narrow cell resets. |
| 101m (Plan 436) | DEPENDS | The pre-restart mechanics audit checks decision values, bypass gates and hard contracts before evidence accrues on a potentially wrong execution chain. |
| 100 (Plan 437) | DEPENDS | An agreed learning-record boundary assigns ACTIVE, VTS and REJECTED samples to the actual post-fix regime and enables auditable per-cell resets. |
| 101 (Plan 438) | PARTLY | The promotion-mix and live-row runtime evidence can be collected during A5 and needs to discharge for matching claims and go-live, while row 101m owns the pre-restart mechanics gate. |
| 102 (Plan 439) | PARTLY | Representative crypto end-to-end live-row checks support crypto evidence acceptance during A5, while the code trace is already owned by 101m. |
| 103 (Plan 445) | DEPENDS | Durable VTS outcome capture with measured/defaulted provenance is required for honest VTS cost, geometry and rejected comparisons. |
| 104 (Plan 446) | DEPENDS | Target and reach calibration cannot infer achievable excursions from closed returns alone and require the excursion recorder and coherent units. |
| 106 (Plan 448) | DEPENDS | Paper decision inputs must be preserved contemporaneously to attribute subsequent outcomes to the actual policy and reproduce score and gate decisions. |
| 107 (Plan 449) | DEPENDS | Replaying the captured inputs through the scalar path is the stated proof that learning data represent decisions that actually occurred. |
| 107a (Plan 450) | DEPENDS | Actual fee rate and schedule epoch are needed at the decision site to distinguish xStock maker/taker effects from changing assumed costs. |
| 108 (Plan 451) | DEPENDS | Capture decision-time entry liquidity, pair/global friction and DBS, and global regime before any matching study fits active rows on those fields. [RI 369] |
| 109 (Plan 452) | PARTLY | Rows 134 and 154a need the four entry-mode and deadline fields from a proved join or the active archive, with duplication unnecessary if the active typed columns already preserve them. [RI 2137–2141] |
| 110 (Plan 453) | PARTLY | Regime stamps are required for regime-split maker probability or adverse-selection studies, while documented regime-agnostic baselines can still be measured. |
| 111 (Plan 454) | DEPENDS | VTS maker-target exit booking must match the intended paper policy before using those rows as substitute outcome evidence. |
| 112 (Plan 455) | DEPENDS | A point-in-time quote is needed to identify prices, spread and uncertainty actually available at each decision. |
| 113 (Plan 456) | DEPENDS | The exit price rung distinguishes executable and fallback outcomes and is needed for admissibility and exit cost attribution. |
| 114 (Plan 457) | DEPENDS | Unambiguous joins across decisions, refusals, fills and finishes are necessary to avoid mislabelling and double counting. |
| 115 (Plan 458) | DEPENDS | An unbounded VTS learning outcome field must be bounded or excluded before any fit that reads it is decision-grade. |
| 116 (Plan 459) | DEPENDS | VTS posture provenance must be verified and unwanted scaling removed or split before simulated outcomes are used as normal-posture comparators. |
| 117 (Plan 460) | DOES NOT DEPEND | The issue ledger describes a frozen historical bad-build gap, so date or exclude that window if it is reused and leave fresh capture on its own evidence. [RI 2983] |
| 118 (Plan 461) | DEPENDS | A frozen crypto recorder universe creates unlogged changes in price-history coverage and biased opportunity denominators. |
| 119 (Plan 462) | DEPENDS | Lifecycle drops and late-arrival handling must be proved or explicitly bounded so learning archives support complete declared populations. |
| 119a (Plan 463) | PARTLY | The longer xStock buffer protects coverage during 9–60 minute outages, while unaffected or independently recovered intervals can qualify without it. |
| 120 (Plan 464) | DEPENDS | Reserving a flush slot before draining prevents silent archive losses that would bias the data used for policy evaluation. |
| 121 (Plan 465) | DEPENDS | Rollback must advance the data epoch or an equivalent fence to prevent rows under old and new formulae from silently mixing. |
| 122 (Plan 466) | PARTLY | The old display fit needs a clean formula boundary if reused, while #596’s separate outcome-sample representativeness finding directly gates outcome-sourced ranking. [RI 88, 133–140] |
| 123 (Plan 467) | DEPENDS | Locate and quantify missing decision provenance before relying on the apparent complete-case sample for fit or evidence. |
| 124 (Plan 468) | DOES NOT DEPEND | The active admission ID repair is explicitly owned by A4 row 141b, and the standalone dormant #231 limb adds no separate pre-A4 gate. [RI 3012] |
| 124a (Plan 469) | DOES NOT DEPEND | A watch-only AMR’s private observations govern a future switch-on decision and supply no required A4/A5 input while it remains off and separately recorded. |
| 124b (Plan 470) | PARTLY | Observed DI and truthful depth, spread and volume inputs directly gate affected pWin/SQE and liquidity work, while the seven-item 25-5 publication and later strategy studies can follow their own triggers. |
| 124c (Plan 471) | PARTLY | Start capture early for the specifically requested news/on-chain candidate, while baseline confidence and ranking can be calibrated before the feature earns a place. |

### Track B

| Row | Verdict | Reason |
| --- | --- | --- |
| 157 (Plan 532) | DOES NOT DEPEND | Removing the legacy live exit path prevents real-money re-entry and is independent of the clean paper and VTS evidence paths. |
| 158 (Plan 533) | DOES NOT DEPEND | Route authorization, host permissions and connection security are standing controls, with no stated change to a Phase 25 data or decision path. |
| 158a (Plan 534) | DOES NOT DEPEND | The defensive file-access census has no identified calibration correctness dependency once study inputs and their allowed writers are pinned. |
| 158b (Plan 535) | DOES NOT DEPEND | Audit-route authorization protects a diagnostic endpoint and supplies no study observations or estimator inputs. |
| 159 (Plan 536) | DOES NOT DEPEND | Establishing ownership of SSH keys is an access-control task outside the calibration evidence chain. |
| 160 (Plan 537) | DOES NOT DEPEND | Reviewer secret-file isolation changes who can read credentials and no eligible trade or study record. |
| 160a (Plan 538) | DOES NOT DEPEND | Commit secret scanning is protection for repository and live-key handling and does not change A4/A5 inputs. |
| 161 (Plan 539) | DOES NOT DEPEND | Coltrane’s reviewer privacy check concerns the review environment, while calibration has its own approved evidence sources. |
| 162 (Plan 540) | PARTLY | A calibration build needs a proven reviewed CI-green identity, but the additional deploy guard does not gate studies that already have that receipt. |
| 163 (Plan 541) | PARTLY | Bootability and continuity must be verified for the study build, while a dedicated CI boot test can follow if staging receipts prove them. |
| 164 (Plan 542) | PARTLY | Use the deploy tool and schema identity actually running for reproducibility, while its broad provenance and maintenance work can follow a verified deployment. |
| 164a (Plan 543) | PARTLY | This gates evidence after a relevant rollback that could leave mismatched learning schema, while a run with verified migrations or no rollback can proceed. |
| 166 (Plan 550) | PARTLY | Confirm the capacity-block intervals and log operator interventions for throughput and A5, while the alert and manual exit options are optional instrumentation. |
| 166b (Plan 552) | DEPENDS | Fix and record the paper/VTS pre-close rule before treating weekend exposure, frozen slots or post-reopen outcomes as comparable xStock evidence. |
| 166b1 (Plan 553) | DEPENDS | Full and shortened session calendars and actual reopening times are required to classify xStock availability, expiry, holds and outages in both evidence lanes. |
| 167 (Plan 554) | PARTLY | Any paper run exercising the loss breaker needs its failure behavior proved or explicitly bounded, while live-money hardening can follow. |
| 168 (Plan 555) | PARTLY | An A5 window crossing restarts needs a continuous or explicitly segmented paper loss limit, while other cohorts can be qualified under a fixed documented policy. |
| 169 (Plan 556) | PARTLY | The daily-loss denominator needs to be defined and verified where its paper arm changes admission or the A5 risk statistic. |
| 170 (Plan 557) | PARTLY | A5 needs trustworthy marked drawdown against Kyle’s limits, but an operator warning is unnecessary if the same series is reconstructed independently. |
| 171 (Plan 558) | DOES NOT DEPEND | Making an existing loss trip more visible adds no new study outcome if its events already form a verified durable record. |
| 172 (Plan 559) | DEPENDS | A missed paper exit on boot can change a close, so restart-spanning outcomes need the prime-race fix or an evidenced clean eligibility boundary. |
| 174 (Plan 561) | PARTLY | After a restore, verify that effective paper defaults and study config were reseeded before pooling outcomes, while the restore improvement can follow a verified normal window. |
| 175 (Plan 562) | DOES NOT DEPEND | Fixing remaining authenticated dashboard fetches changes presentation unless a study separately establishes a dependency on one of those routes. |
| 176 (Plan 563) | DOES NOT DEPEND | The live venue order throttle is a rollout control and paper/VTS baseline fills do not send those orders. |
| 177 (Plan 569) | PARTLY | Paper extraction needs verified mode isolation, while the separate live table build only gates a window that also writes live records. |
| 178 (Plan 570) | DOES NOT DEPEND | The requested extra server capacity is for a second program, while ordinary paper-run capacity is measured on its own. |
| 179 (Plan 571) | DOES NOT DEPEND | A4/A5 can run on paper and VTS ahead of the live process split, which is required for subsequent co-run isolation acceptance. |
| 179b (Plan 572) | DOES NOT DEPEND | Per-program sanctioned-hold alerts are specific to independently deployed live and paper processes. |
| 180 (Plan 573) | DOES NOT DEPEND | Refusing an unhealthy live boot is a live-stage requirement, while paper readiness is checked in its own run. |
| 181 (Plan 574) | DOES NOT DEPEND | Cross-mode destructive-reset protection gates live coexistence, while the paper reset’s own continuity and eligibility are evaluated at pre-sprint line 71 and row 100. |
| 182 (Plan 575) | PARTLY | Its stated live lookup work can follow calibration unless the VTS-named call sites also throw on eligible evidence rows, which would require disposition for those rows. |
| 183 (Plan 576) | DOES NOT DEPEND | The implemented live engine consumes the calibrated paper decisions and is downstream of the evidence. |
| 183a (Plan 577) | DOES NOT DEPEND | Cancelling dropped real Kraken maker orders prevents live orphan fills without changing simulated maker data. |
| 183b (Plan 578) | DEPENDS | Operator reset closes must be distinguishable from ordinary closes in the paper loss window before using reset-adjacent admission and post-reset evidence. |
| 183b1 (Plan 579) | PARTLY | Re-anchor handling must be settled or the affected windows explicitly segmented if a zero-close balance change can alter the A5 loss-limit baseline. |
| 183b2 (Plan 580) | PARTLY | The paper close-reason contract matters to exit-reason and reset eligibility wherever the free-text writer reaches those records, while live-only writer changes can follow. |
| 183b3 (Plan 581) | DOES NOT DEPEND | The named deletes are a coexistence fence for live rows, while the A5 reset has separate handling for the study’s own rows and positions. |
| 183c (Plan 582) | PARTLY | Row 155 needs a verified effective sizing percentage and slot count, and a continuous alarm is optional if configuration provenance independently proves both. |
| 184 (Plan 583) | DOES NOT DEPEND | Promoting and rolling back proven settings into live is downstream of fitting and recording them in paper. |
| 185 (Plan 584) | PARTLY | A single effective guardrail policy must be provable for paper observations, while retiring an old table is only a blocker if it supplies competing values on those paths. |
| 186 (Plan 585) | DOES NOT DEPEND | The Live Guardrails interface does not supply paper observations or study settings. |
| 187 (Plan 586) | DOES NOT DEPEND | The live guardrail umbrella governs deployment of results after calibration. |
| 188 (Plan 587) | PARTLY | Point-in-time halt and corporate-action exclusions or labels matter to affected xStock studies, while the full live-entry failure-mode taxonomy can follow. |
| 189 (Plan 588) | PARTLY | Crypto capacity claims must respect available book size, while the existing xStock top-of-book leg is already assigned to row 2 and a live-only control can follow. |
| 189a (Plan 589) | DOES NOT DEPEND | The deeper xStock ladder is trigger-based on materially larger notional, and the current registered size can be tested at top of book. |
| 190 (Plan 590) | DOES NOT DEPEND | Choosing live venue protection during a server loss follows paper calibration and is a real-position operations decision. |
| 191 (Plan 591) | DOES NOT DEPEND | Building resting venue exits protects live positions and does not supply observations to the approved paper baselines. |
| 192 (Plan 592) | PARTLY | Study cohorts need independently checked current costs and dated fee changes, while an automated watch is optional if fee verification and epoch stamping supply the evidence. |
| 193 (Plan 598) | DOES NOT DEPEND | A live credential is needed for placement and account confirmation and is outside the paper evidence prerequisite chain. |
| 194 (Plan 599) | DOES NOT DEPEND | The future account’s authenticated fee confirmation is a go-live check, while A4 uses the current applicable fee basis and can publish sensitivity to a future tier. |
| 195 (Plan 600) | DOES NOT DEPEND | Day-one live sizing consumes row 155’s paper capacity evidence and comes after it. |
| 196 (Plan 601) | PARTLY | A4 needs quantified feed coverage with an eligible-time denominator, while a live flip threshold or parity dashboard can wait if equivalent study evidence is available. |
| 196a (Plan 602) | DEPENDS | For ATR-based xStock paper fits and matching to VTS, the decision-time ATR must reach the paper record or those observations are ineligible. |
| 197 (Plan 603) | DOES NOT DEPEND | A small real-money transition tests transfer after paper calibration and cannot supply its prerequisite evidence. |
| 197a (Plan 604) | DOES NOT DEPEND | Authenticating the Token Watch summary secures an unrelated token-count surface. |
| 101r (Plan 605) | DOES NOT DEPEND | The short audit re-confirmation is explicitly a pre-live read of changes since the mechanics audit, which is already the calibration gate. |
| 198 (Plan 606) | DOES NOT DEPEND | The live flip is a decision supported by the completed paper evidence. |

### Pre-sprint items without a sprint row

| Row | Verdict | Reason |
| --- | --- | --- |
| Line 18 · B-XSTOCK-BAR-AVAILABILITY (Plan 18) | DEPENDS | Availability-time xStock bars are required for valid strategy, geometry and replay decisions, with only the qualifying instruments and intervals waiting on final proof. |
| Line 23 · B-DB-SIZE-RELIEF (Plan 23) | PARTLY | Prove archive readback and replay joins across hot/cold cutovers for studies spanning them, while the entire storage batch and its month-end soak need not gate shorter complete cohorts. |
| Line 33 · B-ENTRY-GATE (Plan 33) | DEPENDS | The paid-price and per-class entry gate changes which candidates and fills exist, so resolve or version its xStock and crypto enforcement before accruing affected cells. |
| Line 37 · B-DB-UNREACHABLE-POSTURE (Plan 37) | PARTLY | An unknown database posture needs an agreed paper/VTS outage exclusion or proven recovery before counting such intervals, while venue-stop choices are live-only. |
| Line 38 · B-PRICE-FEED-COVERAGE (Plan 38) | DEPENDS | The decision-grade feed coverage and executable-price evidence are necessary to separate genuine opportunities and fills from internal feed gaps. |
| Line 43 · B-PAPER-EXIT-EPISODE-NOTIFY (Plan 43) | DOES NOT DEPEND | Consolidating paper-exit Discord notices preserves the underlying position evidence that calibration uses and changes operator delivery only. |
| Line 44 · B-PLAN-PRICE-BASIS (Plan 44) | DEPENDS | Strategy plans must use the intended price basis before ATR, target, stop and gate outcomes are fit across paper and VTS. |
| Line 45 · B-BOOK-TRUST-FLEET-GUARD (Plan 45) | DEPENDS | Verify trustworthy books across the eligible fleet or quarantine untrustworthy feeds before interpreting observed depth, feasible fills and refusals. |
| Line 49 · B-VTS-REPLAY-GAPS (Plan 49) | DEPENDS | Rejected-arm and ablation comparisons require replay to distinguish an open VTS trade from an actually refused one and to account for skipped correlation observations when used. |
| Line 51 · B-COST-ENV-CAPTURE (Plan 51) | PARTLY | Early per-class friction capture is needed for a market-cost-over-time or regime comparison using the new stream, while realized-trade cost fitting can proceed on trustworthy per-trade evidence. |
| Line 71 · PAPER-RESET-3000 (Plan 71) | PARTLY | Kyle’s approved opening balance, position-transfer policy and anchor are needed for row 155 and A5, while the dashboard epoch is not the learning-record boundary. |
| Line 75 · B-MEASURE-GATE (Plan 75) | DOES NOT DEPEND | The published-claim measurement workflow evaluates its own catches and is not the evidence instrument specified for A4/A5. |
| Line 95 · B-LANGSTON-TWO-WORKERS (Plan 95) | DOES NOT DEPEND | Additional reviewer worker capacity changes review throughput without supplying calibration data or altering trade mechanics. |
| Line 97 · B-TOKEN-WATCH-FOLLOWUP-MEMORY (Plan 97) | DOES NOT DEPEND | The crew’s Token Watch follow-up memory work supplies neither an A4 feature nor paper-run evidence. |
| Line 103 · B-CONVERSATION-INDEX (Plan 103) | DOES NOT DEPEND | A crew conversation index speeds provenance research, and calibration can cite its pinned plan, study records and code directly. |
| Line 104 · B-CREDENTIALS-PRIVATE-REPO (Plan 104) | DOES NOT DEPEND | Credential rotation and repository privacy are security controls and do not determine the contents of the approved paper cohort. |
| Line 111 · B-AGENT-INVOKE-FAILURE-NOTICE (Plan 111) | DOES NOT DEPEND | Reporting failed agent invocations affects crew coordination without changing the engine or its data capture. |
| Line 118 · R-KRAKEN-OPENING-RANGE (Plan 118) | DOES NOT DEPEND | The Opening Range study is an application of the shared research framework, and its individual backtest, passive run and staging page are independent of baseline calibration for the existing 19. |
| Line 119 · B-BIRTHCAP-OFF-GUARD (Plan 119) | DOES NOT DEPEND | The Token Watch vendor shutoff controls protect spend and launch-rate estimates outside the current calibration corpus. |
| Line 121 · B-TOKEN-ECONOMY (Plan 121) | DOES NOT DEPEND | Crew context limits and token economy affect execution cost of the workflow without supplying any study operand. |

## Additional plan entries outside the supplied 243

The source plan also has held or parked items, work assigned inside narrative text, and administrative closeouts. These entries are outside the PM-chain comparison.

| Row | Verdict | Reason |
| --- | --- | --- |
| 2b (Plan 279) | PARTLY | The held capacity-time decision is required before generalizing the combined portfolio and turnover result, while other studies can use a fixed, documented capacity policy pending Kyle's choice. |
| Pre-sprint line 42 (Plan 42) | DOES NOT DEPEND | The watchdog's alert-write safeguard is a dependency of the notification follow-up and adds no independent study-record requirement. |
| Pre-sprint line 79 (Plan 79) | PARTLY | The parked feed-mismatch observation can qualify any historical cohort that relies on it, while fresh clean quotes can qualify under the current feed and pricing proofs. |
| Pre-sprint line 117 (Plan 117) | DOES NOT DEPEND | Token Watch free-tier launch capture and its later research readout supply no required Phase 25 feature or outcome. |
| KD-121 replay proof (Plan 318) | PARTLY | The bounded replay qualifies reconstruction for the affected ranking read, while restart-spanning continuity still requires warm-up accounting or separately approved runtime recovery. |
| #441 watch (Plan 154) | PARTLY | The separately noted xStock opportunity-loss watch is useful for row 137 only if the underlying missed eligible opportunities cannot be accounted for from other coverage records. |
| 59g3 (Plan 386) | DOES NOT DEPEND | The parked health-route cleanup can follow where independent runtime and writer checks establish coverage. |
| 59g5 (Plan 388) | PARTLY | Sub-grace monitoring is needed only if a five-minute job produces required evidence and its missing executions cannot otherwise be measured. |
| 87 (Plan 421) | DEPENDS | Canonical close-cost arithmetic is a substantive prerequisite already deployed and verified, with Step 11 confirmation still listed as owed. |
